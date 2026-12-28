import { notions } from '../domaines/notions.mjs';
import { domaines } from '../domaines/index.mjs';
export { domaines };
export const parDomaine = new Map(domaines.map((d) => [d.id, d]));
export const fiches = domaines.flatMap((d) =>
  d.modules.flatMap((m) => m.fiches.map((f) => ({ ...f, domaine: d.id, parcours: d.parcours[f.id] }))),
);
export const parId = new Map(fiches.map((f) => [f.id, f]));
export const sources = Object.assign({}, ...domaines.flatMap((d) => d.modules.map((m) => m.sources)));
export const titreSite = 'Maths, statistiques et IA';
export const domaineURL = (id) => 'index.html?domaine=' + id;
export const ficheURL = (id) => (id === 'taille-effet' ? 'taille_effet.html' : 'index.html?fiche=' + id);
export const normalise = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replaceAll('œ', 'oe')
    .replace(/[−–]/g, '-')
    .replace(/\b(rv|lr)\s*[-]/g, '$1 negatif ')
    .replace(/\b(rv|lr)\s*\+/g, '$1 positif ')
    .replace(/[^\p{L}\d]+/gu, ' ')
    .trim();
const alias = {
  'performance-diagnostique':
    'sensibilité spécificité valeur prédictive positive négative VPP VPN LR+ LR- RV+ RV- rapport de vraisemblance positif négatif prévalence classification binaire',
  'qualite-classes-latentes':
    'AvePP APP OCC poLCA trajectoires classes latentes probabilité postérieure moyenne',
  multicolinearite: 'multicolonearité multicollinearité colinéarité VIF facteur inflation variance',
  'ml-shap': 'SHAPE shapley explicabilité interprétabilité XAI variables corrélées multicolinéarité',
  'ml-permutation': 'importance de variables multicolinéarité',
  'ml-svm': 'SVP SVC vecteur support marge noyau',
  'ml-biais-variance': 'dilemme biais variance bien variance surapprentissage',
  'ml-knn': 'K-NN k plus proches voisins',
  'ml-mesures': 'sensibilité rappel précision VPP score F1 confusion',
  'dl-attention': 'transformeur NLP traitement automatique du langage',
  'dl-convolution': 'computer vision vision par ordinateur CNN',
  'prob-bayes': 'rapport de vraisemblance RV+ RV- probabilité post-test',
  'alpha-cronbach': 'cronbrach chronbach cohérence interne fidélité',
  'kappa-cohen': 'cohen discordance accord inter juges mcnemar',
  'taille-effet': 'd de cohen g de hedges taille effet',
};
export const termes = new Map();
function ajouter(nom, definition, domaine, ids = []) {
  const cle = normalise(nom),
    t = termes.get(cle) ?? { cle, nom, definitions: [], ids: new Set(), domaines: new Set() };
  if (!t.definitions.some((x) => x[0] === definition[0])) t.definitions.push([...definition, domaine]);
  t.domaines.add(domaine);
  for (const id of ids)
    if (parId.has(id)) {
      t.ids.add(id);
      t.domaines.add(parId.get(id).domaine);
    }
  termes.set(cle, t);
}
const sujets = [
  ...notions,
  [
    'Probabilité a priori',
    'Probabilité attribuée avant d’observer les données considérées.',
    'Les données peuvent modifier ce point de départ.',
    'prob-bayes prob-beta',
  ],
  [
    'Masse de probabilité',
    'Probabilité d’une valeur particulière pour une variable discrète.',
    'Une probabilité se lit comme une hauteur de barre dans le diagramme des masses.',
    'prob-binomiale prob-poisson',
  ],
  [
    'Densité de probabilité',
    'Hauteur dont l’intégrale sur une plage donne la probabilité de cette plage.',
    'L’aire totale vaut 1.',
    'prob-normale prob-exponentielle',
  ],
  [
    'Fonction de répartition',
    'Probabilité que la variable ne dépasse pas un seuil donné.',
    'Sur une courbe de densité, c’est l’aire située à gauche du seuil.',
    'prob-normale prob-exponentielle',
  ],
  [
    'Biais de prédiction',
    'Écart signé à la cible pour la prédiction moyenne.',
    'Le biais se calcule sur des apprentissages répétés.',
    'ml-biais-variance',
  ],
  [
    'Dérive du concept',
    'La relation entre les entrées et la réponse se modifie.',
    'Une nouvelle stratégie de fraude peut changer les comportements à repérer.',
    'ml-fraude ml-validation',
  ],
  [
    'Rapport de vraisemblance',
    'Le RV compare la fréquence d’un même résultat dans deux groupes de référence.',
    'Un RV positif de 5 multiplie les cotes pré-test par 5. Avec une probabilité initiale de 20 %, les cotes passent de 0,25 à 1,25. La probabilité finale vaut 55,6 %.',
    'performance-diagnostique prob-bayes',
  ],
  [
    'Multicolinéarité',
    'Un prédicteur est bien approché par une combinaison linéaire des autres.',
    'Deux variables corrélées peuvent aussi se partager une importance prédictive.',
    'multicolinearite math-projection ml-permutation ml-shap',
  ],
  [
    'Biais et variance',
    'Deux composantes de l’erreur quadratique attendue.',
    'Un prédicteur très variable change beaucoup lorsque l’échantillon d’entraînement change.',
    'ml-biais-variance prob-esperance dl-generalisation',
  ],
  [
    'Kappa de Cohen',
    'Accord entre deux juges corrigé de l’accord attendu sous indépendance des jugements.',
    'Appliquez le kappa pondéré si les catégories sont ordonnées et les degrés de désaccord justifiables.',
    'kappa-cohen kappa-pondere',
  ],
  [
    'Loi de Poisson',
    'Loi du nombre d’événements sur un intervalle, quand ils sont indépendants et surviennent à un taux constant.',
    'Un modèle de taux permet de tenir compte des durées différentes.',
    'prob-poisson modele-poisson',
  ],
  [
    'Explicabilité',
    'Étude des informations utilisées par un modèle pour produire ses prédictions.',
    'L’explication dépend du modèle et du point de comparaison. Une contribution ne prouve pas une cause.',
    'ml-shap ml-ale dl-gradcam dl-gradients-integres',
  ],
];
for (const d of domaines)
  for (const m of d.modules) for (const [mot, def] of Object.entries(m.glossaire)) ajouter(mot, def, d.id);
for (const [mot, court, long, liste] of sujets) {
  const ids = liste.split(' ').filter((id) => parId.has(id));
  if (ids.length) {
    const t = termes.get(normalise(mot));
    ajouter(mot, t?.definitions[0].slice(0, 2) ?? [court, long], parId.get(ids[0]).domaine, ids);
  }
}
const index = fiches.map((f) => {
  const nom = normalise(f.titre),
    mots = normalise([f.titre, f.id, ...f.mots, alias[f.id] || ''].join(' '));
  const court = normalise([mots, f.situation, parDomaine.get(f.domaine).nom].join(' '));
  const tout = normalise([court, f.resume, f.limite, f.formule, ...f.etapes].join(' '));
  return { f, nom, mots, court, tout };
});
// Certains mots ont plusieurs sens. Ces associations sont délibérées.
const emplois = {
  'Rapport de vraisemblance': 'performance-diagnostique prob-bayes',
  Support: 'prob-uniforme',
  'Taille d’effet': 'taille-effet welch anova',
  Cote: 'performance-diagnostique prob-bayes logistique risques',
  'Intervalle de confiance': 'intervalle welch prob-student',
  'Probabilité a posteriori': 'prob-bayes prob-beta qualite-classes-latentes',
  'Valeur p': 'welch anova vraisemblance-modeles prob-student',
  Logit: 'logistique',
  Matrice: 'math-matrices dl-attention',
  Intersection: 'prob-evenements',
  Union: 'prob-evenements',
  Entropie: 'math-entropie qualite-classes-latentes choix-classes dl-langage',
};
for (const t of termes.values()) {
  const liens = emplois[t.nom]?.split(' ') ?? [];
  for (const id of liens)
    if (parId.has(id)) {
      t.ids.add(id);
      t.domaines.add(parId.get(id).domaine);
    }
  if (t.ids.size) continue;
  const contient = (s) => (' ' + s + ' ').includes(' ' + t.cle + ' ');
  for (const { f, mots, tout } of index) {
    if (contient(mots) || (!t.ids.size && t.domaines.has(f.domaine) && contient(tout))) {
      t.ids.add(f.id);
      t.domaines.add(f.domaine);
    }
  }
}
export const lexique = [...termes.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
const raccourcis = {
  multicolonearite: 'multicolinearite',
  multicollinearite: 'multicolinearite',
  colinearite: 'multicolinearite',
  cronbrach: 'alpha de cronbach',
  chronbach: 'alpha de cronbach',
  shape: 'shap',
  svp: 'svm',
  'valeur predictive positive': 'vpp',
  'valeur predictive negative': 'vpn',
  'sensibilite du test': 'sensibilite',
  'rapport de vraisemblance positif': 'rv positif',
  'rapport de vraisemblance negatif': 'rv negatif',
  'lr positif': 'rv positif',
  'lr negatif': 'rv negatif',
  chi2: 'loi du χ2',
  'khi 2': 'loi du χ2',
  'loi de gauss': 'loi normale',
  'theoreme de bayes': 'theoreme de bayes',
  'bien variance': 'biais et variance',
  'biais variance': 'biais et variance',
};
export const notion = (s) => raccourcis[normalise(s)] ?? normalise(s);
export function chercher(query) {
  const q = notion(query),
    mots = q
      .split(' ')
      .filter((x) => !['de', 'des', 'le', 'la', 'du', 'les', 'et', 'un', 'une', 'd'].includes(x));
  if (!q || !mots.length) return [];
  const exact = termes.get(q);
  const score = (s) =>
    mots.every((m) => (m.length <= 3 ? (' ' + s + ' ').includes(' ' + m + ' ') : s.includes(m)));
  return index
    .map(({ f, nom, mots: cles, court, tout }) => ({
      f,
      rang:
        nom === q
          ? 10
          : (' ' + nom + ' ').includes(' ' + q + ' ')
            ? 9
            : (' ' + cles + ' ').includes(' ' + q + ' ')
              ? 8
              : score(cles)
                ? 7
                : exact?.ids.has(f.id)
                  ? 6
                  : score(court)
                    ? 5
                    : score(tout)
                      ? 2
                      : 0,
    }))
    .filter((a) => a.rang)
    .sort((a, b) => b.rang - a.rang)
    .map((a) => a.f);
}
export function nombre(brut, c) {
  const texte = String(brut).trim().replace('−', '-').replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(texte) || !Number.isFinite(Number(texte)))
    throw Error('Saisissez un nombre dans « ' + c.label + ' ».');
  const v = Number(texte);
  if (v < c.min || v > c.max)
    throw Error(
      '« ' +
        c.label +
        ' » doit être ' +
        (v < c.min ? 'au moins égal à ' + c.min : 'au plus égal à ' + c.max) +
        '.',
    );
  if (c.pas === 1 && !Number.isSafeInteger(v))
    throw Error('Indiquez un nombre entier dans « ' + c.label + ' ».');
  return v;
}
