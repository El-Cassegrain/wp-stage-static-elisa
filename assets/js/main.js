/*
 * main.js — seul JS custom du site (le reste = assets/vendor/bootstrap/bootstrap.bundle.min.js).
 * Galeries de l'accueil : voir le dernier bloc (pages responsives + swipe).
 * Modale de contact :
 *  - autofocus sur le premier champ à l'ouverture (l'attribut HTML autofocus
 *    n'a aucun effet dans une modale Bootstrap, cf. doc officielle) ;
 *  - validation native Bootstrap (.was-validated) ;
 *  - envoi simulé en statique : sera remplacé par le traitement WordPress
 *    (admin-post.php ou extension de formulaire) lors du portage.
 */
/*
 * Favicon selon le thème du navigateur du visiteur : logo foncé sur thème
 * clair, logo clair (favicon_light.svg) sur thème sombre. Suit aussi un
 * changement de thème en cours de visite.
 */
(() => {
  'use strict';

  const icon = document.getElementById('favicon');
  if (!icon || !window.matchMedia) return;

  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  /** Pointe le <link id="favicon"> vers la version adaptée au thème courant. */
  const apply = () => {
    icon.href = dark.matches ? 'favicon_light.svg' : 'favicon.svg';
  };

  apply();
  dark.addEventListener('change', apply);
})();

(() => {
  'use strict';

  const modal = document.getElementById('contactModal');
  const form = document.getElementById('contactForm');
  if (!modal || !form) return;

  const success = document.getElementById('contactSuccess');
  const submit = modal.querySelector('[type="submit"][form="contactForm"]');

  /** Premier champ saisissable du formulaire. */
  const firstField = () =>
    form.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])');

  /** Remet la modale dans son état initial (formulaire vide, message masqué). */
  const reset = () => {
    form.reset();
    form.classList.remove('was-validated', 'd-none');
    success.classList.add('d-none');
    submit.classList.remove('d-none');
  };

  // Autofocus : l'événement shown.bs.modal est émis une fois la transition terminée.
  modal.addEventListener('shown.bs.modal', () => firstField()?.focus());
  modal.addEventListener('hidden.bs.modal', reset);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.classList.add('was-validated');

    if (!form.checkValidity()) {
      // Place le focus sur le premier champ en erreur pour l'utilisateur clavier.
      form.querySelector(':invalid')?.focus();
      return;
    }

    // Statique : pas d'envoi réel, on affiche la confirmation.
    form.classList.add('d-none');
    submit.classList.add('d-none');
    success.classList.remove('d-none');
    success.focus();
  });
})();

/*
 * Galeries « Derniers journaux » et « Derniers portfolios » (accueil) :
 * carrousels Bootstrap marqués [data-gallery-carousel].
 *  - Les cartes sont regroupées en pages selon la largeur d'écran :
 *    1 par page sur mobile, 2 sur tablette, 3 sur desktop. Les indicateurs
 *    du bas sont régénérés pour correspondre au nombre de pages.
 *  - Swipe gauche/droite (option `touch` de Bootstrap) sur mobile et tablette
 *    uniquement ; désactivé sur desktop.
 *  - Défilement infini (`wrap`) : après la dernière page on repart à la
 *    première, et inversement.
 * Sans JS, le balisage d'origine (3 cartes par page) reste utilisable.
 */
(() => {
  'use strict';

  const Carousel = window.bootstrap?.Carousel;
  const galleries = document.querySelectorAll('[data-gallery-carousel]');
  if (!Carousel || !galleries.length || !window.matchMedia) return;

  // Points de rupture Bootstrap : md = tablette, lg = desktop.
  const md = window.matchMedia('(min-width: 768px)');
  const lg = window.matchMedia('(min-width: 992px)');

  /** Nombre de cartes par page pour la largeur courante. */
  const perPage = () => (lg.matches ? 3 : md.matches ? 2 : 1);

  /**
   * Mémorise les cartes d'une galerie et renvoie la fonction qui la
   * (re)construit pour la largeur courante. Ne fait rien si le nombre de
   * cartes par page n'a pas changé depuis la dernière construction.
   */
  const setup = (el) => {
    const inner = el.querySelector('.carousel-inner');
    const indicators = el.querySelector('.carousel-indicators');
    const cards = [...inner.querySelectorAll('.carousel-item > .row > .col')];
    // Classes de la grille d'origine, sans les row-cols-* (recalculés ici).
    const rowClasses = [...inner.querySelector('.row').classList].filter((c) => !c.startsWith('row-cols-'));
    const label = el.id;
    let built = 0;

    return () => {
      const n = perPage();
      if (n === built) return;
      built = n;

      // Garde visible la première carte affichée avant le changement de largeur.
      const firstShown = cards.indexOf(inner.querySelector('.carousel-item.active .col'));
      const activePage = Math.floor(Math.max(firstShown, 0) / n);

      Carousel.getInstance(el)?.dispose();

      const pages = [];
      for (let i = 0; i < cards.length; i += n) pages.push(cards.slice(i, i + n));

      inner.replaceChildren(...pages.map((group, i) => {
        const item = document.createElement('div');
        item.className = 'carousel-item';
        item.classList.toggle('active', i === activePage);
        const row = document.createElement('div');
        row.classList.add(...rowClasses, `row-cols-${n}`);
        row.append(...group);
        item.append(row);
        return item;
      }));

      indicators?.replaceChildren(...pages.map((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.dataset.bsTarget = `#${label}`;
        dot.dataset.bsSlideTo = String(i);
        dot.setAttribute('aria-label', `Page ${i + 1}`);
        if (i === activePage) {
          dot.classList.add('active');
          dot.setAttribute('aria-current', 'true');
        }
        return dot;
      }));

      // touch : swipe sur mobile/tablette seulement. wrap : boucle infinie.
      new Carousel(el, { touch: n < 3, wrap: true, ride: false, interval: false });
    };
  };

  const builders = [...galleries].map(setup);
  const rebuild = () => builders.forEach((build) => build());

  rebuild();
  md.addEventListener('change', rebuild);
  lg.addEventListener('change', rebuild);
})();

/*
 * Illustration animée du hero (accueil) : met la boucle d'animation CSS en
 * pause quand l'illustration sort de l'écran, pour ne pas repeindre le SVG
 * inutilement (cf. .hero-art.is-paused dans assets/scss/_hero.scss).
 */
(() => {
  'use strict';

  const art = document.querySelector('.hero-art');
  if (!art || !('IntersectionObserver' in window)) return;

  new IntersectionObserver(([entry]) => {
    art.classList.toggle('is-paused', !entry.isIntersecting);
  }).observe(art);
})();
