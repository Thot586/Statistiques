export const parcours = {
  'math-vecteurs': [
    'Deux vecteurs non nuls ont des coordonnées différentes. Comparez leur angle et leur produit scalaire avant et après un changement de longueur.',
    'Si on double un vecteur non nul sans changer sa direction, que devient le cosinus entre les deux vecteurs ?',
    'Il garde la même valeur. Le produit scalaire double et le produit des longueurs double aussi. Leur quotient reste identique.',
  ],
  'math-matrices': [
    'Une figure est transformée par une matrice. Prévoyez le déplacement des vecteurs de base et le changement d’aire.',
    'Que montre un déterminant égal à zéro pour la figure transformée ?',
    'Son aire devient nulle. En dimension deux, la transformation envoie toute la figure sur une droite ou sur un point.',
  ],
  'math-valeurs-propres': [
    'Une matrice étire certaines droites et en inverse d’autres. Identifiez les droites conservées et leur facteur d’échelle.',
    'La valeur propre −2 conserve-t-elle la droite du vecteur propre ?',
    'Oui. La transformation multiplie la longueur par deux et inverse le sens. Le résultat reste sur la même droite.',
  ],
  'math-projection': [
    'Un point doit être remplacé par le point le plus proche sur une droite. Calculez la projection et vérifiez le résidu.',
    'Comment vérifier la projection à partir du vecteur qui relie la projection au point de départ ?',
    'Ce résidu est perpendiculaire à la droite. Son produit scalaire avec le vecteur directeur non nul doit être égal à zéro.',
  ],
  'math-log-exp': [
    'Deux scores dépassent 900 avant exponentiation. Calculez leur rapport normalisé en évitant les valeurs intermédiaires trop grandes.',
    'Pourquoi retirer le même nombre des deux scores conserve-t-il leurs poids normalisés ?',
    'Cela multiplie chaque exponentielle par le même facteur. Ce facteur s’annule lorsqu’on divise chaque valeur par la somme.',
  ],
  'math-derivee': [
    'Une fonction sert à prédire l’effet d’un petit déplacement. Comparez la pente locale avec la variation exacte.',
    'La tangente peut-elle servir de prédiction exacte partout pour une fonction courbe ?',
    'La tangente est une approximation près du point de contact. La courbure peut rendre l’écart important à mesure que le déplacement augmente.',
  ],
  'math-chaine': [
    'Une valeur traverse deux transformations successives. Retrouvez l’effet d’une variation de l’entrée sur la sortie.',
    'Si la première transformation a une pente de 3 et la seconde de 4 au point traversé, quelle est la pente de la composition ?',
    'Elle vaut 12 au point considéré. La règle de la chaîne multiplie les pentes locales des deux transformations successives.',
  ],
  'math-gradient': [
    'Un réglage doit faire baisser un coût. Choisissez la direction locale et essayez plusieurs tailles de pas.',
    'Un pas dans la direction opposée au gradient fait-il toujours baisser le coût ?',
    'La direction décrit une baisse locale si le gradient est non nul. Un pas trop grand peut dépasser la zone de baisse et accroître le coût.',
  ],
  'math-convexite': [
    'Une courbe est comparée à plusieurs cordes. Cherchez une position suffisante pour écarter la convexité.',
    'Une courbe située sous une corde suffit-elle à prouver la convexité sur tout un intervalle ?',
    'Il faut que la relation soit vraie pour toutes les cordes et tous leurs points. Un seul point de la courbe au-dessus d’une corde suffit à écarter la convexité.',
  ],
  'math-normes': [
    'Deux points diffèrent sur plusieurs coordonnées. Calculez leur distance dans trois géométries.',
    'Quelle norme retient seulement le plus grand écart absolu parmi les coordonnées ?',
    'La norme L∞ prend le maximum. L₁ additionne les écarts absolus et L₂ utilise la racine de la somme des carrés.',
  ],
  'math-entropie': [
    'Un modèle utilise une loi pour prévoir des résultats qui suivent une autre loi. Calculez le surcoût dû à cet écart.',
    'Que devient la divergence KL si le modèle donne une probabilité nulle à une issue possible sous la loi observée ?',
    'Elle devient infinie. Une issue de probabilité positive contribue avec le logarithme d’un rapport dont le dénominateur est nul.',
  ],
};
