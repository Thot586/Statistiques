import { sansZeroNegatif } from '../nombres.mjs';

export const petrole = 'var(--lx-petrole)';
export const laiton = 'var(--lx-laiton-fonce)';
export const encre = 'currentColor';
const chiffres = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 5 });
const graduations = new Intl.NumberFormat('fr-FR', { maximumSignificantDigits: 3 });
export const nombre = (x) =>
  Number.isFinite(x) ? sansZeroNegatif(chiffres.format(x)).replace('-', '−') : '∞';
export const vecteur = (v) => `(${v.map(nombre).join(', ')})`;
const pix = (v) => Number(v.toFixed(3));
const W = 450,
  H = 265;

export const svg = (dessin, label) =>
  `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${dessin}</svg>`;
export const texte = (x, y, contenu, attributs = '') =>
  `<text x="${pix(x)}" y="${pix(y)}" fill="${encre}" font-size="16" ${attributs}>${contenu}</text>`;
export const ligne = (x1, y1, x2, y2, couleur = encre, attributs = '') =>
  `<line x1="${pix(x1)}" y1="${pix(y1)}" x2="${pix(x2)}" y2="${pix(y2)}" stroke="${couleur}" ${attributs}/>`;

function axes(xMin, xMax, yMin, yMax, equal) {
  const cadreX = 79,
    cadreY = 27,
    largeur = 339,
    hauteur = 178;
  const uniteX = largeur / (xMax - xMin),
    uniteY = hauteur / (yMax - yMin);
  const scaleX = equal ? Math.min(uniteX, uniteY) : uniteX;
  const scaleY = equal ? Math.min(uniteX, uniteY) : uniteY;
  const g = cadreX + (largeur - scaleX * (xMax - xMin)) / 2;
  const h = cadreY + (hauteur - scaleY * (yMax - yMin)) / 2;
  const x = (n) => g + (n - xMin) * scaleX;
  const y = (n) => h + (yMax - n) * scaleY;
  const milieu = 'text-anchor="middle"';
  const repere = (i) => [0, 0.25, 0.5, 0.75, 1][i];
  const format = (n) => sansZeroNegatif(graduations.format(n)).replace('-', '−');
  const traitGris = 'opacity="0.24"';
  let dessin = '';
  for (let i = 0; i <= 4; i++) {
    const u = xMin + repere(i) * (xMax - xMin);
    const v = yMin + repere(i) * (yMax - yMin);
    dessin +=
      ligne(x(u), y(yMin), x(u), y(yMax), encre, traitGris) + texte(x(u), y(yMin) + 22, format(u), milieu);
    dessin +=
      ligne(x(xMin), y(v), x(xMax), y(v), encre, traitGris) +
      texte(x(xMin) - 7, y(v) + 5, format(v), 'text-anchor="end"');
  }
  if (xMin < 0 && xMax > 0) dessin += ligne(x(0), y(yMin), x(0), y(yMax), encre, 'opacity="0.65"');
  if (yMin < 0 && yMax > 0) dessin += ligne(x(xMin), y(0), x(xMax), y(0), encre, 'opacity="0.65"');
  return { x, y, dessin };
}

export function plan({ xMin, xMax, yMin, yMax, label, titreX = 'x', titreY = 'y', egal = false, tracage }) {
  const { x, y, dessin } = axes(xMin, xMax, yMin, yMax, egal);
  const position = (v) => `${pix(x(v[0]))} ${pix(y(v[1]))}`;
  const segment = (a, b, couleur, attributs) => ligne(x(a[0]), y(a[1]), x(b[0]), y(b[1]), couleur, attributs);
  const courbe = (points, couleur = petrole, attributs = 'stroke-width="2.5"', ferme = false) =>
    `<path d="M${points.map(position).join(' L')}${ferme ? ' Z' : ''}" fill="none" stroke="${couleur}" ${attributs}/>`;
  const etiquette = (v, nom, dx = 0, dy = -9, attributs = 'text-anchor="middle"') =>
    texte(x(v[0]) + dx, y(v[1]) + dy, nom, attributs);
  const point = (v, couleur = petrole, vide = false) =>
    `<circle cx="${pix(x(v[0]))}" cy="${pix(y(v[1]))}" r="4.2" fill="${vide ? 'var(--lx-papier)' : couleur}" stroke="${couleur}" stroke-width="2"/>`;
  function fleche(a, b, couleur = petrole, attributs = '') {
    const x0 = x(a[0]),
      y0 = y(a[1]),
      x1 = x(b[0]),
      y1 = y(b[1]);
    const l = Math.hypot(x1 - x0, y1 - y0);
    if (l === 0) return point(a, couleur, true);
    const dx = (x1 - x0) / l,
      dy = (y1 - y0) / l;
    const tete = Math.min(9, l * 0.65);
    const bx = x1 - tete * dx,
      by = y1 - tete * dy;
    const perpendiculaire = 0.52 * tete;
    return (
      segment(a, b, couleur, `stroke-width="2.5" ${attributs}`) +
      `<path d="M${pix(x1)} ${pix(y1)} L${pix(bx - perpendiculaire * dy)} ${pix(by + perpendiculaire * dx)} L${pix(bx + perpendiculaire * dy)} ${pix(by - perpendiculaire * dx)} Z" fill="${couleur}"/>`
    );
  }
  return svg(
    dessin +
      texte(x(xMin), 17, titreY) +
      texte((x(xMin) + x(xMax)) / 2, 252, titreX, 'text-anchor="middle"') +
      tracage({ courbe, segment, point, etiquette, fleche }),
    label,
  );
}

export const echantillon = (f, min, max, n = 140) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = min + ((max - min) * i) / n;
    return [x, f(x)];
  });

export function planCarre(points, label, tracage) {
  const rayon = Math.max(2, Math.ceil(Math.max(...points.flatMap((p) => p.map(Math.abs))) + 0.5));
  return plan({ xMin: -rayon, xMax: rayon, yMin: -rayon, yMax: rayon, label, tracage, egal: true });
}

export function chainage(x, z, y, w) {
  const centres = [74, 225, 376];
  const cases = [x, z, y]
    .map((valeur, i) => {
      const px = centres[i];
      const symbole = ['x', 'z', 'y'][i];
      return (
        `<rect x="${px - 56}" y="106" width="112" height="52" rx="8" fill="none" stroke="${petrole}" stroke-width="2"/>` +
        texte(px, 138, `${symbole} = ${nombre(valeur)}`, 'text-anchor="middle"')
      );
    })
    .join('');
  const fleches = [151, 302]
    .map(
      (position) =>
        ligne(position - 19, 132, position + 15, 132, petrole, 'stroke-width="2"') +
        `<path d="M${position + 14} 127l6 5-6 5z" fill="${petrole}"/>`,
    )
    .join('');
  return svg(
    cases +
      fleches +
      texte(151, 87, 'wx + b', 'text-anchor="middle"') +
      texte(302, 87, 'Carré', 'text-anchor="middle"') +
      texte(151, 196, `dz/dx = ${nombre(w)}`, 'text-anchor="middle"') +
      texte(302, 196, `dy/dz = ${nombre(2 * z)}`, 'text-anchor="middle"'),
    'Valeurs en entrée, à l’étape intermédiaire et en sortie, avec la dérivée de chaque étape',
  );
}

export function proportions(p, q) {
  const base = 214,
    hauteur = 153;
  let d = [0, 0.5, 1]
    .map((v) => {
      const y = base - hauteur * v;
      return ligne(59, y, 427, y, encre, 'opacity="0.25"') + texte(50, y + 5, nombre(v), 'text-anchor="end"');
    })
    .join('');
  d +=
    texte(59, 24, 'Probabilité') +
    texte(143, 247, 'Issue 0', 'text-anchor="middle"') +
    texte(334, 247, 'Issue 1', 'text-anchor="middle"');
  for (const [px, valeur, symbole] of [
    [85, 1 - p, 'P'],
    [144, 1 - q, 'Q'],
    [275, p, 'P'],
    [334, q, 'Q'],
  ]) {
    const y = base - valeur * hauteur;
    const couleur = symbole === 'P' ? petrole : laiton;
    d +=
      `<rect x="${px}" y="${pix(y)}" width="56" height="${pix(base - y)}" fill="${couleur}" fill-opacity="${symbole === 'P' ? 0.75 : 0.26}" stroke="${couleur}"/>` +
      texte(px + 28, y - 5, symbole, 'text-anchor="middle"');
  }
  return svg(d, 'Masses de probabilité de P et Q comparées par issue, avec P suivi de Q');
}
