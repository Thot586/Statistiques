export const repertoire = [
  {
    id: 'statistiques',
    nom: 'Statistiques',
    image: 'balance',
    but: 'Comparer des groupes ou des tests',
    modules: ['index', 'analyse', 'modelisation', 'anova'],
    groupes: [
      ['Résumer et comparer', 'description taille-effet welch anova risques intervalle'],
      ['Évaluer un test ou un accord', 'performance-diagnostique kappa-cohen kappa-pondere'],
      [
        'Étudier une échelle ou des classes',
        'alpha-cronbach omega-mcdonald qualite-classes-latentes choix-classes',
      ],
      [
        'Modéliser une relation',
        'correlation multicolinearite logistique modele-poisson vraisemblance-modeles',
      ],
    ],
  },
  {
    id: 'probabilites',
    nom: 'Probabilités',
    image: 'bocal',
    but: 'Calculer une chance, choisir une loi',
    modules: ['index'],
    groupes: [
      ['Raisonner sur le hasard', 'prob-evenements prob-conditionnelle prob-bayes prob-esperance prob-tlc'],
      [
        'Compter des événements',
        'prob-bernoulli prob-binomiale prob-geometrique prob-hypergeometrique prob-poisson',
      ],
      [
        'Décrire une mesure ou une durée',
        'prob-normale prob-uniforme prob-exponentielle prob-beta prob-gamma',
      ],
      ['Relier une statistique à sa loi', 'prob-student prob-chi2 prob-fisher'],
    ],
  },
  {
    id: 'mathematiques',
    nom: 'Mathématiques',
    image: 'planche',
    but: 'Comprendre une formule ou un calcul',
    modules: ['index'],
    groupes: [
      [
        'Mesurer et transformer',
        'math-vecteurs math-normes math-matrices math-valeurs-propres math-projection',
      ],
      ['Suivre une variation', 'math-log-exp math-derivee math-chaine math-gradient math-convexite'],
      ['Quantifier l’information', 'math-entropie'],
    ],
  },
  {
    id: 'machine-learning',
    nom: 'Machine learning',
    image: 'cible',
    but: 'Prédire ou expliquer un résultat',
    modules: ['index'],
    groupes: [
      ['Choisir et entraîner un modèle', 'ml-knn ml-svm ml-ensembles ml-dimension ml-biais-variance'],
      ['Évaluer une prédiction', 'ml-validation ml-mesures ml-calibration ml-fraude'],
      ['Expliquer une prédiction', 'ml-shap ml-permutation ml-ale'],
    ],
  },
  {
    id: 'deep-learning',
    nom: 'Deep learning',
    image: 'rouages',
    but: 'Analyser des images ou du texte',
    modules: ['index'],
    groupes: [
      ['Entraîner un réseau', 'dl-reseau dl-optimisation dl-generalisation'],
      ['Vision par ordinateur', 'dl-convolution dl-evaluation-vision dl-gradcam'],
      ['Langage et explicabilité', 'dl-tokenisation dl-attention dl-langage dl-gradients-integres'],
    ],
  },
];
