import test from 'node:test';
import assert from 'node:assert/strict';
import { fiches, sources } from '../domaines/machine-learning/index.mjs';

const trouvez = (id) => fiches.find((fiche) => fiche.id === id);
const calcule = (id, valeurs = {}) => {
  const { champs, calcul } = trouvez(id).atelier;
  const conventions = Object.fromEntries(champs.map((champ) => [champ.id, champ.valeur]));
  return Object.fromEntries(calcul({ ...conventions, ...valeurs }).resultats);
};
const normalise = (texte) => texte.replaceAll(/\u00a0|\u202f/g, ' ');

test('Les ateliers machine-learning ont une figure valide aux bornes et une référence pour leur fait', () => {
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

test('Le KNN garde le classement déterministe lorsque plusieurs voisins sont à la même distance', () => {
  assert.equal(calcule('ml-knn')['Votes A / B'], '1 / 2');
  assert.equal(calcule('ml-knn', { k: 1 })['Classe prédite'], 'A');
  assert.equal(calcule('ml-knn', { x: 2, y: 1, k: 1, metrique: 'manhattan' })['Rayon des k voisins'], '0');
});

test('Le SVM trouve un poids exact aux deux régimes de pénalité et gère des données non séparables', () => {
  assert.equal(calcule('ml-svm')['Pente optimale w'], '1');
  assert.equal(calcule('ml-svm', { c: 0.01 })['Pente optimale w'], '0,16');
  assert.equal(calcule('ml-svm', { c: 0.01 })['Demi-marge 1 / |w|'], '6,25');
  assert.equal(calcule('ml-svm', { c: 2, bruit: 'oui' })['Points avec perte de charnière positive'], '2 / 8');
});

test('La masse du voisinage cubique et le compromis biais-variance suivent leurs expressions analytiques', () => {
  assert.equal(normalise(calcule('ml-dimension', { d: 2 })['Part du volume']), '25 %');
  assert.equal(calcule('ml-dimension')['Points attendus dans le voisinage pour 10 000 tirages'], '9,766');
  const base = calcule('ml-biais-variance');
  assert.equal(base['Erreur quadratique attendue'], '10,563');
  assert.equal(normalise(base['Poids optimal dans ce modèle']), '64 %');
  assert.equal(calcule('ml-biais-variance', { a: 0 })['Biais au carré'], '4');
  assert.equal(calcule('ml-biais-variance', { a: 100 })['Erreur quadratique attendue'], '11,25');
});

test('La variance moyenne de forêt conserve sa limite lorsque les arbres sont corrélés', () => {
  const base = calcule('ml-ensembles');
  assert.equal(normalise(base['Variance relative de la moyenne des arbres']), '28 %');
  assert.equal(base['Prédiction du boosting à la dernière étape'], '3,6');
  assert.equal(
    normalise(calcule('ml-ensembles', { correlation: 100 })['Variance relative de la moyenne des arbres']),
    '100 %',
  );
});

test('L’atelier de validation estime la probabilité conditionnelle de partage de groupes', () => {
  assert.equal(normalise(calcule('ml-validation')['Groupe déjà vu si tirage par ligne']), '99,2 %');
  assert.equal(
    normalise(calcule('ml-validation', { observations: 1 })['Groupe déjà vu si tirage par ligne']),
    '0 %',
  );
});

test('Les scores ROC, AP et les cellules de confusion restent cohérents à seuil variable', () => {
  const base = calcule('ml-mesures');
  assert.equal(base['Vrais positifs (VP)'], '3');
  assert.equal(base['Faux positifs (FP)'], '3');
  assert.equal(base['Faux négatifs (FN)'], '1');
  assert.equal(base['Vrais négatifs (VN)'], '9');
  assert.equal(base['Aire sous ROC (AUROC)'], '0,813');
  assert.equal(base['Précision moyenne (AP)'], '0,653');
  assert.equal(calcule('ml-mesures', { seuil: 100 })['Précision'], 'indéfinie');
  assert.equal(calcule('ml-mesures', { seuil: 0 })['Précision moyenne (AP)'], base['Précision moyenne (AP)']);
});

test('La calibration calcule le Brier observation par observation, avec effectifs pondérés', () => {
  const base = calcule('ml-calibration');
  assert.equal(base['Score de Brier'], '0,194');
  assert.equal(normalise(base['Écart absolu pondéré (3 groupes fixes)']), '5 %');
  assert.match(
    normalise(calcule('ml-calibration', { temperature: 2 })['Groupe de 40 observations (32 positives)']),
    /^75 %/,
  );
});

test('Les deux seuils de fraude ont les soldes et alertes attendus sur la cohorte fictive', () => {
  const large = calcule('ml-fraude');
  const exigeant = calcule('ml-fraude', { selection: 'severe' });
  assert.equal(normalise(large['Solde théorique par rapport à aucune revue']), '28 880 €');
  assert.equal(normalise(exigeant['Solde théorique par rapport à aucune revue']), '31 212 €');
  assert.equal(exigeant['Alertes injustifiées (attendues)'], '298,5');
});

test('Les attributions SHAP satisfont la complétude marginale et conditionnelle', () => {
  const base = calcule('ml-shap');
  assert.equal(base['Contribution SHAP de X'], '1');
  assert.equal(base['Contribution SHAP de Z'], '-2');
  const conditions = calcule('ml-shap', { correlation: 80, regle: 'conditionnelle' });
  assert.equal(conditions['Contribution SHAP de X'], '1,4');
  assert.equal(conditions['Contribution SHAP de Z'], '-4');
  assert.equal(conditions['Prédiction locale'], '-1');
});

test('La permutation groupée conserve les copies et l’ALE détecte l’effet local absent du PDP', () => {
  assert.equal(calcule('ml-permutation')['Hausse pour X seul'], '0,5');
  assert.equal(calcule('ml-permutation')['Hausse pour X et Z ensemble'], '2');
  assert.equal(calcule('ml-permutation', { poids: 100 })['Hausse pour Z seul'], '0');
  assert.equal(calcule('ml-ale')['PDP à cette valeur de X'], '0');
  assert.equal(calcule('ml-ale')['ALE centrée à cette valeur de X'], '0,267');
  assert.equal(calcule('ml-ale', { valeur: 0 })['ALE centrée à cette valeur de X'], '-0,133');
});
