import test from 'node:test';
import assert from 'node:assert/strict';
import { fiches } from '../domaines/statistiques/index.mjs';

function fiche(id) {
  return fiches.find((element) => element.id === id);
}

function essayer(id, changement = {}) {
  const { champs, calcul } = fiche(id).atelier;
  const valeurs = Object.fromEntries(champs.map(({ id, valeur }) => [id, valeur]));
  const rendu = calcul({ ...valeurs, ...changement });
  return { ...rendu, lignes: Object.fromEntries(rendu.resultats) };
}

test('le kappa explique un accord brut élevé dominé par la catégorie négative', () => {
  const { lignes, figure } = essayer('kappa-cohen');
  assert.match(lignes['Accord observé'], /^92\s*%$/);
  assert.match(lignes['Accord attendu par les marginales'], /^90,5\s*%$/);
  assert.equal(lignes['Kappa de Cohen'], '0,158');
  assert.equal(lignes['McNemar exact bilatéral (p)'], '1');
  assert.match(figure, /Accord|accord/);
});

test('McNemar exact est symétrique et utilise les paires discordantes', () => {
  const libelle = 'McNemar exact bilatéral (p)';
  const gauche = essayer('kappa-cohen', { b: 1, c: 9 });
  const droite = essayer('kappa-cohen', { b: 9, c: 1 });
  assert.equal(gauche.lignes[libelle], '0,0215');
  assert.equal(droite.lignes[libelle], '0,0215');
  const aucune = essayer('kappa-cohen', { a: 10, b: 0, c: 0, d: 0 });
  assert.equal(aucune.lignes[libelle], '1');
  assert.equal(aucune.lignes['Kappa de Cohen'], 'Non défini');
});

test('le kappa pondéré compare les retentissements des poids nominaux et ordinaux', () => {
  const { lignes } = essayer('kappa-pondere');
  assert.equal(lignes['Kappa sans pondération'], '0,697');
  assert.equal(lignes['Kappa linéaire'], '0,777');
  assert.equal(lignes['Kappa quadratique'], '0,855');
  assert.throws(() => essayer('kappa-pondere', { tableau: '1 1; 1 1' }), /3 lignes/);
});

test('alpha brut utilise les variances des items et du score total', () => {
  const { lignes } = essayer('alpha-cronbach');
  assert.equal(lignes['Somme des variances des items'], '5,9');
  assert.equal(lignes['Variance du score total'], '17');
  assert.equal(lignes['Alpha de Cronbach'], '0,979');
  assert.throws(() => essayer('alpha-cronbach', { tableau: '1 3; 2 2; 3 1' }), /score total/);
  assert.match(essayer('alpha-cronbach', { tableau: '1 4; 2 2; 3 1' }).lignes['Alpha de Cronbach'], /^-/);
});

test('oméga et alpha dérivés du modèle coïncident à charges égales', () => {
  const defaut = essayer('omega-mcdonald');
  assert.equal(defaut.lignes['Oméga total'], '0,722');
  assert.equal(defaut.lignes['Alpha impliqué par le modèle'], '0,688');
  const egal = essayer('omega-mcdonald', { charges: '0,7 0,7 0,7' });
  assert.equal(egal.lignes['Oméga total'], egal.lignes['Alpha impliqué par le modèle']);
  assert.throws(() => essayer('omega-mcdonald', { charges: '0,7 1,01' }), /entre −1 et 1/);
});

test('l’atelier latent sépare AvePP, OCC, proportion modale et entropie', () => {
  const { lignes } = essayer('qualite-classes-latentes');
  assert.match(lignes['AvePP, classe 1'], /^76,67\s*%$/);
  assert.match(lignes['Proportion modale, classe 1'], /^60\s*%$/);
  assert.equal(lignes['OCC, classe 1'], '2,799');
  assert.equal(lignes['OCC, classe 2'], '4,696');
  const net = essayer('qualite-classes-latentes', { posteriori: '1 0; 0 1', 'a-priori': '0,5 0,5' });
  assert.equal(net.lignes['Entropie relative'], '1');
  assert.equal(net.lignes['OCC, classe 1'], '∞');
});

test('l’atelier latent valide les distributions et signale les classes vides et les ex æquo', () => {
  assert.throws(() => essayer('qualite-classes-latentes', { posteriori: '0,3 0,6' }), /ligne 1/);
  assert.throws(() => essayer('qualite-classes-latentes', { 'a-priori': '1 0' }), /strictement/);
  const resultat = essayer('qualite-classes-latentes', { posteriori: '0,5 0,5; 0,9 0,1' });
  assert.equal(resultat.lignes['Ex æquo à l’affectation'], '1');
  assert.equal(resultat.lignes['AvePP, classe 2'], 'Non défini');
});

test('le transport diagnostique change les valeurs prédictives à Se et Sp fixes', () => {
  const { lignes, figure } = essayer('performance-diagnostique');
  assert.match(lignes['Sensibilité'], /^90\s*%$/);
  assert.match(lignes['Spécificité'], /^90\s*%$/);
  assert.equal(lignes['RV+'], '9');
  assert.equal(lignes['RV−'], '0,111');
  assert.match(lignes['VPP observée'], /^69,23\s*%$/);
  assert.match(lignes['VPN observée'], /^97,3\s*%$/);
  assert.match(lignes['VPP à la prévalence cible'], /^32,14\s*%$/);
  assert.match(lignes['VPN à la prévalence cible'], /^99,42\s*%$/);
  assert.match(figure, /855/);
});

test('les cas limites diagnostiques distinguent zéro, infini et résultat indéfini', () => {
  const parfait = essayer('performance-diagnostique', { fp: 0, fn: 0, prevalence: 0 });
  assert.equal(parfait.lignes['RV+'], '∞');
  assert.equal(parfait.lignes['RV−'], '0');
  assert.equal(parfait.lignes['VPP à la prévalence cible'], 'Non défini');
  assert.match(parfait.lignes['VPN à la prévalence cible'], /^100\s*%$/);
  assert.throws(() => essayer('performance-diagnostique', { vp: 0, fn: 0 }), /malade/);
});

test('AIC, BIC et entropie peuvent distinguer des nombres de classes différents', () => {
  const { lignes, figure, lecture } = essayer('choix-classes');
  assert.equal(lignes['Plus petit AIC'], '3 classes');
  assert.equal(lignes['Plus petit BIC'], '2 classes');
  assert.equal(lignes['Entropie la plus élevée'], '4 classes');
  assert.match(figure, /654/);
  assert.match(figure, /702,742/);
  assert.match(lecture, /divergent/);
});

test('la comparaison accepte une classe et signale l’entropie non définie', () => {
  const resultat = essayer('choix-classes', { modeles: '1 5 -323; 2 11 -320 0,88' });
  assert.equal(resultat.lignes['Plus petit BIC'], '1 classe');
  assert.match(resultat.figure, /Non définie/);
  assert.throws(() => essayer('choix-classes', { modeles: '2 11 -320 0,88; 2 11 -321 0,92' }), /distinct/);
  assert.throws(() => essayer('choix-classes', { modeles: '1 5 -323; 2 11 -320 1,1' }), /entre 0 et 1/);
});

test('le test du rapport de vraisemblances utilise la différence de degrés de liberté', () => {
  const { lignes } = essayer('vraisemblance-modeles');
  assert.equal(lignes['Statistique du test'], '10');
  assert.equal(lignes['Degrés de liberté'], '3');
  assert.equal(lignes['Valeur p asymptotique'], '0,0186');
  assert.equal(essayer('vraisemblance-modeles', { 'k-simple': 4 }).lignes['Valeur p asymptotique'], '0,0067');
});

test('la queue du χ² à ddl élevés reste stable face à scipy.stats', () => {
  const libelle = 'Valeur p asymptotique';
  const pl = { 'k-simple': 0, 'k-complet': 1000, 'll-simple': -600, 'll-complet': -100 };
  assert.equal(essayer('vraisemblance-modeles', pl).lignes[libelle], '0,4941');
  assert.equal(
    essayer('vraisemblance-modeles', { ...pl, 'k-complet': 999, 'll-complet': -105 }).lignes[libelle],
    '0,5742',
  );
});

test('le test du rapport de vraisemblances traite l’égalité des ajustements et les entrées incohérentes', () => {
  assert.equal(essayer('vraisemblance-modeles', { 'll-complet': -130 }).lignes['Valeur p asymptotique'], '1');
  assert.throws(() => essayer('vraisemblance-modeles', { 'll-complet': -131 }), /convergence/);
  assert.throws(() => essayer('vraisemblance-modeles', { 'k-simple': 6 }), /plus de paramètres/);
});
