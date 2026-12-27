import { fmt, pct, petrole, laiton, pale, range, select, svg, txt, rect, grille } from './figures.mjs';

const filtres = {
  vertical: [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ],
  horizontal: [
    [-1, -2, -1],
    [0, 0, 0],
    [1, 2, 1],
  ],
  lissage: [
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
  ],
};

export function convolution({ position, orientation, filtre, pas }) {
  const kernel = filtres[filtre];
  const image = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 5 }, (_, x) => +((orientation === 'vertical' ? x : y) + 1 >= position)),
  );
  const cote = Math.floor((5 - 3) / pas) + 1;
  const carte = Array.from({ length: cote }, (_, y) =>
    Array.from({ length: cote }, (_, x) =>
      kernel.reduce(
        (somme, rang, j) =>
          somme + rang.reduce((total, poids, i) => total + poids * image[y * pas + j][x * pas + i], 0),
        0,
      ),
    ),
  );
  const maximum = Math.max(...carte.flat().map(Math.abs));
  const figure = svg(
    'Une image de cinq pixels de côté, le noyau trois par trois, et la carte calculée.',
    txt(21, 27, 'Image 5 × 5') +
      txt(181, 27, 'Noyau 3 × 3') +
      txt(414, 27, 'Carte calculée', 'end') +
      grille(image, 21, 44, 26) +
      grille(kernel, 181, 44, 29, 2) +
      grille(carte, 313, 44, 29, Math.max(1, maximum)) +
      txt(21, 205, '0 et 1 : valeurs des pixels'),
    420,
    218,
  );
  return {
    resultats: [
      ['Taille de la sortie', `${cote} × ${cote}`],
      ['Première valeur (haut gauche)', fmt(carte[0][0])],
      ['Valeur absolue maximale', fmt(maximum)],
      ['Carte (ligne par ligne)', carte.map((r) => r.map(fmt).join(' · ')).join(' / ')],
    ],
    lecture:
      'Le même noyau donne un nombre en chaque position autorisée. Un filtre de bord répond surtout quand son orientation correspond à la transition de l’image.',
    figure,
  };
}

export function vision({ dx, dy, largeur, hauteur, seuil }) {
  const a = { x: 0, y: 0, w: 6, h: 4 };
  const b = { x: dx, y: dy, w: largeur, h: hauteur };
  const gauche = Math.max(a.x, b.x);
  const haut = Math.max(a.y, b.y);
  const bas = Math.min(a.y + a.h, b.y + b.h);
  const droite = Math.min(a.x + a.w, b.x + b.w);
  const iw = Math.max(0, droite - gauche);
  const ih = Math.max(0, bas - haut);
  const intersection = iw * ih;
  const union = a.w * a.h + b.w * b.h - intersection;
  const iou = intersection / union;
  const qualifie = iou >= seuil / 100;
  const unite = 10.5;
  const x = (n) => 165 + unite * n;
  const y = (n) => 78 + unite * n;
  const boite = (r, couleur, tirets) =>
    `<rect x="${x(r.x)}" y="${y(r.y)}" width="${unite * r.w}" height="${unite * r.h}" fill="${couleur}" fill-opacity="0.13" stroke="${couleur}" stroke-width="2" stroke-dasharray="${tirets}"/>`;
  const figure = svg(
    'Rectangles vérité et prédiction, avec la surface commune mise en évidence.',
    boite(a, petrole, '') +
      boite(b, laiton, '5 3') +
      (intersection ? rect(x(gauche), y(haut), unite * iw, unite * ih, petrole, 'none', 0.25) : '') +
      txt(20, 25, 'Vérité (trait plein) · prédiction (pointillés)') +
      txt(20, 210, `Intersection : ${fmt(intersection)} unités²`) +
      txt(400, 210, `Union : ${fmt(union)} unités²`, 'end'),
    420,
    227,
  );
  return {
    resultats: [
      ['Aire de recouvrement', fmt(intersection)],
      ['Aire d’union', fmt(union)],
      ['IoU', pct(iou)],
      ['Coefficient de Dice', pct((2 * intersection) / (a.w * a.h + b.w * b.h))],
      ['Critère spatial au seuil choisi', qualifie ? 'Satisfait' : 'Non satisfait'],
    ],
    lecture: qualifie
      ? 'La prédiction franchit le seuil de recouvrement. Le protocole de détection doit aussi vérifier sa classe et résoudre les appariements multiples.'
      : 'La prédiction reste sous le seuil de recouvrement. Pour un bilan complet, évaluez les détections classées par score sur un jeu d’images.',
    figure,
  };
}

const cartesActivation = [
  [
    [2, 0],
    [1, 1],
  ],
  [
    [0, 2],
    [1, 0],
  ],
];
const gradients = {
  a: [
    [2, 0, 1, 1],
    [-1, -1, 0, 0],
  ],
  b: [
    [0, -2, 0, 0],
    [3, 0, 1, 0],
  ],
};

export function gradcam({ classe, echelle }) {
  const poids = gradients[classe].map(
    (gradient) => gradient.reduce((somme, v) => somme + v * echelle, 0) / gradient.length,
  );
  const brute = cartesActivation[0].map((rang, i) =>
    rang.map((_, j) => cartesActivation.reduce((total, carte, k) => total + poids[k] * carte[i][j], 0)),
  );
  const cam = brute.map((rang) => rang.map((v) => Math.max(0, v)));
  const maximum = Math.max(...cam.flat()) || 1;
  const figure = svg(
    'Deux cartes d’activation et leur combinaison pondérée après écrêtage des valeurs négatives.',
    txt(24, 27, 'Canal A₁') +
      txt(155, 27, 'Canal A₂') +
      txt(285, 27, 'Carte Grad-CAM') +
      grille(cartesActivation[0], 24, 45, 37, 2) +
      grille(cartesActivation[1], 155, 45, 37, 2) +
      grille(cam, 285, 45, 37, maximum) +
      txt(24, 148, `Poids : ${fmt(poids[0])}`) +
      txt(155, 148, `Poids : ${fmt(poids[1])}`) +
      txt(285, 148, 'Partie positive'),
    420,
    172,
  );
  return {
    resultats: [
      ['Poids du canal A₁', fmt(poids[0])],
      ['Poids du canal A₂', fmt(poids[1])],
      ['Combinaison brute', brute.map((r) => r.map(fmt).join(' · ')).join(' / ')],
      ['Carte après ReLU', cam.map((r) => r.map(fmt).join(' · ')).join(' / ')],
    ],
    lecture:
      'Changez la classe pour modifier les gradients et observer quelles régions s’activent. L’échelle de couleur s’adapte à la carte, et les chiffres permettent de comparer les scores bruts.',
    figure,
  };
}

export const fichesVision = [
  {
    id: 'dl-convolution',
    titre: 'Convolutions et vision',
    situation: 'Voir comment un noyau détecte une transition dans une image.',
    mots: [
      'CNN',
      'ConvNet',
      'noyau',
      'filtre Sobel',
      'stride',
      'padding',
      'champ réceptif',
      'pooling',
      'vision',
    ],
    resume:
      'Une couche convolutive applique les mêmes poids à des voisinages différents de l’image. Pour un canal de sortie, chaque valeur combine les pixels des canaux d’entrée dans une fenêtre locale.',
    formule: 'Y[i,j] = Σᵤ Σᵥ K[u,v] X[i·s+u,j·s+v]. Sans remplissage, taille = ⌊(N−k)/s⌋ + 1.',
    etapes: [
      'Pour cinq colonnes de pixels [0, 0, 1, 1, 1], répétées sur chaque ligne, le premier patch 3 × 3 contient la transition verticale.',
      'Le filtre vertical de Sobel a une première colonne [−1, −2, −1] et une dernière [1, 2, 1]. Les trois lignes du patch donnent 1 + 2 + 1 = 4 au premier pixel de sortie.',
      'Avec un pas de 1, la sortie est de 3 × 3 et chaque ligne vaut [4, 4, 0]. Avec un pas de 2, elle est de 2 × 2 et chaque ligne vaut [4, 0].',
    ],
    limite:
      'L’atelier montre la corrélation croisée couramment appelée convolution dans les réseaux. Le filtre est fixé à la main. En apprentissage, les poids se règlent sur les données. Le remplissage et le pas changent le champ observé et la résolution de sortie.',
    fait: 'LeCun et ses collègues ont en 1998 comparé plusieurs méthodes de reconnaissance de chiffres manuscrits et décrit un système de lecture de chèques fondé sur des réseaux convolutifs.',
    refs: ['dl-lecun-ieee'],
    liens: ['dl-reseau', 'dl-evaluation-vision', 'dl-gradcam'],
    atelier: {
      champs: [
        select('orientation', 'Bord de l’image', 'vertical', [
          ['vertical', 'Vertical'],
          ['horizontal', 'Horizontal'],
        ]),
        range('position', 'Première colonne ou ligne à 1', 3, 2, 5),
        select('filtre', 'Type de noyau', 'vertical', [
          ['vertical', 'Sobel vertical'],
          ['horizontal', 'Sobel horizontal'],
          ['lissage', 'Moyenne locale'],
        ]),
        range('pas', 'Pas de déplacement', 1, 1, 2),
      ],
      calcul: convolution,
    },
  },
  {
    id: 'dl-evaluation-vision',
    titre: 'Évaluer un détecteur d’objets',
    situation: 'Vérifier si une boîte localise correctement l’objet et comprendre le score moyen.',
    mots: [
      'IoU',
      'intersection sur union',
      'mAP',
      'AP50',
      'AP75',
      'segmentation',
      'coefficient Dice',
      'localisation',
      'object detection',
    ],
    resume:
      'L’IoU divise le recouvrement par l’union des surfaces. Un protocole de détection combine cette mesure spatiale avec le score de confiance, les classes et l’appariement des détections aux objets.',
    formule: 'IoU = |A∩B| / |A∪B|. Dice = 2|A∩B|/(|A|+|B|).',
    etapes: [
      'Dessinez une vérité de 6 × 4 et une prédiction de 6 × 4 décalée de deux unités à droite. Les deux boîtes ont chacune une aire de 24.',
      'Leur partie commune mesure 4 × 4 = 16. L’union vaut 24 + 24 − 16 = 32 et l’IoU vaut 16/32 = 0,5.',
      'Le critère spatial est satisfait à 0,50. Pour un ensemble d’images, appariez par classe selon le protocole et classez les détections par score pour calculer précision, rappel et AP.',
    ],
    limite:
      'Indiquez le jeu de données, les catégories, la convention d’appariement et les seuils. En segmentation, le déséquilibre de surface et l’agrégation des classes changent aussi le sens d’un score moyen. La classification d’image entière ne requiert pas de boîte.',
    fait: 'Le protocole officiel COCO fait notamment la moyenne de l’AP sur dix seuils d’IoU de 0,50 à 0,95, par pas de 0,05, ce qui combine plusieurs exigences de localisation.',
    refs: ['dl-coco-eval', 'dl-coco'],
    liens: ['dl-convolution', 'ml-mesures', 'dl-gradcam'],
    atelier: {
      champs: [
        range('dx', 'Décalage horizontal', 2, -5, 6, 0.5),
        range('dy', 'Décalage vertical', 0, -4, 5, 0.5),
        range('largeur', 'Largeur de la prédiction', 6, 1, 8, 0.5),
        range('hauteur', 'Hauteur de la prédiction', 4, 1, 6, 0.5),
        range('seuil', 'IoU minimale (%)', 50, 0, 100, 5),
      ],
      calcul: vision,
    },
  },
  {
    id: 'dl-gradcam',
    titre: 'Grad-CAM',
    situation: 'Localiser les régions qui appuient le score d’une classe dans un réseau de vision.',
    mots: ['Grad-CAM', 'carte de chaleur', 'explicabilité', 'saillance', 'logit', 'activation map'],
    resume:
      'Grad-CAM transforme le gradient d’un score de classe en un poids par canal convolutif. La somme des cartes de canal pondérées, rectifiée, montre les régions associées à des contributions positives à ce score.',
    formule:
      'αₖ = moyenneᵢⱼ(∂s_c/∂Aₖᵢⱼ). Grad-CAM = ReLU(Σₖ αₖ Aₖ). s_c est le score de la classe avant softmax, et A les cartes d’une couche convolutive, en général la dernière.',
    etapes: [
      'Pour la classe A, les quatre gradients de A₁ valent [2, 0, 1, 1], ceux de A₂ valent [−1, −1, 0, 0]. Les poids moyens sont 1 et −0,5.',
      'Au coin supérieur gauche, les activations sont 2 et 0 : 1 × 2 − 0,5 × 0 = 2. À droite, elles sont 0 et 2 : la combinaison donne −1.',
      'Après ReLU, la carte vaut [2, 0] sur la première ligne et [0,5, 1] sur la seconde. La résolution réelle est celle de la couche, même si on agrandit la carte.',
    ],
    limite:
      'Le résultat dépend du score cible, de la couche et de la procédure d’agrandissement. Vérifiez la sensibilité de la carte au modèle et aux données, par exemple avec des contrôles de randomisation. Une zone mise en évidence peut servir à formuler une hypothèse à tester.',
    fait: 'Selvaraju et ses collègues ont présenté Grad-CAM à l’ICCV en 2017 pour plusieurs tâches, dont la classification d’images, la génération de légendes et les questions-réponses visuelles.',
    refs: ['dl-selvaraju', 'dl-adebayo'],
    liens: ['dl-convolution', 'dl-gradients-integres', 'ml-shap'],
    atelier: {
      champs: [
        select('classe', 'Classe cible', 'a', [
          ['a', 'Classe A'],
          ['b', 'Classe B'],
        ]),
        range('echelle', 'Multiplicateur des gradients', 1, 0, 3, 0.1),
      ],
      calcul: gradcam,
    },
  },
];
