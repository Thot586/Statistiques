import { champEffectif, nombreFr, partFr, ratio, tableauFigure, verifierEffectifs } from './outils.mjs';

function tableauDiagnostic(titre, vp, fp, fn, vn) {
  return tableauFigure(
    titre,
    ['Résultat', 'Maladie +', 'Maladie −', 'Total'],
    [
      ['Test +', nombreFr(vp), nombreFr(fp), nombreFr(vp + fp)],
      ['Test −', nombreFr(fn), nombreFr(vn), nombreFr(fn + vn)],
      ['Total', nombreFr(vp + fn), nombreFr(fp + vn), nombreFr(vp + fp + fn + vn)],
    ],
  );
}

export const performanceDiagnostique = {
  id: 'performance-diagnostique',
  titre: 'Performance diagnostique et prévalence',
  situation: 'Que vaut un résultat positif ou négatif dans une autre population ?',
  mots: [
    'sensibilité',
    'spécificité',
    'VPP',
    'VPN',
    'rapport de vraisemblance',
    'RV+',
    'RV−',
    'Bayes',
    'tableau 2×2',
    'valeurs prédictives',
  ],
  resume:
    'La sensibilité et la spécificité partent du statut de référence. Les valeurs prédictives partent du résultat du test. À sensibilité et spécificité constantes, la prévalence suffit à recalculer la probabilité après un test positif ou négatif.',
  formule:
    'Se = VP/(VP + FN) ; Sp = VN/(VN + FP) ; VPP = VP/(VP + FP) ; VPN = VN/(VN + FN) ; RV+ = Se/(1 − Sp), RV− = (1 − Se)/Sp ; cote post-test = cote prétest × RV.',
  etapes: [
    'Dans un exemple fictif de 1 000 personnes, la référence établit 200 cas de maladie. On compte 180 vrais positifs (VP), 20 faux négatifs (FN), 80 faux positifs (FP) et 720 vrais négatifs (VN). Se = 180/200 et Sp = 720/800, soit 90 % chacune.',
    'Parmi les résultats positifs, VPP = 180/260 ≈ 69,23 %. Parmi les négatifs, VPN = 720/740 ≈ 97,30 %. Les rapports de vraisemblance sont RV+ = 0,90/0,10 = 9 et RV− = 0,10/0,90 ≈ 0,111.',
    'À 5 % de prévalence, avec les mêmes Se et Sp, 1 000 personnes donnent 45 VP, 5 FN, 95 FP et 855 VN attendus. La VPP passe à 45/140 ≈ 32,14 %, et la VPN à 855/860 ≈ 99,42 %.',
  ],
  limite:
    'Le transfert suppose une sensibilité et une spécificité stables au même seuil et avec un standard de référence comparable. Le spectre de maladie, le recrutement et les biais de vérification peuvent changer ces paramètres. Pour un individu, utilisez une probabilité prétest adaptée à son contexte. Les effectifs projetés sont des espérances, éventuellement décimales.',
  fait: 'Dans une méta-analyse méthodologique de 416 études regroupées dans 23 revues, Leeflang et ses collègues ont observé une association significative de la prévalence avec la sensibilité ou la spécificité dans huit revues. Des différences de spectre ou de méthode peuvent expliquer de telles associations.',
  refs: ['stat-leeflang-2013', 'stat-bmj-rv', 'stat-bmj-vp', 'stat-bmj-sesp'],
  liens: ['kappa-cohen', 'vraisemblance-modeles'],
  atelier: {
    champs: [
      champEffectif('vp', 'VP · Test +, maladie +', 180),
      champEffectif('fp', 'FP · Test +, maladie −', 80),
      champEffectif('fn', 'FN · Test −, maladie +', 20),
      champEffectif('vn', 'VN · Test −, maladie −', 720),
      {
        id: 'prevalence',
        label: 'Prévalence cible (%)',
        valeur: 5,
        min: 0,
        max: 100,
        pas: 0.1,
        type: 'range',
      },
    ],
    calcul: ({ vp, fp, fn, vn, prevalence }) => {
      verifierEffectifs([vp, fp, fn, vn]);
      if (vp + fn === 0 || fp + vn === 0) {
        throw new Error(
          'Saisissez au moins une personne malade et une personne sans maladie selon la référence.',
        );
      }
      const prevalenceCible = prevalence / 100;
      if (!Number.isFinite(prevalenceCible) || prevalenceCible < 0 || prevalenceCible > 1) {
        throw new Error('La prévalence cible doit être comprise entre 0 et 100 %.');
      }
      const malades = vp + fn;
      const sansMaladie = fp + vn;
      const n = malades + sansMaladie;
      const se = vp / malades;
      const sp = vn / sansMaladie;
      const fauxNegatifs = fn / malades;
      const fauxPositifs = fp / sansMaladie;

      const vpProjets = n * prevalenceCible * se;
      const fpProjets = n * (1 - prevalenceCible) * fauxPositifs;
      const fnProjets = n * prevalenceCible * fauxNegatifs;
      const vnProjets = n * (1 - prevalenceCible) * sp;
      const vpp = ratio(vpProjets, vpProjets + fpProjets);
      const vpn = ratio(vnProjets, vnProjets + fnProjets);
      const textePositif = Number.isNaN(vpp)
        ? 'Aucun test positif attendu.'
        : `Parmi les tests positifs, ${partFr(vpp)} auront la maladie selon la référence.`;
      const texteNegatif = Number.isNaN(vpn)
        ? 'Aucun test négatif attendu.'
        : `Parmi les tests négatifs, ${partFr(vpn)} seront sans maladie.`;

      return {
        resultats: [
          ['Prévalence observée', partFr(malades / n)],
          ['Sensibilité', partFr(se)],
          ['Spécificité', partFr(sp)],
          ['RV+', nombreFr(ratio(se, fauxPositifs))],
          ['RV−', nombreFr(ratio(fauxNegatifs, sp))],
          ['VPP observée', partFr(ratio(vp, vp + fp))],
          ['VPN observée', partFr(ratio(vn, vn + fn))],
          ['VPP à la prévalence cible', partFr(vpp)],
          ['VPN à la prévalence cible', partFr(vpn)],
          ['Probabilité de maladie après un test négatif', partFr(ratio(fnProjets, vnProjets + fnProjets))],
        ],
        lecture: `La projection à ${partFr(prevalenceCible)} de prévalence conserve la sensibilité et la spécificité observées. ${textePositif} ${texteNegatif}`,
        figure:
          tableauDiagnostic('Effectifs observés', vp, fp, fn, vn) +
          tableauDiagnostic(
            `Effectifs attendus à ${partFr(prevalenceCible)} pour ${nombreFr(n)} personnes`,
            vpProjets,
            fpProjets,
            fnProjets,
            vnProjets,
          ),
      };
    },
  },
};
