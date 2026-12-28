import { repertoire } from './repertoire.mjs';

// Seuls les modules déclarés dans ce fichier local peuvent être chargés.
export const domaines = await Promise.all(
  repertoire.map(async (d) => {
    const [{ parcours }, modules] = await Promise.all([
      import(`./${d.id}/parcours.mjs`),
      Promise.all(d.modules.map((nom) => import(`./${d.id}/${nom}.mjs`))),
    ]);
    return { ...d, parcours, modules };
  }),
);
