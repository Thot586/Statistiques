import { sansZeroNegatif } from '../nombres.mjs';

const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });
const pourcentage = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 2 });

export const fmt = (valeur) =>
  Number.isFinite(valeur) ? sansZeroNegatif(nombre.format(valeur)) : 'indéfinie';
export const pct = (valeur) =>
  Number.isFinite(valeur) ? sansZeroNegatif(pourcentage.format(valeur)) : 'indéfinie';
export const petrole = 'var(--lx-petrole)';
export const laiton = 'var(--lx-laiton-fonce)';
export const pale = 'var(--lx-creux)';
export const range = (id, label, valeur, min, max, pas = 1) => ({
  id,
  label,
  valeur,
  min,
  max,
  pas,
  type: 'range',
});
export const select = (id, label, valeur, options) => ({ id, label, valeur, options, type: 'select' });
export const svg = (titre, corps, w = 420, h = 235) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${titre}">${corps}</svg>`;
export const txt = (x, y, valeur, ancre = 'start', taille = 13) =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" fill="currentColor" font-size="${taille}">${valeur}</text>`;
export const line = (x1, y1, x2, y2, couleur = 'currentColor', epaisseur = 1, tirets = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${couleur}" stroke-width="${epaisseur}" stroke-dasharray="${tirets}"/>`;
export const point = (x, y, couleur = petrole, rayon = 5) =>
  `<circle cx="${x}" cy="${y}" r="${rayon}" fill="${couleur}"/>`;
export const rect = (x, y, w, h, fill, stroke = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/>`;
export function graphique({
  titre,
  xNom,
  yNom,
  xDomaine,
  yDomaine,
  xGraduations,
  yGraduations,
  series,
  annotations,
}) {
  const x = (valeur) => 52 + (314 * (valeur - xDomaine[0])) / (xDomaine[1] - xDomaine[0]);
  const y = (valeur) => 178 - (145 * (valeur - yDomaine[0])) / (yDomaine[1] - yDomaine[0]);
  const grilleY = yGraduations
    .map((v) => line(52, y(v), 366, y(v), pale) + txt(45, y(v) + 4, fmt(v), 'end'))
    .join('');
  const grilleX = xGraduations
    .map((v) => line(x(v), 178, x(v), 183) + txt(x(v), 198, fmt(v), 'middle'))
    .join('');
  const traces = series
    .map(({ points, couleur = petrole, tirets = '', marque = false }) => {
      const coordonnees = points.map(([a, b]) => `${x(a).toFixed(2)},${y(b).toFixed(2)}`).join(' ');
      const trait = `<polyline fill="none" stroke="${couleur}" stroke-width="2.5" stroke-dasharray="${tirets}" points="${coordonnees}"/>`;
      return trait + (marque ? points.map(([a, b]) => point(x(a), y(b), couleur)).join('') : '');
    })
    .join('');
  const axes = line(52, 33, 52, 178) + line(52, 178, 366, 178);
  return svg(
    titre,
    grilleY +
      grilleX +
      axes +
      traces +
      txt(52, 19, yNom) +
      txt(366, 221, xNom, 'end') +
      (annotations ? annotations(x, y) : ''),
  );
}
