# Maths, statistiques et IA

Un guide pour partir d’une question, essayer une méthode et comprendre ce que le résultat permet de conclure. Le nom proposé pour le menu de **fenohasina.fr** est **Tech → Maths, statistiques et IA**. Le chemin proposé est `/tech/maths-statistiques-ia/`. Ce dépôt conserve son nom technique `Statistiques` et le lien historique `taille_effet.html`. Le rattachement au portail est une étape distincte.

## Où commencer

L’accueil propose cinq domaines et une entrée **Trouver une méthode**. La barre du haut garde l’accueil (la maison) et, sur les autres pages, le retour. Elle permet de chercher directement un terme. Une fois la fiche ouverte, modifiez une valeur, observez la figure ou le tableau et ouvrez **Voir plus**. L’exemple guidé garde ses chiffres d’origine pour rester reproductible. Les résultats, eux, suivent les saisies.

| Domaine | Fiches | Questions et exemples |
| --- | ---: | --- |
| Statistiques | 18 | Comparer des moyennes ou des risques, mesurer l’accord, examiner une échelle, évaluer un test, choisir des classes latentes, modéliser une relation |
| Probabilités | 18 | Actualiser une probabilité, compter les événements, représenter les mesures et les durées, comprendre les lois de référence |
| Mathématiques | 11 | Calculer une distance, transformer des vecteurs, dériver, minimiser une perte, mesurer l’information |
| Machine learning | 12 | Choisir un modèle, évaluer les erreurs, détecter une fraude, comprendre la dimension, expliquer un score |
| Deep learning | 10 | Entraîner un réseau, traiter une image ou un texte, interpréter les contributions |

Le glossaire rassemble 135 notions avec leurs domaines. La bibliographie contient 103 adresses distinctes. Les liens **Source** des encadrés renvoient à la première référence de chaque fiche. Les exemples numériques de calcul sont pédagogiques. Les usages documentés sont signalés séparément.

### Trois parcours de vérification

1. Rechercher *rapport de vraisemblance*. Ouvrir le calcul de performance diagnostique, modifier la prévalence cible et comparer la VPP observée à la VPP projetée. Poursuivre vers le théorème de Bayes. La comparaison de modèles emboîtés a sa propre fiche.
2. Chercher *multicolinéarité*. Dans la définition, retrouver le VIF, la projection et l’explicabilité par permutation ou SHAP. Dans le calcul, pousser le R² à 1 pour voir la perte d’identifiabilité.
3. Partir de la loi de Poisson, puis ouvrir la régression de Poisson. Doubler la durée d’exposition et regarder ce que deviennent le nombre attendu et le rapport de taux.

Les ateliers ML et réseaux illustrent les mécanismes sur de petits exemples. Pour une étude réelle, justifier le plan, les hypothèses, la population et les incertitudes. Les valeurs d’exemple et les résultats des tests logiciels ne constituent pas une validation scientifique ou clinique indépendante.

## Ouvrir le site

Les fichiers du dépôt sont utilisables directement sur un hébergement HTTP statique qui sert les modules `.mjs` en JavaScript. Le site requiert un navigateur récent avec JavaScript. Les modules, polices, illustrations et films sont locaux. Aucun service de calcul, compte, outil de suivi ou base de données.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir [l’accueil local](http://127.0.0.1:8000/). Les chemins relatifs fonctionnent aussi en sous-dossier. Les paramètres `?domaine=statistiques`, `?fiche=multicolinearite`, `?guide`, `?glossaire`, `?mot=multicolinearite` et `?bibliographie` permettent de partager un parcours. Les valeurs saisies restent dans la mémoire de l’onglet et ne figurent pas dans le lien. Utiliser uniquement des exemples anonymes et tenir compte du contenu lors de l’impression.

## Exporter une partie ou l’ensemble

Le dépôt unique conserve les définitions et les calculs partagés au même endroit. Une loi se trouve dans Probabilités, son emploi dans un modèle se trouve dans Statistiques. Les renvois restent possibles sans dupliquer les fiches. Pour séparer ultérieurement les sites, utiliser Node.js 22 ou supérieur depuis la racine du dépôt. Le dossier de destination doit être nouveau.

```sh
node outils/exporter.mjs tout ../guide-complet
node outils/exporter.mjs statistiques ../guide-stats
node outils/exporter.mjs probabilites ../guide-proba
node outils/exporter.mjs mathematiques ../guide-maths
node outils/exporter.mjs machine-learning ../guide-ml
node outils/exporter.mjs deep-learning ../guide-dl
```

Chaque export HTTP reconstruit sa navigation, son index de recherche, son glossaire et sa bibliographie avec les fiches disponibles. Le module de statistiques emporte les fonctions de calcul des probabilités dont ses tests ont besoin.

Pour lire sans serveur, une autre commande fabrique un seul fichier HTML pour les cinq domaines, avec les polices, les vidéos, les sous-titres et les illustrations intégrés. Les publications externes restent accessibles en ligne.

```sh
npm ci
npm run hors-ligne -- ../Maths-statistiques-IA.html
```

## Vérifier et contribuer

Les calculs et les exports se testent avec Node seul. Les contrôles dans le navigateur utilisent les dépendances de développement et Chromium. Laisser le serveur HTTP ouvert dans un autre terminal pendant le contrôle de navigation.

```sh
npm test
npm ci
npx playwright install chromium
npm run navigation
npm run verifier-hors-ligne -- ../Maths-statistiques-IA.html
```

La variable `SITE` accepte une autre racine HTTP avec barre finale. `CHROMIUM` peut désigner un exécutable déjà installé. Le test hors ligne demande un navigateur avec lecture MP4/H.264. La commande `npm run films` régénère les deux MP4 avec Chromium et FFmpeg doté de libx264. Revoir les pistes WebVTT si la chronologie change.

- `domaines/repertoire.mjs` définit les domaines, les groupes et l’ordre des fiches. Un identifiant publié reste stable.
- Chaque module exporte `fiches`, `glossaire` et `sources`. Une fiche déclare sa question, son résumé, une formule, les étapes, les limites, le fait documenté, les références et un atelier dont `calcul` reçoit les valeurs et rend les résultats, la lecture et la figure. Utiliser des exemples fictifs ou des données publiques sourcées.
- `domaines/notions.mjs` et `assets/catalogue.mjs` regroupent les définitions transversales, les synonymes et les associations. Vérifier les homonymes, les abréviations, les cas impossibles et les frontières numériques.
- `assets/site.mjs`, `vues.mjs`, `chemins.mjs` et `atelier.mjs` gèrent le parcours, les liens, le rendu et la saisie. Les figures proviennent de valeurs numériques contrôlées. Ne jamais injecter de texte de saisie brut dans un SVG ou un tableau.
- `tests/` contient les cas numériques, les essais de navigation, la validation des exportations et les contrôles d’affichage. Avant publication, compléter ces essais par une relecture scientifique et des essais avec des lecteurs sur leurs propres appareils.

Voir [le registre des ressources](REGISTRE.md) et [la licence du dépôt](LICENSE).
