import { bornerProbabilite } from './calculs.mjs';

// Coefficients de Lanczos à g = 7 pour le logarithme de Γ, sur x ≥ 1/2.
const COEFFICIENTS = [
  676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905,
  -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7,
];
const EPS = 2e-14;
const MIN = 1e-30;
const MAX_ITER = 300;
const stable = (x) => (Math.abs(x) < MIN ? (x < 0 ? -MIN : MIN) : x);

function logGamma(x) {
  const z = x - 1;
  const somme = COEFFICIENTS.reduce((a, c, i) => a + c / (z + i + 1), 0.9999999999998099);
  const t = z + 7.5;
  return Math.log(2 * Math.PI) / 2 + (z + 0.5) * Math.log(t) - t + Math.log(somme);
}

const logBeta = (a, b) => logGamma(a) + logGamma(b) - logGamma(a + b);

function betaFraction(a, b, x) {
  // Fraction continue de DLMF 8.17.22, évaluée par la méthode de Lentz modifiée.
  let c = 1;
  let d = 1 / stable(1 - ((a + b) * x) / (a + 1));
  let h = d;
  for (let m = 1; m <= MAX_ITER; m++) {
    const k = 2 * m;
    const pair = (m * (b - m) * x) / ((a + k - 1) * (a + k));
    const impair = (-(a + m) * (a + b + m) * x) / ((a + k) * (a + k + 1));
    d = 1 / stable(1 + pair * d);
    c = stable(1 + pair / c);
    h *= d * c;
    d = 1 / stable(1 + impair * d);
    c = stable(1 + impair / c);
    const rapport = d * c;
    h *= rapport;
    if (Math.abs(rapport - 1) < EPS) return h;
  }
  throw new Error('Le calcul de la probabilité n’a pas convergé pour ce réglage.');
}

function betaReg(x, a, b) {
  if (x === 0 || x === 1) return x;
  const facteur = Math.exp(a * Math.log(x) + b * Math.log1p(-x) - logBeta(a, b));
  return x < (a + 1) / (a + b + 2)
    ? bornerProbabilite((facteur * betaFraction(a, b, x)) / a)
    : bornerProbabilite(1 - (facteur * betaFraction(b, a, 1 - x)) / b);
}

function gammaQueue(a, x) {
  if (x === 0) return 1;
  const facteur = Math.exp(a * Math.log(x) - x - logGamma(a));
  if (x < a + 1) {
    // Série convergente de la queue inférieure, qui évite la fraction près de zéro.
    let terme = 1 / a;
    let somme = terme;
    for (let i = 1; i <= MAX_ITER; i++) {
      terme *= x / (a + i);
      somme += terme;
      if (terme < somme * EPS) return bornerProbabilite(1 - facteur * somme);
    }
  } else {
    // Fraction de DLMF 8.9.2, qui calcule directement la petite queue supérieure.
    let b = x + 1 - a;
    let c = 1 / MIN;
    let d = 1 / b;
    let h = d;
    for (let i = 1; i <= MAX_ITER; i++) {
      const coef = i * (a - i);
      b += 2;
      d = 1 / stable(coef * d + b);
      c = stable(b + coef / c);
      const rapport = c * d;
      h *= rapport;
      if (Math.abs(rapport - 1) < EPS) return bornerProbabilite(facteur * h);
    }
  }
  throw new Error('Le calcul de la probabilité n’a pas convergé pour ce réglage.');
}

export const studentBilaterale = (nu, t) => betaReg(nu / (nu + t * t), nu / 2, 0.5);
export const studentDensite = (nu, x) =>
  Math.exp(-logBeta(nu / 2, 0.5) - Math.log(nu) / 2 - ((nu + 1) / 2) * Math.log1p((x * x) / nu));
export const chi2Queue = (nu, x) => gammaQueue(nu / 2, x / 2);
export const chi2Densite = (nu, x) =>
  x === 0
    ? nu < 2
      ? Infinity
      : nu === 2
        ? 0.5
        : 0
    : Math.exp((nu / 2 - 1) * Math.log(x / 2) - x / 2 - logGamma(nu / 2) - Math.LN2);
export const fisherQueue = (a, b, x) => betaReg(b / (b + a * x), b / 2, a / 2);
export const fisherDensite = (a, b, x) =>
  x === 0
    ? a < 2
      ? Infinity
      : a === 2
        ? 1
        : 0
    : Math.exp(
        (a / 2) * Math.log(a / b) +
          (a / 2 - 1) * Math.log(x) -
          ((a + b) / 2) * Math.log1p((a * x) / b) -
          logBeta(a / 2, b / 2),
      );
