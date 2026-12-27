import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { fiches, sources } from '../domaines/probabilites/index.mjs';

const fiche = (id) => fiches.find((entree) => entree.id === `prob-${id}`);
const atelier = (id, valeurs) => fiche(id).atelier.calcul(valeurs);
const valeur = (resultat, indice = 0) => resultat.resultats[indice][1];

test('événements et Bayes vérifient les dénominateurs et l’intersection', () => {
  assert.equal(valeur(atelier('evenements', { a: 40, b: 35, commun: 15 }), 1), '60 %');
  assert.throws(() => atelier('evenements', { a: 80, b: 60, commun: 20 }), /intersection/);
  assert.equal(valeur(atelier('conditionnelle', { a: 30, b: 40, commun: 12 })), '30 %');
  assert.equal(valeur(atelier('conditionnelle', { a: 30, b: 0, commun: 0 })), 'Indéfinie');
  assert.equal(valeur(atelier('bayes', { prior: 1, signal: 90, alerte: 5 })), '15,38462 %');
  assert.throws(() => atelier('bayes', { prior: 1, signal: 0, alerte: 0 }), /aucune alerte/);
});

test('l’espérance peut sortir du support et la variance pondère les écarts au carré', () => {
  const r = atelier('esperance', { bas: -2, haut: 4, p: 25 });
  assert.equal(valeur(r), '−0,5');
  assert.equal(valeur(r, 1), '6,75');
});

test('les lois discrètes respectent support, queues et cas dégénérés', () => {
  assert.equal(valeur(atelier('bernoulli', { p: 40 })), '60 %');
  assert.equal(valeur(atelier('binomiale', { n: 5, p: 20, k: 2 })), '20,48 %');
  assert.equal(valeur(atelier('binomiale', { n: 5, p: 0, k: 1 }), 2), '0 %');
  assert.equal(valeur(atelier('binomiale', { n: 5, p: 100, k: 5 })), '100 %');
  assert.throws(() => atelier('binomiale', { n: 3, p: 50, k: 4 }), /nombre d’essais/);
  assert.equal(valeur(atelier('geometrique', { p: 20, k: 3 })), '12,8 %');
  assert.equal(valeur(atelier('geometrique', { p: 100, k: 1 })), '100 %');
  assert.equal(valeur(atelier('hypergeometrique', { N: 12, K: 4, n: 3, k: 2 })), '21,81818 %');
  assert.equal(valeur(atelier('hypergeometrique', { N: 12, K: 4, n: 3, k: 4 })), '0 %');
  assert.equal(valeur(atelier('poisson', { lambda: 2, k: 0 })), '13,53353 %');
  assert.equal(valeur(atelier('poisson', { lambda: 0, k: 3 }), 1), '100 %');
});

test('les probabilités continues correspondent aux aires et respectent les supports', () => {
  assert.equal(valeur(atelier('uniforme', { a: 0, b: 20, x: -5, y: 5 })), '25 %');
  assert.equal(valeur(atelier('uniforme', { a: 0, b: 20, x: 25, y: 35 })), '0 %');
  assert.equal(valeur(atelier('normale', { mu: 50, sigma: 4, a: 46, b: 54 })), '68,26895 %');
  assert.equal(valeur(atelier('normale', { mu: 50, sigma: 4, a: 50, b: 50 })), '0 %');
  assert.throws(() => atelier('normale', { mu: 50, sigma: 4, a: 58, b: 54 }), /borne/);
  assert.equal(valeur(atelier('exponentielle', { lambda: 0.5, t: 4 })), '13,53353 %');
  assert.equal(valeur(atelier('beta', { alpha: 1, beta: 1, t: 0.5, succes: 0, echecs: 0 })), '50 %');
  assert.equal(valeur(atelier('beta', { alpha: 2, beta: 2, t: 0.5, succes: 4, echecs: 0 })), '6,25 %');
  assert.equal(
    valeur(atelier('gamma', { forme: 1, taux: 0.5, t: 4 })),
    valeur(atelier('exponentielle', { lambda: 0.5, t: 4 })),
  );
});

test('le TCL donne une approximation distinguée du calcul exact', () => {
  const r = atelier('tlc', { n: 10, p: 50, k: 5 });
  assert.equal(valeur(r), '62,30469 %');
  assert.equal(valeur(r, 1), '62,40852 %');
});

test('chaque fiche a des sources, des résultats et une figure accessible', () => {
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

test('les lois d’inférence reproduisent les cas analytiques et les extrémités', () => {
  assert.equal(valeur(atelier('student', { nu: 1, t: 1 })), '50 %');
  assert.equal(valeur(atelier('student', { nu: 9, t: -2.26215716274 })), '5 %');
  assert.equal(valeur(atelier('student', { nu: 9, t: -2.26215716274 }), 1), '97,5 %');
  assert.equal(valeur(atelier('student', { nu: 8.3, t: 0 }), 1), '50 %');
  assert.equal(valeur(atelier('chi2', { nu: 2, x: 4 })), '13,53353 %');
  assert.equal(valeur(atelier('chi2', { nu: 2, x: 0 })), '100 %');
  assert.equal(valeur(atelier('chi2', { nu: 4, x: 9.48772903678 })), '5 %');
  assert.equal(valeur(atelier('fisher', { a: 2, b: 2, x: 3 })), '25 %');
  assert.equal(valeur(atelier('fisher', { a: 4, b: 12, x: 3.2591667269 })), '5 %');
  for (const [id, valeurs] of [
    ['chi2', { nu: 1, x: 0 }],
    ['fisher', { a: 1, b: 1, x: 0 }],
  ]) {
    const r = atelier(id, valeurs);
    assert.equal(valeur(r), '100 %');
    assert.doesNotMatch(r.figure, /NaN|Infinity/);
  }
});
