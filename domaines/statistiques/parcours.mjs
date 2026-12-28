export const parcours = {
  'kappa-cohen': [
    'Deux juges donnent presque toujours la même réponse. Comparez l’accord brut, le kappa et le sens des désaccords.',
    'Un accord brut de 92 % suffit-il pour conclure à un fort accord au sens du kappa ?',
    'Il faut aussi regarder la fréquence des catégories chez chaque juge. Si les deux répondent surtout « non », l’accord attendu d’après ces fréquences est déjà élevé. Le kappa porte sur le surplus d’accord.',
  ],
  'kappa-pondere': [
    'Deux juges classent des dossiers sur trois niveaux. Comparez les coûts du désaccord selon le nombre de niveaux d’écart.',
    'Un désaccord entre 1 et 3 doit-il peser autant qu’un désaccord entre 1 et 2 ?',
    'Les deux pondérations de la fiche donnent un coût plus élevé à un écart de deux niveaux. Le choix du coût dépend des conséquences du désaccord pour l’usage prévu.',
  ],
  'alpha-cronbach': [
    'Une équipe additionne les réponses à des items pour produire un score. Calculez l’alpha et examinez ce qu’il permet d’interpréter.',
    'Un alpha élevé suffit-il à établir que tous les items mesurent une seule dimension ?',
    'L’alpha résume les covariances entre items. Des items répétitifs ou des erreurs corrélées peuvent aussi le faire monter. Il faut examiner séparément la structure de l’échelle.',
  ],
  'omega-mcdonald': [
    'Des items contribuent inégalement au même score. Estimez la part de variance du score attribuée au facteur commun.',
    'Peut-on utiliser la formule de l’atelier si les charges des items sont différentes ?',
    'Oui, la somme des charges permet qu’elles diffèrent. L’interprétation de l’atelier repose toujours sur un seul facteur, des items standardisés et des erreurs indépendantes.',
  ],
  'qualite-classes-latentes': [
    'Un modèle fournit une probabilité pour chaque classe et chaque personne. Identifiez les classes dont les affectations sont les moins nettes.',
    'Une classe sans aucune affectation principale a-t-elle une probabilité moyenne d’affectation égale à zéro ?',
    'Cette moyenne est indéfinie. Elle porte sur les personnes pour lesquelles cette classe a la probabilité la plus élevée. Ici, le groupe sur lequel calculer la moyenne est vide.',
  ],
  'choix-classes': [
    'Trois solutions latentes sont ajustées aux mêmes personnes. Comparez l’ajustement pénalisé et la netteté des affectations.',
    'La solution dont l’entropie est la plus élevée a-t-elle forcément le BIC le plus faible ?',
    'Les deux indices répondent à des questions différentes. L’entropie décrit la séparation des classes. Le BIC compare la vraisemblance en pénalisant les paramètres supplémentaires.',
  ],
  'performance-diagnostique': [
    'Le même test est utilisé dans une population où la condition est plus rare. Comparez les valeurs prédictives à sensibilité et spécificité fixées.',
    'Si la prévalence baisse, que devient la valeur prédictive positive ?',
    'Elle baisse si sensibilité et spécificité sont inchangées et que le test produit des vrais et des faux positifs. Les vrais positifs diminuent et les faux positifs augmentent dans une population de taille fixe.',
  ],
  'vraisemblance-modeles': [
    'Un modèle ajoute trois paramètres à un modèle simple. Calculez ce que les paramètres supplémentaires apportent à l’ajustement.',
    'Le test du rapport de vraisemblances s’applique-t-il à deux modèles qui utilisent chacun des variables absentes de l’autre ?',
    'Il faut que le modèle simple soit un cas particulier du modèle complet. Dans les conditions de la fiche, le double de la différence des log-vraisemblances maximisées est comparé à une loi du χ². Le nombre de degrés de liberté correspond au nombre de paramètres libres ajoutés.',
  ],
  'taille-effet': [
    'Deux groupes diffèrent de 7,5 points en moyenne. Exprimez cet écart en unités d’écart-type.',
    'Si les deux écarts-types doublent et que les moyennes restent fixes, que devient le d de Cohen ?',
    'Il est divisé par deux. L’écart brut reste le même et l’écart-type combiné, qui sert de diviseur, double.',
  ],
  welch: [
    'Deux groupes indépendants ont des moyennes différentes. Examinez ce que la dispersion et les effectifs changent à l’incertitude.',
    'À moyennes et effectifs inchangés, que devient l’erreur-type de la différence si les deux écarts-types doublent ?',
    'Elle double. La variance de chaque moyenne est multipliée par quatre et l’erreur-type est la racine carrée de leur somme.',
  ],
  description: [
    'Une série comporte une valeur bien plus haute que les autres. Comparez ce que racontent la moyenne et la médiane.',
    'Si la plus grande valeur passe de 18 à 180, laquelle change entre la moyenne et la médiane ?',
    'La moyenne augmente parce qu’elle utilise la somme. La médiane garde la même valeur centrale, car la place des observations dans le classement ne change pas.',
  ],
  correlation: [
    'Deux séries ont des corrélations proches. Examinez les points avant d’interpréter leur liaison linéaire.',
    'Que peut révéler le nuage de points quand le coefficient de corrélation change peu entre deux séries ?',
    'Il peut révéler une courbe ou un point éloigné qui pèse sur la droite. Le coefficient résume la liaison linéaire et peut masquer ces différences.',
  ],
  intervalle: [
    'Un événement apparaît 4 fois sur 20. Comparez l’incertitude avec 40 événements sur 200.',
    'Les deux proportions valent 20 %. Dans quel échantillon l’intervalle de Wilson est-il le plus resserré ?',
    'Dans celui de 200 observations. À proportion identique, la fréquence mesurée sur davantage d’observations indépendantes est plus précise.',
  ],
  risques: [
    'Un événement concerne 40 personnes sur 100 dans un groupe et 20 sur 100 dans un autre. Calculez l’écart absolu et le rapport des risques.',
    'Avec des risques de 40 % et 20 %, quel nombre exprime le surcroît d’événements pour 100 personnes ?',
    '20 événements pour 100, soit une différence de 20 points de pourcentage. Le risque relatif vaut 2 et exprime un rapport entre les deux risques.',
  ],
  multicolinearite: [
    'Un prédicteur est presque entièrement expliqué par les autres. Examinez la précision avec laquelle son coefficient peut être estimé.',
    'Que devient le facteur d’inflation de variance lorsque le R² atteint 1 ?',
    'Le dénominateur 1 − R² s’annule. Le prédicteur est une combinaison exacte des autres et son coefficient propre ne peut pas être estimé de façon unique.',
  ],
  logistique: [
    'Un modèle donne un coefficient de 0,5 par unité d’un prédicteur. Calculez l’effet sur les cotes et comparez deux probabilités prévues.',
    'Une unité de plus multiplie-t-elle toutes les probabilités par la même quantité ?',
    'Le facteur exp(0,5) multiplie les cotes. Son effet sur la probabilité dépend du point de départ, car la conversion des cotes en probabilité n’est pas linéaire.',
  ],
  'modele-poisson': [
    'Deux périodes ont des durées de suivi différentes. Distinguez le nombre attendu et le taux par unité de temps.',
    'Si le taux reste le même et que la durée double, que deviennent le nombre attendu et le taux ?',
    'Le nombre attendu double, car il est le produit du taux et de la durée. Le taux, exprimé par unité de temps, garde la même valeur.',
  ],
  anova: [
    'Trois groupes ont des moyennes différentes. Comparez leurs écarts à la dispersion des valeurs à l’intérieur des groupes.',
    'Un résultat global significatif indique-t-il quelle paire de groupes diffère ?',
    'Le test global fournit un argument contre l’égalité de toutes les moyennes. Pour identifier une paire, il faut une comparaison spécifique et prendre en compte la multiplicité des comparaisons.',
  ],
};
