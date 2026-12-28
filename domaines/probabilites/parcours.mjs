export const parcours = {
  'prob-evenements': [
    'Certaines personnes appartiennent à deux groupes. Calculez la proportion qui appartient à au moins un groupe.',
    'Pourquoi retirer l’intersection lorsqu’on additionne les tailles de deux groupes pour calculer leur union ?',
    'Les membres des deux groupes ont été comptés deux fois. Retirer une fois la taille de l’intersection laisse chaque personne comptée une fois.',
  ],
  'prob-conditionnelle': [
    'Parmi 40 personnes de A, 15 appartiennent aussi à B. Comparez la probabilité de B dans A à sa probabilité dans l’ensemble.',
    'Quel est le dénominateur pour calculer la probabilité d’être dans B sachant que l’on est dans A ?',
    'On se limite aux 40 personnes de A. Parmi elles, 15 sont aussi dans B, ce qui donne 15/40.',
  ],
  'prob-bayes': [
    'Une alerte signale un événement rare. Calculez la part d’événements réels parmi toutes les alertes.',
    'Pourquoi une alerte très sensible peut-elle tout de même correspondre rarement à un événement réel ?',
    'Si l’événement est rare, les occasions de fausse alerte sont nombreuses. Même un petit taux de fausses alertes peut produire plus de fausses alertes que d’alertes justes.',
  ],
  'prob-esperance': [
    'Un jeu peut faire gagner 4 ou perdre 2. Calculez le gain moyen et la dispersion au fil des répétitions.',
    'Le gain moyen doit-il correspondre à un gain possible lors d’une partie ?',
    'L’espérance est une moyenne pondérée. Avec les valeurs de l’atelier, elle vaut −0,5, alors que chaque partie donne −2 ou 4.',
  ],
  'prob-bernoulli': [
    'Un essai a deux issues. Codez l’issue d’intérêt par 1 et comparez la moyenne et la variance.',
    'Le codage vaut 1 avec une probabilité de 40 %. Que représente la moyenne de ce codage ?',
    'La moyenne vaut 0,4. Elle représente la proportion de 1 attendue à long terme, car chaque autre issue contribue 0.',
  ],
  'prob-binomiale': [
    'Cinq essais indépendants ont chacun 20 % de chance de réussir. Calculez la probabilité d’obtenir exactement deux réussites.',
    'Pourquoi ne suffit-il pas de calculer la probabilité « deux réussites, puis trois échecs » ?',
    'Cette suite donne un ordre particulier. Exactement deux réussites comprend tous les choix de deux places parmi cinq, chaque ordre ayant ici la même probabilité.',
  ],
  'prob-geometrique': [
    'Des essais répétés ont la même probabilité de réussite. Calculez à quel rang peut se produire la première réussite.',
    'Que doit-il se passer pour que la première réussite arrive au troisième essai ?',
    'Les deux premiers essais échouent et le troisième réussit. Sous indépendance, la probabilité est le produit (1 − p)² × p.',
  ],
  'prob-hypergeometrique': [
    'Un lot contient des pièces de deux types. Calculez la probabilité d’en prendre deux du premier type dans un tirage sans remise.',
    'Pourquoi le modèle binomial est-il inadapté pour ce petit tirage sans remise ?',
    'Une pièce tirée quitte le lot. La proportion restante dépend des premiers tirages. La loi hypergéométrique tient compte de ce changement.',
  ],
  'prob-poisson': [
    'Un compteur reçoit en moyenne deux requêtes sur une période. Calculez la probabilité de n’en recevoir aucune.',
    'À taux constant, que devient le nombre moyen de requêtes si on double la période ?',
    'Il double. Le paramètre de cette loi est le nombre attendu sur toute la période, produit du taux par la durée.',
  ],
  'prob-uniforme': [
    'Une valeur est répartie uniformément entre 0 et 20. Mesurez la part de la plage de −5 à 5 qui contribue à la probabilité.',
    'Pour la plage de −5 à 5, quelle longueur utiliser dans le calcul ?',
    'La longueur vaut 5. Seule la partie commune, de 0 à 5, entre dans le calcul. La probabilité est 5/20.',
  ],
  'prob-normale': [
    'Des mesures sont modélisées par une loi normale. Calculez la part des mesures comprises entre deux seuils.',
    'Sur la courbe normale, que faut-il lire pour trouver la probabilité entre deux valeurs ?',
    'Il faut lire l’aire sous la courbe entre les bornes. La hauteur de la courbe à un point donne une densité.',
  ],
  'prob-exponentielle': [
    'Le délai jusqu’au prochain événement est modélisé avec un taux constant. Calculez la chance d’attendre encore au-delà d’un seuil.',
    'Si on a déjà attendu quatre unités de temps, que devient la probabilité d’en attendre quatre de plus ?',
    'Elle garde la même valeur que la probabilité d’attendre plus de quatre unités depuis le départ. C’est la propriété d’absence de mémoire du modèle exponentiel.',
  ],
  'prob-beta': [
    'Quatre essais réussissent. Actualisez une loi qui représente l’incertitude sur leur probabilité de réussite.',
    'Dans l’atelier, où les quatre réussites entrent-elles dans les paramètres de la loi actualisée ?',
    'Elles ajoutent 4 au premier paramètre α. Le second paramètre β représente la contribution des échecs et reste inchangé ici.',
  ],
  'prob-gamma': [
    'Un événement arrive plusieurs fois à taux constant. Calculez une probabilité sur le délai cumulé.',
    'Si la forme représente le nombre d’événements attendus, quel délai décrit la forme 2 ?',
    'Elle décrit le temps jusqu’au deuxième événement pour un processus de Poisson homogène. C’est la somme de deux délais exponentiels indépendants.',
  ],
  'prob-student': [
    'Un petit échantillon sert à estimer une moyenne et son incertitude. Comparez les probabilités de queue en changeant les degrés de liberté.',
    'À seuil positif fixé, pourquoi la loi t à peu de degrés de liberté donne-t-elle une probabilité de queue plus grande que la loi normale standard ?',
    'Elle a des queues plus épaisses. Dans un test t pour une moyenne, la variance doit être estimée et cette incertitude est plus forte dans les petits échantillons.',
  ],
  'prob-chi2': [
    'Une statistique est construite en additionnant des carrés. Lisez la probabilité de dépasser une valeur donnée.',
    'Pourquoi une loi du χ² ne donne-t-elle aucune probabilité aux valeurs négatives ?',
    'Elle décrit une somme de carrés de normales standard indépendantes. Chaque carré est positif ou nul.',
  ],
  'prob-fisher': [
    'Un test utilise le rapport de deux quantités positives. Comparez la probabilité de queue quand leurs degrés de liberté changent.',
    'Que faut-il échanger si le numérateur et le dénominateur d’un rapport F sont inversés ?',
    'Les degrés de liberté changent de place. Les deux variables du rapport s’inversent et les probabilités de dépassement deviennent des probabilités du côté opposé au seuil réciproque.',
  ],
  'prob-tlc': [
    'Le nombre de réussites est modélisé par une binomiale. Comparez son calcul exact à une approximation normale.',
    'Quelles bornes utilise l’approximation avec correction de continuité pour compter exactement cinq réussites ?',
    'La classe correspondant à 5 s’étend de 4,5 à 5,5 sur la courbe continue. Son aire approche la probabilité ponctuelle de la binomiale.',
  ],
};
