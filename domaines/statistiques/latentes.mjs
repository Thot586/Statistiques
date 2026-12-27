import { listeNumerique, matriceNumerique, nombreFr, partFr, somme, tableauFigure } from './outils.mjs';

function normaliser(valeurs, libelle, strictes = false) {
  const valide = valeurs.every((valeur) =>
    strictes ? valeur > 0 && valeur < 1 : valeur >= 0 && valeur <= 1,
  );
  if (!valide) {
    throw new Error(
      `${libelle} : les probabilités doivent être ${strictes ? 'strictement entre 0 et 1' : 'entre 0 et 1'}.`,
    );
  }
  const total = somme(valeurs);
  if (Math.abs(total - 1) > 0.0005 + Number.EPSILON) {
    throw new Error(`${libelle} : la somme doit être égale à 1 à 0,0005 près.`);
  }
  return valeurs.map((valeur) => valeur / total);
}

const cote = (probabilite) => probabilite / (1 - probabilite);

export const classesLatentes = {
  id: 'qualite-classes-latentes',
  titre: 'Qualité de classification latente',
  situation: 'Les profils ou trajectoires estimés attribuent-ils les personnes à des classes bien séparées ?',
  mots: [
    'AvePP',
    'OCC',
    'probabilité postérieure moyenne',
    'trajectoires',
    'classes latentes',
    'entropie relative',
    'modèle de mélange',
    'BIC',
  ],
  resume:
    'L’AvePP décrit la certitude moyenne parmi les personnes affectées à chaque classe. L’OCC compare les cotes de cette certitude à celles obtenues à partir de la seule proportion de classe estimée. L’entropie relative décrit la séparation globale.',
  formule:
    'AvePPⱼ = moyenne des pᵢⱼ chez les i affectés à j par leur pᵢⱼ maximale ; OCCⱼ = [AvePPⱼ/(1 − AvePPⱼ)] / [πⱼ/(1 − πⱼ)] ; entropie relative = 1 + Σᵢⱼ pᵢⱼ ln(pᵢⱼ)/(n ln K), pour n personnes et K classes.',
  etapes: [
    'Un modèle à deux classes fournit des paires de probabilités a posteriori : (0,90 ; 0,10), (0,80 ; 0,20), (0,60 ; 0,40), (0,30 ; 0,70) et (0,10 ; 0,90). Chaque personne est affectée à la classe de plus forte probabilité.',
    'La classe 1 reçoit trois personnes. Son AvePP vaut (0,90 + 0,80 + 0,60)/3 ≈ 0,767. Sa proportion dans les affectations modales vaut 60 %, contre π₁ = 54 % estimés par le modèle.',
    'L’OCC de la classe 1 vaut (0,767/0,233)/(0,54/0,46) ≈ 2,799 avec les valeurs non arrondies. Celui de la classe 2 vaut 4,696. Une même AvePP peut donner des OCC différents si les proportions estimées diffèrent.',
  ],
  limite:
    'Les repères AvePP ≥ 0,70 et OCC > 5 sont descriptifs. Une classe sans affectation modale n’a pas d’AvePP. Pour choisir le nombre de classes, examinez aussi l’ajustement des solutions concurrentes, la stabilité de l’estimation, la taille et la plausibilité des classes.',
  fait: 'Moore et ses collègues ont illustré en 2025, sur trois temps de suivi d’étudiants sportifs, l’examen conjoint de l’entropie, de l’AvePP, de l’OCC et des proportions de classes dans une analyse de transitions latentes.',
  refs: ['stat-moore-2025', 'stat-nagin-odgers', 'stat-tein-2013'],
  liens: ['choix-classes'],
  atelier: {
    champs: [
      {
        id: 'posteriori',
        label: 'Probabilités par personne (classes séparées par des espaces, personnes par ;)',
        valeur: '0,9 0,1; 0,8 0,2; 0,6 0,4; 0,3 0,7; 0,1 0,9',
        type: 'text',
      },
      {
        id: 'a-priori',
        label: 'Proportions de classes estimées par le modèle (séparées par des espaces)',
        valeur: '0,54 0,46',
        type: 'text',
      },
    ],
    calcul: ({ posteriori, 'a-priori': aPriori }) => {
      const matrice = matriceNumerique(posteriori, {
        minLignes: 1,
        maxLignes: 100,
        minColonnes: 2,
        maxColonnes: 6,
      });
      const proportions = listeNumerique(aPriori, 'Proportions de classes');
      const n = matrice.length;
      const k = matrice[0].length;
      if (proportions.length !== k) {
        throw new Error(
          `Saisissez exactement ${k} proportions de classes, dans le même ordre que les colonnes.`,
        );
      }
      const pi = normaliser(proportions, 'Proportions de classes', true);
      const classes = pi.map(() => []);
      let exAequo = 0;
      let incertitude = 0;
      matrice.forEach((ligne, i) => {
        const posterioriPersonne = normaliser(ligne, `Probabilités, ligne ${i + 1}`);
        const max = Math.max(...posterioriPersonne);
        const j = posterioriPersonne.indexOf(max);
        if (posterioriPersonne.indexOf(max, j + 1) !== -1) exAequo++;
        classes[j].push(max);
        incertitude -= somme(posterioriPersonne.map((p) => (p > 0 ? p * Math.log(p) : 0)));
      });
      const entropie = Math.max(0, Math.min(1, 1 - incertitude / (n * Math.log(k))));
      const statistiques = classes.map((affectes, j) => {
        const avePP = somme(affectes) / affectes.length;
        const autres = proportions.filter((_, i) => i !== j);
        const coteReference = proportions[j] / somme(autres);
        return {
          estimee: partFr(pi[j]),
          modale: partFr(affectes.length / n),
          avePP: partFr(avePP),
          occ: nombreFr(cote(avePP) / coteReference),
        };
      });
      const commentaireExAequo =
        exAequo > 0
          ? ` ${exAequo} ex æquo entre probabilités maximales. L’atelier affecte ces personnes à la première classe à égalité.`
          : '';
      return {
        resultats: [
          ['Entropie relative', nombreFr(entropie)],
          ['Ex æquo à l’affectation', nombreFr(exAequo)],
          ...statistiques.flatMap(({ modale, avePP, occ }, j) => [
            [`Proportion modale, classe ${j + 1}`, modale],
            [`AvePP, classe ${j + 1}`, avePP],
            [`OCC, classe ${j + 1}`, occ],
          ]),
        ],
        lecture: `L’entropie relative vaut ${nombreFr(entropie)} (0 pour des probabilités uniformes, 1 pour des affectations certaines sous le modèle). Comparez les proportions modales et estimées, puis l’AvePP et l’OCC pour chaque classe.${commentaireExAequo}`,
        figure: tableauFigure(
          'Qualité de l’affectation par classe',
          ['Classe', 'Part estimée', 'Part modale', 'AvePP', 'OCC'],
          statistiques.map(({ estimee, modale, avePP, occ }, j) => [j + 1, estimee, modale, avePP, occ]),
        ),
      };
    },
  },
};
