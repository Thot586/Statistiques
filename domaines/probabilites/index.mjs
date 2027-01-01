import { barres, densite, nombre, parts, pourcent } from './figures.mjs';
import {
  aireNormale,
  binomiale,
  bornerProbabilite,
  cumulBeta,
  densiteBeta,
  densiteNormale,
  entier,
  hypergeometrique,
  intervalle,
  poisson,
  probabilitesCroisees,
  sequences,
  somme,
} from './calculs.mjs';
import {
  chi2Densite,
  chi2Queue,
  fisherDensite,
  fisherQueue,
  studentBilaterale,
  studentDensite,
} from './inference.mjs';

const champ = (id, label, valeur, min, max, pas = 1, type = 'range') => ({
  id,
  label,
  valeur,
  min,
  max,
  pas,
  type,
});
const quantite = (id, label, valeur, min, max, pas = 1) => champ(id, label, valeur, min, max, pas, 'number');
const taux = (id, label, valeur, min = 0, max = 100) => champ(id, label, valeur, min, max);
const probabilite = (label, p) => [label, pourcent(bornerProbabilite(p))];
const mesure = (label, x) => [label, nombre(x)];
const psu = (lecon, titre) => ({
  texte: `The Pennsylvania State University, Department of Statistics. (s. d.). ${titre}. STAT 414: Introduction to probability theory.`,
  url: `https://online.stat.psu.edu/stat414/Lesson${lecon}`,
});
const nist = (chapitre, document, titre) => ({
  texte: `National Institute of Standards and Technology & SEMATECH. (s. d.). ${titre}. NIST/SEMATECH e-handbook of statistical methods.`,
  url: `https://www.itl.nist.gov/div898/handbook/${chapitre}/${document}.htm`,
});

export const sources = {
  'prob-evenements': psu('02', 'Properties of probability'),
  'prob-trois-evenements': {
    texte:
      'Tsitsiklis, J. (2018). S07.1 The inclusion-exclusion formula [Vidéo]. In Introduction to probability (RES.6-012). MIT OpenCourseWare.',
    url: 'https://ocw.mit.edu/courses/res-6-012-introduction-to-probability-spring-2018/resources/the-inclusion-exclusion-formula/',
  },
  'prob-condition': psu('04', 'Conditional probability'),
  'prob-bayes': psu('06', 'Bayes’ theorem'),
  'prob-esperance': psu('08', 'Mathematical expectation'),
  'prob-bin-psu': psu('10', 'The binomial distribution'),
  'prob-bin': nist('eda/section3', 'eda366i', 'Binomial distribution'),
  'prob-carte-p': nist('pmc/section3', 'pmc332', 'Proportions control charts'),
  'prob-geo': psu('11', 'Geometric and negative binomial distributions'),
  'prob-hyper': psu('07', 'Discrete random variables'),
  'prob-defauts': nist('pmc/section3', 'pmc331', 'Counts control charts'),
  'prob-poisson': nist('eda/section3', 'eda366j', 'Poisson distribution'),
  'prob-unif': nist('eda/section3', 'eda3662', 'Uniform distribution'),
  'prob-rng': {
    texte:
      'National Institute of Standards and Technology. (s. d.). Random number generator. Dataplot reference manual.',
    url: 'https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/randnumb.htm',
  },
  'prob-normale': nist('pmc/section5', 'pmc51', 'What do we mean by “normal” data?'),
  'prob-expo': nist('apr/section1', 'apr161', 'Exponential'),
  'prob-beta': nist('eda/section3', 'eda366h', 'Beta distribution'),
  'prob-conjugaison': {
    texte:
      'Zabell, S. L. (2005). The rule of succession. In Symmetry and its discontents: Essays on the history of inductive probability (pp. 38–73). Cambridge University Press.',
    url: 'https://doi.org/10.1017/CBO9780511614293.003',
  },
  'prob-gamma': nist('apr/section1', 'apr165', 'Gamma'),
  'prob-secours': nist('apr/section1', 'apr185', 'Standby model'),
  'prob-densite-t': nist('eda/section3', 'eda3664', 't distribution'),
  'prob-welch': nist('eda/section3', 'eda353', 'Two-sample t-test for equal means'),
  'prob-densite-chi2': nist('eda/section3', 'eda3666', 'Chi-square distribution'),
  'prob-variance': nist('eda/section3', 'eda358', 'Chi-square test for the variance'),
  'prob-densite-f': nist('eda/section3', 'eda3665', 'F distribution'),
  'prob-anova': nist('prc/section4', 'prc433', 'The ANOVA table and tests of hypotheses about means'),
  'prob-tlc': psu('27', 'The central limit theorem'),
  'prob-approx': psu('28', 'Approximations for discrete distributions'),
};

const champsEvenements = [
  taux('a', 'Part de A (%)', 40),
  taux('b', 'Part de B (%)', 35),
  taux('commun', 'Part commune à A et B (%)', 15),
];

export const fiches = [
  {
    id: 'prob-evenements',
    titre: 'Événements et opérations',
    situation: 'Comment compter ce qui arrive au moins une fois, arrive ensemble ou n’arrive jamais ?',
    mots: ['événement', 'univers', 'intersection', 'union', 'complémentaire', 'inclusion-exclusion'],
    resume:
      'L’intersection regroupe les issues qui satisfont A et B. L’union regroupe celles qui satisfont au moins l’un des deux événements. Le complémentaire Aᶜ regroupe les issues en dehors de A.',
    formule: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B) · P(Aᶜ) = 1 − P(A)',
    etapes: [
      'Dans une promotion, 40 % des personnes suivent le cours A et 35 % suivent le cours B.',
      'L’intersection A ∩ B vaut 15 %. En additionnant 40 % et 35 %, on compte cette part deux fois.',
      'Au moins un cours concerne 40 + 35 − 15 = 60 % des personnes. Les 40 % restants ne suivent aucun des deux.',
    ],
    limite:
      'Les parts doivent être mesurées sur le même ensemble. La part commune est au plus le plus petit des deux pourcentages, et au moins leur somme moins 100 % lorsque cette somme dépasse 100 %.',
    fait: 'La règle d’inclusion-exclusion s’étend à trois événements. On enlève les trois intersections deux à deux, puis on rajoute l’intersection des trois.',
    refs: ['prob-trois-evenements', 'prob-evenements'],
    liens: ['prob-conditionnelle'],
    atelier: {
      champs: champsEvenements,
      calcul({ a, b, commun }) {
        const [deux, seulA, seulB, aucun] = probabilitesCroisees(a, b, commun);
        const union = deux + seulA + seulB;
        return {
          resultats: [
            probabilite('A et B', deux),
            probabilite('A ou B, ou les deux', union),
            probabilite('Hors de A', 1 - a / 100),
            probabilite('Ni A ni B', aucun),
          ],
          lecture: `${pourcent(union)} de l’ensemble appartient à au moins un groupe. Les quatre barres représentent des parts distinctes du même ensemble.`,
          figure: parts(
            [
              ['A seul', seulA],
              ['A et B', deux],
              ['B seul', seulB],
              ['Ni A ni B', aucun],
            ],
            'Décomposition de l’ensemble en quatre événements disjoints',
          ),
        };
      },
    },
  },
  {
    id: 'prob-conditionnelle',
    titre: 'Probabilité conditionnelle et indépendance',
    situation: 'Savoir que B est arrivé change-t-il les chances de A ?',
    mots: ['conditionnement', 'indépendance', 'probabilité jointe', 'probabilité marginale'],
    resume:
      'Sachant B, il faut rapporter les cas où A et B arrivent aux seuls cas où B arrive. A et B sont indépendants si leur intersection a pour probabilité P(A) × P(B).',
    formule: 'P(A | B) = P(A ∩ B) / P(B) si P(B) > 0 · Indépendance ⇔ P(A ∩ B) = P(A) × P(B)',
    etapes: [
      'Dans un catalogue, 40 % des articles viennent de B et 30 % sont en bois (A). Les articles de B en bois font 12 % du catalogue.',
      'Dans le catalogue de B, la proportion de bois vaut 12 / 40 = 30 %.',
      'Elle égale la proportion de bois dans l’ensemble. Dans ce modèle, origine B et matériau bois sont indépendants.',
    ],
    limite:
      'P(A | B) et P(B | A) utilisent des dénominateurs différents. Même si P(B) vaut zéro et rend P(A | B) indéfinie, l’identité du produit reste la définition de l’indépendance.',
    fait: 'Le cours de Penn State illustre la règle de multiplication avec deux boules tirées sans remise. Pour le second tirage, la probabilité se calcule dans la boîte après retrait de la première boule.',
    refs: ['prob-condition'],
    liens: ['prob-evenements', 'prob-bayes', 'prob-hypergeometrique'],
    atelier: {
      champs: champsEvenements,
      calcul({ a, b, commun }) {
        const [deux] = probabilitesCroisees(a, b, commun);
        const pA = a / 100;
        const conditionnelle = b > 0 ? deux / (b / 100) : null;
        const independants = commun * 100 === a * b;
        const mesures = [
          ['P(A) dans l’ensemble', pA],
          ['P(A et B)', deux],
          ['P(A) × P(B)', (pA * b) / 100],
        ];
        if (conditionnelle !== null) mesures.unshift(['P(A) sachant B', conditionnelle]);
        return {
          resultats: [
            conditionnelle === null ? ['P(A | B)', 'Indéfinie'] : probabilite('P(A | B)', conditionnelle),
            probabilite('P(A)', pA),
            probabilite('P(A ∩ B)', deux),
            probabilite('P(A) × P(B)', (pA * b) / 100),
            ['Indépendance dans ce modèle', independants ? 'Oui' : 'Non'],
          ],
          lecture:
            conditionnelle === null
              ? 'Aucune issue ne satisfait B. Le calcul conditionnel a donc un dénominateur nul.'
              : `Sachant B, la probabilité de A vaut ${pourcent(conditionnelle)}. Dans l’ensemble, elle vaut ${pourcent(pA)}.`,
          figure: parts(
            mesures,
            'Comparaison de la probabilité marginale, de la probabilité conditionnelle et du critère du produit',
          ),
        };
      },
    },
  },
  {
    id: 'prob-bayes',
    titre: 'Théorème de Bayes',
    situation: 'Après une alerte, quelle est la probabilité qu’une pièce soit défectueuse ?',
    mots: [
      'Bayes',
      'fréquence de base',
      'taux de base',
      'a priori',
      'a posteriori',
      'probabilités totales',
      'fausse alerte',
    ],
    resume:
      'Bayes combine la fréquence initiale d’un état avec la probabilité d’observer le signal sous chaque état. La probabilité cherchée se lit parmi toutes les alertes, vraies et fausses.',
    formule: 'P(D | A) = P(A | D)P(D) / [P(A | D)P(D) + P(A | Dᶜ)P(Dᶜ)]',
    etapes: [
      'Sur 10 000 pièces, 1 % présentent un défaut D, soit 100 pièces. Le détecteur donne une alerte A pour 90 % d’entre elles, soit 90 vraies alertes.',
      'Il alerte aussi pour 5 % des 9 900 pièces intactes, soit 495 fausses alertes.',
      'Parmi les 585 alertes, 90 correspondent à un défaut. P(D | A) = 90 / 585 ≈ 15,38 %.',
    ],
    limite:
      'Les trois entrées doivent correspondre à la population et au détecteur étudiés. Si aucune alerte n’est possible, la probabilité conditionnelle est indéfinie.',
    fait: 'La formule vaut aussi pour plusieurs causes, si elles s’excluent et couvrent tous les cas. Le cours de Penn State calcule la provenance d’une pièce défectueuse parmi plusieurs sources de production en additionnant leurs contributions au dénominateur.',
    refs: ['prob-bayes'],
    liens: ['prob-conditionnelle', 'prob-beta'],
    atelier: {
      champs: [
        taux('prior', 'Pièces défectueuses (%)', 1),
        taux('signal', 'Alerte si défaut (%)', 90),
        taux('alerte', 'Alerte si pièce intacte (%)', 5),
      ],
      calcul({ prior, signal, alerte }) {
        const initial = prior / 100;
        const vraies = (initial * signal) / 100;
        const fausses = ((1 - initial) * alerte) / 100;
        const total = vraies + fausses;
        if (total === 0)
          throw new Error(
            'Ces réglages ne produisent aucune alerte. Il faut une probabilité d’alerte positive dans un groupe présent.',
          );
        const posterior = vraies / total;
        return {
          resultats: [
            probabilite('Défaut sachant qu’il y a une alerte', posterior),
            probabilite('Alerte dans tout le lot', total),
            mesure('Vraies alertes attendues sur 10 000', vraies * 10000),
            mesure('Fausses alertes attendues sur 10 000', fausses * 10000),
          ],
          lecture: `Dans le lot, ${pourcent(initial)} des pièces ont un défaut. Parmi les pièces qui déclenchent une alerte, la part de défauts vaut ${pourcent(posterior)}.`,
          figure: parts(
            [
              ['Vraies alertes', posterior],
              ['Fausses alertes', 1 - posterior],
            ],
            'Composition des alertes, parmi toutes les pièces qui déclenchent une alerte',
          ),
        };
      },
    },
  },
  {
    id: 'prob-esperance',
    titre: 'Espérance et variance',
    situation: 'Quel est le résultat moyen d’un scénario et quelle dispersion peut-on attendre ?',
    mots: ['moyenne théorique', 'moment', 'variance', 'écart-type', 'linéarité'],
    resume:
      'L’espérance est une moyenne pondérée par les probabilités. La variance pondère les écarts au carré autour de cette moyenne. Sa racine, l’écart-type, est dans la même unité que la variable.',
    formule: 'Si X est discrète : μ = E[X] = Σₓ x P(X = x) · Var(X) = E[(X − μ)²] = E[X²] − μ²',
    etapes: [
      'Une option donne −2 points dans 75 % des cas et +4 points dans 25 % des cas.',
      'Pondérez les deux gains. E[X] = −2 × 0,75 + 4 × 0,25 = −0,5 point.',
      'Les écarts sont −1,5 et 4,5 points. Var(X) = 0,75 × 2,25 + 0,25 × 20,25 = 6,75 points carrés. L’écart-type vaut environ 2,60 points.',
    ],
    limite:
      'L’espérance et la variance ne sont pas finies pour toutes les lois. Les espérances s’additionnent lorsqu’elles existent, même si les variables sont dépendantes. La variance d’une somme inclut généralement un terme de covariance.',
    fait: 'La moyenne de X² est le deuxième moment brut. Soustraire le carré du premier moment permet de retrouver la variance, si le deuxième moment est fini.',
    refs: ['prob-esperance'],
    liens: ['prob-bernoulli', 'prob-tlc'],
    atelier: {
      champs: [
        quantite('bas', 'Résultat bas', -2, -100, 100, 0.1),
        quantite('haut', 'Résultat haut', 4, -100, 100, 0.1),
        taux('p', 'Probabilité du résultat haut (%)', 25),
      ],
      calcul({ bas, haut, p }) {
        if (bas > haut) throw new Error('Le résultat bas doit être au plus égal au résultat haut.');
        const q = p / 100;
        const moyenne = (1 - q) * bas + q * haut;
        const variance = q * (1 - q) * (haut - bas) ** 2;
        return {
          resultats: [
            mesure('Espérance', moyenne),
            mesure('Variance', variance),
            mesure('Écart-type', Math.sqrt(variance)),
          ],
          lecture: `Le résultat moyen vaut ${nombre(moyenne)}. L’écart-type vaut ${nombre(Math.sqrt(variance))} dans l’unité des résultats.`,
          figure:
            bas === haut
              ? parts([['Résultat unique', 1]], 'Toute la masse de probabilité se trouve sur la même valeur')
              : parts(
                  [
                    ['Résultat bas', 1 - q],
                    ['Résultat haut', q],
                  ],
                  'Poids des deux résultats dans le calcul de l’espérance',
                ),
        };
      },
    },
  },
  {
    id: 'prob-bernoulli',
    titre: 'Loi de Bernoulli',
    situation: 'Comment modéliser un seul résultat binaire ?',
    mots: ['Bernoulli', 'indicateur', 'binaire', 'succès', 'échec', 'essai'],
    resume:
      'Une variable de Bernoulli vaut 1 si un événement se produit et 0 sinon. Sa moyenne p est la probabilité de l’événement.',
    formule: 'P(X = 1) = p · P(X = 0) = 1 − p · E[X] = p · Var(X) = p(1 − p)',
    etapes: [
      'Sur un dé équilibré, codez 1 pour un six et 0 autrement.',
      'P(X = 1) = 1/6 et P(X = 0) = 5/6.',
      'La moyenne vaut 1/6. La variance vaut (1/6) × (5/6) = 5/36 ≈ 0,139.',
    ],
    limite:
      'Le codage décrit un événement choisi, par exemple la réussite ou le défaut d’une pièce. Dans une suite d’essais, leur indépendance et la constance de p sont des hypothèses supplémentaires.',
    fait: 'La somme de n variables de Bernoulli indépendantes ayant le même p suit une loi binomiale, le modèle du nombre de succès en n essais.',
    refs: ['prob-bin-psu'],
    liens: ['prob-binomiale', 'prob-esperance'],
    atelier: {
      champs: [taux('p', 'Probabilité de succès (%)', 40)],
      calcul({ p }) {
        const q = p / 100;
        return {
          resultats: [
            probabilite('Échec, X = 0', 1 - q),
            probabilite('Succès, X = 1', q),
            mesure('Espérance', q),
            mesure('Variance', q * (1 - q)),
          ],
          lecture: `Sur 100 répétitions des mêmes conditions, on attend en moyenne ${nombre(p)} succès.`,
          figure: barres([0, 1], [1 - q, q], {
            selectionne: (x) => x === 1,
            repere: 1,
            titreX: 'Résultat X',
            label: 'Masses aux points zéro et un. Le triangle marque le succès.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-binomiale',
    titre: 'Loi binomiale',
    situation: 'Combien de succès peut-on obtenir en un nombre d’essais fixé ?',
    mots: ['binomiale', 'Bernoulli', 'essais indépendants', 'nombre de succès', 'coefficient binomial'],
    resume:
      'La loi binomiale donne le nombre de succès parmi n essais indépendants de même probabilité de succès p. Elle permet de calculer la chance d’obtenir exactement, au plus ou au moins un nombre donné.',
    formule: 'P(X = k) = C(n,k)pᵏ(1 − p)ⁿ⁻ᵏ · E[X] = np · Var(X) = np(1 − p)',
    etapes: [
      'Suivez cinq transmissions indépendantes. Chacune a une probabilité de succès de 20 %. On cherche exactement deux succès.',
      'Deux positions de succès parmi cinq se choisissent de C(5,2) = 10 façons. Chaque ordre a pour probabilité 0,2² × 0,8³.',
      'La probabilité totale est 10 × 0,2² × 0,8³ = 0,2048, soit 20,48 %.',
    ],
    limite:
      'Le nombre d’essais est fixé, p est commun et les essais sont indépendants dans le modèle. Pour un prélèvement sans remise dans une petite population finie, examinez la loi hypergéométrique.',
    fait: 'Le NIST utilise la loi binomiale pour construire une carte p de suivi de la proportion d’unités non conformes dans un processus.',
    refs: ['prob-carte-p', 'prob-bin'],
    liens: ['prob-bernoulli', 'prob-hypergeometrique', 'prob-tlc'],
    atelier: {
      champs: [
        quantite('n', 'Nombre d’essais n', 5, 1, 200),
        taux('p', 'Probabilité d’un succès (%)', 20),
        quantite('k', 'Nombre cible de succès k', 2, 0, 200),
      ],
      calcul({ n, p, k }) {
        entier(n, 'Le nombre d’essais');
        entier(k, 'Le nombre cible');
        if (k > n) throw new Error('Le nombre cible de succès doit être au plus égal au nombre d’essais.');
        const q = p / 100;
        const labels = sequences(0, n);
        const masses = labels.map((x) => binomiale(n, q, x));
        return {
          resultats: [
            probabilite(`Exactement ${k}`, masses[k]),
            probabilite(`Au plus ${k}`, k === n ? 1 : somme(masses.slice(0, k + 1))),
            probabilite(`Au moins ${k}`, k === 0 ? 1 : somme(masses.slice(k))),
            mesure('Nombre moyen de succès', n * q),
            mesure('Variance', n * q * (1 - q)),
          ],
          lecture: `Chaque barre représente un nombre entier de succès. Le triangle repère la cible k = ${k}. Les deux cumuls incluent cette barre.`,
          figure: barres(labels, masses, {
            selectionne: (x) => x === k,
            repere: k,
            titreX: 'Nombre de succès',
            label: 'Distribution binomiale. Le triangle repère le nombre cible de succès.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-geometrique',
    titre: 'Loi géométrique',
    situation: 'Combien d’essais faut-il jusqu’au premier succès ?',
    mots: ['géométrique', 'premier succès', 'sans mémoire', 'essais jusqu’au succès'],
    resume:
      'Comptez les essais indépendants jusqu’au premier succès, en incluant l’essai qui réussit. La loi géométrique utilise une probabilité de succès p identique à chaque tentative.',
    formule: 'P(X = k) = (1 − p)ᵏ⁻¹ p pour k ≥ 1 · P(X > k) = (1 − p)ᵏ',
    etapes: [
      'Avec p = 20 %, un premier succès à l’essai 3 suppose deux échecs puis un succès.',
      'Multipliez les probabilités. 0,8² × 0,2 = 0,128, soit 12,8 %.',
      'Aucun succès sur les trois premiers essais arrive avec probabilité 0,8³ = 51,2 %.',
    ],
    limite:
      'Certains livres comptent les échecs avant le succès et commencent à zéro. Ici X commence à 1. Avec p = 0, aucun essai ne peut réussir et le temps d’attente n’est pas fini.',
    fait: 'La loi géométrique est le cas où l’on attend un seul succès dans la loi binomiale négative. Cette dernière permet d’attendre le rᵉ succès pour n’importe quel entier r positif.',
    refs: ['prob-geo'],
    liens: ['prob-bernoulli', 'prob-exponentielle'],
    atelier: {
      champs: [
        taux('p', 'Probabilité de succès par essai (%)', 20, 1),
        quantite('k', 'Essai cible k', 3, 1, 60),
      ],
      calcul({ p, k }) {
        entier(k, 'L’essai cible');
        const q = p / 100;
        const labels = sequences(1, Math.max(k + 3, Math.min(60, Math.ceil(3 / q))));
        const masses = labels.map((x) => (1 - q) ** (x - 1) * q);
        return {
          resultats: [
            probabilite(`Premier succès à l’essai ${k}`, masses[k - 1]),
            probabilite(`Premier succès après ${k}`, (1 - q) ** k),
            probabilite('Masse au-delà du graphique', (1 - q) ** labels.at(-1)),
            mesure('Nombre moyen d’essais', 1 / q),
          ],
          lecture: `À chaque essai, la chance de succès reste ${pourcent(q)}. Le graphique commence à 1 et s’arrête à ${labels.at(-1)} essais.`,
          figure: barres(labels, masses, {
            selectionne: (x) => x === k,
            repere: k,
            titreX: 'Essais jusqu’au premier succès',
            label: 'Distribution géométrique. Le triangle repère l’essai demandé.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-hypergeometrique',
    titre: 'Loi hypergéométrique',
    situation: 'Combien d’éléments d’un type peut-on tirer sans remise ?',
    mots: ['sans remise', 'tirage', 'hypergéométrique', 'population finie', 'lot'],
    resume:
      'Dans une population de taille N contenant K éléments du type recherché, tirez n éléments sans remise. Lorsque tous les sous-ensembles de n éléments sont équiprobables, le nombre d’éléments recherchés suit une loi hypergéométrique.',
    formule: 'P(X = k) = C(K,k) × C(N − K,n − k) / C(N,n) · E[X] = nK/N',
    etapes: [
      'Dans une boîte de 12 jetons, 4 sont verts. Choisissez n = 3 jetons sans remise et cherchez k = 2 verts.',
      'Choisissez deux verts parmi quatre et un autre jeton parmi huit. Il y a C(4,2) × C(8,1) = 48 choix favorables.',
      'Parmi C(12,3) = 220 tirages possibles, 48 sont favorables. La probabilité vaut 48 / 220 ≈ 21,82 %.',
    ],
    limite:
      'La probabilité de tirer un élément recherché peut changer entre tirages. Les valeurs possibles vont de max(0, n − (N − K)) à min(n, K). Un échantillon de convenance ne satisfait pas l’équiprobabilité.',
    fait: 'Le contrôle qualité par prélèvement sans remise est une application classique. Penn State illustre ce modèle avec quatre ampoules prélevées dans une caisse de cinquante.',
    refs: ['prob-hyper'],
    liens: ['prob-binomiale', 'prob-conditionnelle'],
    atelier: {
      champs: [
        quantite('N', 'Taille du lot N', 12, 1, 200),
        quantite('K', 'Nombre du type recherché K', 4, 0, 200),
        quantite('n', 'Taille du tirage n', 3, 1, 200),
        quantite('k', 'Nombre cible k', 2, 0, 200),
      ],
      calcul({ N, K, n, k }) {
        entier(N, 'La taille du lot');
        entier(K, 'Le nombre d’éléments recherchés');
        entier(n, 'La taille du tirage');
        entier(k, 'Le nombre cible');
        if (K > N || n > N)
          throw new Error(
            'Le nombre d’éléments recherchés et la taille du tirage doivent être au plus égaux à la taille du lot.',
          );
        const min = Math.max(0, n - N + K);
        const max = Math.min(n, K);
        const labels = sequences(min, max);
        const masses = labels.map((x) => hypergeometrique(N, K, n, x));
        const possible = k >= min && k <= max;
        return {
          resultats: [
            probabilite(`Exactement ${k}`, hypergeometrique(N, K, n, k)),
            probabilite(`Au moins ${k}`, k <= min ? 1 : somme(masses.slice(k - min))),
            mesure('Nombre moyen', (n * K) / N),
            ['Valeurs possibles', `${min} à ${max}`],
          ],
          lecture: possible
            ? `Le nombre cible ${k} est possible. Le triangle repère sa barre.`
            : `Le nombre cible ${k} sort des valeurs possibles, de ${min} à ${max}.`,
          figure: barres(labels, masses, {
            selectionne: (x) => x === k,
            repere: k,
            titreX: 'Nombre du type recherché',
            label: 'Distribution hypergéométrique sur les valeurs possibles.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-poisson',
    titre: 'Loi de Poisson',
    situation: 'Combien d’événements surviennent pendant une période ou sur une surface ?',
    mots: ['Poisson', 'comptage', 'intensité', 'événement rare', 'taux'],
    resume:
      'La loi de Poisson modélise un comptage dont la moyenne et la variance valent λ. Dans un processus de Poisson homogène, λ est l’intensité multipliée par la durée ou l’exposition observée.',
    formule: 'P(X = k) = e⁻λ λᵏ / k! · E[X] = Var(X) = λ',
    etapes: [
      'Un modèle prévoit deux appels en moyenne par tranche de dix minutes, donc λ = 2 pour cette durée.',
      'La probabilité de zéro appel vaut e⁻² ≈ 13,53 %. Ici 0! = 1 et λ⁰ = 1.',
      'Pour avoir au moins un appel, prenez le complémentaire : 1 − e⁻² ≈ 86,47 %.',
    ],
    limite:
      'Pour le processus homogène, l’intensité est constante et les comptages sur des intervalles disjoints sont indépendants. Une variance empirique nettement supérieure à la moyenne peut signaler une surdispersion ou une hétérogénéité à modéliser.',
    fait: 'Le NIST utilise la loi de Poisson comme approximation des nombres de défauts lorsqu’un produit comporte de nombreuses occasions de défaut, chacune de faible probabilité.',
    refs: ['prob-defauts', 'prob-poisson'],
    liens: ['prob-binomiale', 'prob-exponentielle', 'prob-gamma'],
    atelier: {
      champs: [
        quantite('lambda', 'Comptage moyen λ', 2, 0, 50, 0.1),
        quantite('k', 'Comptage cible k', 0, 0, 100),
      ],
      calcul({ lambda, k }) {
        entier(k, 'Le comptage cible');
        const dernier = Math.max(8, k + 2, Math.ceil(lambda + 5 * Math.sqrt(lambda)));
        const labels = sequences(0, dernier);
        const masses = labels.map((x) => poisson(lambda, x));
        const suivant = somme(sequences(k + 1, 295).map((x) => poisson(lambda, x)));
        return {
          resultats: [
            probabilite(`Exactement ${k}`, masses[k]),
            probabilite(`Au plus ${k}`, somme(masses.slice(0, k + 1))),
            probabilite(`Au-delà de ${k}`, suivant),
            mesure('Moyenne et variance', lambda),
          ],
          lecture: `Le modèle attend ${nombre(lambda)} événements par exposition. Le triangle repère ${k}. Des nombres plus grands que la dernière barre restent possibles si λ est positif.`,
          figure: barres(labels, masses, {
            selectionne: (x) => x === k,
            repere: k,
            titreX: 'Nombre d’événements',
            label: 'Distribution de Poisson. Le triangle repère le nombre cible.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-uniforme',
    titre: 'Loi uniforme continue',
    situation: 'Tous les intervalles de même longueur sont-ils aussi probables ?',
    mots: ['uniforme', 'densité', 'intervalle', 'simulation', 'aire'],
    resume:
      'La loi uniforme continue répartit une densité constante sur un intervalle [a, b]. Une probabilité se calcule en divisant la longueur de l’intersection par la longueur totale.',
    formule: 'f(x) = 1 / (b − a) sur [a, b] · P(c ≤ X ≤ d) = longueur([a,b] ∩ [c,d]) / (b − a)',
    etapes: [
      'Un départ arrive uniformément entre 0 et 20 minutes. On cherche la probabilité qu’il arrive avant la minute 5.',
      'L’intersection de la période recherchée avec le support va de 0 à 5 minutes.',
      'Le quotient des longueurs vaut 5 / 20 = 25 %. À un instant exact, la probabilité vaut zéro.',
    ],
    limite:
      'Le support demande a < b. Une densité peut dépasser 1 si l’intervalle est petit. La probabilité est l’aire sous la courbe, donc un nombre entre zéro et un.',
    fait: 'Les générateurs de nombres aléatoires de Dataplot construisent leurs différentes lois à partir d’une loi uniforme sur l’intervalle unité.',
    refs: ['prob-rng', 'prob-unif'],
    liens: ['prob-normale', 'prob-beta'],
    atelier: {
      champs: [
        quantite('a', 'Début du support', 0, -100, 100, 0.1),
        quantite('b', 'Fin du support', 20, -100, 100, 0.1),
        quantite('x', 'Début de l’intervalle étudié', -5, -100, 100, 0.1),
        quantite('y', 'Fin de l’intervalle étudié', 5, -100, 100, 0.1),
      ],
      calcul({ a, b, x, y }) {
        if (a >= b) throw new Error('La fin du support doit être strictement supérieure à son début.');
        intervalle(x, y);
        const largeur = b - a;
        const niveau = 1 / largeur;
        if (!Number.isFinite(niveau))
          throw new Error('Élargissez le support pour que sa densité soit représentable.');
        const debut = Math.max(a, x),
          fin = Math.min(b, y);
        const commun = Math.max(0, fin - debut);
        const marge = largeur * 0.2;
        const f = (u) => (u >= a && u <= b ? niveau : 0);
        return {
          resultats: [
            probabilite('Probabilité de l’intervalle', commun / largeur),
            mesure('Longueur commune', commun),
            mesure('Densité sur le support', niveau),
            mesure('Espérance', (a + b) / 2),
          ],
          lecture: `La longueur recherchée dans le support vaut ${nombre(commun)}, sur ${nombre(largeur)} au total.`,
          figure: densite({
            f,
            a: debut,
            b: fin,
            xMin: a - marge,
            xMax: b + marge,
            titreX: 'Valeur de X',
            ruptures: [
              [a - marge, 0],
              [a, 0],
              [a, niveau],
              [b, niveau],
              [b, 0],
              [b + marge, 0],
            ],
            label: 'Densité uniforme. Le rectangle rempli indique l’aire recherchée sur le support.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-normale',
    titre: 'Loi normale',
    situation: 'Quelle part d’une loi normale se situe entre deux bornes ?',
    mots: ['gaussienne', 'normale', 'cloche', 'écart-type', 'score z', 'centrer réduire'],
    resume:
      'La loi normale est symétrique et décrite par sa moyenne μ et son écart-type σ. Centrer et réduire traduit les bornes en nombre d’écarts-types par rapport à la moyenne.',
    formule: 'Z = (X − μ) / σ · P(a ≤ X ≤ b) = Φ((b − μ)/σ) − Φ((a − μ)/σ)',
    etapes: [
      'Dans un modèle de mesures normales, μ = 50 et σ = 4. Calculez la probabilité d’une mesure entre 46 et 54.',
      'Calculez les valeurs standardisées : (46 − 50)/4 = −1 et (54 − 50)/4 = 1.',
      'Entre −1 et 1, l’aire sous la densité normale standard vaut environ 68,27 %. Φ désigne le cumul de cette loi.',
    ],
    limite:
      'Le modèle suppose une distribution normale, qui a un support infini. La symétrie seule ne suffit pas. Pour les données bornées ou les valeurs extrêmes, vérifiez l’adéquation et la sensibilité aux queues.',
    fait: 'Le manuel NIST rappelle qu’environ 95,45 % de la masse d’une vraie loi normale est comprise dans l’intervalle centré à deux écarts-types de chaque côté.',
    refs: ['prob-normale'],
    liens: ['prob-uniforme', 'prob-tlc'],
    atelier: {
      champs: [
        quantite('mu', 'Moyenne μ', 50, -100, 100, 0.1),
        quantite('sigma', 'Écart-type σ', 4, 0.1, 100, 0.1),
        quantite('a', 'Borne inférieure', 46, -500, 500, 0.1),
        quantite('b', 'Borne supérieure', 54, -500, 500, 0.1),
      ],
      calcul({ mu, sigma, a, b }) {
        intervalle(a, b);
        const zA = (a - mu) / sigma,
          zB = (b - mu) / sigma;
        const p = aireNormale(zA, zB);
        return {
          resultats: [
            probabilite('Probabilité de l’intervalle', p),
            mesure('Borne standardisée a', zA),
            mesure('Borne standardisée b', zB),
            mesure('Variance', sigma ** 2),
          ],
          lecture: `Les bornes se trouvent à ${nombre(zA)} et ${nombre(zB)} écarts-types de la moyenne. La figure montre la fenêtre μ ± 4σ. Le calcul numérique inclut les queues jusqu’à 18 écarts-types.`,
          figure: densite({
            f: (x) => densiteNormale((x - mu) / sigma) / sigma,
            a,
            b,
            xMin: mu - 4 * sigma,
            xMax: mu + 4 * sigma,
            points: [mu],
            titreX: 'Valeur de X',
            label:
              'Densité normale centrée en μ. La zone remplie correspond à la partie visible de l’intervalle choisi.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-exponentielle',
    titre: 'Loi exponentielle',
    situation: 'Quel délai avant le prochain événement à taux constant ?',
    mots: ['exponentielle', 'délai', 'temps d’attente', 'survie', 'sans mémoire', 'taux constant'],
    resume:
      'Dans un processus de Poisson homogène, le temps jusqu’au prochain événement suit une loi exponentielle. Avec un taux λ par unité de temps, le temps d’attente moyen vaut 1/λ.',
    formule: 'P(T > t) = e⁻λᵗ · P(T ≤ t) = 1 − e⁻λᵗ · E[T] = 1/λ pour λ > 0 et t ≥ 0',
    etapes: [
      'Un modèle d’arrivées suppose λ = 0,5 par minute. La durée d’attente moyenne vaut deux minutes.',
      'La probabilité d’attendre plus de quatre minutes vaut exp(−0,5 × 4) = e⁻² ≈ 13,53 %.',
      'Le complémentaire, environ 86,47 %, donne la probabilité d’une arrivée dans les quatre minutes.',
    ],
    limite:
      'Le modèle est sans mémoire à taux constant. Il convient mal quand le taux dépend de l’ancienneté, de l’heure ou du dernier événement. La convention de paramètre peut utiliser l’échelle 1/λ.',
    fait: 'Le NIST présente cette loi comme un modèle de durée de vie à taux de panne instantané constant. Ce taux est λ et la durée moyenne avant panne est 1/λ.',
    refs: ['prob-expo'],
    liens: ['prob-poisson', 'prob-geometrique', 'prob-gamma'],
    atelier: {
      champs: [
        quantite('lambda', 'Taux par unité de temps λ', 0.5, 0.05, 8, 0.05),
        quantite('t', 'Délai étudié t', 4, 0, 80, 0.1),
      ],
      calcul({ lambda, t }) {
        const queue = Math.exp(-lambda * t);
        const limite = Math.max(t + 0.5 / lambda, 5 / lambda);
        return {
          resultats: [
            probabilite('Attendre plus que t', queue),
            probabilite('Événement avant ou à t', -Math.expm1(-lambda * t)),
            mesure('Attente moyenne', 1 / lambda),
            mesure('Attente médiane', Math.LN2 / lambda),
          ],
          lecture: `La probabilité de dépasser ${nombre(t)} unités de temps vaut ${pourcent(queue)}. La figure montre la partie visible de cette queue à droite du trait.`,
          figure: densite({
            f: (x) => lambda * Math.exp(-lambda * x),
            a: t,
            b: limite,
            xMin: 0,
            xMax: limite,
            titreX: 'Temps écoulé',
            label:
              'Densité exponentielle. La partie remplie représente la portion visible après le temps choisi.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-beta',
    titre: 'Loi bêta',
    situation: 'Comment représenter l’incertitude sur une proportion comprise entre zéro et un ?',
    mots: ['loi bêta', 'bêta-binomiale', 'conjugaison', 'proportion', 'a priori', 'a posteriori'],
    resume:
      'La loi bêta est une densité sur [0, 1]. Dans un modèle à essais de Bernoulli indépendants, une loi bêta a priori sur p reste bêta après observation des succès et des échecs.',
    formule: 'f(p) = pᵅ⁻¹(1 − p)ᵝ⁻¹ / B(α, β) · Beta(α, β) → Beta(α + s, β + e)',
    etapes: [
      'Supposez une probabilité de succès p inconnue avec une loi a priori Beta(2, 2). Les deux paramètres de forme sont positifs.',
      'Observez quatre succès et aucun échec. La loi a posteriori est Beta(2 + 4, 2 + 0) = Beta(6, 2).',
      'La moyenne a posteriori vaut 6 / (6 + 2) = 75 %. La probabilité a posteriori que p soit au plus 50 % vaut 6,25 %.',
    ],
    limite:
      'L’interprétation est conditionnelle au modèle de données et au choix de la loi a priori. La loi bêta générale accepte des paramètres réels positifs. Cet atelier utilise des entiers pour calculer le cumul par une somme binomiale.',
    fait: 'Avec une loi a priori uniforme Beta(1,1), la moyenne a posteriori avec s succès sur n essais s’écrit (s + 1)/(n + 2). Cette règle de succession est historiquement associée à Laplace.',
    refs: ['prob-conjugaison', 'prob-beta'],
    liens: ['prob-bayes', 'prob-bernoulli', 'prob-binomiale'],
    atelier: {
      champs: [
        quantite('alpha', 'Paramètre a priori α', 2, 1, 20),
        quantite('beta', 'Paramètre a priori β', 2, 1, 20),
        quantite('succes', 'Nombre de succès', 4, 0, 40),
        quantite('echecs', 'Nombre d’échecs', 0, 0, 40),
        quantite('t', 'Seuil de probabilité', 0.5, 0, 1, 0.01),
      ],
      calcul({ alpha, beta, succes, echecs, t }) {
        entier(alpha, 'Le paramètre α');
        entier(beta, 'Le paramètre β');
        entier(succes, 'Le nombre de succès');
        entier(echecs, 'Le nombre d’échecs');
        const a = alpha + succes,
          b = beta + echecs;
        const p = cumulBeta(a, b, t);
        return {
          resultats: [
            probabilite('Probabilité a posteriori que p ≤ seuil', p),
            ['Loi a posteriori', `Beta(${a}, ${b})`],
            probabilite('Moyenne a priori', alpha / (alpha + beta)),
            probabilite('Moyenne a posteriori', a / (a + b)),
          ],
          lecture: `Sous cette loi a priori et après les observations saisies, la chance que p soit au plus ${pourcent(t)} vaut ${pourcent(p)}. Courbe a priori en pointillés, loi a posteriori en trait plein.`,
          figure: densite({
            f: (x) => densiteBeta(a, b, x),
            a: 0,
            b: t,
            xMin: 0,
            xMax: 1,
            titreX: 'Probabilité de succès p',
            points: [
              a > 1 && b > 1 ? (a - 1) / (a + b - 2) : 0,
              alpha > 1 && beta > 1 ? (alpha - 1) / (alpha + beta - 2) : 0,
            ],
            reference: (x) => densiteBeta(alpha, beta, x),
            label:
              'Densités bêta a priori en pointillés et a posteriori en trait plein. L’aire remplie va de zéro au seuil.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-gamma',
    titre: 'Loi gamma',
    situation: 'Quel temps faut-il pour observer plusieurs événements à taux constant ?',
    mots: ['gamma', 'Erlang', 'temps d’attente', 'forme', 'taux', 'échelle'],
    resume:
      'La loi gamma décrit une variable positive avec un paramètre de forme α et un taux λ. Lorsque α est entier, elle décrit le temps jusqu’au αᵉ événement d’un processus de Poisson homogène.',
    formule: 'f(t) = λᵅ tᵅ⁻¹ e⁻λᵗ / Γ(α) · E[T] = α/λ · Var(T) = α/λ²',
    etapes: [
      'Supposez un taux de 0,5 arrivée par minute. Attendre la deuxième arrivée donne une loi gamma de forme 2 et de taux 0,5.',
      'Attendre plus de quatre minutes signifie compter au plus une arrivée sur quatre minutes. Le comptage est de Poisson avec moyenne 0,5 × 4 = 2.',
      'La probabilité vaut e⁻² + 2e⁻² ≈ 40,60 %. Le temps moyen vaut 2 / 0,5 = 4 minutes.',
    ],
    limite:
      'Pour le calcul via Poisson, la forme est un entier positif. La famille gamma accepte aussi des formes non entières. Certaines références emploient l’échelle 1/λ à la place du taux λ.',
    fait: 'En fiabilité, des composants identiques peuvent se relayer l’un après l’autre. Si leurs durées de vie sont exponentielles et indépendantes, et si la réserve et le relais ne tombent jamais en panne, la durée totale suit une loi gamma.',
    refs: ['prob-secours', 'prob-gamma'],
    liens: ['prob-poisson', 'prob-exponentielle'],
    atelier: {
      champs: [
        quantite('forme', 'Nombre d’événements α', 2, 1, 20),
        quantite('taux', 'Taux par unité de temps λ', 0.5, 0.05, 8, 0.05),
        quantite('t', 'Délai étudié t', 4, 0, 80, 0.1),
      ],
      calcul({ forme, taux: lambda, t }) {
        entier(forme, 'Le nombre d’événements');
        const queue = somme(sequences(0, forme - 1).map((k) => poisson(lambda * t, k)));
        // Calcul direct de la petite queue de Poisson évitant la soustraction près de 1.
        const cumul =
          lambda * t < forme
            ? somme(
                sequences(forme, Math.max(130, Math.ceil(lambda * t + 12 * Math.sqrt(lambda * t)))).map((k) =>
                  poisson(lambda * t, k),
                ),
              )
            : 1 - queue;
        const limite = Math.max(t + 0.5 / lambda, (forme + 5 * Math.sqrt(forme)) / lambda);
        return {
          resultats: [
            probabilite('Attendre plus que t', queue),
            probabilite('Événement atteint avant ou à t', cumul),
            mesure('Attente moyenne', forme / lambda),
            mesure('Variance', forme / lambda ** 2),
          ],
          lecture: `Le temps moyen jusqu’à l’événement numéro ${forme} est ${nombre(forme / lambda)}. L’aire remplie montre la partie visible après ${nombre(t)} unités de temps.`,
          figure: densite({
            f: (x) => lambda * poisson(lambda * x, forme - 1),
            a: t,
            b: limite,
            xMin: 0,
            xMax: limite,
            points: [(forme - 1) / lambda],
            titreX: 'Temps écoulé',
            label:
              'Densité gamma pour une forme entière. La partie remplie représente la portion visible après le temps choisi.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-student',
    titre: 'Loi t de Student',
    situation: 'Comment lire une statistique t quand la variance doit être estimée ?',
    mots: ['Student', 'loi t', 'Welch', 'degrés de liberté', 'valeur p', 'intervalle de confiance'],
    resume:
      'La loi t de Student est symétrique, avec des queues plus épaisses que celles de la loi normale centrée réduite. Elle sert de référence pour une moyenne standardisée par un écart-type estimé dans un échantillon normal. Quand les degrés de liberté augmentent, elle tend vers la loi normale standard.',
    formule: 'T = Z/√(V/ν), Z ∼ N(0, 1), V ∼ χ²(ν), Z et V indépendants',
    etapes: [
      'Sur 10 mesures indépendantes normales, pour tester une moyenne μ₀ quand l’écart-type est inconnu, calculez t = (moyenne − μ₀)/(s/√10).',
      'Sous l’hypothèse nulle, la statistique suit une loi t à ν = 10 − 1 = 9 degrés de liberté.',
      'Pour une valeur observée t ≈ 2,26216, les deux queues au-delà de |t| ont ensemble une probabilité d’environ 5 % sous cette hypothèse.',
    ],
    limite:
      'Le résultat exact en petit échantillon pour une moyenne repose sur la normalité et l’indépendance. Avec deux échantillons de variances inégales, Welch utilise des degrés de liberté approximatifs, souvent non entiers. Le choix du sens du test se fait avant de voir la statistique.',
    fait: 'La comparaison de deux moyennes indépendantes de Welch utilise l’approximation de Welch–Satterthwaite pour tenir compte de l’incertitude sur deux variances inconnues sans les supposer égales.',
    refs: ['prob-welch', 'prob-densite-t'],
    liens: ['welch', 'prob-normale', 'prob-chi2'],
    atelier: {
      champs: [
        quantite('nu', 'Degrés de liberté ν', 9, 1, 200, 0.1),
        quantite('t', 'Statistique observée t', 2.26, -20, 20, 0.01),
      ],
      calcul({ nu, t }) {
        const bilateral = studentBilaterale(nu, t);
        const queueHaute = t >= 0 ? bilateral / 2 : 1 - bilateral / 2;
        const queueBasse = t <= 0 ? bilateral / 2 : 1 - bilateral / 2;
        const limite = Math.max(4.5, Math.abs(t) + 1);
        const seuil = Math.abs(t);
        return {
          resultats: [
            probabilite('Deux queues P(|T| ≥ |t|)', bilateral),
            probabilite('Queue supérieure P(T ≥ t)', queueHaute),
            probabilite('Queue inférieure P(T ≤ t)', queueBasse),
          ],
          lecture:
            'Les aires remplies représentent les parties visibles des deux queues du test bilatéral. La courbe normale standard de comparaison est tracée en pointillés.',
          figure: densite({
            f: (x) => studentDensite(nu, x),
            xMin: -limite,
            xMax: limite,
            zones: [
              [-limite, -seuil],
              [seuil, limite],
            ],
            reference: densiteNormale,
            titreX: 'Statistique t',
            label: 'Densité de Student, queues bilatérales remplies et normale standard en pointillés',
          }),
        };
      },
    },
  },
  {
    id: 'prob-chi2',
    titre: 'Loi du χ²',
    situation: 'Quelle est la probabilité d’une somme élevée de carrés standardisés ?',
    mots: [
      'chi carré',
      'khi carré',
      'chi2',
      'degrés de liberté',
      'variance',
      'rapport de vraisemblance',
      'écart à l’ajustement',
    ],
    resume:
      'La somme des carrés de ν normales centrées réduites indépendantes suit une loi du χ² à ν degrés de liberté. Elle sert de référence pour plusieurs statistiques construites à partir d’écarts au carré.',
    formule: 'Si Z₁,…,Zᵥ ∼ N(0,1) et sont indépendantes, Σᵢ Zᵢ² ∼ χ²(ν) · χ²(ν) = Gamma(ν/2, taux 1/2)',
    etapes: [
      'Pour deux composantes normales centrées réduites indépendantes, prenez Z₁² + Z₂². La loi obtenue est un χ² de 2 degrés de liberté.',
      'Au seuil x = 4, cherchez la chance de dépasser 4. Avec ν = 2, la densité est exponentielle de taux 0,5.',
      'La queue supérieure vaut exp(−4/2) ≈ 13,53 %.',
    ],
    limite:
      'La référence χ² est exacte pour la variance d’un échantillon normal indépendant avec la statistique normalisée appropriée. Pour un rapport de vraisemblance, elle est souvent asymptotique et ses conditions peuvent échouer aux frontières des paramètres ou lorsque le modèle est singulier.',
    fait: 'Le test du NIST pour une variance normale spécifiée utilise (n − 1)s²/σ₀². La loi de référence a n − 1 degrés de liberté, car on a estimé la moyenne à partir des n mesures.',
    refs: ['prob-variance', 'prob-densite-chi2'],
    liens: ['vraisemblance-modeles', 'prob-gamma', 'prob-fisher'],
    atelier: {
      champs: [
        quantite('nu', 'Degrés de liberté ν', 2, 1, 160),
        quantite('x', 'Seuil de χ²', 4, 0, 360, 0.01),
      ],
      calcul({ nu, x }) {
        entier(nu, 'Le nombre de degrés de liberté');
        const queue = chi2Queue(nu, x);
        const debut = nu === 1 ? 0.02 : 0;
        const fin = Math.max(5, x + 1, nu + 5 * Math.sqrt(2 * nu));
        return {
          resultats: [
            probabilite('Queue supérieure P(χ² ≥ x)', queue),
            mesure('Moyenne', nu),
            mesure('Variance', 2 * nu),
          ],
          lecture: `L’aire remplie montre la partie visible après le seuil ${nombre(x)}. ${nu === 1 ? 'La densité diverge en 0. Le tracé part de 0,02, tandis que le calcul conserve tout le support.' : 'Le tracé s’arrête à droite, tandis que la probabilité inclut toute la queue.'}`,
          figure: densite({
            f: (u) => chi2Densite(nu, u),
            a: x,
            b: fin,
            xMin: debut,
            xMax: fin,
            points: [nu - 2],
            titreX: 'Statistique χ²',
            label: 'Densité du χ². La partie remplie représente la portion visible de la queue supérieure.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-fisher',
    titre: 'Loi F de Fisher–Snedecor',
    situation: 'Quel écart attendre quand on compare deux quantités de variance ?',
    mots: ['Fisher', 'Snedecor', 'loi F', 'rapport', 'variance', 'ANOVA', 'degrés de liberté'],
    resume:
      'La loi F décrit le rapport de deux variables χ² indépendantes, chacune divisée par ses degrés de liberté. En ANOVA classique, elle permet d’évaluer si la variation entre groupes dépasse ce qu’on attend sous l’hypothèse de moyennes égales.',
    formule: 'F = (U/ν₁)/(V/ν₂) · U ∼ χ²(ν₁), V ∼ χ²(ν₂), U et V indépendantes',
    etapes: [
      'Prenez deux variables indépendantes du χ² à deux degrés de liberté. En divisant chacune par deux, on obtient deux exponentielles de taux 1.',
      'Le rapport F a alors deux degrés de liberté au numérateur et deux au dénominateur.',
      'À x = 3, la probabilité de dépasser le seuil est 1/(1 + 3) = 25 %, dans ce cas particulier F(2, 2).',
    ],
    limite:
      'Le numérateur et le dénominateur ont un ordre. Les permuter remplace le rapport par son inverse et inverse l’ordre des degrés de liberté. La référence F exacte en ANOVA classique suppose des erreurs normales indépendantes et de variance commune.',
    fait: 'Dans une ANOVA à un facteur avec k groupes et N observations, la statistique F est le rapport du carré moyen entre groupes au carré moyen résiduel, avec k − 1 et N − k degrés de liberté.',
    refs: ['prob-anova', 'prob-densite-f'],
    liens: ['anova', 'prob-chi2'],
    atelier: {
      champs: [
        quantite('a', 'Degrés de liberté du numérateur', 2, 1, 160),
        quantite('b', 'Degrés de liberté du dénominateur', 2, 1, 160),
        quantite('x', 'Seuil du rapport F', 3, 0, 40, 0.01),
      ],
      calcul({ a, b, x }) {
        entier(a, 'Le nombre de degrés de liberté du numérateur');
        entier(b, 'Le nombre de degrés de liberté du dénominateur');
        const queue = fisherQueue(a, b, x);
        const debut = a === 1 ? 0.02 : 0;
        const fin = Math.max(5.5, x + 1);
        const mode = (b * Math.max(0, a - 2)) / (a * (b + 2));
        return {
          resultats: [
            probabilite('Queue supérieure P(F ≥ x)', queue),
            ['Loi de référence', `F(${a}, ${b})`],
            b > 2 ? mesure('Moyenne', b / (b - 2)) : ['Moyenne', 'Infinie'],
          ],
          lecture: `La figure remplit la partie visible de la queue supérieure. ${a === 1 ? 'La densité diverge en 0. Le tracé part de 0,02, tandis que le calcul conserve tout le support.' : 'La probabilité inclut aussi l’aire au-delà du bord droit.'}`,
          figure: densite({
            f: (u) => fisherDensite(a, b, u),
            a: x,
            b: fin,
            xMin: debut,
            xMax: fin,
            points: [mode],
            titreX: 'Statistique F',
            label:
              'Densité F de Fisher–Snedecor. La partie remplie représente la portion visible de la queue supérieure.',
          }),
        };
      },
    },
  },
  {
    id: 'prob-tlc',
    titre: 'Théorème central limite',
    situation: 'Quand la moyenne d’un grand échantillon peut-elle être approximée par une loi normale ?',
    mots: [
      'TCL',
      'théorème central limite',
      'limite centrale',
      'normalité asymptotique',
      'correction de continuité',
    ],
    resume:
      'Pour des observations indépendantes de même loi, avec variance finie et positive, la moyenne centrée et réduite se rapproche d’une normale standard lorsque n grandit. L’atelier compare une loi binomiale exacte à la normale correspondante.',
    formule: '√n (X̄ₙ − μ)/σ converge en loi vers N(0,1) lorsque n → ∞',
    etapes: [
      'Dans 10 essais indépendants avec p = 50 %, le nombre X de succès a pour moyenne 5 et variance 2,5.',
      'Le cumul exact P(X ≤ 5) vaut 62,30 %. Pour la normale, la correction de continuité remplace 5 par 5,5.',
      'Avec (5,5 − 5) / √2,5 ≈ 0,316, le cumul normal vaut environ 62,41 %. Modifiez n et p pour voir évoluer l’écart.',
    ],
    limite:
      'Le théorème décrit la loi de la moyenne, même si les observations ne suivent pas une loi normale. Aucun seuil n universel ne garantit une approximation précise. Une forte asymétrie, les queues ou la dépendance peuvent changer la qualité de l’approximation.',
    fait: 'Pour approcher une variable discrète par une normale, Penn State illustre la correction de continuité. Pour une masse au point entier k, on calcule l’aire normale entre k − 0,5 et k + 0,5.',
    refs: ['prob-approx', 'prob-tlc'],
    liens: ['prob-binomiale', 'prob-normale', 'prob-esperance'],
    atelier: {
      champs: [
        quantite('n', 'Nombre d’essais n', 10, 1, 200),
        taux('p', 'Probabilité d’un succès (%)', 50, 1, 99),
        quantite('k', 'Seuil en nombre de succès', 5, 0, 200),
      ],
      calcul({ n, p, k }) {
        entier(n, 'Le nombre d’essais');
        entier(k, 'Le seuil');
        if (k > n) throw new Error('Le seuil de succès doit être au plus égal au nombre d’essais.');
        const q = p / 100;
        const moyenne = n * q;
        const sigma = Math.sqrt(n * q * (1 - q));
        const z = (x) => (x - moyenne) / sigma;
        const labels = sequences(0, n);
        const masses = labels.map((x) => binomiale(n, q, x));
        const approx = labels.map((x) => aireNormale(z(x - 0.5), z(x + 0.5)));
        const exacte = bornerProbabilite(somme(masses.slice(0, k + 1)));
        const normale = aireNormale(-Infinity, z(k + 0.5));
        const ecart = (normale - exacte) * 100;
        return {
          resultats: [
            probabilite(`Au plus ${k}, binomiale exacte`, exacte),
            probabilite('Approximation normale corrigée', normale),
            [
              `Écart approximation − valeur exacte`,
              `${nombre(Math.abs(ecart) < 5e-6 ? 0 : ecart)} points de pourcentage`,
            ],
            mesure('Écart-type du nombre de succès', sigma),
          ],
          lecture: `Les barres sont binomiales. Les points donnent les masses normales entre deux demi-entiers. Le cumul de la normale inclut aussi sa queue sous −0,5, hors du support binomial.`,
          figure: barres(labels, masses, {
            selectionne: (x) => x <= k,
            compare: approx,
            repere: k,
            titreX: 'Nombre de succès',
            label:
              'Masses binomiales en barres et approximation normale en points. Le triangle marque le seuil du cumul.',
          }),
        };
      },
    },
  },
];

export const glossaire = {
  Événement: [
    'Ensemble d’issues d’une expérience aléatoire.',
    '« Obtenir un nombre pair » rassemble trois issues possibles sur un dé à six faces.',
  ],
  Intersection: ['Issues que deux événements ont en commun.', 'A ∩ B est l’événement « A et B ».'],
  Union: [
    'Issues qui appartiennent à au moins un événement.',
    'A ∪ B contient les issues de A seul, de B seul et celles que les deux ont en commun.',
  ],
  'Probabilité conditionnelle': [
    'Probabilité calculée parmi les issues qui satisfont une condition.',
    'Si P(B) > 0, P(A | B) vaut P(A ∩ B) / P(B).',
  ],
  'Probabilité a priori': [
    'Probabilité attribuée avant d’observer les données considérées.',
    'Dans Bayes, elle contribue à la probabilité a posteriori avec les probabilités des données sous chaque hypothèse.',
  ],
  'Probabilité a posteriori': [
    'Probabilité obtenue après mise à jour par les données.',
    'Elle dépend de la loi a priori et de la vraisemblance adoptées.',
  ],
  Indépendance: [
    'Deux événements A et B sont indépendants lorsque P(A ∩ B) = P(A) × P(B).',
    'Si P(B) est positive, l’indépendance implique que connaître B ne change pas P(A).',
  ],
  Espérance: [
    'Moyenne théorique d’une variable, lorsque cette moyenne existe.',
    'Pour des valeurs discrètes, multiplier chaque valeur par sa probabilité. Additionner les produits obtenus.',
  ],
  'Masse de probabilité': [
    'Probabilité attachée à une valeur précise d’une variable discrète.',
    'Pour un dé équilibré, la masse de probabilité de la valeur 6 est 1/6.',
  ],
  'Densité de probabilité': [
    'Fonction dont l’aire sur un intervalle donne sa probabilité.',
    'La densité à un seul point peut dépasser 1. C’est l’aire sur tout le support qui vaut 1.',
  ],
  Support: [
    'Ensemble des valeurs que la loi peut prendre au sens de son domaine de masse ou de densité.',
    'La loi binomiale de paramètres n et 0 < p < 1 est portée par les entiers de 0 à n.',
  ],
  'Fonction de répartition': [
    'La fonction F(x) donne la probabilité P(X ≤ x).',
    'Pour une loi continue, F(b) − F(a) donne la probabilité de l’intervalle de a à b.',
  ],
  'Coefficient binomial': [
    'Nombre de manières de choisir k éléments parmi n sans tenir compte de leur ordre.',
    'C(5,2) vaut 10, soit 5 × 4 possibilités ordonnées divisées par les deux ordres d’une même paire.',
  ],
  'Degrés de liberté': [
    'Paramètre d’une loi de référence souvent lié au nombre de composantes indépendantes qui restent après estimation.',
    'Pour un écart-type d’échantillon calculé après estimation de la moyenne, il reste n − 1 degrés de liberté.',
  ],
  'Théorème central limite': [
    'Résultat de convergence en loi vers une normale pour une somme ou une moyenne standardisée, sous certaines conditions.',
    'Le cas classique suppose des variables indépendantes de même loi avec variance finie et positive.',
  ],
};
