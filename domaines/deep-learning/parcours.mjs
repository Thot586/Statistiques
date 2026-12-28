export const parcours = {
  'dl-reseau': [
    'Un réseau reçoit deux entrées numériques. Repérez le rôle des poids et de l’activation dans le calcul du score.',
    'Que devient une suite de couches affines si toutes les activations sont retirées ?',
    'Elle peut se ramener à une seule transformation affine. Les activations non linéaires permettent de construire des relations plus flexibles.',
  ],
  'dl-optimisation': [
    'Une prédiction s’écarte de sa cible. Calculez la dérivée de la perte et distinguez-la de la mise à jour du poids.',
    'La rétropropagation modifie-t-elle directement les poids du modèle ?',
    'Elle fournit les dérivées de la perte par rapport aux paramètres. L’optimiseur utilise ces valeurs, et le pas choisi, pour calculer la mise à jour.',
  ],
  'dl-generalisation': [
    'La perte d’entraînement continue à baisser. Repérez le point où la perte de validation recommence à monter.',
    'Avec un arrêt anticipé, quelle étape garder si la perte de validation remonte après un minimum ?',
    'On garde l’étape qui donne le minimum sur les données de validation selon le protocole retenu. Une perte d’entraînement plus faible après cette étape ne justifie pas à elle seule de garder le modèle plus tardif.',
  ],
  'dl-convolution': [
    'Un filtre réagit à un contour dans une image. Déplacez le contour et repérez où la réponse devient forte.',
    'Pourquoi peut-on retrouver un contour à plusieurs endroits avec une même couche convolutive ?',
    'La couche applique les mêmes poids à chaque position qu’elle parcourt. Une réponse forte peut donc apparaître là où le voisinage correspond au motif du filtre.',
  ],
  'dl-evaluation-vision': [
    'Deux boîtes encadrent partiellement le même objet. Mesurez leur recouvrement avant d’appliquer un seuil.',
    'Pourquoi une boîte qui contient tout l’objet peut-elle tout de même obtenir une faible intersection sur union ?',
    'L’intersection contient tout l’objet, mais l’union inclut aussi la zone vide couverte par la grande boîte. Cette surface supplémentaire augmente le dénominateur.',
  ],
  'dl-attention': [
    'Une position combine des informations venues de plusieurs autres. Vérifiez le poids d’une position interdite par le masque.',
    'Dans la fiche, combien de poids reste-t-il à une position future interdite ?',
    'Son poids est nul. Le masque met son score à moins l’infini avant normalisation, ce qui retire cette position de la moyenne des valeurs.',
  ],
  'dl-tokenisation': [
    'Un texte doit entrer dans un modèle. Comparez le découpage en unités et la récupération des vecteurs associés.',
    'Le numéro d’un token donne-t-il directement son sens au modèle ?',
    'Ce numéro sert d’indice dans la table. Le modèle reçoit le vecteur de la ligne correspondante et peut ensuite le combiner avec le contexte.',
  ],
  'dl-langage': [
    'Un modèle hésite entre plusieurs mots ou morceaux de mots. Comparez leur distribution après un changement de température.',
    'Que change une hausse de température à la distribution, avant filtrage, si les scores diffèrent ?',
    'Elle rapproche les probabilités. Diviser les scores par une plus grande valeur réduit leurs écarts avant normalisation, sans changer leur ordre.',
  ],
  'dl-gradients-integres': [
    'Une prédiction est comparée à un point de référence. Examinez les contributions le long du trajet entre les deux.',
    'Pourquoi les attributions peuvent-elles changer si la référence change pour la même observation ?',
    'Le déplacement et le trajet d’intégration changent. La méthode répartit un écart au score de référence, qui peut lui aussi changer.',
  ],
  'dl-gradcam': [
    'Un réseau choisit une classe pour une image. Comparez les régions mises en avant quand la classe cible change.',
    'Une carte Grad-CAM indique-t-elle quelle zone changer pour faire varier le score d’une quantité connue ?',
    'La carte met en évidence des contributions calculées pour une couche et une classe. Elle ne mesure pas directement l’effet d’un changement de pixels, qui demanderait une évaluation distincte.',
  ],
};
