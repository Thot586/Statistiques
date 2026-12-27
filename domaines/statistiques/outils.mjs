const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });
const scientifique = new Intl.NumberFormat('fr-FR', { notation: 'scientific', maximumSignificantDigits: 3 });
const fraction = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 2 });
const pValeur = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 });

export const somme = (valeurs) => valeurs.reduce((total, valeur) => total + valeur, 0);
export const ratio = (numerateur, denominateur) => numerateur / denominateur;
export const pFr = (valeur) => (valeur < 0.0001 ? '< 0,0001' : pValeur.format(valeur));

export function nombreFr(valeur) {
  if (Number.isNaN(valeur)) return 'Non défini';
  if (valeur !== 0 && Math.abs(valeur) < 0.0005) return scientifique.format(valeur);
  return nombre.format(valeur || 0);
}

export function partFr(valeur) {
  if (Number.isNaN(valeur)) return 'Non défini';
  if (valeur > 0 && valeur < 0.00005) return '< 0,01 %';
  if (valeur >= 0.99995 && valeur < 1) return '> 99,99 %';
  return fraction.format(valeur || 0);
}

export function champEffectif(id, label, valeur) {
  return { id, label, valeur, min: 0, max: 10000, pas: 1, type: 'number' };
}

export function verifierEffectifs(valeurs) {
  if (valeurs.some((valeur) => !Number.isInteger(valeur) || valeur < 0 || valeur > 10000)) {
    throw new Error('Saisissez des effectifs entiers entre 0 et 10 000.');
  }
}

export function listeNumerique(texte, label) {
  const elements = texte.trim().split(/\s+/u);
  const valeurs = elements.map((element) => {
    const normalise = element.replaceAll('−', '-');
    if (!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?$/u.test(normalise)) {
      throw new Error(
        `${label} : séparez les nombres par des espaces. Utilisez la virgule ou le point pour les décimales.`,
      );
    }
    const valeur = Number(normalise.replace(',', '.'));
    if (!Number.isFinite(valeur)) {
      throw new Error(`${label} : toutes les valeurs doivent être des nombres finis.`);
    }
    return valeur;
  });
  return valeurs;
}

export function matriceNumerique(texte, { minLignes, maxLignes, minColonnes, maxColonnes }) {
  const lignes = texte.trim().split(/;|\r?\n/u);
  if (lignes.length < minLignes || lignes.length > maxLignes) {
    const taille = minLignes === maxLignes ? minLignes : `${minLignes} à ${maxLignes}`;
    throw new Error(`Saisissez ${taille} lignes séparées par un point-virgule.`);
  }
  const matrice = lignes.map((ligne, i) => listeNumerique(ligne, `Ligne ${i + 1}`));
  const n = matrice[0].length;
  if (n < minColonnes || n > maxColonnes || matrice.some((ligne) => ligne.length !== n)) {
    if (minColonnes === maxColonnes)
      throw new Error(`Saisissez exactement ${minColonnes} valeurs par ligne.`);
    throw new Error(
      `Saisissez de ${minColonnes} à ${maxColonnes} valeurs par ligne, et autant dans chaque ligne.`,
    );
  }
  return matrice;
}

function texteHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function tableauFigure(legende, colonnes, lignes) {
  const entete = colonnes.map((colonne) => `<th scope="col">${colonne}</th>`).join('');
  const corps = lignes
    .map(([enteteLigne, ...cellules]) => {
      return `<tr><th scope="row">${enteteLigne}</th>${cellules.map((cellule) => `<td>${texteHtml(cellule)}</td>`).join('')}</tr>`;
    })
    .join('');
  return `<table><caption>${texteHtml(legende)}</caption><thead><tr>${entete}</tr></thead><tbody>${corps}</tbody></table>`;
}

export function figureBarres(legende, lignes, maximum, format = nombreFr) {
  const hauteur = 42 + 48 * lignes.length;
  const lignesSvg = lignes
    .map(([label, valeur], i) => {
      const y = 42 + 48 * i;
      const longueur = (300 * valeur) / maximum;
      return `<text x="10" y="${y}">${label}</text><text x="310" y="${y}" text-anchor="end">${texteHtml(format(valeur))}</text>
      <rect x="10" y="${y + 7}" width="300" height="9" class="stat-fond"/>
      <rect x="10" y="${y + 7}" width="${longueur}" height="9" class="${i % 2 ? 'stat-secondaire' : 'stat-principale'}"/>`;
    })
    .join('');
  const annonce = lignes.map(([label, valeur]) => `${label}, ${format(valeur)}`).join('. ');
  return `<svg class="stat-figure" viewBox="0 0 320 ${hauteur}" role="img" aria-label="${texteHtml(`${legende}. ${annonce}`)}">
    <text class="stat-titre" x="10" y="18">${legende}</text>${lignesSvg}</svg>`;
}
