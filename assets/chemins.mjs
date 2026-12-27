// Une version autonome incorpore les médias et conserve le chemin de la fiche
// après #. Le site HTTP utilise des liens relatifs au dossier de publication.
const fichiers = globalThis.fichiersFenohasina;
export const ressource = (chemin) => fichiers?.[chemin] ?? chemin;
export const pictos = fichiers ? '' : 'vendor/socle/pictos.svg';
export function adresse(chemin) {
  if (!fichiers) return chemin;
  if (chemin === 'taille_effet.html') return '#?fiche=taille-effet';
  if (chemin === 'index.html') return '#accueil';
  return chemin.replace(/^index\.html\?/, '#?');
}
export const parametres = (url) => (fichiers ? url.hash.slice(1) : url.search);
