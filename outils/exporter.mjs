// Produit un site statique. Aucun téléchargement, aucune modification du site source.
import { mkdirSync, cpSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repertoire } from '../domaines/repertoire.mjs';

const [id, dossier] = process.argv.slice(2);
const choix = repertoire.filter((d) => id === 'tout' || id === d.id);
if (!choix.length || !dossier) {
  console.error(
    'Usage : node outils/exporter.mjs <tout|' + repertoire.map((d) => d.id).join('|') + '> <nouveau-dossier>',
  );
  process.exit(1);
}
const origin = fileURLToPath(new URL('../', import.meta.url));
const cible = resolve(dossier);
const inclus = (nom) => choix.some((d) => d.id === nom);
const copier = (chemin) =>
  cpSync(join(origin, chemin), join(cible, chemin), { recursive: true, errorOnExist: true, force: false });
mkdirSync(cible);
for (const nom of [
  'index.html',
  '.nojekyll',
  'LICENSE',
  'REGISTRE.md',
  'assets',
  // Seules les petites images sont affichées. La notice des pièces les accompagne.
  'illustrations/petites',
  'illustrations/pieces.json',
  'vendor',
  'domaines/index.mjs',
  'domaines/nombres.mjs',
  'domaines/notions.mjs',
])
  copier(nom);
if (inclus('statistiques')) {
  copier('taille_effet.html');
  // Les tests F et du rapport de vraisemblances partagent les lois de référence.
  if (!inclus('probabilites')) {
    copier('domaines/probabilites/inference.mjs');
    copier('domaines/probabilites/calculs.mjs');
  }
}
for (const [d, nom] of [
  ['statistiques', 'prevalence'],
  ['machine-learning', 'biais-variance'],
]) {
  if (inclus(d)) for (const extension of ['mp4', 'vtt']) copier('films/' + nom + '.' + extension);
}
for (const d of choix) copier('domaines/' + d.id);
writeFileSync(
  join(cible, 'domaines/repertoire.mjs'),
  'export const repertoire = ' + JSON.stringify(choix, null, 2) + ';\n',
);
console.log(choix.map((d) => d.nom).join(' · '));
