/* ═══════════════════════════════════════════════════════════════
   Portfolio — rendu des pages et interactivité.
   Tu n'as normalement pas besoin de modifier ce fichier :
   le contenu se trouve dans assets/js/data.js.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) =>
    String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const PAGE = document.body.dataset.page;

  const MENU = [
    ["accueil", "Accueil", "index.html"],
    ["parcours", "Parcours", "parcours.html"],
    ["competences", "Compétences", "competences.html"],
    ["projets", "Projets", "projets.html"],
    ["contact", "Contact", "contact.html"],
  ];

  /* ── Icônes SVG ─────────────────────────────────────────────── */
  const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    soleil: P('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    lune: P('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    menu: P('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    fermer: P('<path d="M6 6l12 12M18 6L6 18"/>'),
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
    zoom: P('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/>'),
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
    lecture: '<svg class="lecture" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.65)"/><path d="M10 8l6 4-6 4z" fill="#fff"/></svg>',
    monogramme: '<svg class="mono-svg" viewBox="0 0 48 48" aria-hidden="true"><path class="mono-cadre" d="M13 3.5H35L44.5 13V35L35 44.5H13L3.5 35V13Z" stroke-width="2"/><path class="mono-trait" d="M11.5 32.5V15.5L19.2 25.5L26.8 15.5V32.5M26.8 24H36.5M36.5 15.5V32.5" fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const icone = (n) => I[n] || I.lien;

  /* ── Logos des langages / technologies (page Compétences) ──── */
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
      teinte: "var(--accent)",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="var(--accent)" stroke-width="2.3" stroke-linecap="round"><path d="M24 12v24M12 24h24M15.5 15.5l17 17M32.5 15.5l-17 17" opacity=".4"/><circle cx="24" cy="24" r="14" fill="none" opacity=".32"/></g><circle cx="24" cy="24" r="5" fill="var(--accent)"/><circle cx="24" cy="10" r="3.5" fill="var(--accent)" opacity=".85"/><circle cx="24" cy="38" r="3.5" fill="var(--accent)" opacity=".85"/><circle cx="10" cy="24" r="3.5" fill="var(--accent)" opacity=".85"/><circle cx="38" cy="24" r="3.5" fill="var(--accent)" opacity=".85"/></svg>',
    },
    linux: {
      teinte: "#f59e0b",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="9" width="36" height="30" rx="6" fill="#1c0406" stroke="#f59e0b" stroke-width="2"/><circle cx="12" cy="15" r="1.8" fill="#ef4444"/><circle cx="17.5" cy="15" r="1.8" fill="#f59e0b"/><circle cx="23" cy="15" r="1.8" fill="#22c55e"/><path d="M13 24l6 4.5-6 4.5M23 33h10" fill="none" stroke="#ffedab" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
    securite: {
      teinte: "var(--accent)",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6l15 5.5v11.2c0 9.6-6.4 16.7-15 19.3-8.6-2.6-15-9.7-15-19.3V11.5L24 6z" fill="var(--accent)" fill-opacity=".16" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/><rect x="18" y="23" width="12" height="9" rx="2.2" fill="var(--accent)"/><path d="M20.5 23v-3a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="27.5" r="1.3" fill="var(--on-accent)"/></svg>',
    },
    defaut: {
      teinte: "var(--accent)",
      svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 16l-8 8 8 8M31 16l8 8-8 8M27 12l-6 24" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    },
  };
  const logoComp = (cle) => {
    if (cle && /[/.]/.test(cle)) return { teinte: "var(--accent)", html: `<img src="${esc(cle)}" alt="">` };
    const l = LOGOS[cle] || LOGOS.defaut;
    return { teinte: l.teinte, html: l.svg };
  };

  /* ── Fragments réutilisables ────────────────────────────────── */
  const puces = (items, cls = "") => items.map((t) => `<span class="puce ${cls}">${esc(t)}</span>`).join("");
  const reseaux = () =>
    S.reseaux.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="${esc(r.nom)}">${icone(r.icone)}<span>${esc(r.nom)}</span></a>`).join("");
  const projetsFinis = () => S.projets.filter((p) => !p.aVenir);
  const lienProjet = (p) => `projet.html?p=${encodeURIComponent(p.slug)}`;
  const couverture = (p) => {
    const m = (p.medias || []).find((x) => x.src && x.type === "img") || (p.medias || []).find((x) => x.poster);
    return m
      ? `<div class="couv"><img src="${esc(m.src && m.type === "img" ? m.src : m.poster)}" alt="" loading="lazy"></div>`
      : `<div class="couv couv-vide"><span>${p.aVenir ? "bientôt" : "capture d’écran"}</span></div>`;
  };
  const teteDePage = (sur, titre, texte, cls = "") =>
    `<section class="page-tete${cls ? " " + cls : ""}"><div class="w"><span class="surtitre">${esc(sur)}</span><h1>${esc(titre)}</h1>${texte ? `<p class="muted">${esc(texte)}</p>` : ""}</div></section>`;

  /* ── En-tête & pied de page ─────────────────────────────────── */
  function entete() {
    const liens = MENU.map(([id, nom, href]) => `<a href="${href}"${id === PAGE || (PAGE === "projet" && id === "projets") ? ' aria-current="page"' : ""}>${nom}</a>`).join("");
    $("#entete").innerHTML = `<div class="w">
      <a class="logo" href="index.html" aria-label="${esc(S.nom)} – accueil">
        <span class="logo-embleme">${I.monogramme}</span>
        <span class="logo-meta" aria-hidden="true"><span class="logo-tag">PORTFOLIO</span><span class="logo-sub">DEV · NET · SEC</span></span>
      </a>
      <nav class="nav" id="nav" aria-label="Navigation principale">${liens}</nav>
      <button class="icone-btn" id="theme" type="button" aria-label="Changer de thème"></button>
      <button class="icone-btn burger" id="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="nav">${I.menu}</button>
    </div>`;

    const logoEl = $(".logo"), logoTag = $(".logo-tag");
    logoEl.addEventListener("mouseenter", () => scramble(logoTag, 420));

    const btnTheme = $("#theme");
    const majTheme = () => {
      const sombre = document.documentElement.dataset.theme === "dark";
      btnTheme.innerHTML = sombre ? I.soleil : I.lune;
      btnTheme.setAttribute("aria-label", sombre ? "Passer au thème clair" : "Passer au thème sombre");
    };
    majTheme();
    btnTheme.addEventListener("click", () => {
      const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem("theme", t); } catch (e) { /* stockage indisponible */ }
      majTheme();
    });

    const burger = $("#burger"), nav = $("#nav");
    burger.addEventListener("click", () => {
      const ouvert = nav.classList.toggle("ouvert");
      burger.setAttribute("aria-expanded", ouvert);
      burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
      burger.innerHTML = ouvert ? I.fermer : I.menu;
    });
  }

  function pied() {
    $("#pied").innerHTML = `<div class="w">
      <span>© ${new Date().getFullYear()} ${esc(S.nom)} · ${esc(S.ville)}</span>
      <div class="reseaux">${reseaux()}<a href="mailto:${esc(S.email)}" aria-label="E-mail">${I.mail}<span>E-mail</span></a></div>
    </div>`;
  }

  /* ── Filtres génériques ─────────────────────────────────────── */
  // Les éléments filtrables portent data-cat="Cat1|Cat2".
  function filtres(conteneur, noms, cibleSel) {
    conteneur.innerHTML = noms.map((n, k) => `<button type="button" class="filtre" aria-pressed="${k === 0}">${esc(n)}</button>`).join("");
    $$(".filtre", conteneur).forEach((b, k) =>
      b.addEventListener("click", () => {
        $$(".filtre", conteneur).forEach((x) => x.setAttribute("aria-pressed", x === b));
        let vis = 0;
        $$(cibleSel).forEach((el) => {
          el.hidden = k !== 0 && !el.dataset.cat.split("|").includes(noms[k]);
          if (!el.hidden) {
            if (el.getBoundingClientRect().top < window.innerHeight - 60) {
              rejouer(el, vis * 80); // rejoue l'animation en cascade sur les cartes visibles
              vis++;
            } else {
              cacher(el); // les cartes sous l'écran réapparaîtront au défilement
            }
          }
        });
      })
    );
  }

  /* ════════════════════════════════════════════════════════════
     PAGES
     ════════════════════════════════════════════════════════════ */

  function accueil() {
    const [prenom, ...reste] = S.nom.split(" ");
    const une = projetsFinis()[0];
    const photo = S.photo
      ? `<img src="${esc(S.photo)}" alt="Photo de ${esc(S.nom)}">`
      : `<span class="init">${esc(S.initiales)}</span><span class="indice">assets/img/profil.jpg</span>`;
    const explorer = [
      ["Parcours", `${S.parcours.filter((x) => !x.aVenir).length}`, "étapes de formation et d’expérience", "parcours.html"],
      ["Compétences", `${S.competences.length}`, "compétences techniques et outils", "competences.html"],
      ["Projets", `${projetsFinis().length}`, "projets documentés avec galerie", "projets.html"],
      ["Contact", "→", "un message, une opportunité ?", "contact.html"],
    ].map(([t, n, d, h], k) => `<a class="carte carte-lien anim-drop" style="--d:${k * 120}ms" href="${h}"><span class="badge-num">${esc(n)}</span><h3>${t}</h3><p class="muted">${d}</p><span class="plus">Ouvrir ${I.droite}</span></a>`).join("");

    return `
    <section class="hero"><div class="w">
      <div class="hero-txt">
        <span class="puce"><span class="point${S.statut.disponible ? " on" : ""}"></span>${esc(S.statut.texte)}</span>
        <h1>${esc(prenom)} <span>${esc(reste.join(" "))}</span></h1>
        <p class="titre">${esc(S.titre)}</p>
        <span class="lieu">${I.lieu}${esc(S.ville)}</span>
        <p class="accroche muted">${esc(S.accroche)}</p>
        <div class="btns">
          <a class="btn btn-pri" href="projets.html">Voir mes projets ${I.droite}</a>
          <a class="btn btn-sec" href="contact.html">Me contacter</a>
          ${S.cv ? `<a class="btn btn-sec" href="${esc(S.cv)}" download>${I.telecharger} CV</a>` : ""}
        </div>
      </div>
      <div class="photo">${photo}</div>
    </div></section>

    ${une ? `<section class="section"><div class="w">
      <div class="section-tete apparait"><div><span class="surtitre">Sélection</span><h2>${esc(une.titre)}</h2></div><a href="projets.html">Tous les projets →</a></div>
      <a class="carte carte-lien une apparait" style="--d:100ms" href="${lienProjet(une)}">${couverture(une)}
        <div class="corps"><p class="muted">${esc(une.resume)}</p><div class="puces">${puces(une.stack)}</div><span class="plus">Voir l’étude de cas ${I.droite}</span></div>
      </a>
    </div></section>` : ""}

    <section class="section"><div class="w">
      <div class="section-tete apparait"><div><span class="surtitre">Navigation</span><h2>En un coup d’œil</h2></div></div>
      <div class="grille grille-drop">${explorer}</div>
    </div></section>

    ${S.modules.length ? `<section class="section"><div class="w">
      <div class="section-tete apparait"><div><span class="surtitre">Feuille de route</span><h2>Ce qui arrive</h2></div></div>
      <div class="grille grille-modules">${S.modules.map((m, k) => {
        const els = m.elements || [];
        const img = m.image || (els.find((x) => x.image) || {}).image || "";
        const apercu = img
          ? `<img src="${esc(img)}" alt="${esc(m.titre)}" loading="lazy">`
          : `<div class="etape-img-vide">${I.photo}<span>Aperçu photo</span><small class="mono">data.js → image</small></div>`;
        const nb = els.length;
        return `<article class="carte module-carte apparait" style="--d:${k * 100}ms" data-mod="${k}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Ouvrir ${esc(m.titre)}">
          <div class="module-apercu">${apercu}<span class="puce puce-accent module-statut">${esc(m.statut || "Bientôt")}</span></div>
          <div class="module-corps">
            <h3>${esc(m.titre)}</h3>
            <p class="muted">${esc(m.texte)}</p>
            <div class="module-pied">
              <span class="muted">${nb} contenu${nb > 1 ? "s" : ""}</span>
              <span class="plus">Voir le contenu ${I.droite}</span>
            </div>
          </div>
        </article>`;
      }).join("")}</div>
    </div></section>` : ""}`;
  }

  function modulesModal() {
    if (!S.modules.length) return;
    const fond = document.createElement("div");
    fond.className = "zoom-fond";
    fond.hidden = true;
    fond.innerHTML = `<div class="carte zoom-carte zoom-large" role="dialog" aria-modal="true" aria-labelledby="mod-titre">
      <button type="button" class="icone-btn zoom-fermer" aria-label="Fermer">${I.fermer}</button>
      <div class="zoom-corps" id="mod-corps"></div>
    </div>`;
    document.body.appendChild(fond);

    let declencheur = null;
    const fermer = () => {
      if (fond.hidden) return;
      fond.classList.remove("ouvert");
      document.body.style.overflow = "";
      setTimeout(() => { fond.hidden = true; }, reduit ? 0 : 260);
      if (declencheur) declencheur.focus();
    };
    const ouvrir = (idx, el) => {
      const m = S.modules[idx];
      if (!m) return;
      declencheur = el;
      const items = (m.elements || []).map((x) => {
        const media = x.image
          ? `<img src="${esc(x.image)}" alt="${esc(x.legende || x.titre)}" loading="lazy">`
          : `<div class="etape-img-vide">${I.photo}<span>Image à insérer</span><small class="mono">data.js → image</small></div>`;
        return `<article class="module-item">
          <div class="module-item-txt">
            ${x.date ? `<span class="puce mono">${esc(x.date)}</span>` : ""}
            <h3>${esc(x.titre)}</h3>
            <p class="muted">${esc(x.texte)}</p>
            ${x.lien ? `<a class="btn btn-sec" href="${esc(x.lien)}" target="_blank" rel="noopener">${I.lien} ${esc(x.lienTexte || "Ouvrir")}</a>` : ""}
          </div>
          <figure class="etape-media">
            <div class="etape-cadre">${media}</div>
            ${x.legende ? `<figcaption class="muted">${esc(x.legende)}</figcaption>` : ""}
          </figure>
        </article>`;
      }).join("");

      $("#mod-corps", fond).innerHTML = `
        <div class="mod-entete">
          <span class="puce puce-accent">${esc(m.statut || "Bientôt")}</span>
          <h2 id="mod-titre">${esc(m.titre)}</h2>
          <p class="muted">${esc(m.texte)}</p>
        </div>
        <div class="module-liste">${items || '<p class="muted">Aucun contenu pour le moment — ajoute des entrées dans data.js → modules.</p>'}</div>`;
      fond.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => fond.classList.add("ouvert"));
      $(".zoom-fermer", fond).focus();
    };

    $$(".module-carte").forEach((carte) => {
      const idx = Number(carte.dataset.mod);
      carte.addEventListener("click", () => ouvrir(idx, carte));
      carte.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(idx, carte); }
      });
    });
    $(".zoom-fermer", fond).addEventListener("click", fermer);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
  }

  function parcours() {
    const etapes = S.parcours.map((x, k) => {
      const points = x.points || [];
      const media = x.image
        ? `<img src="${esc(x.image)}" alt="${esc(x.legende || x.titre)}" loading="lazy">`
        : `<div class="etape-img-vide">${I.photo}<span>Image à insérer</span><small class="mono">data.js → image</small></div>`;
      return `
      <article class="etape${x.aVenir ? " vide" : ""}" data-cat="${esc(x.type)}">
        <div class="carte etape-carte${x.aVenir ? " vide" : ""} apparait">
          <div class="haut"><span class="puce mono">${esc(x.periode)}</span><span class="puce puce-accent">${esc(x.type)}</span>${x.aVenir ? '<span class="puce">À venir</span>' : ""}</div>
          <h3>${esc(x.titre)}</h3>
          ${x.lieu ? `<p class="lieu-e">${esc(x.lieu)}</p>` : ""}
          <p class="muted">${esc(x.detail)}</p>
          <button type="button" class="etape-toggle" aria-expanded="false" aria-controls="etape-suite-${k}">
            <span>En savoir plus</span>${I.chevB}
          </button>
          <div class="etape-suite" id="etape-suite-${k}" aria-hidden="true">
            <div class="etape-suite-in">
              <div class="etape-grid">
                <div class="etape-txt">
                  ${x.plus ? `<p class="muted">${esc(x.plus)}</p>` : ""}
                  ${points.length ? `<ul class="resultats muted">${points.map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul>` : ""}
                  ${x.lien ? `<a class="btn btn-sec" href="${esc(x.lien)}" target="_blank" rel="noopener">${I.lien} ${esc(x.lienTexte || "Ouvrir le lien")}</a>` : ""}
                </div>
                <figure class="etape-media">
                  <div class="etape-cadre">${media}</div>
                  ${x.legende ? `<figcaption class="muted">${esc(x.legende)}</figcaption>` : ""}
                </figure>
              </div>
            </div>
          </div>
        </div>
      </article>`;
    }).join("");
    return `${teteDePage("Formation & expériences", "Parcours", "Formation, expériences et certifications, du plus récent au plus ancien. Clique sur une étape pour en savoir plus.")}
    <section class="section" style="padding-top:0"><div class="w">
      <div class="filtres" id="filtres" role="group" aria-label="Filtrer le parcours"></div>
      <div class="deux">
        <div class="frise" id="frise"><div class="frise-progres" aria-hidden="true"></div><div class="frise-boule" aria-hidden="true"></div>${etapes}</div>
        <aside class="collant">
          <div class="carte"><h3>En bref</h3><dl class="liste-def">${S.enBref.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
          ${S.cv ? `<a class="btn btn-pri" href="${esc(S.cv)}" download>${I.telecharger} Télécharger mon CV</a>` : ""}
        </aside>
      </div>
    </div></section>`;
  }

  function parcoursAccordeon() {
    $$(".etape").forEach((etape) => {
      const carte = $(".etape-carte", etape);
      const btn = $(".etape-toggle", etape);
      const suite = $(".etape-suite", etape);
      const label = $("span", btn);
      const basculer = () => {
        const ouvert = etape.classList.toggle("ouvert");
        btn.setAttribute("aria-expanded", ouvert);
        suite.setAttribute("aria-hidden", !ouvert);
        label.textContent = ouvert ? "Réduire" : "En savoir plus";
      };
      carte.addEventListener("click", (e) => {
        if (e.target.closest("a, .etape-suite")) return;
        basculer();
      });
    });
  }

  function traceurParcours() {
    const frise = $("#frise");
    if (!frise) return;
    let cible = 0, courant = 0, raf = 0;

    const calculer = () => {
      const visibles = $$(".etape", frise).filter((e) => !e.hidden);
      if (!visibles.length) return 0;
      const premier = visibles[0].offsetTop + 35 - 8;
      const dernier = visibles[visibles.length - 1].offsetTop + 35 - 8;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll <= 2) return premier;
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const repere = window.innerHeight * (0.38 + ratio * 0.44);
      const brut = repere - (frise.getBoundingClientRect().top + 8);
      return Math.min(Math.max(brut, premier), Math.max(premier, dernier));
    };

    const appliquer = (y) => {
      frise.style.setProperty("--prog", `${y.toFixed(1)}px`);
      $$(".etape", frise).forEach((e) => {
        if (e.hidden) return;
        const pointY = e.offsetTop + 35 - 8;
        e.classList.toggle("passe", y >= pointY - 6);
      });
    };

    const animer = () => {
      raf = 0;
      cible = calculer();
      if (reduit || Math.abs(cible - courant) < 0.5) {
        courant = cible;
        appliquer(courant);
        return;
      }
      courant += (cible - courant) * 0.18;
      appliquer(courant);
      raf = requestAnimationFrame(animer);
    };

    const lancer = () => { if (!raf) raf = requestAnimationFrame(animer); };
    courant = cible = calculer();
    appliquer(courant);

    window.addEventListener("scroll", lancer, { passive: true });
    window.addEventListener("resize", lancer, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(lancer).observe(frise);
    $("#filtres").addEventListener("click", () => requestAnimationFrame(lancer));
  }

  function competences() {
    const cartes = S.competences.map((c, k) => {
      const logo = logoComp(c.icone);
      return `<article class="carte comp anim-scale" style="--d:${k * 75}ms;--teinte:${logo.teinte}" data-cat="${esc(c.categorie)}" data-idx="${k}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Voir les détails pour ${esc(c.nom)}">
        <div class="comp-logo">${logo.html}</div>
        <h3>${esc(c.nom)}</h3>
        <span class="puce">${esc(c.categorie)}</span>
        ${c.resume ? `<p class="comp-resume muted">${esc(c.resume)}</p>` : ""}
        <span class="comp-indice">${I.zoom} Détails</span>
      </article>`;
    }).join("");
    return `${teteDePage("Savoir-faire technique", "Compétences", "Survole ou clique sur une technologie pour zoomer et voir les détails et projets associés.")}
    <section class="section" style="padding-top:0"><div class="w">
      <div class="filtres" id="filtres" role="group" aria-label="Filtrer les compétences"></div>
      <div class="grille grille-s">${cartes}</div>
    </div></section>
    <section class="section"><div class="w deux">
      <div class="anim-scale"><span class="surtitre">Environnement de travail</span><h2 style="margin-bottom:20px">Outils du quotidien</h2><div class="puces">${puces(S.outils)}</div></div>
      <div class="carte vide anim-scale" style="--d:120ms"><h3>En cours d’apprentissage</h3><div class="puces" style="margin-top:12px">${puces(S.apprentissage, "puce-accent")}</div></div>
    </div></section>`;
  }

  function zoomCompetences() {
    const parSlug = Object.fromEntries(S.projets.map((p) => [p.slug, p]));
    const fond = document.createElement("div");
    fond.className = "zoom-fond";
    fond.hidden = true;
    fond.innerHTML = `<div class="carte zoom-carte" role="dialog" aria-modal="true" aria-labelledby="zoom-titre">
      <button type="button" class="icone-btn zoom-fermer" aria-label="Fermer les détails">${I.fermer}</button>
      <div class="zoom-corps" id="zoom-corps"></div>
    </div>`;
    document.body.appendChild(fond);

    let declencheur = null;
    const fermer = () => {
      if (fond.hidden) return;
      fond.classList.remove("ouvert");
      document.body.style.overflow = "";
      setTimeout(() => { fond.hidden = true; }, reduit ? 0 : 260);
      if (declencheur) declencheur.focus();
    };
    const ouvrir = (idx, el) => {
      const c = S.competences[idx];
      if (!c) return;
      declencheur = el;
      const logo = logoComp(c.icone);
      const liens = (c.projets || []).map((s) => parSlug[s]).filter((p) => p && !p.aVenir);
      const notions = c.notions || [];
      $(".zoom-carte", fond).style.setProperty("--teinte", logo.teinte);
      $("#zoom-corps", fond).innerHTML = `
        <div class="zoom-tete">
          <div class="comp-logo grand">${logo.html}</div>
          <div>
            <span class="puce puce-accent">${esc(c.categorie)}</span>
            <h2 id="zoom-titre">${esc(c.nom)}</h2>
          </div>
        </div>
        <p class="zoom-detail muted">${esc(c.detail || c.resume || "")}</p>
        ${notions.length ? `<div class="zoom-bloc"><h3>Notions clés</h3><div class="puces">${puces(notions)}</div></div>` : ""}
        <div class="zoom-bloc">
          <h3>Projets associés</h3>
          ${liens.length
            ? `<div class="btns">${liens.map((p) => `<a class="btn btn-sec" href="${lienProjet(p)}">${esc(p.titre)} ${I.droite}</a>`).join("")}</div>`
            : `<p class="muted">Projet à venir — bientôt illustré par une étude de cas.</p>`}
        </div>`;
      fond.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => fond.classList.add("ouvert"));
      $(".zoom-fermer", fond).focus();
    };

    $$(".comp").forEach((carte) => {
      const idx = Number(carte.dataset.idx);
      carte.addEventListener("click", (e) => { if (!e.target.closest("a")) ouvrir(idx, carte); });
      carte.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(idx, carte); }
      });
    });
    $(".zoom-fermer", fond).addEventListener("click", fermer);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
  }

  function projets() {
    const cats = ["Tous", ...new Set(S.projets.flatMap((p) => p.categories || []))];
    const cartes = S.projets.map((p, k) => {
      const n = (p.medias || []).length, v = (p.medias || []).filter((m) => m.type === "vid").length;
      const interieur = `${couverture(p)}${p.aVenir ? '<span class="puce etiq-avenir">À venir</span>' : ""}
        <div class="corps"><h3>${esc(p.titre)}</h3><p class="muted">${esc(p.resume)}</p><div class="puces">${puces(p.stack || [])}</div>
        <div class="pied-carte">${p.aVenir ? '<span class="muted">En préparation</span>' : `<span class="muted">${n} média${n > 1 ? "s" : ""} · ${v} vidéo${v > 1 ? "s" : ""}</span><span class="plus">Voir le projet ${I.droite}</span>`}</div></div>`;
      const cat = esc((p.categories || []).join("|"));
      const d = 140 + k * 110;
      return p.aVenir
        ? `<div class="carte projet vide anim-popup" data-cat="${cat}" style="--d:${d}ms;position:relative;display:flex;flex-direction:column">${interieur}</div>`
        : `<a class="carte carte-lien projet anim-popup" data-cat="${cat}" href="${lienProjet(p)}" style="--d:${d}ms;position:relative">${interieur}</a>`;
    }).join("");
    return `${teteDePage("Réalisations", "Projets", "Des études de cas avec captures et vidéos : le problème, la démarche, le résultat.", "anim-load")}
    <section class="section" style="padding-top:0"><div class="w">
      <div class="filtres anim-load" id="filtres" style="--d:80ms" role="group" aria-label="Filtrer les projets"></div>
      <div class="grille">${cartes}</div>
    </div></section>`;
  }

  function projet() {
    const slug = new URLSearchParams(location.search).get("p");
    const liste = projetsFinis();
    const idx = liste.findIndex((p) => p.slug === slug);
    if (idx < 0) {
      return `${teteDePage("Introuvable", "Projet introuvable", "Ce projet n’existe pas ou n’est pas encore publié.")}<section class="section" style="padding-top:0"><div class="w"><a class="btn btn-pri" href="projets.html">${I.gauche} Retour aux projets</a></div></section>`;
    }
    const p = liste[idx];
    document.title = `${p.titre} – ${S.nom}`;
    const prec = liste[(idx - 1 + liste.length) % liste.length], suiv = liste[(idx + 1) % liste.length];
    const medias = p.medias || [];
    const resultats = [].concat(p.resultats || []);
    const vignettes = medias.map((m, k) =>
      `<button type="button" class="vignette" aria-label="Média ${k + 1}${m.type === "vid" ? " (vidéo)" : ""}">${m.type === "img" && m.src ? `<img src="${esc(m.src)}" alt="" loading="lazy">` : m.poster ? `<img src="${esc(m.poster)}" alt="" loading="lazy">` : k + 1}${m.type === "vid" ? I.lecture : ""}</button>`
    ).join("");

    return `<section class="page-tete anim-load"><div class="w">
      <a class="retour" href="projets.html">${I.gauche} Tous les projets</a><br>
      <span class="surtitre">Étude de cas</span>
      <h1>${esc(p.titre)}</h1>
      <p class="muted" style="font-size:18px">${esc(p.resume)}</p>
      <div class="meta">${p.role ? `<span>Rôle : <b>${esc(p.role)}</b></span>` : ""}${p.periode ? `<span>Période : <b>${esc(p.periode)}</b></span>` : ""}${p.statut ? `<span>Statut : <b>${esc(p.statut)}</b></span>` : ""}</div>
      <div class="puces" style="margin-bottom:24px">${puces(p.stack || [])}</div>
      <div class="btns">${p.demo ? `<a class="btn btn-pri" href="${esc(p.demo)}" target="_blank" rel="noopener">${I.lien} Voir la démo</a>` : ""}${p.code ? `<a class="btn btn-sec" href="${esc(p.code)}" target="_blank" rel="noopener">${I.github} Code source</a>` : ""}</div>
      ${medias.length ? `<div class="galerie anim-popup" style="--d:140ms" id="galerie">
        <div class="scene" id="scene" aria-live="polite">
          <button class="fleche g" id="prec" type="button" aria-label="Média précédent">${I.chevG}</button>
          <div id="media" style="position:absolute;inset:0;display:grid;place-items:center"></div>
          <button class="fleche d" id="suiv" type="button" aria-label="Média suivant">${I.chevD}</button>
          <span class="puce compteur" id="compteur"></span>
        </div>
        <p class="legende" id="legende"></p>
        <div class="vignettes">${vignettes}</div>
        <p class="aide muted">Flèches ← → du clavier ou glissement sur mobile pour naviguer · ▶ = vidéo</p>
      </div>` : ""}
    </div></section>
    <section class="section"><div class="w deux">
      <div class="etude">
        ${p.probleme ? `<div><h2>Le problème</h2><p class="muted">${esc(p.probleme)}</p></div>` : ""}
        ${p.demarche ? `<div><h2>Ma démarche</h2><p class="muted">${esc(p.demarche)}</p></div>` : ""}
        ${p.appris ? `<div><h2>Ce que j’ai appris</h2><p class="muted">${esc(p.appris)}</p></div>` : ""}
      </div>
      <aside class="collant">
        ${resultats.length ? `<div class="carte"><h3>Résultats</h3><ul class="resultats muted">${resultats.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
        <div class="carte"><h3>Technologies</h3><div class="puces" style="margin:8px 0 12px">${puces(p.stack || [])}</div><a href="competences.html">Voir toutes mes compétences →</a></div>
      </aside>
    </div></section>
    ${liste.length > 1 ? `<section class="section"><div class="w nav-projets">
      <a href="${lienProjet(prec)}"><small>← Projet précédent</small>${esc(prec.titre)}</a>
      <a href="${lienProjet(suiv)}"><small>Projet suivant →</small>${esc(suiv.titre)}</a>
    </div></section>` : ""}`;
  }

  function contact() {
    return `${teteDePage("Restons en contact", "Contact", "Une question, une proposition de stage ou de projet ? Écris-moi, je réponds rapidement.")}
    <section class="section" style="padding-top:16px"><div class="w deux">
      <form class="carte form" id="form" novalidate>
        <label>Nom<input type="text" name="nom" autocomplete="name" required></label>
        <label>E-mail<input type="email" name="email" autocomplete="email" required></label>
        <label>Sujet<input type="text" name="sujet"></label>
        <label>Message<textarea name="message" required></textarea></label>
        <input class="piege" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="btns" style="align-items:center"><button class="btn btn-pri" type="submit">${I.envoyer} Envoyer</button><p class="etat" id="etat" role="status"></p></div>
      </form>
      <aside class="collant">
        <div class="carte contact-item"><span class="ic">${I.calendrier}</span><div><h3>Disponibilité</h3><p class="muted">${esc(S.disponibilite)}</p></div></div>
        <div class="carte contact-item"><span class="ic">${I.mail}</span><div><h3>E-mail</h3><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></div></div>
        <div class="carte"><h3>Réseaux</h3><div class="reseaux" style="margin-top:10px">${reseaux()}</div></div>
      </aside>
    </div></section>`;
  }

  function introuvable() {
    return `${teteDePage("Erreur 404", "Page introuvable", "La page demandée n’existe pas ou a été déplacée.")}<section class="section" style="padding-top:0"><div class="w"><a class="btn btn-pri" href="index.html">${I.gauche} Retour à l’accueil</a></div></section>`;
  }

  /* ════════════════════════════════════════════════════════════
     INTERACTIVITÉ
     ════════════════════════════════════════════════════════════ */

  function carrousel(medias) {
    const zone = $("#media");
    if (!zone) return;
    const vign = $$(".vignette");
    let i = 0;
    function afficher(n) {
      const ancienne = $("video", zone);
      if (ancienne) ancienne.pause();
      i = (n + medias.length) % medias.length;
      const m = medias[i];
      if (m.src) {
        zone.innerHTML = m.type === "vid"
          ? `<video class="media" src="${esc(m.src)}" ${m.poster ? `poster="${esc(m.poster)}"` : ""} controls preload="metadata" playsinline></video>`
          : `<img class="media" src="${esc(m.src)}" alt="${esc(m.legende)}">`;
      } else {
        zone.innerHTML = `<div class="couv couv-vide"><span>${m.type === "vid" ? "vidéo" : "image"} ${i + 1} · emplacement du média</span></div>`;
      }
      $("#compteur").textContent = `${i + 1} / ${medias.length}`;
      $("#legende").textContent = m.legende || "";
      vign.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    }
    $("#prec").addEventListener("click", () => afficher(i - 1));
    $("#suiv").addEventListener("click", () => afficher(i + 1));
    vign.forEach((b, k) => b.addEventListener("click", () => afficher(k)));
    document.addEventListener("keydown", (e) => {
      if (/INPUT|TEXTAREA|VIDEO/.test(document.activeElement.tagName)) return;
      if (e.key === "ArrowLeft") afficher(i - 1);
      if (e.key === "ArrowRight") afficher(i + 1);
    });
    let x0 = null;
    const scene = $("#scene");
    scene.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    scene.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) afficher(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    if (medias.length < 2) { $("#prec").hidden = true; $("#suiv").hidden = true; }
    afficher(0);
  }

  function formulaire() {
    const form = $("#form"), etat = $("#etat");
    let dernierEnvoi = 0;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      etat.className = "etat";
      if (!form.checkValidity()) {
        etat.textContent = "Merci de remplir ton nom, un e-mail valide et ton message.";
        etat.classList.add("err");
        form.querySelector(":invalid").focus();
        return;
      }
      const d = new FormData(form);
      if (d.get("_gotcha")) return; // robot
      if (Date.now() - dernierEnvoi < 10000) {
        etat.textContent = "Merci de patienter quelques secondes avant un nouvel envoi.";
        etat.classList.add("err");
        return;
      }

      const bouton = form.querySelector("button[type=submit]");

      // 1. Priorité : envoi direct dans la messagerie Supabase
      if (window.SB && window.SB.pret) {
        bouton.disabled = true;
        etat.textContent = "Envoi en cours…";
        try {
          await window.SB.envoyerMessage({
            nom: d.get("nom"),
            email: d.get("email"),
            sujet: d.get("sujet"),
            message: d.get("message"),
          });
          dernierEnvoi = Date.now();
          form.reset();
          etat.textContent = "Merci ! Ton message a bien été envoyé.";
          etat.classList.add("ok");
        } catch (err) {
          etat.textContent = `Échec de l’envoi. Écris-moi directement à ${S.email}.`;
          etat.classList.add("err");
        } finally {
          bouton.disabled = false;
        }
        return;
      }

      // 2. Repli : Formspree ou messagerie locale
      if (!S.formspree) {
        const corps = `${d.get("message")}\n\n— ${d.get("nom")} (${d.get("email")})`;
        location.href = `mailto:${S.email}?subject=${encodeURIComponent(d.get("sujet") || "Contact depuis ton portfolio")}&body=${encodeURIComponent(corps)}`;
        etat.textContent = "Ta messagerie va s’ouvrir pour envoyer le message.";
        etat.classList.add("ok");
        return;
      }
      bouton.disabled = true;
      etat.textContent = "Envoi en cours…";
      try {
        const r = await fetch(S.formspree, { method: "POST", body: d, headers: { Accept: "application/json" } });
        if (!r.ok) throw new Error();
        dernierEnvoi = Date.now();
        form.reset();
        etat.textContent = "Merci ! Ton message a bien été envoyé.";
        etat.classList.add("ok");
      } catch (err) {
        etat.textContent = `Échec de l’envoi. Écris-moi directement à ${S.email}.`;
        etat.classList.add("err");
      } finally {
        bouton.disabled = false;
      }
    });
  }

  const ANIM_SEL = ".apparait, .anim-drop, .anim-popup, .anim-scale";
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GLYPHES = "01ABCDEF#$%&_/<>[]{}+=*";
  const scrambleIds = new WeakMap();

  function scramble(el, duree = 560) {
    if (!el || reduit) return;
    const texte = el.dataset.scramble || el.textContent;
    el.dataset.scramble = texte;
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", texte);
    const prec = scrambleIds.get(el);
    if (prec) cancelAnimationFrame(prec);
    const debut = performance.now();
    let dernierTick = 0;
    const courant = Array.from(texte, (c) => (c === " " ? " " : GLYPHES[Math.floor(Math.random() * GLYPHES.length)]));
    const maj = (t0) => {
      const p = Math.min(1, (t0 - debut) / duree);
      const resolus = Math.floor(p * texte.length);
      if (t0 - dernierTick >= 34) {
        dernierTick = t0;
        for (let i = resolus; i < texte.length; i++) {
          if (texte[i] !== " ") courant[i] = GLYPHES[Math.floor(Math.random() * GLYPHES.length)];
        }
      }
      let out = "";
      for (let i = 0; i < texte.length; i++) {
        out += i < resolus || texte[i] === " " ? texte[i] : courant[i];
      }
      el.textContent = out;
      if (p < 1) {
        scrambleIds.set(el, requestAnimationFrame(maj));
      } else {
        el.textContent = texte;
        scrambleIds.delete(el);
      }
    };
    scrambleIds.set(el, requestAnimationFrame(maj));
  }

  function reveler(el) {
    [el, ...$$(ANIM_SEL, el)].filter((x) => x.matches(ANIM_SEL)).forEach((x) => x.classList.add("vu"));
    $$(".surtitre", el).forEach((s) => scramble(s, 480));
  }

  function cacher(el) {
    [el, ...$$(ANIM_SEL, el)].filter((x) => x.matches(ANIM_SEL)).forEach((x) => x.classList.remove("vu"));
  }

  function rejouer(el, delai = 0) {
    const cibles = [el, ...$$(ANIM_SEL, el)].filter((x) => x.matches(ANIM_SEL));
    cibles.forEach((x) => {
      x.style.setProperty("--d", `${delai}ms`);
      x.classList.remove("vu");
      void x.offsetWidth;
      x.classList.add("vu");
    });
  }

  function apparitions() {
    const els = $$(ANIM_SEL).filter((el) => !el.closest(".grille-drop"));
    const drops = $$(".grille-drop");
    if (reduit || !("IntersectionObserver" in window)) {
      els.forEach(reveler);
      drops.forEach(reveler);
      return;
    }
    // Effet déroulant : fade-in en descendant, fade-out en remontant au-dessus de l'élément
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((en) => {
        if (en.isIntersecting) {
          reveler(en.target);
        } else if (en.boundingClientRect.top > 0) {
          cacher(en.target);
        }
      });
    }, { rootMargin: "0px 0px -80px 0px", threshold: 0.05 });
    els.forEach((el) => obs.observe(el));
    drops.forEach((g) => obs.observe(g));
  }

  function chargementAccueil(apres) {
    if (reduit) { apres(); return; }
    document.body.classList.add("en-chargement");
    const c = document.createElement("div");
    c.className = "chargeur";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = `<div class="chargeur-boite"><span class="chargeur-embleme">${I.monogramme}</span><span class="chargeur-nom">${esc(S.nom)}</span><div class="chargeur-piste"><div class="chargeur-barre"></div></div></div>`;
    document.body.appendChild(c);
    scramble($(".chargeur-nom", c), 480);
    setTimeout(() => {
      c.classList.add("pret");
      document.body.classList.remove("en-chargement");
      document.body.classList.add("charge");
      scramble($(".hero h1 span"), 720);
      apres();
      setTimeout(() => c.remove(), 650);
    }, 580);
  }

  function scrollAccueil() {
    const barre = document.createElement("div");
    barre.className = "barre-scroll";
    barre.setAttribute("aria-hidden", "true");
    document.body.appendChild(barre);
    const hero = $(".hero");
    let enCours = false;
    const maj = () => {
      enCours = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      barre.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
      if (hero && !reduit) hero.style.setProperty("--sy", `${Math.min(window.scrollY * 0.22, 110)}px`);
    };
    window.addEventListener("scroll", () => { if (!enCours) { enCours = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();
  }

  function chargementPage() {
    if (reduit) return;
    const b = document.createElement("div");
    b.className = "barre-chargement";
    b.setAttribute("aria-hidden", "true");
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 750);
  }

  /* ── Démarrage (charge Supabase / aperçu local si présent) ─── */
  const PAGES = { accueil, parcours, competences, projets, projet, contact, introuvable };

  async function demarrer() {
    if (window.SB) {
      const distant = await window.SB.chargerContenu();
      if (distant && typeof distant === "object") Object.assign(S, distant);
    }
    if (PAGE === "projets" || PAGE === "projet") chargementPage();
    entete();
    pied();
    $("#contenu").innerHTML = (PAGES[PAGE] || introuvable)();

    if (PAGE === "accueil") {
      scrollAccueil();
      chargementAccueil(apparitions);
      modulesModal();
      const heroNom = $(".hero h1 span");
      if (heroNom) $(".hero h1").addEventListener("mouseenter", () => scramble(heroNom, 520));
    } else {
      apparitions();
      $$(".page-tete .surtitre").forEach((s) => scramble(s, 520));
    }
    if (PAGE === "parcours") { filtres($("#filtres"), ["Tout", ...new Set(S.parcours.map((x) => x.type))], ".etape"); parcoursAccordeon(); traceurParcours(); }
    if (PAGE === "competences") { filtres($("#filtres"), ["Tout", ...new Set(S.competences.map((c) => c.categorie))], ".comp"); zoomCompetences(); }
    if (PAGE === "projets") filtres($("#filtres"), ["Tous", ...new Set(S.projets.flatMap((p) => p.categories || []))], ".projet");
    if (PAGE === "projet") {
      const p = projetsFinis().find((x) => x.slug === new URLSearchParams(location.search).get("p"));
      if (p && (p.medias || []).length) carrousel(p.medias);
    }
    if (PAGE === "contact") formulaire();
  }

  demarrer();
})();
