import { fmt, petrole, laiton, range, svg, txt, rect, ligne } from './figures.mjs';

export function gradientsIntegres({ x1, x2, b1, b2, pas }) {
  const d1 = x1 - b1;
  const d2 = x2 - b2;
  const modele = (a, b) => a ** 3 + 2 * a * b + 3 * b;
  let g1 = 0;
  let g2 = 0;
  for (let i = 0; i < pas; i += 1) {
    const t = (i + 0.5) / pas;
    const a = b1 + t * d1;
    const b = b2 + t * d2;
    g1 += 3 * a ** 2 + 2 * b;
    g2 += 2 * a + 3;
  }
  const scores = [(d1 * g1) / pas, (d2 * g2) / pas];
  const base = modele(b1, b2);
  const prediction = modele(x1, x2);
  const ecart = prediction - base;
  const residu = ecart - scores[0] - scores[1];
  const numerique = (v) =>
    Math.abs(v) > 0 && Math.abs(v) < 0.0005 ? v.toExponential(2).replace('.', ',') : fmt(v);
  const graphique = [
    ['Attribution x₁', scores[0]],
    ['Attribution x₂', scores[1]],
    ['Écart de sortie', ecart],
  ];
  const max = Math.max(1, ...graphique.map(([, v]) => Math.abs(v)));
  const x = (v) => 260 + (90 * v) / max;
  const figure = svg(
    'Attributions intégrées signées et écart de sortie entre le point et la référence.',
    ligne(x(0), 26, x(0), 158, 'currentColor', 1, '4 3') +
      graphique
        .map(([nom, v], i) => {
          const y = 33 + 42 * i;
          return (
            txt(150, y + 15, nom, 'end') +
            rect(x(Math.min(v, 0)), y, (90 * Math.abs(v)) / max, 22, v < 0 ? laiton : petrole) +
            txt(410, y + 15, fmt(v), 'end')
          );
        })
        .join('') +
      txt(260, 182, '0', 'middle'),
    425,
    197,
  );
  return {
    resultats: [
      ['Score de référence', fmt(base)],
      ['Score du cas', fmt(prediction)],
      ['Attribution de x₁', fmt(scores[0])],
      ['Attribution de x₂', fmt(scores[1])],
      ['Écart de complétude numérique', numerique(residu)],
    ],
    lecture:
      'Les attributions signées expliquent la différence de score sur le trajet choisi. Augmentez le nombre de points d’intégration pour réduire l’écart numérique.',
    figure,
  };
}

export const ficheGradientsIntegres = {
  id: 'dl-gradients-integres',
  titre: 'Gradients intégrés',
  situation: 'Attribuer le changement de score d’un point de référence à un cas précis.',
  mots: [
    'Integrated Gradients',
    'IG',
    'gradient',
    'attribution locale',
    'complétude',
    'baseline',
    'référence',
  ],
  resume:
    'Les gradients intégrés calculent la moyenne des gradients le long d’un chemin de la référence à l’observation. Chaque moyenne est multipliée par la variation de sa variable.',
  formule: 'IGᵢ = (xᵢ−bᵢ) ∫₀¹ ∂ᵢ f(b+t(x−b)) dt. Sous les conditions de régularité, Σ IGᵢ = f(x)−f(b).',
  etapes: [
    'Pour f(x₁,x₂)=x₁³+2x₁x₂+3x₂, prenez le point x = (1,1) et la référence b = (0,0). Le score passe de 0 à 6.',
    'Le chemin (t,t) donne les gradients ∂₁f = 3t²+2t et ∂₂f = 2t+3. En intégrant de 0 à 1, on obtient 2 et 4. Les deux variations d’entrée valent 1.',
    'Avec un seul point au milieu du segment, les attributions approchées valent 1,75 et 4. Leur somme vaut 5,75, soit un écart de 0,25 avec la différence de score.',
  ],
  limite:
    'Choisissez des références qui ont un sens pour l’entrée, comparez éventuellement plusieurs références et vérifiez que le calcul numérique est assez fin. Le chemin rectiligne peut traverser des entrées atypiques. Cette attribution décrit le modèle avec la référence choisie.',
  fait: 'Sundararajan, Taly et Yan ont introduit la méthode en 2017, avec des axiomes de sensibilité et d’invariance d’implémentation, et des démonstrations en image, texte et chimie.',
  refs: ['dl-sundararajan'],
  liens: ['dl-optimisation', 'dl-gradcam', 'ml-shap'],
  atelier: {
    champs: [
      range('x1', 'Cas x₁', 1, -2, 2, 0.1),
      range('x2', 'Cas x₂', 1, -2, 2, 0.1),
      range('b1', 'Référence b₁', 0, -2, 2, 0.1),
      range('b2', 'Référence b₂', 0, -2, 2, 0.1),
      range('pas', 'Points d’intégration', 10, 1, 100),
    ],
    calcul: gradientsIntegres,
  },
};
