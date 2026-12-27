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
  point,
  line,
  rect,
  graphique,
} from './figures.mjs';

export function validation({ observations, entrainement }) {
  const partApprentissage = entrainement / 100;
  const probabilite = 1 - (1 - partApprentissage) ** (observations - 1);
  const x = (n) => 105 + 2.6 * n;
  const figure = svg(
    'Part des lignes test dont le groupe apparaît aussi dans l’apprentissage.',
    txt(105, 27, 'Groupe déjà vu parmi les lignes test') +
      txt(96, 68, 'Par ligne', 'end') +
      rect(105, 51, 260, 23, pale) +
      rect(105, 51, 260 * probabilite, 23, petrole) +
      txt(372, 68, pct(probabilite)) +
      txt(96, 106, 'Par groupe', 'end') +
      rect(105, 90, 260, 23, pale) +
      txt(372, 106, '0 %') +
      [0, 25, 50, 75, 100]
        .map((n) => line(x(n), 128, x(n), 133) + txt(x(n), 151, n + ' %', 'middle'))
        .join('') +
      line(105, 128, 365, 128),
    440,
    165,
  );
  return {
    resultats: [
      ['Groupe déjà vu si tirage par ligne', pct(probabilite)],
      ['Groupe déjà vu si tirage par groupe', '0 %'],
    ],
    lecture:
      'Le calcul est conditionné par une ligne placée dans le test. Le découpage par groupe place toutes les lignes d’une même personne ou entité dans le même lot.',
    figure,
  };
}

const scores = [
  [95, 1],
  [90, 0],
  [85, 1],
  [80, 0],
  [75, 0],
  [70, 1],
  [65, 0],
  [60, 0],
  [55, 1],
  [50, 0],
  [45, 0],
  [40, 0],
  [35, 0],
  [30, 0],
  [25, 0],
  [20, 0],
];
const positifs = scores.filter(([, classe]) => classe === 1).length;
const negatifs = scores.length - positifs;

function confusion(seuil) {
  const selection = scores.filter(([score]) => score >= seuil);
  const vp = selection.filter(([, y]) => y === 1).length;
  return { vp, fp: selection.length - vp, fn: positifs - vp, vn: negatifs - (selection.length - vp) };
}

export function mesures({ seuil, courbe }) {
  const { vp, fp, fn, vn } = confusion(seuil);
  const precision = vp / (vp + fp);
  const rappel = vp / positifs;
  const fpr = fp / negatifs;
  const points = [Infinity, ...scores.map(([s]) => s)].map((s) => {
    const { vp, fp } = confusion(s);
    return { rappel: vp / positifs, precision: vp + fp === 0 ? 1 : vp / (vp + fp), fpr: fp / negatifs };
  });
  const ap = points.slice(1).reduce((somme, p, i) => somme + (p.rappel - points[i].rappel) * p.precision, 0);
  const auc = points
    .slice(1)
    .reduce((somme, p, i) => somme + ((p.fpr - points[i].fpr) * (p.rappel + points[i].rappel)) / 2, 0);
  const roc = courbe === 'roc';
  const traces = roc
    ? points.map((p) => [p.fpr, p.rappel])
    : points.slice(1).flatMap((p, i) => [
        [points[i].rappel, p.precision],
        [p.rappel, p.precision],
      ]);
  const pointActuel = roc ? [fpr, rappel] : [rappel, precision];
  const base = roc
    ? [
        [0, 0],
        [1, 1],
      ]
    : [
        [0, positifs / scores.length],
        [1, positifs / scores.length],
      ];
  const figure = graphique({
    titre: roc
      ? 'Courbe ROC et diagonale de référence. Le point marque le seuil choisi.'
      : 'Courbe précision-rappel et prévalence de référence. Le point marque le seuil choisi si la précision est définie.',
    xNom: roc ? 'Taux de faux positifs' : 'Rappel',
    yNom: roc ? 'Rappel' : 'Précision',
    xDomaine: [0, 1],
    yDomaine: [0, 1],
    xGraduations: [0, 0.25, 0.5, 0.75, 1],
    yGraduations: [0, 0.25, 0.5, 0.75, 1],
    series: [{ points: base, couleur: laiton, tirets: '7 4' }, { points: traces }],
    annotations: (x, y) =>
      Number.isFinite(pointActuel[1]) ? point(x(pointActuel[0]), y(pointActuel[1]), laiton, 6) : '',
  });
  return {
    resultats: [
      ['Vrais positifs (VP)', fmt(vp)],
      ['Faux positifs (FP)', fmt(fp)],
      ['Faux négatifs (FN)', fmt(fn)],
      ['Vrais négatifs (VN)', fmt(vn)],
      ['Précision', pct(precision)],
      ['Rappel', pct(rappel)],
      ['Spécificité', pct(vn / negatifs)],
      ['Exactitude', pct((vp + vn) / scores.length)],
      ['F1', pct((2 * vp) / (2 * vp + fp + fn))],
      ['Aire sous ROC (AUROC)', fmt(auc)],
      ['Précision moyenne (AP)', fmt(ap)],
    ],
    lecture:
      vp + fp === 0
        ? 'Ce seuil ne signale aucun positif. La précision est indéfinie et le rappel vaut zéro.'
        : 'Le seuil change les quatre cases et les indicateurs calculés à ce point. L’AUROC et la précision moyenne résument le classement complet.',
    figure,
  };
}

export function calibration({ temperature }) {
  const groupes = [
    [0.1, 3, 20],
    [0.5, 20, 40],
    [0.9, 32, 40],
  ];
  const calibres = groupes.map(([p, positifs, total]) => {
    const proba = 1 / (1 + Math.exp(-Math.log(p / (1 - p)) / temperature));
    return { proba, positifs, total, observe: positifs / total };
  });
  const poids = calibres.reduce((somme, g) => somme + g.total, 0);
  const ecart = calibres.reduce((somme, g) => somme + g.total * Math.abs(g.observe - g.proba), 0) / poids;
  const brier =
    calibres.reduce(
      (somme, g) => somme + g.positifs * (1 - g.proba) ** 2 + (g.total - g.positifs) * g.proba ** 2,
      0,
    ) / poids;
  const figure = graphique({
    titre:
      'Diagramme de fiabilité. L’axe horizontal donne la probabilité annoncée et l’axe vertical la fréquence observée.',
    xNom: 'Probabilité annoncée',
    yNom: 'Fréquence observée',
    xDomaine: [0, 1],
    yDomaine: [0, 1],
    xGraduations: [0, 0.25, 0.5, 0.75, 1],
    yGraduations: [0, 0.25, 0.5, 0.75, 1],
    series: [
      {
        points: [
          [0, 0],
          [1, 1],
        ],
        tirets: '7 4',
        couleur: laiton,
      },
    ],
    annotations: (x, y) =>
      calibres
        .map(
          (g) =>
            point(x(g.proba), y(g.observe), petrole, 6) +
            txt(x(g.proba) + 8, y(g.observe) + 19, `n = ${g.total}`),
        )
        .join(''),
  });
  return {
    resultats: [
      ...calibres.map((g) => [
        `Groupe de ${g.total} observations (${g.positifs} positives)`,
        `${pct(g.proba)} prédit · ${pct(g.observe)} observé`,
      ]),
      ['Écart absolu pondéré (3 groupes fixes)', pct(ecart)],
      ['Score de Brier', fmt(brier)],
    ],
    lecture:
      'La diagonale représente l’accord des probabilités et des fréquences. Une température supérieure à 1 rapproche les scores de 0,5 et conserve leur ordre.',
    figure,
  };
}

const politiques = {
  severe: { rappel: 0.6, fpr: 0.003, titre: 'Seuil exigeant' },
  large: { rappel: 0.8, fpr: 0.02, titre: 'Seuil large' },
};

export function fraude({ taux, selection, cout, perte, budget }) {
  const n = 100000;
  const p = taux / 100;
  const politiquesEvaluees = Object.entries(politiques).map(([id, modele]) => {
    const vp = n * p * modele.rappel;
    const fp = n * (1 - p) * modele.fpr;
    const fn = n * p - vp;
    return { id, ...modele, vp, fp, fn, alertes: vp + fp, valeur: vp * perte - (vp + fp) * cout };
  });
  const choix = politiquesEvaluees.find((politique) => politique.id === selection);
  const rapport = 208 / Math.max(budget, ...politiquesEvaluees.map((politique) => politique.alertes));
  const trait = 173 + budget * rapport;
  // Le nombre passe après le trait de capacité quand celui-ci tomberait dessus.
  const placeDuNombre = (fin) => (trait > fin - 2 && trait < fin + 72 ? trait + 8 : fin + 8);
  const figure = svg(
    'Les deux politiques et la capacité de revue, comparées en nombre d’alertes attendues.',
    txt(173, 25, 'Alertes pour 100 000 transactions') +
      politiquesEvaluees
        .map((m, i) => {
          const y = 44 + 48 * i;
          return (
            txt(161, y + 15, m.titre, 'end') +
            rect(173, y, m.vp * rapport, 21, petrole) +
            rect(173 + m.vp * rapport, y, m.fp * rapport, 21, laiton) +
            txt(placeDuNombre(173 + m.alertes * rapport), y + 15, fmt(m.alertes))
          );
        })
        .join('') +
      line(trait, 35, trait, 121, 'currentColor', 2, '5 4') +
      txt(173, 143, 'Fraudes (pétrole)') +
      txt(173, 166, 'Autres alertes (laiton)') +
      txt(173, 189, 'Capacité (pointillés)'),
    470,
    203,
  );
  return {
    resultats: [
      ['Fraudes détectées (attendues)', fmt(choix.vp)],
      ['Alertes injustifiées (attendues)', fmt(choix.fp)],
      ['Fraudes manquées (attendues)', fmt(choix.fn)],
      ['Précision des alertes', pct(choix.vp / choix.alertes)],
      ['Volume d’alertes attendu', fmt(choix.alertes)],
      ['Solde théorique par rapport à aucune revue', `${fmt(choix.valeur)} €`],
      [
        'Autre seuil : volume et solde théorique',
        politiquesEvaluees
          .filter((politique) => politique.id !== selection)
          .map((politique) => `${fmt(politique.alertes)} alertes · ${fmt(politique.valeur)} €`)[0],
      ],
    ],
    lecture:
      choix.alertes > budget
        ? 'Le seuil choisi dépasse la capacité de revue. Son solde suppose que chaque alerte puisse être vérifiée.'
        : 'Le seuil choisi tient dans la capacité de revue en moyenne. Comparez les coûts, le rappel et le volume sur une période future avant toute décision.',
    figure,
  };
}

export const fichesEvaluation = [
  {
    id: 'ml-validation',
    titre: 'Validation et fuite de données',
    situation: 'Mesurer les performances sur des observations réellement nouvelles.',
    mots: [
      'validation croisée',
      'CV imbriquée',
      'divisions chronologiques',
      'groupes',
      'leakage',
      'test indépendant',
      'pipeline',
    ],
    resume:
      'Construisez le découpage qui reproduit la future utilisation. Gardez les groupes ensemble pour prédire sur des entités nouvelles et utilisez un découpage vers l’avenir pour prédire des dates futures.',
    formule:
      'Tirage indépendant par ligne : P(groupe vu | ligne test) = 1 − (1 − p)^(m−1), où p est la part d’apprentissage et m le nombre de lignes du groupe.',
    etapes: [
      'Pour une personne avec m = 4 visites et p = 0,8, sachant qu’une visite est dans le test, la probabilité que les trois autres soient aussi dans le test vaut 0,2³ = 0,008.',
      'Ainsi, 99,2 % des visites test ont un groupe déjà vu dans cette expérience théorique. Découper par personne ramène ce chevauchement à zéro.',
      'Dans chaque pli, ajustez prétraitements, imputation et sélection sur la partie d’apprentissage. En validation imbriquée, utilisez les plis internes pour régler le modèle et les plis externes pour évaluer la procédure.',
    ],
    limite:
      'La stratification garde les proportions des classes dans chaque pli. Elle ne règle ni la dépendance de groupe ni la fuite temporelle. Rejouez les disponibilités réelles des variables et des labels. Une fois choisi, le protocole et le seuil doivent être verrouillés avant le test final.',
    fait: 'Dans des simulations de Varma et Simon, les deux classes ne diffèrent en rien. Quand la même validation croisée règle un SVM puis l’évalue, plus d’un jeu sur cinq affiche moins de 30 % d’erreur. Sur des cas nouveaux, l’erreur revient au hasard, 50 %.',
    refs: ['ml-varma'],
    liens: ['ml-mesures', 'ml-calibration', 'ml-fraude', 'ml-biais-variance'],
    atelier: {
      champs: [
        range('observations', 'Lignes par groupe m', 4, 1, 12),
        range('entrainement', 'Probabilité d’apprentissage par ligne (%)', 80, 10, 95),
      ],
      calcul: validation,
    },
  },
  {
    id: 'ml-mesures',
    titre: 'Mesures de classification',
    situation: 'Choisir un seuil et distinguer rappel, précision, courbe ROC et AP.',
    mots: [
      'ROC',
      'AUROC',
      'AUC',
      'PR',
      'average precision',
      'PR-AUC',
      'rappel',
      'sensibilité',
      'spécificité',
      'F1',
      'matrice de confusion',
      'accuracy',
    ],
    resume:
      'À seuil donné, le rappel est la part de positifs trouvés et la précision la part de bons signalements. Sur tous les seuils, la courbe ROC compare rappel et taux de faux positifs, tandis que la courbe précision-rappel montre la qualité des alertes.',
    formule: 'Rappel = VP/(VP+FN). Précision = VP/(VP+FP). F1 = 2VP/(2VP+FP+FN). AP = Σ (rᵢ − rᵢ₋₁) pᵢ.',
    etapes: [
      'Sur 16 observations, 4 sont positives. Au seuil de 70, 6 sont signalées, dont 3 vraies. Il y a 3 faux positifs, 1 faux négatif et 9 vrais négatifs.',
      'La précision vaut 3/6 = 50 %, le rappel vaut 3/4 = 75 %, et F1 vaut 6/10 = 60 %.',
      'Dans la liste classée, les positifs arrivent aux rangs 1, 3, 6 et 9. L’AP vaut (1 + 2/3 + 3/6 + 4/9)/4 ≈ 0,653. Cette convention diffère de l’aire trapézoïdale sous la courbe précision-rappel.',
    ],
    limite:
      'L’AP dépend de la prévalence. Documentez la population et les conventions d’AUC, d’interpolation et d’égalité de score. Une bonne discrimination peut coexister avec une mauvaise calibration ou un seuil inadapté.',
    fait: 'Saito et Rehmsmeier illustrent sur des simulations, puis sur une tâche de prédiction de microARN, comment la courbe précision-rappel rend visible la proportion de fausses alertes en cas de fort déséquilibre.',
    refs: ['ml-saito'],
    liens: ['ml-fraude', 'ml-calibration', 'ml-validation', 'performance-diagnostique'],
    atelier: {
      champs: [
        range('seuil', 'Score minimal pour signaler', 70, 0, 100),
        select('courbe', 'Courbe à afficher', 'pr', [
          ['pr', 'Précision-rappel'],
          ['roc', 'ROC'],
        ]),
      ],
      calcul: mesures,
    },
  },
  {
    id: 'ml-calibration',
    titre: 'Calibration des probabilités',
    situation: 'Vérifier si une probabilité annoncée de 90 % correspond à la fréquence observée.',
    mots: [
      'diagramme de fiabilité',
      'brier',
      'ECE',
      'log loss',
      'temperature scaling',
      'régression isotonique',
      'Platt',
    ],
    resume:
      'Regroupez les probabilités voisines et comparez la moyenne annoncée à la fréquence positive dans chaque groupe. Pour recalibrer, ajustez une transformation sur un jeu indépendant ou des prédictions hors pli.',
    formule: 'Brier = (1/n)Σᵢ(pᵢ − yᵢ)². Température binaire : p′ = 1/(1+exp(−logit(p)/T)), T > 0.',
    etapes: [
      'Pour 40 cas annoncés à 0,9, si 32 sont positifs, le taux observé vaut 0,8. L’écart de probabilité de ce groupe est de 0,1.',
      'Sa contribution moyenne au score de Brier du groupe vaut [32×(0,9−1)² + 8×0,9²]/40 = 0,17.',
      'Avec T = 2, la probabilité devient 0,75. Comparez le score total et le diagramme des trois groupes. Dans un projet, choisissez T sur un jeu de calibration et évaluez sur un autre.',
    ],
    limite:
      'Le Brier mesure la qualité probabiliste et dépend aussi de la résolution. Un diagramme par groupes dépend du regroupement et de la taille des groupes. Rapportez l’incertitude et vérifiez la calibration selon les périodes et groupes pertinents.',
    fait: 'Sur leurs jeux de classification d’images et de documents, Guo et ses collègues ont constaté qu’une transformation par une température unique améliorait la calibration dans la plupart de leurs comparaisons.',
    refs: ['ml-guo'],
    liens: ['ml-mesures', 'ml-fraude', 'ml-validation', 'dl-langage', 'math-log-exp'],
    atelier: { champs: [range('temperature', 'Température T', 1, 0.2, 3, 0.1)], calcul: calibration },
  },
  {
    id: 'ml-fraude',
    titre: 'Prédire la fraude',
    situation: 'Trouver un seuil de revue qui respecte la capacité et le coût des alertes.',
    mots: [
      'fraude bancaire',
      'détection de fraude',
      'classe rare',
      'coût',
      'seuil',
      'alertes',
      'dérive',
      'retard des labels',
      'precision@k',
    ],
    resume:
      'Entraînez sur des labels arrivés à maturité et testez sur des périodes ultérieures. Évaluez les fraudes détectées, les alertes, la charge de revue et le gain selon des coûts explicites.',
    formule:
      'Pour N opérations, prévalence π, rappel r et taux de faux positifs q : VP = Nπr, FP = N(1−π)q. Gain simplifié = VP × perte évitée − (VP+FP) × coût de revue.',
    etapes: [
      'Sur 100 000 transactions avec 0,5 % de fraudes, le seuil large a un rappel de 80 % et un taux de faux positifs de 2 %. Il donne 400 vrais positifs et 1 990 faux positifs.',
      'La précision vaut 400/2 390, soit environ 16,74 %. Avec un coût de 8 € par revue et 120 € évités par fraude trouvée, le solde théorique vaut 28 880 €.',
      'Pour une capacité de 1 000 revues, le seuil exigeant donne 300 vrais positifs et 298,5 faux positifs en moyenne. Son solde théorique vaut 31 212 € dans ce scénario.',
    ],
    limite:
      'Les taux et coûts de cet atelier sont fictifs. Lors d’une comparaison en production, utilisez des cohortes temporelles avec labels matures, tenez compte du biais de vérification, distinguez revue et blocage et mesurez les écarts par période et par groupe.',
    fait: 'Dal Pozzolo et ses collègues ont étudié plus de 75 millions de transactions de carte sur trois ans et documenté la combinaison du déséquilibre, de la dérive temporelle et du retard de vérification.',
    refs: ['ml-dalpoz'],
    liens: ['ml-validation', 'ml-mesures', 'ml-calibration', 'ml-permutation'],
    atelier: {
      champs: [
        range('taux', 'Prévalence de la fraude (%)', 0.5, 0.05, 5, 0.05),
        select('selection', 'Seuil de signalement', 'large', [
          ['large', 'Large'],
          ['severe', 'Exigeant'],
        ]),
        range('cout', 'Coût de revue (€)', 8, 0, 40),
        range('perte', 'Perte évitée par fraude détectée (€)', 120, 0, 500, 5),
        range('budget', 'Places de revue pour 100 000 transactions', 1000, 100, 5000, 100),
      ],
      calcul: fraude,
    },
  },
];
