import {
  chainage,
  echantillon,
  encre,
  laiton,
  nombre,
  petrole,
  plan,
  planCarre,
  proportions,
  vecteur,
} from './figures.mjs';

const champ = (id, label, valeur, min, max, pas = 0.1, type = 'range') => ({
  id,
  label,
  valeur,
  min,
  max,
  pas,
  type,
});
const coord = (id, label, valeur) => champ(id, label, valeur, -5, 5);
const mesure = (label, x) => [label, nombre(x)];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
const O = [0, 0];
const tirets = 'stroke-dasharray="5 4"';
const str = (titre, url) => ({ texte: `Strang, G. (2010). ${titre}. MIT OpenCourseWare.`, url });
const kleitman = (titre, url) => ({
  texte: `Kleitman, D. (2005). ${titre}. In Calculus with applications (18.013A). MIT OpenCourseWare.`,
  url,
});
const stax = (titre, page) => ({
  texte: `Strang, G., & Herman, E. J. (2016). ${titre}. In Calculus volume 1. OpenStax.`,
  url: `https://openstax.org/books/calculus-volume-1/pages/${page}`,
});
const dbook = (titre, page) => ({
  texte: `Goodfellow, I., Bengio, Y., & Courville, A. (2016). ${titre}. In Deep learning. MIT Press.`,
  url: `https://www.deeplearningbook.org/contents/${page}.html`,
});

export const sources = {
  'math-cosinus': {
    texte:
      'Manning, C. D., Raghavan, P., & Schütze, H. (2008). The vector space model for scoring. In Introduction to information retrieval. Cambridge University Press.',
    url: 'https://nlp.stanford.edu/IR-book/pdf/irbookprint.pdf#page=146',
  },
  'math-matrices': kleitman(
    'Matrices and transformations',
    'https://ocw.mit.edu/ans7870/18/18.013a/textbook/HTML/chapter32/section05.html',
  ),
  'math-determinant': kleitman(
    'More on determinants',
    'https://ocw.mit.edu/ans7870/18/18.013a/textbook/HTML/chapter32/section04.html',
  ),
  'math-projection': str(
    'Lecture 16: Projection matrices and least squares',
    'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-16-projection-matrices-and-least-squares/',
  ),
  'math-eigen': str(
    'Lecture 21: Eigenvalues and eigenvectors',
    'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-21-eigenvalues-and-eigenvectors/',
  ),
  'math-acp': {
    texte:
      'Jolliffe, I. T., & Cadima, J. (2016). Principal component analysis: A review and recent developments. Philosophical Transactions of the Royal Society A: Mathematical, Physical and Engineering Sciences, 374(2065), 20150202.',
    url: 'https://doi.org/10.1098/rsta.2015.0202',
  },
  'math-explog': stax('Exponential and logarithmic functions', '1-5-exponential-and-logarithmic-functions'),
  'math-lineaire': stax(
    'Linear approximations and differentials',
    '4-2-linear-approximations-and-differentials',
  ),
  'math-chaine': stax('The chain rule', '3-6-the-chain-rule'),
  'math-mlp': dbook('Deep feedforward networks', 'mlp'),
  'math-numerique': dbook('Numerical computation', 'numerical'),
  'math-reg': dbook('Regularization for deep learning', 'regularization'),
  'math-optim': {
    texte: 'Boyd, S., & Vandenberghe, L. (2004). Convex optimization. Cambridge University Press.',
    url: 'https://web.stanford.edu/~boyd/cvxbook/',
  },
  'math-shannon': {
    texte:
      'Shannon, C. E. (1948). A mathematical theory of communication. The Bell System Technical Journal, 27(3), 379–423.',
    url: 'https://doi.org/10.1002/j.1538-7305.1948.tb01338.x',
  },
  'math-kl': {
    texte:
      'Kullback, S., & Leibler, R. A. (1951). On information and sufficiency. The Annals of Mathematical Statistics, 22(1), 79–86.',
    url: 'https://doi.org/10.1214/aoms/1177729694',
  },
};

export const fiches = [
  {
    id: 'math-vecteurs',
    titre: 'Vecteurs et produit scalaire',
    situation: 'Deux profils numériques pointent-ils dans des directions proches ?',
    mots: ['vecteur', 'dot product', 'cosinus', 'orthogonalité', 'angle', 'similarité'],
    resume:
      'Le produit scalaire combine les composantes correspondantes de deux vecteurs. Divisé par leurs longueurs, il donne le cosinus de leur angle. Un produit scalaire nul indique des directions perpendiculaires lorsque les deux vecteurs sont non nuls.',
    formule: 'u · v = Σᵢ uᵢvᵢ · cos θ = (u · v)/(‖u‖₂ ‖v‖₂) pour u et v non nuls',
    etapes: [
      'Prenez u = (2, 1) et v = (1, 2). Les deux vecteurs ont la même longueur √5.',
      'Multipliez les premières composantes et les secondes, puis additionnez. u · v = 2 × 1 + 1 × 2 = 4.',
      'Le cosinus vaut 4/5 = 0,8. L’angle vaut arccos(0,8), soit environ 36,87°.',
    ],
    limite:
      'Le cosinus est indéfini pour un vecteur nul. Le produit scalaire dépend des unités et de l’échelle des coordonnées. La normalisation par la longueur efface la taille globale du vecteur.',
    fait: 'En recherche d’information, un modèle vectoriel classique classe les documents par similarité cosinus entre leur vecteur de termes pondérés et le vecteur de la requête.',
    refs: ['math-cosinus'],
    liens: ['math-normes', 'math-projection', 'math-matrices'],
    atelier: {
      champs: [
        coord('ux', 'Vecteur u, première composante', 2),
        coord('uy', 'Vecteur u, seconde composante', 1),
        coord('vx', 'Vecteur v, première composante', 1),
        coord('vy', 'Vecteur v, seconde composante', 2),
      ],
      calcul({ ux, uy, vx, vy }) {
        const u = [ux, uy],
          v = [vx, vy];
        const scalaire = dot(u, v);
        const produitNormes = Math.hypot(...u) * Math.hypot(...v);
        const cos = produitNormes > 0 ? Math.max(-1, Math.min(1, scalaire / produitNormes)) : null;
        return {
          resultats: [
            mesure('Produit scalaire u · v', scalaire),
            mesure('Produit des longueurs', produitNormes),
            cos === null ? ['Cosinus', 'Indéfini'] : mesure('Cosinus', cos),
            cos === null ? ['Angle', 'Indéfini'] : ['Angle', `${nombre((Math.acos(cos) * 180) / Math.PI)}°`],
          ],
          lecture:
            cos === null
              ? 'Au moins un vecteur est nul. Son angle avec l’autre vecteur est indéfini.'
              : `Les vecteurs partent du même point. Le cosinus vaut ${nombre(cos)}. Le trait plein représente u et le trait pointillé v.`,
          figure: planCarre(
            [u, v],
            'Deux vecteurs à partir de l’origine. u en trait plein et v en pointillés.',
            ({ fleche }) => fleche(O, u) + fleche(O, v, laiton, tirets),
          ),
        };
      },
    },
  },
  {
    id: 'math-matrices',
    titre: 'Matrices et transformations',
    situation: 'Que devient un carré quand on applique une transformation linéaire ?',
    mots: ['matrice', 'déterminant', 'transformation', 'projection', 'cisaillement', 'produit matriciel'],
    resume:
      'Une matrice agit sur les vecteurs en combinant ses colonnes avec les coordonnées du vecteur. En dimension deux, le déterminant donne le facteur d’aire avec un signe d’orientation.',
    formule: 'A = [[a,b],[c,d]] → A(x,y) = (ax + by, cx + dy) · det(A) = ad − bc',
    etapes: [
      'Prenez A de première ligne (2, 1) et de seconde ligne (0, 1). Le premier vecteur de base devient (2, 0) et le second (1, 1).',
      'Additionnez ces images. Le sommet du carré situé en (1, 1) devient (3, 1).',
      'Le déterminant vaut 2 × 1 − 1 × 0 = 2. Le parallélogramme image a une aire de deux unités carrées et conserve l’orientation.',
    ],
    limite:
      'Le produit de matrices exige des dimensions compatibles, et l’ordre des facteurs compte. Un déterminant nul signale une perte de dimension. Une matrice seule représente une application linéaire qui fixe l’origine. Un biais ajouté représente une translation.',
    fait: 'En dimension n, la valeur absolue du déterminant est le facteur de volume. Le volume du parallélépipède construit sur les colonnes d’une matrice est donc |det(A)|.',
    refs: ['math-determinant', 'math-matrices'],
    liens: ['math-vecteurs', 'math-valeurs-propres'],
    atelier: {
      champs: [
        champ('a', 'Sur la ligne 1, colonne 1', 2, -3, 3),
        champ('b', 'Sur la ligne 1, colonne 2', 1, -3, 3),
        champ('c', 'Sur la ligne 2, colonne 1', 0, -3, 3),
        champ('d', 'Sur la ligne 2, colonne 2', 1, -3, 3),
      ],
      calcul({ a, b, c, d }) {
        const u = [a, c],
          v = [b, d],
          total = [a + b, c + d];
        const produit1 = a * d,
          produit2 = b * c;
        const difference = produit1 - produit2;
        const determinant =
          Math.abs(difference) <= Number.EPSILON * Math.max(Math.abs(produit1), Math.abs(produit2))
            ? 0
            : difference;
        return {
          resultats: [
            mesure('Déterminant', determinant),
            mesure('Aire de l’image du carré', Math.abs(determinant)),
            ['Image de (1, 0)', vecteur(u)],
            ['Image de (0, 1)', vecteur(v)],
            ['Image de (1, 1)', vecteur(total)],
          ],
          lecture:
            determinant === 0
              ? 'L’image du carré a une aire nulle. Elle se réduit à un segment ou un point.'
              : `Le parallélogramme image est en trait plein. Son aire vaut ${nombre(Math.abs(determinant))} et l’orientation est ${determinant > 0 ? 'conservée' : 'inversée'}.`,
          figure: planCarre(
            [u, v, total, [1, 1]],
            'Carré unité en pointillés et image par la matrice en trait plein',
            ({ courbe, point }) =>
              courbe([O, [1, 0], [1, 1], [0, 1]], laiton, `${tirets} stroke-width="2.3"`, true) +
              courbe([O, u, total, v], petrole, 'stroke-width="2.5"', true) +
              point(total),
          ),
        };
      },
    },
  },
  {
    id: 'math-valeurs-propres',
    titre: 'Valeurs et vecteurs propres',
    situation: 'Dans quelles directions cette transformation étire-t-elle sans tourner ?',
    mots: ['valeur propre', 'vecteur propre', 'eigenvalue', 'spectre', 'diagonalisation', 'ACP', 'PCA'],
    resume:
      'Un vecteur propre non nul conserve sa droite après transformation. La valeur propre donne le facteur d’échelle signé. Si elle vaut zéro, la transformation envoie toute la droite sur l’origine.',
    formule: 'Av = λv avec v ≠ 0 · Pour A = [[a,b],[b,a]], λ₁ = a + b et λ₂ = a − b',
    etapes: [
      'Prenez la matrice symétrique dont la diagonale vaut 2 et les autres coefficients 1.',
      'Appliquez-la à (1, 1), qui devient (3, 3). La valeur propre associée vaut 3.',
      'Appliquez-la à (1, −1), qui devient (1, −1). La deuxième valeur propre vaut 1.',
    ],
    limite:
      'Une matrice réelle quelconque peut ne pas avoir de base de vecteurs propres réels. Ici la symétrie garantit une base orthogonale. Quand les deux valeurs propres coïncident dans cet atelier, toutes les directions sont propres.',
    fait: 'L’ACP classique sur une matrice de covariance associe les directions principales à ses vecteurs propres. Les valeurs propres donnent les variances des composantes dans ces directions.',
    refs: ['math-acp', 'math-eigen'],
    liens: ['math-matrices', 'math-projection'],
    atelier: {
      champs: [
        champ('a', 'Coefficient diagonal a', 2, -3, 3),
        champ('b', 'Coefficient hors diagonale b', 1, -3, 3),
      ],
      calcul({ a, b }) {
        const plus = a + b,
          moins = a - b;
        const vp = [plus, plus],
          vm = [moins, -moins];
        return {
          resultats: [
            mesure('Valeur propre de (1, 1)', plus),
            mesure('Valeur propre de (1, −1)', moins),
            ['Image de (1, 1)', vecteur(vp)],
            ['Image de (1, −1)', vecteur(vm)],
          ],
          lecture:
            b === 0
              ? 'Les valeurs propres coïncident. Toute direction est propre dans cette matrice.'
              : 'Les deux images restent sur les diagonales en pointillés. Une flèche en sens inverse correspond à une valeur propre négative. Un cercle vide à l’origine représente une image nulle.',
          figure: planCarre(
            [vp, vm, [1, 1]],
            'Diagonales propres en pointillés et images des deux vecteurs en flèches',
            ({ fleche, segment }) => {
              const r = Math.max(1.5, ...[plus, moins].map(Math.abs)) + 0.25;
              return (
                segment([-r, -r], [r, r], encre, tirets) +
                segment([-r, r], [r, -r], encre, tirets) +
                fleche(O, vp) +
                fleche(O, vm, laiton)
              );
            },
          ),
        };
      },
    },
  },
  {
    id: 'math-projection',
    titre: 'Projection et moindres carrés',
    situation: 'Quel point d’une droite est le plus proche d’une observation ?',
    mots: ['projection orthogonale', 'moindres carrés', 'résidu', 'régression linéaire', 'distance'],
    resume:
      'La projection orthogonale d’un vecteur v sur une droite donne le point de la droite le plus proche. Le résidu entre v et sa projection est perpendiculaire à cette droite.',
    formule: 'projᵤ(v) = (u · v)/(u · u) × u · u · (v − projᵤ(v)) = 0',
    etapes: [
      'Projetez v = (3, 4) sur la droite engendrée par u = (2, 0).',
      'Le coefficient vaut (2 × 3 + 0 × 4)/(2² + 0²) = 6/4 = 1,5. Multipliez u par 1,5 pour obtenir (3, 0).',
      'Le résidu est (3, 4) − (3, 0) = (0, 4), de longueur 4. Son produit scalaire avec u vaut zéro.',
    ],
    limite:
      'Le vecteur qui définit la droite doit être non nul. En régression, la projection s’applique au vecteur des réponses dans l’espace engendré par les colonnes du plan d’expérience. Si ces colonnes sont dépendantes, plusieurs coefficients peuvent produire la même projection.',
    fait: 'Dans la régression linéaire ordinaire, les valeurs ajustées sont la projection du vecteur des observations sur l’espace engendré par les colonnes de la matrice des prédicteurs.',
    refs: ['math-projection'],
    liens: ['math-vecteurs', 'math-normes', 'math-gradient'],
    atelier: {
      champs: [
        coord('ux', 'Direction u, première composante', 2),
        coord('uy', 'Direction u, seconde composante', 0),
        coord('vx', 'Observation v, première composante', 3),
        coord('vy', 'Observation v, seconde composante', 4),
      ],
      calcul({ ux, uy, vx, vy }) {
        const u = [ux, uy],
          v = [vx, vy];
        const longueur = Math.hypot(...u);
        if (longueur === 0) throw new Error('Choisissez un vecteur non nul pour définir la droite.');
        const k = dot(u, v) / dot(u, u);
        const p = [k * ux, k * uy];
        const res = [vx - p[0], vy - p[1]];
        const rayon = Math.max(2, Math.hypot(...p), longueur);
        const e = u.map((x) => (x * rayon) / longueur);
        return {
          resultats: [
            ['Projection sur la droite', vecteur(p)],
            mesure('Distance à la droite', Math.hypot(...res)),
            ['Vecteur résiduel', vecteur(res)],
            mesure('Produit scalaire du résidu et de u', dot(res, u)),
          ],
          lecture:
            'Le cercle vide est le pied de la projection. Le segment en pointillés relie ce pied à l’observation et est perpendiculaire à la droite.',
          figure: planCarre(
            [u, v, e],
            'Observation en point plein, projection en point vide, droite en trait plein et résidu en pointillés',
            ({ segment, point }) =>
              segment(
                e.map((x) => -x),
                e,
                encre,
                'stroke-width="2"',
              ) +
              segment(p, v, laiton, `${tirets} stroke-width="2.5"`) +
              point(v) +
              point(p, laiton, true),
          ),
        };
      },
    },
  },
  {
    id: 'math-log-exp',
    titre: 'Exponentielle et logarithme',
    situation: 'Comment normaliser deux scores de modèle sans provoquer de dépassement numérique ?',
    mots: ['exponentielle', 'logarithme', 'log-sum-exp', 'logsumexp', 'softmax', 'stabilité numérique'],
    resume:
      'L’exponentielle change les sommes en produits. Le logarithme change les produits positifs en sommes. Soustraire le score maximal avant d’exponentier préserve les rapports et stabilise la normalisation softmax.',
    formule: 'log(eᵃ + eᵇ) = m + log(eᵃ⁻ᵐ + eᵇ⁻ᵐ), m = max(a,b)',
    etapes: [
      'Deux classes ont les scores bruts 1 000 et 999. Leurs exponentielles directes dépassent la plage des nombres à virgule flottante usuels.',
      'Soustrayez m = 1 000 aux deux scores. On obtient les valeurs stables e⁰ = 1 et e⁻¹ ≈ 0,36788.',
      'La somme logarithmique vaut 1 000 + log(1 + e⁻¹) ≈ 1 000,31326. La probabilité softmax de la première classe vaut 1/(1 + e⁻¹) ≈ 73,11 %.',
    ],
    limite:
      'Le logarithme naturel exige un argument strictement positif. La softmax normalise des scores relatifs. L’étalonnage des probabilités par rapport à des fréquences observées doit être vérifié sur des données adaptées.',
    fait: 'Le manuel de Goodfellow, Bengio et Courville recommande de soustraire la plus grande entrée avant de calculer softmax, pour préserver au moins un terme égal à 1 et éviter un débordement à l’exponentiation.',
    refs: ['math-numerique', 'math-explog'],
    liens: ['math-entropie', 'math-chaine'],
    atelier: {
      champs: [
        champ('a', 'Score brut a', 1000, -2000, 2000, 0.1, 'number'),
        champ('b', 'Score brut b', 999, -2000, 2000, 0.1, 'number'),
      ],
      calcul({ a, b }) {
        const m = Math.max(a, b);
        const logSomme = Math.log1p(Math.exp(-Math.abs(a - b)));
        const lse = m + logSomme;
        const logA = a - m - logSomme,
          logB = b - m - logSomme;
        const pA = Math.exp(logA),
          pB = Math.exp(logB);
        return {
          resultats: [
            mesure('Logarithme de la somme des exponentielles', lse),
            mesure('Probabilité softmax de la classe A', pA),
            mesure('Probabilité softmax de la classe B', pB),
            mesure('Log-probabilité de la classe A', logA),
            mesure('Log-probabilité de la classe B', logB),
          ],
          lecture: `Le plus grand score recentré vaut 0. La courbe donne la probabilité de A en fonction de l’écart a − b. Le point marque le réglage choisi. Les log-probabilités donnent accès aux valeurs trop petites pour l’affichage décimal.`,
          figure: plan({
            xMin: Math.min(-6, a - b - 1),
            xMax: Math.max(6, a - b + 1),
            yMin: 0,
            yMax: 1,
            titreX: 'Écart entre les scores, a − b',
            titreY: 'Probabilité de A',
            label:
              'Probabilité de la classe A selon la différence des scores, avec le point correspondant aux valeurs saisies',
            tracage({ courbe, point }) {
              const g = (x) => 1 / (1 + Math.exp(-x));
              const min = Math.min(-6, a - b - 1),
                max = Math.max(6, a - b + 1);
              return courbe([[min, g(min)], ...echantillon(g, -6, 6), [max, g(max)]]) + point([a - b, pA]);
            },
          }),
        };
      },
    },
  },
  {
    id: 'math-derivee',
    titre: 'Dérivée et approximation locale',
    situation: 'Quelle variation prévoir lorsqu’on change légèrement une entrée ?',
    mots: ['dérivée', 'tangente', 'pente', 'différentielle', 'Taylor', 'approximation locale'],
    resume:
      'La dérivée mesure la pente locale de la fonction. Si la fonction est dérivable, la tangente donne une approximation du changement pour un déplacement suffisamment petit.',
    formule: 'f′(x) = limₕ→₀ [f(x + h) − f(x)] / h · f(x + h) ≈ f(x) + hf′(x)',
    etapes: [
      'Prenez f(x) = x² au point x = 2. La valeur de départ vaut 4, la dérivée locale vaut f′(2) = 4.',
      'Pour un déplacement h = 0,5, prédisez f(2,5) ≈ 4 + 0,5 × 4 = 6.',
      'La vraie valeur est 6,25. L’écart vaut 0,25. Pour cette fonction, l’écart vaut h² et décroît quand |h| diminue.',
    ],
    limite:
      'La droite tangente décrit un voisinage. Une forte courbure ou un grand déplacement peut dégrader l’approximation. Une fonction comme |x| n’a pas de dérivée au point zéro.',
    fait: 'OpenStax applique l’approximation linéaire à la propagation d’une petite erreur de mesure. Le changement de volume d’une sphère, par exemple, est approximé par 4πr² fois le changement de rayon.',
    refs: ['math-lineaire'],
    liens: ['math-chaine', 'math-gradient', 'math-convexite'],
    atelier: {
      champs: [
        champ('x', 'Position de départ x', 2, -3, 3),
        champ('h', 'Déplacement h', 0.5, -1.5, 1.5, 0.05),
      ],
      calcul({ x, h }) {
        const f = (u) => u * u;
        const pente = 2 * x;
        const tangent = (u) => f(x) + (u - x) * pente;
        const arrivee = x + h,
          vrai = f(arrivee),
          estime = tangent(arrivee);
        const a = Math.min(x - 1, arrivee - 0.35),
          b = Math.max(x + 1, arrivee + 0.35);
        const min = Math.min(0, tangent(a), tangent(b)) - 0.25,
          max = Math.max(f(a), f(b)) + 0.45;
        return {
          resultats: [
            mesure('Pente au point x', pente),
            mesure('Valeur prédite par la tangente', estime),
            mesure('Valeur calculée', vrai),
            mesure('Écart entre la valeur et sa prédiction', h ** 2),
          ],
          lecture: `Le cercle vide marque la prédiction sur la tangente pointillée. Le point plein marque la valeur calculée. L’écart vaut ${nombre(h ** 2)}.`,
          figure: plan({
            xMin: a,
            xMax: b,
            yMin: min,
            yMax: max,
            titreY: 'Valeur de f',
            label: 'Parabole en trait plein et tangente en pointillés, avec l’écart de prédiction',
            tracage: ({ courbe, segment, point }) =>
              courbe(echantillon(f, a, b)) +
              segment([a, tangent(a)], [b, tangent(b)], laiton, `${tirets} stroke-width="2"`) +
              point([x, f(x)]) +
              segment([arrivee, estime], [arrivee, vrai], encre, 'stroke-width="2"') +
              point([arrivee, vrai]) +
              point([arrivee, estime], laiton, true),
          }),
        };
      },
    },
  },
  {
    id: 'math-chaine',
    titre: 'Règle de la chaîne',
    situation: 'Comment calculer la dérivée d’un résultat construit en plusieurs étapes ?',
    mots: [
      'composition',
      'règle de la chaîne',
      'chain rule',
      'rétropropagation',
      'différentiation automatique',
    ],
    resume:
      'Pour dériver une composition, multipliez la dérivée locale de chaque étape le long du chemin. Si plusieurs chemins contribuent à la même entrée dans un graphe, additionnez leurs contributions.',
    formule: 'Si z = g(x) et y = f(z), dy/dx = (dy/dz) × (dz/dx)',
    etapes: [
      'Prenez la composition z = wx + b et y = z², avec x = 2, w = 3 et b = −1.',
      'Calculez z = 5 et y = 25. Les dérivées locales sont dy/dz = 2z = 10 et dz/dx = w = 3.',
      'La dérivée totale par rapport à x vaut 10 × 3 = 30. Par rapport à w, dz/dw = x = 2, d’où dy/dw = 10 × 2 = 20.',
    ],
    limite:
      'Les dérivées des fonctions composées doivent exister au point considéré pour appliquer cette formule classique. Pour des vecteurs, les matrices jacobiennes remplacent les pentes et l’ordre de multiplication compte.',
    fait: 'La rétropropagation applique la règle de la chaîne sur un graphe de calcul. Le calcul du gradient remonte de la perte vers les paramètres en réutilisant les quantités intermédiaires.',
    refs: ['math-mlp', 'math-chaine'],
    liens: ['math-derivee', 'math-gradient'],
    atelier: {
      champs: [coord('x', 'Entrée x', 2), coord('w', 'Poids w', 3), coord('b', 'Biais b', -1)],
      calcul({ x, w, b }) {
        const z = w * x + b,
          y = z * z;
        return {
          resultats: [
            mesure('Intermédiaire z', z),
            mesure('Sortie y', y),
            mesure('Dérivée par rapport à x', 2 * z * w),
            mesure('Dérivée par rapport à w', 2 * z * x),
            mesure('Dérivée par rapport à b', 2 * z),
          ],
          lecture: `La première opération donne z = ${nombre(z)}. La pente locale du carré est ${nombre(2 * z)}. Pour obtenir dy/dx, multipliez cette pente par w = ${nombre(w)}.`,
          figure: chainage(x, z, y, w),
        };
      },
    },
  },
  {
    id: 'math-gradient',
    titre: 'Gradient et descente',
    situation: 'Dans quelle direction déplacer plusieurs paramètres pour faire baisser un coût ?',
    mots: [
      'gradient',
      'descente de gradient',
      'taux d’apprentissage',
      'learning rate',
      'optimisation',
      'courbes de niveau',
    ],
    resume:
      'Le gradient réunit les dérivées partielles. Le long d’un déplacement de norme euclidienne donnée, l’opposé du gradient donne la direction de plus forte diminution locale. Le taux d’apprentissage règle la taille du pas.',
    formule: '∇f = (∂f/∂x, ∂f/∂y) · (x, y) suivant = (x, y) − η ∇f(x, y)',
    etapes: [
      'Minimisez f(x, y) = (x² + 4y²)/2 depuis (2, 1). Le coût initial vaut 4.',
      'Le gradient de f est (x, 4y). Au point de départ il vaut (2, 4).',
      'Avec η = 0,25, le nouveau point est (2, 1) − 0,25 × (2, 4) = (1,5, 0). Le coût baisse à 1,125.',
    ],
    limite:
      'Un grand pas peut dépasser la région de baisse locale et augmenter le coût. En optimisation non convexe, un gradient nul peut aussi correspondre à un maximum ou à un point selle.',
    fait: 'Boyd et Vandenberghe décrivent la recherche linéaire avec retour arrière, qui réduit le pas jusqu’à vérifier une condition de diminution suffisante de l’objectif.',
    refs: ['math-optim'],
    liens: ['math-derivee', 'math-chaine', 'math-convexite'],
    atelier: {
      champs: [
        champ('x', 'Premier paramètre initial x', 2, -4, 4),
        champ('y', 'Second paramètre initial y', 1, -4, 4),
        champ('c', 'Courbure sur y', 4, 0.5, 6),
        champ('eta', 'Taux d’apprentissage η', 0.25, 0, 1, 0.01),
      ],
      calcul({ x, y, c, eta }) {
        const f = ([u, v]) => (u * u + c * v * v) / 2;
        const start = [x, y],
          grad = [x, c * y];
        const end = [x - eta * grad[0], y - eta * grad[1]];
        const avant = f(start),
          apres = f(end);
        const niveau = Math.max(1, avant);
        const grandsAxes = [Math.sqrt(2 * niveau), Math.sqrt((2 * niveau) / c)];
        return {
          resultats: [
            mesure('Coût initial', avant),
            ['Gradient initial', vecteur(grad)],
            ['Point après le pas', vecteur(end)],
            mesure('Coût après le pas', apres),
            mesure('Variation du coût', apres - avant),
          ],
          lecture: `La flèche figure le déplacement. Le coût évolue de ${nombre(avant)} à ${nombre(apres)}. Chaque ellipse réunit des points de même coût.`,
          figure: planCarre(
            [start, end, grandsAxes],
            'Courbes de niveau elliptiques, point initial plein et point suivant entouré, reliés par une flèche',
            ({ courbe, fleche, point }) =>
              [0.25, 0.5, 1]
                .map((r) =>
                  courbe(
                    echantillon((u) => u, 0, 2 * Math.PI, 100).map(([u]) => [
                      grandsAxes[0] * Math.sqrt(r) * Math.cos(u),
                      grandsAxes[1] * Math.sqrt(r) * Math.sin(u),
                    ]),
                    encre,
                    `${tirets} opacity="0.58"`,
                    true,
                  ),
                )
                .join('') +
              fleche(start, end) +
              point(start) +
              point(end, laiton, true),
          ),
        };
      },
    },
  },
  {
    id: 'math-convexite',
    titre: 'Convexité et courbure',
    situation: 'Peut-on écarter les minima locaux moins bons que le minimum global ?',
    mots: ['convexe', 'Jensen', 'courbure', 'dérivée seconde', 'minimum global', 'non-convexe'],
    resume:
      'Sur un domaine convexe, une fonction convexe reste sous les segments reliant deux points de son graphe. Pour une fonction deux fois dérivable sur un intervalle, une dérivée seconde partout positive ou nulle assure la convexité.',
    formule: 'f((1 − t)a + tb) ≤ (1 − t)f(a) + tf(b), 0 ≤ t ≤ 1',
    etapes: [
      'Dans l’atelier, f(x) = x⁴/4 − cx²/2. Pour c = 1, les valeurs aux points a = −1 et b = 1 valent chacune −0,25.',
      'Le point milieu sur la courbe a pour valeur f(0) = 0. Sur la corde reliant les deux extrémités, la hauteur du milieu vaut −0,25.',
      'La courbe dépasse cette corde au milieu. Ce contre-exemple prouve que f n’est pas convexe sur [−1, 1].',
    ],
    limite:
      'Une seule corde suffit pour invalider la convexité si la courbe la dépasse. Pour établir la convexité, il faut une preuve valable sur tout le domaine. Sur un domaine ouvert et convexe, une fonction deux fois différentiable est convexe si et seulement si sa hessienne est partout semi-définie positive.',
    fait: 'Dans un problème d’optimisation convexe, tout minimum local sur l’ensemble admissible est aussi un minimum global. La convexité seule ne garantit pas l’unicité du minimiseur.',
    refs: ['math-optim'],
    liens: ['math-gradient', 'math-derivee'],
    atelier: {
      champs: [
        champ('a', 'Abscisse a', -1, -2, 2),
        champ('b', 'Abscisse b', 1, -2, 2),
        champ('t', 'Part accordée à b', 0.5, 0, 1, 0.05),
        champ('c', 'Paramètre de forme c', 1, -2, 3),
      ],
      calcul({ a, b, t, c }) {
        const f = (x) => x ** 4 / 4 - (c * x ** 2) / 2;
        const h = (1 - t) * a + t * b,
          valeur = f(h),
          corde = (1 - t) * f(a) + t * f(b);
        const marge = Math.max(1.05, Math.abs(a) + 0.15, Math.abs(b) + 0.15);
        const domaine = echantillon(f, -marge, marge);
        const ys = domaine.map(([, y]) => y);
        return {
          resultats: [
            mesure('Hauteur sur la courbe', valeur),
            mesure('Hauteur sur la corde', corde),
            mesure('Corde moins courbe', corde - valeur),
            ['Convexité sur la droite réelle', c <= 0 ? 'Convexe' : 'Non convexe'],
          ],
          lecture:
            corde - valeur < -1e-10
              ? 'Le point plein sur la courbe est au-dessus de la corde. Cette corde suffit à invalider la convexité.'
              : 'La courbe est au niveau de la corde ou en dessous au point observé. La dérivée seconde 3x² − c permet de décider sur tout le domaine.',
          figure: plan({
            xMin: -marge,
            xMax: marge,
            yMin: Math.min(...ys, valeur, corde) - 0.1,
            yMax: Math.max(...ys, valeur, corde) + 0.1,
            titreY: 'Valeur de f',
            label:
              'Fonction en trait plein, corde en pointillés, point plein sur la fonction et point vide sur la corde',
            tracage: ({ courbe, segment, point }) =>
              courbe(domaine) +
              segment([a, f(a)], [b, f(b)], laiton, `${tirets} stroke-width="2.5"`) +
              segment([h, valeur], [h, corde], encre, 'stroke-width="2"') +
              point([h, valeur]) +
              point([h, corde], laiton, true),
          }),
        };
      },
    },
  },
  {
    id: 'math-normes',
    titre: 'Normes et distances',
    situation: 'Quelle mesure de distance convient à des écarts sur plusieurs coordonnées ?',
    mots: ['norme', 'distance', 'euclidienne', 'Manhattan', 'Chebyshev', 'L1', 'L2', 'L∞'],
    resume:
      'Appliquer une norme à la différence de deux vecteurs définit leur distance. La norme L₁ additionne les écarts absolus, la norme L₂ mesure la distance euclidienne et la norme L∞ retient le plus grand écart absolu.',
    formule: '‖v‖₁ = Σᵢ |vᵢ| · ‖v‖₂ = √(Σᵢ vᵢ²) · ‖v‖∞ = maxᵢ |vᵢ|',
    etapes: [
      'Le vecteur d’écarts entre deux objets est v = (3, 4).',
      'La distance L₁ vaut |3| + |4| = 7. La distance euclidienne vaut √(3² + 4²) = 5.',
      'La distance L∞ vaut max(|3|, |4|) = 4. Cette mesure retient l’écart le plus grand parmi les coordonnées.',
    ],
    limite:
      'Additionner des coordonnées de natures ou d’unités différentes suppose un choix de représentation. Une mise à l’échelle pertinente dépend du sens des variables et du problème étudié.',
    fait: 'En régularisation des modèles, une pénalité L₁ peut conduire à des coefficients exactement nuls. Une pénalité quadratique L₂ tend à réduire les amplitudes des coefficients.',
    refs: ['math-reg', 'math-optim'],
    liens: ['math-vecteurs', 'math-projection', 'math-gradient'],
    atelier: {
      champs: [
        coord('x', 'Écart sur la première coordonnée', 3),
        coord('y', 'Écart sur la seconde coordonnée', 4),
      ],
      calcul({ x, y }) {
        const u = [x, y];
        const l1 = Math.abs(x) + Math.abs(y),
          l2 = Math.hypot(x, y),
          linf = Math.max(Math.abs(x), Math.abs(y));
        return {
          resultats: [mesure('Distance L₁', l1), mesure('Distance L₂', l2), mesure('Distance L∞', linf)],
          lecture:
            x === 0 || y === 0
              ? 'Un déplacement sur un seul axe a la même longueur selon les trois distances.'
              : 'Le segment direct mesure L₂. Le chemin en deux segments à angle droit et en pointillés montre L₁. Le segment de longueur maximale parmi ces deux segments donne L∞.',
          figure: planCarre(
            [u],
            'Segment direct en trait plein et chemin orthogonal en pointillés, de l’origine au vecteur d’écarts',
            ({ segment, point }) =>
              segment(O, [x, 0], laiton, `${tirets} stroke-width="2.5"`) +
              segment([x, 0], u, laiton, `${tirets} stroke-width="2.5"`) +
              segment(O, u, petrole, 'stroke-width="2.5"') +
              point(u),
          ),
        };
      },
    },
  },
  {
    id: 'math-entropie',
    titre: 'Entropie et divergence KL',
    situation: 'Comment mesurer l’incertitude d’une loi et l’écart d’un modèle à cette loi ?',
    mots: [
      'Shannon',
      'entropie',
      'divergence KL',
      'Kullback-Leibler',
      'entropie croisée',
      'information',
      'nats',
    ],
    resume:
      'L’entropie mesure l’incertitude sous une loi P. La divergence de Kullback–Leibler mesure le surcoût de prédiction ou de codage sous une loi Q quand les issues suivent P. L’entropie croisée est la somme des deux.',
    formule: 'H(P) = −Σᵢ pᵢ ln pᵢ · Dₖₗ(P‖Q) = Σᵢ pᵢ ln(pᵢ/qᵢ) · H(P,Q) = H(P) + Dₖₗ(P‖Q)',
    etapes: [
      'Supposez que P donne une chance sur deux à chaque issue, tandis que Q prévoit 75 % pour l’issue 1 et 25 % pour l’issue 0.',
      'L’entropie de P est −2 × 0,5 ln(0,5) = ln(2) ≈ 0,69315 nat.',
      'La divergence vaut 0,5 ln(0,5/0,75) + 0,5 ln(0,5/0,25) ≈ 0,14384 nat. L’entropie croisée vaut environ 0,83699 nat.',
    ],
    limite:
      'KL est asymétrique. Toute issue possible selon P que Q déclare impossible donne une divergence infinie. Une issue impossible selon P contribue zéro. Le choix du logarithme fixe l’unité, en nats pour ln et en bits pour log₂.',
    fait: 'Shannon formule l’entropie comme mesure de l’incertitude des messages d’une source. En base 2, une source à deux issues équiprobables a une entropie d’un bit par symbole.',
    refs: ['math-shannon', 'math-kl'],
    liens: ['prob-bernoulli', 'math-log-exp'],
    atelier: {
      champs: [
        champ('p', 'Probabilité de l’issue 1 sous P', 0.5, 0, 1, 0.01),
        champ('q', 'Probabilité de l’issue 1 sous Q', 0.75, 0, 1, 0.01),
      ],
      calcul({ p, q }) {
        const terme = (r, s) => (r === 0 ? 0 : -r * Math.log(s));
        const h = terme(p, p) + terme(1 - p, 1 - p);
        const croisee = terme(p, q) + terme(1 - p, 1 - q);
        const divergence = Math.max(0, croisee - h);
        return {
          resultats: [
            mesure('Entropie de P en nats', h),
            mesure('Divergence KL(P‖Q) en nats', divergence),
            mesure('Entropie croisée en nats', croisee),
          ],
          lecture: Number.isFinite(divergence)
            ? `La divergence vaut ${nombre(divergence)} nat. Dans chaque paire de barres, P précède Q.`
            : 'Q attribue une probabilité nulle à une issue possible selon P. L’entropie croisée et la divergence sont infinies.',
          figure: proportions(p, q),
        };
      },
    },
  },
];

export const glossaire = {
  Vecteur: [
    'Liste ordonnée de composantes, ou déplacement représenté par ces composantes.',
    'Un exemple à deux dimensions décrit un déplacement horizontal et vertical.',
  ],
  'Produit scalaire': [
    'Somme des produits des coordonnées de même position.',
    'Pour (1, 2) et (3, 4), il vaut 1 × 3 + 2 × 4 = 11.',
  ],
  Matrice: [
    'Tableau de coefficients qui peut représenter une transformation linéaire.',
    'La jᵉ colonne donne l’image du jᵉ vecteur de la base canonique.',
  ],
  Déterminant: [
    'Nombre associé à une matrice carrée qui mesure un facteur de volume signé.',
    'Un déterminant nul signale que la transformation n’est pas inversible.',
  ],
  'Valeur propre': [
    'Facteur par lequel une matrice agit sur un vecteur propre associé.',
    'Le vecteur propre doit être non nul et satisfait Av = λv.',
  ],
  'Projection orthogonale': [
    'Point d’un sous-espace qui se trouve au plus près d’un vecteur.',
    'Le résidu entre vecteur et projection est perpendiculaire au sous-espace.',
  ],
  Dérivée: ['Taux local de variation d’une fonction.', 'Pour la fonction x ↦ x², la dérivée en x est 2x.'],
  Gradient: [
    'Vecteur des dérivées partielles d’une fonction scalaire.',
    'Son produit scalaire avec un déplacement donne la variation prédite au premier ordre.',
  ],
  Hessienne: [
    'Matrice des dérivées partielles secondes d’une fonction scalaire.',
    'Dans un modèle quadratique, son spectre renseigne sur les courbures dans les directions propres.',
  ],
  Convexité: [
    'Propriété d’une fonction dont le graphe reste sous ses cordes sur un domaine convexe.',
    'Le carré d’un réel est convexe et la fonction cosinus ne l’est pas sur toute la droite.',
  ],
  Norme: [
    'Longueur d’un vecteur. Elle est nulle pour le seul vecteur nul, suit les changements d’échelle et respecte l’inégalité triangulaire.',
    'La norme euclidienne est la racine de la somme des carrés.',
  ],
  Entropie: [
    'Mesure de l’incertitude moyenne associée à une loi de probabilité.',
    'Une loi binaire équilibrée a une entropie de ln 2 nats ou 1 bit.',
  ],
  'Divergence de Kullback–Leibler': [
    'Surcoût moyen en log-probabilité lorsqu’on utilise Q à la place de P pour des issues tirées selon P.',
    'Le sens P vers Q compte. La divergence est nulle si les lois coïncident.',
  ],
};
