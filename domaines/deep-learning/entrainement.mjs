import {
  fmt,
  pct,
  petrole,
  laiton,
  papier,
  range,
  svg,
  txt,
  rect,
  ligne,
  point,
  graphique,
} from './figures.mjs';

const relu = (x) => Math.max(0, x);

export function reseau({ x1, x2, gain }) {
  const h1 = relu(x1 - x2);
  const h2 = relu(x2 - x1);
  const logit = gain * (h1 + h2 - 0.5);
  const proba = 1 / (1 + Math.exp(-logit));
  const noeud = (x, y, nom, valeur) =>
    rect(x - 43, y - 25, 86, 50, papier, petrole) +
    txt(x, y - 4, nom, 'middle') +
    txt(x, y + 15, valeur, 'middle');
  const figure = svg(
    'Deux entrées alimentent deux neurones ReLU, puis un score de sortie et une sigmoïde.',
    txt(56, 23, 'Entrées', 'middle') +
      txt(206, 23, 'Couche cachée', 'middle') +
      txt(356, 23, 'Sortie', 'middle') +
      [75, 156].flatMap((a) => [75, 156].map((b) => ligne(99, a, 163, b, laiton))).join('') +
      ligne(249, 75, 313, 117, petrole) +
      ligne(249, 156, 313, 117, petrole) +
      noeud(56, 75, 'x₁', fmt(x1)) +
      noeud(56, 156, 'x₂', fmt(x2)) +
      noeud(206, 75, 'ReLU 1', fmt(h1)) +
      noeud(206, 156, 'ReLU 2', fmt(h2)) +
      noeud(356, 117, 'Sigmoïde', pct(proba)),
    420,
    190,
  );
  return {
    resultats: [
      ['Activation h₁', fmt(h1)],
      ['Activation h₂', fmt(h2)],
      ['Logit de sortie', fmt(logit)],
      ['Probabilité de la classe 1 dans ce modèle', pct(proba)],
      ['Classe au seuil de 0,5', proba >= 0.5 ? '1' : '0'],
    ],
    lecture:
      'Avec des entrées binaires, un seul des deux neurones cachés s’active quand les bits diffèrent, et aucun quand ils sont égaux. Augmentez le gain pour rendre la transition autour du seuil plus abrupte.',
    figure,
  };
}

export function optimisation({ x, w, cible, pas }) {
  const sortie = (poids) => 2 * relu(poids * x);
  const perte = (poids) => (sortie(poids) - cible) ** 2 / 2;
  const z = w * x;
  const derivee = z > 0 ? (sortie(w) - cible) * 2 * x : 0;
  const suivant = w - pas * derivee;
  const minimum = Math.min(-2, Math.floor(suivant));
  const maximum = Math.max(3, Math.ceil(suivant));
  const maximumPerte = Math.max(perte(minimum), perte(maximum), 1);
  const poids = Array.from({ length: 81 }, (_, i) => minimum + (i * (maximum - minimum)) / 80);
  const figure = graphique({
    titre: 'Perte en fonction du poids et positions avant et après le pas de gradient.',
    xNom: 'Poids w',
    yNom: 'Demi-erreur quadratique',
    xDomaine: [minimum, maximum],
    yDomaine: [0, maximumPerte],
    xGraduations: [minimum, 0, maximum],
    yGraduations: [0, maximumPerte / 2, maximumPerte],
    series: [{ points: poids.map((p) => [p, perte(p)]) }],
    annotations: (a, b) =>
      ligne(a(w), b(perte(w)), a(suivant), b(perte(suivant)), laiton, 2, '4 3') +
      point(a(w), b(perte(w)), petrole) +
      point(a(suivant), b(perte(suivant)), laiton),
  });
  const interpretation =
    z <= 0
      ? 'La ReLU est inactive : sa dérivée vaut 0 et le poids ne change pas. En w = 0 exactement, ce 0 est une convention.'
      : `La perte ${perte(suivant) < perte(w) ? 'diminue' : perte(suivant) > perte(w) ? 'augmente' : 'reste identique'} après ce pas. Un taux d’apprentissage élevé peut dépasser le minimum.`;
  return {
    resultats: [
      ['Sortie actuelle', fmt(sortie(w))],
      ['Perte actuelle', fmt(perte(w))],
      ['Dérivée par rapport à w', fmt(derivee)],
      ['Nouveau poids', fmt(suivant)],
      ['Perte après le pas', fmt(perte(suivant))],
    ],
    lecture: interpretation,
    figure,
  };
}

// Une erreur petite mais non nulle ne s'affiche pas « 0 ».
const petite = (v) => (v > 0 && v < 0.0005 ? '< 0,001' : fmt(v));

export function generalisation({ lambda, eta, etapes }) {
  const appris = (t) => (3 / (1 + lambda)) * (1 - (1 - eta * (1 + lambda)) ** t);
  const perteJuste = (t) => (appris(t) - 2) ** 2;
  const perteTrain = (t) => (appris(t) - 3) ** 2;
  const temps = Array.from({ length: 31 }, (_, i) => i);
  const meilleur = temps.reduce((best, t) => (perteJuste(t) < perteJuste(best) ? t : best), 0);
  const figure = graphique({
    titre:
      'La perte d’apprentissage et la perte de validation suivent des trajectoires différentes pendant l’optimisation.',
    xNom: 'Étape',
    yNom: 'Erreur au carré',
    xDomaine: [0, 30],
    yDomaine: [0, 10],
    xGraduations: [0, 5, 10, 15, 20, 25, 30],
    yGraduations: [0, 2, 4, 6, 8, 10],
    series: [
      { points: temps.map((t) => [t, perteTrain(t)]), couleur: laiton, tirets: '7 4' },
      { points: temps.map((t) => [t, perteJuste(t)]) },
    ],
    annotations: (x, y) =>
      point(x(etapes), y(perteJuste(etapes))) +
      point(x(etapes), y(perteTrain(etapes)), laiton) +
      txt(200, 40, 'Validation (plein)') +
      txt(200, 60, 'Apprentissage (tirets)'),
  });
  return {
    resultats: [
      ['Valeur du poids w', fmt(appris(etapes))],
      ['Erreur quadratique d’apprentissage', fmt(perteTrain(etapes))],
      ['Erreur quadratique de validation', petite(perteJuste(etapes))],
      ['Meilleure étape sur cette validation', fmt(meilleur)],
      ['Erreur à cette étape', petite(perteJuste(meilleur))],
    ],
    lecture:
      'Le jeu d’apprentissage favorise 3 et le jeu de validation favorise 2. Comparez une pénalité L2 et un arrêt plus tôt, en cherchant le minimum de la courbe pleine.',
    figure,
  };
}

export const fichesEntrainement = [
  {
    id: 'dl-reseau',
    titre: 'Réseau de neurones',
    situation: 'Suivre deux entrées à travers les couches jusqu’à une prédiction.',
    mots: [
      'deep learning',
      'réseau dense',
      'MLP',
      'ReLU',
      'sigmoïde',
      'couche cachée',
      'propagation avant',
      'logit',
    ],
    resume:
      'Une couche affine combine ses entrées avec des poids et un biais. Une activation non linéaire entre les couches leur permet de composer des transformations et de produire des frontières plus flexibles.',
    formule: 'h = ReLU(Wx + b), ReLU(z) = max(0,z). Pour deux classes : p = 1/(1+exp(−s)), s = v·h + c.',
    etapes: [
      'Pour x₁ = 1 et x₂ = 0, calculez h₁ = ReLU(x₁−x₂) = 1 et h₂ = ReLU(x₂−x₁) = 0.',
      'Avec un gain de 4, le score s = 4(h₁ + h₂ − 0,5) vaut 2 et la sigmoïde vaut environ 0,881.',
      'Pour x₁ = x₂ = 1, les deux activations valent 0 et s vaut −2. Le réseau représente une fonction XOR sur ces quatre entrées binaires.',
    ],
    limite:
      'La profondeur, la largeur et le type de couche affectent le calcul et les propriétés du réseau. Le réseau de l’atelier possède des poids choisis à la main. La sortie d’une sigmoïde doit être évaluée avant d’être interprétée comme probabilité fiable.',
    fait: 'La synthèse de LeCun, Bengio et Hinton publiée dans Nature en 2015 décrit le rôle des représentations à plusieurs niveaux d’abstraction et leurs résultats en vision et reconnaissance de la parole.',
    refs: ['dl-lecun-nature'],
    liens: ['dl-optimisation', 'dl-generalisation', 'dl-convolution', 'ml-calibration', 'math-matrices'],
    atelier: {
      champs: [
        range('x1', 'Entrée x₁', 1, 0, 1, 0.05),
        range('x2', 'Entrée x₂', 0, 0, 1, 0.05),
        range('gain', 'Échelle du score de sortie', 4, 0.5, 10, 0.5),
      ],
      calcul: reseau,
    },
  },
  {
    id: 'dl-optimisation',
    titre: 'Rétropropagation et optimisation',
    situation: 'Calculer comment un poids change après une erreur de prédiction.',
    mots: ['backpropagation', 'gradient', 'règle de chaîne', 'SGD', 'Adam', 'mini-lot', 'learning rate'],
    resume:
      'La rétropropagation calcule les dérivées de la perte en remontant les opérations. L’optimiseur utilise ces dérivées pour mettre à jour les poids, par exemple avec une descente du gradient.',
    formule: 'Pour L = ½(ŷ−y)², ŷ = 2 ReLU(wx) : ∂L/∂w = (ŷ−y) × 2 × 1{wx>0} × x. Puis w′ = w − η ∂L/∂w.',
    etapes: [
      'Avec x = 1, w = 0,5 et y = 3, la sortie vaut 2 × 0,5 = 1. La perte vaut (1−3)²/2 = 2.',
      'La ReLU est active et ∂L/∂w = (1−3) × 2 × 1 × 1 = −4.',
      'Avec η = 0,1, w′ = 0,9, la sortie devient 1,8 et la perte 0,72. Un pas trop grand peut augmenter la perte.',
    ],
    limite:
      'Au point anguleux de ReLU, l’atelier utilise par convention une dérivée nulle. En mini-lots, la perte d’un lot peut augmenter après une mise à jour. Sur les gros réseaux, suivre la perte de validation et contrôler l’échelle des gradients.',
    fait: 'La publication de Rumelhart, Hinton et Williams en 1986 a popularisé l’apprentissage par rétropropagation et montré comment des unités cachées apprenaient des représentations utiles pour résoudre une tâche.',
    refs: ['dl-rumelhart'],
    liens: ['dl-reseau', 'dl-generalisation', 'dl-gradients-integres', 'math-chaine', 'math-gradient'],
    atelier: {
      champs: [
        range('x', 'Entrée x', 1, 0.1, 2, 0.1),
        range('w', 'Poids initial w', 0.5, -2, 3, 0.05),
        range('cible', 'Cible y', 3, 0, 5, 0.1),
        range('pas', 'Taux d’apprentissage η', 0.1, 0.01, 1, 0.01),
      ],
      calcul: optimisation,
    },
  },
  {
    id: 'dl-generalisation',
    titre: 'Régularisation et généralisation',
    situation: 'Reconnaître le surapprentissage et choisir un réglage sur validation.',
    mots: [
      'early stopping',
      'dropout',
      'weight decay',
      'surapprentissage',
      'augmentation de données',
      'transfert',
      'fine-tuning',
    ],
    resume:
      'Comparez apprentissage et validation au fil des étapes. La pénalité sur les poids, le dropout, l’augmentation des données ou un arrêt anticipé peuvent améliorer le comportement sur de nouvelles observations.',
    formule:
      'Perte pénalisée = L(apprentissage) + λ‖w‖²/2. En arrêt anticipé, choisir l’étape qui minimise la perte de validation.',
    etapes: [
      'Dans le jouet, la moyenne d’apprentissage vaut 3 et la moyenne de validation vaut 2. Le poids commence à 0, et la perte d’apprentissage est ½(w−3)² avant pénalité.',
      'Avec η = 0,2 et λ = 0, la mise à jour donne w₁ = 0,6, puis w₂ = 1,08. Vers la 5e étape, w ≈ 2,017 et l’erreur de validation est proche de zéro.',
      'Avec λ = 0,5, le poids optimal d’apprentissage pénalisé est 3/(1+0,5) = 2. Comparez cette trajectoire à l’arrêt anticipé avec λ = 0. Évaluez le réglage choisi sur un jeu de test indépendant.',
    ],
    limite:
      'L’atelier idéalise la validation et ne représente pas le comportement de tous les réseaux. Augmentez les données uniquement si les transformations conservent le sens du label. En transfert, comparez le gel des couches et l’ajustement fin et contrôlez le décalage entre domaines.',
    fait: 'Srivastava et ses collègues ont évalué le dropout sur plusieurs jeux de vision, de parole et de classification de documents en 2014. La procédure supprime aléatoirement des unités lors de l’apprentissage.',
    refs: ['dl-dropout'],
    liens: ['ml-biais-variance', 'ml-validation', 'dl-optimisation'],
    atelier: {
      champs: [
        range('lambda', 'Force de pénalisation λ', 0, 0, 1, 0.05),
        range('eta', 'Taux d’apprentissage η', 0.2, 0.05, 0.5, 0.05),
        range('etapes', 'Étape affichée', 10, 0, 30),
      ],
      calcul: generalisation,
    },
  },
];
