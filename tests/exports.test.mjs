import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { domaines, fiches } from '../assets/catalogue.mjs';

const exporter = (id, dir) =>
  execFileSync(process.execPath, ['outils/exporter.mjs', id, dir], { stdio: 'pipe' });
test('Chaque export démarre seul, sans lien vers une fiche absente ni risque d’écraser un dossier', async (t) => {
  const racine = mkdtempSync(join(tmpdir(), 'atlas-'));
  t.after(() => rmSync(racine, { recursive: true, force: true }));
  assert.throws(() => exporter('inconnu', join(racine, 'invalide')));
  for (const id of ['tout', ...domaines.map((d) => d.id)]) {
    const cible = join(racine, id);
    exporter(id, cible);
    assert.throws(() => exporter(id, cible));
    const charger = (nom) => import(pathToFileURL(join(cible, 'assets', nom + '.mjs')));
    const c = await charger('catalogue');
    const v = await charger('vues');
    const attendues = fiches.filter((f) => id === 'tout' || f.domaine === id);
    assert.deepEqual(
      c.fiches.map((f) => f.id),
      attendues.map((f) => f.id),
    );
    assert.equal(existsSync(join(cible, 'taille_effet.html')), c.parId.has('taille-effet'));
    const pages = [
      v.accueil(),
      v.orientation(),
      v.dictionnaire(),
      v.bibliographie(),
      ...c.domaines.map(v.rubrique),
      ...c.fiches.map(v.fiche),
    ];
    for (const html of pages) {
      for (const [, chemin] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (/^(https:|#)/.test(chemin)) continue;
        const u = new URL(chemin, 'http://localhost/');
        assert.ok(existsSync(join(cible, u.pathname)), chemin);
        for (const [parametre, index] of [
          ['fiche', c.parId],
          ['domaine', c.parDomaine],
          ['mot', c.termes],
        ]) {
          if (u.searchParams.has(parametre)) assert.ok(index.has(u.searchParams.get(parametre)), chemin);
        }
      }
    }
  }
});
