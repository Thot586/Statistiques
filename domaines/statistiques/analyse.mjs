import { aireNormale } from '../probabilites/calculs.mjs';
// Calculs sur des exemples publics ou des données agrégées. Pas d’accès au DOM.
const fmt = (x, n = 3) =>
  !Number.isFinite(x)
    ? 'Non défini'
    : Math.abs(x) > 0 && (Math.abs(x) < 0.5 * 10 ** -n || Math.abs(x) >= 1e7)
      ? x.toExponential(2).replace('.', ',')
      : x.toLocaleString('fr-FR', { maximumFractionDigits: n });
const pct = (x) => fmt(100 * x, 2) + ' %';
const champ = (id, label, valeur, min = -1e9, max = 1e9, pas = 'any') => ({
  id,
  label,
  valeur,
  min,
  max,
  pas,
  type: 'number',
});
const entier = (id, label, valeur, min = 0) => champ(id, label, valeur, min, 1e8, 1);
// Rangés par mesure puis par groupe : sur 2 colonnes, une colonne par groupe.
const groupes = [
  (i) => champ('m' + i, 'Moyenne du groupe\u00a0' + i, i === 1 ? 100 : 107.5),
  (i) => entier('n' + i, 'Effectif du groupe\u00a0' + i, 30, 2),
  (i) => champ('s' + i, 'Écart-type du groupe\u00a0' + i, 15, 1e-8),
].flatMap((mesure) => [1, 2].map(mesure));
const svg = (titre, corps, h = 182) =>
  '<svg viewBox="0 0 360 ' + h + '" role="img" aria-label="' + titre + '">' + corps + '</svg>';
const ligne = (x1, y1, x2, y2, plus = '') =>
  '<line x1="' +
  x1 +
  '" x2="' +
  x2 +
  '" y1="' +
  y1 +
  '" y2="' +
  y2 +
  '" stroke="currentColor" ' +
  plus +
  '/>';
const point = (x, y, r = 4) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="var(--lx-petrole)" stroke="var(--lx-papier)"/>';
const texte = (x, y, t, ancre = 'middle') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="13" fill="currentColor" text-anchor="' +
  ancre +
  '">' +
  t +
  '</text>';
const moyenne = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const somme = (a) => a.reduce((s, x) => s + x, 0);
const vector = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Surface commune à 2 lois normales (coefficient de chevauchement),
// avec les moyennes et les écarts-types tracés sur le graphique
function chevauchement(m1, s1, m2, s2) {
  const ecart = m2 - m1;
  if (s1 === s2) return 2 * standardNormalCdf(-Math.abs(ecart) / (2 * s1));
  // Points où les 2 densités se croisent, comptés depuis m1
  const a = 1 / (2 * s2 * s2) - 1 / (2 * s1 * s1);
  const b = -ecart / (s2 * s2);
  const c = (ecart * ecart) / (2 * s2 * s2) + Math.log(s2 / s1);
  const q = -(b + (b < 0 ? -1 : 1) * Math.sqrt(b * b - 4 * a * c)) / 2;
  const [u1, u2] = [q / a, c / q].sort((i, j) => i - j);
  const cdf1 = (u) => standardNormalCdf(u / s1);
  const cdf2 = (u) => standardNormalCdf((u - ecart) / s2);
  // Entre les croisements, la courbe la plus large est dessous ; dehors, la plus étroite
  const [large, etroite] = s1 > s2 ? [cdf1, cdf2] : [cdf2, cdf1];
  return large(u2) - large(u1) + etroite(u1) + 1 - etroite(u2);
}

function standardNormalCdf(x) {
  return aireNormale(-Infinity, x);
}

export function effets({ m1, m2, s1, s2, n1, n2 }) {
  if (!(s1 > 0 && s2 > 0 && n1 >= 2 && n2 >= 2))
    throw Error('Chaque groupe demande au moins deux valeurs et un écart-type positif.');
  const df = n1 + n2 - 2;
  const sp = Math.sqrt(((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / df);
  const d = (m1 - m2) / sp;
  const aire =
    Math.abs(s1 - s2) < 1e-12 * Math.max(s1, s2)
      ? chevauchement(m1, s1, m2, s1)
      : chevauchement(m1, s1, m2, s2);
  return { d, g: d * (1 - 3 / (4 * df - 1)), sp, aire: Math.max(0, Math.min(1, aire)) };
}

// Repères de Cohen, lus sur la valeur affichée (3 décimales) pour que 0,5 reste « moyen ».
export function repereCohen(d) {
  const a = Number(Math.abs(d).toLocaleString('en-US', { maximumFractionDigits: 3, useGrouping: false }));
  if (a < 0.2) return 'Effet sous le repère « petit » de Cohen';
  const taille = a < 0.5 ? 'petit' : a < 0.8 ? 'moyen' : 'grand';
  return 'Effet ' + taille + ' selon les repères de Cohen';
}

// Graduations rondes : environ 5. Si les libellés ne tiennent pas côte à côte, on en garde 1 sur 2, sur 3, etc.
function graduations(bas, haut) {
  const brut = (haut - bas) / 5;
  const puissance = 10 ** Math.floor(Math.log10(brut));
  const pas = [1, 2, 2.5, 5, 10].map((k) => k * puissance).find((v) => v >= brut * 0.8);
  const decimales = Math.min(20, Math.max(0, 1 - Math.floor(Math.log10(pas))));
  const rondes = [];
  // Nombre de tours fixe : aux très grandes valeurs, ajouter 1 à un entier peut ne rien changer.
  const premiere = Math.ceil(bas / pas);
  for (let i = 0; i <= 10; i++) {
    const valeur = (premiere + i) * pas || 0;
    if (valeur > haut) break;
    const x = 20 + (320 * (valeur - bas)) / (haut - bas);
    const libelle = valeur.toLocaleString('fr-FR', { maximumFractionDigits: decimales });
    // 7,6 unités majorent la largeur d’un chiffre en corps 13.
    const demi = (libelle.length * 7.6) / 2;
    if (x - demi >= 0 && x + demi <= 360) rondes.push({ x, libelle, demi });
  }
  const separees = (g, i, liste) => !i || g.x - g.demi >= liste[i - 1].x + liste[i - 1].demi + 6;
  for (let saut = 1; saut < rondes.length; saut++) {
    const choix = rondes.filter((_, i) => i % saut === 0);
    if (choix.every(separees)) return choix;
  }
  return rondes.slice(0, 1);
}

function densites({ m1, m2, s1, s2 }) {
  const bas = Math.min(m1 - 3.8 * s1, m2 - 3.8 * s2),
    haut = Math.max(m1 + 3.8 * s1, m2 + 3.8 * s2);
  // Une plage trop petite devant les valeurs ne se trace pas non plus : les nombres se confondent.
  if ((haut - bas) / Math.min(s1, s2) > 300 || haut - bas <= 1e-11 * Math.max(Math.abs(bas), Math.abs(haut)))
    return '<p>La courbe la plus fine serait illisible à cette échelle. Consultez les valeurs ci-dessus.</p>';
  const y = (x, m, s) => 147 - ((102 * Math.min(s1, s2)) / s) * Math.exp(-0.5 * ((x - m) / s) ** 2);
  const chemins = [0, 1, 2].map((j) =>
    vector(641, (i) => {
      const v = bas + (i / 640) * (haut - bas),
        a = y(v, m1, s1),
        b = y(v, m2, s2);
      return 20 + i / 2 + ',' + [a, b, Math.max(a, b)][j].toFixed(2);
    }).join(' '),
  );
  const couleur = (i) => (i ? 'var(--accent)' : 'var(--lx-petrole)');
  // Moyennes en points ronds, décalés d’un groupe à l’autre : 2 moyennes égales restent visibles.
  const moyennes = [m1, m2].map((m) => +(20 + (320 * (m - bas)) / (haut - bas)).toFixed(2));
  const pointille = (x, i, teinte, largeur, plus = '') =>
    '<line ' +
    plus +
    ('x1="' +
      x +
      '" x2="' +
      x +
      '" y1="44" y2="147" stroke="' +
      teinte +
      '" stroke-width="' +
      largeur +
      '"') +
    ' stroke-linecap="round" stroke-dasharray="0.1 7"' +
    (i ? ' stroke-dashoffset="3.55"' : '') +
    '/>';
  return svg(
    'Densités normales supposées. La zone commune représente le chevauchement. Les pointillés marquent les moyennes.',
    '<polygon points="20,147 ' +
      chemins[2] +
      ' 340,147" fill="var(--lx-laiton-vif)" opacity=".55"/>' +
      chemins
        .slice(0, 2)
        .map(
          (pts, i) =>
            '<polyline points="' +
            pts +
            '" fill="none" stroke="' +
            couleur(i) +
            '" stroke-width="2.4" ' +
            (i ? 'stroke-dasharray="5 3"' : '') +
            '/>',
        )
        .join('') +
      // Chaque point a un liseré de la couleur du fond : il se détache de la zone commune.
      // Les liserés passent d’abord, pour ne couvrir aucun point.
      moyennes.map((x, i) => pointille(x, i, 'var(--lx-papier)', 4.6)).join('') +
      moyennes.map((x, i) => pointille(x, i, couleur(i), 2.6, 'class="moyenne" ')).join('') +
      ligne(20, 147, 340, 147) +
      graduations(bas, haut)
        .map(
          (g) => ligne(+g.x.toFixed(2), 147, +g.x.toFixed(2), 152) + texte(+g.x.toFixed(2), 167, g.libelle),
        )
        .join('') +
      texte(90, 16, 'Groupe 1 · trait plein') +
      texte(267, 16, 'Groupe 2 · tirets') +
      texte(180, 35, 'Pointillés · moyennes'),
  );
}

// Avec t = √ν tan(u/√ν), la densité en u est proportionnelle à cos(u/√ν)^(ν−1).
// Normalisation et queues par Simpson. Le tronquage à 12 ne concerne que ν > 58.
export function welch({ m1, m2, s1, s2, n1, n2 }) {
  const a = (s1 * s1) / n1,
    b = (s2 * s2) / n2,
    se = Math.sqrt(a + b),
    t = (m1 - m2) / se;
  const df = (a + b) ** 2 / ((a * a) / (n1 - 1) + (b * b) / (n2 - 1)),
    racine = Math.sqrt(df);
  const fin = Math.min((Math.PI * racine) / 2, 12);
  function queue(u) {
    if (u >= fin) return 0;
    const h = (fin - u) / 1024;
    let s = 0;
    for (let i = 0; i <= 1024; i++) {
      const v = (u + i * h) / racine;
      const logCos = Math.log1p(-2 * Math.sin(v / 2) ** 2);
      const f = df === 1 ? 1 : v >= Math.PI / 2 ? 0 : Math.exp((df - 1) * logCos);
      s += (i === 0 || i === 1024 ? 1 : i % 2 ? 4 : 2) * f;
    }
    return (s * h) / 3;
  }
  const total = queue(0);
  let min = 0,
    max = fin;
  for (let i = 0; i < 34; i++) {
    const u = (min + max) / 2;
    if (queue(u) / total > 0.05) min = u;
    else max = u;
  }
  const marge = se * racine * Math.tan((min + max) / (2 * racine));
  return {
    t,
    df,
    se,
    p: queue(racine * Math.atan(Math.abs(t) / racine)) / total,
    bas: m1 - m2 - marge,
    haut: m1 - m2 + marge,
  };
}

export function wilson(k, n) {
  if (k < 0 || k > n || n < 1) throw Error('Le nombre de succès doit être compris entre zéro et l’effectif.');
  const z = 1.959963984540054,
    p = k / n,
    c = (p + (z * z) / (2 * n)) / (1 + (z * z) / n);
  const m = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / (1 + (z * z) / n);
  return [k === 0 ? 0 : c - m, k === n ? 1 : c + m];
}

export function entree(s) {
  const nombres = s.split(';').map((v) => {
    const t = v.trim().replace(',', '.').replace('−', '-');
    return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
  });
  if (
    nombres.length < 2 ||
    nombres.length > 100 ||
    nombres.some((x) => !Number.isFinite(x) || Math.abs(x) > 1e9)
  )
    throw Error('Saisissez 2 à 100 nombres de −1 milliard à 1 milliard, séparés par des points-virgules.');
  return nombres;
}

const X = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
const series = [
  [
    X,
    [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
    'Le nuage suit à peu près une droite.',
  ],
  [
    X,
    [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74],
    'Les points forment une courbe. La droite manque cette structure.',
  ],
  [
    X,
    [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
    'Un point au-dessus des autres modifie la pente.',
  ],
  [
    [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8],
    [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89],
    'Un seul point, à x = 19, détermine la pente avec le groupe situé à x = 8.',
  ],
];
function anscombe({ serie }) {
  const [x, y, lecture] = series[Number(serie) - 1];
  const xx = x.map((a) => a - moyenne(x)),
    yy = y.map((a) => a - moyenne(y));
  const xy = somme(xx.map((a, i) => a * yy[i])),
    sx = somme(xx.map((a) => a * a)),
    sy = somme(yy.map((a) => a * a));
  const b = xy / sx,
    a = moyenne(y) - b * moyenne(x),
    r = xy / Math.sqrt(sx * sy);
  const px = (v) => 20 + 16 * v,
    py = (v) => 155 - v * 10;
  return {
    resultats: [
      ['Corrélation r', fmt(r)],
      ['Pente', fmt(b)],
      ['Ordonnée à l’origine', fmt(a)],
      ['R²', fmt(r * r)],
    ],
    lecture,
    figure: svg(
      'Série ' + serie + ' du quartet. ' + lecture,
      ligne(20, 155, 340, 155) +
        ligne(20, 155, 20, 5) +
        texte(14, 167, '0') +
        texte(337, 172, '20') +
        texte(9, 17, '14') +
        texte(175, 172, 'x') +
        texte(10, 79, 'y') +
        ligne(20, py(a), 340, py(a + 20 * b), 'stroke-width="2"') +
        x.map((v, i) => point(px(v), py(y[i]), 4.5)).join(''),
    ),
  };
}

export const sources = {
  'st-effect': {
    texte:
      'Lakens, D. (2013). Calculating and reporting effect sizes to facilitate cumulative science: A practical primer for t-tests and ANOVAs. Frontiers in Psychology, 4, 863.',
    url: 'https://doi.org/10.3389/fpsyg.2013.00863',
  },
  'st-cochrane': {
    texte:
      'Higgins, J. P. T., Li, T., & Deeks, J. J. (Eds.). (2024). Choosing effect measures and computing estimates of effect. In Cochrane handbook for systematic reviews of interventions (version 6.5, chap. 6). Cochrane.',
    url: 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-06',
  },
  'st-wilson': {
    texte: 'NIST/SEMATECH. (s. d.). Confidence intervals. e-Handbook of Statistical Methods (§ 7.2.4.1).',
    url: 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm',
  },
  'st-location': {
    texte: 'NIST/SEMATECH. (s. d.). Measures of location. e-Handbook of Statistical Methods (§ 1.3.5.1).',
    url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda351.htm',
  },
  'st-cauchy': {
    texte: 'NIST/SEMATECH. (s. d.). Cauchy distribution. e-Handbook of Statistical Methods (§ 1.3.6.6.3).',
    url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3663.htm',
  },
  'st-anscombe-1973': {
    texte: 'Anscombe, F. J. (1973). Graphs in statistical analysis. The American Statistician, 27(1), 17–21.',
    url: 'https://doi.org/10.1080/00031305.1973.10478966',
  },
  'st-anscombe': {
    texte:
      'R Core Team. (s. d.). Anscombe’s quartet of “identical” simple linear regressions [Jeu de données]. R datasets.',
    url: 'https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/anscombe.html',
  },
  'st-t': {
    texte:
      'NIST/SEMATECH. (s. d.). Two-sample t-test for equal means. e-Handbook of Statistical Methods (§ 1.3.5.3).',
    url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda353.htm',
  },
  'st-r': {
    texte: 'R Core Team. (s. d.). Student’s t-test. R stats.',
    url: 'https://stat.ethz.ch/R-manual/R-devel/library/stats/html/t.test.html',
  },
  'st-asa': {
    texte:
      'Wasserstein, R. L., & Lazar, N. A. (2016). The ASA statement on p-values: Context, process, and purpose. The American Statistician, 70(2), 129–133.',
    url: 'https://doi.org/10.1080/00031305.2016.1154108',
  },
};
export const glossaire = {
  'Écart-type': [
    'Mesure de dispersion dans la même unité que les données.',
    'Un écart-type de 5 minutes décrit la dispersion des durées autour de la moyenne. Il ne donne pas la précision de la moyenne.',
  ],
  Médiane: [
    'Valeur centrale des données triées.',
    'Dans 2, 4, 30, la médiane vaut 4. Avec un nombre pair de valeurs, cette fiche prend la moyenne des deux centrales.',
  ],
  'Intervalle de confiance': [
    'Plage construite par une méthode dont la couverture est spécifiée.',
    'Pour un intervalle à 95 %, environ 95 % des intervalles issus de répétitions du même protocole devraient couvrir la vraie valeur, sous les hypothèses du modèle.',
  ],
  'Taille d’effet': [
    'Quantité qui décrit l’ampleur d’une différence ou d’une relation.',
    'Un écart de 3 points et un d de 0,5 décrivent une même différence si l’écart-type groupé vaut 6 points.',
  ],
  'Valeur p': [
    'Probabilité, sous le modèle nul, d’un résultat au moins aussi extrême.',
    'Pour le test bilatéral de Welch, il s’agit de la probabilité d’obtenir une statistique t de valeur absolue au moins aussi grande, sous l’hypothèse d’égalité des moyennes et les autres hypothèses.',
  ],
  Cote: [
    'Probabilité d’un événement divisée par celle de son contraire.',
    'Une probabilité de 20 % donne une cote de 0,20 / 0,80 = 0,25.',
  ],
  Corrélation: [
    'Intensité et sens d’une association. Le r de Pearson mesure sa composante linéaire.',
    'Une parabole symétrique peut donner r = 0 malgré une relation déterministe.',
  ],
};
export const fiches = [
  {
    id: 'taille-effet',
    titre: 'd de Cohen et g de Hedges',
    situation: 'De combien les moyennes de deux groupes indépendants diffèrent-elles ?',
    mots: ['taille effet', 'différence standardisée', 'Cohen d', 'Hedges g', 'chevauchement'],
    resume:
      'Le d exprime la différence de moyennes en unités d’écart-type groupé. Le g réduit le biais lié à la taille de l’échantillon.',
    formule:
      'sₚ = √[((n₁ − 1)s₁² + (n₂ − 1)s₂²) / (n₁ + n₂ − 2)]  ·  d = (M₁ − M₂) / sₚ  ·  g ≈ d × [1 − 3 / (4(n₁ + n₂ − 2) − 1)]',
    etapes: [
      'Deux groupes de 30 personnes obtiennent 100 et 107,5 points en moyenne. Gardez cet ordre pour le signe.',
      'Soustrayez les moyennes M₁ et M₂. La différence vaut −7,5 points.',
      'Les deux écarts-types s valent 15. La variance groupée vaut (29 × 225 + 29 × 225) / 58 = 225. Sa racine vaut 15.',
      'Divisez −7,5 par 15. Le d vaut −0,5. Multipliez par 1 − 3/231 pour obtenir g ≈ −0,494.',
      'Sous deux lois normales de même dispersion, la surface commune vaut 2Φ(−|d|/2), soit environ 80 %. Φ désigne la fonction de répartition normale standard.',
    ],
    limite:
      'Les groupes sont indépendants. L’écart-type commun doit avoir un sens. Les repères de Cohen (0,2, 0,5 et 0,8 en valeur absolue) restent conventionnels. La surface commune dépend des deux normales supposées. Elle ne donne pas le pourcentage de personnes qui progressent.',
    fait: 'Lakens utilise les mêmes notes fictives de films pour montrer que le choix du dénominateur dépend du plan de comparaison, notamment quand chaque personne note les deux films.',
    refs: ['st-effect', 'st-cochrane'],
    liens: ['welch', 'prob-normale', 'risques'],
    atelier: {
      champs: groupes,
      calcul: (v) => {
        const { sp, d, g, aire } = effets(v);
        return {
          repere: repereCohen(d),
          resultats: [
            ['d de Cohen', fmt(d)],
            ['g de Hedges ≈', fmt(g)],
            ['Écart-type groupé', fmt(sp)],
            ['Surface commune', pct(aire)],
          ],
          lecture:
            v.m1 === v.m2
              ? 'Les deux moyennes coïncident. Les dispersions peuvent différer.'
              : 'Le groupe 1 a une moyenne ' +
                (d < 0 ? 'inférieure' : 'supérieure') +
                ' de ' +
                fmt(Math.abs(v.m1 - v.m2)) +
                ' unités à celle du groupe 2. Cet écart vaut ' +
                fmt(Math.abs(d)) +
                ' fois l’écart-type groupé.',
          figure: densites(v),
        };
      },
    },
  },
  {
    id: 'welch',
    titre: 'Test t de Welch',
    situation: 'Quelle est la précision de la différence de moyennes ?',
    mots: ['student', 'variance inégale', 'valeur p', 'p-value', 'intervalle de confiance'],
    resume:
      'Ce test compare deux moyennes indépendantes. Les deux populations peuvent avoir des variances différentes. L’intervalle de confiance garde l’unité d’origine.',
    formule:
      'a = s₁²/n₁, b = s₂²/n₂  ·  t = (M₁ − M₂)/√(a + b)  ·  ν = (a + b)² / [a²/(n₁ − 1) + b²/(n₂ − 1)]',
    etapes: [
      'Chaque groupe compte 30 observations, avec un écart-type de 15. Les moyennes valent 100 et 107,5.',
      'La variance de chaque moyenne est estimée à 225/30 = 7,5. L’erreur standard de la différence vaut √15 ≈ 3,873.',
      'La différence de −7,5 divisée par 3,873 donne t ≈ −1,936. La formule de Welch donne ν = 58 degrés de liberté.',
      'Dans une loi t à 58 degrés de liberté, les deux queues au-delà de ±1,936 donnent p ≈ 0,058. L’intervalle vaut −7,5 ± 2,002 × 3,873.',
    ],
    limite:
      'Comparaison bilatérale, groupes indépendants, observations indépendantes. L’approximation peut être fragile sur de petits groupes très asymétriques. La valeur p ne mesure ni la taille d’effet ni la probabilité que les moyennes soient égales.',
    fait: 'Dans R, t.test compare deux échantillons indépendants avec la correction de Welch par défaut. Il faut demander explicitement la variance commune.',
    refs: ['st-r', 'st-t', 'st-asa'],
    liens: ['taille-effet', 'intervalle'],
    atelier: {
      champs: groupes,
      calcul: (v) => {
        const { t, df, p, bas, haut } = welch(v);
        const debut = Math.min(0, bas),
          fin = Math.max(0, haut);
        const abscisse = (x) => 20 + (320 * (x - debut)) / (fin - debut);
        const figure = svg(
          'Différence de moyennes et intervalle de confiance à 95 %. Le trait vertical en pointillés indique zéro.',
          texte(180, 18, 'Différence de moyennes · IC à 95 %') +
            ligne(20, 56, 340, 56, 'opacity=".35"') +
            ligne(abscisse(0), 27, abscisse(0), 77, 'stroke-dasharray="3 3"') +
            ligne(abscisse(bas), 56, abscisse(haut), 56, 'stroke-width="4"') +
            [bas, haut].map((n) => ligne(abscisse(n), 46, abscisse(n), 66, 'stroke-width="2"')).join('') +
            point(abscisse(v.m1 - v.m2), 56, 6) +
            texte(12, 95, fmt(debut, 2), 'start') +
            texte(348, 95, fmt(fin, 2), 'end') +
            texte(180, 119, 'Pointillés · différence nulle'),
          130,
        );
        return {
          resultats: [
            ['Différence', fmt(v.m1 - v.m2)],
            ['IC à 95 %', '[' + fmt(bas, 2) + ' à ' + fmt(haut, 2) + ']'],
            ['t de Welch', fmt(t)],
            ['Degrés de liberté', fmt(df, 2)],
            ['p bilatérale', p < 0.0001 ? '< 0,0001' : fmt(p, 4)],
          ],
          figure,
          lecture:
            bas <= 0 && haut >= 0
              ? 'L’intervalle inclut zéro. Cette observation ne démontre pas l’équivalence.'
              : 'L’intervalle exclut zéro. Comparez ses bornes à la différence jugée importante avant l’étude.',
        };
      },
    },
  },
  {
    id: 'description',
    titre: 'Moyenne, médiane et dispersion',
    situation: 'Quelle valeur résume une série avec des extrêmes ?',
    mots: ['descriptive', 'variance', 'écart type', 'distribution', 'série'],
    resume:
      'La moyenne utilise chaque valeur. La médiane partage la série triée en deux. Modifiez la plus grande valeur pour comparer leurs réactions.',
    formule: 'x̄ = Σxᵢ / n  ·  s² = Σ(xᵢ − x̄)² / (n − 1)  ·  s = √s²',
    etapes: [
      'Cinq délais triés valent 2, 3, 3, 4 et 18 minutes.',
      'Divisez la somme 30 par 5. La moyenne vaut 6 minutes. La troisième valeur donne une médiane de 3 minutes.',
      'Additionnez les carrés des écarts à 6. Vous obtenez 182. La variance d’échantillon vaut 182 / 4 = 45,5 min². L’écart-type vaut 6,75 minutes.',
      'Remplacez 18 par 48. La moyenne passe à 12. La médiane reste à 3.',
    ],
    limite:
      'Un point éloigné peut être réel. Vérifiez son origine avant toute exclusion. Le diviseur n − 1 vise la variance d’une population sous échantillonnage indépendant de même loi.',
    fait: 'La loi de Cauchy est une limite extrême. Sa médiane existe, alors que sa moyenne théorique n’est pas définie.',
    refs: ['st-cauchy', 'st-location'],
    liens: ['correlation', 'prob-esperance'],
    atelier: {
      champs: [
        { type: 'text', id: 'valeurs', label: 'Nombres séparés par « ; »', valeur: '2 ; 3 ; 3 ; 4 ; 18' },
      ],
      calcul: ({ valeurs }) => {
        const x = entree(valeurs).sort((a, b) => a - b),
          n = x.length,
          m = x[0] + moyenne(x.map((z) => z - x[0])),
          med = (x[Math.floor((n - 1) / 2)] + x[Math.floor(n / 2)]) / 2;
        const v = somme(x.map((z) => (z - m) ** 2)) / (n - 1);
        const p = (z) => (x.at(-1) === x[0] ? 180 : 22 + (316 * (z - x[0])) / (x.at(-1) - x[0]));
        const compte = new Map();
        for (const a of x) compte.set(a, (compte.get(a) || 0) + 1);
        const hauteur = 66 / Math.max(...compte.values());
        return {
          resultats: [
            ['Moyenne', fmt(m)],
            ['Médiane', fmt(med)],
            ['Variance', fmt(v)],
            ['Écart-type', fmt(Math.sqrt(v))],
          ],
          lecture:
            n +
            ' valeurs. La moyenne ' +
            (m === med
              ? 'coïncide avec la médiane.'
              : (m > med ? 'dépasse la médiane de ' : 'est sous la médiane de ') +
                fmt(Math.abs(m - med)) +
                '.'),
          figure: svg(
            'Effectifs par valeur. Deux repères situent la moyenne et la médiane.',
            ligne(20, 108, 340, 108) +
              [...compte]
                .map(([a, k]) => ligne(p(a), 108, p(a), 108 - k * hauteur, 'stroke-width="5"'))
                .join('') +
              ligne(p(m), 31, p(m), 109, 'style="stroke:var(--accent)" stroke-width="2"') +
              ligne(p(med), 31, p(med), 109, 'stroke-dasharray="4 3" stroke-width="2"') +
              texte(12, 20, 'Moyenne · trait plein', 'start') +
              texte(345, 20, 'Médiane · tirets', 'end') +
              texte(15, 129, fmt(x[0]), 'start') +
              texte(345, 129, fmt(x.at(-1)), 'end'),
            140,
          ),
        };
      },
    },
  },
  {
    id: 'correlation',
    titre: 'Corrélation et régression linéaire',
    situation: 'Une droite décrit-elle bien le lien entre deux mesures ?',
    mots: ['Pearson', 'R2', 'r carré', 'Anscombe', 'moindres carrés', 'pente'],
    resume:
      'Passez d’un nuage à l’autre. La corrélation et la droite changent à peine. Pourtant, les points racontent quatre histoires différentes.',
    formule:
      'Sₓᵧ = Σ(xᵢ − x̄)(yᵢ − ȳ)  ·  r = Sₓᵧ / √(Sₓₓ Sᵧᵧ)  ·  ŷ = a + bx  ·  b = Sₓᵧ / Sₓₓ  ·  a = ȳ − bx̄',
    etapes: [
      'Dans le premier jeu, les 11 couples ont pour moyennes x̄ = 9 et ȳ ≈ 7,50.',
      'Enlevez chaque moyenne. Additionnez les produits des écarts. Sₓᵧ ≈ 55 et Sₓₓ = 110.',
      'La pente vaut 55 / 110 ≈ 0,5. L’ordonnée à l’origine vaut environ 7,5 − 0,5 × 9 = 3.',
      'Pour x = 10, la droite prévoit environ 8. Un point individuel peut se situer au-dessus ou au-dessous.',
    ],
    limite:
      'La pente dépend des unités. Une corrélation élevée ne démontre aucune causalité. Examinez la forme, les résidus et les observations influentes avant toute prédiction.',
    fait: 'En 1973, Francis Anscombe a publié quatre séries aux résumés statistiques presque identiques. Les valeurs de ces quatre graphiques proviennent de ce quartet, diffusé avec R.',
    refs: ['st-anscombe-1973', 'st-anscombe'],
    liens: ['math-projection', 'ml-biais-variance'],
    atelier: {
      champs: [
        {
          type: 'select',
          id: 'serie',
          label: 'Jeu de données',
          valeur: '1',
          options: ['1', '2', '3', '4'].map((x) => [x, 'Série ' + x]),
        },
      ],
      calcul: anscombe,
    },
  },
  {
    id: 'intervalle',
    titre: 'Intervalle de Wilson',
    situation: 'Quelle incertitude entoure un pourcentage ?',
    mots: ['IC95', 'fréquence', 'sondage', 'proportion', 'confiance'],
    resume:
      'Le nombre de réponses compte autant que le pourcentage observé. Essayez zéro succès sur dix essais. La borne haute reste au-dessus de zéro.',
    formule: 'p̂ = k/n  ·  IC = [p̂ + z²/(2n) ± z √(p̂(1 − p̂)/n + z²/(4n²))] / (1 + z²/n)',
    etapes: [
      'Sur 20 pièces, 4 présentent un défaut. La proportion observée vaut 0,20.',
      'Pour une confiance de 95 %, prenez z ≈ 1,96. Le centre corrigé vaut (0,20 + 3,84/40) / (1 + 3,84/20) ≈ 0,248.',
      'Calculez la demi-largeur avec le terme sous la racine. Elle vaut environ 0,168. Les bornes sont proches de 8,1 % et 41,6 %.',
    ],
    limite:
      'Le modèle suppose des essais de Bernoulli indépendants, de même probabilité. La couverture est approximative. Un sondage pondéré ou en grappes demande une autre estimation.',
    fait: 'D’anciennes versions du manuel du NIST appelaient cette méthode « Agresti-Coull ». Le nom courant est aujourd’hui « méthode de Wilson ». Le calcul présenté ici inverse le test de score de Wilson.',
    refs: ['st-wilson'],
    liens: ['prob-binomiale', 'prob-bernoulli'],
    atelier: {
      champs: [entier('k', 'Succès', 4), entier('n', 'Essais', 20, 1)],
      calcul: ({ k, n }) => {
        const [l, h] = wilson(k, n),
          p = (z) => 20 + 320 * z;
        return {
          resultats: [
            ['Proportion', pct(k / n)],
            ['Borne basse', pct(l)],
            ['Borne haute', pct(h)],
          ],
          lecture:
            'L’intervalle de confiance à 95 % s’étend sur ' +
            fmt(100 * (h - l), 2) +
            ' points de pourcentage.',
          figure: svg(
            'Intervalle à 95 % et proportion observée',
            ligne(20, 45, 340, 45) +
              ligne(p(l), 45, p(h), 45, 'stroke-width="6"') +
              point(p(k / n), 45, 7) +
              texte(20, 74, '0 %') +
              texte(180, 74, '50 %') +
              texte(335, 74, '100 %'),
            86,
          ),
        };
      },
    },
  },
  {
    id: 'risques',
    titre: 'Risque relatif, différence de risques et odds ratio',
    situation: 'Deux groupes ont-ils la même fréquence d’événements ?',
    mots: ['RR', 'OR', 'rapport de cotes', 'effet absolu', 'risque absolu'],
    resume:
      'La différence exprime un écart en points. Le risque relatif divise deux probabilités. L’odds ratio divise deux cotes. Plus l’événement est fréquent, plus cette distinction compte.',
    formule: 'p₁ = a/n₁  ·  p₂ = b/n₂  ·  DR = p₁ − p₂  ·  RR = p₁/p₂  ·  OR = a(n₂ − b) / [b(n₁ − a)]',
    etapes: [
      'Sur une même période, 40 des 100 objets A cassent. Dans le groupe B, 20 sur 100 cassent.',
      'La différence est 40 % − 20 % = 20 points. Le risque relatif vaut 0,4/0,2 = 2.',
      'Les cotes valent 40/60 et 20/80. Leur rapport vaut 2,67. Le risque est multiplié par 2.',
    ],
    limite:
      'Comparez des groupes suivis sur un même horizon. Les risques bruts ne sont généralement pas estimables dans une étude cas-témoins. Aucun ajustement des facteurs de confusion ici.',
    fait: 'Le manuel Cochrane distingue les effets relatifs et absolus. Inverser les groupes transforme un rapport de 2 en 0,5, ce qui motive le recours à l’échelle logarithmique pour synthétiser les rapports.',
    refs: ['st-cochrane'],
    liens: ['intervalle', 'logistique'],
    atelier: {
      champs: [
        entier('a', 'Événements A', 40),
        entier('n1', 'Total A', 100, 1),
        entier('b', 'Événements B', 20),
        entier('n2', 'Total B', 100, 1),
      ],
      calcul: ({ a, b, n1, n2 }) => {
        if (a > n1 || b > n2)
          throw Error('Chaque nombre d’événements doit rester inférieur ou égal au total de son groupe.');
        const x = a / n1,
          y = b / n2,
          ratio = (u, v) => (v === 0 ? (u === 0 ? 'Indéterminé' : 'Infini (+∞)') : fmt(u / v));
        return {
          resultats: [
            ['Différence', fmt((x - y) * 100, 2) + ' points'],
            ['RR', ratio(x, y)],
            ['OR', ratio(a * (n2 - b), b * (n1 - a))],
          ],
          lecture:
            'Sur la période étudiée, les proportions observées valent ' +
            pct(x) +
            ' dans A et ' +
            pct(y) +
            ' dans B.',
          figure: svg(
            'Fréquences sur la même échelle de 0 à 100 %',
            [x, y]
              .map(
                (v, i) =>
                  texte(12, 25 + i * 37, i ? 'B' : 'A') +
                  ligne(30, 21 + i * 37, 266, 21 + i * 37, 'stroke-width="12" opacity=".14"') +
                  ligne(30, 21 + i * 37, 30 + 236 * v, 21 + i * 37, 'stroke-width="12"') +
                  texte(350, 25 + i * 37, pct(v), 'end'),
              )
              .join(''),
            80,
          ),
        };
      },
    },
  },
];
