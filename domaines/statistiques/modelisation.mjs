export const sources = {
  'st-vif': {
    texte:
      'The Pennsylvania State University. (s. d.). Multicollinearity & other regression pitfalls. STAT 501, lesson 12.',
    url: 'https://online.stat.psu.edu/stat501/Lesson12',
  },
  'st-logit': {
    texte: 'UCLA Statistical Consulting Group. (s. d.). Logit regression. R data analysis examples.',
    url: 'https://stats.oarc.ucla.edu/r/dae/logit-regression/',
  },
  'st-glm': {
    texte: 'UCLA Statistical Consulting Group. (s. d.). Poisson regression. SPSS data analysis examples.',
    url: 'https://stats.oarc.ucla.edu/spss/dae/poisson-regression/',
  },
  'st-taux': {
    texte: 'The Pennsylvania State University. (s. d.). Poisson regression. STAT 504, lesson 9.',
    url: 'https://online.stat.psu.edu/stat504/Lesson09',
  },
};
export const glossaire = {
  Multicolinéarité: [
    'Un prédicteur est bien approché par une combinaison linéaire des autres.',
    'Dans un modèle qui inclut le total et chacune de ses composantes, la dépendance est exacte. Leur contribution individuelle n’est plus identifiable.',
  ],
  VIF: [
    'Facteur d’inflation de la variance d’un coefficient.',
    'Un VIF de 4 correspond à une erreur standard multipliée par 2 dans la comparaison de référence, en régression linéaire classique.',
  ],
  Logit: [
    'Logarithme naturel de la cote p/(1 − p).',
    'Quand la probabilité vaut 0,5, la cote vaut 1. Son logarithme vaut 0.',
  ],
  Surdispersion: [
    'La variation des observations dépasse celle prévue par le modèle.',
    'Pour un modèle de Poisson, comparez la variance à la moyenne à caractéristiques identiques. Une variance brute élevée peut simplement refléter des groupes différents.',
  ],
  Offset: [
    'Terme ajouté au prédicteur linéaire avec un coefficient fixé à 1.',
    'Dans un modèle de taux, ajouter le logarithme de la durée permet de comparer des durées différentes.',
  ],
};
const f = (v) => v.toLocaleString('fr-FR', { maximumFractionDigits: 4 });
const curseur = (id, label, valeur, min, max, pas) => ({ id, label, valeur, min, max, pas, type: 'range' });
function courbe(fn, position, titre, maximum, axe) {
  const x = (u) => 38 + 300 * u,
    y = (u) => 145 - (114 * fn(u)) / maximum;
  const points = Array.from({ length: 301 }, (_, i) => x(i / 300) + ',' + y(i / 300)).join(' ');
  return `<svg role="img" aria-label="${titre}" viewBox="0 0 360 185">
    <g fill="currentColor" font-size="13"><text x="5" y="21">${titre}</text>
    <text x="2" y="43">${f(maximum)}</text><text x="16" y="148">0</text>
    <text x="185" text-anchor="middle" y="171">${axe}</text></g>
    <path d="M38 31V145H338" fill="none" stroke="currentColor"/>
    <polyline points="${points}" stroke="var(--lx-petrole)" stroke-width="2.5" fill="none"/>
    <path d="M${x(position)} 145V${y(position)}H38" stroke="currentColor" stroke-dasharray="4 3" fill="none"/>
    <circle cx="${x(position)}" cy="${y(position)}" r="5" fill="var(--accent)"/></svg>`;
}
export const fiches = [
  {
    id: 'multicolinearite',
    titre: 'Multicolinéarité et VIF',
    situation: 'Deux variables apportent-elles presque la même information ?',
    mots: [
      'multicolonearité',
      'colinéarité',
      'VIF',
      'inflation de variance',
      'tolérance',
      'variables corrélées',
      'régression multiple',
    ],
    resume:
      'Le VIF mesure de combien la redondance linéaire entre prédicteurs augmente la variance du coefficient estimé. Déplacez le curseur vers 1 et observez l’erreur standard.',
    formule: 'VIFⱼ = 1/(1 − Rⱼ²)  ·  facteur sur l’erreur standard = √VIFⱼ',
    etapes: [
      'Vous modélisez un prix à partir de la surface et du nombre de pièces. Isolez la surface.',
      'Prédisez la surface avec les autres variables, sans le prix. Supposons que le R² de cette régression auxiliaire vaille 0,90.',
      'Il reste 10 % de la variation initiale. Le VIF vaut 1 / 0,10 = 10.',
      'À variance résiduelle et dispersion du prédicteur fixées, l’erreur standard du coefficient est multipliée par √10 ≈ 3,16 par rapport à des prédicteurs orthogonaux.',
    ],
    limite:
      'Cette formule concerne les moindres carrés classiques avec constante et erreurs homoscédastiques non corrélées. Aucun seuil ne décide seul du retrait d’une variable. Une prédiction peut rester stable malgré des coefficients instables. Avec des variables corrélées, examinez aussi la manière dont les explications du modèle répartissent leur contribution.',
    fait: 'Le cours de Penn State montre que la vérification des corrélations deux à deux peut manquer une dépendance qui implique simultanément trois prédicteurs.',
    refs: ['st-vif'],
    liens: ['correlation', 'ml-shap', 'ml-permutation', 'math-projection'],
    atelier: {
      champs: [curseur('r2', 'R² du prédicteur expliqué par les autres', 0.9, 0, 1, 0.01)],
      calcul: ({ r2 }) => {
        const v = 1 / (1 - r2);
        return {
          resultats: [
            ['VIF', r2 === 1 ? 'Infini' : f(v)],
            ['Erreur standard', r2 === 1 ? 'Non identifiable' : '× ' + f(Math.sqrt(v))],
            ['Tolérance', f(1 - r2)],
          ],
          lecture:
            r2 === 1
              ? 'La dépendance est exacte. Les coefficients concernés ne sont plus identifiables séparément.'
              : 'Les autres variables expliquent ' +
                f(100 * r2) +
                ' % de la variation de ce prédicteur. Le graphique s’arrête à R² = 0,99.',
          figure:
            r2 === 1
              ? ''
              : courbe(
                  (u) => 1 / Math.sqrt(1 - 0.99 * u),
                  r2 / 0.99,
                  'Multiplicateur de l’erreur standard',
                  10,
                  'R² de 0 à 0,99',
                ),
        };
      },
    },
  },
  {
    id: 'logistique',
    titre: 'Régression logistique',
    situation: 'Comment passer d’un score à une probabilité ?',
    mots: ['Bernoulli', 'GLM', 'logit', 'odds ratio', 'classification binaire', 'OR'],
    resume:
      'Pour une réponse binaire, la logistique transforme un score linéaire en probabilité. Une unité supplémentaire de x multiplie la cote par un facteur constant dans ce modèle.',
    formule: 'η = a + bx  ·  p = 1/(1 + exp(−η))  ·  OR par unité = exp(b)',
    etapes: [
      'Un modèle fictif de réussite à un exercice prend a = −2 et b = 0,5. x compte les séances de pratique.',
      'Après 4 séances, η = −2 + 0,5 × 4 = 0. La probabilité estimée vaut 1/2.',
      'À 5 séances, η = 0,5, donc p ≈ 0,622. La cote est multipliée par exp(0,5) ≈ 1,65.',
      'Le gain de probabilité dépend du point de départ. Essayez de passer de 8 à 9 séances.',
    ],
    limite:
      'Cet atelier applique des coefficients choisis. Il ne les ajuste pas aux données. Vérifiez la forme du lien, la séparation, le surapprentissage et la calibration sur de nouvelles données. Une prédiction ne démontre aucun effet causal.',
    fait: 'Dans le tutoriel de l’UCLA sur les admissions, la réponse a deux modalités. Le modèle associe le résultat d’un test, les notes et le rang de l’établissement à la probabilité d’admission.',
    refs: ['st-logit'],
    liens: ['prob-bernoulli', 'risques', 'ml-calibration', 'math-log-exp'],
    atelier: {
      champs: [
        curseur('a', 'Constante a', -2, -6, 6, 0.1),
        curseur('b', 'Coefficient b', 0.5, -1, 1, 0.05),
        curseur('x', 'Séances x', 4, 0, 10, 1),
      ],
      calcul: ({ a, b, x }) => {
        const p = (t) => 1 / (1 + Math.exp(-(a + b * t)));
        return {
          resultats: [
            ['Score', f(a + b * x)],
            ['Probabilité', f(100 * p(x)) + ' %'],
            ['OR par séance', f(Math.exp(b))],
          ],
          lecture:
            'Pour ' +
            x +
            ' séances, le modèle prévoit une réussite dans environ ' +
            f(100 * p(x)) +
            ' % des cas comparables.',
          figure: courbe((u) => p(u * 10), x / 10, 'Probabilité', 1, 'Séances de 0 à 10'),
        };
      },
    },
  },
  {
    id: 'modele-poisson',
    titre: 'Régression de Poisson et taux',
    situation: 'Comment comparer des comptages sur des durées différentes ?',
    mots: ['offset', 'incidence', 'taux', 'modèle de comptage', 'GLM', 'IRR', 'surdispersion'],
    resume:
      'Le nombre attendu dépend du taux et de la durée d’exposition. Gardez le taux fixe, puis doublez la durée.',
    formule: 'log E(Y | x, T) = log(T) + a + bx  ·  taux = exp(a + bx)  ·  rapport des taux = exp(b)',
    etapes: [
      'Un atelier reçoit en moyenne 2 appels par heure en période calme. Posons a = ln(2).',
      'Le coefficient pour une période chargée, x = 1, vaut ln(1,5). Le taux passe à 2 × 1,5 = 3 appels par heure.',
      'Sur 4 heures, l’espérance vaut 4 × 3 = 12 appels. Sur 8 heures, elle vaut 24.',
      'Le logarithme de la durée T joue le rôle d’offset. Son coefficient est fixé à 1.',
    ],
    limite:
      'Le modèle suppose une moyenne proportionnelle à l’exposition et une variance conditionnelle égale à la moyenne. En cas de surdispersion, examinez les dépendances, les variables manquantes et l’intérêt d’une loi binomiale négative.',
    fait: 'Le cours de Penn State utilise le nombre d’appels reçus en une heure comme exemple de comptage sans nombre prédéfini d’essais.',
    refs: ['st-taux', 'st-glm'],
    liens: ['prob-poisson', 'math-log-exp', 'logistique'],
    atelier: {
      champs: [
        curseur('t', 'Durée en heures', 4, 1, 24, 1),
        curseur('taux', 'Appels par heure au calme', 2, 0.5, 10, 0.5),
        curseur('rr', 'Rapport des taux', 1.5, 0.1, 4, 0.1),
      ],
      calcul: ({ t, taux, rr }) => ({
        resultats: [
          ['Au calme', f(t * taux) + ' appels'],
          ['Autre période', f(t * taux * rr) + ' appels'],
          ['Coefficient b', f(Math.log(rr))],
        ],
        lecture:
          'Sur ' +
          t +
          ' h, les nombres attendus diffèrent de ' +
          f(t * taux * Math.abs(rr - 1)) +
          ' appels. Le rapport des taux reste égal à ' +
          f(rr) +
          '.',
        figure: courbe(
          (u) => u * 24 * taux * rr,
          t / 24,
          'Appels attendus dans l’autre période',
          24 * taux * rr,
          'Durée de 0 à 24 heures',
        ),
      }),
    },
  },
];
