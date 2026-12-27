import {
  champEffectif,
  matriceNumerique,
  nombreFr,
  partFr,
  pFr,
  ratio,
  somme,
  tableauFigure,
  verifierEffectifs,
} from './outils.mjs';

// Sous l’hypothèse nulle, chaque discordance a les deux sens avec une probabilité de 1/2.
function mcnemarExact(b, c) {
  const discordances = b + c;
  const borne = Math.min(b, c);
  if (b === c) return 1;

  // On part de la masse à la borne de la queue, en log, puis on descend de proche en proche.
  let logMasse = -discordances * Math.LN2;
  for (let i = 1; i <= borne; i++) {
    logMasse += Math.log((discordances + 1 - i) / i);
  }
  let termeRelatif = 1;
  let queueRelative = 1;
  for (let i = borne; i > 0; i--) {
    termeRelatif *= i / (discordances + 1 - i);
    queueRelative += termeRelatif;
  }
  return Math.min(1, Math.exp(logMasse + Math.log(2 * queueRelative)));
}

export const kappaCohen = {
  id: 'kappa-cohen',
  titre: 'Kappa de Cohen et discordances',
  situation: 'Deux personnes classent les mêmes cas en oui ou non. S’accordent-elles ?',
  mots: [
    'accord interjuge',
    'accord interobservateur',
    'concordance',
    'marginales',
    'paradoxe du kappa',
    'McNemar',
  ],
  resume:
    'L’accord brut compte les réponses identiques. Le kappa mesure le surplus d’accord au-dessus d’un repère calculé à partir des fréquences de « oui » et de « non » de chaque juge. McNemar examine si les désaccords vont autant dans un sens que dans l’autre.',
  formule:
    'κ = (pₒ − pₑ)/(1 − pₑ) ; pₒ = (a + d)/n ; pₑ = p(A+) × p(B+) + p(A−) × p(B−) ; McNemar exact compare min(b, c) à une binomiale de taille b + c et de probabilité ½, en doublant la queue (1 au plus).',
  etapes: [
    'Sur 100 décisions fictives, les deux juges répondent oui dans a = 1 cas et non dans d = 91. A seul répond oui dans b = 4 cas, B seul dans c = 4. L’accord observé pₒ vaut 92/100.',
    'Chaque juge répond oui dans 5 % des cas. Sous le repère d’indépendance des réponses à marginales fixées, pₑ = 0,05² + 0,95² = 0,905. Le surplus d’accord vaut 1,5 point sur les 9,5 points encore possibles : κ ≈ 0,158.',
    'Les huit discordances se répartissent à parts égales : p = 1 au test de McNemar exact. Avec b = 1 et c = 9 à la place, ses deux queues donnent p ≈ 0,0215. Le test porte sur l’égalité des taux de « oui » des juges.',
  ],
  limite:
    'Les paires doivent porter sur les mêmes unités, indépendantes entre elles pour le test exact. Quand une catégorie domine, l’accord brut peut être grand avec un petit κ. Rapportez les marginales et l’accord spécifique à chaque catégorie. Si pₑ = 1, κ est indéfini. Le test exact conditionnel peut être conservateur. L’atelier donne des estimations ponctuelles.',
  fait: 'Feinstein et Cicchetti ont montré en 1990 qu’un déséquilibre des marginales pouvait abaisser fortement le kappa pour un accord brut donné. À déséquilibre égal, des marginales asymétriques donnent un kappa plus haut que des marginales symétriques.',
  refs: ['stat-feinstein-cicchetti', 'stat-cohen-1960', 'stat-fagerland-mcnemar'],
  liens: ['kappa-pondere', 'performance-diagnostique'],
  atelier: {
    champs: [
      champEffectif('a', 'a · A oui, B oui', 1),
      champEffectif('b', 'b · A oui, B non', 4),
      champEffectif('c', 'c · A non, B oui', 4),
      champEffectif('d', 'd · A non, B non', 91),
    ],
    calcul: ({ a, b, c, d }) => {
      verifierEffectifs([a, b, c, d]);
      const n = a + b + c + d;
      if (n === 0) throw new Error('Saisissez au moins une paire de décisions.');
      const aOui = a + b;
      const bOui = a + c;
      const obs = (a + d) / n;
      const desaccordAttendu = aOui * (n - bOui) + (n - aOui) * bOui;
      const attendu = 1 - desaccordAttendu / n ** 2;
      const kappa = 1 - ratio((b + c) * n, desaccordAttendu);
      const difference = (b - c) / n;
      const sens =
        b > c
          ? 'A répond plus souvent oui que B.'
          : c > b
            ? 'B répond plus souvent oui que A.'
            : 'Les deux juges ont le même taux de oui.';
      const phraseKappa = Number.isNaN(kappa)
        ? 'Une seule catégorie est utilisée par les deux juges, donc κ est indéfini.'
        : `Sur ${nombreFr(n)} paires, l’accord brut vaut ${partFr(obs)} et la référence marginale ${partFr(attendu)} : κ = ${nombreFr(kappa)}.`;

      return {
        resultats: [
          ['Accord observé', partFr(obs)],
          ['Accord attendu par les marginales', partFr(attendu)],
          ['Kappa de Cohen', nombreFr(kappa)],
          ['A répond oui', partFr(aOui / n)],
          ['B répond oui', partFr(bOui / n)],
          ['Accord spécifique « oui »', partFr(ratio(2 * a, 2 * a + b + c))],
          ['Accord spécifique « non »', partFr(ratio(2 * d, 2 * d + b + c))],
          ['Paires discordantes', nombreFr(b + c)],
          ['Écart des taux de oui (A − B)', `${nombreFr(100 * difference)} points`],
          ['McNemar exact bilatéral (p)', pFr(mcnemarExact(b, c))],
        ],
        lecture: `${phraseKappa} ${sens} ${b + c === 0 ? 'Aucune discordance observée : le test ne dispose d’aucune paire informative.' : `McNemar compare ${nombreFr(b)} et ${nombreFr(c)} discordances en sens opposés.`}`,
        figure: tableauFigure(
          'Accords et discordances, en effectifs',
          ['Juge A', 'B oui', 'B non', 'Total A'],
          [
            ['A oui', nombreFr(a), nombreFr(b), nombreFr(aOui)],
            ['A non', nombreFr(c), nombreFr(d), nombreFr(n - aOui)],
            ['Total B', nombreFr(bOui), nombreFr(n - bOui), nombreFr(n)],
          ],
        ),
      };
    },
  },
};

const categories = ['Faible', 'Moyen', 'Fort'];
const poids = [
  { label: 'Kappa sans pondération', perte: (ecart) => Number(ecart !== 0) },
  { label: 'Kappa linéaire', perte: (ecart) => ecart / 2 },
  { label: 'Kappa quadratique', perte: (ecart) => (ecart / 2) ** 2 },
];

function kappaAvecPoids(matrice, lignes, colonnes, n, perte) {
  let observe = 0;
  let attendu = 0;
  for (let i = 0; i < categories.length; i++) {
    for (let j = 0; j < categories.length; j++) {
      const poidsCellule = perte(Math.abs(i - j));
      observe += matrice[i][j] * poidsCellule;
      attendu += lignes[i] * colonnes[j] * poidsCellule;
    }
  }
  return 1 - ratio(observe * n, attendu);
}

export const kappaPondere = {
  id: 'kappa-pondere',
  titre: 'Kappa pondéré',
  situation: 'Un désaccord faible doit-il compter moins qu’un désaccord de deux niveaux ?',
  mots: ['concordance ordinale', 'accord ordinal', 'pondération linéaire', 'pondération quadratique'],
  resume:
    'Pour des catégories ordonnées, le kappa pondéré fait varier le coût du désaccord selon le nombre de niveaux qui séparent les deux réponses. Fixez la pondération à partir du sens de l’échelle.',
  formule:
    'κ pondéré = 1 − Dₒ/Dₑ ; Dₒ = Σ wᵢⱼ nᵢⱼ/n ; Dₑ = Σ wᵢⱼ p(A = i) p(B = j). Ici wᵢⱼ = |i − j|/2 (linéaire) ou (|i − j|/2)² (quadratique).',
  etapes: [
    'Dans le tableau fictif, 80 des 100 décisions concordent. Les 20 autres diffèrent d’un niveau et aucune ne diffère de deux niveaux.',
    'Une différence d’un niveau coûte ½ avec les poids linéaires. Le désaccord pondéré observé Dₒ vaut donc 0,10. Avec les proportions marginales des deux juges, Dₑ vaut 0,449.',
    'Le kappa linéaire vaut 1 − 0,10/0,449 ≈ 0,777. Le quadratique donne 0,855 et le kappa sans pondération 0,697. Ces trois valeurs résument la même table avec trois conventions de perte.',
  ],
  limite:
    'Les poids linéaires et quadratiques usuels traitent les écarts entre niveaux adjacents de la même façon partout sur l’échelle. Une autre matrice de pertes peut être justifiée par l’usage. Rapportez la table, la règle de poids et l’incertitude.',
  fait: 'En 1968, Jacob Cohen a étendu son kappa pour attribuer un crédit partiel aux désaccords en fonction de leur gravité.',
  refs: ['stat-cohen-1968', 'stat-cohen-1960'],
  liens: ['kappa-cohen'],
  atelier: {
    champs: [
      {
        id: 'tableau',
        label: 'Effectifs par ligne du juge A (faible, moyen, fort), lignes séparées par ;',
        valeur: '25 5 0; 4 20 5; 0 6 35',
        type: 'text',
      },
    ],
    calcul: ({ tableau }) => {
      const matrice = matriceNumerique(tableau, {
        minLignes: 3,
        maxLignes: 3,
        minColonnes: 3,
        maxColonnes: 3,
      });
      verifierEffectifs(matrice.flat());
      const lignes = matrice.map(somme);
      const colonnes = categories.map((_, j) => somme(matrice.map((ligne) => ligne[j])));
      const n = somme(lignes);
      if (n === 0) throw new Error('Saisissez au moins une paire de décisions.');
      const accords = somme(matrice.map((ligne, i) => ligne[i]));
      const extremes = matrice[0][2] + matrice[2][0];
      const coefficients = poids.map(({ label, perte }) => [
        label,
        nombreFr(kappaAvecPoids(matrice, lignes, colonnes, n, perte)),
      ]);
      return {
        resultats: [
          ['Accord exact', partFr(accords / n)],
          ['Discordances sur un niveau', nombreFr(n - accords - extremes)],
          ['Discordances sur deux niveaux', nombreFr(extremes)],
          ...coefficients,
        ],
        lecture: `${nombreFr(n - accords - extremes)} paires diffèrent d’un niveau (coût ½ ou ¼), ${nombreFr(extremes)} diffèrent de deux niveaux (coût 1 dans les deux cas). ${coefficients[0][1] === 'Non défini' ? 'Le désaccord attendu est nul : le kappa est indéfini.' : 'Les trois kappas comparent le désaccord observé au désaccord attendu avec leurs coûts respectifs.'}`,
        figure: tableauFigure(
          'Décisions appariées, juge A par ligne et juge B par colonne',
          ['Juge A / B', ...categories],
          matrice.map((ligne, i) => [categories[i], ...ligne.map(nombreFr)]),
        ),
      };
    },
  },
};
