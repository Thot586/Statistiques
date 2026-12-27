import { figureBarres, listeNumerique, matriceNumerique, nombreFr, partFr, somme } from './outils.mjs';

function variance(valeurs) {
  const centre = somme(valeurs) / valeurs.length;
  return somme(valeurs.map((valeur) => (valeur - centre) ** 2)) / (valeurs.length - 1);
}

export const alphaCronbach = {
  id: 'alpha-cronbach',
  titre: 'Alpha de Cronbach',
  situation: 'Les items d’un questionnaire varient-ils ensemble dans le score total ?',
  mots: [
    'fidélité',
    'fiabilité',
    'cohérence interne',
    'consistance interne',
    'psychométrie',
    'tau-équivalence',
  ],
  resume:
    'L’alpha brut résume les covariances entre items d’un score obtenu par addition. Son interprétation comme fidélité du score somme demande des hypothèses sur les items et leurs erreurs de mesure.',
  formule:
    'α = [k/(k − 1)] [1 − (Σ sⱼ²)/sₜ²] ; k = nombre d’items, sⱼ² = variance de l’item j, sₜ² = variance du score somme.',
  etapes: [
    'Cinq répondants fictifs donnent les lignes suivantes pour trois items : (1, 1, 1), (2, 2, 1), (3, 3, 2), (4, 4, 3) et (5, 4, 4). Leurs scores sommes sont 3, 5, 8, 11 et 13.',
    'Les trois variances échantillonnales valent 2,5, 1,7 et 1,7, soit une somme de 5,9. La variance des scores sommes vaut 17.',
    'On obtient α = (3/2) × (1 − 5,9/17) ≈ 0,979. Ce petit échantillon sert au calcul. L’estimation de la fidélité d’une échelle exige un échantillon adapté et une analyse de sa structure.',
  ],
  limite:
    'Pour assimiler α à la fidélité du score somme dans le modèle classique, on suppose notamment des charges factorielles égales avec des constantes d’item éventuellement différentes (tau-équivalence essentielle) et des erreurs non corrélées. Des items redondants ou des erreurs corrélées peuvent gonfler α. Une valeur élevée ne suffit à établir ni l’unidimensionnalité ni la validité. Recodez les items inversés avant le calcul.',
  fait: 'En 1951, Cronbach a relié l’alpha à une moyenne sur les coefficients issus des différentes façons de partager le test en deux.',
  refs: ['stat-cronbach-1951', 'stat-mcneish-2018', 'stat-sijtsma-2009'],
  liens: ['omega-mcdonald'],
  atelier: {
    champs: [
      {
        id: 'tableau',
        label: 'Scores par personne (items séparés par des espaces, personnes par ;)',
        valeur: '1 1 1; 2 2 1; 3 3 2; 4 4 3; 5 4 4',
        type: 'text',
      },
    ],
    calcul: ({ tableau }) => {
      const matrice = matriceNumerique(tableau, {
        minLignes: 2,
        maxLignes: 100,
        minColonnes: 2,
        maxColonnes: 20,
      });
      if (matrice.some((ligne) => ligne.some((valeur) => Math.abs(valeur) > 1e6))) {
        throw new Error(
          'Dans cet atelier, les scores de chaque item doivent être compris entre −1 000 000 et 1 000 000.',
        );
      }

      const k = matrice[0].length;
      // Soustraire la première réponse de chaque item stabilise la variance du score somme.
      const matriceCentree = matrice.map((ligne) => ligne.map((valeur, j) => valeur - matrice[0][j]));
      const variances = matrice[0].map((_, j) => variance(matriceCentree.map((ligne) => ligne[j])));
      const varianceItems = somme(variances);
      const varianceTotale = variance(matriceCentree.map(somme));
      if (varianceTotale <= (Number.EPSILON * k) ** 2 * varianceItems) {
        throw new Error(
          'La variance du score total est nulle à la précision du calcul. L’alpha est indéfini.',
        );
      }

      const alpha = (k / (k - 1)) * (1 - varianceItems / varianceTotale);
      const maxVariance = Math.max(varianceItems, varianceTotale);
      return {
        resultats: [
          ['Personnes et items', `${matrice.length} × ${k}`],
          ['Somme des variances des items', nombreFr(varianceItems)],
          ['Variance du score total', nombreFr(varianceTotale)],
          ['Deux fois la somme des covariances', nombreFr(varianceTotale - varianceItems)],
          ['Alpha de Cronbach', nombreFr(alpha)],
        ],
        lecture:
          alpha < 0
            ? 'Les covariances entre items ont une somme négative. Vérifiez le codage, notamment les items rédigés en sens inverse, et la pertinence du score somme.'
            : 'La variance du score somme contient les variances des items et leurs covariances. Avec des covariances positives plus fortes à variances d’items données, l’alpha augmente.',
        figure: figureBarres(
          'Comparaison des variances',
          [
            ['Variances des items', varianceItems],
            ['Score total', varianceTotale],
          ],
          maxVariance,
        ),
      };
    },
  },
};

export const omegaMcDonald = {
  id: 'omega-mcdonald',
  titre: 'Oméga de McDonald',
  situation:
    'Quelle part de la variance d’un score vient du facteur commun, si les items y contribuent inégalement ?',
  mots: ['oméga total', 'omega', 'modèle congénérique', 'psychométrie', 'charges factorielles', 'fidélité'],
  resume:
    'Dans un modèle à un facteur et erreurs indépendantes, l’oméga estime la part de variance du score somme attribuée au facteur commun. Les charges des items peuvent différer.',
  formule:
    'ω = (Σ λⱼ)² / [(Σ λⱼ)² + Σ θⱼ] ; pour des items standardisés et un facteur de variance 1, θⱼ = 1 − λⱼ².',
  etapes: [
    'Supposons un modèle à trois items standardisés dont les charges factorielles λ valent 0,9, 0,7 et 0,4.',
    'La somme des charges vaut 2 et la variance du score liée au facteur vaut 2² = 4. La somme des variances résiduelles θ vaut 0,19 + 0,51 + 0,84 = 1,54.',
    'On obtient ω = 4/(4 + 1,54) ≈ 0,722. Calculez aussi l’alpha de la matrice impliquée par ce modèle : puisque la somme des variances des trois items standardisés vaut 3, α = (3/2)(1 − 3/5,54) ≈ 0,688.',
  ],
  limite:
    'L’atelier part de charges standardisées déjà connues. Dans une étude, l’ajustement du modèle factoriel, le traitement des items ordinaux et les erreurs corrélées changent l’estimation. Pour un modèle multidimensionnel, précisez quelle part de variance vous voulez attribuer au facteur général ou à l’ensemble des facteurs communs.',
  fait: 'McNeish a illustré en 2018, sur des données empiriques, comment des estimations fondées sur des modèles de mesure pouvaient différer de l’alpha sous des hypothèses moins restrictives.',
  refs: ['stat-mcneish-2018', 'stat-revelle-zinbarg'],
  liens: ['alpha-cronbach'],
  atelier: {
    champs: [
      {
        id: 'charges',
        label: 'Charges standardisées des items, séparées par des espaces',
        valeur: '0,9 0,7 0,4',
        type: 'text',
      },
    ],
    calcul: ({ charges }) => {
      const lambda = listeNumerique(charges, 'Charges');
      if (lambda.length < 2 || lambda.length > 20 || lambda.some((valeur) => Math.abs(valeur) > 1)) {
        throw new Error('Saisissez 2 à 20 charges entre −1 et 1, séparées par des espaces.');
      }
      const k = lambda.length;
      const signal = somme(lambda) ** 2;
      const bruit = somme(lambda.map((valeur) => 1 - valeur ** 2));
      const varianceTotale = signal + bruit;
      if (varianceTotale === 0)
        throw new Error(
          'Les charges s’annulent et les erreurs sont nulles. Le score somme a une variance nulle.',
        );
      const omega = signal / varianceTotale;
      const alpha = (k / (k - 1)) * (1 - k / varianceTotale);
      return {
        resultats: [
          ['Variance du score liée au facteur', nombreFr(signal)],
          ['Variance résiduelle du score', nombreFr(bruit)],
          ['Oméga total', nombreFr(omega)],
          ['Alpha impliqué par le modèle', nombreFr(alpha)],
        ],
        lecture: `Dans le modèle saisi, le facteur explique ${partFr(omega)} de la variance du score somme. Des charges de signes opposés peuvent se compenser dans ce score.`,
        figure: figureBarres(
          'Parts de la variance du score',
          [
            ['Facteur commun', omega],
            ['Erreurs', bruit / varianceTotale],
          ],
          1,
          partFr,
        ),
      };
    },
  },
};
