import { aireNormale } from '../probabilites/calculs.mjs';
import { listeNumerique, nombreFr, pFr, tableauFigure } from './outils.mjs';

function champNombre(id, label, valeur, min, max, pas = 'any') {
  return { id, label, valeur, min, max, pas, type: 'number' };
}

function classesFr(k) {
  return `${k} classe${k === 1 ? '' : 's'}`;
}

function candidatsClasses(texte) {
  const lignes = texte.trim().split(/;|\r?\n/u);
  if (lignes.length < 2 || lignes.length > 8)
    throw new Error('Saisissez 2 à 8 modèles séparés par un point-virgule.');
  const candidats = lignes.map((ligne, i) => {
    const champs = listeNumerique(ligne, `Modèle ${i + 1}`);
    const [classes, parametres, logVraisemblance, entropie] = champs;
    if (!Number.isInteger(classes) || classes < 1 || classes > 100) {
      throw new Error(`Modèle ${i + 1} : le nombre de classes doit être entier, entre 1 et 100.`);
    }
    if (!Number.isInteger(parametres) || parametres < 1 || parametres > 10000) {
      throw new Error(`Modèle ${i + 1} : saisissez un nombre entier de paramètres libres entre 1 et 10 000.`);
    }
    if (!Number.isFinite(logVraisemblance) || Math.abs(logVraisemblance) > 1e9) {
      throw new Error(
        `Modèle ${i + 1} : saisissez une log-vraisemblance comprise entre −1 milliard et 1 milliard.`,
      );
    }
    if (classes === 1 && champs.length !== 3) {
      throw new Error(
        `Modèle ${i + 1} : pour une classe, saisissez trois nombres. L’entropie relative est indéfinie.`,
      );
    }
    if (classes > 1 && (champs.length !== 4 || !(entropie >= 0 && entropie <= 1))) {
      throw new Error(`Modèle ${i + 1} : ajoutez une entropie entre 0 et 1 en quatrième position.`);
    }
    return { classes, parametres, logVraisemblance, entropie };
  });
  const distinctes = new Set(candidats.map(({ classes }) => classes));
  if (distinctes.size !== candidats.length)
    throw new Error('Saisissez un nombre de classes distinct pour chaque modèle.');
  return candidats;
}

export const choixClasses = {
  id: 'choix-classes',
  titre: 'Choisir le nombre de classes latentes',
  situation: 'Deux, trois ou quatre profils semblent possibles. Comment comparer ces solutions ?',
  mots: ['BIC', 'AIC', 'entropie', 'AvePP', 'OCC', 'mélange', 'énumération des classes', 'trajectoires'],
  resume:
    'L’AIC et le BIC comparent l’ajustement des modèles en pénalisant leurs paramètres libres. L’entropie résume la netteté globale des affectations sous un modèle ajusté. L’AvePP décrit chaque classe et l’OCC tient aussi compte de sa proportion estimée.',
  formule:
    'AIC = −2 ln L + 2k ; BIC = −2 ln L + k ln n ; L = vraisemblance maximisée, k = nombre de paramètres libres et n = nombre d’unités indépendantes.',
  etapes: [
    'Trois modèles fictifs à 2, 3 et 4 classes sont ajustés aux mêmes 300 personnes. Leurs log-vraisemblances sont −320, −310 et −306, avec 11, 17 et 23 paramètres libres.',
    'Le plus petit AIC vaut 654 pour 3 classes. Le plus petit BIC vaut 702,742 pour 2 classes. Ici ln(300) ≈ 5,704 : chaque paramètre supplémentaire coûte davantage au BIC qu’à l’AIC.',
    'Si les entropies relatives sont 0,88, 0,89 et 0,97, les affectations sont les plus nettes sous le modèle à 4 classes. Examinez ensuite les proportions estimées, l’AvePP et l’OCC par classe, ainsi que la plausibilité et la reproductibilité des profils.',
  ],
  limite:
    'Comparez les vraisemblances calculées sur les mêmes données, avec la même convention. Pour des trajectoires, n représente ici les personnes indépendantes. Proc Traj exprime le BIC comme ln L − (k/2) ln n, ce qui conduit à préférer la valeur la plus grande à n identique. Vérifiez la réplication de la meilleure log-vraisemblance à partir de plusieurs départs et la stabilité des petites classes.',
  fait: 'Dans une étude de simulation de trois familles de modèles de mélange et trois tailles d’échantillon (200, 500 et 1 000), Nylund et ses collègues ont trouvé que le BIC identifiait le mieux le nombre de classes parmi les critères d’information évalués, et que le test du rapport de vraisemblances par bootstrap était un indicateur très constant. Ces résultats dépendent des scénarios simulés.',
  refs: [
    'stat-nylund-2007',
    'stat-akaike-1974',
    'stat-schwarz-1978',
    'stat-tein-2013',
    'stat-moore-2025',
    'stat-jones-traj',
  ],
  liens: ['qualite-classes-latentes', 'vraisemblance-modeles'],
  atelier: {
    champs: [
      champNombre('n', 'Nombre d’unités indépendantes', 300, 2, 1000000000, 1),
      {
        id: 'modeles',
        label: 'Par modèle : classes, paramètres, log-vraisemblance, entropie (lignes séparées par ;)',
        valeur: '2 11 -320 0,88; 3 17 -310 0,89; 4 23 -306 0,97',
        type: 'text',
      },
    ],
    calcul: ({ n, modeles }) => {
      if (!Number.isInteger(n) || n < 2 || n > 1e9) {
        throw new Error('Saisissez un effectif entier compris entre 2 et 1 milliard.');
      }
      const scores = candidatsClasses(modeles).map((modele) => ({
        ...modele,
        aic: -2 * modele.logVraisemblance + 2 * modele.parametres,
        bic: -2 * modele.logVraisemblance + Math.log(n) * modele.parametres,
      }));
      const minAic = Math.min(...scores.map(({ aic }) => aic));
      const minBic = Math.min(...scores.map(({ bic }) => bic));
      const maxEntropie = Math.max(...scores.map(({ entropie }) => entropie ?? -1));
      const choixAic = scores
        .filter(({ aic }) => aic === minAic)
        .map(({ classes }) => classesFr(classes))
        .join(' et ');
      const choixBic = scores
        .filter(({ bic }) => bic === minBic)
        .map(({ classes }) => classesFr(classes))
        .join(' et ');
      const choixEntropie = scores
        .filter(({ entropie }) => entropie === maxEntropie)
        .map(({ classes }) => classesFr(classes))
        .join(' et ');
      const accord = choixAic === choixBic;
      return {
        resultats: [
          ['Plus petit AIC', choixAic],
          ['Plus petit BIC', choixBic],
          ['Entropie la plus élevée', choixEntropie],
        ],
        lecture: `L’AIC et le BIC ${accord ? 'désignent les mêmes modèles' : 'divergent sur les modèles préférés'}. L’entropie la plus élevée désigne les affectations les plus nettes parmi les solutions comparées. Vérifiez la stabilité et l’AvePP ou l’OCC dans chacune des classes avant d’interpréter les profils.`,
        figure: tableauFigure(
          'Ajustement pénalisé et netteté des affectations',
          ['Modèle', 'AIC', 'BIC', 'Entropie'],
          scores.map(({ classes, aic, bic, entropie }) => [
            classesFr(classes),
            nombreFr(aic),
            nombreFr(bic),
            entropie === undefined ? 'Non définie' : nombreFr(entropie),
          ]),
        ),
      };
    },
  },
};

function queueChiDeux(statistique, ddl) {
  if (statistique === 0) return 1;
  const x = statistique / 2;
  const impair = ddl % 2 !== 0;
  // Q(ν/2, x) par récurrence ascendante, avec Q(1, x) = exp(−x)
  // et Q(1/2, x) = 2 P(Z ≥ √(2x)). Cf. NIST DLMF §8.4 et §8.8.
  let a = impair ? 0.5 : 1;
  let queue = impair ? 2 * aireNormale(Math.sqrt(statistique), Infinity) : Math.exp(-x);
  let logTerme = -x + a * Math.log(x) - (impair ? Math.log(Math.sqrt(Math.PI) / 2) : 0);
  while (a < ddl / 2) {
    queue += Math.exp(logTerme);
    a++;
    logTerme += Math.log(x / a);
  }
  return Math.min(1, queue);
}

export const vraisemblanceModeles = {
  id: 'vraisemblance-modeles',
  titre: 'Test du rapport de vraisemblances',
  situation: 'L’ajout de paramètres améliore-t-il suffisamment l’ajustement d’un modèle emboîté ?',
  mots: [
    'LRT',
    'LR test',
    'likelihood ratio test',
    'Wilks',
    'déviance',
    'χ²',
    'modèles emboîtés',
    'RV diagnostique',
  ],
  resume:
    'Le test du rapport de vraisemblances compare deux modèles emboîtés ajustés aux mêmes observations. En diagnostic, un rapport de vraisemblance compare la fréquence d’un résultat chez les personnes avec et sans maladie, puis multiplie la cote prétest.',
  formule:
    'D = −2 ln(L₀/L₁) = 2 [ln L₁ − ln L₀] ; sous H₀ et en conditions régulières, D suit asymptotiquement un χ² à k₁ − k₀ degrés de liberté. En diagnostic : RV(r) = P(r | maladie) / P(r | absence de maladie).',
  etapes: [
    'Un modèle restreint à 3 paramètres a une log-vraisemblance maximisée de −130. En libérant 3 coefficients supplémentaires, le modèle complet atteint −125 sur les mêmes observations.',
    'Le gain est de 5 en log-vraisemblance, donc D = 10. Sous les conditions de Wilks, on obtient P(χ²₍₃₎ ≥ 10) ≈ 0,0186. Cette valeur p quantifie la rareté du gain sous le modèle restreint et les hypothèses du test.',
    'Pour un test diagnostique fictif positif, un RV+ de 9 signifie que ce résultat est neuf fois plus fréquent chez les personnes avec la maladie. Avec une cote prétest de 1/19 (probabilité 5 %), la cote post-test vaut 9/19, soit une probabilité de 9/28 ≈ 32,14 %.',
  ],
  limite:
    'Pour le χ² asymptotique, le modèle restreint doit s’obtenir en contraignant des paramètres du modèle complet, les deux ajustements doivent maximiser une vraisemblance comparable et l’hypothèse nulle doit satisfaire des conditions de régularité. Si un paramètre se trouve en frontière ou si le nombre de classes d’un mélange change, cette calibration n’est généralement pas valable. Une procédure calibrée pour le problème, par exemple un bootstrap paramétrique adapté, est alors nécessaire pour utiliser ce type de test.',
  fait: 'En 1987, Self et Liang ont décrit des tests du rapport de vraisemblances à la frontière des modèles pour lesquels les lois limites diffèrent du χ² de Wilks, avec notamment des mélanges de χ².',
  refs: ['stat-self-liang-1987', 'stat-wilks-1938', 'stat-bmj-rv', 'stat-nylund-2007'],
  liens: ['performance-diagnostique', 'choix-classes'],
  atelier: {
    champs: [
      champNombre('ll-simple', 'Log-vraisemblance du modèle restreint', -130, -1e9, 1e9),
      champNombre('ll-complet', 'Log-vraisemblance du modèle complet', -125, -1e9, 1e9),
      champNombre('k-simple', 'Paramètres libres, modèle restreint', 3, 0, 1000, 1),
      champNombre('k-complet', 'Paramètres libres, modèle complet', 6, 1, 1000, 1),
    ],
    calcul: ({
      'll-simple': llSimple,
      'll-complet': llComplet,
      'k-simple': kSimple,
      'k-complet': kComplet,
    }) => {
      if (![llSimple, llComplet].every((valeur) => Number.isFinite(valeur) && Math.abs(valeur) <= 1e9)) {
        throw new Error('Saisissez deux log-vraisemblances comprises entre −1 milliard et 1 milliard.');
      }
      if (![kSimple, kComplet].every((valeur) => Number.isInteger(valeur) && valeur >= 0 && valeur <= 1000)) {
        throw new Error('Saisissez des nombres entiers de paramètres compris entre 0 et 1 000.');
      }
      const ddl = kComplet - kSimple;
      if (ddl <= 0)
        throw new Error('Le modèle complet doit avoir plus de paramètres libres que le modèle restreint.');
      const gain = llComplet - llSimple;
      if (gain < 0)
        throw new Error(
          'La log-vraisemblance baisse avec le modèle complet. Vérifiez l’emboîtement, les données et la convergence.',
        );
      const statistique = 2 * gain;
      const p = queueChiDeux(statistique, ddl);
      const commentaireP = p < 0.0001 ? 'est inférieure à 0,0001' : `vaut ${pFr(p)}`;
      const commentaireGain =
        gain === 0
          ? 'Les modèles atteignent la même log-vraisemblance.'
          : `Le modèle complet augmente la log-vraisemblance de ${nombreFr(gain)}.`;
      return {
        resultats: [
          ['Gain de log-vraisemblance', nombreFr(gain)],
          ['Statistique du test', nombreFr(statistique)],
          ['Degrés de liberté', nombreFr(ddl)],
          ['Valeur p asymptotique', pFr(p)],
        ],
        lecture: `${commentaireGain} Sous la référence du χ² asymptotique à ${ddl} degrés de liberté, la valeur p ${commentaireP}. En diagnostic, le rapport de vraisemblance sert à actualiser une cote de maladie.`,
        figure: tableauFigure(
          'Deux usages d’un rapport de vraisemblances',
          ['Usage', 'Quantités comparées', 'Résultat'],
          [
            [
              'Modèles emboîtés',
              'Maximum du modèle restreint / maximum du modèle complet',
              `D = ${nombreFr(statistique)} (−2 ln du rapport)`,
            ],
            ['Diagnostic', 'Fréquence du résultat avec / sans maladie', 'Cote prétest × RV (cote post-test)'],
          ],
        ),
      };
    },
  },
};
