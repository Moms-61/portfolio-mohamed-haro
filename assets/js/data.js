/* ═══════════════════════════════════════════════════════════════
   CONTENU DU SITE — c'est le SEUL fichier à modifier au quotidien.
   ───────────────────────────────────────────────────────────────
   • Remplace les textes entre [crochets] par tes vraies informations.
   • Images / vidéos : copie-les dans assets/img/ ou assets/videos/
     puis indique leur chemin, ex. "assets/img/projet1-accueil.jpg".
   • Laisse un chemin vide ("") pour afficher un emplacement vide.
   • Attention à la syntaxe : chaque élément d'une liste est suivi
     d'une virgule, et les textes sont entre guillemets "…".
   ═══════════════════════════════════════════════════════════════ */

window.SITE = {
  /* ── Identité ─────────────────────────────────────────────── */
  nom: "Mohamed HARO",
  initiales: "MH",
  titre: "Étudiant en informatique, réseaux et cybersécurité",
  ville: "Dakar, Sénégal",
  accroche:
    "[Ta phrase d’accroche : 1 à 2 lignes sur ce que tu construis et ce que tu cherches.]",
  statut: { texte: "Ouvert aux opportunités de stage", disponible: true }, // disponible: false = statut inactif
  photo: "",          // ex. "assets/img/profil.jpg" (format carré conseillé)
  cv: "",             // ex. "assets/cv-mohamed-haro.pdf" (vide = bouton masqué)

  /* ── Contact ──────────────────────────────────────────────── */
  email: "haromohamed727@gmail.com",
  formspree: "",      // ex. "https://formspree.io/f/abcdwxyz" (vide = envoi via ta messagerie)
  disponibilite: "[Stage, alternance, freelance… à partir de [mois année]]",
  reseaux: [
    { nom: "GitHub", url: "https://github.com/[ton-pseudo]", icone: "github" },
    { nom: "LinkedIn", url: "https://www.linkedin.com/in/[ton-profil]", icone: "linkedin" },
  ],

  /* ── Parcours (du plus récent au plus ancien) ─────────────────
     type : "Formation" | "Expérience" | "Certification"
     plus : texte long affiché au clic (« En savoir plus »)
     points : liste de matières, acquis ou missions (optionnel)
     image : ex. "assets/img/ism.jpg" (vide = emplacement réservé)
     legende : texte sous l'image · lien : URL optionnelle (certif, école…)
     aVenir: true = carte en pointillés (objectif à venir)       */
  parcours: [
    {
      periode: "[20XX – aujourd’hui]",
      titre: "[Filière / diplôme préparé]",
      lieu: "Institut Supérieur de Management · Dakar",
      detail: "[Résumé court : ce que tu y apprends en informatique, réseaux et sécurité.]",
      plus: "[Texte détaillé à compléter : matières clés, projets réalisés en cours, travaux pratiques réseaux/systèmes, vie associative ou responsabilités.]",
      points: ["[Administration systèmes & réseaux]", "[Développement web & Python]", "[Bases de la cybersécurité]"],
      image: "",          // ex. "assets/img/parcours-ism.jpg"
      legende: "[Légende photo : campus, projet ou attestation]",
      lien: "",
      type: "Formation",
    },
    {
      periode: "[20XX – 20XX]",
      titre: "Études secondaires",
      lieu: "Prytanée Militaire de Saint-Louis",
      detail: "[Baccalauréat série …, mention, distinction, engagement]",
      plus: "[Texte détaillé à compléter : rigueur, discipline, travail d’équipe, distinctions obtenues et ce que cette expérience t’a apporté.]",
      points: ["[Baccalauréat série …]", "[Rigueur & leadership]", "[Esprit d’équipe]"],
      image: "",          // ex. "assets/img/parcours-pms.jpg"
      legende: "[Légende photo : Prytanée Militaire de Saint-Louis]",
      lien: "",
      type: "Formation",
    },
    {
      periode: "[À venir]",
      titre: "Stage / alternance",
      lieu: "[Entreprise]",
      detail: "Mission, outils utilisés, résultats obtenus.",
      plus: "[À compléter lors de ton stage : contexte de l’équipe, missions réalisées, technologies utilisées et résultats mesurables.]",
      points: ["[Mission principale]", "[Outils / stack]", "[Résultat obtenu]"],
      image: "",          // ex. "assets/img/parcours-stage.jpg"
      legende: "[Légende photo : projet, équipe ou livrable]",
      lien: "",
      type: "Expérience",
      aVenir: true,
    },
    {
      periode: "[À venir]",
      titre: "[Certification visée, ex. CCNA, Security+]",
      lieu: "[Organisme]",
      detail: "Ajoute le lien de vérification une fois obtenue.",
      plus: "[À compléter une fois la certification obtenue : domaines couverts, préparation (labs, examens blancs) et compétences validées.]",
      points: ["[Domaine validé 1]", "[Domaine validé 2]"],
      image: "",          // ex. "assets/img/certif-badge.png"
      legende: "[Aperçu du badge ou du certificat]",
      lien: "",           // ex. lien Credly / organisme pour vérifier le badge
      lienTexte: "Vérifier la certification",
      type: "Certification",
      aVenir: true,
    },
  ],
  enBref: [
    ["Localisation", "Dakar, Sénégal"],
    ["Langues", "[Français, Anglais, …]"],
    ["Intérêt principal", "Cybersécurité"],
    ["Centres d’intérêt", "[CTF, veille techno, sport…]"],
  ],

  /* ── Compétences ──────────────────────────────────────────────
     icone : "htmlcss" | "react" | "python" | "phpsql" | "reseaux" | "linux" | "securite"
             (ou chemin vers une image, ex. "assets/img/logo.svg")
     categorie : "Développement" | "Réseaux" | "Sécurité"
     notions : points clés affichés dans la vue zoomée · projets : slugs liés */
  competences: [
    {
      nom: "HTML / CSS",
      icone: "htmlcss",
      categorie: "Développement",
      resume: "Intégration responsive, sémantique et animations modernes.",
      detail: "[Décris ce que tu réalises en HTML/CSS : maquettes responsives, mises en page Grid/Flexbox, accessibilité et animations soignées.]",
      notions: ["HTML5 sémantique", "Flexbox & Grid", "Responsive", "Animations CSS", "Tailwind"],
      projets: ["suivi-depenses"],
    },
    {
      nom: "JavaScript / React",
      icone: "react",
      categorie: "Développement",
      resume: "Interfaces dynamiques, composants et appels API.",
      detail: "[Décris ta pratique : composants React, gestion d’état, appels fetch/REST, graphiques interactifs et authentification JWT.]",
      notions: ["ES6+", "React", "DOM & événements", "API REST", "Node.js / Express"],
      projets: ["suivi-depenses"],
    },
    {
      nom: "Python",
      icone: "python",
      categorie: "Développement",
      resume: "Scripts d’automatisation, algorithmique et notebooks.",
      detail: "[Décris ton usage de Python : automatisation de tâches, traitement de données, petits scripts réseau ou sécurité.]",
      notions: ["Scripts & CLI", "Structures de données", "Jupyter Notebook", "Automatisation"],
      projets: [],
    },
    {
      nom: "PHP / SQL",
      icone: "phpsql",
      categorie: "Développement",
      resume: "Back-end web et modélisation de bases de données.",
      detail: "[Décris tes réalisations back-end : requêtes préparées PDO, modélisation relationnelle, CRUD sécurisé et gestion des sessions.]",
      notions: ["PHP", "Requêtes SQL", "PDO / requêtes préparées", "Modélisation BDD"],
      projets: [],
    },
    {
      nom: "Réseaux TCP/IP",
      icone: "reseaux",
      categorie: "Réseaux",
      resume: "Adressage, routage, VLAN et analyse de paquets.",
      detail: "[Décris tes connaissances réseau : découpage en sous-réseaux, configuration VLAN/routage sur Packet Tracer, analyse de trames Wireshark.]",
      notions: ["Modèle OSI / TCP-IP", "Sous-réseaux", "VLAN & Routage", "DNS / DHCP / HTTP"],
      projets: [],
    },
    {
      nom: "Linux",
      icone: "linux",
      categorie: "Réseaux",
      resume: "Ligne de commande, administration et permissions.",
      detail: "[Décris ta maîtrise de Linux : navigation shell, gestion des utilisateurs/droits, services systemd, SSH et bases du durcissement.]",
      notions: ["Bash / CLI", "Droits & utilisateurs", "SSH", "Services & logs"],
      projets: [],
    },
    {
      nom: "Sécurité web (OWASP)",
      icone: "securite",
      categorie: "Sécurité",
      resume: "Sensibilisation aux failles courantes et bonnes pratiques.",
      detail: "[Décris ton apprentissage en cybersécurité : compréhension du Top 10 OWASP (XSS, SQLi, CSRF, auth), labs pratiques et veille sécurité.]",
      notions: ["OWASP Top 10", "Authentification JWT", "Validation d’entrées", "Veille & labs"],
      projets: [],
    },
  ],
  outils: ["Git", "VS Code", "Figma", "Jupyter Notebook", "Adobe", "[Wireshark]", "[Packet Tracer]"],
  apprentissage: ["[Pentest web]", "[Analyse de trafic]", "[Durcissement Linux]"],

  /* ── Projets ──────────────────────────────────────────────────
     Chaque projet a sa fiche : projet.html?p=<slug>
     slug : identifiant sans espaces ni accents (ex. "mon-projet")
     categories : pour les filtres ("Web", "Réseau", "Sécurité")
     medias : { type: "img" | "vid", src: "chemin", legende: "texte", poster: "image (vidéos)" }
     aVenir: true = carte « À venir », sans fiche                */
  projets: [
    {
      slug: "suivi-depenses",
      titre: "Suivi de dépenses",
      resume: "[Résumé en 1 à 2 lignes : le problème et ta solution.]",
      role: "[Développeur full-stack]",
      periode: "[Mois 20XX]",
      statut: "Terminé",
      categories: ["Web"],
      stack: ["React", "Tailwind", "Node.js", "Express", "MongoDB", "Chart.js", "JWT"],
      medias: [
        { type: "img", src: "", legende: "[Tableau de bord]" },
        { type: "img", src: "", legende: "[Ajout d’une dépense]" },
        { type: "vid", src: "", legende: "[Démonstration vidéo]", poster: "" },
        { type: "img", src: "", legende: "[Graphiques Chart.js]" },
        { type: "img", src: "", legende: "[Version mobile]" },
      ],
      probleme: "[Contexte et besoin de départ : pourquoi ce projet ?]",
      demarche: "[Choix techniques, étapes, difficultés rencontrées et comment tu les as résolues.]",
      appris: "[Apprentissages et pistes d’amélioration.]",
      resultats: ["[Chiffre clé ou fonctionnalité marquante]", "[Retour utilisateur, note, distinction]"],
      demo: "",   // lien de démo en ligne (vide = bouton masqué)
      code: "",   // lien GitHub (vide = bouton masqué)
    },
    {
      slug: "projet-reseau",
      titre: "[Projet réseau]",
      resume: "[Ex. : maquette d’un réseau d’entreprise avec VLAN, routage et pare-feu.]",
      categories: ["Réseau"],
      stack: ["[Packet Tracer]", "[VLAN]"],
      medias: [],
      aVenir: true,
    },
    {
      slug: "projet-securite",
      titre: "[Projet sécurité]",
      resume: "[Ex. : write-up d’un CTF ou audit d’une application volontairement vulnérable.]",
      categories: ["Sécurité"],
      stack: ["[Kali Linux]", "[Burp Suite]"],
      medias: [],
      aVenir: true,
    },
  ],

  /* ── Write-ups, Blog & Certifications (section sur l'accueil) ──
     image : aperçu photo sur la carte (si vide, prend la 1re image de elements)
     statut : ex. "Bientôt", "En cours", "Actif"
     elements : ajoute autant d'entrées { titre, date, texte, image, legende, lien }
                que tu veux — chacune affiche texte + image au clic sur la carte. */
  modules: [
    {
      id: "write-ups",
      statut: "Bientôt",
      titre: "Write-ups sécurité",
      texte: "Comptes rendus de CTF, challenges et labs de cybersécurité.",
      image: "", // ex. "assets/img/writeup-cover.jpg"
      elements: [
        {
          titre: "[Nom du challenge / lab CTF]",
          date: "[À venir]",
          texte: "[Décris ici l’objectif du challenge, la faille identifiée, les commandes ou outils utilisés et comment tu as récupéré le flag.]",
          image: "", // ex. "assets/img/writeup-1.jpg"
          legende: "[Capture terminal, outil ou preuve de résolution]",
          lien: "",
          lienTexte: "Lire le write-up complet",
        },
      ],
    },
    {
      id: "blog",
      statut: "Bientôt",
      titre: "Blog",
      texte: "Veille technologique, tutoriels et notes d’apprentissage.",
      image: "", // ex. "assets/img/blog-cover.jpg"
      elements: [
        {
          titre: "[Titre de ton premier article ou note de veille]",
          date: "[À venir]",
          texte: "[Rédige ici ton résumé, tes retours d’expérience ou une explication technique sur un sujet réseau, dev ou sécurité.]",
          image: "", // ex. "assets/img/blog-1.jpg"
          legende: "[Schéma, capture ou illustration de l’article]",
          lien: "",
          lienTexte: "Lire l’article",
        },
      ],
    },
    {
      id: "certifications",
      statut: "Bientôt",
      titre: "Certifications",
      texte: "Attestations, badges officiels et preuves vérifiables en ligne.",
      image: "", // ex. "assets/img/certif-cover.jpg"
      elements: [
        {
          titre: "[Intitulé de la certification, ex. Cisco CCNA, Security+]",
          date: "[À venir]",
          texte: "[Organisme délivrant la certification, compétences validées et résumé de ta préparation (labs, examens blancs).]",
          image: "", // ex. "assets/img/certif-1.png"
          legende: "[Aperçu du badge ou du certificat officiel]",
          lien: "", // ex. lien Credly / organisme pour vérifier
          lienTexte: "Vérifier le badge",
        },
      ],
    },
  ],
};
