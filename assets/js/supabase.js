/* ═══════════════════════════════════════════════════════════════
   Client Supabase léger (Auth + PostgREST + Storage, zéro dépendance).
   Utilise window.SUPABASE_CONFIG défini dans assets/js/config.js.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const C = window.SUPABASE_CONFIG || {};
  const BASE = (C.url || "").replace(/\/+$/, "");
  const KEY = (C.anonKey || "").trim();
  const BUCKET = C.bucket || "portfolio-media";
  const TABLE = C.table || "portfolio_data";
  const ROW_ID = C.rowId || "main";
  const SESSION_KEY = "sb_portfolio_session";
  const CACHE_KEY = "portfolio_remote_cache";
  const LOCAL_KEY = "portfolio_local_data";

  const pret = Boolean(BASE && KEY);

  function lireSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
  }
  function sauverSession(s) {
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch { /* stockage indisponible */ }
  }

  function entetes(token, extra = {}) {
    const h = { apikey: KEY };
    // Les clés modernes sb_publishable_ ne sont pas des JWT : on n'envoie Authorization
    // que pour un vrai jeton utilisateur (ou une clé anon JWT legacy commençant par eyJ).
    if (token) h.Authorization = `Bearer ${token}`;
    else if (KEY.startsWith("eyJ")) h.Authorization = `Bearer ${KEY}`;
    return Object.assign(h, extra);
  }

  async function req(url, opts = {}, ms = 6000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const r = await fetch(url, Object.assign({ signal: ctrl.signal }, opts));
      const txt = await r.text();
      let data = null;
      try { data = txt ? JSON.parse(txt) : null; } catch { data = txt; }
      if (!r.ok) {
        const msg = (data && (data.error_description || data.msg || data.message || data.error)) || `Erreur HTTP ${r.status}`;
        const err = new Error(msg);
        err.status = r.status;
        throw err;
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ── Authentification ───────────────────────────────────────── */
  async function connexion(email, password) {
    if (!pret) throw new Error("Supabase n’est pas encore configuré dans assets/js/config.js.");
    const data = await req(`${BASE}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: entetes(null, { "Content-Type": "application/json" }),
      body: JSON.stringify({ email, password }),
    });
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + ((data.expires_in || 3600) - 60) * 1000,
      user: data.user,
    };
    sauverSession(session);
    return session;
  }

  async function rafraichirSession() {
    const s = lireSession();
    if (!s || !s.refresh_token) return null;
    if (Date.now() < (s.expires_at || 0)) return s;
    try {
      const data = await req(`${BASE}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: entetes(null, { "Content-Type": "application/json" }),
        body: JSON.stringify({ refresh_token: s.refresh_token }),
      });
      const maj = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Date.now() + ((data.expires_in || 3600) - 60) * 1000,
        user: data.user || s.user,
      };
      sauverSession(maj);
      return maj;
    } catch {
      sauverSession(null);
      return null;
    }
  }

  async function deconnexion() {
    const s = lireSession();
    sauverSession(null);
    if (pret && s && s.access_token) {
      try {
        await req(`${BASE}/auth/v1/logout`, { method: "POST", headers: entetes(s.access_token) });
      } catch { /* déjà expirée */ }
    }
  }

  /* ── Données du portfolio (PostgreSQL) ──────────────────────── */
  function lireLocal() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || "null"); } catch { return null; }
  }
  function sauverLocal(content) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(content));
  }
  function effacerLocal() {
    localStorage.removeItem(LOCAL_KEY);
  }
  function lireCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch { return null; }
  }

  async function chargerContenu() {
    if (!pret) return lireLocal();
    try {
      const rows = await req(
        `${BASE}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(ROW_ID)}&select=content`,
        { headers: entetes(null, { Accept: "application/json" }) },
        3500
      );
      const content = Array.isArray(rows) && rows[0] && rows[0].content ? rows[0].content : null;
      if (content) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(content)); } catch { /* quota */ }
        return content;
      }
      return null;
    } catch {
      return lireCache();
    }
  }

  async function enregistrerContenu(content) {
    if (!pret) {
      sauverLocal(content);
      return { mode: "local" };
    }
    const s = await rafraichirSession();
    if (!s || !s.access_token) throw new Error("Session expirée : reconnecte-toi.");
    await req(`${BASE}/rest/v1/${TABLE}?on_conflict=id`, {
      method: "POST",
      headers: entetes(s.access_token, {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify([{ id: ROW_ID, content, updated_at: new Date().toISOString() }]),
    }, 10000);
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(content)); } catch { /* quota */ }
    return { mode: "supabase" };
  }

  /* ── Upload médias (Supabase Storage) ───────────────────────── */
  function nettoyerNom(nom) {
    return String(nom || "fichier")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
  }

  async function uploaderFichier(fichier, dossier = "uploads") {
    if (!fichier) throw new Error("Aucun fichier sélectionné.");
    if (fichier.size > 15 * 1024 * 1024) throw new Error("Fichier trop lourd (maximum 15 Mo).");

    // Mode local (sans Supabase) : aperçu local pour images < 1.5 Mo, sinon guidance
    if (!pret) {
      if (fichier.type.startsWith("image/") && fichier.size <= 1.5 * 1024 * 1024) {
        return await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ url: reader.result, mode: "local" });
          reader.onerror = () => reject(new Error("Impossible de lire l’image."));
          reader.readAsDataURL(fichier);
        });
      }
      throw new Error("En mode local, seuls les aperçus d’images < 1,5 Mo sont stockés. Connecte Supabase pour uploader tout type de média en ligne.");
    }

    const s = await rafraichirSession();
    if (!s || !s.access_token) throw new Error("Session expirée : reconnecte-toi.");
    const chemin = `${dossier}/${Date.now()}-${nettoyerNom(fichier.name)}`;
    await req(`${BASE}/storage/v1/object/${BUCKET}/${chemin}`, {
      method: "POST",
      headers: entetes(s.access_token, {
        "Content-Type": fichier.type || "application/octet-stream",
        "x-upsert": "true",
      }),
      body: fichier,
    }, 30000);
    return {
      url: `${BASE}/storage/v1/object/public/${BUCKET}/${chemin}`,
      chemin,
      mode: "supabase",
    };
  }

  /* ── Messagerie Contact (public.contact_messages) ───────────── */
  async function envoyerMessage({ nom, email, sujet, message }) {
    if (!pret) throw new Error("Supabase n’est pas configuré.");
    await req(`${BASE}/rest/v1/contact_messages`, {
      method: "POST",
      headers: entetes(null, {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      }),
      body: JSON.stringify({
        nom: String(nom || "").trim(),
        email: String(email || "").trim(),
        sujet: String(sujet || "").trim(),
        message: String(message || "").trim(),
        lu: false,
      }),
    }, 8000);
    return { ok: true };
  }

  async function listerMessages() {
    if (!pret) return [];
    const s = await rafraichirSession();
    if (!s || !s.access_token) throw new Error("Session expirée : reconnecte-toi.");
    const rows = await req(
      `${BASE}/rest/v1/contact_messages?select=id,nom,email,sujet,message,lu,created_at&order=created_at.desc`,
      { headers: entetes(s.access_token, { Accept: "application/json" }) },
      8000
    );
    return Array.isArray(rows) ? rows : [];
  }

  async function marquerMessageLu(id, lu) {
    const s = await rafraichirSession();
    if (!s || !s.access_token) throw new Error("Session expirée : reconnecte-toi.");
    await req(`${BASE}/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: entetes(s.access_token, {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      }),
      body: JSON.stringify({ lu: Boolean(lu) }),
    }, 8000);
  }

  async function supprimerMessage(id) {
    const s = await rafraichirSession();
    if (!s || !s.access_token) throw new Error("Session expirée : reconnecte-toi.");
    await req(`${BASE}/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: entetes(s.access_token, { Prefer: "return=minimal" }),
    }, 8000);
  }

  window.SB = {
    pret,
    config: { url: BASE, bucket: BUCKET, table: TABLE, rowId: ROW_ID },
    connexion,
    deconnexion,
    lireSession,
    rafraichirSession,
    chargerContenu,
    enregistrerContenu,
    uploaderFichier,
    envoyerMessage,
    listerMessages,
    marquerMessageLu,
    supprimerMessage,
    lireLocal,
    effacerLocal,
  };
})();
