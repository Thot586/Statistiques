export function entier(x, nom) {
  if (!Number.isInteger(x)) throw new Error(`${nom} doit être un nombre entier.`);
}

export function intervalle(a, b) {
  if (a > b) throw new Error('La borne inférieure doit être au plus égale à la borne supérieure.');
}

export function sequences(debut, fin) {
  return Array.from({ length: fin - debut + 1 }, (_, indice) => debut + indice);
}

export function somme(valeurs) {
  return valeurs.reduce((total, valeur) => total + valeur, 0);
}

export function bornerProbabilite(p) {
  return Math.max(0, Math.min(1, p));
}

export function probabilitesCroisees(a, b, commun) {
  const intersectionMinimale = Math.max(0, a + b - 100);
  const intersectionMaximale = Math.min(a, b);
  if (commun < intersectionMinimale || commun > intersectionMaximale) {
    throw new Error(
      `L’intersection doit être comprise entre ${intersectionMinimale} % et ${intersectionMaximale} %.`,
    );
  }
  return [commun, a - commun, b - commun, 100 - a - b + commun].map((n) => n / 100);
}

function logChoix(n, k) {
  const petit = Math.min(k, n - k);
  let resultat = 0;
  for (let i = 1; i <= petit; i++) resultat += Math.log((n - i + 1) / i);
  return resultat;
}

export function binomiale(n, p, k) {
  if (k < 0 || k > n) return 0;
  if (p === 0) return Number(k === 0);
  if (p === 1) return Number(k === n);
  return Math.exp(logChoix(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p));
}

export function hypergeometrique(N, K, n, k) {
  if (k < Math.max(0, n - N + K) || k > Math.min(n, K)) return 0;
  return Math.exp(logChoix(K, k) + logChoix(N - K, n - k) - logChoix(N, n));
}

export function poisson(lambda, k) {
  if (lambda === 0) return Number(k === 0);
  let logMasse = -lambda;
  for (let i = 1; i <= k; i++) logMasse += Math.log(lambda / i);
  return Math.exp(logMasse);
}

export function densiteNormale(z) {
  return Math.exp(-(z ** 2) / 2) / Math.sqrt(2 * Math.PI);
}

export function aireNormale(a, b) {
  const min = Math.max(-18, a);
  const max = Math.min(18, b);
  if (min >= max) return 0;
  // Simpson sur l'échelle standardisée. La masse hors de [−18, 18] est inférieure à 2 × 10⁻⁷².
  const n = Math.ceil((max - min) / 0.015) * 2;
  const h = (max - min) / n;
  let poids = densiteNormale(min) + densiteNormale(max);
  for (let i = 1; i < n; i++) poids += (i % 2 === 0 ? 2 : 4) * densiteNormale(min + i * h);
  return bornerProbabilite((poids * h) / 3);
}

export function densiteBeta(alpha, beta, x) {
  return (alpha + beta - 1) * binomiale(alpha + beta - 2, x, alpha - 1);
}

export function cumulBeta(alpha, beta, x) {
  return bornerProbabilite(
    somme(sequences(alpha, alpha + beta - 1).map((k) => binomiale(alpha + beta - 1, x, k))),
  );
}
