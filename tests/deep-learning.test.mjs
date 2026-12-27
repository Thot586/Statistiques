import test from 'node:test';
import assert from 'node:assert/strict';
import { fiches, sources } from '../domaines/deep-learning/index.mjs';

const trouvez = (id) => fiches.find((fiche) => fiche.id === id);
const calcule = (id, valeurs = {}) => {
  const { champs, calcul } = trouvez(id).atelier;
  const conventions = Object.fromEntries(champs.map((champ) => [champ.id, champ.valeur]));
  return Object.fromEntries(calcul({ ...conventions, ...valeurs }).resultats);
};
const normalise = (texte) => texte.replaceAll(/\u00a0|\u202f/g, ' ');

test('Les ateliers deep-learning ont une figure valide aux bornes et une référence pour leur fait', () => {
  for (const fiche of fiches) {
    for (const ref of fiche.refs) assert.ok(sources[ref], fiche.id);
    const { champs, calcul } = fiche.atelier;
    for (const variante of ['min', 'valeur', 'max']) {
      const valeurs = Object.fromEntries(
        champs.map((champ) => {
          if (champ.type !== 'select') return [champ.id, champ[variante]];
          const option = variante === 'max' ? champ.options.at(-1) : champ.options[0];
          return [champ.id, variante === 'valeur' ? champ.valeur : option[0]];
        }),
      );
      const resultat = calcul(valeurs);
      assert.match(resultat.figure, /^<svg viewBox="[^"]+" role="img" aria-label="[^"]+">/);
      assert.doesNotMatch(resultat.figure, /NaN|Infinity|<script|\sstyle=/);
      assert.ok(
        resultat.resultats.every(
          ([label, valeur]) => typeof label === 'string' && typeof valeur === 'string',
        ),
      );
    }
  }
});

test('Les deux ReLU réalisent XOR pour les quatre paires binaires', () => {
  for (const x1 of [0, 1]) {
    for (const x2 of [0, 1]) {
      assert.equal(calcule('dl-reseau', { x1, x2 })['Classe au seuil de 0,5'], x1 === x2 ? '0' : '1');
    }
  }
});

test('Le pas de gradient réduit la perte dans l’exemple et ne bouge pas avec une ReLU inactive', () => {
  const base = calcule('dl-optimisation');
  assert.equal(base['Dérivée par rapport à w'], '-4');
  assert.equal(base['Nouveau poids'], '0,9');
  assert.equal(base['Perte après le pas'], '0,72');
  assert.equal(calcule('dl-optimisation', { w: -1 })['Nouveau poids'], '-1');
  assert.equal(calcule('dl-optimisation', { pas: 1 })['Perte après le pas'], '18');
});

test('L’arrêt à la cinquième étape ou la pénalité L2 améliore la validation de la simulation', () => {
  assert.equal(calcule('dl-generalisation')['Meilleure étape sur cette validation'], '5');
  assert.equal(calcule('dl-generalisation', { lambda: 0.5, eta: 0.5, etapes: 30 })['Valeur du poids w'], '2');
  assert.equal(
    calcule('dl-generalisation', { lambda: 0.5, eta: 0.5, etapes: 30 })['Erreur quadratique de validation'],
    '0',
  );
});

test('Sobel répond sur le bord attendu, avec dimensions réduites quand le pas augmente', () => {
  const base = calcule('dl-convolution');
  assert.equal(base['Carte (ligne par ligne)'], '4 · 4 · 0 / 4 · 4 · 0 / 4 · 4 · 0');
  assert.equal(calcule('dl-convolution', { pas: 2 })['Carte (ligne par ligne)'], '4 · 0 / 4 · 0');
  assert.equal(calcule('dl-convolution', { filtre: 'horizontal' })['Valeur absolue maximale'], '0');
});

test('L’IoU et le Dice emploient l’intersection et les aires distinctes', () => {
  const base = calcule('dl-evaluation-vision');
  assert.equal(base['Aire de recouvrement'], '16');
  assert.equal(base['Aire d’union'], '32');
  assert.equal(normalise(base.IoU), '50 %');
  assert.equal(normalise(base['Coefficient de Dice']), '66,7 %');
  assert.equal(
    calcule('dl-evaluation-vision', { dx: 6 })['Critère spatial au seuil choisi'],
    'Non satisfait',
  );
});

test('Le masque causal écarte la position future de la normalisation softmax', () => {
  const base = calcule('dl-attention');
  assert.match(base['Scores avant softmax'], /masqué$/);
  assert.equal(base['Vecteur de sortie'], '(1,34 ; 0,66)');
  assert.equal(calcule('dl-attention', { position: 1 })['Vecteur de sortie'], '(2 ; 0)');
  assert.doesNotMatch(calcule('dl-attention', { masque: 'ouvert' })['Scores avant softmax'], /masqué/);
});

test('Les fusions de sous-mots respectent l’ordre des règles et les identifiants du vocabulaire', () => {
  const base = calcule('dl-tokenisation');
  assert.equal(base.Identifiants, '14 · 15');
  assert.equal(calcule('dl-tokenisation', { nFusions: 6 }).Séquence, '▁ · bonjour · ▁ · bon');
  assert.equal(calcule('dl-tokenisation', { nFusions: 0 })['Nombre de tokens'], '12');
});

test('Le filtrage top-k affecte le tirage et ne modifie pas la perplexité', () => {
  const base = calcule('dl-langage');
  assert.equal(base['Perplexité sur les trois cibles'], '1,503');
  assert.equal(base['Token tiré'], 'fin');
  assert.equal(calcule('dl-langage', { tirage: 99 })['Token tiré'], 'vite');
  assert.equal(calcule('dl-langage', { top: 3, tirage: 99 })['Token tiré'], 'ici');
  assert.equal(
    calcule('dl-langage', { top: 1 })['Perplexité sur les trois cibles'],
    base['Perplexité sur les trois cibles'],
  );
});

test('Les gradients intégrés convergent et donnent une attribution nulle pour une variable inchangée', () => {
  const brut = calcule('dl-gradients-integres', { pas: 1 });
  assert.equal(brut['Attribution de x₁'], '1,75');
  assert.equal(brut['Attribution de x₂'], '4');
  assert.equal(brut['Écart de complétude numérique'], '0,25');
  assert.equal(calcule('dl-gradients-integres', { pas: 100 })['Écart de complétude numérique'], '2,50e-5');
  assert.equal(calcule('dl-gradients-integres', { x1: 0 })['Attribution de x₁'], '0');
});

test('Grad-CAM moyenne les gradients par canal avant de supprimer la réponse négative', () => {
  const base = calcule('dl-gradcam');
  assert.equal(base['Poids du canal A₁'], '1');
  assert.equal(base['Poids du canal A₂'], '-0,5');
  assert.equal(base['Combinaison brute'], '2 · -1 / 0,5 · 1');
  assert.equal(base['Carte après ReLU'], '2 · 0 / 0,5 · 1');
  assert.equal(calcule('dl-gradcam', { classe: 'b' })['Carte après ReLU'], '0 · 2 / 0,5 · 0');
});
