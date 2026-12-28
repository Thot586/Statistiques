import { pictos, parametres, adresse } from './chemins.mjs';
import '../vendor/socle/mot.js';
import '../vendor/socle/barre.js';
// « Retour » et « i ». Importé avant le reste : son écoute passe avant celle des liens du site.
import { quandOnFerme } from '../vendor/socle/naviguer.js';
import { regleLEcran } from '../vendor/socle/ecran.js';
import {
  domaines,
  parDomaine,
  parId,
  termes,
  lexique,
  chercher,
  normalise,
  notion,
  titreSite,
  ficheURL,
  domaineURL,
} from './catalogue.mjs';
import { esc, installerAtelier } from './atelier.mjs';
import {
  accueil,
  fiche,
  rubrique,
  dictionnaire,
  bibliographie,
  definition,
  orientation,
  lien,
  nomDomaine,
  etiquettes,
  termeURL,
} from './vues.mjs';
import { typographier } from './typographie.mjs';

const $ = (s) => document.querySelector(s);
const contenu = $('#contenu'),
  dialogue = $('#definition'),
  barre = $('header');
const raccourcis =
  lien('index.html?glossaire', 'Glossaire') + lien('index.html?bibliographie', 'Bibliographie');
const geste = 'lx-touche lx-touche--sombre ';
// La tête d'un panneau : son titre, « i », puis « Fermer ».
const tete = (nom, titre, dit) => `<div class="fenetre-tete"><h2 id="titre-${nom}">${titre}</h2>
      <button type="button" class="lx-touche lx-touche--petite fenetre-info" aria-expanded="false" aria-controls="dit-${nom}"><span>Qu’est-ce que c’est ?</span></button>
      <button type="button" class="lx-touche lx-touche--petite fenetre-fermer">Fermer</button></div>
    <p class="fenetre-dit" id="dit-${nom}" hidden>${dit}</p>`;
barre.innerHTML = `<nav class="navigation" aria-label="Navigation principale">
  ${lien('index.html', '<span>Accueil</span>', geste + 'barre-accueil')}
  ${lien('index.html', '<span>Retour</span>', geste + 'barre-retour')}
  <p class="marque"><svg aria-hidden="true" viewBox="0 0 32 32"><use href="${pictos}#graphique"/></svg><span>${titreSite}</span></p>
  <div class="outil-menu">
    <button type="button" id="menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="rubriques">Menu <span aria-hidden="true">⌄</span></button>
    <div hidden id="rubriques" class="flottant lx-carte" role="dialog" aria-labelledby="titre-menu">
      ${tete('menu', 'Menu', 'Choisissez un domaine, le glossaire ou la bibliographie.')}
      <div>${domaines.map((d) => lien(domaineURL(d.id), d.nom)).join('')}${lien('index.html?guide', 'Trouver une méthode')}${raccourcis}</div>
    </div>
  </div>
  <div class="recherche" role="search">
    <label for="recherche" class="hors-ecran">Rechercher dans tous les domaines</label>
    <svg aria-hidden="true" viewBox="0 0 32 32"><use href="${pictos}#loupe"/></svg>
    <input id="recherche" type="search" class="lx-champ" placeholder="Rechercher…" autocomplete="off" aria-controls="reponses">
    <div class="flottant lx-carte" hidden id="reponses" role="dialog" aria-labelledby="titre-recherche">
      ${tete('recherche', 'Recherche', 'Saisissez un nom de fiche, un domaine ou un mot du glossaire.')}
      <div id="trouves"></div>
    </div>
    <span class="hors-ecran" id="annonce" role="status"></span>
  </div>
  <div class="outils">${raccourcis}</div>
</nav>`;
$('footer').innerHTML =
  `<p><strong>Dr FENOHASINA Toto Jean Félicien</strong><span>Maths, statistiques et IA</span></p>
  <ul><li>${lien('index.html', 'Accueil')}</li><li>${lien('index.html?glossaire', 'Glossaire')}</li><li>${lien('index.html?bibliographie', 'Bibliographie')}</li>
  <li><a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" rel="noopener noreferrer">CC BY-NC-SA 4.0</a></li></ul>`;

const menu = $('#menu'),
  rubriques = $('#rubriques'),
  saisie = $('#recherche'),
  reponses = $('#reponses'),
  trouves = $('#trouves'),
  fleche = $('.barre-retour');
// Un panneau ouvert se ferme aussi par le geste « retour » du téléphone. Fermé, il oublie son explication.
const veilles = new Map();
function montrer(panneau, ouvert) {
  if (panneau.hidden !== ouvert) return;
  panneau.hidden = !ouvert;
  if (ouvert) veilles.set(panneau, quandOnFerme(quitter));
  else {
    veilles.get(panneau)?.();
    panneau.querySelector('.fenetre-info').setAttribute('aria-expanded', 'false');
    panneau.querySelector('.fenetre-dit').hidden = true;
  }
}
function afficherMenu(etat) {
  montrer(rubriques, etat);
  menu.setAttribute('aria-expanded', String(etat));
  if (etat) montrer(reponses, false);
}
function fermer() {
  afficherMenu(false);
  montrer(reponses, false);
}
// Fermer à la demande : le curseur revient à ce qui a ouvert. Le champ rouvre les réponses au focus : on ferme après.
function quitter() {
  if (!reponses.hidden) saisie.focus();
  else if (!rubriques.hidden) menu.focus();
  fermer();
}
menu.onclick = () => afficherMenu(rubriques.hidden);
for (const touche of barre.querySelectorAll('.fenetre-fermer')) touche.onclick = quitter;
function requete() {
  afficherMenu(false);
  const q = notion(saisie.value);
  montrer(reponses, !!q);
  const annonce = $('#annonce');
  if (!q) {
    annonce.textContent = '';
    return;
  }
  const outils = chercher(saisie.value);
  const defs = lexique
    .filter((t) => t.cle.includes(q))
    .sort((a, b) => a.cle.length - b.cle.length)
    .slice(0, 4);
  const domains = domaines.filter((d) => normalise(d.nom).includes(q));
  const resultats = outils.map((f) =>
    lien(ficheURL(f.id), '<strong>' + esc(f.titre) + '</strong><small>' + nomDomaine(f.domaine) + '</small>'),
  );
  const notions = defs.map((t) =>
    lien(termeURL(t), '<strong>' + esc(t.nom) + '</strong><small>Glossaire · ' + etiquettes(t) + '</small>'),
  );
  const entetes = domains.map((d) =>
    lien(domaineURL(d.id), '<strong>' + d.nom + '</strong><small>Domaine</small>'),
  );
  const tous = [...entetes, ...resultats.slice(0, 2), ...notions, ...resultats.slice(2)];
  annonce.textContent = tous.length === 1 ? '1 résultat' : tous.length + ' résultats';
  trouves.innerHTML = tous.length
    ? tous.join('')
    : '<p>Aucun résultat. Essayez un mot plus court.</p>' +
      lien('index.html?guide', 'Choisir selon ma situation');
  typographier(reponses);
  reponses.scrollTop = 0;
}
saisie.oninput = requete;
saisie.onfocus = requete;
saisie.onclick = requete;
barre.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    quitter();
    return;
  }
  if (e.target === saisie && e.key === 'Enter' && !reponses.hidden) {
    e.preventDefault();
    reponses.querySelector('a')?.click();
    return;
  }
  if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  const liste = !reponses.hidden ? reponses : !rubriques.hidden ? rubriques : null;
  if (!liste || (e.target !== saisie && e.target !== menu && !liste.contains(e.target))) return;
  const liens = [...liste.querySelectorAll('a')];
  const i = liens.indexOf(e.target);
  if (i < 0 && e.target !== saisie && e.target !== menu) return;
  e.preventDefault();
  if (e.key === 'ArrowDown') liens[(i + 1) % liens.length]?.focus();
  else if (i <= 0) (liste === reponses ? saisie : menu).focus();
  else liens[i - 1].focus();
});
function dehors(e) {
  if (!e.target.closest('.recherche')) montrer(reponses, false);
  if (!e.target.closest('.outil-menu')) afficherMenu(false);
}
document.addEventListener('focusin', dehors);
document.addEventListener('click', dehors);

function filtre() {
  const input = $('#filtre');
  if (!input) return;
  input.oninput = () => {
    const q = notion(input.value),
      exact = termes.get(q);
    const associes = new Set(
      chercher(q)
        .filter((f) => normalise([f.titre, ...f.mots].join(' ')).includes(q))
        .map((f) => f.id),
    );
    let n = 0;
    for (const el of contenu.querySelectorAll('[data-cle]')) {
      const t = termes.get(el.dataset.cle);
      el.hidden = exact
        ? t !== exact
        : !(
            t.cle.includes(q) ||
            [...t.ids].some((id) => associes.has(id)) ||
            normalise(etiquettes(t)).includes(q)
          );
      if (!el.hidden) n++;
    }
    $('#total').textContent = n
      ? n + ' ' + (n > 1 ? 'termes' : 'terme')
      : 'Aucun terme. Essayez la recherche de la barre du haut.';
  };
  input.oninput();
}

function route() {
  const p = new URLSearchParams(parametres(location));
  const id = location.pathname.endsWith('/taille_effet.html') ? 'taille-effet' : p.get('fiche');
  const f = parId.get(id),
    d = parDomaine.get(p.get('domaine')),
    t = termes.get(p.get('mot'));
  // Chaque vue donne sa page parente, pour « Retour ». Un guide d'un seul domaine a ce domaine pour accueil.
  const seul = domaines.length === 1;
  const vers = 'index.html';
  if (f) return [fiche(f), f, seul ? vers : domaineURL(f.domaine)];
  if (d) return [rubrique(d), null, seul ? null : vers];
  if (p.has('guide')) return [orientation(), null, vers];
  if (p.has('glossaire')) return [dictionnaire(), null, vers];
  if (p.has('bibliographie')) return [bibliographie(), null, vers];
  if (t)
    return [
      '<article class="lecture"><h1>' +
        esc(t.nom) +
        '</h1>' +
        definition(t) +
        lien('index.html?glossaire', 'Tout le glossaire') +
        '</article>',
      null,
      'index.html?glossaire',
    ];
  if (id || p.has('domaine') || p.has('mot')) return ['<h1>Cette fiche est introuvable</h1>', null, vers];
  return [accueil(), null, null];
}

// Les saisies restent en mémoire, sans stockage permanent ni paramètre dans le lien.
history.scrollRestoration = 'manual';
const visites = new Map(),
  valeurs = new Map();
let courant = history.state?.page || 0,
  prochain = courant;
history.replaceState({ page: courant }, '');
const controles = () => [...contenu.querySelectorAll('input,textarea,select')];
const volets = () => [...contenu.querySelectorAll('details')];
const cibles = () => [...contenu.querySelectorAll('a,button,input,textarea,select,summary')];
let clePage = '';
function memoriser(origine = document.activeElement) {
  const saisies = controles().map((el) => el.value);
  valeurs.set(clePage, saisies);
  visites.set(courant, {
    y: scrollY,
    focus: cibles().indexOf(origine),
    ouverts: volets().map((v) => v.open),
    saisies,
  });
}
function afficher(retour = false, premiere = false) {
  fermer();
  saisie.value = '';
  const etat = retour ? visites.get(courant) : null;
  clePage = location.pathname + parametres(location);
  const [html, f, parente] = route();
  contenu.innerHTML = html;
  const valeursPage = etat?.saisies ?? valeurs.get(clePage);
  if (valeursPage)
    controles().forEach((el, i) => {
      if (valeursPage[i] != null) el.value = valeursPage[i];
    });
  if (etat)
    volets().forEach((v, i) => {
      v.open = !!etat.ouverts[i];
    });
  if (f) installerAtelier(f);
  filtre();
  typographier(contenu);
  const titre = $('h1');
  titre.tabIndex = -1;
  document.title = titre.textContent + ' | ' + titreSite;
  for (const a of document.querySelectorAll('header a,footer a')) {
    const url = new URL(a.href);
    if (url.pathname === location.pathname && parametres(url) === parametres(location))
      a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  fleche.hidden = !parente;
  if (parente) fleche.href = adresse(parente);
  else $('.barre-accueil').setAttribute('aria-current', 'page');
  regleLEcran();
  if (!premiere) (cibles()[etat?.focus] || titre).focus({ preventScroll: true });
  if (etat) scrollTo(0, etat.y);
  else {
    // Dans le fichier autonome le fragment sert aussi d'adresse de fiche.
    const id = location.hash.slice(1);
    const ancre = document.getElementById(id);
    if (ancre && contenu.contains(ancre)) {
      if (ancre.classList.contains('methode')) ancre.open = true;
      ancre.scrollIntoView();
    }
    else scrollTo(0, 0);
  }
}

let origineMot;
function ouvrir(t, origine) {
  contenu.querySelector('video')?.pause();
  origineMot = origine;
  dialogue.innerHTML = `<div class="fenetre-tete"><h2 id="titre-definition">${esc(t.nom)}</h2><button type="button" class="lx-touche lx-touche--petite fenetre-fermer">Fermer</button></div>${definition(t)}`;
  dialogue.querySelector('.fenetre-fermer').onclick = () => dialogue.close();
  typographier(dialogue);
  origine?.focus({ preventScroll: true });
  dialogue.showModal();
  dialogue.scrollTop = 0;
}
dialogue.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    dialogue.close();
  }
});
dialogue.addEventListener('close', () => {
  if (history.state?.terme) history.back();
  if (origineMot?.isConnected && document.activeElement === document.body)
    origineMot.focus({ preventScroll: true });
});
dialogue.addEventListener('click', (e) => {
  const r = dialogue.getBoundingClientRect();
  if (
    e.target === dialogue &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    dialogue.close();
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-page],a[data-terme],a[data-ancre-page],a.suite,a.aller');
  if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  if (a.hasAttribute('data-ancre-page') || a.hash === '#suite' || a.hash === '#contenu') {
    const cible = document.getElementById(a.hash.slice(1));
    if (cible?.classList.contains('methode')) cible.open = true;
    cible?.focus({ preventScroll: true });
    cible?.scrollIntoView();
    return;
  }
  if (a.dataset.terme) {
    history.pushState({ page: courant, terme: a.dataset.terme }, '');
    ouvrir(termes.get(a.dataset.terme), a);
    return;
  }
  const depuisMot = dialogue.open;
  memoriser(depuisMot ? origineMot : a);
  if (depuisMot) dialogue.close();
  courant = ++prochain;
  history[depuisMot ? 'replaceState' : 'pushState']({ page: courant }, '', a.href);
  afficher();
});
window.addEventListener('popstate', (e) => {
  if (dialogue.open) dialogue.close();
  if (e.state?.terme && termes.has(e.state.terme)) {
    ouvrir(termes.get(e.state.terme), origineMot);
    return;
  }
  if (e.state?.page === courant) return;
  if (e.state?.page == null) {
    history.replaceState({ page: courant }, '');
    return;
  }
  memoriser();
  courant = e.state.page;
  afficher(true);
});
window.addEventListener('beforeprint', () => {
  for (const volet of contenu.querySelectorAll('.methode, .rappel-fiche details')) {
    if (volet.open) continue;
    volet.open = true;
    volet.dataset.impression = '';
  }
});
window.addEventListener('afterprint', () => {
  for (const volet of contenu.querySelectorAll('[data-impression]')) {
    volet.open = false;
    delete volet.dataset.impression;
  }
});
afficher(false, true);
// Le socle mesure la barre avant que la recherche soit insérée. Refaire le calcul
// avec la hauteur effective du menu, y compris au premier chargement mobile.
new ResizeObserver(regleLEcran).observe(barre);
document.fonts.ready.then(regleLEcran);
