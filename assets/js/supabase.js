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
  const LEGACY_SESSION_KEY = "sb_portfolio_session";
  const SESSION_KEY = "sb_portfolio_admin_session";
  const SESSION_DURATION_MS = 30 * 60 * 1000;
  const CACHE_KEY = "portfolio_remote_cache";
  const LOCAL_KEY = "portfolio_local_data";

  const pret = Boolean(BASE && KEY);

  // Supprime toute ancienne session persistante de localStorage afin que
  // la fermeture de la page impose toujours une reconnexion complète.
  try { localStorage.removeItem(LEGACY_SESSION_KEY); } catch { /* noop */ }

  function decoderJwtPayload(token) {
    try {
      const part = String(token || "").split(".")[1];
      if (!part) return null;
      const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
      return JSON.parse(atob(b64 + pad));
    } catch {
      return null;
    }
  }

  function lireSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (!s || !s.access_token || !s.mfa_verified) return null;
      if (Date.now() >= (s.hard_expires_at || 0)) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch {
      return null;
    }
  }
  function sauverSession(s) {
    try { localStorage.removeItem(LEGACY_SESSION_KEY); } catch { /* noop */ }
    try {
      if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch { /* stockage indisponible */ }
  }
  function tempsRestantSession() {
    const s = lireSession();
    if (!s || !s.hard_expires_at) return 0;
    return Math.max(0, s.hard_expires_at - Date.now());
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

  /* ── Authentification à deux facteurs (Identifiants + Reauthenticate 6 chiffres) ── */
  let authEnAttente = null;

  async function revoquerToken(accessToken) {
    if (!pret || !accessToken) return;
    try {
      await req(`${BASE}/rest/v1/rpc/revoke_admin_2fa`, {
        method: "POST",
        headers: entetes(accessToken, { "Content-Type": "application/json" }),
        body: "{}",
      }, 4000);
    } catch { /* noop */ }
    try {
      await req(`${BASE}/auth/v1/logout`, { method: "POST", headers: entetes(accessToken) }, 4000);
    } catch { /* déjà expirée */ }
  }

  async function annulerConnexion2FA() {
    const tmp = authEnAttente;
    authEnAttente = null;
    if (tmp && tmp.access_token) await revoquerToken(tmp.access_token);
  }

  async function demarrerConnexion2FA(email, password) {
    if (!pret) throw new Error("Supabase n’est pas encore configuré dans assets/js/config.js.");
    await annulerConnexion2FA();
    const mail = String(email || "").trim();
    // Étape 1 : vérification des identifiants (conservé uniquement en mémoire, bloqué par RLS tant que le code n'est pas validé)
    const data = await req(`${BASE}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: entetes(null, { "Content-Type": "application/json" }),
      body: JSON.stringify({ email: mail, password }),
    });
    if (!data || !data.access_token) throw new Error("Accès refusé.");
    // Étape 2 : envoi du code à 6 chiffres via le modèle natif Reauthentication de Supabase (fonctionne sans SMTP personnalisé)
    try {
      await req(`${BASE}/auth/v1/reauthenticate`, {
        method: "GET",
        headers: entetes(data.access_token),
      }, 10000);
    } catch (err) {
      await revoquerToken(data.access_token);
      throw err;
    }
    authEnAttente = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_in: data.expires_in || 3600,
      user: data.user,
    };
    return { ok: true };
  }

  async function renvoyerCodeOtp() {
    if (!pret || !authEnAttente || !authEnAttente.access_token) {
      throw new Error("Session d’attente expirée. Recommencez la connexion.");
    }
    await req(`${BASE}/auth/v1/reauthenticate`, {
      method: "GET",
      headers: entetes(authEnAttente.access_token),
    }, 10000);
    return { ok: true };
  }

  async function validerCodeOtp(code) {
    if (!pret || !authEnAttente || !authEnAttente.access_token) {
      throw new Error("Session d’attente expirée. Recommencez la connexion.");
    }
    const token = String(code || "").replace(/\D+/g, "");
    if (!/^\d{6,10}$/.test(token)) throw new Error("Le code doit contenir entre 6 et 10 chiffres.");
    const res = await req(`${BASE}/rest/v1/rpc/verify_admin_2fa`, {
      method: "POST",
      headers: entetes(authEnAttente.access_token, { "Content-Type": "application/json" }),
      body: JSON.stringify({ p_code: token }),
    }, 10000);
    if (!res || !res.ok) throw new Error("Code invalide ou expiré.");

    const tmp = authEnAttente;
    authEnAttente = null;
    const now = Date.now();
    const serverExp = res.expires_at ? Date.parse(res.expires_at) : NaN;
    const hardExpiresAt = Number.isFinite(serverExp) ? Math.min(serverExp, now + SESSION_DURATION_MS) : (now + SESSION_DURATION_MS);
    const jwtExpiresAt = now + ((tmp.expires_in || 3600) - 60) * 1000;

    const session = {
      access_token: tmp.access_token,
      refresh_token: tmp.refresh_token,
      started_at: now,
      hard_expires_at: hardExpiresAt,
      expires_at: Math.min(jwtExpiresAt, hardExpiresAt),
      mfa_verified: true,
      user: tmp.user,
    };
    sauverSession(session);
    return session;
  }

  async function rafraichirSession() {
    const s = lireSession();
    if (!s) return null;
    if (Date.now() >= (s.hard_expires_at || 0)) {
      await deconnexion();
      return null;
    }
    if (Date.now() < (s.expires_at || 0)) return s;
    if (!s.refresh_token) {
      await deconnexion();
      return null;
    }
    try {
      const data = await req(`${BASE}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: entetes(null, { "Content-Type": "application/json" }),
        body: JSON.stringify({ refresh_token: s.refresh_token }),
      });
      if (Date.now() >= (s.hard_expires_at || 0)) {
        await revoquerToken(data && data.access_token);
        sauverSession(null);
        return null;
      }
      const jwtExpiresAt = Date.now() + ((data.expires_in || 3600) - 60) * 1000;
      const maj = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        started_at: s.started_at,
        hard_expires_at: s.hard_expires_at,
        expires_at: Math.min(jwtExpiresAt, s.hard_expires_at),
        mfa_verified: true,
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
    let raw = null;
    try { raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { raw = null; }
    sauverSession(null);
    await annulerConnexion2FA();
    if (pret && raw && raw.access_token) {
      await revoquerToken(raw.access_token);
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
    SESSION_DURATION_MS,
    config: { url: BASE, bucket: BUCKET, table: TABLE, rowId: ROW_ID },
    demarrerConnexion2FA,
    renvoyerCodeOtp,
    validerCodeOtp,
    annulerConnexion2FA,
    deconnexion,
    lireSession,
    tempsRestantSession,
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
