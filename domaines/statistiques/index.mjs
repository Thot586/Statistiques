import { kappaCohen, kappaPondere } from './accord.mjs';
import { choixClasses, vraisemblanceModeles } from './comparaison-modeles.mjs';
import { performanceDiagnostique } from './diagnostic.mjs';
import { alphaCronbach, omegaMcDonald } from './fidelite.mjs';
import { classesLatentes } from './latentes.mjs';

export const fiches = [
  kappaCohen,
  kappaPondere,
  alphaCronbach,
  omegaMcDonald,
  classesLatentes,
  choixClasses,
  performanceDiagnostique,
  vraisemblanceModeles,
];

export const sources = {
  'stat-cohen-1960': {
    texte:
      'Cohen, J. (1960). A coefficient of agreement for nominal scales. Educational and Psychological Measurement, 20(1), 37–46.',
    url: 'https://doi.org/10.1177/001316446002000104',
  },
  'stat-cohen-1968': {
    texte:
      'Cohen, J. (1968). Weighted kappa: Nominal scale agreement with provision for scaled disagreement or partial credit. Psychological Bulletin, 70(4), 213–220.',
    url: 'https://doi.org/10.1037/h0026256',
  },
  'stat-feinstein-cicchetti': {
    texte:
      'Feinstein, A. R., & Cicchetti, D. V. (1990). High agreement but low kappa: I. The problems of two paradoxes. Journal of Clinical Epidemiology, 43(6), 543–549.',
    url: 'https://doi.org/10.1016/0895-4356(90)90158-L',
  },
  'stat-fagerland-mcnemar': {
    texte:
      'Fagerland, M. W., Lydersen, S., & Laake, P. (2013). The McNemar test for binary matched-pairs data: Mid-p and asymptotic are better than exact conditional. BMC Medical Research Methodology, 13, Article 91.',
    url: 'https://doi.org/10.1186/1471-2288-13-91',
  },
  'stat-cronbach-1951': {
    texte:
      'Cronbach, L. J. (1951). Coefficient alpha and the internal structure of tests. Psychometrika, 16(3), 297–334.',
    url: 'https://doi.org/10.1007/BF02310555',
  },
  'stat-mcneish-2018': {
    texte:
      "McNeish, D. (2018). Thanks coefficient alpha, we'll take it from here. Psychological Methods, 23(3), 412–433.",
    url: 'https://doi.org/10.1037/met0000144',
  },
  'stat-sijtsma-2009': {
    texte:
      "Sijtsma, K. (2009). On the use, the misuse, and the very limited usefulness of Cronbach's alpha. Psychometrika, 74(1), 107–120.",
    url: 'https://doi.org/10.1007/s11336-008-9101-0',
  },
  'stat-revelle-zinbarg': {
    texte:
      'Revelle, W., & Zinbarg, R. E. (2009). Coefficients alpha, beta, omega, and the glb: Comments on Sijtsma. Psychometrika, 74(1), 145–154.',
    url: 'https://doi.org/10.1007/s11336-008-9102-z',
  },
  'stat-moore-2025': {
    texte:
      'Moore, E. W. G., Quartiroli, A., & Little, T. D. (2025). Introduction to the best practice recommendations for longitudinal latent transition analysis. International Journal of Psychology, 60(2), Article e70021.',
    url: 'https://doi.org/10.1002/ijop.70021',
  },
  'stat-nagin-odgers': {
    texte:
      'Nagin, D. S., & Odgers, C. L. (2010). Group-based trajectory modeling in clinical research. Annual Review of Clinical Psychology, 6, 109–138.',
    url: 'https://doi.org/10.1146/annurev.clinpsy.121208.131413',
  },
  'stat-tein-2013': {
    texte:
      'Tein, J.-Y., Coxe, S., & Cham, H. (2013). Statistical power to detect the correct number of classes in latent profile analysis. Structural Equation Modeling: A Multidisciplinary Journal, 20(4), 640–657.',
    url: 'https://doi.org/10.1080/10705511.2013.824781',
  },
  'stat-nylund-2007': {
    texte:
      'Nylund, K. L., Asparouhov, T., & Muthén, B. O. (2007). Deciding on the number of classes in latent class analysis and growth mixture modeling: A Monte Carlo simulation study. Structural Equation Modeling: A Multidisciplinary Journal, 14(4), 535–569.',
    url: 'https://doi.org/10.1080/10705510701575396',
  },
  'stat-akaike-1974': {
    texte:
      'Akaike, H. (1974). A new look at the statistical model identification. IEEE Transactions on Automatic Control, 19(6), 716–723.',
    url: 'https://doi.org/10.1109/TAC.1974.1100705',
  },
  'stat-schwarz-1978': {
    texte:
      'Schwarz, G. (1978). Estimating the dimension of a model. The Annals of Statistics, 6(2), 461–464.',
    url: 'https://doi.org/10.1214/aos/1176344136',
  },
  'stat-jones-traj': {
    texte:
      'Jones, B. L., Nagin, D. S., & Roeder, K. (2001). A SAS procedure based on mixture models for estimating developmental trajectories. Sociological Methods & Research, 29(3), 374–393.',
    url: 'https://doi.org/10.1177/0049124101029003005',
  },
  'stat-wilks-1938': {
    texte:
      'Wilks, S. S. (1938). The large-sample distribution of the likelihood ratio for testing composite hypotheses. The Annals of Mathematical Statistics, 9(1), 60–62.',
    url: 'https://doi.org/10.1214/aoms/1177732360',
  },
  'stat-self-liang-1987': {
    texte:
      'Self, S. G., & Liang, K.-Y. (1987). Asymptotic properties of maximum likelihood estimators and likelihood ratio tests under nonstandard conditions. Journal of the American Statistical Association, 82(398), 605–610.',
    url: 'https://doi.org/10.1080/01621459.1987.10478472',
  },
  'stat-leeflang-2013': {
    texte:
      'Leeflang, M. M. G., Rutjes, A. W. S., Reitsma, J. B., Hooft, L., & Bossuyt, P. M. M. (2013). Variation of a test’s sensitivity and specificity with disease prevalence. CMAJ, 185(11), E537–E544.',
    url: 'https://doi.org/10.1503/cmaj.121286',
  },
  'stat-bmj-rv': {
    texte:
      'Deeks, J. J., & Altman, D. G. (2004). Diagnostic tests 4: Likelihood ratios. BMJ, 329(7458), 168–169.',
    url: 'https://doi.org/10.1136/bmj.329.7458.168',
  },
  'stat-bmj-vp': {
    texte:
      'Altman, D. G., & Bland, J. M. (1994). Diagnostic tests 2: Predictive values. BMJ, 309(6947), 102.',
    url: 'https://doi.org/10.1136/bmj.309.6947.102',
  },
  'stat-bmj-sesp': {
    texte:
      'Altman, D. G., & Bland, J. M. (1994). Diagnostic tests 1: Sensitivity and specificity. BMJ, 308(6943), 1552.',
    url: 'https://doi.org/10.1136/bmj.308.6943.1552',
  },
};

export const glossaire = {
  'Accord brut': [
    'Part des décisions appariées pour lesquelles les deux juges donnent la même réponse.',
    'Un accord brut de 92 % signifie que 92 jugements sur 100 sont identiques, catégories confondues.',
  ],
  Marginales: [
    'Totaux des lignes ou des colonnes pris séparément.',
    'Dans un tableau d’accord 2 × 2, ils indiquent combien de fois chaque juge a dit oui ou non.',
  ],
  'Kappa de Cohen': [
    'Part du surplus d’accord possible qui est obtenue, au-dessus d’une référence calculée à partir des marginales.',
    'Un kappa nul signifie que l’accord observé égale cette référence. Une valeur négative indique un accord inférieur à cette référence.',
  ],
  McNemar: [
    'Test d’égalité des proportions marginales binaires sur des données appariées.',
    'Il compare les deux nombres de paires discordantes et, dans sa version exacte, les évalue par une loi binomiale conditionnelle.',
  ],
  'Alpha de Cronbach': [
    'Coefficient dérivé des variances et covariances entre items d’un score somme.',
    'L’alpha brut dépend notamment du nombre d’items et de l’échantillon utilisé. Pour l’interpréter comme fidélité du score, il faut justifier un modèle de mesure.',
  ],
  'Oméga total': [
    'Part de la variance d’un score attribuée à ses facteurs communs, selon un modèle de mesure.',
    'Dans le cas à un facteur et résidus indépendants, il compare la variance liée au facteur à la variance totale du score somme.',
  ],
  AvePP: [
    'Moyenne des probabilités a posteriori d’une classe chez les personnes affectées à cette classe.',
    'Chaque personne est affectée par sa probabilité maximale parmi les classes estimées.',
  ],
  OCC: [
    'Rapport des cotes calculées avec l’AvePP et avec la proportion de classe estimée.',
    'Pour une AvePP fixée, l’OCC peut augmenter si la classe est rare, car sa cote de référence diminue.',
  ],
  'Entropie relative': [
    'Indice global qui augmente lorsque le modèle affecte les personnes plus nettement à des classes.',
    'Avec la convention utilisée ici, 1 correspond à des probabilités entièrement concentrées et 0 à des probabilités uniformes pour chaque personne.',
  ],
  BIC: [
    'Critère d’information bayésien. Sous une convention courante, le modèle ayant le plus petit BIC est préféré.',
    'Le BIC ajoute à la déviance une pénalité égale au nombre de paramètres libres multiplié par le logarithme du nombre d’unités indépendantes.',
  ],
  AIC: [
    'Critère d’information d’Akaike. Une valeur plus petite est préférée entre des modèles comparables.',
    'Il ajoute deux fois le nombre de paramètres libres à la déviance du modèle.',
  ],
  'Modèles emboîtés': [
    'Deux modèles sont emboîtés si l’on obtient le plus simple en imposant des contraintes au plus complet.',
    'Une régression peut imposer à zéro certains coefficients que la régression complète estime librement.',
  ],
  'Test du rapport de vraisemblances': [
    'Test qui compare le maximum de vraisemblance d’un modèle restreint à celui d’un modèle complet.',
    'Sa statistique vaut deux fois le gain de log-vraisemblance. La loi de référence χ² demande des conditions de régularité.',
  ],
  Sensibilité: [
    'Probabilité d’un test positif parmi les personnes malades selon le standard de référence.',
    'Pour 180 vrais positifs parmi 200 personnes malades selon la référence, la sensibilité vaut 90 %.',
  ],
  Spécificité: [
    'Probabilité d’un test négatif parmi les personnes sans la maladie selon la référence.',
    'Pour 720 vrais négatifs parmi 800 personnes sans la maladie selon la référence, la spécificité vaut 90 %.',
  ],
  VPP: [
    'Valeur prédictive positive, soit la probabilité de maladie après un résultat positif.',
    'Elle varie avec la prévalence, même pour un test dont la sensibilité et la spécificité restent constantes.',
  ],
  VPN: [
    'Valeur prédictive négative, soit la probabilité d’absence de maladie après un résultat négatif.',
    'La probabilité de maladie après un résultat négatif vaut 1 − VPN.',
  ],
  'Rapport de vraisemblance': [
    'Rapport entre la fréquence d’un résultat chez les personnes malades et sa fréquence chez les personnes sans maladie.',
    'On multiplie la cote prétest par le rapport de vraisemblance du résultat observé pour obtenir la cote post-test.',
  ],
};
