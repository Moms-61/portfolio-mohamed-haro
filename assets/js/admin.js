/* ═══════════════════════════════════════════════════════════════
   Studio Admin — Tableau de bord Liquid Glass (/admin.html)
   Vue d'ensemble, édition complète, Médiathèque, Apparence & Effets,
   SEO & Visibilité, Messagerie, Undo/Redo, Palette Ctrl+K & Aperçu live.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const SB = window.SB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) =>
    String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const listToText = (arr, sep = ", ") => (Array.isArray(arr) ? arr.join(sep) : "");
  const textToList = (str, byLine = false) =>
    String(str || "")
      .split(byLine ? /\r?\n/ : ",")
      .map((s) => s.trim())
      .filter(Boolean);

  const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    soleil: P('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    lune: P('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    projets: P('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 14l-2 2 2 2M15 14l2 2-2 2"/>'),
    competences: P('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>'),
    parcours: P('<path d="M2 10l10-5 10 5-10 5-10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>'),
    media: P('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-4 4-2-2-5 5"/>'),
    mail: P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  };

  let D = clone(window.SITE || {});
  let onglet = "apercu";
  let modifie = false;
  let toastTimer = 0;
  let messages = [];
  let messagesCharges = false;
  let chargementMessages = false;
  let filtreMsg = "tous";
  let recherche = {};
  const ouvertes = new Set();

  /* ── État 2FA & minuteur de session (30 min max) ────────────── */
  let etapeAuth = "credentials";
  let identifiantEnAttente = "";
  let sessionTimer = 0;
  let renvoiTimer = 0;
  let renvoiSecondes = 0;
  let expirationEnCours = false;

  function formaterDuree(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  /* ── Historique Annuler / Rétablir (Ctrl+Z / Ctrl+Y) ────────── */
  const histPasse = [];
  const histFutur = [];
  let dernierSnap = 0;

  function majBoutonsHist() {
    const u = $("#btn-undo"), r = $("#btn-redo");
    if (u) u.disabled = histPasse.length === 0;
    if (r) r.disabled = histFutur.length === 0;
  }

  function enregistrerSnapshot(force = false) {
    const now = Date.now();
    if (!force && now - dernierSnap < 900) return;
    dernierSnap = now;
    histPasse.push(clone(D));
    if (histPasse.length > 35) histPasse.shift();
    histFutur.length = 0;
    majBoutonsHist();
  }

  function annuler() {
    if (!histPasse.length) return;
    histFutur.push(clone(D));
    D = histPasse.pop();
    marquerModifie(false);
    majBoutonsHist();
    dessiner();
    toast("Dernière modification annulée.");
  }

  function retablir() {
    if (!histFutur.length) return;
    histPasse.push(clone(D));
    D = histFutur.pop();
    marquerModifie(false);
    majBoutonsHist();
    dessiner();
    toast("Modification rétablie.");
  }

  /* ── Helpers UI ─────────────────────────────────────────────── */
  function toast(msg, err = false) {
    const t = $("#admin-toast");
    t.textContent = msg;
    t.className = `lg-glass admin-toast${err ? " err" : ""}`;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3800);
  }

  function majStatut() {
    const b = $("#admin-statut");
    const txt = $(".admin-badge-txt", b) || b;
    const restant = SB && SB.pret && typeof SB.tempsRestantSession === "function" ? SB.tempsRestantSession() : 0;
    const chrono = restant > 0 ? ` · ${formaterDuree(restant)}` : "";
    const alerte = restant > 0 && restant <= 5 * 60 * 1000;
    if (modifie) {
      txt.textContent = `Modifications non enregistrées${chrono}`;
      b.classList.add("dirty");
      b.classList.toggle("warn", alerte);
    } else if (SB && SB.pret) {
      const s = SB.lireSession();
      const email = s && s.user ? s.user.email : "";
      txt.textContent = email ? `Connecté${chrono}` : "Verrouillé";
      b.title = email
        ? `Connecté en tant que ${email} (expiration automatique dans ${formaterDuree(restant)})`
        : "Session verrouillée";
      b.classList.remove("dirty");
      b.classList.toggle("warn", alerte);
    } else {
      txt.textContent = "Mode aperçu local";
      b.classList.remove("dirty", "warn");
    }
  }

  function marquerModifie(snap = true) {
    if (snap) enregistrerSnapshot();
    if (!modifie) {
      modifie = true;
      majStatut();
    }
  }

  /* ── Accès par chemin dans D ────────────────────────────────── */
  function lireChemin(obj, chemin) {
    return chemin.split(".").reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
  }
  function ecrireChemin(obj, chemin, val) {
    const parts = chemin.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] == null) cur[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = val;
  }

  function champ(label, path, opts = {}) {
    const val = lireChemin(D, path);
    const type = opts.type || "text";
    const ph = opts.ph ? ` placeholder="${esc(opts.ph)}"` : "";
    if (type === "textarea") {
      const v = opts.lines ? listToText(val, "\n") : opts.csv ? listToText(val, ", ") : (val || "");
      const mode = opts.lines ? "lines" : opts.csv ? "csv" : "text";
      return `<label class="admin-field">${esc(label)}<textarea data-path="${esc(path)}" data-mode="${mode}"${ph}>${esc(v)}</textarea></label>`;
    }
    if (type === "select") {
      const courant = val == null ? (opts.defaut || "") : val;
      const options = (opts.options || []).map(([v, txt]) =>
        `<option value="${esc(v)}"${String(courant) === String(v) ? " selected" : ""}>${esc(txt)}</option>`
      ).join("");
      return `<label class="admin-field">${esc(label)}<select data-path="${esc(path)}">${options}</select></label>`;
    }
    if (type === "checkbox") {
      const checked = val == null ? Boolean(opts.defaut) : Boolean(val);
      return `<label class="admin-check"><input type="checkbox" data-path="${esc(path)}"${checked ? " checked" : ""}><span>${esc(label)}</span></label>`;
    }
    const v = opts.csv ? listToText(val, ", ") : (val == null ? (opts.defaut || "") : val);
    const mode = opts.csv ? "csv" : "text";
    return `<label class="admin-field">${esc(label)}<input type="${esc(type)}" data-path="${esc(path)}" data-mode="${mode}" value="${esc(v)}"${ph}></label>`;
  }

  function champMedia(label, path, dossier, accept = "image/*", preview = true) {
    const val = lireChemin(D, path) || "";
    const thumb = preview && val && /\.(png|jpe?g|webp|gif|svg)(\?|$)|^data:image\//i.test(val)
      ? `<img class="admin-thumb" src="${esc(val)}" alt="">`
      : "";
    return `<div class="admin-field">
      <span>${esc(label)}</span>
      <div class="admin-media-row">
        ${thumb}
        <input type="text" data-path="${esc(path)}" value="${esc(val)}" placeholder="URL ou chemin (ex. assets/img/photo.jpg)">
        <label class="admin-upload-btn">
          <span>Uploader</span>
          <input type="file" accept="${esc(accept)}" data-upload-path="${esc(path)}" data-upload-dir="${esc(dossier)}">
        </label>
      </div>
    </div>`;
  }

  function clePlie(arrPath, idx) { return `${arrPath}:${idx}`; }
  function carteEstPliee(arrPath, idx) { return !ouvertes.has(clePlie(arrPath, idx)); }

  function barreItem(titre, arrPath, idx, len, collapsible = false) {
    const cle = clePlie(arrPath, idx);
    const estPlie = collapsible && !ouvertes.has(cle);
    return `<div class="admin-item-bar">
      <div class="admin-item-head-left"${collapsible ? ` data-toggle-card="${esc(cle)}"` : ""}>
        ${collapsible ? `<button type="button" class="admin-mini" data-toggle-card="${esc(cle)}" aria-expanded="${!estPlie}">${estPlie ? "+" : "−"}</button>` : ""}
        <strong>${esc(titre)}</strong>
      </div>
      <div class="admin-mini-btns">
        <button type="button" class="admin-mini" data-act="up" data-arr="${esc(arrPath)}" data-idx="${idx}"${idx === 0 ? " disabled" : ""}>↑</button>
        <button type="button" class="admin-mini" data-act="down" data-arr="${esc(arrPath)}" data-idx="${idx}"${idx === len - 1 ? " disabled" : ""}>↓</button>
        <button type="button" class="admin-mini" data-act="dup" data-arr="${esc(arrPath)}" data-idx="${idx}" title="Dupliquer">Dupliquer</button>
        <button type="button" class="admin-mini danger" data-act="del" data-arr="${esc(arrPath)}" data-idx="${idx}">Supprimer</button>
      </div>
    </div>`;
  }

  function blocSection(cle, titre, contenu, opts = {}) {
    const estPlie = !ouvertes.has(cle);
    const sub = opts.sub ? `<p class="muted" style="font-size:13.5px;margin-top:2px">${opts.sub}</p>` : "";
    const actions = opts.actions ? `<div class="admin-mini-btns">${opts.actions}</div>` : "";
    return `<div class="lg-glass admin-section${estPlie ? " plie" : ""}">
      <div class="admin-head">
        <div class="admin-sec-toggle" data-toggle-card="${esc(cle)}">
          <button type="button" class="admin-mini" data-toggle-card="${esc(cle)}" aria-expanded="${!estPlie}">${estPlie ? "+" : "−"}</button>
          <div><h2>${titre}</h2>${sub}</div>
        </div>
        ${actions}
      </div>
      <div class="admin-sec-body">${contenu}</div>
    </div>`;
  }

  function barreRecherche(cle, placeholder, arrPath, nbTotal) {
    const q = recherche[cle] || "";
    const tousPlies = nbTotal > 0 && Array.from({ length: nbTotal }, (_, i) => clePlie(arrPath, i)).every((k) => !ouvertes.has(k));
    return `<div class="admin-toolbar">
      <input type="search" class="admin-search" data-search="${esc(cle)}" value="${esc(q)}" placeholder="${esc(placeholder)}">
      ${arrPath && nbTotal > 1 ? `<button type="button" class="admin-mini" data-fold-all="${esc(arrPath)}" data-fold-len="${nbTotal}">${tousPlies ? "Tout déplier" : "Tout plier"}</button>` : ""}
    </div>`;
  }

  function correspond(texte, cle) {
    const q = (recherche[cle] || "").trim().toLowerCase();
    return !q || String(texte || "").toLowerCase().includes(q);
  }

  /* ── Inventaire complet des médias du portfolio ─────────────── */
  function collecterMedias() {
    const presents = [];
    const manquants = [];
    const ajouter = (label, src, tab, type = "img") => {
      if (src && String(src).trim()) presents.push({ label, src: String(src).trim(), tab, type });
      else manquants.push({ label, tab, type });
    };
    ajouter("Photo de profil", D.photo, "profil", "img");
    ajouter("CV téléchargeable (PDF)", D.cv, "profil", "pdf");
    (D.parcours || []).forEach((x, i) => ajouter(`Parcours · ${x.titre || `#${i + 1}`}`, x.image, "parcours", "img"));
    (D.competences || []).forEach((c) => {
      if (c.icone && /[/.]/.test(c.icone)) ajouter(`Logo · ${c.nom}`, c.icone, "competences", "img");
    });
    (D.projets || []).forEach((p, i) => {
      const ms = p.medias || [];
      if (!ms.length && !p.aVenir) manquants.push({ label: `Galerie · ${p.titre || `Projet #${i + 1}`}`, tab: "projets", type: "img" });
      ms.forEach((m, j) => ajouter(`${p.titre || `Projet #${i + 1}`} · Média #${j + 1}`, m.src, "projets", m.type === "vid" ? "vid" : "img"));
    });
    (D.modules || []).forEach((m, i) => {
      ajouter(`Module · ${m.titre || `#${i + 1}`}`, m.image, "modules", "img");
      (m.elements || []).forEach((e, j) => {
        if (e.image) ajouter(`${m.titre || "Module"} · ${e.titre || `#${j + 1}`}`, e.image, "modules", "img");
      });
    });
    return { presents, manquants };
  }

  /* ════════════════════════════════════════════════════════════
     RENDU DES ONGLETS
     ════════════════════════════════════════════════════════════ */

  function vueApercu() {
    const projets = D.projets || [];
    const projetsPublies = projets.filter((p) => !p.aVenir);
    const competences = D.competences || [];
    const parcours = D.parcours || [];
    const modules = D.modules || [];
    const nonLus = messages.filter((m) => !m.lu).length;
    const { presents, manquants } = collecterMedias();
    const avatar = D.photo
      ? `<img src="${esc(D.photo)}" alt="">`
      : esc(D.initiales || "MH");

    const checks = [
      { ok: Boolean(D.photo), label: "Photo de profil renseignée", tab: "profil" },
      { ok: Boolean(D.cv), label: "CV PDF téléchargeable", tab: "profil" },
      { ok: projetsPublies.length > 0, label: `${projetsPublies.length} projet${projetsPublies.length > 1 ? "s" : ""} publié${projetsPublies.length > 1 ? "s" : ""}`, tab: "projets" },
      { ok: (D.reseaux || []).some((r) => r.url && !/\[/.test(r.url)), label: "Liens réseaux sociaux configurés", tab: "profil" },
      { ok: Boolean(D.seo && D.seo.description), label: "Description SEO personnalisée", tab: "seo" },
      { ok: Boolean(SB && SB.pret), label: SB && SB.pret ? "Cloud Supabase synchronisé" : "Supabase prêt à connecter", tab: "outils" },
    ];
    const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
    const circ = 2 * Math.PI * 34;
    const offset = circ * (1 - score / 100);

    /* Répartition des compétences par catégorie */
    const parCat = {};
    competences.forEach((c) => { parCat[c.categorie || "Autre"] = (parCat[c.categorie || "Autre"] || 0) + 1; });
    const cats = Object.entries(parCat);
    const maxCat = Math.max(1, ...cats.map(([, n]) => n));

    const recents = messages.length
      ? messages.slice(0, 3).map((m) => `
        <button type="button" class="dash-row" data-jump="messages">
          <span class="dash-row-main">
            <strong>${esc(m.nom)} ${m.lu ? "" : "· Nouveau"}</strong>
            <span>${esc(m.sujet || m.message || "")}</span>
          </span>
          <span class="msg-date">${esc(formaterDate(m.created_at))}</span>
        </button>`).join("")
      : projets.slice(0, 3).map((p) => `
        <button type="button" class="dash-row" data-jump="projets">
          <span class="dash-row-main">
            <strong>${esc(p.titre || "Projet")}</strong>
            <span>${esc((p.stack || []).slice(0, 4).join(" · ") || p.resume || "Étude de cas")}</span>
          </span>
          <span class="puce${p.aVenir ? "" : " puce-accent"}">${p.aVenir ? "À venir" : esc(p.statut || "Publié")}</span>
        </button>`).join("");

    return `
      <section class="lg-glass dash-hero">
        <div class="dash-id">
          <div class="dash-avatar">${avatar}</div>
          <div class="dash-meta">
            <span class="surtitre">Studio de pilotage</span>
            <h1>${esc(D.nom || "Mon Portfolio")}</h1>
            <p class="muted">${esc(D.titre || "")}${D.ville ? ` · ${esc(D.ville)}` : ""}</p>
          </div>
        </div>
        <div class="dash-quick">
          <button type="button" class="btn btn-pri btn-sm lg-btn-pri" data-quick-add="projets">+ Nouveau projet</button>
          <button type="button" class="btn btn-sec btn-sm lg-btn" data-quick-add="parcours">+ Étape parcours</button>
          <button type="button" class="btn btn-sec btn-sm lg-btn" data-jump="apparence">Apparence</button>
          <button type="button" class="btn btn-sec btn-sm lg-btn" id="btn-dl-datajs">Exporter data.js</button>
        </div>
      </section>

      <section class="dash-kpis">
        <button type="button" class="lg-glass dash-kpi" data-jump="projets">
          <div class="dash-kpi-top"><span class="dash-kpi-ic">${I.projets}</span><span class="dash-kpi-tag">Projets</span></div>
          <span class="dash-kpi-val">${String(projetsPublies.length).padStart(2, "0")}</span>
          <span class="dash-kpi-sub">${projets.length} au total · ${projets.length - projetsPublies.length} à venir</span>
        </button>
        <button type="button" class="lg-glass dash-kpi" data-jump="competences">
          <div class="dash-kpi-top"><span class="dash-kpi-ic">${I.competences}</span><span class="dash-kpi-tag">Compétences</span></div>
          <span class="dash-kpi-val">${String(competences.length).padStart(2, "0")}</span>
          <span class="dash-kpi-sub">${(D.outils || []).length} outils · ${(D.apprentissage || []).length} en cours</span>
        </button>
        <button type="button" class="lg-glass dash-kpi" data-jump="medias">
          <div class="dash-kpi-top"><span class="dash-kpi-ic">${I.media}</span><span class="dash-kpi-tag">Médiathèque</span></div>
          <span class="dash-kpi-val">${String(presents.length).padStart(2, "0")}</span>
          <span class="dash-kpi-sub">${manquants.length} emplacement${manquants.length > 1 ? "s" : ""} à illustrer</span>
        </button>
        <button type="button" class="lg-glass dash-kpi" data-jump="messages">
          <div class="dash-kpi-top"><span class="dash-kpi-ic">${I.mail}</span><span class="dash-kpi-tag">Messages</span></div>
          <span class="dash-kpi-val">${String(messages.length).padStart(2, "0")}</span>
          <span class="dash-kpi-sub">${SB && SB.pret ? `${nonLus} non lu${nonLus > 1 ? "s" : ""}` : "Via Supabase / Formspree"}</span>
        </button>
      </section>

      <section class="dash-bento">
        <div class="lg-glass dash-card${!ouvertes.has("dash:sante") ? " plie" : ""}">
          <div class="dash-card-head">
            <div class="admin-sec-toggle" data-toggle-card="dash:sante">
              <button type="button" class="admin-mini" data-toggle-card="dash:sante" aria-expanded="${ouvertes.has("dash:sante")}">${ouvertes.has("dash:sante") ? "−" : "+"}</button>
              <h2>Santé du portfolio</h2>
            </div>
            <span class="dash-pct">${score}%</span>
          </div>
          <div class="admin-sec-body">
            <div class="dash-health-top">
              <div class="dash-ring" aria-label="Complétude ${score}%">
                <svg viewBox="0 0 80 80"><circle class="dash-ring-bg" cx="40" cy="40" r="34"/><circle class="dash-ring-fg" cx="40" cy="40" r="34" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/></svg>
                <span class="dash-ring-val">${score}%</span>
              </div>
              <p class="muted" style="font-size:13.5px">${checks.filter((c) => c.ok).length} sur ${checks.length} points essentiels validés.</p>
            </div>
            <div class="dash-checks">
              ${checks.map((c) => `
                <div class="dash-check">
                  <span class="dash-check-left"><span class="dash-dot${c.ok ? " ok" : ""}"></span><span>${esc(c.label)}</span></span>
                  <button type="button" class="admin-mini" data-jump="${c.tab}">${c.ok ? "Modifier" : "Compléter"}</button>
                </div>`).join("")}
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:20px">
          <div class="lg-glass dash-card${!ouvertes.has("dash:comp") ? " plie" : ""}">
            <div class="dash-card-head">
              <div class="admin-sec-toggle" data-toggle-card="dash:comp">
                <button type="button" class="admin-mini" data-toggle-card="dash:comp" aria-expanded="${ouvertes.has("dash:comp")}">${ouvertes.has("dash:comp") ? "−" : "+"}</button>
                <h2>Répartition des compétences</h2>
              </div>
              <button type="button" class="admin-mini" data-jump="competences">Gérer →</button>
            </div>
            <div class="admin-sec-body">
              <div class="dash-bars">
                ${cats.map(([nom, n]) => `
                  <div class="dash-bar-row">
                    <div class="dash-bar-lbl"><span>${esc(nom)}</span><span>${n}</span></div>
                    <div class="dash-track"><div class="dash-fill" style="width:${Math.round((n / maxCat) * 100)}%"></div></div>
                  </div>`).join("") || '<p class="muted">Aucune compétence enregistrée.</p>'}
              </div>
            </div>
          </div>

          <div class="lg-glass dash-card${!ouvertes.has("dash:recents") ? " plie" : ""}">
            <div class="dash-card-head">
              <div class="admin-sec-toggle" data-toggle-card="dash:recents">
                <button type="button" class="admin-mini" data-toggle-card="dash:recents" aria-expanded="${ouvertes.has("dash:recents")}">${ouvertes.has("dash:recents") ? "−" : "+"}</button>
                <h2>${messages.length ? "Derniers messages" : "Aperçu des projets"}</h2>
              </div>
              <button type="button" class="admin-mini" data-jump="${messages.length ? "messages" : "projets"}">Tout voir →</button>
            </div>
            <div class="admin-sec-body">
              <div class="dash-list">${recents || '<p class="muted">Aucun élément pour le moment.</p>'}</div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function vueProfil() {
    const reseaux = (D.reseaux || []).map((r, i) => `
      <div class="admin-subitem${carteEstPliee("reseaux", i) ? " plie" : ""}">
        ${barreItem(r.nom || `Réseau #${i + 1}`, "reseaux", i, D.reseaux.length, true)}
        <div class="admin-item-body">
          <div class="admin-grid-2">
            ${champ("Nom affiché", `reseaux.${i}.nom`, { ph: "GitHub" })}
            ${champ("Icône", `reseaux.${i}.icone`, { type: "select", options: [["github", "GitHub"], ["linkedin", "LinkedIn"], ["lien", "Lien générique"]] })}
          </div>
          ${champ("URL complète", `reseaux.${i}.url`, { type: "url", ph: "https://github.com/..." })}
        </div>
      </div>`).join("");

    const enBref = (D.enBref || []).map((pair, i) => `
      <div class="admin-subitem${carteEstPliee("enBref", i) ? " plie" : ""}">
        ${barreItem(pair[0] || `Ligne #${i + 1}`, "enBref", i, D.enBref.length, true)}
        <div class="admin-item-body">
          <div class="admin-grid-2">
            ${champ("Libellé", `enBref.${i}.0`, { ph: "Localisation" })}
            ${champ("Valeur", `enBref.${i}.1`, { ph: "Dakar, Sénégal" })}
          </div>
        </div>
      </div>`).join("");

    return `
      ${blocSection("sec:profil-id", "Identité &amp; Accueil", `
        <div class="admin-grid-2">
          ${champ("Nom complet", "nom")}
          ${champ("Initiales", "initiales")}
          ${champ("Titre / Spécialité", "titre")}
          ${champ("Ville / Pays", "ville")}
        </div>
        ${champ("Phrase d’accroche", "accroche", { type: "textarea" })}
        <div class="admin-grid-2" style="align-items:center">
          ${champ("Statut de disponibilité", "statut.texte", { ph: "Ouvert aux opportunités de stage" })}
          ${champ("Activer le statut disponible", "statut.disponible", { type: "checkbox" })}
        </div>
        ${champMedia("Photo de profil (format portrait ou carré)", "photo", "profil", "image/*")}
        ${champMedia("CV téléchargeable (PDF, vide = bouton masqué)", "cv", "cv", "application/pdf", false)}
      `)}
      ${blocSection("sec:profil-contact", "Contact &amp; Réseaux", `
        <div class="admin-grid-2">
          ${champ("Adresse e-mail", "email", { type: "email" })}
          ${champ("URL Formspree (alerte e-mail Gmail, optionnel)", "formspree", { type: "url", ph: "https://formspree.io/f/..." })}
        </div>
        ${champ("Texte de disponibilité (page Contact)", "disponibilite")}
        <div class="admin-sublist">
          <div class="admin-head"><strong>Réseaux sociaux (${(D.reseaux || []).length})</strong><button type="button" class="admin-mini" data-add="reseaux">+ Ajouter un réseau</button></div>
          ${reseaux || '<p class="muted">Aucun réseau.</p>'}
        </div>
        <div class="admin-sublist">
          <div class="admin-head"><strong>Encadré « En bref » (${(D.enBref || []).length})</strong><button type="button" class="admin-mini" data-add="enBref">+ Ajouter une ligne</button></div>
          ${enBref || '<p class="muted">Aucune ligne.</p>'}
        </div>
      `)}`;
  }

  function vueParcours() {
    const liste = D.parcours || [];
    const items = liste.map((x, i) => {
      if (!correspond(`${x.titre} ${x.lieu} ${x.type} ${x.periode} ${x.detail}`, "parcours")) return "";
      const estPlie = carteEstPliee("parcours", i);
      return `
      <div class="admin-item${estPlie ? " plie" : ""}">
        ${barreItem(`${x.titre || "Nouvelle étape"} · ${x.periode || ""}`, "parcours", i, liste.length, true)}
        <div class="admin-item-body">
          <div class="admin-grid-2">
            ${champ("Période", `parcours.${i}.periode`, { ph: "2024 – aujourd’hui" })}
            ${champ("Type", `parcours.${i}.type`, { type: "select", options: [["Formation", "Formation"], ["Expérience", "Expérience"], ["Certification", "Certification"]] })}
            ${champ("Titre", `parcours.${i}.titre`)}
            ${champ("Établissement / Entreprise", `parcours.${i}.lieu`)}
          </div>
          ${champ("Résumé court (visible dans le flux)", `parcours.${i}.detail`, { type: "textarea" })}
          ${champ("Texte détaillé (« En savoir plus »)", `parcours.${i}.plus`, { type: "textarea" })}
          ${champ("Points clés / matières / missions (1 par ligne)", `parcours.${i}.points`, { type: "textarea", lines: true })}
          ${champMedia("Image illustrant l’étape", `parcours.${i}.image`, "parcours", "image/*")}
          <div class="admin-grid-2">
            ${champ("Légende de l’image", `parcours.${i}.legende`)}
            ${champ("Lien externe (optionnel, ex. badge)", `parcours.${i}.lien`, { type: "url" })}
            ${champ("Texte du lien (optionnel)", `parcours.${i}.lienTexte`, { ph: "Vérifier la certification" })}
            ${champ("Marquer comme « À venir » (pointillés)", `parcours.${i}.aVenir`, { type: "checkbox" })}
          </div>
        </div>
      </div>`;
    }).join("");

    return `<div class="lg-glass admin-section">
      <div class="admin-head">
        <h2>Parcours (${liste.length})</h2>
        <button type="button" class="btn btn-pri btn-sm lg-btn-pri" data-add="parcours">+ Ajouter une étape</button>
      </div>
      ${barreRecherche("parcours", "Filtrer par titre, lieu, période ou type…", "parcours", liste.length)}
      ${items || '<p class="muted">Aucune étape correspondante.</p>'}
    </div>`;
  }

  function vueCompetences() {
    const icones = [
      ["htmlcss", "Logo HTML / CSS"],
      ["react", "Logo JavaScript / React"],
      ["python", "Logo Python"],
      ["phpsql", "Logo PHP / SQL"],
      ["reseaux", "Logo Réseaux TCP/IP"],
      ["linux", "Logo Linux / Terminal"],
      ["securite", "Logo Sécurité / OWASP"],
      ["defaut", "Logo Code générique"],
    ];
    const liste = D.competences || [];
    const items = liste.map((c, i) => {
      if (!correspond(`${c.nom} ${c.categorie} ${c.resume} ${(c.notions || []).join(" ")}`, "competences")) return "";
      const estPlie = carteEstPliee("competences", i);
      return `
      <div class="admin-item${estPlie ? " plie" : ""}">
        ${barreItem(`${c.nom || `Compétence #${i + 1}`} · ${c.categorie || ""}`, "competences", i, liste.length, true)}
        <div class="admin-item-body">
          <div class="admin-grid-2">
            ${champ("Nom de la technologie", `competences.${i}.nom`)}
            ${champ("Catégorie", `competences.${i}.categorie`, { type: "select", options: [["Développement", "Développement"], ["Réseaux", "Réseaux"], ["Sécurité", "Sécurité"]] })}
            ${champ("Logo intégré (ou chemin personnalisé ci-dessous)", `competences.${i}.icone`, { type: "select", options: icones.some(([v]) => v === c.icone) ? icones : [[c.icone || "defaut", `Perso : ${c.icone}`], ...icones] })}
            ${champ("Projets liés (slugs séparés par des virgules)", `competences.${i}.projets`, { csv: true, ph: "suivi-depenses" })}
          </div>
          ${champMedia("Ou uploader / indiquer un logo personnalisé", `competences.${i}.icone`, "logos", "image/*")}
          ${champ("Résumé court (sur la carte)", `competences.${i}.resume`)}
          ${champ("Description détaillée (dans la vue zoomée)", `competences.${i}.detail`, { type: "textarea" })}
          ${champ("Notions clés (séparées par des virgules)", `competences.${i}.notions`, { csv: true })}
        </div>
      </div>`;
    }).join("");

    return `
      <div class="lg-glass admin-section">
        <div class="admin-head">
          <h2>Compétences (${liste.length})</h2>
          <button type="button" class="btn btn-pri btn-sm lg-btn-pri" data-add="competences">+ Ajouter une compétence</button>
        </div>
        ${barreRecherche("competences", "Filtrer une technologie, catégorie ou notion…", "competences", liste.length)}
        ${items || '<p class="muted">Aucune compétence correspondante.</p>'}
      </div>
      ${blocSection("sec:comp-outils", "Outils &amp; apprentissage en cours", `
        ${champ("Outils du quotidien (séparés par des virgules)", "outils", { csv: true })}
        ${champ("En cours d’apprentissage (séparés par des virgules)", "apprentissage", { csv: true })}
      `)}`;
  }

  function vueProjets() {
    const liste = D.projets || [];
    const items = liste.map((p, i) => {
      if (!correspond(`${p.titre} ${p.slug} ${p.resume} ${(p.stack || []).join(" ")} ${(p.categories || []).join(" ")}`, "projets")) return "";
      const estPlie = carteEstPliee("projets", i);
      const medias = (p.medias || []).map((m, j) => `
        <div class="admin-subitem${carteEstPliee(`projets.${i}.medias`, j) ? " plie" : ""}">
          ${barreItem(`Média #${j + 1} (${m.type === "vid" ? "Vidéo" : "Image"})`, `projets.${i}.medias`, j, p.medias.length, true)}
          <div class="admin-item-body">
            <div class="admin-grid-2">
              ${champ("Type", `projets.${i}.medias.${j}.type`, { type: "select", options: [["img", "Image"], ["vid", "Vidéo (.mp4 / .webm)"]] })}
              ${champ("Légende", `projets.${i}.medias.${j}.legende`)}
            </div>
            ${champMedia("Fichier image ou vidéo", `projets.${i}.medias.${j}.src`, "projets", m.type === "vid" ? "video/mp4,video/webm" : "image/*", m.type !== "vid")}
            ${m.type === "vid" ? champMedia("Image de couverture (poster vidéo, optionnel)", `projets.${i}.medias.${j}.poster`, "projets", "image/*") : ""}
          </div>
        </div>`).join("");

      return `<div class="admin-item${estPlie ? " plie" : ""}">
        ${barreItem(`${p.titre || `Projet #${i + 1}`}${p.aVenir ? " · À venir" : ""}`, "projets", i, liste.length, true)}
        <div class="admin-item-body">
          <div class="admin-grid-2">
            ${champ("Titre", `projets.${i}.titre`)}
            ${champ("Identifiant URL (slug sans espace)", `projets.${i}.slug`, { ph: "mon-projet" })}
            ${champ("Rôle", `projets.${i}.role`, { ph: "Développeur full-stack" })}
            ${champ("Période", `projets.${i}.periode`, { ph: "Mars 2026" })}
            ${champ("Statut", `projets.${i}.statut`, { ph: "Terminé" })}
            ${champ("Catégories (séparées par des virgules)", `projets.${i}.categories`, { csv: true, ph: "Web, Sécurité" })}
          </div>
          ${champ("Technologies / Stack (séparées par des virgules)", `projets.${i}.stack`, { csv: true })}
          ${champ("Résumé (1 à 2 lignes)", `projets.${i}.resume`, { type: "textarea" })}
          <div class="admin-grid-2">
            ${champ("Lien démo en ligne", `projets.${i}.demo`, { type: "url" })}
            ${champ("Lien code source (GitHub)", `projets.${i}.code`, { type: "url" })}
          </div>
          ${champ("Marquer comme « À venir » (carte sans fiche)", `projets.${i}.aVenir`, { type: "checkbox" })}
          ${champ("Étude de cas : Le problème", `projets.${i}.probleme`, { type: "textarea" })}
          ${champ("Étude de cas : Ma démarche", `projets.${i}.demarche`, { type: "textarea" })}
          ${champ("Étude de cas : Ce que j’ai appris", `projets.${i}.appris`, { type: "textarea" })}
          ${champ("Résultats marquants (1 par ligne)", `projets.${i}.resultats`, { type: "textarea", lines: true })}
          <div class="admin-sublist">
            <div class="admin-head"><strong>Galerie photos &amp; vidéos (${(p.medias || []).length})</strong><button type="button" class="admin-mini" data-add-sub="projets.${i}.medias" data-kind="media">+ Ajouter un média</button></div>
            ${medias || '<p class="muted">Aucun média dans la galerie.</p>'}
          </div>
        </div>
      </div>`;
    }).join("");

    return `<div class="lg-glass admin-section">
      <div class="admin-head">
        <h2>Projets &amp; galeries (${liste.length})</h2>
        <button type="button" class="btn btn-pri btn-sm lg-btn-pri" data-add="projets">+ Ajouter un projet</button>
      </div>
      ${barreRecherche("projets", "Filtrer par titre, stack ou catégorie…", "projets", liste.length)}
      ${items || '<p class="muted">Aucun projet correspondant.</p>'}
    </div>`;
  }

  function vueModules() {
    const liste = D.modules || [];
    const items = liste.map((m, i) => {
      if (!correspond(`${m.titre} ${m.statut} ${m.texte}`, "modules")) return "";
      const estPlie = carteEstPliee("modules", i);
      const entries = (m.elements || []).map((x, j) => `
        <div class="admin-subitem${carteEstPliee(`modules.${i}.elements`, j) ? " plie" : ""}">
          ${barreItem(x.titre || `Contenu #${j + 1}`, `modules.${i}.elements`, j, m.elements.length, true)}
          <div class="admin-item-body">
            <div class="admin-grid-2">
              ${champ("Titre du contenu", `modules.${i}.elements.${j}.titre`)}
              ${champ("Date / Statut", `modules.${i}.elements.${j}.date`, { ph: "Décembre 2026" })}
            </div>
            ${champ("Texte", `modules.${i}.elements.${j}.texte`, { type: "textarea" })}
            ${champMedia("Photo / Capture / Badge", `modules.${i}.elements.${j}.image`, "modules", "image/*")}
            <div class="admin-grid-2">
              ${champ("Légende sous l’image", `modules.${i}.elements.${j}.legende`)}
              ${champ("Lien externe (optionnel)", `modules.${i}.elements.${j}.lien`, { type: "url" })}
              ${champ("Texte du lien", `modules.${i}.elements.${j}.lienTexte`, { ph: "Lire la suite" })}
            </div>
          </div>
        </div>`).join("");

      return `<div class="admin-item${estPlie ? " plie" : ""}">
        ${barreItem(`${m.titre || `Module #${i + 1}`} · ${(m.elements || []).length} contenu${(m.elements || []).length > 1 ? "s" : ""}`, "modules", i, liste.length, true)}
        <div class="admin-item-body">
          <div class="admin-grid-2">
            ${champ("Titre du module", `modules.${i}.titre`)}
            ${champ("Badge de statut", `modules.${i}.statut`, { ph: "Actif, En cours ou Bientôt" })}
          </div>
          ${champ("Description courte", `modules.${i}.texte`)}
          ${champMedia("Image d’aperçu sur la carte (accueil)", `modules.${i}.image`, "modules", "image/*")}
          <div class="admin-sublist">
            <div class="admin-head"><strong>Contenus (texte + image)</strong><button type="button" class="admin-mini" data-add-sub="modules.${i}.elements" data-kind="entry">+ Ajouter un contenu</button></div>
            ${entries || '<p class="muted">Aucun contenu dans ce module.</p>'}
          </div>
        </div>
      </div>`;
    }).join("");

    return `<div class="lg-glass admin-section">
      <div class="admin-head">
        <h2>Write-ups, Blog &amp; Certifications (${liste.length})</h2>
        <button type="button" class="btn btn-pri btn-sm lg-btn-pri" data-add="modules">+ Ajouter un module</button>
      </div>
      ${barreRecherche("modules", "Filtrer les modules éditoriaux…", "modules", liste.length)}
      ${items || '<p class="muted">Aucun module correspondant.</p>'}
    </div>`;
  }

  function vueMedias() {
    const { presents, manquants } = collecterMedias();
    const cartes = presents.map((m) => {
      const visuel = m.type === "vid"
        ? `<video src="${esc(m.src)}" muted playsinline preload="metadata"></video>`
        : m.type === "pdf"
          ? `<div class="media-visuel-vide">Document PDF<br>CV téléchargeable</div>`
          : `<img src="${esc(m.src)}" alt="${esc(m.label)}" loading="lazy">`;
      return `<article class="media-card">
        <div class="media-visuel">${visuel}</div>
        <div class="media-corps">
          <strong>${esc(m.label)}</strong>
          <span class="media-url" title="${esc(m.src)}">${esc(m.src)}</span>
          <div class="media-acts">
            <button type="button" class="admin-mini" data-copy="${esc(m.src)}">Copier URL</button>
            <button type="button" class="admin-mini" data-jump="${esc(m.tab)}">Ouvrir</button>
          </div>
        </div>
      </article>`;
    }).join("");

    const vides = manquants.map((m) => `
      <div class="dash-check">
        <span class="dash-check-left"><span class="dash-dot"></span><span>${esc(m.label)}</span></span>
        <button type="button" class="admin-mini" data-jump="${esc(m.tab)}">Ajouter un média →</button>
      </div>`).join("");

    return `
      ${blocSection("sec:medias-actifs", `Médiathèque (${presents.length} actif${presents.length > 1 ? "s" : ""})`, `
        <div class="media-grid">${cartes || '<p class="muted">Aucun média renseigné pour le moment.</p>'}</div>
      `, { sub: "Vue centralisée de toutes les images, vidéos et documents utilisés sur ton portfolio." })}
      ${manquants.length ? blocSection("sec:medias-vides", `Emplacements sans média (${manquants.length})`, `
        <div class="dash-checks">${vides}</div>
      `) : ""}`;
  }

  function vueApparence() {
    const app = D.apparence || {};
    const pal = app.palette || "defaut";
    const palettes = [
      ["defaut", "Obsidian & Lime", "Noir profond et vert lime électrique", ["#080a08", "#141a15", "#a3f53c", "#f4f7f4"]],
      ["obsidienne", "Or & Obsidienne", "Noir profond et or champagne", ["#0e0e11", "#24242c", "#f3d082", "#fce3a2"]],
      ["emeraude", "Émeraude & Nuit", "Vert cyber et menthe lumineuse", ["#041c17", "#134e40", "#6ee7b7", "#a7f3d0"]],
      ["cobalt", "Cobalt & Ardoise", "Bleu nuit technique et ciel", ["#071226", "#1d3566", "#93c5fd", "#bfdbfe"]],
    ];

    return `
      ${blocSection("sec:app-gen", "Apparence, Thème &amp; Effets", `
        <div class="admin-grid-2">
          ${champ("Thème par défaut (nouveaux visiteurs)", "apparence.themeDefaut", {
            type: "select",
            defaut: "auto",
            options: [["auto", "Automatique (système du visiteur)"], ["dark", "Thème sombre par défaut"], ["light", "Thème clair par défaut"]],
          })}
          ${champ("Mode Neige de Noël", "apparence.neige", {
            type: "select",
            defaut: "auto",
            options: [["auto", "Automatique (actif en décembre)"], ["on", "Toujours activé (toute l’année)"], ["off", "Désactivé"]],
          })}
          ${champ("Texte principal du logo", "apparence.logoTag", { defaut: "PORTFOLIO", ph: "PORTFOLIO" })}
          ${champ("Sous-titre du logo", "apparence.logoSub", { defaut: "DEV · NET · SEC", ph: "DEV · NET · SEC" })}
        </div>
        <div class="admin-grid-2">
          ${champ("Animation Magnetic Dock sur le menu ordinateur", "apparence.dock", { type: "checkbox", defaut: true })}
          ${champ("Rideau d’introduction à l’ouverture de l’accueil", "apparence.chargeur", { type: "checkbox", defaut: true })}
        </div>
      `, { sub: "Pilote le thème par défaut, les effets saisonniers et les animations du site public." })}
      ${blocSection("sec:app-pal", "Palette du thème sombre", `
        <div class="palette-grid">
          ${palettes.map(([id, nom, desc, cols]) => `
            <button type="button" class="palette-opt" data-palette="${id}" aria-pressed="${pal === id}">
              <span class="palette-swatches">${cols.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
              <strong>${esc(nom)}</strong>
              <small>${esc(desc)}</small>
            </button>`).join("")}
        </div>
      `, { sub: "Sélectionne l’ambiance chromatique du mode sombre sur le site public." })}`;
  }

  function vueSeo() {
    const seo = D.seo || {};
    const titre = seo.titre || `${D.nom || "Mohamed HARO"} – Portfolio`;
    const desc = seo.description || `Portfolio de ${D.nom || "Mohamed HARO"}, ${D.titre || ""}.`;
    const len = desc.length;
    const cls = len >= 80 && len <= 160 ? "ok" : "warn";

    return `
      ${blocSection("sec:seo-meta", "SEO &amp; Partage social", `
        ${champ("Titre principal de la page d’accueil", "seo.titre", { ph: `${D.nom || "Mohamed HARO"} – Portfolio` })}
        ${champ("Meta description (idéalement entre 80 et 160 caractères)", "seo.description", { type: "textarea", ph: "Étudiant en informatique, réseaux et cybersécurité à Dakar…" })}
        <span class="seo-count ${cls}" id="seo-count">${len} / 160 caractères ${cls === "ok" ? "· Longueur optimale" : "· Conseillé : 80–160"}</span>

        <div class="seo-preview" id="seo-preview">
          <span class="seo-url">${esc(location.origin)}/index.html</span>
          <span class="seo-title" id="seo-prev-t">${esc(titre)}</span>
          <span class="seo-desc" id="seo-prev-d">${esc(desc)}</span>
        </div>
      `, { sub: "Contrôle le titre et la description affichés dans Google, LinkedIn et les aperçus de liens." })}
      ${blocSection("sec:seo-vis", "Visibilité des sections de l’accueil", `
        <div class="admin-grid-2">
          ${champ("Masquer la section « Sélection » (projet à la une)", "seo.masquerUne", { type: "checkbox" })}
          ${champ("Masquer la section « Navigation / En un coup d’œil »", "seo.masquerNav", { type: "checkbox" })}
          ${champ("Masquer la section « Ce qui arrive » (modules)", "seo.masquerModules", { type: "checkbox" })}
        </div>
      `, { sub: "Masque temporairement une section pendant que tu prépares son contenu." })}`;
  }

  function vueOutils() {
    const etat = SB && SB.pret
      ? `<p><strong>Connecté à Supabase :</strong> <code>${esc(SB.config.url)}</code> · table <code>${esc(SB.config.table)}</code> · bucket <code>${esc(SB.config.bucket)}</code>.</p>`
      : `<p class="muted">Supabase n’est pas encore renseigné dans <code>assets/js/config.js</code>. Une fois ton URL et ta clé <code>anonKey</code> ajoutées, cet espace demandera ton e-mail et ton mot de passe Supabase pour publier en ligne depuis n’importe quel appareil.</p>`;

    return `
      ${blocSection("sec:out-sb", "Connexion Supabase", `
        ${etat}
        <div class="btns">
          <button type="button" class="btn btn-pri btn-sm lg-btn-pri" id="btn-sync-now">Enregistrer &amp; publier maintenant</button>
          ${!SB.pret ? '<button type="button" class="btn btn-sec btn-sm lg-btn" id="btn-reset-local">Réinitialiser depuis data.js</button>' : ""}
        </div>
      `)}
      ${blocSection("sec:out-exp", "Sauvegarde &amp; Export hors-ligne", `
        <p class="muted">Télécharge à tout moment une copie complète de tes données (au format <code>data.js</code> ou JSON) ou réimporte une sauvegarde.</p>
        <div class="btns">
          <button type="button" class="btn btn-sec btn-sm lg-btn" id="btn-dl-datajs">Télécharger data.js</button>
          <button type="button" class="btn btn-sec btn-sm lg-btn" id="btn-dl-json">Exporter JSON</button>
          <label class="admin-upload-btn">
            <span>Importer JSON</span>
            <input type="file" accept="application/json" id="input-import-json">
          </label>
        </div>
      `)}`;
  }

  function majBadgeMessages() {
    const b = $("#badge-nonlus");
    if (!b) return;
    const n = messages.filter((m) => !m.lu).length;
    b.textContent = String(n);
    b.hidden = n === 0;
  }

  async function chargerMessages(silencieux = false) {
    if (!SB || !SB.pret) return;
    chargementMessages = true;
    if (onglet === "messages") dessiner();
    try {
      messages = await SB.listerMessages();
      messagesCharges = true;
      majBadgeMessages();
    } catch (err) {
      if (!silencieux) toast(err.message || "Impossible de charger les messages.", true);
    } finally {
      chargementMessages = false;
      if (onglet === "messages" || onglet === "apercu") dessiner();
    }
  }

  function formaterDate(iso) {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
    } catch { return iso; }
  }

  function vueMessages() {
    if (!SB || !SB.pret) {
      return `<div class="lg-glass admin-section"><h2>Messages reçus</h2><p class="muted">Connecte Supabase dans <code>assets/js/config.js</code> pour recevoir et lire les messages de tes visiteurs ici.</p></div>`;
    }
    const nonLus = messages.filter((m) => !m.lu).length;
    const filtresListe = messages.filter((m) => {
      if (filtreMsg === "nonlus" && m.lu) return false;
      return correspond(`${m.nom} ${m.email} ${m.sujet} ${m.message}`, "messages");
    });
    const liste = filtresListe.map((m) => {
      const reSujet = encodeURIComponent(`Re: ${m.sujet || "Votre message sur mon portfolio"}`);
      const cleMsg = `msg:${m.id}`;
      const estPlie = !ouvertes.has(cleMsg);
      return `<article class="msg-carte${m.lu ? "" : " non-lu"}${estPlie ? " plie" : ""}">
        <div class="msg-tete">
          <div class="admin-sec-toggle" data-toggle-card="${esc(cleMsg)}">
            <button type="button" class="admin-mini" data-toggle-card="${esc(cleMsg)}" aria-expanded="${!estPlie}">${estPlie ? "+" : "−"}</button>
            <div class="msg-expediteur">
              <strong>${esc(m.nom)}</strong>
              ${m.sujet ? `<span class="muted">· ${esc(m.sujet)}</span>` : ""}
              ${m.lu ? '<span class="puce">Lu</span>' : '<span class="puce puce-accent">Non lu</span>'}
            </div>
          </div>
          <span class="msg-date">${esc(formaterDate(m.created_at))}</span>
        </div>
        <div class="admin-item-body">
          <a href="mailto:${esc(m.email)}" style="font-size:13.5px">${esc(m.email)}</a>
          <p class="msg-corps muted">${esc(m.message)}</p>
          <div class="msg-actions">
            <a class="admin-mini" style="display:inline-flex;align-items:center;text-decoration:none" href="mailto:${esc(m.email)}?subject=${reSujet}">Répondre par e-mail</a>
            <button type="button" class="admin-mini" data-msg-act="toggle" data-msg-id="${esc(m.id)}" data-lu="${m.lu ? "1" : "0"}">${m.lu ? "Marquer non lu" : "Marquer comme lu"}</button>
            <button type="button" class="admin-mini danger" data-msg-act="del" data-msg-id="${esc(m.id)}">Supprimer</button>
          </div>
        </div>
      </article>`;
    }).join("");

    return `<div class="lg-glass admin-section">
      <div class="admin-head">
        <div>
          <h2>Messages reçus</h2>
          <p class="muted" style="font-size:14px">${messages.length} message${messages.length > 1 ? "s" : ""} · ${nonLus} non lu${nonLus > 1 ? "s" : ""}</p>
        </div>
        <button type="button" class="btn btn-sec btn-sm lg-btn" id="btn-refresh-msg"${chargementMessages ? " disabled" : ""}>${chargementMessages ? "Actualisation…" : "Actualiser"}</button>
      </div>
      <div class="admin-toolbar">
        <input type="search" class="admin-search" data-search="messages" value="${esc(recherche.messages || "")}" placeholder="Rechercher un expéditeur, sujet ou message…">
        <button type="button" class="admin-mini" data-msg-filtre="tous" aria-pressed="${filtreMsg === "tous"}">Tous (${messages.length})</button>
        <button type="button" class="admin-mini" data-msg-filtre="nonlus" aria-pressed="${filtreMsg === "nonlus"}">Non lus (${nonLus})</button>
      </div>
      ${chargementMessages && !messagesCharges ? '<p class="muted">Chargement des messages…</p>' : (liste || '<p class="muted">Aucun message correspondant pour le moment.</p>')}
    </div>`;
  }

  function allerOnglet(cible) {
    onglet = cible;
    dessiner();
    if (onglet === "messages" && !messagesCharges) chargerMessages();
  }

  function dessiner() {
    const vues = {
      apercu: vueApercu,
      profil: vueProfil,
      parcours: vueParcours,
      competences: vueCompetences,
      projets: vueProjets,
      modules: vueModules,
      medias: vueMedias,
      apparence: vueApparence,
      seo: vueSeo,
      messages: vueMessages,
      outils: vueOutils,
    };
    $("#admin-panel").innerHTML = (vues[onglet] || vueApercu)();
    $$(".admin-tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === onglet));
  }

  /* ── Palette de commandes rapide (Ctrl+K) ───────────────────── */
  function initPaletteCommandes() {
    const fond = $("#cmd-fond"), input = $("#cmd-input"), list = $("#cmd-list");
    const ACTIONS = [
      { nom: "Vue d’ensemble du studio", cat: "Navigation", run: () => allerOnglet("apercu") },
      { nom: "Profil & Contact", cat: "Contenu", run: () => allerOnglet("profil") },
      { nom: "Parcours (frise chronologique)", cat: "Contenu", run: () => allerOnglet("parcours") },
      { nom: "Compétences & outils", cat: "Contenu", run: () => allerOnglet("competences") },
      { nom: "Projets & galeries", cat: "Contenu", run: () => allerOnglet("projets") },
      { nom: "Write-ups, Blog & Certifications", cat: "Contenu", run: () => allerOnglet("modules") },
      { nom: "Médiathèque (images, vidéos & CV)", cat: "Contenu", run: () => allerOnglet("medias") },
      { nom: "Messages reçus", cat: "Pilotage", run: () => allerOnglet("messages") },
      { nom: "Apparence, Thème & Effets", cat: "Système", run: () => allerOnglet("apparence") },
      { nom: "SEO & Visibilité des sections", cat: "Système", run: () => allerOnglet("seo") },
      { nom: "Sauvegarde & Cloud Supabase", cat: "Système", run: () => allerOnglet("outils") },
      { nom: "Créer un nouveau projet", cat: "Action", run: () => creerRapide("projets") },
      { nom: "Ajouter une étape au parcours", cat: "Action", run: () => creerRapide("parcours") },
      { nom: "Ouvrir l’aperçu live multi-écrans", cat: "Action", run: () => ouvrirApercuLive() },
      { nom: "Enregistrer & publier les modifications", cat: "Action", run: () => publier() },
      { nom: "Télécharger une sauvegarde data.js", cat: "Export", run: () => exporterDataJs() },
      { nom: "Changer le thème (clair / sombre)", cat: "Affichage", run: () => $("#admin-theme").click() },
    ];

    const rendre = (q = "") => {
      const s = q.trim().toLowerCase();
      const res = ACTIONS.filter((a) => !s || a.nom.toLowerCase().includes(s) || a.cat.toLowerCase().includes(s));
      list.innerHTML = res.map((a, idx) =>
        `<button type="button" class="admin-cmd-item" data-cmd-idx="${ACTIONS.indexOf(a)}"><span>${esc(a.nom)}</span><small>${esc(a.cat)}</small></button>`
      ).join("") || '<p class="muted" style="padding:14px">Aucune commande trouvée.</p>';
    };

    const ouvrir = () => {
      if ($("#vue-app").hidden) return;
      fond.hidden = false;
      input.value = "";
      rendre("");
      requestAnimationFrame(() => input.focus());
    };
    const fermer = () => { fond.hidden = true; };

    $("#btn-cmd").addEventListener("click", ouvrir);
    input.addEventListener("input", () => rendre(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const premier = $(".admin-cmd-item", list);
        if (premier) premier.click();
      }
    });
    list.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cmd-idx]");
      if (!b) return;
      const a = ACTIONS[Number(b.dataset.cmdIdx)];
      fermer();
      if (a) a.run();
    });
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (fond.hidden) ouvrir(); else fermer();
      } else if (e.key === "Escape" && !fond.hidden) {
        fermer();
      }
    });
  }

  /* ── Aperçu live multi-écrans (Ordinateur / Tablette / Mobile) ── */
  let ouvrirApercuLive = () => {};
  function initApercuLive() {
    const fond = $("#preview-fond"), frame = $("#preview-frame"), sel = $("#preview-page"), stage = $("#preview-stage");
    const charger = () => {
      const page = sel.value || "index.html";
      frame.src = `${page}?preview=${Date.now()}`;
    };
    ouvrirApercuLive = () => {
      fond.hidden = false;
      charger();
    };
    const fermer = () => { fond.hidden = true; frame.src = "about:blank"; };

    $("#btn-preview").addEventListener("click", ouvrirApercuLive);
    $("#preview-close").addEventListener("click", fermer);
    $("#preview-refresh").addEventListener("click", charger);
    sel.addEventListener("change", charger);
    $("#preview-devices").addEventListener("click", (e) => {
      const b = e.target.closest("[data-dev]");
      if (!b) return;
      stage.dataset.dev = b.dataset.dev;
      $$("[data-dev]", $("#preview-devices")).forEach((x) => x.setAttribute("aria-pressed", x === b));
    });
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !fond.hidden) fermer(); });
  }

  /* ── Actions & événements du panneau ────────────────────────── */
  function telecharger(nom, contenu, mime) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([contenu], { type: mime }));
    a.download = nom;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function exporterDataJs() {
    telecharger("data.js", `window.SITE = ${JSON.stringify(D, null, 2)};\n`, "application/javascript;charset=utf-8");
    toast("Fichier data.js téléchargé !");
  }

  function creerRapide(k) {
    enregistrerSnapshot(true);
    if (!Array.isArray(D[k])) D[k] = [];
    const modeles = {
      parcours: { periode: "2026", titre: "Nouvelle étape", lieu: "", detail: "", plus: "", points: [], image: "", legende: "", lien: "", type: "Formation", aVenir: false },
      projets: { slug: `projet-${Date.now().toString().slice(-4)}`, titre: "Nouveau projet", resume: "", role: "", periode: "", statut: "En cours", categories: ["Web"], stack: [], medias: [], probleme: "", demarche: "", appris: "", resultats: [], demo: "", code: "", aVenir: false },
    };
    if (modeles[k]) {
      D[k].unshift(clone(modeles[k]));
      ouvertes.add(clePlie(k, 0));
      marquerModifie(false);
    }
    allerOnglet(k);
    toast(k === "projets" ? "Nouveau projet créé en tête de liste." : "Nouvelle étape ajoutée au parcours.");
  }

  function estErreurSession(err) {
    if (!err) return false;
    if (err.status === 401 || err.status === 403) return true;
    return /session expir/i.test(String(err.message || ""));
  }

  async function publier() {
    const btn = $("#btn-publier");
    btn.disabled = true;
    const span = $("span", btn) || btn;
    const prev = span.textContent;
    span.textContent = "Enregistrement…";
    try {
      const res = await SB.enregistrerContenu(D);
      modifie = false;
      majStatut();
      toast(res.mode === "supabase"
        ? "Publié sur Supabase ! Le site en ligne est à jour."
        : "Enregistré dans l’aperçu local ! Ouvre l’aperçu live pour voir tes changements.");
    } catch (err) {
      if (estErreurSession(err)) { expirerSession(); return; }
      toast(err.message || "Erreur lors de l’enregistrement.", true);
    } finally {
      btn.disabled = false;
      span.textContent = prev;
    }
  }

  function lierEvenements() {
    $("#admin-tabs").addEventListener("click", (e) => {
      const b = e.target.closest(".admin-tab");
      if (!b) return;
      allerOnglet(b.dataset.tab);
    });

    $("#btn-publier").addEventListener("click", publier);
    $("#btn-undo").addEventListener("click", annuler);
    $("#btn-redo").addEventListener("click", retablir);

    window.addEventListener("beforeunload", (e) => {
      if (modifie) { e.preventDefault(); e.returnValue = ""; }
    });

    document.addEventListener("keydown", (e) => {
      if ($("#vue-app").hidden) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        publier();
      } else if (mod && e.key.toLowerCase() === "z" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault();
        if (e.shiftKey) retablir(); else annuler();
      } else if (mod && e.key.toLowerCase() === "y" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault();
        retablir();
      }
    });

    const panel = $("#admin-panel");

    panel.addEventListener("input", (e) => {
      const el = e.target;
      if (el.dataset.search) {
        const pos = el.selectionStart;
        recherche[el.dataset.search] = el.value;
        dessiner();
        const fresh = $(`[data-search="${el.dataset.search}"]`, panel);
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
        return;
      }
      const path = el.dataset.path;
      if (!path) return;
      marquerModifie(true);
      let val;
      if (el.type === "checkbox") val = el.checked;
      else if (el.dataset.mode === "lines") val = textToList(el.value, true);
      else if (el.dataset.mode === "csv") val = textToList(el.value, false);
      else val = el.value;
      ecrireChemin(D, path, val);

      /* Mise à jour en temps réel de l'aperçu SEO */
      if (path === "seo.titre" || path === "seo.description") {
        const pt = $("#seo-prev-t"), pd = $("#seo-prev-d"), pc = $("#seo-count");
        if (pt) pt.textContent = (D.seo && D.seo.titre) || `${D.nom || "Mohamed HARO"} – Portfolio`;
        const txt = (D.seo && D.seo.description) || `Portfolio de ${D.nom || "Mohamed HARO"}, ${D.titre || ""}.`;
        if (pd) pd.textContent = txt;
        if (pc) {
          const ok = txt.length >= 80 && txt.length <= 160;
          pc.className = `seo-count ${ok ? "ok" : "warn"}`;
          pc.textContent = `${txt.length} / 160 caractères ${ok ? "· Longueur optimale" : "· Conseillé : 80–160"}`;
        }
      }
    });

    panel.addEventListener("change", async (e) => {
      const el = e.target;
      if (el.tagName === "SELECT" && el.dataset.path) {
        enregistrerSnapshot(true);
        ecrireChemin(D, el.dataset.path, el.value);
        marquerModifie(false);
        dessiner();
        return;
      }
      if (el.type === "checkbox" && el.dataset.path) {
        enregistrerSnapshot(true);
        ecrireChemin(D, el.dataset.path, el.checked);
        marquerModifie(false);
        return;
      }
      if (el.id === "input-import-json" && el.files && el.files[0]) {
        try {
          const txt = await el.files[0].text();
          const obj = JSON.parse(txt);
          if (!obj || typeof obj !== "object") throw new Error("Fichier JSON invalide.");
          enregistrerSnapshot(true);
          D = Object.assign(clone(window.SITE || {}), obj);
          marquerModifie(false);
          dessiner();
          toast("Sauvegarde JSON importée ! Clique sur « Enregistrer & publier » pour valider.");
        } catch (err) {
          toast(err.message || "Impossible d’importer ce fichier JSON.", true);
        }
        return;
      }
      const upPath = el.dataset.uploadPath;
      if (upPath && el.files && el.files[0]) {
        const fichier = el.files[0];
        toast(`Upload de ${fichier.name}…`);
        try {
          const res = await SB.uploaderFichier(fichier, el.dataset.uploadDir || "uploads");
          enregistrerSnapshot(true);
          ecrireChemin(D, upPath, res.url);
          marquerModifie(false);
          dessiner();
          toast(res.mode === "supabase" ? "Fichier uploadé sur Supabase Storage !" : "Aperçu chargé en mode local.");
        } catch (err) {
          if (estErreurSession(err)) { expirerSession(); return; }
          toast(err.message || "Échec de l’upload.", true);
        }
      }
    });

    panel.addEventListener("click", async (e) => {
      const toggleCard = e.target.closest("[data-toggle-card]");
      if (toggleCard && !e.target.closest(".admin-mini-btns")) {
        const cle = toggleCard.dataset.toggleCard;
        if (ouvertes.has(cle)) ouvertes.delete(cle); else ouvertes.add(cle);
        dessiner();
        return;
      }

      const btn = e.target.closest("button");
      if (!btn) return;

      if (btn.dataset.foldAll) {
        const arrPath = btn.dataset.foldAll;
        const len = Number(btn.dataset.foldLen) || 0;
        const cles = Array.from({ length: len }, (_, i) => clePlie(arrPath, i));
        const tousPlies = cles.every((k) => !ouvertes.has(k));
        cles.forEach((k) => (tousPlies ? ouvertes.add(k) : ouvertes.delete(k)));
        dessiner();
        return;
      }

      if (btn.dataset.palette) {
        enregistrerSnapshot(true);
        ecrireChemin(D, "apparence.palette", btn.dataset.palette);
        marquerModifie(false);
        dessiner();
        toast("Palette sélectionnée — publie pour l’appliquer sur le site.");
        return;
      }

      if (btn.dataset.copy) {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          toast("URL copiée dans le presse-papiers !");
        } catch {
          toast("Copie impossible dans ce navigateur.", true);
        }
        return;
      }

      if (btn.dataset.msgFiltre) {
        filtreMsg = btn.dataset.msgFiltre;
        dessiner();
        return;
      }

      if (btn.dataset.jump) {
        allerOnglet(btn.dataset.jump);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (btn.dataset.quickAdd) {
        creerRapide(btn.dataset.quickAdd);
        return;
      }

      if (btn.id === "btn-refresh-msg") { chargerMessages(); return; }
      if (btn.dataset.msgAct && btn.dataset.msgId) {
        const id = btn.dataset.msgId;
        btn.disabled = true;
        try {
          if (btn.dataset.msgAct === "toggle") {
            const nouveauLu = btn.dataset.lu !== "1";
            await SB.marquerMessageLu(id, nouveauLu);
            const item = messages.find((m) => m.id === id);
            if (item) item.lu = nouveauLu;
            majBadgeMessages();
            dessiner();
          } else if (btn.dataset.msgAct === "del") {
            await SB.supprimerMessage(id);
            messages = messages.filter((m) => m.id !== id);
            majBadgeMessages();
            dessiner();
            toast("Message supprimé.");
          }
        } catch (err) {
          if (estErreurSession(err)) { expirerSession(); return; }
          toast(err.message || "Action impossible sur ce message.", true);
          btn.disabled = false;
        }
        return;
      }

      if (btn.id === "btn-sync-now") { publier(); return; }
      if (btn.id === "btn-reset-local") {
        enregistrerSnapshot(true);
        SB.effacerLocal();
        D = clone(window.SITE || {});
        modifie = false;
        majStatut();
        dessiner();
        toast("Brouillon local effacé : retour aux données de data.js.");
        return;
      }
      if (btn.id === "btn-dl-datajs") { exporterDataJs(); return; }
      if (btn.id === "btn-dl-json") {
        telecharger("portfolio-backup.json", JSON.stringify(D, null, 2), "application/json;charset=utf-8");
        toast("Sauvegarde JSON téléchargée !");
        return;
      }

      const act = btn.dataset.act;
      if (act && btn.dataset.arr) {
        const arr = lireChemin(D, btn.dataset.arr);
        const idx = Number(btn.dataset.idx);
        if (!Array.isArray(arr)) return;
        enregistrerSnapshot(true);
        if (act === "del") arr.splice(idx, 1);
        if (act === "dup") {
          const copie = clone(arr[idx]);
          if (copie && typeof copie === "object") {
            if (copie.titre) copie.titre = `${copie.titre} (copie)`;
            if (copie.nom) copie.nom = `${copie.nom} (copie)`;
            if (copie.slug) copie.slug = `${copie.slug}-${Date.now().toString().slice(-3)}`;
          }
          arr.splice(idx + 1, 0, copie);
          ouvertes.add(clePlie(btn.dataset.arr, idx + 1));
          toast("Élément dupliqué.");
        }
        if (act === "up" && idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        if (act === "down" && idx < arr.length - 1) [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
        marquerModifie(false);
        dessiner();
        return;
      }

      if (btn.dataset.add) {
        const k = btn.dataset.add;
        enregistrerSnapshot(true);
        if (!Array.isArray(D[k])) D[k] = [];
        const modeles = {
          reseaux: { nom: "Nouveau lien", url: "https://", icone: "lien" },
          enBref: ["Libellé", "Valeur"],
          parcours: { periode: "2026", titre: "Nouvelle étape", lieu: "", detail: "", plus: "", points: [], image: "", legende: "", lien: "", type: "Formation", aVenir: false },
          competences: { nom: "Nouvelle compétence", icone: "defaut", categorie: "Développement", resume: "", detail: "", notions: [], projets: [] },
          projets: { slug: `projet-${Date.now().toString().slice(-4)}`, titre: "Nouveau projet", resume: "", role: "", periode: "", statut: "En cours", categories: ["Web"], stack: [], medias: [], probleme: "", demarche: "", appris: "", resultats: [], demo: "", code: "", aVenir: false },
          modules: { id: `mod-${Date.now().toString().slice(-4)}`, statut: "Bientôt", titre: "Nouveau module", texte: "", image: "", elements: [] },
        };
        D[k].push(clone(modeles[k]));
        ouvertes.add(clePlie(k, D[k].length - 1));
        marquerModifie(false);
        dessiner();
        return;
      }

      if (btn.dataset.addSub) {
        enregistrerSnapshot(true);
        const arr = lireChemin(D, btn.dataset.addSub);
        if (!Array.isArray(arr)) ecrireChemin(D, btn.dataset.addSub, []);
        const cible = lireChemin(D, btn.dataset.addSub);
        if (btn.dataset.kind === "media") cible.push({ type: "img", src: "", legende: "", poster: "" });
        if (btn.dataset.kind === "entry") cible.push({ titre: "Nouveau contenu", date: "2026", texte: "", image: "", legende: "", lien: "", lienTexte: "Lire la suite" });
        ouvertes.add(clePlie(btn.dataset.addSub, cible.length - 1));
        marquerModifie(false);
        dessiner();
      }
    });
  }

  /* ── Thème clair / sombre ───────────────────────────────────── */
  function initTheme() {
    const btn = $("#admin-theme");
    const maj = () => {
      const sombre = document.documentElement.dataset.theme === "dark";
      btn.innerHTML = sombre ? I.soleil : I.lune;
      btn.setAttribute("aria-label", sombre ? "Passer au thème clair" : "Passer au thème sombre");
    };
    maj();
    btn.addEventListener("click", () => {
      const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem("theme", t); } catch { /* noop */ }
      maj();
    });
  }

  /* ── Reflet spéculaire Liquid Glass au survol sur ordinateur ── */
  function initRefletsVerre() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let actif = null;
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const cible = e.target.closest(".lg-glass");
      if (actif && actif !== cible) actif.classList.remove("lg-hover");
      actif = cible;
      if (!cible) return;
      const r = cible.getBoundingClientRect();
      cible.style.setProperty("--gx", `${(e.clientX - r.left).toFixed(1)}px`);
      cible.style.setProperty("--gy", `${(e.clientY - r.top).toFixed(1)}px`);
      cible.classList.add("lg-hover");
    }, { passive: true });
    document.addEventListener("pointerleave", () => {
      if (actif) { actif.classList.remove("lg-hover"); actif = null; }
    });
  }

  /* ── Ambiance infinie de la page de connexion (particules + ondes + 3D) ── */
  const loginAmbiance = (() => {
    const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let actif = false, raf = 0, W = 0, H = 0, dpr = 1;
    let pts = [];
    let mx = 0.5, my = 0.5, cmx = 0.5, cmy = 0.5, crx = 0, cry = 0;
    let canvas = null, ctx = null, card = null;

    const creerParticules = () => {
      const nb = Math.round(Math.min(54, Math.max(24, (W * H) / 26000)));
      pts = Array.from({ length: nb }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.2 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        freq: 0.4 + Math.random() * 0.8,
        alpha: 0.18 + Math.random() * 0.48,
      }));
    };

    const redim = () => {
      if (!canvas || !ctx) return;
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!pts.length) creerParticules();
    };

    const boucle = (t) => {
      raf = 0;
      if (!actif || document.hidden || !ctx) return;

      cmx += (mx - cmx) * 0.06;
      cmy += (my - cmy) * 0.06;

      if (card && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const enSaisie = card.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
        const trx = enSaisie ? 0 : (0.5 - cmy) * 4.5;
        const try_ = enSaisie ? 0 : (cmx - 0.5) * 5.2;
        crx += (trx - crx) * 0.1;
        cry += (try_ - cry) * 0.1;
        if (Math.abs(crx) < 0.02 && Math.abs(cry) < 0.02) {
          if (card.style.transform) card.style.transform = "";
        } else {
          card.style.transform = `perspective(1200px) rotateX(${crx.toFixed(2)}deg) rotateY(${cry.toFixed(2)}deg)`;
        }
      }

      const sombre = document.documentElement.dataset.theme === "dark";
      ctx.clearRect(0, 0, W, H);

      /* Rubans lumineux liquides infinis */
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        const baseY = H * (w === 0 ? 0.36 : 0.68) + (cmy - 0.5) * (w === 0 ? -24 : 24);
        const amp = 26 + w * 14;
        const vit = t * (w === 0 ? 0.00045 : -0.00034);
        for (let x = 0; x <= W; x += 28) {
          const y = baseY + Math.sin(x * 0.0032 + vit + w * 2) * amp + Math.cos(x * 0.0016 - vit * 0.8) * (amp * 0.55);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = sombre
          ? (w === 0 ? "rgba(163, 245, 60, 0.12)" : "rgba(255, 255, 255, 0.08)")
          : (w === 0 ? "rgba(105, 184, 16, 0.14)" : "rgba(15, 19, 17, 0.08)");
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      /* Particules bokeh dorées en dérive continue */
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += (p.vx + Math.sin(t * 0.0008 * p.freq + p.phase) * 9 + (cmx - 0.5) * 14) * 0.016;
        p.y += p.vy * 0.016;
        if (p.y < -12) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -12) p.x = W + 10;
        else if (p.x > W + 12) p.x = -10;

        const pulse = 0.65 + 0.35 * Math.sin(t * 0.0018 * p.freq + p.phase);
        const a = p.alpha * pulse;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = sombre
          ? `rgba(163, 245, 60, ${a.toFixed(3)})`
          : `rgba(105, 184, 16, ${(a * 0.6).toFixed(3)})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(boucle);
    };

    const start = () => {
      if (reduit) return;
      canvas = $("#login-ambient");
      card = $("#form-login");
      if (!canvas) return;
      ctx = canvas.getContext("2d");
      actif = true;
      redim();
      if (!raf) raf = requestAnimationFrame(boucle);
    };

    const stop = () => {
      actif = false;
      crx = 0; cry = 0;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (ctx && canvas) ctx.clearRect(0, 0, W, H);
      if (card) card.style.transform = "";
    };

    window.addEventListener("resize", () => { if (actif) redim(); }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && actif && !raf) raf = requestAnimationFrame(boucle);
    });
    window.addEventListener("pointermove", (e) => {
      if (!actif || e.pointerType === "touch") return;
      mx = Math.min(1, Math.max(0, e.clientX / (window.innerWidth || 1)));
      my = Math.min(1, Math.max(0, e.clientY / (window.innerHeight || 1)));
    }, { passive: true });

    return { start, stop };
  })();

  /* ── Démarrage & flux d'authentification 2FA + expiration 30 min ── */
  function arreterMinuteurSession() {
    if (sessionTimer) { clearInterval(sessionTimer); sessionTimer = 0; }
  }

  function arreterCooldownRenvoi() {
    if (renvoiTimer) { clearInterval(renvoiTimer); renvoiTimer = 0; }
    renvoiSecondes = 0;
    const btn = $("#btn-otp-renvoyer");
    if (btn) { btn.disabled = false; btn.textContent = "Renvoyer le code"; }
  }

  function lancerCooldownRenvoi(sec = 60) {
    arreterCooldownRenvoi();
    renvoiSecondes = sec;
    const btn = $("#btn-otp-renvoyer");
    const maj = () => {
      if (!btn) return;
      if (renvoiSecondes > 0) {
        btn.disabled = true;
        btn.textContent = `Renvoyer (${renvoiSecondes}s)`;
      } else {
        arreterCooldownRenvoi();
      }
    };
    maj();
    renvoiTimer = setInterval(() => {
      renvoiSecondes -= 1;
      maj();
    }, 1000);
  }

  function lireCodeOtp() {
    const inp = $("#otp-code");
    return inp ? inp.value.replace(/\D+/g, "") : "";
  }

  function viderOtp() {
    const inp = $("#otp-code");
    if (inp) inp.value = "";
  }

  function afficherEtapeIdentifiants(message = "", estErreur = false) {
    etapeAuth = "credentials";
    identifiantEnAttente = "";
    viderOtp();
    const s1 = $("#login-step-1"), s2 = $("#login-step-2"), titre = $("#login-titre"), etat = $("#login-etat");
    const boxQr = $("#totp-enroll-box"), imgQr = $("#totp-qr"), secEl = $("#totp-secret");
    if (s1) s1.hidden = false;
    if (s2) s2.hidden = true;
    if (boxQr) boxQr.hidden = true;
    if (imgQr) imgQr.removeAttribute("src");
    if (secEl) secEl.textContent = "";
    if (titre) titre.textContent = "Identification";
    if (etat) {
      etat.textContent = message;
      etat.className = `etat admin-login-etat${estErreur ? " err" : ""}`;
    }
    const idInput = $("#login-id");
    if (idInput) setTimeout(() => idInput.focus(), 40);
  }

  function afficherEtapeOtp(info = {}) {
    etapeAuth = "otp";
    viderOtp();
    const estEnroll = info && info.mode === "enroll";
    const s1 = $("#login-step-1"), s2 = $("#login-step-2"), titre = $("#login-titre"), etat = $("#login-etat");
    const desc = $("#otp-desc"), boxQr = $("#totp-enroll-box"), imgQr = $("#totp-qr"), secEl = $("#totp-secret");
    const btnLbl = $("#btn-otp-label"), btnRet = $("#btn-otp-retour");
    if (s1) s1.hidden = true;
    if (s2) s2.hidden = false;
    if (titre) titre.textContent = estEnroll ? "Activer la 2FA" : "Vérification";
    if (desc) {
      desc.textContent = estEnroll
        ? "Scannez ce QR code avec Google Authenticator, Authy ou Microsoft Authenticator, puis entrez le code à 6 chiffres."
        : "Saisissez le code à 6 chiffres de votre application d’authentification.";
    }
    if (boxQr) boxQr.hidden = !estEnroll;
    if (estEnroll) {
      if (imgQr && info.qrCode) imgQr.src = info.qrCode;
      if (secEl) secEl.textContent = info.secret || "";
    }
    if (btnLbl) btnLbl.textContent = estEnroll ? "Activer et se connecter" : "Valider le code";
    if (btnRet) btnRet.textContent = estEnroll ? "Annuler" : "Retour";
    if (etat) {
      etat.textContent = "";
      etat.className = "etat admin-login-etat";
    }
    const champOtp = $("#otp-code");
    if (champOtp) setTimeout(() => champOtp.focus(), 40);
  }

  async function expirerSession(message = "Session expirée (30 min). Veuillez vous reconnecter.") {
    if (expirationEnCours) return;
    expirationEnCours = true;
    arreterMinuteurSession();
    try { await SB.deconnexion(); } catch { /* noop */ }
    messages = [];
    messagesCharges = false;
    modifie = false;
    histPasse.length = 0;
    histFutur.length = 0;
    majBoutonsHist();
    const cmd = $("#cmd-fond"), prev = $("#preview-fond");
    if (cmd) cmd.hidden = true;
    if (prev) prev.hidden = true;
    ouvrirLogin(message, true);
    toast(message, true);
    expirationEnCours = false;
  }

  function demarrerMinuteurSession() {
    arreterMinuteurSession();
    if (!SB || !SB.pret) return;
    const verifier = () => {
      if ($("#vue-app").hidden) return;
      const restant = SB.tempsRestantSession();
      if (restant <= 0) {
        expirerSession();
        return;
      }
      majStatut();
    };
    verifier();
    sessionTimer = setInterval(verifier, 1000);
  }

  async function ouvrirApp() {
    const distant = await SB.chargerContenu();
    D = Object.assign(clone(window.SITE || {}), distant || {});
    document.body.classList.remove("login-mode");
    loginAmbiance.stop();
    arreterCooldownRenvoi();
    identifiantEnAttente = "";
    viderOtp();
    $("#vue-login").hidden = true;
    $("#vue-app").hidden = false;
    $("#btn-publier").hidden = false;
    $("#btn-cmd").hidden = false;
    $("#btn-preview").hidden = false;
    $("#hist-btns").hidden = false;
    $("#btn-deconnexion").hidden = !SB.pret;
    $("#banniere-local").hidden = SB.pret;
    demarrerMinuteurSession();
    majStatut();
    majBoutonsHist();
    dessiner();
    if (SB.pret) chargerMessages(true);
  }

  function ouvrirLogin(message = "", estErreur = false) {
    arreterMinuteurSession();
    $("#vue-app").hidden = true;
    $("#btn-publier").hidden = true;
    $("#btn-cmd").hidden = true;
    $("#btn-preview").hidden = true;
    $("#hist-btns").hidden = true;
    $("#btn-deconnexion").hidden = true;
    $("#vue-login").hidden = false;
    document.body.classList.add("login-mode");
    afficherEtapeIdentifiants(message, estErreur);
    loginAmbiance.start();
    majStatut();
  }

  function initChampsOtp() {
    const inp = $("#otp-code");
    if (!inp) return;
    inp.addEventListener("input", () => {
      const clean = inp.value.replace(/\D+/g, "").slice(0, 6);
      if (inp.value !== clean) inp.value = clean;
      if (clean.length === 6) {
        $("#form-login").requestSubmit();
      }
    });
    inp.addEventListener("paste", (e) => {
      const txt = (e.clipboardData || window.clipboardData)?.getData("text") || "";
      const chiffres = txt.replace(/\D+/g, "").slice(0, 6);
      if (!chiffres) return;
      e.preventDefault();
      inp.value = chiffres;
      if (chiffres.length === 6) {
        $("#form-login").requestSubmit();
      }
    });
  }

  async function init() {
    initTheme();
    initRefletsVerre();
    initPaletteCommandes();
    initApercuLive();
    initChampsOtp();
    lierEvenements();

    const eye = $("#login-eye"), clef = $("#login-clef");
    if (eye && clef) {
      eye.addEventListener("click", () => {
        const visible = clef.type === "password";
        clef.type = visible ? "text" : "password";
        eye.setAttribute("aria-pressed", String(visible));
        eye.setAttribute("aria-label", visible ? "Masquer la clé" : "Afficher la clé");
      });
    }

    const btnRetour = $("#btn-otp-retour");
    if (btnRetour) {
      btnRetour.addEventListener("click", async () => {
        if (SB && SB.annulerConnexion2FA) await SB.annulerConnexion2FA();
        afficherEtapeIdentifiants();
      });
    }

    const btnCopySecret = $("#btn-copy-secret");
    if (btnCopySecret) {
      btnCopySecret.addEventListener("click", async () => {
        const sec = ($("#totp-secret")?.textContent || "").trim();
        if (!sec) return;
        try { await navigator.clipboard.writeText(sec); } catch { /* noop */ }
        const prev = btnCopySecret.textContent;
        btnCopySecret.textContent = "Copié";
        setTimeout(() => { btnCopySecret.textContent = prev; }, 1800);
      });
    }

    $("#form-login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      const etat = $("#login-etat");
      etat.className = "etat admin-login-etat";

      if (etapeAuth === "credentials") {
        const idVal = (f.identifiant.value || "").trim();
        const clefVal = f.clef.value || "";
        if (!idVal || !clefVal) {
          etat.textContent = "Renseigne ton identifiant et ta clé d’accès.";
          etat.classList.add("err");
          return;
        }
        const btn = $("#btn-login-submit");
        if (btn) btn.disabled = true;
        etat.textContent = "Vérification…";
        try {
          const info = await SB.demarrerConnexion2FA(idVal, clefVal);
          identifiantEnAttente = idVal;
          f.reset();
          if (clef) clef.type = "password";
          afficherEtapeOtp(info);
        } catch (err) {
          etat.textContent = err && err.status === 429
            ? "Trop de tentatives. Patientez un instant."
            : "Accès refusé.";
          etat.classList.add("err");
        } finally {
          if (btn) btn.disabled = false;
        }
        return;
      }

      /* Étape 2 : validation du code TOTP à 6 chiffres */
      const code = lireCodeOtp();
      if (!/^\d{6}$/.test(code)) {
        etat.textContent = "Saisissez les 6 chiffres de votre application d’authentification.";
        etat.classList.add("err");
        const champOtp = $("#otp-code");
        if (champOtp) champOtp.focus();
        return;
      }
      const btn = $("#btn-otp-valider");
      if (btn) btn.disabled = true;
      etat.textContent = "Validation du code…";
      try {
        await SB.validerCodeOtp(code);
        etat.textContent = "";
        await ouvrirApp();
        toast("Identité validée. Session active pendant 30 min.");
      } catch (err) {
        viderOtp();
        const champOtp = $("#otp-code");
        if (champOtp) champOtp.focus();
        etat.textContent = "Code invalide ou expiré. Vérifiez l’heure de votre appareil et réessayez.";
        etat.classList.add("err");
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    $("#btn-deconnexion").addEventListener("click", async () => {
      arreterMinuteurSession();
      await SB.deconnexion();
      messages = [];
      messagesCharges = false;
      modifie = false;
      ouvrirLogin();
      toast("Déconnecté.");
    });

    /* Vérification immédiate au retour d'onglet / sortie de veille */
    const verifierRetour = () => {
      if (!SB || !SB.pret || $("#vue-app").hidden) return;
      if (SB.tempsRestantSession() <= 0) expirerSession();
      else majStatut();
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) verifierRetour(); });
    window.addEventListener("focus", verifierRetour);

    if (SB.pret) {
      // Si la page a été fermée et réouverte (ou restaurée / visitée à nouveau) plutôt qu'actualisée par F5,
      // on efface toute session résiduelle pour exiger identifiants + 2FA.
      const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      const estRechargement = Boolean(nav && nav.type === "reload");
      if (!estRechargement) {
        await SB.deconnexion();
        ouvrirLogin();
      } else {
        const session = await SB.rafraichirSession();
        if (session && SB.tempsRestantSession() > 0) await ouvrirApp();
        else ouvrirLogin();
      }
    } else {
      await ouvrirApp();
    }
  }

  init();
})();
