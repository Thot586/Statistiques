import test from 'node:test';
import assert from 'node:assert/strict';
import { typo } from '../assets/typographie.mjs';

test('Les signes doubles, % et les guillemets gardent leur voisin sur la même ligne', () => {
  assert.equal(typo('Pourquoi ? Oui ! Ainsi : voilà ; 80 %'), 'Pourquoi\u00a0? Oui\u00a0! Ainsi\u00a0: voilà\u00a0; 80\u00a0%');
  assert.equal(typo('Le mot « support » change'), 'Le mot «\u00a0support\u00a0» change');
  assert.equal(typo('https://exemple.test/a?b=1'), 'https://exemple.test/a?b=1');
  assert.equal(typo('avant\n: après'), 'avant\n: après');
});
test('Le trait d’union d’un nombre négatif devient le signe moins', () => {
  assert.equal(typo('-0,5'), '−0,5');
  assert.equal(typo('de -1 à (-2) et [-3, 4] avec x =-5'), 'de −1 à (−2) et [−3, 4] avec x =−5');
  assert.equal(typo('d = -0,5 %'), 'd = −0,5\u00a0%');
});
test('Les autres traits d’union restent', () => {
  for (const t of ['K-NN', 'COVID-19', 'test post-test', '2010-2020', 'une liste - avec tiret', '- puce'])
    assert.equal(typo(t), t);
  assert.equal(typo(typo('-2 : ok')), typo('-2 : ok'));
});
