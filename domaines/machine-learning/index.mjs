import { fichesModeles } from './modeles.mjs';
import { fichesEvaluation } from './evaluation.mjs';
import { fichesExplicabilite } from './explicabilite.mjs';

export const fiches = [...fichesModeles, ...fichesEvaluation, ...fichesExplicabilite];

export const sources = {
  'ml-cover': {
    texte:
      'Cover, T. M., & Hart, P. E. (1967). Nearest neighbor pattern classification. IEEE Transactions on Information Theory, 13(1), 21–27.',
    url: 'https://doi.org/10.1109/TIT.1967.1053964',
  },
  'ml-cortes': {
    texte: 'Cortes, C., & Vapnik, V. (1995). Support-vector networks. Machine Learning, 20, 273–297.',
    url: 'https://doi.org/10.1007/BF00994018',
  },
  'ml-beyer': {
    texte:
      'Beyer, K., Goldstein, J., Ramakrishnan, R., & Shaft, U. (1999). When is “nearest neighbor” meaningful? In C. Beeri & P. Buneman (Eds.), Database theory: ICDT’99 (pp. 217–235). Springer.',
    url: 'https://doi.org/10.1007/3-540-49257-7_15',
  },
  'ml-geman': {
    texte:
      'Geman, S., Bienenstock, E., & Doursat, R. (1992). Neural networks and the bias/variance dilemma. Neural Computation, 4(1), 1–58.',
    url: 'https://doi.org/10.1162/neco.1992.4.1.1',
  },
  'ml-breiman': {
    texte: 'Breiman, L. (2001). Random forests. Machine Learning, 45, 5–32.',
    url: 'https://doi.org/10.1023/A:1010933404324',
  },
  'ml-friedman': {
    texte:
      'Friedman, J. H. (2001). Greedy function approximation: A gradient boosting machine. The Annals of Statistics, 29(5), 1189–1232.',
    url: 'https://doi.org/10.1214/aos/1013203451',
  },
  'ml-varma': {
    texte:
      'Varma, S., & Simon, R. (2006). Bias in error estimation when using cross-validation for model selection. BMC Bioinformatics, 7, Article 91.',
    url: 'https://doi.org/10.1186/1471-2105-7-91',
  },
  'ml-saito': {
    texte:
      'Saito, T., & Rehmsmeier, M. (2015). The precision-recall plot is more informative than the ROC plot when evaluating binary classifiers on imbalanced datasets. PLOS ONE, 10(3), e0118432.',
    url: 'https://doi.org/10.1371/journal.pone.0118432',
  },
  'ml-guo': {
    texte:
      'Guo, C., Pleiss, G., Sun, Y., & Weinberger, K. Q. (2017). On calibration of modern neural networks. In Proceedings of the 34th International Conference on Machine Learning (pp. 1321–1330). PMLR.',
    url: 'https://proceedings.mlr.press/v70/guo17a.html',
  },
  'ml-dalpoz': {
    texte:
      'Dal Pozzolo, A., Boracchi, G., Caelen, O., Alippi, C., & Bontempi, G. (2018). Credit card fraud detection: A realistic modeling and a novel learning strategy. IEEE Transactions on Neural Networks and Learning Systems, 29(8), 3784–3797.',
    url: 'https://doi.org/10.1109/TNNLS.2017.2736643',
  },
  'ml-lundberg': {
    texte:
      'Lundberg, S. M., & Lee, S.-I. (2017). A unified approach to interpreting model predictions. Advances in Neural Information Processing Systems, 30, 4765–4774.',
    url: 'https://proceedings.neurips.cc/paper/2017/hash/8a20a8621978632d76c43dfd28b67767-Abstract.html',
  },
  'ml-permutation-doc': {
    texte: 'Scikit-learn developers. (s. d.). Permutation feature importance. Scikit-learn user guide.',
    url: 'https://scikit-learn.org/stable/modules/permutation_importance.html',
  },
  'ml-apley': {
    texte:
      'Apley, D. W., & Zhu, J. (2020). Visualizing the effects of predictor variables in black box supervised learning models. Journal of the Royal Statistical Society: Series B (Statistical Methodology), 82(4), 1059–1086.',
    url: 'https://doi.org/10.1111/rssb.12377',
  },
};
export const glossaire = {
  KNN: [
    'Méthode des k plus proches voisins.',
    'La prédiction se déduit des observations les plus proches selon une distance choisie.',
  ],
  SVM: [
    'Classifieur à marge.',
    'Un noyau évalue un produit scalaire dans un espace transformé pour produire une frontière flexible.',
  ],
  'Biais de prédiction': [
    'Écart signé à la cible pour la prédiction moyenne.',
    'Le biais est défini en moyennant sur des jeux d’apprentissage entièrement répétés, à un point fixé.',
  ],
  'Fuite de données': [
    'Information utilisée à l’apprentissage qui ne serait pas disponible au moment de prédire.',
    'Exemples : utiliser un résultat futur, normaliser avec les statistiques du test ou laisser les mêmes individus dans des lots censés être indépendants.',
  ],
  Calibration: [
    'Accord entre probabilités prédites et fréquences de l’événement.',
    'Parmi les cas prédits à 0,2, la fréquence devrait être proche de 20 % si le modèle est calibré pour cette population.',
  ],
  AUROC: [
    'Aire sous la courbe rappel contre taux de faux positifs.',
    'Elle mesure la probabilité qu’un positif soit mieux classé qu’un négatif, avec une demi-unité pour les égalités.',
  ],
  AP: [
    'Précision moyenne sur les gains de rappel.',
    'Une courbe précision-rappel peut aussi être résumée par d’autres conventions d’intégration.',
  ],
  SHAP: [
    'Attributions additives issues des valeurs de Shapley.',
    'Une attribution est relative à un cas, à une sortie, à un jeu de référence et au choix du traitement des variables masquées.',
  ],
  PDP: [
    'Courbe de dépendance partielle.',
    'On fixe une variable au même niveau chez toutes les observations, puis on calcule la moyenne des prédictions obtenues.',
  ],
  ALE: [
    'Effets locaux accumulés.',
    'La courbe intègre les différences moyennes de sortie dans des intervalles locaux et est généralement centrée à zéro.',
  ],
  'Dérive du concept': [
    'Changement au cours du temps dans le lien entre variables et cible.',
    'La capacité de classement à partir des mêmes variables peut diminuer après le changement.',
  ],
  Bagging: [
    'Agrégation de modèles ajustés sur des rééchantillonnages.',
    'Agréger les prédictions peut réduire la variance lorsque leurs erreurs sont imparfaitement corrélées.',
  ],
};
