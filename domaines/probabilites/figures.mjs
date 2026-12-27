import { sansZeroNegatif } from '../nombres.mjs';

const encre = 'currentColor';
const petrole = 'var(--lx-petrole)';
const laiton = 'var(--lx-laiton-fonce)';
const decimales = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 5 });
const graduations = new Intl.NumberFormat('fr-FR', { maximumSignificantDigits: 3 });
export const nombre = (x) => sansZeroNegatif(decimales.format(x)).replace('-', '−');
export function pourcent(p) {
  if (p > 0 && p < 0.00000005) return '< 0,00001 %';
  if (p < 1 && p > 0.99999995) return '> 99,99999 %';
  return `${nombre(p * 100)} %`;
}
const scientifique = new Intl.NumberFormat('fr-FR', { notation: 'scientific', maximumSignificantDigits: 3 });
const gradu = (x) =>
  (Math.abs(x) >= 1e4 || (x !== 0 && Math.abs(x) < 1e-3)
    ? scientifique.format(x)
    : graduations.format(x)
  ).replace('-', '−');
const pix = (x) => Number(x.toFixed(3));
const svg = (contenu, label, hauteur = 242) =>
  `<svg viewBox="0 0 448 ${hauteur}" role="img" aria-label="${label}">${contenu}</svg>`;
const trait = (x1, y1, x2, y2, couleur = encre, attributs = '') =>
  `<line x1="${pix(x1)}" y1="${pix(y1)}" x2="${pix(x2)}" y2="${pix(y2)}" stroke="${couleur}" ${attributs}/>`;
const texte = (x, y, contenu, attributs = '') =>
  `<text x="${pix(x)}" y="${pix(y)}" fill="${encre}" font-size="16" ${attributs}>${contenu}</text>`;

function axes(xMin, xMax, yMax, xTicks, titreX, titreY) {
  const gauche = 77,
    droite = 414,
    haut = 35,
    bas = 182;
  const x = (n) => gauche + ((n - xMin) / (xMax - xMin)) * (droite - gauche);
  const y = (n) => bas - (n / yMax) * (bas - haut);
  const m = 'text-anchor="middle"';
  const lignesY = [yMax / 2, yMax]
    .map(
      (n) =>
        trait(gauche, y(n), droite, y(n), encre, 'opacity="0.22"') +
        texte(gauche - 8, y(n) + 5, gradu(n), 'text-anchor="end"'),
    )
    .join('');
  const lignesX = xTicks
    .map((n) => trait(x(n), bas, x(n), bas + 5) + texte(x(n), bas + 22, gradu(n), m))
    .join('');
  return {
    x,
    y,
    gauche,
    droite,
    bas,
    dessin:
      lignesY +
      lignesX +
      trait(gauche, bas, droite, bas) +
      trait(gauche, bas, gauche, haut) +
      texte(gauche, 22, titreY) +
      texte((gauche + droite) / 2, 230, titreX, m),
  };
}

export function barres(labels, masses, { selectionne = () => false, compare, repere, titreX, label }) {
  const debut = labels[0];
  const fin = labels.at(-1);
  const pas = Math.max(1, Math.ceil((fin - debut) / 5));
  const graduationsX = labels.filter((_, i) => i % pas === 0);
  const maximum = Math.max(...masses, ...(compare ?? []), 0.00001);
  const { x, y, bas, dessin } = axes(debut - 0.55, fin + 0.55, maximum, graduationsX, titreX, 'Probabilité');
  const largeur = Math.min(42, (x(debut + 1) - x(debut)) * 0.73);
  const rectangles = labels
    .map((k, i) => {
      const selection = selectionne(k);
      const attributs = selection ? `fill="${laiton}"` : `fill="${petrole}"`;
      return `<rect x="${pix(x(k) - largeur / 2)}" y="${pix(y(masses[i]))}" width="${pix(largeur)}" height="${pix(bas - y(masses[i]))}" ${attributs}/>`;
    })
    .join('');
  const points =
    compare
      ?.map(
        (p, i) =>
          `<circle cx="${pix(x(labels[i]))}" cy="${pix(y(p))}" r="2.75" fill="var(--lx-papier)" stroke="${laiton}" stroke-width="2"/>`,
      )
      .join('') ?? '';
  const marque =
    repere >= debut && repere <= fin
      ? `<path d="M${pix(x(repere) - 5)} ${bas + 6}h10l-5 -7z" fill="${encre}"/>`
      : '';
  return svg(dessin + rectangles + points + marque, label);
}

export function densite({
  f,
  a,
  b,
  xMin,
  xMax,
  titreX,
  label,
  ruptures,
  reference,
  zones = [[a, b]],
  points = [],
}) {
  const abscisses = Array.from({ length: 161 }, (_, i) => xMin + ((xMax - xMin) * i) / 160);
  abscisses.push(...points.filter((x) => x >= xMin && x <= xMax));
  abscisses.sort((u, v) => u - v);
  const aires = zones
    .map(([gauche, droite]) => [Math.max(gauche, xMin), Math.min(droite, xMax)])
    .filter(([min, max]) => min < max)
    .map(([min, max]) => [min, ...abscisses.filter((x) => x > min && x < max), max]);
  const maximum = Math.max(
    ...abscisses.map(f),
    ...aires.flat().map(f),
    ...(ruptures?.map((p) => p[1]) ?? []),
    ...(reference ? abscisses.map(reference) : []),
    0.00000001,
  );
  const { x, y, bas, dessin } = axes(
    xMin,
    xMax,
    maximum,
    [xMin, xMin + (xMax - xMin) / 2, xMax],
    titreX,
    'Densité',
  );
  const chemin = (pts) => pts.map(([u, v]) => `${pix(x(u))} ${pix(y(v))}`).join(' L');
  const surface = aires
    .map(
      (zone) =>
        `<path d="M${pix(x(zone[0]))} ${bas} L${chemin(zone.map((u) => [u, f(u)]))} L${pix(x(zone.at(-1)))} ${bas} Z" fill="${petrole}" fill-opacity="0.25"/>`,
    )
    .join('');
  const courbe = `<path d="M${chemin(ruptures ?? abscisses.map((u) => [u, f(u)]))}" fill="none" stroke="${petrole}" stroke-width="2.6"/>`;
  const repere = [...new Set(zones.flat())]
    .filter((u) => u > xMin && u < xMax)
    .map((u) => trait(x(u), y(f(u)), x(u), bas, encre, 'stroke-dasharray="4 3"'))
    .join('');
  const autre = reference
    ? `<path d="M${chemin(abscisses.map((u) => [u, reference(u)]))}" fill="none" stroke="${laiton}" stroke-width="2.2" stroke-dasharray="6 4"/>`
    : '';
  return svg(dessin + surface + courbe + autre + repere, label);
}

// Dans le dessin, une décimale suffit : la valeur exacte est dans les résultats, juste à côté.
const uneDecimale = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
function pourcentCourt(p) {
  if (p > 0 && p < 0.0005) return '&lt; 0,1 %';
  if (p < 1 && p > 0.9995) return '&gt; 99,9 %';
  return `${uneDecimale.format(p * 100)} %`;
}

export function parts(lignes, label) {
  const debut = 190,
    longueur = 160;
  const barres = lignes
    .map(([legende, p], i) => {
      const y = 31 + 39 * i;
      return (
        texte(8, y + 6, legende) +
        `<rect x="${debut}" y="${y - 7}" width="${longueur}" height="14" fill="${encre}" fill-opacity="0.1"/>` +
        `<rect x="${debut}" y="${y - 7}" width="${pix(p * longueur)}" height="14" fill="${petrole}"/>` +
        texte(440, y + 6, pourcentCourt(p), 'text-anchor="end"')
      );
    })
    .join('');
  return svg(barres, label, 22 + 39 * lignes.length);
}
