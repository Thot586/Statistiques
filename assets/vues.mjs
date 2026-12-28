import { adresse, ressource } from './chemins.mjs';
import {
  domaines,
  parDomaine,
  fiches,
  parId,
  sources,
  lexique,
  termes,
  normalise,
  domaineURL,
  ficheURL,
  titreSite,
} from './catalogue.mjs';
import { atelier, esc } from './atelier.mjs';

export const lien = (url, texte, classe = '') =>
  `<a data-page class="${classe}" href="${esc(adresse(url))}">${texte}</a>`;
export const nomDomaine = (id) => parDomaine.get(id)?.nom ?? '';

const image = (id, classe = '') =>
  `<img class="${classe}" src="${ressource('illustrations/petites/' + id + '-detoure.webp')}" width="160" height="160" alt="">`;
const parNom = (a, b) => a.titre.localeCompare(b.titre, 'fr');
const suivants = {
  'performance-diagnostique': 'prob-bayes ml-mesures vraisemblance-modeles',
  'qualite-classes-latentes': 'choix-classes prob-conditionnelle math-entropie',
  'prob-bayes': 'performance-diagnostique',
  'prob-poisson': 'modele-poisson',
  'prob-bernoulli': 'logistique',
  'ml-permutation': 'multicolinearite',
  'ml-shap': 'multicolinearite dl-gradients-integres',
  welch: 'prob-student anova',
  'ml-biais-variance': 'prob-esperance dl-generalisation',
  'ml-knn': 'math-normes',
  'math-chaine': 'dl-optimisation',
  'dl-attention': 'math-matrices',
  'dl-convolution': 'dl-gradcam',
  'ml-mesures': 'performance-diagnostique',
  'prob-normale': 'taille-effet',
};
const outils = {
  statistiques: [
    ['taille-effet', 'Comparer deux moyennes', 'd de Cohen et g de Hedges', 'balance'],
    ['performance-diagnostique', 'Interpréter un test', 'Sensibilité, VPP, VPN et RV', 'microscope'],
    ['kappa-cohen', 'Comparer deux avis', 'Kappa et discordances', 'tableau-de-choix'],
    ['alpha-cronbach', 'Évaluer une échelle', 'Alpha de Cronbach et oméga', 'feuille-a-cocher'],
    ['qualite-classes-latentes', 'Étudier des classes', 'AvePP, OCC et entropie', 'jetons'],
    ['correlation', 'Relier deux mesures', 'Corrélation et régression', 'pistes'],
  ],
  probabilites: [
    ['prob-bayes', 'Réviser une probabilité', 'Théorème de Bayes', 'loupe'],
    ['prob-bernoulli', 'Deux issues possibles', 'Loi de Bernoulli', 'feuille-a-cocher'],
    ['prob-binomiale', 'Compter les succès', 'Loi binomiale', 'jetons'],
    ['prob-poisson', 'Compter les arrivées', 'Loi de Poisson', 'bocal'],
    ['prob-normale', 'Situer une mesure', 'Loi normale', 'balance'],
    ['prob-exponentielle', 'Estimer une attente', 'Loi exponentielle', 'pistes'],
  ],
  mathematiques: [
    ['math-vecteurs', 'Comparer des directions', 'Vecteurs et produit scalaire', 'pistes'],
    ['math-matrices', 'Transformer des points', 'Matrices', 'cubes'],
    ['math-log-exp', 'Changer d’échelle', 'Logarithme et exponentielle', 'balance'],
    ['math-derivee', 'Mesurer une variation', 'Dérivée et pente', 'planche'],
    ['math-gradient', 'Réduire une erreur', 'Descente de gradient', 'cible'],
    ['math-entropie', 'Mesurer l’incertitude', 'Entropie et divergence KL', 'bocal'],
  ],
  'machine-learning': [
    ['ml-knn', 'Chercher des voisins', 'K plus proches voisins', 'jetons'],
    ['ml-svm', 'Séparer deux classes', 'Machines à vecteurs de support', 'pistes'],
    ['ml-fraude', 'Repérer une fraude', 'Seuil et coût des erreurs', 'loupe'],
    ['ml-biais-variance', 'Choisir la complexité', 'Biais et variance', 'balance'],
    ['ml-dimension', 'Ajouter des variables', 'Malédiction de la dimension', 'cubes'],
    ['ml-shap', 'Expliquer un score', 'Contributions SHAP', 'tableau-de-choix'],
  ],
  'deep-learning': [
    ['dl-reseau', 'Construire un réseau', 'Neurones et couches', 'cubes'],
    ['dl-optimisation', 'Ajuster les poids', 'Rétropropagation', 'rouages'],
    ['dl-convolution', 'Détecter un motif', 'Convolution sur une image', 'microscope'],
    ['dl-gradcam', 'Localiser un indice', 'Carte Grad-CAM', 'cible'],
    ['dl-attention', 'Relier des mots', 'Attention et Transformer', 'connaissances'],
    ['dl-langage', 'Prédire la suite', 'Probabilité du prochain token', 'feuille-a-cocher'],
  ],
};
const rapides = [
  'taille-effet',
  'performance-diagnostique',
  'kappa-cohen',
  'alpha-cronbach',
  'qualite-classes-latentes',
  'multicolinearite',
  'prob-normale',
  'ml-biais-variance',
  'ml-shap',
];
const choix = [
  ['Je compare des groupes', 'taille-effet welch anova risques'],
  ['Je cherche un accord ou une mesure fiable', 'kappa-cohen kappa-pondere alpha-cronbach omega-mcdonald'],
  [
    'J’interprète un test ou une classification',
    'performance-diagnostique prob-bayes ml-mesures ml-calibration qualite-classes-latentes choix-classes',
  ],
  [
    'Je choisis une loi ou un modèle',
    'prob-bernoulli prob-binomiale prob-poisson prob-normale prob-exponentielle logistique modele-poisson multicolinearite',
  ],
  [
    'Je veux prévoir sur de nouvelles données',
    'ml-validation ml-knn ml-svm ml-fraude ml-dimension ml-biais-variance',
  ],
  [
    'Je travaille sur des images ou du texte',
    'dl-convolution dl-evaluation-vision dl-tokenisation dl-attention dl-langage',
  ],
  ['Je dois expliquer une prédiction', 'ml-shap ml-permutation ml-ale dl-gradcam dl-gradients-integres'],
];

function carte(url, titre, usage, id) {
  return lien(
    url,
    `<span class="ec-image">${image(id)}</span><span class="ec-texte"><strong>${titre}</strong><span>${usage}</span></span>`,
    'lx-carte lx-carte--touche ec-carte',
  );
}
function premier(question, cartes, info, suite = 'Toutes les fiches', avant = '') {
  return `<div class="ec-premier"><div class="ec-choix">
    <div class="introduction">${avant}<h1>${question}</h1><p class="ec-facultatif">${info}</p></div>
    <div class="ec-grille">${cartes}</div>
    <a class="suite ec-facultatif" href="#suite">${suite} <span aria-hidden="true">↓</span></a>
  </div></div>`;
}
export function ligneFiche(f, avecDomaine = true) {
  return lien(
    ficheURL(f.id),
    `<span>${avecDomaine ? '<small>' + nomDomaine(f.domaine) + '</small>' : ''}<strong>${esc(f.titre)}</strong><span>${esc(f.situation)}</span></span><i aria-hidden="true">→</i>`,
    'ligne',
  );
}
function liste(ids, avecDomaine = true) {
  return (
    '<div class="liste">' +
    ids
      .map((id) => parId.get(id))
      .filter(Boolean)
      .map((f) => ligneFiche(f, avecDomaine))
      .join('') +
    '</div>'
  );
}
const haut = (titre, intro = '', img = '') =>
  `<div class="haut">${img ? image(img) : ''}<div><h1>${esc(titre)}</h1>${intro ? '<p>' + esc(intro) + '</p>' : ''}</div></div>`;

export function accueil() {
  // Quand la barre du haut n'a pas la place du nom du site, l'accueil le donne.
  const nom = '<p class="nom-site">' + titreSite + '</p>';
  if (domaines.length === 1) return rubrique(domaines[0], nom);
  return (
    premier(
      'Que voulez-vous faire ?',
      domaines.map((d) => carte(domaineURL(d.id), d.nom, d.but, d.image)).join('') +
        carte('index.html?guide', 'Trouver une méthode', 'Partir d’une question concrète', 'boite-a-outils'),
      'Choisissez un domaine pour essayer un calcul et suivre son explication.',
      'Accès direct aux fiches',
      nom,
    ) +
    `<section class="section" id="suite" tabindex="-1"><h2>Accès direct aux fiches</h2>${liste(rapides)}</section>
    <section class="section"><h2>Toutes les fiches par domaine</h2>
      ${domaines
        .map(
          (d) =>
            `<details class="sommaire"><summary>${d.nom} <small>${fiches.filter((f) => f.domaine === d.id).length} fiches</small></summary>${liste(
              fiches
                .filter((f) => f.domaine === d.id)
                .sort(parNom)
                .map((f) => f.id),
              false,
            )}</details>`,
        )
        .join('')}
    </section>`
  );
}
export function rubrique(d, avant = '') {
  const deja = new Set();
  const groupes = d.groupes.map(([titre, s]) => {
    const ids = s.split(' ').filter((id) => parId.has(id));
    ids.forEach((id) => deja.add(id));
    return ids.length ? `<section class="groupe"><h2>${titre}</h2>${liste(ids, false)}</section>` : '';
  });
  const reste = fiches.filter((f) => d.id === f.domaine && !deja.has(f.id)).map((f) => f.id);
  if (reste.length)
    groupes.push(
      '<section class="groupe"><h2>Pour aller plus loin</h2>' + liste(reste, false) + '</section>',
    );
  const cartes = outils[d.id].map(([id, t, s, i]) => carte(ficheURL(id), t, s, i)).join('');
  return (
    premier(
      d.nom,
      cartes,
      'Ouvrez une fiche pour essayer un calcul. Le répertoire complet se trouve plus bas.',
      'Toutes les fiches',
      avant,
    ) + `<div class="groupes" id="suite" tabindex="-1">${groupes.join('')}</div>`
  );
}
export function orientation() {
  return (
    haut(
      'Trouver une méthode',
      'Choisissez votre situation, puis la question la plus proche de la vôtre.',
      'boite-a-outils',
    ) +
    choix
      .filter(([, ids]) => ids.split(' ').some((id) => parId.has(id)))
      .map(
        ([t, ids]) => `<details class="sommaire"><summary>${t}</summary>${liste(ids.split(' '))}</details>`,
      )
      .join('') +
    '<p class="section">' +
    lien('index.html?glossaire', 'Je cherche plutôt le sens d’un mot') +
    '</p>'
  );
}

const syntaxe = new RegExp(
  '(?<![\\p{L}\\p{N}])(' +
    lexique
      .map((t) => t.nom)
      .filter((m) => m.length >= 2)
      .sort((a, b) => b.length - a.length)
      .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|') +
    ')(?![\\p{L}\\p{N}])',
  'giu',
);
let num = 0;
function annote(phrase) {
  let s = '',
    p = 0;
  const deja = new Set();
  for (const match of phrase.matchAll(syntaxe)) {
    const mot = match[0],
      t = termes.get(normalise(mot));
    if (!t || deja.has(t.cle) || deja.size >= 3) continue;
    deja.add(t.cle);
    const id = 'def-' + ++num;
    s +=
      esc(phrase.slice(p, match.index)) +
      `<a class="mot" href="${adresse(termeURL(t))}" data-terme="${esc(t.cle)}" aria-describedby="${id}"><span>${esc(mot)}</span><span role="tooltip" aria-hidden="true" id="${id}">${esc(t.definitions[0][0])}</span></a>`;
    p = match.index + mot.length;
  }
  return s + esc(phrase.slice(p));
}
function reference(cle) {
  const s = sources[cle];
  return `<a class="ref" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.texte)} <span aria-hidden="true">↗</span></a>`;
}
function references(cles) {
  return '<ol class="sources">' + cles.map((c) => '<li>' + reference(c) + '</li>').join('') + '</ol>';
}
const films = {
  'performance-diagnostique': [
    'prevalence',
    'Que devient la VPP quand la prévalence baisse ?',
    'Sur 1 000 personnes, avec une sensibilité et une spécificité fixées à 90 %, la prévalence passe de 20 % à 5 %. Les vrais positifs passent de 180 à 45 et les faux positifs de 80 à 95. La part de vrais positifs parmi les résultats positifs passe ainsi de 180/260 (69,23 %) à 45/140 (32,14 %).',
  ],
  'ml-biais-variance': [
    'biais-variance',
    'Pourquoi un biais nul ne suffit-il pas ?',
    'Pour une cible de 2, un écart-type de 3 et 4 observations, prédire zéro donne un biais au carré de 4 et une variance nulle. Avec toute la moyenne, le biais tombe à zéro, la variance atteint 2,25. Le bruit vaut toujours 9. En gardant 64 % de la moyenne, le risque atteint ici son minimum de 10,44.',
  ],
};
function film(id) {
  if (!films[id]) return '';
  const [nom, titre, description] = films[id];
  return `<section class="film"><h2>${titre}</h2><p class="note">Exemple animé · 16 secondes · Sans son</p>
  <video controls playsinline preload="metadata" width="1120" height="630" aria-label="${titre}">
    <source src="${ressource('films/' + nom + '.mp4')}" type="video/mp4">
    <track kind="captions" label="Français" srclang="fr" src="${ressource('films/' + nom + '.vtt')}">
  </video><details class="sommaire"><summary>Lire la description</summary><p>${description}</p></details></section>`;
}
export function fiche(f) {
  num = 0;
  const d = parDomaine.get(f.domaine);
  const [situation, question, correction] = f.parcours;
  const proches = [...new Set([...(f.liens || []), ...(suivants[f.id] || '').split(' ')])].filter(
    (id) => parId.has(id) && id !== f.id,
  );
  const termesFiche = lexique.filter((t) => t.ids.has(f.id)).slice(0, 7);
  return `<article>
    <p class="chemin">${d.nom}</p>
    <div class="presentation"><h1>${esc(f.titre)}</h1><p>${annote(situation)}</p></div>
    <nav id="plan-fiche" tabindex="-1" class="plan-fiche" aria-label="Dans cette fiche">
      <ul>
        <li><a href="#atelier-fiche" data-ancre-page>Calcul</a></li>
        <li><a href="#methode-fiche" data-ancre-page>Méthode</a></li>
        <li><a href="#rappel-fiche" data-ancre-page>Question</a></li>
        <li><a href="#sources-fiche" data-ancre-page>Sources</a></li>
      </ul>
    </nav>
    ${atelier(f)}
    <div class="lecture">
      <details id="methode-fiche" tabindex="-1" class="methode lx-carte" ${f.atelier ? '' : 'open'}>
        <summary>Voir plus <span>Formule et exemple pas à pas</span></summary>
        <div class="explication">
          <p>${annote(f.resume)}</p>
          <h2>La formule</h2><p class="formule lx-creux">${esc(f.formule)}</p>
          <h2>Exemple guidé</h2>
          <ol class="etapes">${f.etapes.map((e, i) => `<li><span class="lx-medaillon" aria-hidden="true">${i + 1}</span><p>${annote(e)}</p></li>`).join('')}</ol>
        </div>
      </details>
      <section class="garde lx-creux lx-creux--garde"><h2>À vérifier avant de conclure</h2><p>${annote(f.limite)}</p></section>
      ${film(f.id)}
      <section class="fait"><h2>Dans la pratique</h2><p>${annote(f.fait)} <a href="${esc(sources[f.refs[0]].url)}" target="_blank" rel="noopener noreferrer">Source ↗</a></p></section>
      <section id="rappel-fiche" tabindex="-1" class="rappel-fiche lx-carte">
        <h2>${esc(question)}</h2>
        <details><summary>Voir la réponse</summary><p>${annote(correction)}</p></details>
      </section>
      ${termesFiche.length ? '<section class="mots"><h2>Les mots de la fiche</h2><p>' + termesFiche.map((t) => annote(t.nom)).join(' · ') + '</p></section>' : ''}
      ${proches.length ? '<section class="associe"><h2>À explorer aussi</h2>' + liste(proches) + '</section>' : ''}
      <section id="sources-fiche" tabindex="-1"><h2>Bibliographie de la fiche</h2>${references(f.refs)}</section>
      <a class="retour-plan" href="#plan-fiche" data-ancre-page>Revenir au plan de la fiche</a>
    </div>
  </article>`;
}
export const etiquettes = (t) => [...t.domaines].map(nomDomaine).join(' · ');
export function definition(t) {
  return `<p class="rubrique">${etiquettes(t)}</p>
    ${t.definitions.map(([court, long, d]) => `<p><strong>${t.definitions.length > 1 ? nomDomaine(d) + ' · ' : ''}${esc(court)}</strong></p><p>${esc(long)}</p>`).join('')}
    ${t.ids.size ? '<h3>Fiches associées</h3>' + liste([...t.ids]) : ''}`;
}
export const termeURL = (t) => 'index.html?mot=' + encodeURIComponent(t.cle);
export function dictionnaire() {
  return (
    haut(
      'Glossaire',
      'Un mot peut servir dans plusieurs domaines. Ouvrez sa définition pour retrouver les fiches associées.',
      'connaissances',
    ) +
    `<label class="filtre">Filtrer les mots<input class="lx-champ" id="filtre" type="search" placeholder="Ex. VIF ou vraisemblance"></label><p role="status" id="total"></p>
    <div id="mots">${lexique
      .map(
        (t) => `<details class="sommaire" data-cle="${esc(t.cle)}">
      <summary>${esc(t.nom)} <small>${etiquettes(t)}</small></summary>
      <div class="sens">${definition(t)}${lien(termeURL(t), 'Lien vers la définition')}</div>
    </details>`,
      )
      .join('')}</div>`
  );
}
export function bibliographie() {
  const utilisees = new Set();
  const avecPlan = domaines.length > 1;
  const idGroupe = (d) => 'references-' + d.id;
  const groupes = domaines.map((d) => {
    const cles = [...new Set(fiches.filter((f) => f.domaine === d.id).flatMap((f) => f.refs))]
      .filter((k) => {
        if (utilisees.has(sources[k].url)) return false;
        utilisees.add(sources[k].url);
        return true;
      })
      .sort((a, b) => sources[a].texte.localeCompare(sources[b].texte, 'fr'));
    return `<section class="groupe"><h2 id="${idGroupe(d)}" tabindex="-1">${d.nom}</h2>${references(cles)}
      ${avecPlan ? '<a class="retour-plan" href="#plan-references" data-ancre-page>Revenir au plan des références</a>' : ''}</section>`;
  });
  // Le fichier autonome utilise déjà le fragment pour la vue : ses liens d'ancre sont pris en charge par site.mjs.
  const plan = avecPlan
    ? `<nav id="plan-references" class="plan-bibliographie" aria-label="Références par domaine" tabindex="-1">
        <h2>Références par domaine</h2>
        <ul>${domaines.map((d) => `<li><a href="#${idGroupe(d)}" data-ancre-page>${d.nom}</a></li>`).join('')}</ul>
      </nav>`
    : '';
  return (
    haut(
      'Bibliographie',
      (avecPlan ? 'Choisissez un domaine pour retrouver ses références. ' : '') +
        'Chaque source s’ouvre dans un nouvel onglet.',
      'loupe',
    ) +
    plan +
    '<div class="groupes bibliographie">' +
    groupes.join('') +
    '</div>'
  );
}
