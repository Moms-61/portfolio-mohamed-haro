/* ═══════════════════════════════════════════════════════════════
   Administration du portfolio (/admin.html)
   Gère la connexion Supabase, l'édition visuelle de toutes les
   sections, l'upload des médias, la sauvegarde et l'export data.js.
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
  };

  let D = clone(window.SITE || {});
  let onglet = "profil";
  let modifie = false;
  let toastTimer = 0;
  let messages = [];
  let messagesCharges = false;
  let chargementMessages = false;

  /* ── Helpers UI ─────────────────────────────────────────────── */
  function toast(msg, err = false) {
    const t = $("#admin-toast");
    t.textContent = msg;
    t.className = `admin-toast${err ? " err" : ""}`;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3800);
  }

  function majStatut() {
    const b = $("#admin-statut");
    if (modifie) {
      b.textContent = "Modifications non enregistrées";
      b.classList.add("dirty");
    } else if (SB && SB.pret) {
      const s = SB.lireSession();
      b.textContent = s && s.user ? `Connecté · ${s.user.email}` : "Supabase configuré";
      b.classList.remove("dirty");
    } else {
      b.textContent = "Mode aperçu local";
      b.classList.remove("dirty");
    }
  }

  function marquerModifie() {
    if (!modifie) {
      modifie = true;
      majStatut();
    }
  }

  /* ── Accès par chemin dans D (ex: "parcours.0.titre") ──────── */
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
      const options = (opts.options || []).map(([v, txt]) =>
        `<option value="${esc(v)}"${String(val || "") === String(v) ? " selected" : ""}>${esc(txt)}</option>`
      ).join("");
      return `<label class="admin-field">${esc(label)}<select data-path="${esc(path)}">${options}</select></label>`;
    }
    if (type === "checkbox") {
      return `<label class="admin-check"><input type="checkbox" data-path="${esc(path)}"${val ? " checked" : ""}><span>${esc(label)}</span></label>`;
    }
    const v = opts.csv ? listToText(val, ", ") : (val == null ? "" : val);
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

  function barreItem(titre, arrPath, idx, len) {
    return `<div class="admin-item-bar">
      <strong>${esc(titre)}</strong>
      <div class="admin-mini-btns">
        <button type="button" class="admin-mini" data-act="up" data-arr="${esc(arrPath)}" data-idx="${idx}"${idx === 0 ? " disabled" : ""}>↑</button>
        <button type="button" class="admin-mini" data-act="down" data-arr="${esc(arrPath)}" data-idx="${idx}"${idx === len - 1 ? " disabled" : ""}>↓</button>
        <button type="button" class="admin-mini danger" data-act="del" data-arr="${esc(arrPath)}" data-idx="${idx}">Supprimer</button>
      </div>
    </div>`;
  }

  /* ════════════════════════════════════════════════════════════
     RENDU DES ONGLETS
     ════════════════════════════════════════════════════════════ */

  function vueProfil() {
    const reseaux = (D.reseaux || []).map((r, i) => `
      <div class="admin-subitem">
        ${barreItem(r.nom || `Réseau #${i + 1}`, "reseaux", i, D.reseaux.length)}
        <div class="admin-grid-2">
          ${champ("Nom affiché", `reseaux.${i}.nom`, { ph: "GitHub" })}
          ${champ("Icône", `reseaux.${i}.icone`, { type: "select", options: [["github", "GitHub"], ["linkedin", "LinkedIn"], ["lien", "Lien générique"]] })}
        </div>
        ${champ("URL complète", `reseaux.${i}.url`, { type: "url", ph: "https://github.com/..." })}
      </div>`).join("");

    const enBref = (D.enBref || []).map((pair, i) => `
      <div class="admin-subitem">
        ${barreItem(pair[0] || `Ligne #${i + 1}`, "enBref", i, D.enBref.length)}
        <div class="admin-grid-2">
          ${champ("Libellé", `enBref.${i}.0`, { ph: "Localisation" })}
          ${champ("Valeur", `enBref.${i}.1`, { ph: "Dakar, Sénégal" })}
        </div>
      </div>`).join("");

    return `
      <div class="carte admin-section">
        <div class="admin-head"><h2>Identité &amp; Accueil</h2></div>
        <div class="admin-grid-2">
          ${champ("Nom complet", "nom")}
          ${champ("Initiales", "initiales")}
          ${champ("Titre / Spécialité", "titre")}
          ${champ("Ville / Pays", "ville")}
        </div>
        ${champ("Phrase d’accroche", "accroche", { type: "textarea" })}
        <div class="admin-grid-2" style="align-items:center">
          ${champ("Badge de statut", "statut.texte", { ph: "Disponible pour un stage" })}
          ${champ("Pastille verte (disponible)", "statut.disponible", { type: "checkbox" })}
        </div>
        ${champMedia("Photo de profil (format carré conseillé)", "photo", "profil", "image/*")}
        ${champMedia("CV téléchargeable (PDF, vide = bouton masqué)", "cv", "cv", "application/pdf", false)}
      </div>

      <div class="carte admin-section">
        <div class="admin-head"><h2>Contact &amp; Réseaux</h2></div>
        <div class="admin-grid-2">
          ${champ("Adresse e-mail", "email", { type: "email" })}
          ${champ("URL Formspree (alerte e-mail Gmail, optionnel)", "formspree", { type: "url", ph: "https://formspree.io/f/..." })}
        </div>
        ${champ("Texte de disponibilité (page Contact)", "disponibilite")}
        <div class="admin-sublist">
          <div class="admin-head"><strong>Réseaux sociaux</strong><button type="button" class="admin-mini" data-add="reseaux">+ Ajouter un réseau</button></div>
          ${reseaux || '<p class="muted">Aucun réseau.</p>'}
        </div>
        <div class="admin-sublist">
          <div class="admin-head"><strong>Encadré « En bref » (page Parcours)</strong><button type="button" class="admin-mini" data-add="enBref">+ Ajouter une ligne</button></div>
          ${enBref || '<p class="muted">Aucune ligne.</p>'}
        </div>
      </div>`;
  }

  function vueParcours() {
    const items = (D.parcours || []).map((x, i) => `
      <div class="admin-item">
        ${barreItem(`${x.titre || "Nouvelle étape"} · ${x.periode || ""}`, "parcours", i, D.parcours.length)}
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
      </div>`).join("");

    return `<div class="carte admin-section">
      <div class="admin-head">
        <h2>Parcours (frise chronologique)</h2>
        <button type="button" class="btn btn-pri btn-sm" data-add="parcours">+ Ajouter une étape</button>
      </div>
      ${items || '<p class="muted">Aucune étape pour le moment.</p>'}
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
    const items = (D.competences || []).map((c, i) => `
      <div class="admin-item">
        ${barreItem(c.nom || `Compétence #${i + 1}`, "competences", i, D.competences.length)}
        <div class="admin-grid-2">
          ${champ("Nom de la technologie", `competences.${i}.nom`)}
          ${champ("Catégorie", `competences.${i}.categorie`, { type: "select", options: [["Développement", "Développement"], ["Réseaux", "Réseaux"], ["Sécurité", "Sécurité"]] })}
          ${champ("Logo intégré (ou laisse un chemin ci-dessous)", `competences.${i}.icone`, { type: "select", options: icones.some(([v]) => v === c.icone) ? icones : [[c.icone || "defaut", `Perso : ${c.icone}`], ...icones] })}
          ${champ("Projets liés (slugs séparés par des virgules)", `competences.${i}.projets`, { csv: true, ph: "suivi-depenses" })}
        </div>
        ${champMedia("Ou uploader / indiquer un logo personnalisé", `competences.${i}.icone`, "logos", "image/*")}
        ${champ("Résumé court (sur la carte)", `competences.${i}.resume`)}
        ${champ("Description détaillée (dans la vue zoomée)", `competences.${i}.detail`, { type: "textarea" })}
        ${champ("Notions clés (séparées par des virgules)", `competences.${i}.notions`, { csv: true })}
      </div>`).join("");

    return `
      <div class="carte admin-section">
        <div class="admin-head">
          <h2>Compétences</h2>
          <button type="button" class="btn btn-pri btn-sm" data-add="competences">+ Ajouter une compétence</button>
        </div>
        ${items || '<p class="muted">Aucune compétence.</p>'}
      </div>
      <div class="carte admin-section">
        <h2>Outils &amp; apprentissage en cours</h2>
        ${champ("Outils du quotidien (séparés par des virgules)", "outils", { csv: true })}
        ${champ("En cours d’apprentissage (séparés par des virgules)", "apprentissage", { csv: true })}
      </div>`;
  }

  function vueProjets() {
    const items = (D.projets || []).map((p, i) => {
      const medias = (p.medias || []).map((m, j) => `
        <div class="admin-subitem">
          ${barreItem(`Média #${j + 1} (${m.type === "vid" ? "Vidéo" : "Image"})`, `projets.${i}.medias`, j, p.medias.length)}
          <div class="admin-grid-2">
            ${champ("Type", `projets.${i}.medias.${j}.type`, { type: "select", options: [["img", "Image"], ["vid", "Vidéo (.mp4 / .webm)"]] })}
            ${champ("Légende", `projets.${i}.medias.${j}.legende`)}
          </div>
          ${champMedia("Fichier image ou vidéo", `projets.${i}.medias.${j}.src`, "projets", m.type === "vid" ? "video/mp4,video/webm" : "image/*", m.type !== "vid")}
          ${m.type === "vid" ? champMedia("Image de couverture (poster vidéo, optionnel)", `projets.${i}.medias.${j}.poster`, "projets", "image/*") : ""}
        </div>`).join("");

      return `<div class="admin-item">
        ${barreItem(p.titre || `Projet #${i + 1}`, "projets", i, D.projets.length)}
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
          <div class="admin-head"><strong>Galerie photos &amp; vidéos</strong><button type="button" class="admin-mini" data-add-sub="projets.${i}.medias" data-kind="media">+ Ajouter un média</button></div>
          ${medias || '<p class="muted">Aucun média dans la galerie.</p>'}
        </div>
      </div>`;
    }).join("");

    return `<div class="carte admin-section">
      <div class="admin-head">
        <h2>Projets &amp; galeries</h2>
        <button type="button" class="btn btn-pri btn-sm" data-add="projets">+ Ajouter un projet</button>
      </div>
      ${items || '<p class="muted">Aucun projet.</p>'}
    </div>`;
  }

  function vueModules() {
    const items = (D.modules || []).map((m, i) => {
      const entries = (m.elements || []).map((x, j) => `
        <div class="admin-subitem">
          ${barreItem(x.titre || `Contenu #${j + 1}`, `modules.${i}.elements`, j, m.elements.length)}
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
        </div>`).join("");

      return `<div class="admin-item">
        ${barreItem(m.titre || `Module #${i + 1}`, "modules", i, D.modules.length)}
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
      </div>`;
    }).join("");

    return `<div class="carte admin-section">
      <div class="admin-head">
        <h2>Write-ups sécurité, Blog &amp; Certifications</h2>
        <button type="button" class="btn btn-pri btn-sm" data-add="modules">+ Ajouter un module</button>
      </div>
      ${items || '<p class="muted">Aucun module.</p>'}
    </div>`;
  }

  function vueOutils() {
    const etat = SB && SB.pret
      ? `<p><strong>Connecté à Supabase :</strong> <code>${esc(SB.config.url)}</code> · table <code>${esc(SB.config.table)}</code> · bucket <code>${esc(SB.config.bucket)}</code>.</p>`
      : `<p class="muted">Supabase n’est pas encore renseigné dans <code>assets/js/config.js</code>. Une fois ton URL et ta clé <code>anonKey</code> ajoutées, cet espace demandera ton e-mail et ton mot de passe Supabase pour publier en ligne depuis n’importe quel appareil.</p>`;

    return `
      <div class="carte admin-section">
        <h2>Connexion Supabase</h2>
        ${etat}
        <div class="btns">
          <button type="button" class="btn btn-pri btn-sm" id="btn-sync-now">Enregistrer &amp; publier maintenant</button>
          ${!SB.pret ? '<button type="button" class="btn btn-sec btn-sm" id="btn-reset-local">Réinitialiser depuis data.js</button>' : ""}
        </div>
      </div>

      <div class="carte admin-section">
        <h2>Sauvegarde &amp; Export hors-ligne</h2>
        <p class="muted">Tu peux à tout moment télécharger une copie complète de tes données (au format <code>data.js</code> ou JSON) ou réimporter une sauvegarde.</p>
        <div class="btns">
          <button type="button" class="btn btn-sec btn-sm" id="btn-dl-datajs">Télécharger data.js</button>
          <button type="button" class="btn btn-sec btn-sm" id="btn-dl-json">Exporter JSON</button>
          <label class="admin-upload-btn">
            <span>Importer JSON</span>
            <input type="file" accept="application/json" id="input-import-json">
          </label>
        </div>
      </div>`;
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
      if (onglet === "messages") dessiner();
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
      return `<div class="carte admin-section"><h2>Messages reçus</h2><p class="muted">Connecte Supabase dans <code>assets/js/config.js</code> pour recevoir et lire les messages de tes visiteurs ici.</p></div>`;
    }
    const nonLus = messages.filter((m) => !m.lu).length;
    const liste = messages.map((m) => {
      const reSujet = encodeURIComponent(`Re: ${m.sujet || "Votre message sur mon portfolio"}`);
      return `<article class="msg-carte${m.lu ? "" : " non-lu"}">
        <div class="msg-tete">
          <div class="msg-expediteur">
            <strong>${esc(m.nom)}</strong>
            <a href="mailto:${esc(m.email)}">${esc(m.email)}</a>
            ${m.lu ? '<span class="puce">Lu</span>' : '<span class="puce puce-accent">Non lu</span>'}
          </div>
          <span class="msg-date">${esc(formaterDate(m.created_at))}</span>
        </div>
        ${m.sujet ? `<div class="msg-sujet">${esc(m.sujet)}</div>` : ""}
        <p class="msg-corps muted">${esc(m.message)}</p>
        <div class="msg-actions">
          <a class="admin-mini" style="display:inline-flex;align-items:center;text-decoration:none" href="mailto:${esc(m.email)}?subject=${reSujet}">Répondre par e-mail</a>
          <button type="button" class="admin-mini" data-msg-act="toggle" data-msg-id="${esc(m.id)}" data-lu="${m.lu ? "1" : "0"}">${m.lu ? "Marquer non lu" : "Marquer comme lu"}</button>
          <button type="button" class="admin-mini danger" data-msg-act="del" data-msg-id="${esc(m.id)}">Supprimer</button>
        </div>
      </article>`;
    }).join("");

    return `<div class="carte admin-section">
      <div class="admin-head">
        <div>
          <h2>Messages reçus</h2>
          <p class="muted" style="font-size:14px">${messages.length} message${messages.length > 1 ? "s" : ""} · ${nonLus} non lu${nonLus > 1 ? "s" : ""}</p>
        </div>
        <button type="button" class="btn btn-sec btn-sm" id="btn-refresh-msg"${chargementMessages ? " disabled" : ""}>${chargementMessages ? "Actualisation…" : "Actualiser"}</button>
      </div>
      ${chargementMessages && !messagesCharges ? '<p class="muted">Chargement des messages…</p>' : (liste || '<p class="muted">Aucun message reçu pour le moment. Les messages envoyés depuis la page Contact apparaîtront ici.</p>')}
    </div>`;
  }

  function dessiner() {
    const vues = { profil: vueProfil, parcours: vueParcours, competences: vueCompetences, projets: vueProjets, modules: vueModules, messages: vueMessages, outils: vueOutils };
    $("#admin-panel").innerHTML = (vues[onglet] || vueProfil)();
    $$(".admin-tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === onglet));
  }

  /* ── Actions & événements du panneau ────────────────────────── */
  function telecharger(nom, contenu, mime) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([contenu], { type: mime }));
    a.download = nom;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  async function publier() {
    const btn = $("#btn-publier");
    btn.disabled = true;
    const prev = btn.textContent;
    btn.textContent = "Enregistrement…";
    try {
      const res = await SB.enregistrerContenu(D);
      modifie = false;
      majStatut();
      toast(res.mode === "supabase"
        ? "Publié sur Supabase ! Le site en ligne est à jour."
        : "Enregistré dans l’aperçu local ! Ouvre le site pour voir tes changements.");
    } catch (err) {
      toast(err.message || "Erreur lors de l’enregistrement.", true);
    } finally {
      btn.disabled = false;
      btn.textContent = prev;
    }
  }

  function lierEvenements() {
    $("#admin-tabs").addEventListener("click", (e) => {
      const b = e.target.closest(".admin-tab");
      if (!b) return;
      onglet = b.dataset.tab;
      dessiner();
      if (onglet === "messages" && !messagesCharges) chargerMessages();
    });

    $("#btn-publier").addEventListener("click", publier);

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && !$("#vue-app").hidden) {
        e.preventDefault();
        publier();
      }
    });

    const panel = $("#admin-panel");

    // Synchronisation des champs texte / select / checkbox
    panel.addEventListener("input", (e) => {
      const el = e.target;
      const path = el.dataset.path;
      if (!path) return;
      let val;
      if (el.type === "checkbox") val = el.checked;
      else if (el.dataset.mode === "lines") val = textToList(el.value, true);
      else if (el.dataset.mode === "csv") val = textToList(el.value, false);
      else val = el.value;
      ecrireChemin(D, path, val);
      marquerModifie();
    });

    panel.addEventListener("change", async (e) => {
      const el = e.target;
      // Redessine quand on change un sélecteur de type (ex: img <-> vid ou icône)
      if (el.tagName === "SELECT" && el.dataset.path) {
        ecrireChemin(D, el.dataset.path, el.value);
        marquerModifie();
        dessiner();
        return;
      }
      if (el.type === "checkbox" && el.dataset.path) {
        ecrireChemin(D, el.dataset.path, el.checked);
        marquerModifie();
        return;
      }
      // Import JSON
      if (el.id === "input-import-json" && el.files && el.files[0]) {
        try {
          const txt = await el.files[0].text();
          const obj = JSON.parse(txt);
          if (!obj || typeof obj !== "object") throw new Error("Fichier JSON invalide.");
          D = Object.assign(clone(window.SITE || {}), obj);
          marquerModifie();
          dessiner();
          toast("Sauvegarde JSON importée ! Clique sur « Enregistrer & publier » pour valider.");
        } catch (err) {
          toast(err.message || "Impossible d’importer ce fichier JSON.", true);
        }
        return;
      }
      // Upload d'un fichier média
      const upPath = el.dataset.uploadPath;
      if (upPath && el.files && el.files[0]) {
        const fichier = el.files[0];
        toast(`Upload de ${fichier.name}…`);
        try {
          const res = await SB.uploaderFichier(fichier, el.dataset.uploadDir || "uploads");
          ecrireChemin(D, upPath, res.url);
          marquerModifie();
          dessiner();
          toast(res.mode === "supabase" ? "Fichier uploadé sur Supabase Storage !" : "Aperçu chargé en mode local.");
        } catch (err) {
          toast(err.message || "Échec de l’upload.", true);
        }
      }
    });

    // Boutons d'ajout, réorganisation, suppression, messagerie et export
    panel.addEventListener("click", async (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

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
          toast(err.message || "Action impossible sur ce message.", true);
          btn.disabled = false;
        }
        return;
      }

      if (btn.id === "btn-sync-now") { publier(); return; }
      if (btn.id === "btn-reset-local") {
        SB.effacerLocal();
        D = clone(window.SITE || {});
        modifie = false;
        majStatut();
        dessiner();
        toast("Brouillon local effacé : retour aux données de data.js.");
        return;
      }
      if (btn.id === "btn-dl-datajs") {
        telecharger("data.js", `window.SITE = ${JSON.stringify(D, null, 2)};\n`, "application/javascript;charset=utf-8");
        toast("Fichier data.js téléchargé !");
        return;
      }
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
        if (act === "del") arr.splice(idx, 1);
        if (act === "up" && idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        if (act === "down" && idx < arr.length - 1) [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
        marquerModifie();
        dessiner();
        return;
      }

      if (btn.dataset.add) {
        const k = btn.dataset.add;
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
        marquerModifie();
        dessiner();
        return;
      }

      if (btn.dataset.addSub) {
        const arr = lireChemin(D, btn.dataset.addSub);
        if (!Array.isArray(arr)) ecrireChemin(D, btn.dataset.addSub, []);
        const cible = lireChemin(D, btn.dataset.addSub);
        if (btn.dataset.kind === "media") cible.push({ type: "img", src: "", legende: "", poster: "" });
        if (btn.dataset.kind === "entry") cible.push({ titre: "Nouveau contenu", date: "2026", texte: "", image: "", legende: "", lien: "", lienTexte: "Lire la suite" });
        marquerModifie();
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

  /* ── Démarrage & flux d'authentification ────────────────────── */
  async function ouvrirApp() {
    const distant = await SB.chargerContenu();
    D = Object.assign(clone(window.SITE || {}), distant || {});
    $("#vue-login").hidden = true;
    $("#vue-app").hidden = false;
    $("#btn-publier").hidden = false;
    $("#btn-deconnexion").hidden = !SB.pret;
    $("#banniere-local").hidden = SB.pret;
    majStatut();
    dessiner();
    if (SB.pret) chargerMessages(true);
  }

  function ouvrirLogin() {
    $("#vue-app").hidden = true;
    $("#btn-publier").hidden = true;
    $("#btn-deconnexion").hidden = true;
    $("#vue-login").hidden = false;
    majStatut();
  }

  async function init() {
    initTheme();
    lierEvenements();

    $("#form-login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      const etat = $("#login-etat");
      etat.className = "etat";
      etat.textContent = "Connexion en cours…";
      try {
        await SB.connexion(f.email.value.trim(), f.password.value);
        f.reset();
        etat.textContent = "";
        await ouvrirApp();
        toast("Connecté à ton espace admin !");
      } catch (err) {
        etat.textContent = err.message || "Identifiants invalides.";
        etat.classList.add("err");
      }
    });

    $("#btn-deconnexion").addEventListener("click", async () => {
      await SB.deconnexion();
      modifie = false;
      ouvrirLogin();
      toast("Déconnecté.");
    });

    if (SB.pret) {
      const session = await SB.rafraichirSession();
      if (session) await ouvrirApp();
      else ouvrirLogin();
    } else {
      await ouvrirApp();
    }
  }

  init();
})();
