import { fisherQueue } from '../probabilites/inference.mjs';
import { entree } from './analyse.mjs';

export const sources = {
  'st-anova': {
    texte: 'NIST/SEMATECH. (s. d.). 1-way ANOVA calculations. e-Handbook of Statistical Methods (§ 7.4.2.4).',
    url: 'https://www.itl.nist.gov/div898/handbook/prc/section4/prc424.htm',
  },
};
export const glossaire = {
  ANOVA: [
    'Analyse de variance. Elle compare ici plusieurs moyennes en décomposant la variabilité.',
    'La statistique F rapporte la variation entre groupes, corrigée de ses degrés de liberté, à celle au sein des groupes.',
  ],
};
const somme = (x) => x.reduce((s, v) => s + v, 0);
const moy = (x) => somme(x) / x.length;
const fmt = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 4 });
export function analyseGroupes(groupes) {
  const ensemble = groupes.flat(),
    // Les écarts partent de la première mesure : des mesures égales donnent alors exactement zéro.
    ecartMoyen = (g, depart) => moy(g.map((x) => x - depart)),
    global = ensemble[0] + ecartMoyen(ensemble, ensemble[0]),
    moyennes = groupes.map((g) => g[0] + ecartMoyen(g, g[0]));
  const intra = somme(
    groupes.map((g) => {
      const m = ecartMoyen(g, g[0]);
      return somme(g.map((x) => (x - g[0] - m) ** 2));
    }),
  );
  if (!intra)
    throw Error(
      'La variance à l’intérieur des groupes est nulle. Le test F usuel ne peut pas être appliqué.',
    );
  const inter = somme(groupes.map((g, i) => g.length * (moyennes[i] - global) ** 2));
  const d1 = groupes.length - 1,
    d2 = ensemble.length - groupes.length;
  const F = inter / d1 / (intra / d2);
  return { F, d1, d2, p: fisherQueue(d1, d2, F), intra, inter, moyennes };
}
export const fiches = [
  {
    id: 'anova',
    titre: 'ANOVA à un facteur',
    situation:
      'Les moyennes de plusieurs groupes indépendants sont-elles compatibles avec une moyenne commune ?',
    mots: ['Fisher', 'comparaison', 'analyse de variance', 'test F', 'eta carré', 'η²'],
    resume:
      'Comparez la variation entre trois groupes à la dispersion dans chaque groupe. Un seul test examine leur égalité globale.',
    formule: 'F = [Σ nⱼ(mⱼ − m)² / (k − 1)] / [Σⱼ Σᵢ (xᵢⱼ − mⱼ)² / (N − k)]',
    etapes: [
      'Trois machines produisent chacune trois pièces. Les longueurs mesurées valent 3, 4, 5 puis 4, 5, 6 puis 7, 8, 9.',
      'Les moyennes mⱼ sont 4, 5 et 8. La moyenne générale m vaut 17/3. Avec nⱼ = 3, la somme des carrés entre groupes vaut 26.',
      'Dans chaque groupe, les écarts à la moyenne valent −1, 0 et 1. La somme des carrés dans les trois groupes vaut 6.',
      'Avec k = 3 groupes et N = 9 pièces, F vaut (26/2) / (6/6) = 13. Sous les hypothèses du test, la loi F à 2 et 6 degrés de liberté donne p ≈ 0,0066.',
    ],
    limite:
      'Le test classique suppose des erreurs indépendantes, normales et de variance commune. Il ne désigne pas les groupes différents. Prévoyez les contrastes utiles et tenez compte des comparaisons multiples. η² décrit la part observée de variation entre groupes.',
    fait: 'Le manuel NIST détaille la reconstitution de la table d’analyse de variance à partir des totaux des groupes. Son exemple à trois traitements sépare une somme de carrés de 27,897 entre traitements et de 17,452 au sein des traitements.',
    refs: ['st-anova', 'st-effect'],
    liens: ['welch', 'prob-fisher'],
    atelier: {
      champs: ['3 ; 4 ; 5', '4 ; 5 ; 6', '7 ; 8 ; 9'].map((valeur, i) => ({
        id: 'g' + i,
        label: 'Groupe ' + (i + 1) + ' · séparez les mesures par « ; »',
        type: 'text',
        valeur,
      })),
      calcul: ({ g0, g1, g2 }) => {
        const r = analyseGroupes([g0, g1, g2].map(entree));
        return {
          resultats: [
            ['F', fmt(r.F)],
            ['Degrés de liberté', r.d1 + ' et ' + r.d2],
            ['Valeur p', r.p < 0.0001 ? '< 0,0001' : fmt(r.p)],
            ['η²', fmt(r.inter / (r.intra + r.inter))],
          ],
          lecture:
            'Les trois moyennes observées sont ' +
            r.moyennes.map(fmt).join(' · ') +
            '. La comparaison porte sur les trois groupes ensemble.',
          figure:
            '<table><caption>Décomposition de la variation</caption><thead><tr><th>Source</th><th>Carrés cumulés</th><th>Carré moyen</th></tr></thead><tbody><tr><th>Entre groupes</th><td>' +
            fmt(r.inter) +
            '</td><td>' +
            fmt(r.inter / r.d1) +
            '</td></tr><tr><th>Dans les groupes</th><td>' +
            fmt(r.intra) +
            '</td><td>' +
            fmt(r.intra / r.d2) +
            '</td></tr></tbody></table>',
        };
      },
    },
  },
];
