# Portfolio – Mohamed HARO

Site statique (HTML, CSS, JavaScript), sans framework ni étape de compilation.
Il fonctionne sur n'importe quel hébergeur gratuit : GitHub Pages, Netlify, Cloudflare Pages, etc.

## Structure

```
site/
├── index.html            Accueil
├── parcours.html         Parcours (tient lieu de CV)
├── competences.html      Compétences + outils
├── projets.html          Liste des projets (filtres)
├── projet.html           Fiche projet : projet.html?p=<slug>
├── contact.html          Formulaire de contact
├── admin.html            Interface d'administration en ligne (Supabase)
├── 404.html              Page d'erreur
├── supabase/
│   └── schema.sql        Script SQL sécurisé (table + RLS + bucket médias)
└── assets/
    ├── js/config.js      ← Clés Supabase (URL + anonKey)
    ├── js/supabase.js    Client Auth + base de données + upload médias
    ├── js/admin.js       Interface visuelle d'administration
    ├── js/data.js        Données par défaut (et secours hors-ligne)
    ├── js/main.js        Rendu des pages, animations, carrousel, thème
    ├── css/style.css     Design (thème clair + thème sombre)
    ├── css/admin.css     Style du panneau d'administration
    ├── img/              Photos, captures d'écran, favicon
    └── videos/           Vidéos de démonstration (.mp4)
```

## Activer l'administration en ligne (Supabase — gratuit, 5 min)

Tant que `assets/js/config.js` est vide, `admin.html` fonctionne en **mode aperçu local** (les modifications sont enregistrées dans ton navigateur et exportables en `data.js`).

Pour pouvoir modifier ton portfolio et uploader tes photos/vidéos **depuis n'importe où (PC ou téléphone)** :

1. **Crée un projet gratuit** sur https://supabase.com.
2. **Crée ton unique compte admin :**
   - Dans Supabase → **Authentication → Users → Add user → Create new user** (entre ton e-mail + un mot de passe fort, coche *Auto Confirm User*).
   - Ensuite va dans **Authentication → Providers → Email** et **désactive** *Allow new users to sign up* (pour que personne d'autre ne puisse s'inscrire).
3. **Crée la table et les règles de sécurité (RLS) :**
   - Ouvre `supabase/schema.sql`, remplace toutes les occurrences de `TON_EMAIL_ADMIN@exemple.com` par ton e-mail admin.
   - Colle tout le script dans Supabase → **SQL Editor → New query → Run**.
   - Seul ton compte admin vérifié par JWT pourra modifier le site ou uploader des fichiers ; les visiteurs n'ont accès qu'en lecture.
4. **Relie ton site :**
   - Dans Supabase → **Project Settings → API**, copie **Project URL** et **anon / public key**.
   - Colle-les dans `assets/js/config.js` (`url` et `anonKey`).
5. **Initialise tes données :**
   - Ouvre `admin.html` (en local ou en ligne), connecte-toi avec ton e-mail et mot de passe, puis clique sur **Enregistrer & publier** pour envoyer le contenu initial dans Supabase.

> **Sécurité :** la clé `anon` est conçue pour être côté client. Ne mets **jamais** la clé `service_role` dans le site. La protection repose sur les règles RLS de `schema.sql` et la désactivation des inscriptions publiques.

## Modifier le contenu

Ouvre `assets/js/data.js` et remplace tout ce qui est entre `[crochets]`.

- **Photo de profil** : copie `profil.jpg` dans `assets/img/`, puis `photo: "assets/img/profil.jpg"`.
- **CV** : copie le PDF dans `assets/`, puis `cv: "assets/cv.pdf"`. Un bouton de téléchargement apparaît.
- **Ajouter un projet** : copie le bloc `suivi-depenses` dans `projets`, change le `slug` (sans espaces ni accents)
  et retire `aVenir: true` quand le projet est prêt. Sa fiche est créée automatiquement.
- **Médias d'un projet** : `{ type: "img", src: "assets/img/xxx.jpg", legende: "…" }`
  ou `{ type: "vid", src: "assets/videos/demo.mp4", poster: "assets/img/demo.jpg", legende: "…" }`.
  La première image sert de couverture sur la carte du projet.
- **Couleur principale** : `--accent` dans `assets/css/style.css` (thème clair et thème sombre).

> Conseils médias : images en `.jpg`/`.webp` de moins de 300 Ko (1600 px de large suffit),
> vidéos `.mp4` (H.264) courtes, de moins de 10 Mo. Au-delà, héberge la vidéo sur YouTube.

## Formulaire de contact (Formspree)

1. Crée un compte gratuit sur https://formspree.io et un nouveau formulaire.
2. Copie son URL (`https://formspree.io/f/xxxxxxx`) dans `formspree:` de `data.js`.

Sans URL, le bouton « Envoyer » ouvre la messagerie du visiteur avec le message prérempli.

## Tester en local

Depuis le dossier `site/` :

```powershell
python -m http.server 8000
```

Puis ouvre http://localhost:8000. Un double-clic sur `index.html` marche aussi pour un aperçu rapide.

## Publier

### Option A : GitHub Pages (gratuit, adresse `ton-pseudo.github.io`)

1. Crée un dépôt public nommé `ton-pseudo.github.io` sur GitHub.
2. Envoie le **contenu** du dossier `site/` à la racine du dépôt :
   ```powershell
   cd site
   git init
   git add .
   git commit -m "Premier déploiement du portfolio"
   git branch -M main
   git remote add origin https://github.com/ton-pseudo/ton-pseudo.github.io.git
   git push -u origin main
   ```
3. Dépôt → Settings → Pages → Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. Le site est en ligne après une minute sur `https://ton-pseudo.github.io`.

Pour chaque mise à jour : `git add .`, `git commit -m "…"`, `git push`.

### Option B : Netlify (le plus rapide)

Va sur https://app.netlify.com/drop et glisse-dépose le dossier `site/`. Le site est en ligne immédiatement.

### Nom de domaine (optionnel)

Achète un domaine (ex. `mohamedharo.dev`) et relie-le depuis les réglages Pages (GitHub) ou Domain settings (Netlify).
