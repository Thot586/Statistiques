import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { fiches, sources } from '../domaines/mathematiques/index.mjs';

const fiche = (id) => fiches.find((entree) => entree.id === `math-${id}`);
const atelier = (id, valeurs) => fiche(id).atelier.calcul(valeurs);
const valeur = (resultat, indice = 0) => resultat.resultats[indice][1];

test('la géométrie préserve le produit scalaire, les directions propres et l’orthogonalité', () => {
  assert.equal(valeur(atelier('vecteurs', { ux: 2, uy: 1, vx: -1, vy: 2 })), '0');
  assert.equal(valeur(atelier('vecteurs', { ux: 0, uy: 0, vx: 1, vy: 2 }), 2), 'Indéfini');
  assert.equal(valeur(atelier('matrices', { a: 2, b: 1, c: 0, d: 1 })), '2');
  assert.equal(valeur(atelier('matrices', { a: 1, b: 1, c: 1, d: 1 })), '0');
  assert.equal(valeur(atelier('valeurs-propres', { a: 2, b: 1 }), 1), '1');
  assert.equal(valeur(atelier('projection', { ux: 2, uy: 0, vx: 3, vy: 4 }), 1), '4');
  assert.throws(() => atelier('projection', { ux: 0, uy: 0, vx: 3, vy: 4 }), /vecteur non nul/);
});

test('les transformations et dérivées donnent les valeurs analytiques', () => {
  assert.equal(valeur(atelier('log-exp', { a: 1000, b: 1000 })), '1 000,69315');
  assert.equal(valeur(atelier('derivee', { x: 2, h: 0.5 }), 3), '0,25');
  assert.equal(valeur(atelier('chaine', { x: 2, w: 3, b: -1 }), 2), '30');
  assert.equal(valeur(atelier('chaine', { x: 2, w: 3, b: -1 }), 3), '20');
  const g = atelier('gradient', { x: 2, y: 1, c: 4, eta: 0.25 });
  assert.equal(valeur(g, 3), '1,125');
  const c = atelier('convexite', { a: -1, b: 1, t: 0.5, c: 1 });
  assert.equal(valeur(c, 2), '−0,25');
});

test('les normes et la divergence conservent leurs cas limites', () => {
  const n = atelier('normes', { x: -3, y: 4 });
  assert.deepEqual(
    n.resultats.map(([, v]) => v),
    ['7', '5', '4'],
  );
  const d = atelier('entropie', { p: 0.5, q: 0.5 });
  assert.equal(valeur(d), '0,69315');
  assert.equal(valeur(d, 1), '0');
  assert.equal(valeur(atelier('entropie', { p: 0.5, q: 0 }), 1), '∞');
  assert.equal(valeur(atelier('entropie', { p: 0, q: 0 }), 1), '0');
});

test('chaque fiche a des preuves et un atelier dont la figure est accessible', () => {
  for (const entree of fiches) {
    assert.ok(entree.refs.length);
    assert.ok(entree.refs.every((cle) => sources[cle]?.url.startsWith('https://')));
    const valeurs = Object.fromEntries(entree.atelier.champs.map(({ id, valeur }) => [id, valeur]));
    const r = entree.atelier.calcul(valeurs);
    assert.ok(r.resultats.length > 1, entree.id);
    assert.match(r.figure, /^<svg[^>]*role="img"[^>]*aria-label="/);
    assert.doesNotMatch(r.figure, /NaN|Infinity|<script|\bon\w+\s*=/);
  }
});
