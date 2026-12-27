import test from 'node:test';
import assert from 'node:assert/strict';
import { effets, welch, wilson, entree, fiches, repereCohen } from '../domaines/statistiques/analyse.mjs';

const proche = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, a + ' et ' + b);
const exemple = { m1: 100, n1: 30, s1: 15, m2: 107.5, n2: 30, s2: 15 };
test('Tailles signées et surface des deux densités indépendantes', () => {
  const { d, g, aire } = effets(exemple);
  proche(d, -0.5);
  proche(g, -0.5 * (1 - 3 / 231));
  proche(aire, 0.80258735);
  proche(effets({ ...exemple, m2: 100 }).aire, 1);
  proche(effets({ ...exemple, m2: 100, s2: 30 }).aire, 0.67732543);
  assert.throws(() => effets({ ...exemple, s2: 0 }));
});
test('Welch bilatéral face aux valeurs de scipy.stats', () => {
  const a = welch(exemple);
  proche(a.p, 0.05768476426);
  proche(a.df, 58);
  proche(a.t, -1.936491673);
  proche(welch({ ...exemple, m2: 100 }).p, 1);
  const b = welch({ m1: 2, m2: 4, s1: 2, s2: 4, n1: 7, n2: 50 });
  proche(b.p, 0.05243923868586352);
  proche(b.haut, 0.02417859267911604);
});
test('Wilson reste défini aux deux extrêmes', () => {
  proche(wilson(0, 10)[1], 0.2775328);
  proche(wilson(10, 10)[0], 0.7224672);
  assert.throws(() => wilson(11, 10));
});
test('Listes françaises, pas de correction silencieuse', () => {
  assert.deepEqual(entree('1,2 ; 5 ; -0.5'), [1.2, 5, -0.5]);
  for (const s of ['1;;3', '1;NaN', '1.2a;3', '1', '1;2e400']) assert.throws(() => entree(s));
});
test('Chaque série d’Anscombe a une pente proche de 0,5', () => {
  const a = fiches.find((f) => f.id === 'correlation').atelier;
  for (const [serie] of a.champs[0].options) {
    const r = a.calcul({ serie });
    proche(Number(r.resultats[1][1].replace(',', '.')), 0.5, 0.002);
    assert.ok(r.figure.includes('<circle'));
  }
});
test('Le repère de Cohen suit les seuils 0,2, 0,5 et 0,8 sur la valeur affichée', () => {
  const attendu = (d, taille) =>
    assert.equal(
      repereCohen(d),
      taille ? 'Effet ' + taille + ' selon les repères de Cohen' : 'Effet sous le repère « petit » de Cohen',
      String(d),
    );
  for (const [d, taille] of [
    [0, ''],
    [0.199, ''],
    [0.2, 'petit'],
    [0.499, 'petit'],
    [0.5, 'moyen'],
    [0.799, 'moyen'],
    [0.8, 'grand'],
    [2.4, 'grand'],
  ]) {
    attendu(d, taille);
    attendu(-d, taille);
  }
  // Un calcul flottant juste sous le seuil, affiché 0,5, reste moyen.
  attendu(0.5 - 1e-12, 'moyen');
  attendu((0.3 - 0.2) * 2, 'petit');
  attendu(effets(exemple).d, 'moyen');
  const carte = fiches.find((f) => f.id === 'taille-effet').atelier.calcul(exemple);
  assert.equal(carte.repere, 'Effet moyen selon les repères de Cohen');
});
