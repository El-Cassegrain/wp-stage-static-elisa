# WP_Stage_2026 — Correction du thème statique

![Page d’accueil du rapport de stage interactif](Screenshot.png)

Ce dépôt contient **la correction du thème statique WP_Stage_2026** : le rapport de stage interactif
d’Elisa Bouchouieff ([DEUST Webmaster et Métiers de l’Internet](https://www.sciences.unilim.fr/tic/deust-webmaster-et-metiers-de-linternet/), 2ᵉ année,
Faculté des Sciences & Techniques, Université de Limoges), intégré en HTML avec Bootstrap 5.3 personnalisé en Sass.

Cette intégration statique **prépare le portage vers un thème WordPress custom** (Bootstrap + ACF) :
chaque page HTML correspond déjà à un futur template PHP, et le header, le footer et la modale de contact
sont identiques sur toutes les pages pour être découpés tels quels en `header.php` / `footer.php`.

---

## Consignes

### Contexte

Le DEUST Webmaster et Métiers de l’Internet (Bac+2, formation à distance) comprend un stage obligatoire
de **8 semaines en fin de deuxième année**, présenté lors de l’oral de fin de formation.

### Objectif

Réaliser un rapport de stage interactif présentant :

- l’étudiante, l’entreprise d’accueil et le stage ;
- un **journal de bord** tenu semaine après semaine ;
- un **portfolio** des projets réalisés pendant le stage ;
- le bilan de ces huit semaines.

### Étape 1 — Intégration statique (ce dépôt)

1. Intégrer la maquette Figma en HTML/CSS avec **Bootstrap 5.3**, installé via **npm** (pas de CDN).
2. Personnaliser Bootstrap **en Sass** (variables de la charte dans `_variables.scss`) plutôt qu’en
   surchargeant le CSS compilé ; privilégier les classes utilitaires de Bootstrap.
3. Utiliser **Bootstrap Icons** pour les pictogrammes.
4. Garder un header, un footer et une modale de contact **strictement identiques** sur toutes les pages.
5. Indiquer en commentaire, en tête de chaque page, le template WordPress auquel elle correspondra.
6. Soigner l’accessibilité (structure des titres, `alt`, libellés, fil d’Ariane, liens « nouvel onglet »)
   et le responsive.
7. Limiter le JavaScript custom au strict nécessaire (`assets/js/main.js`).

### Étape 2 — Portage WordPress (suite du projet)

1. Créer un thème WordPress custom à partir de ces fichiers (voir le tableau de correspondance ci‑dessous).
2. Charger Bootstrap, Bootstrap Icons et `main.css` via `wp_enqueue_style` / `wp_enqueue_script`
   dans `functions.php`.
3. Déclarer les menus (`register_nav_menus`) et remplacer la navigation statique par `wp_nav_menu`.
4. Créer le custom post type **`projet`** pour le portfolio ; le journal utilise les articles natifs.
5. Rendre les contenus éditables avec **ACF** (champs de l’accueil, de la page À propos, des études de cas).
6. Remplacer l’envoi simulé de la modale de contact par un vrai traitement (`admin-post.php` ou extension
   de formulaire).

---

## Installation

Prérequis : **Node.js 18+** et npm.

```bash
npm install        # installe Bootstrap, Bootstrap Icons et Sass, puis copie les fichiers vendor
npm run css        # compile assets/scss/main.scss → assets/css/main.css
```

Ouvrir ensuite `index.html` avec un serveur local, par exemple l’extension **Live Server** de VS Code
ou `npx serve .`.

Favicon : `favicon.svg` (logo foncé) sur navigateur en thème clair, `favicon_light.svg` (logo clair) sur
navigateur en thème sombre. La bascule est faite par `assets/js/main.js` et suit un changement de thème en
cours de visite.

### Scripts npm

| Commande            | Rôle                                                                                   |
|---------------------|----------------------------------------------------------------------------------------|
| `npm run vendor`    | Copie le JS de Bootstrap et les polices Bootstrap Icons depuis `node_modules`           |
| `npm run css`       | Compile le Sass en CSS minifié (avec source map)                                        |
| `npm run css:watch` | Recompile le Sass à chaque modification                                                 |
| `npm run build`     | `vendor` + `css`                                                                        |

`npm run vendor` est lancé automatiquement après `npm install` (script `postinstall`).

### Dépendances

| Paquet            | Version | Usage                                        |
|-------------------|---------|----------------------------------------------|
| `bootstrap`       | ^5.3.9  | Framework CSS/JS (Sass source + bundle JS)   |
| `bootstrap-icons` | ^1.13.2 | Icônes (police compilée dans `main.css`)     |
| `sass` (dev)      | ^1.108  | Compilation du Sass                          |

Côté WordPress, il faudra en plus : **WordPress 6.x**, l’extension **Advanced Custom Fields (ACF)**
et un environnement local (Local, LocalWP, MAMP, Laragon…).

---

## Structure

```
.
├── index.html …            pages statiques (voir le tableau ci-dessous)
├── assets/
│   ├── scss/               sources Sass : main.scss + partiels (_variables, _header, _hero…)
│   ├── css/                main.css compilé (ne pas modifier à la main)
│   ├── js/main.js          seul JS custom (modale de contact, galeries, favicon clair/sombre)
│   ├── vendor/bootstrap/   bootstrap.bundle.min.js (copié par npm run vendor)
│   ├── fonts/              polices Bootstrap Icons (copiées par npm run vendor)
│   ├── img/                logo, illustrations
│   └── doc/                ressources : support de cours de Vincent Dubroeucq (PDF)
├── scripts/copy-vendor.mjs copie des fichiers vendor depuis node_modules
└── package.json
```

### Correspondance pages → templates WordPress

| Page statique            | Template WordPress                         |
|--------------------------|--------------------------------------------|
| `index.html`             | `front-page.php`                           |
| `a-propos.html`          | `page-a-propos.php`                        |
| `journal.html`           | `home.php` / `archive.php`                 |
| `journal-article.html`   | `single.php`                               |
| `portfolio.html`         | `archive-projet.php` (CPT `projet`)        |
| `portfolio-projet.html`  | `single-projet.php`                        |
| `credits.html`, `mentions-legales.html`, `plan-du-site.html` | `page.php` |
| `404.html`               | `404.php`                                  |
| header / footer / modale | `header.php`, `footer.php`, `template-parts/contact-modal.php` |

---

## Ressources

Ces ressources sont aussi accessibles depuis le site : page **Crédits**, section
« Ressources pour le thème WordPress » (lien « Ressources WordPress » dans le footer).

- **Grafikart — Créer un thème WordPress** (formation vidéo)
  - [La formation complète](https://grafikart.fr/formations/creer-theme-wordpress)
  - [TP : intégrer une maquette HTML dans WordPress](https://grafikart.fr/tutoriels/wordpress-tp-intro-1290)
  - [Gestion des blocs via ACF](https://grafikart.fr/tutoriels/wordpress-acf-blocks-1301)
- **Vincent Dubroeucq — Thème WordPress custom** (support de cours PDF) :
  [`assets/doc/WP_Theme_Custom_Vincent_Dubroeucq.pdf`](assets/doc/WP_Theme_Custom_Vincent_Dubroeucq.pdf)
- Documentation : [Bootstrap 5.3](https://getbootstrap.com/docs/5.3/),
  [Bootstrap Icons](https://icons.getbootstrap.com),
  [WordPress Developer — Themes](https://developer.wordpress.org/themes/),
  [ACF](https://www.advancedcustomfields.com/resources/)
