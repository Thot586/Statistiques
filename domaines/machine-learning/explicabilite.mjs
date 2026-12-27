import { fmt, petrole, laiton, range, select, svg, txt, point, line, rect, graphique } from './figures.mjs';

export function shap({ signeX, signeZ, correlation, regle }) {
  const x = Number(signeX);
  const z = Number(signeZ);
  const rho = correlation / 100;
  const modele = (a, b) => 2 * a + b + 2 * a * b;
  const base = 2 * rho;
  const vX = regle === 'conditionnelle' ? modele(x, rho * x) : modele(x, 0);
  const vZ = regle === 'conditionnelle' ? modele(rho * z, z) : modele(0, z);
  const prediction = modele(x, z);
  const phiX = (vX - base + (prediction - vZ)) / 2;
  const phiZ = (vZ - base + (prediction - vX)) / 2;
  const xpx = (v) => 258 + 22 * v;
  const barres = [
    ['Référence', 0, base],
    ['Contribution X', base, base + phiX],
    ['Contribution Z', base + phiX, prediction],
    ['Prédiction', 0, prediction],
  ];
  const figure = svg(
    'Cascade SHAP. Les contributions de X et Z relient le score de référence à la prédiction.',
    line(xpx(0), 25, xpx(0), 181, 'currentColor', 1, '4 3') +
      barres
        .map(([titre, debut, fin], i) => {
          const y = 33 + i * 36;
          return (
            txt(124, y + 15, titre, 'end') +
            rect(
              xpx(Math.min(debut, fin)),
              y,
              22 * Math.abs(fin - debut),
              20,
              fin >= debut ? petrole : laiton,
            ) +
            txt(412, y + 15, fmt(fin - debut), 'end')
          );
        })
        .join('') +
      [-5, -2.5, 0, 2.5, 5].map((v) => txt(xpx(v), 202, fmt(v), 'middle')).join('') +
      txt(412, 224, 'Score du modèle', 'end'),
  );
  return {
    resultats: [
      ['Score de référence E[f(X,Z)]', fmt(base)],
      ['Score avec X fixé seul', fmt(vX)],
      ['Score avec Z fixé seul', fmt(vZ)],
      ['Contribution SHAP de X', fmt(phiX)],
      ['Contribution SHAP de Z', fmt(phiZ)],
      ['Prédiction locale', fmt(prediction)],
    ],
    lecture:
      'Les contributions s’ajoutent au score de référence pour retrouver exactement la prédiction. Avec des variables corrélées, changer la définition des variables absentes peut changer le partage.',
    figure,
  };
}

export function permutation({ poids }) {
  const a = poids / 100;
  const x = [-1, -1, 1, 1];
  const modele = (x1, x2) => a * x1 + (1 - a) * x2;
  const erreurAttendue = (permuter) =>
    x.reduce(
      (somme, y) =>
        somme +
        x.reduce((sousTotal, remplace) => {
          const prediction = modele(permuter !== 'z' ? remplace : y, permuter !== 'x' ? remplace : y);
          return sousTotal + (prediction - y) ** 2;
        }, 0),
      0,
    ) /
    x.length ** 2;
  const barres = [
    ['X seul', erreurAttendue('x')],
    ['Z seul', erreurAttendue('z')],
    ['X et Z ensemble', erreurAttendue('ensemble')],
  ];
  const figure = svg(
    'Augmentation de la perte quadratique moyenne pour chaque permutation.',
    txt(150, 25, 'Hausse de la perte quadratique') +
      barres
        .map(([nom, valeur], i) => {
          const y = 43 + 34 * i;
          return (
            txt(140, y + 14, nom, 'end') +
            rect(150, y, 96 * valeur, 20, i === 2 ? laiton : petrole) +
            txt(160 + 96 * valeur, y + 14, fmt(valeur))
          );
        })
        .join('') +
      line(150, 152, 342, 152) +
      [0, 0.5, 1, 1.5, 2].map((v) => txt(150 + 96 * v, 173, fmt(v), 'middle')).join(''),
    420,
    190,
  );
  return {
    resultats: [
      ['Perte de référence', '0'],
      ...barres.map(([nom, valeur]) => [`Hausse pour ${nom}`, fmt(valeur)]),
    ],
    lecture:
      'Le modèle voit deux copies du même signal. La permutation conjointe utilise le même déplacement pour les deux colonnes et conserve leur lien.',
    figure,
  };
}

export function ale({ correlation, valeur }) {
  const rho = correlation / 100;
  const effet = (x) => (rho * (x ** 2 - 1 / 3)) / 2;
  const courbe = Array.from({ length: 41 }, (_, i) => {
    const x = (i - 20) / 20;
    return [x, effet(x)];
  });
  const figure = graphique({
    titre:
      'PDP et ALE centrées quand la pente locale de la prédiction varie avec la dépendance des variables.',
    xNom: 'Valeur de X',
    yNom: 'Effet du modèle centré',
    xDomaine: [-1, 1],
    yDomaine: [-0.38, 0.38],
    xGraduations: [-1, -0.5, 0, 0.5, 1],
    yGraduations: [-0.3, -0.15, 0, 0.15, 0.3],
    series: [
      { points: courbe },
      {
        points: [
          [-1, 0],
          [1, 0],
        ],
        couleur: laiton,
        tirets: '7 4',
      },
    ],
    annotations: (x, y) =>
      point(x(valeur), y(effet(valeur))) + txt(67, 45, 'ALE (plein)') + txt(200, 45, 'PDP (pointillés)'),
  });
  return {
    resultats: [
      ['PDP à cette valeur de X', '0'],
      ['ALE centrée à cette valeur de X', fmt(effet(valeur))],
      ['Variation locale moyenne à cette valeur', fmt(rho * valeur)],
    ],
    lecture:
      'La PDP fait varier X en conservant la distribution marginale de Z. L’ALE cumule les variations de la prédiction près des combinaisons observées.',
    figure,
  };
}

export const fichesExplicabilite = [
  {
    id: 'ml-shap',
    titre: 'Attributions SHAP',
    situation: 'Décomposer la prédiction d’un cas en contributions de variables.',
    mots: [
      'Shapley',
      'explicabilité',
      'explication locale',
      'coalition',
      'TreeSHAP',
      'KernelSHAP',
      'waterfall',
    ],
    resume:
      'SHAP répartit l’écart entre une prédiction et un score de référence. Une contribution de Shapley est la moyenne pondérée des changements du score quand on ajoute la variable à différents ensembles de variables déjà connues.',
    formule:
      'Avec deux variables, v(S) étant le score moyen quand les variables de S sont fixées : φₓ = [(v({X}) − v(∅)) + (v({X,Z}) − v({Z}))]/2. Score = v(∅) + φₓ + φ𝓏.',
    etapes: [
      'Pour f(x,z) = 2x + z + 2xz, des variables indépendantes valant ±1 de moyenne zéro et un cas (1, −1), le score de référence vaut 0.',
      'Fixer X seul donne 2. Fixer Z seul donne −1. Fixer les deux donne f(1, −1) = −1.',
      'La contribution de X vaut [(2−0) + (−1−(−1))]/2 = 1. Celle de Z vaut −2. Les deux contributions reconstituent le score −1 à partir de la référence.',
    ],
    limite:
      'Choisissez et documentez la population de référence, l’échelle de sortie (score, log-odds ou probabilité) et la stratégie pour les variables absentes. Une attribution explique les sorties du modèle sous ces choix. Pour une question causale, il faut une identification et des hypothèses supplémentaires.',
    fait: 'Lundberg et Lee ont introduit en 2017 un cadre reliant plusieurs méthodes d’attribution locale. Ils y caractérisent une solution additive unique sous leurs propriétés d’exactitude locale, de traitement des entrées absentes et de cohérence.',
    refs: ['ml-lundberg'],
    liens: ['ml-permutation', 'ml-ale', 'dl-gradients-integres', 'dl-gradcam'],
    atelier: {
      champs: [
        select('signeX', 'Valeur de X', '1', [
          ['1', '+1'],
          ['-1', '−1'],
        ]),
        select('signeZ', 'Valeur de Z', '-1', [
          ['1', '+1'],
          ['-1', '−1'],
        ]),
        range('correlation', 'Corrélation X–Z (%)', 0, -90, 90, 5),
        select('regle', 'Distribution des variables non fixées', 'marginale', [
          ['marginale', 'Marginale'],
          ['conditionnelle', 'Conditionnelle'],
        ]),
      ],
      calcul: shap,
    },
  },
  {
    id: 'ml-permutation',
    titre: 'Importance par permutation',
    situation: 'Mesurer combien le score d’un modèle dépend d’une variable ou d’un bloc.',
    mots: [
      'PFI',
      'permutation feature importance',
      'dépendance du modèle',
      'importance globale',
      'corrélation',
      'variables redondantes',
    ],
    resume:
      'Mesurez un score sur un jeu de validation, puis mélangez une colonne et remesurez le même score avec le modèle déjà entraîné. Répétez les mélanges, et testez ensemble les variables redondantes quand le bloc est l’objet de la question.',
    formule:
      'Importance pour une perte L = moyenne[L(mélange) − L(référence)]. Pour un score à maximiser, prenez la baisse du score.',
    etapes: [
      'Prenez quatre cas de cible y = −1, −1, +1, +1, et des copies X = Z = y. Le modèle f = (X+Z)/2 les prédit exactement.',
      'Après permutation de X seul, X vaut le signe opposé à Z avec probabilité 1/2. Le modèle donne alors 0 au lieu de ±1. La hausse de perte quadratique attendue est 0,5.',
      'Permutez X et Z ensemble en les gardant identiques. Une inversion change la prédiction de deux unités, pour une hausse attendue de 0,5 × 2² = 2.',
    ],
    limite:
      'Une permutation marginale peut créer des combinaisons absentes des données. Décrivez le schéma (individuel, groupé ou conditionnel), le score et la population. Un résultat près de zéro peut provenir d’un substitut corrélé ou d’un modèle peu performant.',
    fait: 'Dans la forêt de Breiman, on mélange la variable chez les cas hors sac de chaque arbre, puis on mesure l’erreur du vote de ces arbres. La variante sur un jeu distinct s’applique aussi à des modèles autres que les forêts.',
    refs: ['ml-breiman', 'ml-permutation-doc'],
    liens: ['ml-shap', 'ml-ale', 'ml-ensembles', 'ml-validation'],
    atelier: { champs: [range('poids', 'Poids de X dans le modèle (%)', 50, 0, 100)], calcul: permutation },
  },
  {
    id: 'ml-ale',
    titre: 'Dépendance partielle (PDP) et ALE',
    situation: 'Voir comment une variable continue modifie en moyenne la sortie du modèle.',
    mots: ['PDP', 'partial dependence plot', 'ALE', 'accumulated local effects', 'ICE', 'effet global'],
    resume:
      'La PDP fait la moyenne des prédictions après avoir fixé une variable. L’ALE fait la moyenne des différences locales près des valeurs observées, les cumule puis recentre la courbe. Comparez les deux quand les variables sont dépendantes.',
    formule:
      'PDP(x) = E_Z[f(x,Z)]. ALE(x) = ∫ E[∂f(t,Z)/∂t | X=t] dt puis centrage sur la distribution observée de X.',
    etapes: [
      'Prenez un modèle f(x,z) = xz et une variable X uniforme sur [−1, 1]. Supposons Z = 0,8X + ε de bruit indépendant centré.',
      'Comme E[Z] = 0, la PDP vaut 0 à tous les x. La pente locale du modèle pour X est Z, de moyenne conditionnelle 0,8x.',
      'En intégrant la pente et en centrant, on obtient ALE(x) = 0,4(x²−1/3), car E[X²] = 1/3. À x = 1, l’ALE vaut environ 0,267.',
    ],
    limite:
      'En pratique, l’ALE est estimée par différences finies dans des intervalles assez peuplés. La PDP peut évaluer des points éloignés de la distribution. Les courbes ICE montrent les variations individuelles que les moyennes masquent. Toute lecture causale exige des hypothèses dédiées.',
    fait: 'Apley et Zhu montrent que la dépendance partielle peut extrapoler loin des données lorsque les prédicteurs sont corrélés. Ils proposent l’ALE et l’illustrent sur des modèles et données simulés et observés.',
    refs: ['ml-apley'],
    liens: ['ml-shap', 'ml-permutation'],
    atelier: {
      champs: [
        range('correlation', 'Pente de Z en fonction de X (%)', 80, -100, 100),
        range('valeur', 'Valeur de X', 1, -1, 1, 0.05),
      ],
      calcul: ale,
    },
  },
];
