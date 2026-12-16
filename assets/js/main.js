/* ═══════════════════════════════════════════════════════════════
   Portfolio — Template CodeWaver / Obsidian & Orange 3D Edition
   Preloader · Météores · Badge Lanyard 3D physique · Carrousel 3D · Orbite 3D
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) =>
    String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const PAGE = document.body.dataset.page;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const MENU = [
    ["accueil", "Accueil", "index.html", "accueil"],
    ["parcours", "Parcours", "parcours.html", "parcours"],
    ["competences", "Compétences", "competences.html", "competences"],
    ["projets", "Projets", "projets.html", "projets"],
    ["contact", "Contact", "contact.html", "mail"],
  ];

  /* ── Icônes SVG ─────────────────────────────────────────────── */
  const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    soleil: P('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    lune: P('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    flocon: P('<path d="M12 2v20M4.93 4.93l14.14 14.14M2 12h20M4.93 19.07L19.07 4.93M10 4l2 2 2-2M10 20l2-2 2 2M4 10l2 2-2 2M20 10l-2 2 2 2"/>'),
    fermer: P('<path d="M6 6l12 12M18 6L6 18"/>'),
    accueil: P('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>'),
    parcours: P('<path d="M2 10l10-5 10 5-10 5-10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>'),
    competences: P('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>'),
    projets: P('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 14l-2 2 2 2M15 14l2 2-2 2"/>'),
    droite: P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    gauche: P('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    chevG: P('<path d="M15 5l-7 7 7 7"/>'),
    chevD: P('<path d="M9 5l7 7-7 7"/>'),
    chevB: P('<path d="M6 9l6 6 6-6"/>'),
    photo: P('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-4 4-2-2-5 5"/>'),
    lieu: P('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    mail: P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    calendrier: P('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>'),
    lien: P('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    telecharger: P('<path d="M12 3v12M6 11l6 6 6-6M4 21h16"/>'),
    envoyer: P('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>'),
    utilisateur: P('<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    etiquette: P('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.2"/>'),
    copier: P('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    valide: P('<path d="M20 6L9 17l-5-5"/>'),
    zoom: P('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/>'),
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
    lecture: '<svg class="lecture" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.65)"/><path d="M10 8l6 4-6 4z" fill="#fff"/></svg>',
    monogramme: '<svg class="mono-svg" viewBox="0 0 48 48" aria-hidden="true"><path class="mono-cadre" d="M13 3.5H35L44.5 13V35L35 44.5H13L3.5 35V13Z" stroke-width="2"/><path class="mono-trait" d="M11.5 32.5V15.5L19.2 25.5L26.8 15.5V32.5M26.8 24H36.5M36.5 15.5V32.5" fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const icone = (n) => I[n] || I.lien;

  /* ── Logos des technologies (Orbite 3D & page Compétences) ──── */
  const LOGOS = {
    htmlcss: {
      teinte: "#e34f26",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 6h16v36l-13-4L8 6z" fill="#e34f26"/><path d="M24 6h16l-3 32-13 4V6z" fill="#264de4"/><path d="M18.5 18.5L13 24l5.5 5.5M29.5 18.5L35 24l-5.5 5.5M26 16l-4 16" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
    react: {
      teinte: "#149eca",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="3.8" fill="#149eca"/><g fill="none" stroke="#149eca" stroke-width="2.4"><ellipse cx="24" cy="24" rx="18" ry="7.2"/><ellipse cx="24" cy="24" rx="18" ry="7.2" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="18" ry="7.2" transform="rotate(120 24 24)"/></g></svg>',
    },
    python: {
      teinte: "#3776ab",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M23.8 7c-7.8 0-7.3 3.4-7.3 3.4v3.5h7.5v1.1H13.5S8 14.4 8 22.4s4.8 7.7 4.8 7.7h2.9v-3.7s-.2-4.8 4.7-4.8h8.1s4.5.1 4.5-4.4V11.4S33.7 7 23.8 7zm-4.5 2.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" fill="#3776ab"/><path d="M24.2 41c7.8 0 7.3-3.4 7.3-3.4v-3.5H24V33h10.5S40 33.6 40 25.6s-4.8-7.7-4.8-7.7h-2.9v3.7s.2 4.8-4.7 4.8h-8.1s-4.5-.1-4.5 4.4v5.8S14.3 41 24.2 41zm4.5-2.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" fill="#f7c948"/></svg>',
    },
    phpsql: {
      teinte: "#777bb4",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="14" rx="14" ry="5.5" fill="#777bb4"/><path d="M10 14v8c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5v-8" fill="none" stroke="#777bb4" stroke-width="2.5"/><path d="M10 22v8c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5v-8" fill="none" stroke="#0ea5e9" stroke-width="2.5"/><rect x="13" y="19" width="22" height="12" rx="6" fill="#777bb4"/><text x="24" y="28" text-anchor="middle" font-family="Consolas,monospace" font-size="8.5" font-weight="700" fill="#fff">PHP</text></svg>',
    },
    reseaux: {
      teinte: "#f97316",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#f97316" stroke-width="2.3" stroke-linecap="round"><path d="M24 12v24M12 24h24M15.5 15.5l17 17M32.5 15.5l-17 17" opacity=".45"/><circle cx="24" cy="24" r="14" fill="none" opacity=".35"/></g><circle cx="24" cy="24" r="5" fill="#f97316"/><circle cx="24" cy="10" r="3.5" fill="#fb923c"/><circle cx="24" cy="38" r="3.5" fill="#fb923c"/><circle cx="10" cy="24" r="3.5" fill="#fb923c"/><circle cx="38" cy="24" r="3.5" fill="#fb923c"/></svg>',
    },
    linux: {
      teinte: "#f59e0b",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="9" width="36" height="30" rx="6" fill="#18181b" stroke="#f59e0b" stroke-width="2"/><circle cx="12" cy="15" r="1.8" fill="#ef4444"/><circle cx="17.5" cy="15" r="1.8" fill="#f59e0b"/><circle cx="23" cy="15" r="1.8" fill="#22c55e"/><path d="M13 24l6 4.5-6 4.5M23 33h10" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
    securite: {
      teinte: "#f97316",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6l15 5.5v11.2c0 9.6-6.4 16.7-15 19.3-8.6-2.6-15-9.7-15-19.3V11.5L24 6z" fill="#f97316" fill-opacity=".18" stroke="#f97316" stroke-width="2.5" stroke-linejoin="round"/><rect x="18" y="23" width="12" height="9" rx="2.2" fill="#f97316"/><path d="M20.5 23v-3a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="#f97316" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="27.5" r="1.3" fill="#050505"/></svg>',
    },
    defaut: {
      teinte: "#f97316",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 16l-8 8 8 8M31 16l8 8-8 8M27 12l-6 24" fill="none" stroke="#f97316" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
  };
  const logoComp = (cle) => {
    if (cle && /[/.]/.test(cle)) return { teinte: "#f97316", html: `<img src="${esc(cle)}" alt="">` };
    const l = LOGOS[cle] || LOGOS.defaut;
    return { teinte: l.teinte, html: l.svg };
  };

  /* ── Fragments réutilisables ────────────────────────────────── */
  const puces = (items, cls = "") => (items || []).map((t) => `<span class="puce ${cls}">${esc(t)}</span>`).join("");
  const reseaux = () =>
    (S.reseaux || []).map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="${esc(r.nom)}">${icone(r.icone)}<span>${esc(r.nom)}</span></a>`).join("");
  const projetsFinis = () => (S.projets || []).filter((p) => !p.aVenir);
  const lienProjet = (p) => `projet.html?p=${encodeURIComponent(p.slug)}`;
  const couverture = (p) => {
    const m = (p.medias || []).find((x) => x.src && x.type === "img") || (p.medias || []).find((x) => x.poster);
    return m
      ? `<div class="couv"><img src="${esc(m.src && m.type === "img" ? m.src : m.poster)}" alt="" loading="lazy"></div>`
      : `<div class="couv couv-vide"><span>${p.aVenir ? "bientôt" : "aperçu"}</span></div>`;
  };
  const teteDePage = (sur, titre, texte, cls = "", accent = "") =>
    `<section class="page-tete${cls ? " " + cls : ""}"><div class="w"><span class="surtitre">${esc(sur)}</span><h1>${accent ? `${esc(titre)} <span class="mot-accent">${esc(accent)}</span>` : esc(titre)}<span class="tw-curseur" aria-hidden="true"></span></h1>${texte ? `<p class="muted">${esc(texte)}</p>` : ""}</div></section>`;

  /* ── Champ d'étoiles & météores tombants (arrière-plan global) ─ */
  function etoilesFond() {
    if (reduit) return;
    const canvas = document.createElement("canvas");
    canvas.className = "etoiles-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, dpr = 1, raf = 0;
    let stars = [], meteors = [];

    const init = () => {
      W = window.innerWidth; H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nStars = Math.round(Math.min(90, Math.max(36, (W * H) / 18000)));
      stars = Array.from({ length: nStars }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.4,
        vy: 3 + Math.random() * 9,
      }));
      meteors = Array.from({ length: 7 }, () => ({
        x: Math.random() * W * 1.2,
        y: -Math.random() * H,
        len: 42 + Math.random() * 78,
        speed: 170 + Math.random() * 190,
        alpha: 0.14 + Math.random() * 0.28,
        orange: Math.random() < 0.35,
      }));
    };

    let last = 0;
    const step = (t) => {
      raf = 0;
      if (document.hidden) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      const sombre = document.documentElement.dataset.theme === "dark";

      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y += s.vy * dt;
        if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
        const a = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.0014 * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = sombre ? `rgba(255, 255, 255, ${a.toFixed(3)})` : `rgba(20, 20, 24, ${(a * 0.55).toFixed(3)})`;
        ctx.fill();
      }

      for (let i = 0; i < meteors.length; i++) {
        const m = meteors[i];
        m.x -= m.speed * 0.28 * dt;
        m.y += m.speed * dt;
        if (m.y > H + 120 || m.x < -120) {
          m.x = Math.random() * W * 1.25;
          m.y = -40 - Math.random() * 260;
        }
        const x2 = m.x + m.len * 0.28, y2 = m.y - m.len;
        const grad = ctx.createLinearGradient(m.x, m.y, x2, y2);
        const col = m.orange
          ? `rgba(249, 115, 22, ${m.alpha.toFixed(3)})`
          : (sombre ? `rgba(255, 255, 255, ${m.alpha.toFixed(3)})` : `rgba(20, 20, 24, ${(m.alpha * 0.5).toFixed(3)})`);
        grad.addColorStop(0, col);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      raf = requestAnimationFrame(step);
    };

    init();
    raf = requestAnimationFrame(step);
    window.addEventListener("resize", init, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !raf) { last = 0; raf = requestAnimationFrame(step); }
    });
  }

  /* ── En-tête pilule flottante (<MohamedH>) & Pied de page ────── */
  function estSaisonNoel() {
    const mode = S.apparence && S.apparence.neige;
    if (mode === "on") return true;
    if (mode === "off") return false;
    return new Date().getMonth() === 11 || new URLSearchParams(location.search).get("snow") === "1";
  }

  function entete() {
    const estActif = (id) => id === PAGE || (PAGE === "projet" && id === "projets");
    const actif = MENU.find(([id]) => estActif(id));
    const pageNom = actif ? actif[1] : "Menu";
    const [prenom, nomFam = "H"] = (S.nom || "Mohamed HARO").split(" ");
    const finLettre = nomFam[0] || "H";

    const liens = MENU.map(([id, nom, href, ic], k) =>
      `<a href="${href}" style="--i:${k}"${estActif(id) ? ' aria-current="page"' : ""}><span class="nav-ic">${icone(ic)}</span><span class="nav-lbl"><span class="nav-txt">${nom}</span></span></a>`
    ).join("");

    const sociauxNav = (S.reseaux || []).slice(0, 3).map((r) =>
      `<a class="nav-social" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="${esc(r.nom)}" title="${esc(r.nom)}">${icone(r.icone)}</a>`
    ).join("");

    const enteteEl = $("#entete");
    enteteEl.innerHTML = `<div class="pill-wrap">
      <div class="pill-bar">
        <a class="logo" href="index.html" aria-label="${esc(S.nom)} – accueil">
          <span class="logo-chev">&lt;</span><span class="logo-nom">${esc(prenom)}</span><span class="logo-fin">${esc(finLettre)}</span><span class="logo-chev">&gt;</span>
        </a>
        <button class="pill-page" id="pill-page" type="button" aria-label="Menu – ${esc(pageNom)}" aria-expanded="false" aria-controls="nav">
          <span class="pill-page-dot" aria-hidden="true"></span>
          <span>${esc(pageNom)}</span>
          ${I.chevB}
        </button>
        <div class="nav-morph" id="nav-morph">
          <nav class="nav" id="nav" aria-label="Navigation principale"><span class="nav-indicateur" aria-hidden="true"></span>${liens}</nav>
        </div>
        <div class="pill-actions">
          ${sociauxNav}
          ${estSaisonNoel() ? `<button class="icone-btn" id="neige" type="button" aria-label="Mode neige de Noël" aria-pressed="false" title="Neige de Noël">${I.flocon}</button>` : ""}
          <button class="icone-btn" id="theme" type="button" aria-label="Changer de thème"></button>
        </div>
      </div>
    </div>`;

    const btnTheme = $("#theme");
    const majTheme = () => {
      const sombre = document.documentElement.dataset.theme === "dark";
      btnTheme.innerHTML = sombre ? I.soleil : I.lune;
      const lbl = sombre ? "Passer au mode clair" : "Passer au mode sombre";
      btnTheme.setAttribute("aria-label", lbl);
      btnTheme.title = lbl;
    };
    majTheme();
    btnTheme.addEventListener("click", () => {
      const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem("theme", t); } catch { /* noop */ }
      majTheme();
    });

    const pillPage = $("#pill-page"), nav = $("#nav");
    const voile = document.createElement("div");
    voile.className = "morph-voile";
    voile.setAttribute("aria-hidden", "true");
    document.body.appendChild(voile);

    const setMenu = (ouvert) => {
      nav.classList.toggle("ouvert", ouvert);
      enteteEl.classList.toggle("menu-ouvert", ouvert);
      voile.classList.toggle("ouvert", ouvert);
      pillPage.setAttribute("aria-expanded", ouvert);
    };
    pillPage.addEventListener("click", () => setMenu(!nav.classList.contains("ouvert")));
    voile.addEventListener("click", () => setMenu(false));
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("ouvert") && !enteteEl.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("ouvert")) { setMenu(false); pillPage.focus(); }
    });

    const majDefile = () => enteteEl.classList.toggle("defile", window.scrollY > 14);
    window.addEventListener("scroll", majDefile, { passive: true });
    majDefile();

    /* Reflet subtil & indicateur glissant sur la pilule */
    const pillBar = $(".pill-bar", enteteEl), indic = $(".nav-indicateur", nav);
    if (pillBar && indic && !reduit && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      pillBar.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = pillBar.getBoundingClientRect();
        pillBar.style.setProperty("--dock-mx", `${(e.clientX - r.left).toFixed(1)}px`);
        pillBar.style.setProperty("--dock-my", `${(e.clientY - r.top).toFixed(1)}px`);
        pillBar.classList.add("dock-survol");
      }, { passive: true });
      pillBar.addEventListener("pointerleave", () => pillBar.classList.remove("dock-survol"));

      $$("a", nav).forEach((a) => {
        a.addEventListener("mouseenter", () => {
          indic.style.opacity = "1";
          indic.style.width = `${a.offsetWidth}px`;
          indic.style.height = `${a.offsetHeight}px`;
          indic.style.transform = `translate3d(${a.offsetLeft}px, ${a.offsetTop}px, 0)`;
          indic.style.transition = "transform .28s cubic-bezier(.22, 1.2, .36, 1), width .28s ease, opacity .2s ease";
        });
      });
      nav.addEventListener("mouseleave", () => { indic.style.opacity = "0"; });
    }
  }

  /* ── Mode Neige de Noël (Décembre) ─────────────────────────── */
  function neigeNoel() {
    if (!estSaisonNoel()) return;
    const btn = $("#neige");
    let pref = null;
    try { pref = localStorage.getItem("snow-mode"); } catch { /* noop */ }
    let actif = pref === "on";

    const canvas = document.createElement("canvas");
    canvas.className = "neige-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, dpr = 1, flocons = [], raf = 0, dernierT = 0;
    const redim = () => {
      W = window.innerWidth; H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nb = Math.round(Math.min(110, Math.max(36, (W * H) / 14000)));
      flocons = Array.from({ length: nb }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 1.2 + Math.random() * 2.4, vy: 28 + Math.random() * 44,
        phase: Math.random() * Math.PI * 2, alpha: 0.35 + Math.random() * 0.55,
      }));
    };
    const boucle = (t) => {
      raf = 0;
      if (!actif || document.hidden) return;
      const dt = dernierT ? Math.min(0.05, (t - dernierT) / 1000) : 0.016;
      dernierT = t;
      ctx.clearRect(0, 0, W, H);
      for (const f of flocons) {
        f.x += Math.sin(t * 0.001 + f.phase) * 18 * dt;
        f.y += f.vy * dt;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 251, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(boucle);
    };
    const maj = () => {
      document.documentElement.dataset.snow = actif ? "on" : "off";
      if (btn) {
        btn.classList.toggle("neige-on", actif);
        btn.setAttribute("aria-pressed", String(actif));
      }
      if (actif) { if (!flocons.length) redim(); dernierT = 0; if (!raf) raf = requestAnimationFrame(boucle); }
      else { if (raf) { cancelAnimationFrame(raf); raf = 0; } ctx.clearRect(0, 0, W, H); }
    };
    redim(); maj();
    if (btn) btn.addEventListener("click", () => {
      actif = !actif;
      try { localStorage.setItem("snow-mode", actif ? "on" : "off"); } catch { /* noop */ }
      maj();
    });
    window.addEventListener("resize", () => { if (actif) redim(); }, { passive: true });
  }

  function pied() {
    $("#pied").innerHTML = `<div class="w">
      <div class="pied-bas">
        <span>© ${new Date().getFullYear()} ${esc(S.nom)}. Tous droits réservés.</span>
        <div class="reseaux">${reseaux()}<a href="mailto:${esc(S.email)}" aria-label="E-mail">${I.mail}<span>E-mail</span></a></div>
        <span>${esc(S.ville)}</span>
      </div>
    </div>`;
  }

  function filtres(conteneur, noms, cibleSel) {
    conteneur.innerHTML = noms.map((n, k) => `<button type="button" class="filtre" aria-pressed="${k === 0}">${esc(n)}</button>`).join("");
    $$(".filtre", conteneur).forEach((b, k) =>
      b.addEventListener("click", () => {
        $$(".filtre", conteneur).forEach((x) => x.setAttribute("aria-pressed", x === b));
        $$(cibleSel).forEach((el) => {
          el.hidden = k !== 0 && !el.dataset.cat.split("|").includes(noms[k]);
        });
      })
    );
  }

  /* ── Fragment réutilisable : Formulaire Contact split ───────── */
  function blocContactSplit() {
    const sujets = ["Stage / Opportunité", "Projet Web", "Réseau & Sécurité", "Autre"];
    return `<div class="contact-split">
      <div class="contact-gauche">
        <div class="contact-intro">
          <h3>Parlons de votre projet</h3>
          <p class="muted">Disponible pour échanger autour d’une opportunité professionnelle, d’un projet technique ou d’une collaboration en informatique, réseaux et cybersécurité.</p>
        </div>
        <div class="contact-liste">
          <div class="contact-row contact-row-mail">
            <span class="contact-row-ic">${I.mail}</span>
            <div class="contact-row-txt">
              <span class="contact-row-lbl">E-mail</span>
              <a class="contact-row-val" href="mailto:${esc(S.email)}">${esc(S.email)}</a>
            </div>
            <button type="button" class="contact-copy" id="btn-copy-email" data-email="${esc(S.email)}" aria-label="Copier l’adresse e-mail" title="Copier l’adresse e-mail">
              <span class="copy-ic">${I.copier}</span>
              <span class="copy-txt">Copier</span>
            </button>
          </div>
          <div class="contact-row">
            <span class="contact-row-ic">${I.lieu}</span>
            <div class="contact-row-txt">
              <span class="contact-row-lbl">Localisation</span>
              <span class="contact-row-val">${esc(S.ville)}</span>
            </div>
          </div>
          ${S.disponibilite ? `<div class="contact-row">
            <span class="contact-row-ic">${I.calendrier}</span>
            <div class="contact-row-txt">
              <span class="contact-row-lbl">Disponibilité</span>
              <span class="contact-row-val">${esc(S.disponibilite)}</span>
            </div>
          </div>` : ""}
        </div>
        <div class="contact-reseaux-wrap">
          <span class="contact-row-lbl">Réseaux</span>
          <div class="reseaux">${reseaux()}</div>
        </div>
      </div>
      <div class="contact-droite">
        <form class="form" id="form" novalidate>
          <div class="form-row-2">
            <div class="f-field">
              <label class="f-lbl" for="f-nom">Votre nom</label>
              <div class="f-wrap">
                <span class="f-ic">${I.utilisateur}</span>
                <input id="f-nom" type="text" name="nom" autocomplete="name" placeholder="Ex. Aminata Diallo" required>
              </div>
            </div>
            <div class="f-field">
              <label class="f-lbl" for="f-email">Votre e-mail</label>
              <div class="f-wrap">
                <span class="f-ic">${I.mail}</span>
                <input id="f-email" type="email" name="email" autocomplete="email" placeholder="vous@exemple.com" required>
              </div>
            </div>
          </div>
          <div class="f-field">
            <label class="f-lbl" for="f-sujet">Sujet</label>
            <div class="form-chips" role="group" aria-label="Suggestions de sujet">
              ${sujets.map((s) => `<button type="button" class="form-chip" data-sujet="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join("")}
            </div>
            <div class="f-wrap">
              <span class="f-ic">${I.etiquette}</span>
              <input id="f-sujet" type="text" name="sujet" placeholder="Stage, projet ou collaboration">
            </div>
          </div>
          <div class="f-field">
            <div class="f-head">
              <label class="f-lbl" for="f-message">Votre message</label>
              <span class="f-compteur" id="f-compteur">0 / 1000</span>
            </div>
            <div class="f-wrap f-wrap-area">
              <textarea id="f-message" name="message" maxlength="1000" placeholder="Décrivez votre besoin, vos objectifs ou l’opportunité…" required></textarea>
            </div>
          </div>
          <input class="piege" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
          <div class="form-actions">
            <button class="btn btn-pri form-submit" type="submit"><span>Envoyer le message</span>${I.envoyer}</button>
          </div>
          <p class="etat" id="etat" role="status"></p>
        </form>
      </div>
    </div>`;
  }

  /* ════════════════════════════════════════════════════════════
     PAGE ACCUEIL (Template TikTok complet)
     ════════════════════════════════════════════════════════════ */
  function accueil() {
    const [prenom, ...reste] = (S.nom || "Mohamed HARO").split(" ");
    const nomFam = reste.join(" ");

    /* Slides du carrousel 3D : projets + captures du projet phare si peu de projets */
    const slides = [];
    (S.projets || []).forEach((p) => {
      const img = (p.medias || []).find((m) => m.type === "img" && m.src)?.src
        || (p.medias || []).find((m) => m.poster)?.poster || "";
      slides.push({
        titre: p.titre,
        resume: p.resume || "",
        img,
        href: p.aVenir ? "projets.html" : lienProjet(p),
        cta: p.aVenir ? "Bientôt disponible" : "Voir le projet",
      });
    });
    const premier = projetsFinis()[0];
    if (slides.length < 3 && premier && (premier.medias || []).length > 1) {
      premier.medias.slice(1, 5).forEach((m, idx) => {
        if (!m.src) return;
        slides.push({
          titre: `${premier.titre} — Vue ${idx + 2}`,
          resume: m.legende || premier.resume || "",
          img: m.type === "img" ? m.src : (m.poster || ""),
          href: lienProjet(premier),
          cta: "Voir l’étude de cas",
        });
      });
    }

    const slidesHtml = slides.map((sl, idx) => `
      <a class="proj-slide${idx === 0 ? " actif" : ""}" data-slide="${idx}" href="${esc(sl.href)}">
        ${sl.img ? `<img src="${esc(sl.img)}" alt="${esc(sl.titre)}" loading="lazy">` : `<div class="proj-slide-vide">${esc(sl.titre)}</div>`}
        <span class="proj-slide-voile" aria-hidden="true"></span>
        <div class="proj-slide-info">
          <div>
            <h3>${esc(sl.titre)}</h3>
            ${sl.resume ? `<p>${esc(sl.resume)}</p>` : ""}
          </div>
          <span class="proj-slide-cta">${esc(sl.cta)}</span>
        </div>
      </a>`).join("");

    const dotsHtml = slides.map((_, idx) =>
      `<button type="button" class="proj-dot" data-dot="${idx}" aria-label="Projet ${idx + 1}"${idx === 0 ? ' aria-current="true"' : ""}></button>`
    ).join("");

    /* Items de l'orbite 3D (Compétences + outils) */
    const orbItems = (S.competences || []).map((c, idx) => {
      const l = logoComp(c.icone);
      return `<button type="button" class="orbite-item" data-comp-idx="${idx}" aria-label="${esc(c.nom)}">
        <span class="orbite-ic">${l.html}</span>
        <span class="orbite-lbl">${esc(c.nom.split(" / ")[0])}</span>
      </button>`;
    }).join("");

    /* Cartes Certifications & Modules (grille 2 colonnes) */
    const certsHtml = (S.modules || []).map((m, k) => {
      const els = m.elements || [];
      const img = m.image || (els.find((x) => x.image) || {}).image || "";
      const nb = els.length;
      return `<article class="cert-carte apparait" style="--d:${k * 90}ms" data-mod="${k}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Ouvrir ${esc(m.titre)}">
        <div class="cert-visuel">
          ${img ? `<img src="${esc(img)}" alt="${esc(m.titre)}" loading="lazy">` : `<div class="etape-img-vide">${I.photo}<span>${esc(m.titre)}</span></div>`}
        </div>
        <div class="cert-corps">
          <div class="cert-meta">
            <span class="cert-cat">${esc(m.id === "certifications" ? "CERTIFICATION" : "VEILLE & LABS")}</span>
            <span class="puce puce-accent">${esc(m.statut || "Bientôt")}</span>
          </div>
          <h3>${esc(m.titre)}</h3>
          <p class="muted">${esc(m.texte)}</p>
          <div class="cert-pied">
            <span class="cert-org">${nb} contenu${nb > 1 ? "s" : ""}</span>
            <span class="cert-lien">Voir les détails ↗</span>
          </div>
        </div>
      </article>`;
    }).join("");

    return `
    <!-- 1. HÉROS : Split 2 colonnes + Badge 3D Lanyard interactif -->
    <section class="hero" id="accueil"><div class="w">
      <div class="hero-txt">
        <span class="hero-kicker">BONJOUR, JE SUIS</span>
        <h1><span id="hero-tw-pre">${esc(prenom)}</span> <span class="mot-accent" id="hero-tw-nom">${esc(nomFam)}</span><span class="tw-curseur" aria-hidden="true"></span></h1>
        <p class="titre">${esc(S.titre)}</p>
        <p class="accroche">${esc(S.accroche)}</p>
        <div class="btns">
          <a class="btn btn-pri" href="#projets-une">Voir mes projets</a>
          ${S.cv
            ? `<a class="btn btn-sec" href="${esc(S.cv)}" download>${I.telecharger} Aperçu CV</a>`
            : `<a class="btn btn-sec" href="#contact-section">Me contacter</a>`}
        </div>
      </div>

      <div class="lanyard-scene" id="lanyard-scene" aria-label="Badge d’identité 3D interactif">
        <svg class="lanyard-svg" id="lanyard-svg" aria-hidden="true">
          <defs>
            <linearGradient id="strapGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#c2410c"/>
              <stop offset="50%" stop-color="#f97316"/>
              <stop offset="100%" stop-color="#ea580c"/>
            </linearGradient>
          </defs>
          <path id="lanyard-back" fill="none" stroke="#9a3412" stroke-width="24" stroke-linecap="round"/>
          <path id="lanyard-front" fill="none" stroke="url(#strapGrad)" stroke-width="22" stroke-linecap="round"/>
          <path id="lanyard-seam" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="6 6"/>
        </svg>
        <div class="lanyard-card" id="lanyard-card" role="img" aria-label="Badge 3D ${esc(S.nom)} — glisser pour balancer">
          <div class="lanyard-clasp" aria-hidden="true"></div>
          <div class="lanyard-mono" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs>
                <linearGradient id="mhBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#1d4ed8"/>
                  <stop offset="55%" stop-color="#2563eb"/>
                  <stop offset="100%" stop-color="#0f172a"/>
                </linearGradient>
              </defs>
              <path d="M26 10H94L110 26V94L94 110H26L10 94V26Z" fill="url(#mhBadgeGrad)"/>
              <path d="M29 82V38L49 63L69 38V82M69 60H91M91 38V82" fill="none" stroke="#ffffff" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="lanyard-meta">
            <strong>${esc(S.nom)}</strong>
            <span>DEV · NET · SEC</span>
          </div>
        </div>
      </div>
    </div></section>

    <!-- 2. PROJETS SÉLECTIONNÉS (Carrousel 3D) -->
    ${slides.length && !(S.seo && S.seo.masquerUne) ? `<section class="section" id="projets-une"><div class="w">
      <div class="section-tete apparait">
        <div>
          <span class="surtitre">PORTFOLIO</span>
          <h2>Projets <span class="mot-accent">Sélectionnés</span><span class="tw-curseur" aria-hidden="true"></span></h2>
        </div>
        <a href="projets.html">Tous les projets →</a>
      </div>
      <div class="proj-carousel-wrap apparait" id="proj-carousel">
        <div class="proj-stage">${slidesHtml}</div>
        ${slides.length > 1 ? `<div class="proj-ctrl">
          <button type="button" class="proj-nav-btn" id="proj-prev" aria-label="Projet précédent">${I.chevG}</button>
          <div class="proj-dots">${dotsHtml}</div>
          <button type="button" class="proj-nav-btn" id="proj-next" aria-label="Projet suivant">${I.chevD}</button>
        </div>` : ""}
      </div>
    </div></section>` : ""}

    <!-- 3. COMPÉTENCES TECHNIQUES (Orbite 3D elliptique) -->
    ${!(S.seo && S.seo.masquerNav) ? `<section class="section" id="competences-orbite"><div class="w">
      <div class="section-tete centre apparait">
        <span class="surtitre">COMPÉTENCES</span>
        <h2>Compétences <span class="mot-accent">Techniques</span><span class="tw-curseur" aria-hidden="true"></span></h2>
      </div>
      <div class="orbite-scene apparait" id="orbite-scene">
        <div class="orbite-anneau" aria-hidden="true"></div>
        <div class="orbite-centre">Tech <span>Stack</span></div>
        ${orbItems}
      </div>
    </div></section>` : ""}

    <!-- 4. CERTIFICATIONS & MODULES (Grille 2 colonnes sombre) -->
    ${(S.modules || []).length && !(S.seo && S.seo.masquerModules) ? `<section class="section" id="certifications-sec"><div class="w">
      <div class="section-tete apparait">
        <div>
          <span class="surtitre">CERTIFICATIONS &amp; VEILLE</span>
          <h2>Certifications &amp; <span class="mot-accent">Modules</span><span class="tw-curseur" aria-hidden="true"></span></h2>
        </div>
        <a href="parcours.html">Voir mon parcours →</a>
      </div>
      <div class="grille-2">${certsHtml}</div>
    </div></section>` : ""}

    <!-- 5. ENTRER EN CONTACT (Split 2 colonnes) -->
    <section class="section" id="contact-section"><div class="w">
      <div class="section-tete apparait">
        <div>
          <span class="surtitre">CONTACT</span>
          <h2>Entrer en <span class="mot-accent">Contact</span><span class="tw-curseur" aria-hidden="true"></span></h2>
        </div>
      </div>
      <div class="apparait">${blocContactSplit()}</div>
    </div></section>`;
  }

  /* ── Physique 3D interactive du Badge Lanyard (pendule + drag) ── */
  function lanyardPhysique() {
    const scene = $("#lanyard-scene"), card = $("#lanyard-card");
    const back = $("#lanyard-back"), front = $("#lanyard-front"), seam = $("#lanyard-seam");
    if (!scene || !card || !front) return;

    let W = 0, ax = 0, ay = -60, restLen = 148;
    let px = 0, py = 148, vx = 0, vy = 0;
    let angle = 0.08, vAngle = 0;
    let dragging = false, grabDX = 0, grabDY = 0, raf = 0;

    const mesurer = () => {
      const r = scene.getBoundingClientRect();
      W = r.width || 360;
      ax = W * 0.5;
      ay = -64;
      restLen = Math.max(110, Math.min(165, (r.height || 460) * 0.34));
      if (!dragging && px === 0) { px = ax + 24; py = ay + restLen; }
    };

    const dessiner = () => {
      const cw = card.offsetWidth || 236;
      const dx = px - ax, dy = py - ay;
      const dist = Math.hypot(dx, dy) || 1;
      const targetAngle = Math.atan2(dx, dy);

      if (!dragging) {
        const stretch = dist - restLen;
        const k = 0.095;
        vx += (-dx / dist) * stretch * k;
        vy += (-dy / dist) * stretch * k + 0.85; /* gravité */
        vx *= 0.962;
        vy *= 0.962;
        px += vx;
        py += vy;
        /* légère oscillation pendulaire naturelle */
        vAngle += (targetAngle - angle) * 0.14;
        vAngle *= 0.88;
        angle += vAngle;
      } else {
        angle += (targetAngle * 0.65 - angle) * 0.18;
      }

      const tiltY = Math.max(-24, Math.min(24, vx * 1.4 + (px - ax) * 0.08));
      const tiltX = Math.max(-18, Math.min(18, -vy * 0.9 + (py - (ay + restLen)) * 0.05));
      const degZ = (-angle * 180) / Math.PI;

      card.style.transform = `translate3d(${(px - cw / 2).toFixed(1)}px, ${py.toFixed(1)}px, 0) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${degZ.toFixed(2)}deg)`;

      /* Lacet SVG courbé (l'SVG a top:-96px donc on ajoute +96 aux coordonnées Y) */
      const svgOff = 96;
      const attachX = px, attachY = py + svgOff + 14;
      const topY = 0;
      const cx1 = ax - 24 + (attachX - ax) * 0.35;
      const cy1 = topY + (attachY - topY) * 0.52;
      const cx2 = ax + 24 + (attachX - ax) * 0.42;
      const cy2 = topY + (attachY - topY) * 0.52;

      back.setAttribute("d", `M ${ax - 22} ${topY} Q ${cx1} ${cy1} ${attachX - 3} ${attachY}`);
      front.setAttribute("d", `M ${ax + 22} ${topY} Q ${cx2} ${cy2} ${attachX + 3} ${attachY}`);
      seam.setAttribute("d", `M ${ax + 22} ${topY} Q ${cx2} ${cy2} ${attachX + 3} ${attachY}`);

      if (!reduit) raf = requestAnimationFrame(dessiner);
    };

    card.addEventListener("pointerdown", (e) => {
      dragging = true;
      card.setPointerCapture(e.pointerId);
      const r = scene.getBoundingClientRect();
      grabDX = (e.clientX - r.left) - px;
      grabDY = (e.clientY - r.top) - py;
      vx = 0; vy = 0;
    });
    card.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const r = scene.getBoundingClientRect();
      const nx = (e.clientX - r.left) - grabDX;
      const ny = (e.clientY - r.top) - grabDY;
      vx = (nx - px) * 0.65;
      vy = (ny - py) * 0.65;
      px = Math.max(40, Math.min(W - 40, nx));
      py = Math.max(20, Math.min((r.height || 500) - 80, ny));
    });
    const relacher = () => { dragging = false; };
    card.addEventListener("pointerup", relacher);
    card.addEventListener("pointercancel", relacher);

    scene.addEventListener("pointermove", (e) => {
      if (dragging || e.pointerType === "touch") return;
      const r = scene.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      const d = Math.hypot(mx - px, my - (py + 140));
      if (d < 160) {
        vx += ((px - mx) / (d || 1)) * 0.45;
      }
    }, { passive: true });

    mesurer();
    /* Impulsion initiale élégante */
    vx = -4.2;
    dessiner();
    window.addEventListener("resize", mesurer, { passive: true });
  }

  /* ── Carrousel 3D « Projets Sélectionnés » ─────────────────── */
  function carrouselProjets3D() {
    const wrap = $("#proj-carousel");
    if (!wrap) return;
    const slides = $$(".proj-slide", wrap);
    const dots = $$(".proj-dot", wrap);
    if (!slides.length) return;
    let cur = 0;

    const maj = (n) => {
      cur = (n + slides.length) % slides.length;
      const prev = (cur - 1 + slides.length) % slides.length;
      const next = (cur + 1) % slides.length;
      slides.forEach((s, i) => {
        s.className = "proj-slide";
        if (i === cur) s.classList.add("actif");
        else if (slides.length > 1 && i === prev) s.classList.add("gauche");
        else if (slides.length > 2 && i === next) s.classList.add("droite");
        else s.classList.add("cache");
      });
      dots.forEach((d, i) => (i === cur ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
    };

    slides.forEach((s, i) => {
      s.addEventListener("click", (e) => {
        if (i !== cur) { e.preventDefault(); maj(i); }
      });
    });
    dots.forEach((d, i) => d.addEventListener("click", () => maj(i)));
    const bPrev = $("#proj-prev"), bNext = $("#proj-next");
    if (bPrev) bPrev.addEventListener("click", () => maj(cur - 1));
    if (bNext) bNext.addEventListener("click", () => maj(cur + 1));

    let x0 = null;
    wrap.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) maj(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    maj(0);
  }

  /* ── Orbite 3D elliptique des Compétences ──────────────────── */
  function orbiteCompetences3D() {
    const scene = $("#orbite-scene");
    if (!scene) return;
    const items = $$(".orbite-item", scene);
    if (!items.length) return;

    let angleBase = 0, pause = false, raf = 0, last = 0;

    const placer = (t) => {
      raf = 0;
      if (document.hidden) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      if (!pause && !reduit) angleBase += dt * 0.34;

      const r = scene.getBoundingClientRect();
      const rx = Math.min(390, Math.max(135, r.width * 0.41));
      const ry = Math.min(110, Math.max(58, r.height * 0.28));
      const tilt = -0.07; /* inclinaison subtile */

      items.forEach((el, i) => {
        const a = angleBase + (i / items.length) * Math.PI * 2;
        const rawX = Math.cos(a) * rx;
        const rawY = Math.sin(a) * ry;
        const x = rawX * Math.cos(tilt) - rawY * Math.sin(tilt);
        const y = rawX * Math.sin(tilt) + rawY * Math.cos(tilt);
        const depth = (Math.sin(a) + 1) / 2; /* 0 = arrière, 1 = premier plan */
        const scale = 0.74 + depth * 0.34;
        const op = 0.42 + depth * 0.58;

        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.round(depth * 20));
      });

      if (!reduit) raf = requestAnimationFrame(placer);
    };

    items.forEach((el) => {
      el.addEventListener("mouseenter", () => { pause = true; });
      el.addEventListener("mouseleave", () => { pause = false; });
    });

    placer(performance.now());
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !raf && !reduit) { last = 0; raf = requestAnimationFrame(placer); }
    });
  }

  /* ── Modale Modules (Certifications & Write-ups) ───────────── */
  function modulesModal() {
    if (!(S.modules || []).length) return;
    const fond = document.createElement("div");
    fond.className = "zoom-fond";
    fond.hidden = true;
    fond.innerHTML = `<div class="carte zoom-carte zoom-large" role="dialog" aria-modal="true" aria-labelledby="mod-titre">
      <button type="button" class="icone-btn zoom-fermer" aria-label="Fermer">${I.fermer}</button>
      <div class="zoom-corps" id="mod-corps"></div>
    </div>`;
    document.body.appendChild(fond);

    let decl = null;
    const fermer = () => {
      if (fond.hidden) return;
      fond.classList.remove("ouvert");
      document.body.style.overflow = "";
      setTimeout(() => { fond.hidden = true; }, reduit ? 0 : 240);
      if (decl) decl.focus();
    };
    const ouvrir = (idx, el) => {
      const m = S.modules[idx];
      if (!m) return;
      decl = el;
      const items = (m.elements || []).map((x) => {
        const media = x.image
          ? `<img src="${esc(x.image)}" alt="${esc(x.legende || x.titre)}" loading="lazy">`
          : `<div class="etape-img-vide">${I.photo}<span>Aperçu</span></div>`;
        return `<div class="module-item">
          <div class="module-item-txt">
            ${x.date ? `<span class="puce">${esc(x.date)}</span>` : ""}
            <h3>${esc(x.titre)}</h3>
            <p class="muted">${esc(x.texte || "")}</p>
            ${x.lien ? `<a class="btn btn-sec" href="${esc(x.lien)}" target="_blank" rel="noopener">${I.lien} ${esc(x.lienTexte || "Ouvrir")}</a>` : ""}
          </div>
          <figure class="etape-media"><div class="etape-cadre">${media}</div>${x.legende ? `<figcaption class="muted">${esc(x.legende)}</figcaption>` : ""}</figure>
        </div>`;
      }).join("");
      $("#mod-corps", fond).innerHTML = `
        <div class="mod-entete">
          <span class="puce puce-accent">${esc(m.statut || "Bientôt")}</span>
          <h2 id="mod-titre">${esc(m.titre)}</h2>
          <p class="muted">${esc(m.texte)}</p>
        </div>
        <div class="module-liste">${items || '<p class="muted">Contenu en préparation.</p>'}</div>`;
      fond.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => fond.classList.add("ouvert"));
      $(".zoom-fermer", fond).focus();
    };

    $$(".cert-carte").forEach((c) => {
      const idx = Number(c.dataset.mod);
      c.addEventListener("click", () => ouvrir(idx, c));
      c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(idx, c); } });
    });
    $(".zoom-fermer", fond).addEventListener("click", fermer);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
  }

  /* ── Modale Compétences (utilisée sur Accueil + Compétences) ── */
  function zoomCompetences(sel = ".comp, .orbite-item") {
    const cibles = $$(sel);
    if (!cibles.length) return;
    const parSlug = Object.fromEntries((S.projets || []).map((p) => [p.slug, p]));
    const fond = document.createElement("div");
    fond.className = "zoom-fond";
    fond.hidden = true;
    fond.innerHTML = `<div class="carte zoom-carte" role="dialog" aria-modal="true" aria-labelledby="zoom-titre">
      <button type="button" class="icone-btn zoom-fermer" aria-label="Fermer">${I.fermer}</button>
      <div class="zoom-corps" id="zoom-corps"></div>
    </div>`;
    document.body.appendChild(fond);

    let decl = null;
    const fermer = () => {
      if (fond.hidden) return;
      fond.classList.remove("ouvert");
      document.body.style.overflow = "";
      setTimeout(() => { fond.hidden = true; }, reduit ? 0 : 240);
      if (decl) decl.focus();
    };
    const ouvrir = (idx, el) => {
      const c = (S.competences || [])[idx];
      if (!c) return;
      decl = el;
      const logo = logoComp(c.icone);
      const liens = (c.projets || []).map((s) => parSlug[s]).filter((p) => p && !p.aVenir);
      const notions = c.notions || [];
      $("#zoom-corps", fond).innerHTML = `
        <div class="zoom-tete">
          <div class="comp-logo grand">${logo.html}</div>
          <div><span class="puce puce-accent">${esc(c.categorie)}</span><h2 id="zoom-titre">${esc(c.nom)}</h2></div>
        </div>
        <p class="muted">${esc(c.detail || c.resume || "")}</p>
        ${notions.length ? `<div class="zoom-bloc"><h3>Notions clés</h3><div class="puces">${puces(notions)}</div></div>` : ""}
        <div class="zoom-bloc">
          <h3>Projets associés</h3>
          ${liens.length ? `<div class="btns">${liens.map((p) => `<a class="btn btn-sec" href="${lienProjet(p)}">${esc(p.titre)} →</a>`).join("")}</div>` : `<p class="muted">Étude de cas en cours de documentation.</p>`}
        </div>`;
      fond.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => fond.classList.add("ouvert"));
      $(".zoom-fermer", fond).focus();
    };

    cibles.forEach((el) => {
      const idx = Number(el.dataset.idx ?? el.dataset.compIdx);
      el.addEventListener("click", (e) => { if (!e.target.closest("a")) ouvrir(idx, el); });
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(idx, el); } });
    });
    $(".zoom-fermer", fond).addEventListener("click", fermer);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
  }

  /* ════════════════════════════════════════════════════════════
     SOUS-PAGES (Parcours, Compétences, Projets, Fiche Projet, Contact)
     ════════════════════════════════════════════════════════════ */
  function parcours() {
    const etapes = (S.parcours || []).map((x, k) => {
      const media = x.image
        ? `<img src="${esc(x.image)}" alt="${esc(x.legende || x.titre)}" loading="lazy">`
        : `<div class="etape-img-vide">${I.photo}<span>Aperçu</span></div>`;
      return `<article class="etape${x.aVenir ? " vide" : ""}" data-cat="${esc(x.type)}">
        <div class="carte${x.aVenir ? " vide" : ""} etape-carte">
          <div class="haut"><span class="puce${x.aVenir ? "" : " puce-accent"}">${esc(x.type)}</span><span class="mono muted">${esc(x.periode)}</span></div>
          <h3>${esc(x.titre)}</h3>
          <p class="lieu-e">${esc(x.lieu)}</p>
          <p class="muted">${esc(x.detail)}</p>
          <button type="button" class="etape-toggle" aria-expanded="false" aria-controls="etape-${k}"><span>En savoir plus</span>${I.chevB}</button>
          <div class="etape-suite" id="etape-${k}" aria-hidden="true">
            <div class="etape-suite-in">
              <div class="etape-grid">
                <div class="etape-txt">
                  ${x.plus ? `<p class="muted">${esc(x.plus)}</p>` : ""}
                  ${(x.points || []).length ? `<div class="puces">${puces(x.points)}</div>` : ""}
                  ${x.lien ? `<a class="btn btn-sec" href="${esc(x.lien)}" target="_blank" rel="noopener">${I.lien} ${esc(x.lienTexte || "Ouvrir")}</a>` : ""}
                </div>
                <figure class="etape-media"><div class="etape-cadre">${media}</div>${x.legende ? `<figcaption class="muted">${esc(x.legende)}</figcaption>` : ""}</figure>
              </div>
            </div>
          </div>
        </div>
      </article>`;
    }).join("");
    return `${teteDePage("FORMATION & EXPÉRIENCES", "Mon", "Formation, expériences et certifications, du plus récent au plus ancien.", "", "Parcours")}
    <section class="section" style="padding-top:0"><div class="w">
      <div class="filtres" id="filtres" role="group" aria-label="Filtrer le parcours"></div>
      <div class="deux">
        <div class="frise" id="frise"><div class="frise-progres" aria-hidden="true"></div><div class="frise-boule" aria-hidden="true"></div>${etapes}</div>
        <aside class="collant">
          <div class="carte"><h3>En bref</h3><dl class="liste-def" style="margin-top:14px">${(S.enBref || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
          ${S.cv ? `<a class="btn btn-pri" href="${esc(S.cv)}" download>${I.telecharger} Télécharger mon CV</a>` : ""}
        </aside>
      </div>
    </div></section>`;
  }

  function parcoursAccordeon() {
    $$(".etape").forEach((etape) => {
      const carte = $(".etape-carte", etape), btn = $(".etape-toggle", etape), suite = $(".etape-suite", etape), lbl = $("span", btn);
      carte.addEventListener("click", (e) => {
        if (e.target.closest("a, .etape-suite")) return;
        const ouvert = etape.classList.toggle("ouvert");
        btn.setAttribute("aria-expanded", ouvert);
        suite.setAttribute("aria-hidden", !ouvert);
        lbl.textContent = ouvert ? "Réduire" : "En savoir plus";
      });
    });
  }

  function traceurParcours() {
    const frise = $("#frise");
    if (!frise) return;
    const maj = () => {
      const visibles = $$(".etape", frise).filter((e) => !e.hidden);
      if (!visibles.length) return;
      const premier = visibles[0].offsetTop + 28, dernier = visibles[visibles.length - 1].offsetTop + 28;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const y = Math.min(Math.max(window.innerHeight * (0.38 + ratio * 0.44) - frise.getBoundingClientRect().top, premier), Math.max(premier, dernier));
      frise.style.setProperty("--prog", `${y.toFixed(1)}px`);
      visibles.forEach((e) => e.classList.toggle("passe", y >= e.offsetTop + 22));
    };
    window.addEventListener("scroll", maj, { passive: true });
    window.addEventListener("resize", maj, { passive: true });
    maj();
  }

  function competences() {
    const orbItems = (S.competences || []).map((c, idx) => {
      const l = logoComp(c.icone);
      return `<button type="button" class="orbite-item" data-comp-idx="${idx}" aria-label="${esc(c.nom)}"><span class="orbite-ic">${l.html}</span><span class="orbite-lbl">${esc(c.nom.split(" / ")[0])}</span></button>`;
    }).join("");
    const cartes = (S.competences || []).map((c, k) => {
      const logo = logoComp(c.icone);
      return `<article class="carte comp apparait" style="--d:${k * 60}ms" data-cat="${esc(c.categorie)}" data-idx="${k}" role="button" tabindex="0" aria-haspopup="dialog">
        <div class="comp-logo">${logo.html}</div>
        <h3>${esc(c.nom)}</h3>
        <span class="puce">${esc(c.categorie)}</span>
        ${c.resume ? `<p class="comp-resume muted">${esc(c.resume)}</p>` : ""}
        <span class="comp-indice">${I.zoom} Détails</span>
      </article>`;
    }).join("");
    return `${teteDePage("SAVOIR-FAIRE TECHNIQUE", "Compétences", "Aperçu de mon socle technique : développement applicatif, architecture réseau, administration Linux et cybersécurité.", "", "Techniques")}
    <section class="section" style="padding-top:0"><div class="w">
      <div class="orbite-scene" id="orbite-scene"><div class="orbite-anneau" aria-hidden="true"></div><div class="orbite-centre">Tech <span>Stack</span></div>${orbItems}</div>
    </div></section>
    <section class="section" style="padding-top:20px"><div class="w">
      <div class="filtres" id="filtres" role="group" aria-label="Filtrer les compétences"></div>
      <div class="grille grille-s">${cartes}</div>
    </div></section>
    <section class="section"><div class="w deux">
      <div><span class="surtitre">ENVIRONNEMENT</span><h2 style="margin-bottom:20px">Outils du <span class="mot-accent">quotidien</span></h2><div class="puces">${puces(S.outils)}</div></div>
      <div class="carte vide"><h3>En cours d’apprentissage</h3><div class="puces" style="margin-top:12px">${puces(S.apprentissage, "puce-accent")}</div></div>
    </div></section>`;
  }

  function projets() {
    const cartes = (S.projets || []).map((p, k) => {
      const interieur = `${couverture(p)}${p.aVenir ? '<span class="puce etiq-avenir">À venir</span>' : ""}
        <div class="corps"><h3>${esc(p.titre)}</h3><p class="muted">${esc(p.resume)}</p><div class="puces">${puces(p.stack || [])}</div>
        <div class="pied-carte">${p.aVenir ? '<span class="muted">En préparation</span>' : '<span class="plus">Voir le projet</span>'}</div></div>`;
      const cat = esc((p.categories || []).join("|"));
      return p.aVenir
        ? `<div class="carte projet vide apparait" data-cat="${cat}" style="--d:${k * 80}ms;display:flex;flex-direction:column">${interieur}</div>`
        : `<a class="carte carte-lien projet apparait" data-cat="${cat}" href="${lienProjet(p)}" style="--d:${k * 80}ms">${interieur}</a>`;
    }).join("");
    return `${teteDePage("PORTFOLIO", "Mes", "Des études de cas documentées avec captures et vidéos : le problème, la démarche, le résultat.", "", "Projets")}
    <section class="section" style="padding-top:0"><div class="w">
      <div class="filtres" id="filtres" role="group" aria-label="Filtrer les projets"></div>
      <div class="grille">${cartes}</div>
    </div></section>`;
  }

  function projet() {
    const slug = new URLSearchParams(location.search).get("p");
    const liste = projetsFinis();
    const idx = liste.findIndex((p) => p.slug === slug);
    if (idx < 0) {
      return `${teteDePage("INTROUVABLE", "Projet", "Ce projet n’existe pas ou n’est pas encore publié.", "", "introuvable")}<section class="section" style="padding-top:0"><div class="w"><a class="btn btn-pri" href="projets.html">${I.gauche} Retour aux projets</a></div></section>`;
    }
    const p = liste[idx];
    document.title = `${p.titre} – ${S.nom}`;
    const prec = liste[(idx - 1 + liste.length) % liste.length], suiv = liste[(idx + 1) % liste.length];
    const medias = p.medias || [];
    const resultats = [].concat(p.resultats || []);
    const vignettes = medias.map((m, k) =>
      `<button type="button" class="vignette" aria-label="Média ${k + 1}">${m.type === "img" && m.src ? `<img src="${esc(m.src)}" alt="" loading="lazy">` : m.poster ? `<img src="${esc(m.poster)}" alt="" loading="lazy">` : k + 1}${m.type === "vid" ? I.lecture : ""}</button>`
    ).join("");

    return `<section class="page-tete"><div class="w">
      <a class="retour" href="projets.html">${I.gauche} Tous les projets</a><br>
      <span class="surtitre">ÉTUDE DE CAS</span>
      <h1>${esc(p.titre)}<span class="tw-curseur" aria-hidden="true"></span></h1>
      <p class="muted" style="font-size:17px">${esc(p.resume)}</p>
      <div class="meta">${p.role ? `<span>Rôle : <b>${esc(p.role)}</b></span>` : ""}${p.periode ? `<span>Période : <b>${esc(p.periode)}</b></span>` : ""}${p.statut ? `<span>Statut : <b>${esc(p.statut)}</b></span>` : ""}</div>
      <div class="puces" style="margin-bottom:22px">${puces(p.stack || [])}</div>
      <div class="btns">${p.demo ? `<a class="btn btn-pri" href="${esc(p.demo)}" target="_blank" rel="noopener">${I.lien} Voir la démo</a>` : ""}${p.code ? `<a class="btn btn-sec" href="${esc(p.code)}" target="_blank" rel="noopener">${I.github} Code source</a>` : ""}</div>
      ${medias.length ? `<div class="galerie" id="galerie">
        <div class="scene" id="scene">
          <button class="fleche g" id="prec" type="button" aria-label="Média précédent">${I.chevG}</button>
          <div id="media" style="position:absolute;inset:0;display:grid;place-items:center"></div>
          <button class="fleche d" id="suiv" type="button" aria-label="Média suivant">${I.chevD}</button>
          <span class="puce compteur" id="compteur"></span>
        </div>
        <p class="legende" id="legende"></p>
        <div class="vignettes">${vignettes}</div>
      </div>` : ""}
    </div></section>
    <section class="section"><div class="w deux">
      <div class="etude">
        ${p.probleme ? `<div><h2>Le problème</h2><p class="muted">${esc(p.probleme)}</p></div>` : ""}
        ${p.demarche ? `<div><h2>Ma démarche</h2><p class="muted">${esc(p.demarche)}</p></div>` : ""}
        ${p.appris ? `<div><h2>Ce que j’ai appris</h2><p class="muted">${esc(p.appris)}</p></div>` : ""}
      </div>
      <aside class="collant">
        ${resultats.length ? `<div class="carte"><h3>Résultats</h3><ul class="resultats muted" style="margin-top:12px">${resultats.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
        <div class="carte"><h3>Technologies</h3><div class="puces" style="margin:12px 0">${puces(p.stack || [])}</div><a href="competences.html">Voir toutes mes compétences →</a></div>
      </aside>
    </div></section>
    ${liste.length > 1 ? `<section class="section"><div class="w nav-projets">
      <a href="${lienProjet(prec)}"><small>← Projet précédent</small>${esc(prec.titre)}</a>
      <a href="${lienProjet(suiv)}"><small>Projet suivant →</small>${esc(suiv.titre)}</a>
    </div></section>` : ""}`;
  }

  function contact() {
    return `${teteDePage("CONTACT", "Entrer en", "", "", "Contact")}
    <section class="section" style="padding-top:12px"><div class="w">${blocContactSplit()}</div></section>`;
  }

  function introuvable() {
    return `${teteDePage("ERREUR 404", "Page", "La page demandée n’existe pas ou a été déplacée.", "", "introuvable")}<section class="section" style="padding-top:0"><div class="w"><a class="btn btn-pri" href="index.html">${I.gauche} Retour à l’accueil</a></div></section>`;
  }

  /* ── Carrousel fiche projet ─────────────────────────────────── */
  function carrousel(medias) {
    const zone = $("#media"), vign = $$(".vignette");
    let i = 0;
    const afficher = (n) => {
      i = (n + medias.length) % medias.length;
      const m = medias[i];
      zone.innerHTML = m.src
        ? (m.type === "vid"
          ? `<video class="media" src="${esc(m.src)}" ${m.poster ? `poster="${esc(m.poster)}"` : ""} controls preload="metadata" playsinline></video>`
          : `<img class="media" src="${esc(m.src)}" alt="${esc(m.legende)}">`)
        : `<div class="couv couv-vide"><span>média ${i + 1}</span></div>`;
      $("#compteur").textContent = `${i + 1} / ${medias.length}`;
      $("#legende").textContent = m.legende || "";
      vign.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    };
    $("#prec").addEventListener("click", () => afficher(i - 1));
    $("#suiv").addEventListener("click", () => afficher(i + 1));
    vign.forEach((b, k) => b.addEventListener("click", () => afficher(k)));
    if (medias.length < 2) { $("#prec").hidden = true; $("#suiv").hidden = true; }
    afficher(0);
  }

  /* ── Formulaire de contact (Supabase + Formspree + mailto) ─── */
  function formulaire() {
    const form = $("#form"), etat = $("#etat");
    if (!form || !etat) return;

    /* Bouton copier l'e-mail en un clic */
    const btnCopy = $("#btn-copy-email");
    if (btnCopy) {
      let timerCopy = 0;
      btnCopy.addEventListener("click", async () => {
        const email = btnCopy.dataset.email || S.email || "";
        if (!email) return;
        try {
          await navigator.clipboard.writeText(email);
        } catch {
          const tmp = document.createElement("textarea");
          tmp.value = email;
          tmp.style.cssText = "position:fixed;opacity:0";
          document.body.appendChild(tmp);
          tmp.select();
          try { document.execCommand("copy"); } catch { /* noop */ }
          tmp.remove();
        }
        clearTimeout(timerCopy);
        btnCopy.classList.add("copie");
        const ic = $(".copy-ic", btnCopy), txt = $(".copy-txt", btnCopy);
        if (ic) ic.innerHTML = I.valide;
        if (txt) txt.textContent = "Copié";
        timerCopy = setTimeout(() => {
          btnCopy.classList.remove("copie");
          if (ic) ic.innerHTML = I.copier;
          if (txt) txt.textContent = "Copier";
        }, 2000);
      });
    }

    /* Raccourcis de sujet */
    const champSujet = $("#f-sujet", form);
    const chips = $$(".form-chip", form);
    const syncChips = () => {
      if (!champSujet) return;
      const val = champSujet.value.trim().toLowerCase();
      chips.forEach((c) => {
        const actif = val && c.dataset.sujet.toLowerCase() === val;
        c.setAttribute("aria-pressed", actif ? "true" : "false");
      });
    };
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!champSujet) return;
        const deja = chip.getAttribute("aria-pressed") === "true";
        champSujet.value = deja ? "" : chip.dataset.sujet;
        syncChips();
        if (!deja) champSujet.focus();
      });
    });
    if (champSujet) champSujet.addEventListener("input", syncChips);

    /* Compteur de caractères du message */
    const zoneMsg = $("#f-message", form), compteur = $("#f-compteur", form);
    const majCompteur = () => {
      if (!zoneMsg || !compteur) return;
      const n = zoneMsg.value.length;
      compteur.textContent = `${n} / 1000`;
      compteur.classList.toggle("proche", n >= 850);
    };
    if (zoneMsg) {
      zoneMsg.addEventListener("input", majCompteur);
      majCompteur();
    }

    let dernierEnvoi = 0;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      etat.className = "etat";
      etat.textContent = "";
      if (!form.checkValidity()) {
        etat.textContent = "Merci de renseigner votre nom, un e-mail valide et votre message.";
        etat.classList.add("err");
        form.querySelector(":invalid").focus();
        return;
      }
      const d = new FormData(form);
      if (d.get("_gotcha")) return;
      if (Date.now() - dernierEnvoi < 10000) {
        etat.textContent = "Merci de patienter quelques secondes avant un nouvel envoi.";
        etat.classList.add("err");
        return;
      }
      const btn = form.querySelector("button[type=submit]");
      const labelBtn = btn.querySelector("span");
      const aSupabase = Boolean(window.SB && window.SB.pret);
      const urlFormspree = String(S.formspree || "").trim();
      if (!aSupabase && !urlFormspree) {
        const corps = `${d.get("message")}\n\n— ${d.get("nom")} (${d.get("email")})`;
        location.href = `mailto:${S.email}?subject=${encodeURIComponent(d.get("sujet") || "Contact depuis le portfolio")}&body=${encodeURIComponent(corps)}`;
        etat.textContent = "Votre messagerie va s’ouvrir pour envoyer le message.";
        etat.classList.add("ok");
        return;
      }
      btn.disabled = true;
      btn.classList.add("envoi");
      if (labelBtn) labelBtn.textContent = "Envoi en cours…";
      etat.textContent = "Envoi en cours…";
      const envois = [];
      if (aSupabase) envois.push(window.SB.envoyerMessage({ nom: d.get("nom"), email: d.get("email"), sujet: d.get("sujet"), message: d.get("message") }));
      if (urlFormspree) envois.push(fetch(urlFormspree, { method: "POST", body: d, headers: { Accept: "application/json" } }).then((r) => { if (!r.ok) throw new Error("Formspree"); }));
      try {
        const res = await Promise.allSettled(envois);
        if (!res.some((x) => x.status === "fulfilled")) throw new Error();
        dernierEnvoi = Date.now();
        form.reset();
        syncChips();
        majCompteur();
        etat.textContent = "Merci, votre message a bien été envoyé.";
        etat.classList.add("ok");
      } catch {
        etat.textContent = `Échec de l’envoi. Écrivez directement à ${S.email}.`;
        etat.classList.add("err");
      } finally {
        btn.disabled = false;
        btn.classList.remove("envoi");
        if (labelBtn) labelBtn.textContent = "Envoyer le message";
      }
    });
  }

  /* ── Machine à écrire sur le titre du Héros ────────────────── */
  function typewriterHero() {
    if (reduit) return;
    const pre = $("#hero-tw-pre"), nom = $("#hero-tw-nom");
    if (!pre || !nom) return;
    const t1 = pre.textContent, t2 = nom.textContent;
    const plein = `${t1} ${t2}`;
    let k = 0;
    pre.textContent = ""; nom.textContent = "";
    const tick = () => {
      k++;
      const s = plein.slice(0, k);
      if (k <= t1.length) { pre.textContent = s; nom.textContent = ""; }
      else { pre.textContent = t1; nom.textContent = s.slice(t1.length + 1); }
      if (k < plein.length) setTimeout(tick, 48);
    };
    setTimeout(tick, 140);
  }

  /* ── Preloader cinématique (« bienvenue sur mon portfolio » 0% -> 100%) ─ */
  function chargementAccueil(apres) {
    if (reduit || (S.apparence && S.apparence.chargeur === false) || sessionStorage.getItem("vu-preloader")) {
      apres();
      typewriterHero();
      return;
    }
    try { sessionStorage.setItem("vu-preloader", "1"); } catch { /* noop */ }
    const c = document.createElement("div");
    c.className = "chargeur";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = `<div class="chargeur-boite">
      <div class="chargeur-phrase">bienvenue sur <strong>mon portfolio</strong></div>
      <div class="chargeur-pct"><em id="pre-num" style="font-style:normal">0</em><span>%</span></div>
      <div class="chargeur-piste"><div class="chargeur-barre" id="pre-bar"></div></div>
    </div>`;
    document.body.appendChild(c);

    const num = $("#pre-num", c), bar = $("#pre-bar", c);
    const debut = performance.now(), duree = 950;
    const anim = (t) => {
      const p = Math.min(1, (t - debut) / duree);
      const ease = 1 - Math.pow(1 - p, 3);
      num.textContent = String(Math.round(ease * 100));
      bar.style.transform = `scaleX(${ease.toFixed(4)})`;
      if (p < 1) requestAnimationFrame(anim);
      else {
        setTimeout(() => {
          c.classList.add("pret");
          apres();
          typewriterHero();
          setTimeout(() => c.remove(), 620);
        }, 180);
      }
    };
    requestAnimationFrame(anim);
  }

  /* ── Apparitions au défilement & barre de scroll ───────────── */
  function apparitions() {
    const els = $$(".apparait, .anim-drop, .anim-popup, .anim-scale");
    if (reduit || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("vu"));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    els.forEach((el) => obs.observe(el));
  }

  function scrollAccueil() {
    const barre = document.createElement("div");
    barre.className = "barre-scroll";
    barre.setAttribute("aria-hidden", "true");
    document.body.appendChild(barre);
    const maj = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      barre.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", maj, { passive: true });
    maj();
  }

  function appliquerReglages() {
    const seo = S.seo || {};
    if (PAGE === "accueil" && seo.titre) document.title = seo.titre;
    if (seo.description) {
      const m = $('meta[name="description"]'); if (m) m.setAttribute("content", seo.description);
      const og = $('meta[property="og:description"]'); if (og) og.setAttribute("content", seo.description);
    }
    if (seo.titre && PAGE === "accueil") {
      const ogT = $('meta[property="og:title"]'); if (ogT) ogT.setAttribute("content", seo.titre);
    }
  }

  /* ── Démarrage ─────────────────────────────────────────────── */
  const PAGES = { accueil, parcours, competences, projets, projet, contact, introuvable };

  async function demarrer() {
    if (window.SB) {
      const distant = await window.SB.chargerContenu();
      if (distant && typeof distant === "object") Object.assign(S, distant);
    }
    appliquerReglages();
    etoilesFond();
    entete();
    neigeNoel();
    pied();
    $("#contenu").innerHTML = (PAGES[PAGE] || introuvable)();

    if (PAGE === "accueil") {
      scrollAccueil();
      lanyardPhysique();
      carrouselProjets3D();
      orbiteCompetences3D();
      zoomCompetences(".orbite-item");
      modulesModal();
      formulaire();
      chargementAccueil(apparitions);
    } else {
      apparitions();
    }
    if (PAGE === "parcours") {
      filtres($("#filtres"), ["Tout", ...new Set((S.parcours || []).map((x) => x.type))], ".etape");
      parcoursAccordeon();
      traceurParcours();
    }
    if (PAGE === "competences") {
      orbiteCompetences3D();
      filtres($("#filtres"), ["Tout", ...new Set((S.competences || []).map((c) => c.categorie))], ".comp");
      zoomCompetences(".comp, .orbite-item");
    }
    if (PAGE === "projets") {
      filtres($("#filtres"), ["Tous", ...new Set((S.projets || []).flatMap((p) => p.categories || []))], ".projet");
    }
    if (PAGE === "projet") {
      const p = projetsFinis().find((x) => x.slug === new URLSearchParams(location.search).get("p"));
      if (p && (p.medias || []).length) carrousel(p.medias);
    }
    if (PAGE === "contact") formulaire();
  }

  demarrer();
})();
