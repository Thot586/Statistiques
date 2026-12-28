export const parcours = {
  'ml-knn': [
    'Une nouvelle observation est située près de deux classes. Comparez les votes en changeant le nombre de voisins ou la distance.',
    'Pourquoi standardiser les variables dans chaque pli de validation avant de calculer les distances ?',
    'Une variable de grande échelle peut dominer les distances. Estimer la standardisation uniquement sur la partie entraînement du pli empêche les données de validation d’influencer ce réglage.',
  ],
  'ml-svm': [
    'Deux classes sont séparables sauf pour quelques points atypiques. Examinez ce que coûte une violation de la marge.',
    'Dans la marge souple, que change une augmentation de C dans la fonction objectif ?',
    'Chaque violation de marge pèse davantage. Le modèle accorde plus de poids à ces violations par rapport au terme qui favorise une marge large.',
  ],
  'ml-dimension': [
    'Une recherche compare des observations décrites par de plus en plus de variables. Mesurez la part de volume couverte par un voisinage fixe.',
    'Un cube de côté 50 % couvre-t-il encore la moitié du volume quand on ajoute une deuxième dimension ?',
    'En deux dimensions il couvre 25 % du volume, soit 0,5 × 0,5. Chaque dimension supplémentaire multiplie cette fraction par 0,5 dans cet exemple uniforme.',
  ],
  'ml-biais-variance': [
    'Un modèle est réentraîné sur plusieurs échantillons. Comparez l’écart de sa prédiction moyenne et ses fluctuations.',
    'Une prédiction moyenne égale à la cible garantit-elle une faible erreur quadratique pour une nouvelle observation ?',
    'Elle annule la contribution du biais. La variabilité du modèle entre entraînements et le bruit des nouvelles observations contribuent encore à l’erreur.',
  ],
  'ml-ensembles': [
    'Des arbres font des prédictions similaires. Étudiez la limite du gain obtenu en ajoutant des arbres à leur moyenne.',
    'L’ajout de nombreux arbres fait-il disparaître la variance si leurs erreurs restent corrélées ?',
    'Avec le modèle simplifié de l’atelier, la part liée à la corrélation reste. En augmentant le nombre d’arbres, seule la part divisée par ce nombre tend vers zéro.',
  ],
  'ml-validation': [
    'Plusieurs lignes décrivent chaque personne. Construisez un découpage pour prédire sur des personnes nouvelles.',
    'Un tirage aléatoire des lignes suffit-il pour évaluer la prédiction sur des personnes jamais vues ?',
    'Il peut placer une ligne d’une personne en entraînement et une autre en test. Garder toutes ses lignes dans le même pli reproduit le cas d’une personne nouvelle.',
  ],
  'ml-mesures': [
    'Un modèle produit des alertes à partir d’un score. Comparez la part des événements trouvés et la part d’alertes justes.',
    'Quelle mesure donne la part des alertes qui correspondent à un vrai événement ?',
    'C’est la précision, qui divise les vrais positifs par toutes les alertes positives. Le rappel divise ces mêmes vrais positifs par tous les événements réels.',
  ],
  'ml-calibration': [
    'Un modèle annonce une probabilité à chaque observation. Comparez, par groupe, les probabilités prévues aux fréquences observées.',
    'Parmi les observations avec une probabilité annoncée proche de 70 %, environ 40 % sont positives. Quel écart examine-t-on ici ?',
    'Il s’agit d’un écart de calibration dans ce groupe. Le modèle annonce des probabilités trop hautes pour la fréquence observée, à interpréter avec la taille du groupe et son incertitude.',
  ],
  'ml-fraude': [
    'Une équipe peut examiner un nombre limité d’alertes. Comparez deux réglages en tenant compte des fraudes trouvées et de la charge de revue.',
    'Pourquoi un réglage qui détecte davantage de fraudes peut-il être moins intéressant pour l’équipe ?',
    'Il peut générer un volume d’alertes au-delà de la capacité de revue ou un coût supplémentaire supérieur aux pertes évitées. Le choix dépend du coût, du gain et de la capacité.',
  ],
  'ml-shap': [
    'Deux variables contribuent au score d’un modèle. Comparez leurs attributions selon la manière de représenter les variables absentes.',
    'Que donne la somme des contributions SHAP pour une prédiction et un score de référence donnés ?',
    'Elle donne la différence entre la prédiction et le score de référence, sur l’échelle choisie. Leur répartition dépend de la référence et de la façon de représenter les variables absentes.',
  ],
  'ml-permutation': [
    'Deux variables fournissent une information proche. Comparez le score après avoir mélangé chacune, puis le bloc entier.',
    'Pourquoi mélanger une variable très redondante peut-il peu changer le score du modèle ?',
    'Le modèle peut retrouver une information proche dans une autre variable. Mélanger les deux ensemble peut révéler l’importance de leur information commune.',
  ],
  'ml-ale': [
    'Deux variables sont liées dans les données. Comparez une moyenne de prédictions à un cumul de différences locales.',
    'Quelle méthode peut évaluer des combinaisons rarement observées quand elle fixe une variable pour toutes les observations ?',
    'La dépendance partielle procède ainsi. Les effets locaux cumulés utilisent des différences prises près des valeurs observées, dans des intervalles assez peuplés.',
  ],
};
