import test from 'node:test';
import assert from 'node:assert/strict';
import {
  domaines,
  fiches,
  parId,
  sources,
  termes,
  lexique,
  chercher,
  notion,
  nombre,
} from '../assets/catalogue.mjs';
import { analyseGroupes } from '../domaines/statistiques/anova.mjs';

test('Les groupes recensent chaque fiche une seule fois, sans écrasement de source', () => {
  assert.equal(fiches.length, parId.size);
  assert.equal(
    Object.keys(sources).length,
    domaines.flatMap((d) => d.modules.flatMap((m) => Object.keys(m.sources))).length,
  );
  for (const d of domaines) {
    const groupe = d.groupes.flatMap(([, ids]) => ids.split(' ')).sort();
    assert.deepEqual(
      groupe,
      fiches
        .filter((f) => f.domaine === d.id)
        .map((f) => f.id)
        .sort(),
    );
  }
});
test('Toutes les fiches proposent un exemple illustré, une limite, un usage documenté et un calcul initial', () => {
  for (const f of fiches) {
    assert.ok(
      f.titre &&
        f.resume &&
        f.situation &&
        f.limite &&
        f.fait &&
        f.formule &&
        f.etapes.length >= 3 &&
        f.refs.length,
      f.id,
    );
    for (const id of f.liens ?? []) assert.ok(parId.has(id), id);
    for (const ref of f.refs) {
      assert.ok(sources[ref].texte, ref);
      assert.equal(new URL(sources[ref].url).protocol, 'https:');
    }
    const exemple = Object.fromEntries(f.atelier.champs.map((c) => [c.id, c.valeur]));
    assert.equal(Object.keys(exemple).length, f.atelier.champs.length, f.id);
    const r = f.atelier.calcul(exemple);
    assert.ok(r.lecture && r.resultats.length && r.figure, f.id);
    assert.doesNotMatch(JSON.stringify(r), /NaN|undefined|Infinity/, f.id);
  }
});
test('Les termes ont des exemples et la recherche distingue les deux usages de la vraisemblance', () => {
  for (const t of lexique) assert.ok(t.ids.size && t.definitions.length && t.domaines.size, t.nom);
  for (const [q, id] of Object.entries({
    VPP: 'performance-diagnostique',
    'valeur prédictive négative': 'performance-diagnostique',
    'RV−': 'performance-diagnostique',
    'rapport de vraisemblance': 'performance-diagnostique',
    'test du rapport de vraisemblances': 'vraisemblance-modeles',
    multicolonearité: 'multicolinearite',
    SHAPE: 'ml-shap',
    Svp: 'ml-svm',
    cronbrach: 'alpha-cronbach',
    OCC: 'qualite-classes-latentes',
    AvePP: 'qualite-classes-latentes',
    'loi de poisson': 'prob-poisson',
    VIF: 'multicolinearite',
    'd de Cohen': 'taille-effet',
    'bien variance': 'ml-biais-variance',
  }))
    assert.equal(chercher(q)[0]?.id, id, q);
  assert.deepEqual([...termes.get(notion('multicolonearité')).domaines].sort(), [
    'machine-learning',
    'mathematiques',
    'statistiques',
  ]);
  assert.deepEqual([...termes.get(notion('rapport de vraisemblance')).domaines].sort(), [
    'probabilites',
    'statistiques',
  ]);
  assert.deepEqual(chercher('<>'), []);
});
test('La saisie française accepte signe et décimale, contrôle bornes et entiers', () => {
  const c = { min: -4, max: 10, label: 'x' };
  assert.equal(nombre('  −1,25 ', c), -1.25);
  for (const v of ['', '3x', '1.2.3', '2e500', '−5', '11', '<span>']) assert.throws(() => nombre(v, c));
  assert.throws(() => nombre('1,5', { ...c, pas: 1 }));
});
test('ANOVA à trois groupes, somme des carrés, loi F et variance nulle', () => {
  const a = analyseGroupes([
    [3, 4, 5],
    [4, 5, 6],
    [7, 8, 9],
  ]);
  assert.ok(Math.abs(a.F - 13) < 1e-10);
  assert.ok(Math.abs(a.p - 27 / 4096) < 1e-10);
  assert.equal(a.intra, 6);
  assert.ok(Math.abs(a.inter - 26) < 1e-10);
  assert.throws(() =>
    analyseGroupes([
      [1, 1],
      [2, 2],
      [3, 3],
    ]),
  );
  // 0,1 n'est pas exact en binaire : des mesures égales ne doivent pas laisser de reste.
  for (const groupes of [
    [
      [0.1, 0.1, 0.1],
      [0.1, 0.1, 0.1],
      [0.1, 0.1, 0.1],
    ],
    [
      [0.1, 0.1, 0.1],
      [0.2, 0.2, 0.2],
      [0.3, 0.3, 0.3],
    ],
  ])
    assert.throws(() => analyseGroupes(groupes), /variance à l’intérieur/);
});
test('Un événement certain vaut 100 %, et un arrondi à zéro perd son signe', () => {
  const resultat = (id, v, nom) =>
    parId
      .get(id)
      .atelier.calcul(v)
      .resultats.find(([n]) => n.startsWith(nom))[1]
      .replace(/\s/gu, ' ');
  assert.equal(resultat('prob-binomiale', { n: 1, p: 30, k: 0 }, 'Au moins'), '100 %');
  assert.equal(resultat('prob-binomiale', { n: 7, p: 30, k: 7 }, 'Au plus'), '100 %');
  assert.equal(resultat('prob-hypergeometrique', { N: 4, K: 1, n: 2, k: 0 }, 'Au moins'), '100 %');
  assert.equal(resultat('prob-tlc', { n: 5, p: 50, k: 2 }, 'Écart approximation'), '0 points de pourcentage');
});
test('Inflation de variance, lien logistique et exposition de Poisson', () => {
  const valeurs = (id, v) =>
    parId
      .get(id)
      .atelier.calcul(v)
      .resultats.map((r) => r[1]);
  assert.deepEqual(valeurs('multicolinearite', { r2: 0.75 }), ['4', '× 2', '0,25']);
  assert.equal(valeurs('multicolinearite', { r2: 1 })[1], 'Non identifiable');
  assert.equal(valeurs('logistique', { a: -2, b: 0.5, x: 4 })[1], '50 %');
  assert.equal(valeurs('modele-poisson', { t: 4, taux: 2, rr: 1.5 })[1], '12 appels');
  assert.equal(valeurs('modele-poisson', { t: 8, taux: 2, rr: 1.5 })[1], '24 appels');
});


test('Chaque fiche propose une question à résoudre et une correction', () => {
  for (const f of fiches) {
    const [situation, question, correction] = f.parcours;
    assert.ok(situation.length > 40, f.id);
    assert.ok(question.endsWith('?'), f.id);
    assert.ok(correction.length > 60, f.id);
  }
});
