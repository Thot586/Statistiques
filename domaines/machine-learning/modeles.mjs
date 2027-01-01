import {
  fmt,
  pct,
  petrole,
  laiton,
  pale,
  range,
  select,
  svg,
  txt,
  line,
  point,
  rect,
  graphique,
} from './figures.mjs';

const voisins = [
  [1, 1, 'B'],
  [2, 1, 'B'],
  [2, 3, 'B'],
  [4, 2, 'A'],
  [4, 4, 'A'],
  [5, 4, 'A'],
  [3, 4, 'A'],
];

export function knn({ x, y, k, metrique }) {
  const distance =
    metrique === 'manhattan'
      ? (a, b) => Math.abs(a - x) + Math.abs(b - y)
      : (a, b) => Math.hypot(a - x, b - y);
  const comparaison = (a, b) => (Math.abs(a - b) < 1e-10 ? 0 : a - b);
  const proches = voisins
    .map(([a, b, groupe], index) => ({ a, b, groupe, index, d: distance(a, b) }))
    .sort((v, w) => comparaison(v.d, w.d) || v.index - w.index);
  const retenus = proches.slice(0, k);
  const voteA = retenus.filter((v) => v.groupe === 'A').length;
  const voteB = k - voteA;
  const classe = voteA > voteB ? 'A' : 'B';
  const rayon = retenus.at(-1).d;
  const egalite = proches[k] && comparaison(proches[k].d, rayon) === 0;
  const px = (v) => 164 + v * 50;
  const py = (v) => 232 - v * 50;
  const cadre = rect(164, 32, 250, 200, 'none', pale);
  const borne =
    metrique === 'manhattan'
      ? `<polygon points="${px(x - rayon)},${py(y)} ${px(x)},${py(y - rayon)} ${px(x + rayon)},${py(y)} ${px(x)},${py(y + rayon)}" fill="none" stroke="${petrole}" stroke-dasharray="5 4"/>`
      : `<circle cx="${px(x)}" cy="${py(y)}" r="${50 * rayon}" fill="none" stroke="${petrole}" stroke-dasharray="5 4"/>`;
  const liaisons = retenus.map((v) => line(px(x), py(y), px(v.a), py(v.b), petrole)).join('');
  const echantillon = proches
    .map((v) => {
      const a = px(v.a);
      const b = py(v.b);
      return v.groupe === 'A' ? point(a, b, petrole, 6) : rect(a - 5, b - 5, 10, 10, laiton);
    })
    .join('');
  const marque =
    line(px(x) - 7, py(y), px(x) + 7, py(y), 'currentColor', 2) +
    line(px(x), py(y) - 7, px(x), py(y) + 7, 'currentColor', 2);
  const legende =
    point(20, 91) +
    txt(35, 95, 'Classe A') +
    rect(15, 110, 10, 10, laiton) +
    txt(35, 120, 'Classe B') +
    txt(15, 146, '+  Point à classer');
  const axesX = [0, 1, 2, 3, 4, 5].map((v) => txt(px(v), 252, v, 'middle')).join('');
  const axesY = [0, 1, 2, 3, 4].map((v) => txt(156, py(v) + 4, v, 'end')).join('');
  const figure = svg(
    'Les segments relient le point à classer aux voisins qui votent. Les cercles marquent A et les carrés B.',
    '<defs><clipPath id="ml-knn-cadre"><rect x="164" y="32" width="250" height="200"/></clipPath></defs>' +
      cadre +
      `<g clip-path="url(#ml-knn-cadre)">${borne}${liaisons}</g>` +
      echantillon +
      marque +
      legende +
      axesX +
      axesY,
    432,
    262,
  );
  return {
    resultats: [
      ['Classe prédite', classe],
      ['Votes A / B', `${voteA} / ${voteB}`],
      ['Distances des voisins retenus', retenus.map((v) => `${fmt(v.d)} (${v.groupe})`).join(' · ')],
      ['Rayon des k voisins', fmt(rayon)],
    ],
    lecture: egalite
      ? 'Une égalité de distance touche le dernier voisin. L’ordre fixe du tableau départage les points à la frontière.'
      : `Avec k = ${k}, la majorité va à la classe ${classe}. Déplacez le point pour voir quand la classe change.`,
    figure,
  };
}

function penteSvm(C, marges) {
  const seuils = [
    0,
    ...marges
      .filter((m) => m > 0)
      .map((m) => 1 / m)
      .sort((a, b) => a - b),
    Infinity,
  ];
  const candidats = seuils.filter(Number.isFinite);
  for (let i = 0; i < seuils.length - 1; i += 1) {
    const [deb, fin] = seuils.slice(i, i + 2);
    const milieu = Number.isFinite(fin) ? (deb + fin) / 2 : deb + 1;
    const somme = marges.filter((m) => milieu * m < 1).reduce((total, m) => total + m, 0);
    candidats.push(Math.max(deb, Math.min(fin, 2 * C * somme)));
  }
  const objectif = (w) => w ** 2 / 2 + 2 * C * marges.reduce((total, m) => total + Math.max(0, 1 - w * m), 0);
  return candidats.reduce((best, w) => (objectif(w) < objectif(best) ? w : best));
}

export function svm({ c, bruit }) {
  const marges = bruit === 'oui' ? [1, 3, 4, -0.5] : [1, 3, 4];
  const w = penteSvm(c, marges);
  const distance = 1 / w;
  const px = (v) => 210 + 37 * v;
  const figure = svg(
    'Séparateur à zéro et lignes de marge. En haut les positifs, en bas les négatifs.',
    rect(px(-Math.min(distance, 5)), 37, 74 * Math.min(distance, 5), 132, pale) +
      line(25, 106, 395, 106) +
      line(px(0), 34, px(0), 169, petrole, 2) +
      [-distance, distance]
        .filter((v) => Math.abs(v) <= 5)
        .map((v) => line(px(v), 34, px(v), 169, laiton, 2, '5 4'))
        .join('') +
      [-4, -2, 0, 2, 4].map((v) => txt(px(v), 126, fmt(v), 'middle')).join('') +
      marges.map((m) => point(px(m), 65) + rect(px(-m) - 5, 142, 10, 10, laiton)).join('') +
      txt(25, 24, '● Positifs') +
      txt(25, 190, '■ Négatifs') +
      txt(395, 212, 'Coordonnée x', 'end'),
  );
  return {
    resultats: [
      ['Pente optimale w', fmt(w)],
      ['Demi-marge 1 / |w|', fmt(distance)],
      [
        'Points avec perte de charnière positive',
        `${2 * marges.filter((m) => w * m < 1 - 1e-10).length} / ${2 * marges.length}`,
      ],
    ],
    lecture: `Dans ce jeu symétrique, on garde le seuil à x = 0. ${
      distance > 5
        ? 'Les lignes de marge tombent en dehors du cadre.'
        : 'Les pointillés marquent les positions où le score vaut −1 et +1.'
    }`,
    figure,
  };
}

export function dimension({ d, cote }) {
  const q = cote / 100;
  const part = q ** d;
  const rayon = 0.1 ** (1 / d) / 2;
  const log = (x) => Math.log10(q) * x;
  const minimum = Math.floor(log(30));
  const figure = graphique({
    titre: 'La fraction de volume diminue de manière exponentielle avec le nombre de dimensions.',
    xNom: 'Dimension',
    yNom: 'log₁₀ de la fraction de volume',
    xDomaine: [1, 30],
    yDomaine: [minimum, 0],
    xGraduations: [1, 5, 10, 20, 30],
    yGraduations: [...new Set([minimum, Math.floor(minimum / 2), 0])],
    series: [
      {
        points: [
          [1, log(1)],
          [30, log(30)],
        ],
      },
    ],
    annotations: (x, y) => point(x(d), y(log(d)), laiton, 6),
  });
  const volume = part * 100;
  const volumeFormate =
    volume >= 0.00005
      ? new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 4 }).format(part)
      : `${volume.toExponential(2).replace('.', ',')} %`;
  return {
    resultats: [
      ['Part du volume', volumeFormate],
      [
        'Points attendus dans le voisinage pour 10 000 tirages',
        part * 1e4 >= 0.001 ? fmt(part * 1e4) : (part * 1e4).toExponential(2).replace('.', ','),
      ],
      ['Demi-côté pour capter 10 % du volume', fmt(rayon)],
    ],
    lecture: `Chaque dimension multiplie la part de volume par ${fmt(q)}. Le graphique utilise un axe logarithmique pour rendre visibles les très petites fractions.`,
    figure,
  };
}

export function biaisVariance({ a, theta, n, sigma }) {
  const poids = a / 100;
  const bruit = sigma ** 2;
  const varianceMoyenne = bruit / n;
  const biais2 = (w) => ((1 - w) * theta) ** 2;
  const variance = (w) => w ** 2 * varianceMoyenne;
  const risque = (w) => biais2(w) + variance(w) + bruit;
  const optimum = theta ** 2 / (theta ** 2 + varianceMoyenne);
  const grille = Array.from({ length: 41 }, (_, i) => i / 40);
  const borne = Math.max(risque(0), risque(1)) * 1.24;
  const figure = graphique({
    titre:
      'Le biais au carré diminue, la variance augmente et le risque total combine les deux avec le bruit.',
    xNom: 'Poids a de la moyenne',
    yNom: 'Erreur au carré',
    xDomaine: [0, 1],
    yDomaine: [0, borne],
    xGraduations: [0, 0.25, 0.5, 0.75, 1],
    yGraduations: [0, borne / 2, borne],
    series: [
      { points: grille.map((w) => [w, risque(w)]) },
      { points: grille.map((w) => [w, biais2(w)]), couleur: laiton, tirets: '7 4' },
      { points: grille.map((w) => [w, variance(w)]), couleur: 'currentColor', tirets: '2 4' },
    ],
    annotations: (x, y) =>
      txt(67, 45, 'Total (plein)') +
      txt(169, 45, 'Biais² (tirets)') +
      txt(276, 45, 'Variance (points)') +
      point(x(poids), y(risque(poids)), petrole, 6),
  });
  return {
    resultats: [
      ['Biais signé', fmt((poids - 1) * theta)],
      ['Biais au carré', fmt(biais2(poids))],
      ['Variance entre apprentissages', fmt(variance(poids))],
      ['Bruit irréductible', fmt(bruit)],
      ['Erreur quadratique attendue', fmt(risque(poids))],
      ['Poids optimal dans ce modèle', pct(optimum)],
    ],
    lecture: `À a = ${pct(poids)}, le prédicteur conserve cette part de la moyenne d’apprentissage. Augmentez n pour réduire la variance et observer le déplacement du minimum.`,
    figure,
  };
}

export function ensembles({ arbres, correlation, taux, iterations }) {
  const rho = correlation / 100;
  const nu = taux / 100;
  const variance = (m) => rho + (1 - rho) / m;
  const cible = 10;
  const prediction = (m) => cible * (1 - (1 - nu) ** m);
  const figure = graphique({
    titre: 'La variance relative de la moyenne des arbres converge vers leur corrélation.',
    xNom: 'Nombre d’arbres',
    yNom: 'Variance par rapport à un arbre',
    xDomaine: [1, 100],
    yDomaine: [0, 1],
    xGraduations: [1, 20, 40, 60, 80, 100],
    yGraduations: [0, 0.5, 1],
    series: [
      { points: Array.from({ length: 100 }, (_, i) => [i + 1, variance(i + 1)]) },
      {
        points: [
          [1, rho],
          [100, rho],
        ],
        couleur: laiton,
        tirets: '7 4',
      },
    ],
    annotations: (x, y) => point(x(arbres), y(variance(arbres)), petrole, 6),
  });
  return {
    resultats: [
      ['Variance relative de la moyenne des arbres', pct(variance(arbres))],
      ['Plancher de variance (pointillés)', pct(rho)],
      ['Prédiction du boosting à la dernière étape', fmt(prediction(iterations))],
      ['Erreur résiduelle pour une cible de 10', fmt(cible - prediction(iterations))],
    ],
    lecture:
      'La figure montre l’effet du nombre d’arbres pour le bagging. Les deux derniers résultats suivent un exemple séparé où le boosting corrige à chaque étape une fraction du résidu.',
    figure,
  };
}

export const fichesModeles = [
  {
    id: 'ml-knn',
    titre: 'K plus proches voisins (KNN)',
    situation: 'Classer un point à partir des cas les plus proches.',
    mots: ['k-NN', 'voisinage', 'distance euclidienne', 'Manhattan', 'classification', 'régression locale'],
    resume:
      'Calculer les distances et retenir les k observations les plus proches. Pour une catégorie, ces voisins votent. Pour une valeur numérique, calculer leur moyenne.',
    formule: 'd₂(x,z) = √Σⱼ(xⱼ − zⱼ)². Vote(x) = classe majoritaire parmi les k plus proches.',
    etapes: [
      'Pour x = (3, 2) et k = 3, le voisin A situé en (4, 2) est à distance 1.',
      'Les deux voisins B situés en (2, 1) et (2, 3) sont à distance √2 ≈ 1,414. Ils complètent le trio.',
      'B gagne par 2 voix contre 1. Avec k = 1, A gagne. Le vote de 2 sur 3 mesure ici un accord local et nécessite une validation avant de servir comme probabilité.',
    ],
    limite:
      'Standardisez au sein des plis les variables dont les unités dominent la distance. Choisissez k et la métrique sur validation, en tenant compte du déséquilibre et des égalités. Une recherche exhaustive évalue toutes les distances à chaque prédiction.',
    fait: 'Cover et Hart ont montré en 1967, sous les hypothèses de leur analyse asymptotique, que le taux d’erreur du plus proche voisin est borné par deux fois l’erreur de Bayes.',
    refs: ['ml-cover'],
    liens: ['ml-dimension', 'ml-biais-variance', 'ml-validation', 'math-normes'],
    atelier: {
      champs: [
        range('x', 'Coordonnée x', 3, 0, 5, 0.1),
        range('y', 'Coordonnée y', 2, 0, 4, 0.1),
        range('k', 'Nombre impair de voisins', 3, 1, 7, 2),
        select('metrique', 'Distance', 'euclidienne', [
          ['euclidienne', 'Euclidienne'],
          ['manhattan', 'Manhattan'],
        ]),
      ],
      calcul: knn,
    },
  },
  {
    id: 'ml-svm',
    titre: 'Machines à vecteurs de support (SVM)',
    situation: 'Séparer deux classes par une marge, même avec des points difficiles.',
    mots: ['SVM', 'marge', 'noyau RBF', 'support vector machine', 'hinge loss', 'hyperplan', 'kernel'],
    resume:
      'La marge éloigne la frontière des observations proches. Avec une marge souple, C fixe le coût des points dans la marge ou du mauvais côté. Un noyau peut rendre la frontière non linéaire.',
    formule: 'Score s(x) = w·x + b. Objectif = ‖w‖²/2 + C Σᵢ max(0, 1 − yᵢ s(xᵢ)), yᵢ ∈ {−1,+1}.',
    etapes: [
      'Sur des points symétriques x = ±1, ±3 et ±4, les signes des coordonnées donnent les classes. On fixe b = 0 par symétrie.',
      'Avec C = 1, l’optimum vaut w = 1. Le point x = 1 est à la limite du côté positif, avec un score de +1, et x = −1 joue le rôle symétrique.',
      'La demi-marge vaut 1/‖w‖ = 1. Avec C = 0,01, w = 0,16 et la demi-marge vaut 6,25. Des points ont alors une perte positive tout en gardant leur classe.',
    ],
    limite:
      'Des unités hétérogènes changent les distances et la pénalisation. Régler C et, pour le noyau gaussien K(x,z) = exp(−γ‖x−z‖²), γ par validation. Un score signé est un score de décision qui peut être calibré séparément.',
    fait: 'L’article de Cortes et Vapnik de 1995 étend la méthode aux données non séparables et compare notamment des noyaux polynomiaux à d’autres classifieurs sur une tâche de reconnaissance optique de caractères.',
    refs: ['ml-cortes'],
    liens: ['ml-knn', 'ml-validation', 'ml-calibration', 'math-convexite'],
    atelier: {
      champs: [
        range('c', 'Coût des violations C', 1, 0.01, 2, 0.01),
        select('bruit', 'Ajouter deux points de signe opposé', 'non', [
          ['non', 'Non'],
          ['oui', 'Oui'],
        ]),
      ],
      calcul: svm,
    },
  },
  {
    id: 'ml-dimension',
    titre: 'Malédiction de la dimension',
    situation: 'Comprendre pourquoi les voisins deviennent rares quand les variables se multiplient.',
    mots: [
      'curse of dimensionality',
      'dimension intrinsèque',
      'distance',
      'concentration',
      'voisinage',
      'volume',
      'sparsité',
    ],
    resume:
      'Quand d grandit, un voisinage étroit occupe vite une fraction infime de l’espace. Un modèle à distances peut perdre son contraste si les variables apportent surtout du bruit.',
    formule:
      'Cube de côté q dans [0,1]ᵈ : fraction de volume = qᵈ. Pour couvrir une fraction f, q = f^(1/d).',
    etapes: [
      'Prenez un cube d’observations uniformes et un voisinage centré de côté q = 0,5 dans chaque direction.',
      'À d = 2, il occupe 0,5² = 25 % de l’espace. À d = 10, il en occupe environ 0,098 %, soit 9,77 points attendus parmi 10 000.',
      'Pour conserver 10 % de volume à d = 10, le demi-côté vaut 0,1^(1/10) ÷ 2 ≈ 0,397. Depuis le centre, le voisinage s’étend donc de part et d’autre sur près de 40 % du côté du cube.',
    ],
    limite:
      'Ce calcul suppose une densité uniforme dans un cube et la distance du maximum des écarts. La dimension effective, les corrélations, le choix de la distance et la structure des observations peuvent changer fortement le résultat.',
    fait: 'Beyer et ses collègues ont formalisé des conditions sous lesquelles le contraste entre distances au point le plus proche et au plus éloigné se réduit en haute dimension. Ils décrivent aussi des jeux où cet effet ne se produit pas.',
    refs: ['ml-beyer'],
    liens: ['ml-knn', 'ml-validation'],
    atelier: {
      champs: [
        range('d', 'Nombre de dimensions', 10, 1, 30),
        range('cote', 'Côté du voisinage (%)', 50, 5, 95),
      ],
      calcul: dimension,
    },
  },
  {
    id: 'ml-biais-variance',
    titre: 'Dilemme biais-variance',
    situation: 'Comprendre comment l’erreur change quand le modèle apprend plus ou moins des données.',
    mots: [
      'surapprentissage',
      'sous-apprentissage',
      'erreur quadratique',
      'complexité',
      'shrinkage',
      'biais',
      'variance',
      'généralisation',
    ],
    resume:
      'Pour l’erreur quadratique, le biais mesure l’écart de la prédiction moyenne à la cible, et la variance mesure les fluctuations des prédictions entre jeux d’apprentissage. Le bruit de la nouvelle observation s’ajoute à ces deux erreurs.',
    formule:
      'E[(Y − f̂)²] = (E[f̂] − f)² + Var(f̂) + σ², pour un nouveau Y de moyenne f et de variance σ², indépendant de l’apprentissage.',
    etapes: [
      'Sur des données indépendantes de moyenne θ = 2 et d’écart-type σ = 3, prenez n = 4 et prédisez par a fois la moyenne du jeu d’apprentissage.',
      'Avec a = 0,5, la prédiction moyenne est 1. Le biais vaut −1 et son carré vaut 1. Sa variance vaut 0,5² × 9/4 = 0,5625.',
      'Pour une nouvelle observation, l’erreur quadratique moyenne vaut 1 + 0,5625 + 9 = 10,5625. Avec a = 1, elle vaut 11,25 malgré un biais nul. Si l’on connaissait θ, le meilleur a serait 4/(4 + 2,25) = 0,64.',
    ],
    limite:
      'Au même point de prédiction, les moyennes portent sur des entraînements répétés et sur la nouvelle observation. La somme simple vaut pour la perte quadratique et une cible indépendante. La forme de la courbe dépend de la procédure, des données et de la famille de modèles.',
    fait: 'Geman, Bienenstock et Doursat ont présenté en 1992 la décomposition dans le cadre de la régression non paramétrique et l’ont illustrée par des expériences sur des données artificielles et des chiffres manuscrits.',
    refs: ['ml-geman'],
    liens: ['ml-knn', 'ml-ensembles', 'dl-generalisation', 'ml-validation', 'prob-esperance'],
    atelier: {
      champs: [
        range('a', 'Part de la moyenne utilisée (%)', 50, 0, 100),
        range('theta', 'Moyenne réelle θ', 2, 0, 5, 0.1),
        range('n', 'Taille du jeu d’apprentissage n', 4, 1, 100),
        range('sigma', 'Écart-type des observations σ', 3, 0.1, 6, 0.1),
      ],
      calcul: biaisVariance,
    },
  },
  {
    id: 'ml-ensembles',
    titre: 'Forêts aléatoires et boosting',
    situation: 'Comparer des arbres entraînés en parallèle à des arbres qui se corrigent successivement.',
    mots: [
      'random forest',
      'gradient boosting',
      'bagging',
      'bootstrap',
      'arbres',
      'XGBoost',
      'LightGBM',
      'CatBoost',
    ],
    resume:
      'La forêt aléatoire combine des arbres qui diffèrent par leurs données et les variables candidates aux divisions. Le boosting ajoute des arbres qui descendent le gradient de la perte courante.',
    formule:
      'Forêt : Var(moyenne) = σ²[ρ + (1−ρ)/m] si les m prédictions ont variance σ² et corrélation commune ρ. Boosting : Fₘ = Fₘ₋₁ + ν hₘ.',
    etapes: [
      'Pour 10 arbres de variance 1 et de corrélation 0,2, la moyenne a une variance de 0,2 + 0,8/10 = 0,28.',
      'Dans un exemple distinct de boosting quadratique, la cible vaut 10, la prédiction initiale vaut 0, et ν = 0,2.',
      'Si chaque nouvel arbre prédit exactement le résidu de ce point, la première prédiction vaut 2 et la suivante 2 + 0,2 × 8 = 3,6. En pratique les arbres approximent les résidus de plusieurs points.',
    ],
    limite:
      'La corrélation constante est une hypothèse illustrative. Comparer les modèles sur les mêmes plis avec une métrique liée à l’usage. Régler la profondeur, le taux d’apprentissage et le nombre d’itérations du boosting sur validation.',
    fait: 'Breiman a lié dans son article de 2001 l’erreur de généralisation d’une forêt à la force des arbres et à leur corrélation. Friedman a formulé la même année le boosting comme descente du gradient dans l’espace des fonctions.',
    refs: ['ml-breiman', 'ml-friedman'],
    liens: ['ml-biais-variance', 'ml-permutation', 'ml-shap'],
    atelier: {
      champs: [
        range('arbres', 'Nombre d’arbres de la forêt', 10, 1, 100),
        range('correlation', 'Corrélation entre prédictions (%)', 20, 0, 100),
        range('taux', 'Taux d’apprentissage du boosting (%)', 20, 1, 100),
        range('iterations', 'Étapes du boosting', 2, 1, 40),
      ],
      calcul: ensembles,
    },
  },
];
