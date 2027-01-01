# Registre des ressources

## Ressources Fenohasina

| Ressource | Provenance et version | Usage et conditions |
| --- | --- | --- |
| Socle visuel | [Thot586/fenohasina-socle](https://github.com/Thot586/fenohasina-socle/tree/1bff98a0d9e4c8c87c5e56d714ae8916993411ea), version 0.14.1 | Copie existante vérifiée dans `vendor/socle/`. Jetons, base, registre luxe jour et nuit, barre, écran, mots et pictogrammes. Les pictogrammes du village sont réservés. |
| Illustrations | [Thot586/fenohasina-pieces](https://github.com/Thot586/fenohasina-pieces/tree/462ebe71a9fede3cbc027a39ac662c715c6be468), sélection exportée par `prendre.py` | 14 WebP détourés dans `illustrations/`. Les descriptions, noms et empreintes d’origine figurent dans `pieces.json`. Les cartes ont déjà un libellé complet et les images y ont un texte de remplacement vide pour éviter une répétition. |
| Petites images affichées | Réduction locale des 14 illustrations ci-dessus par `outils/petites-images.py` (Pillow, 480 × 480, transparence gardée) | `illustrations/petites/`. La page, la copie autonome et l’export chargent ces fichiers. Les originaux et `pieces.json` servent au contrôle d’empreinte. Mêmes conditions que les illustrations. |
| Calcul des deux distributions | [Thot586/Statistiques](https://github.com/Thot586/Statistiques/blob/707a2114a6d5de207e9851921c6e004ebf300001/taille_effet.html) | Adaptation de l’outil du Dr FENOHASINA. Chevauchement des deux normales, saisie des groupes et conservation du lien d’origine. Licence du dépôt CC BY-NC-SA 4.0. |

Les deux premières ressources appartiennent à l’écosystème Fenohasina. Leur usage ici est demandé par le propriétaire du projet. Les dépôts de création et les modèles 3D ne sont pas inclus. Aucune licence générale supplémentaire n’est présumée pour leurs ressources.

### Polices réduites aux graisses 400 à 700

Le socle a retiré les graisses 100 à 399 et 701 à 900. Les caractères et les hauteurs de ligne ne changent pas.

- **Jost Variable** par [The Jost Project Authors](https://github.com/indestructible-type/Jost), copyright 2020. Latin et latin étendu via `@fontsource-variable/jost` 5.3.0. [SIL Open Font License 1.1](vendor/socle/polices/LICENCE-jost.txt).
- **Atkinson Hyperlegible Next Variable** par [The Atkinson Hyperlegible Next Project Authors](https://github.com/googlefonts/atkinson-hyperlegible-next), via `@fontsource-variable/atkinson-hyperlegible-next` 5.3.0. [SIL Open Font License 1.1](vendor/socle/polices/LICENCE-atkinson-hyperlegible-next.txt).

## Créations du guide

Les nouvelles ressources sont produites pour ce projet sous la licence du dépôt, sous réserve des éléments préexistants. La bibliographie de chaque fiche donne ses sources scientifiques. Les renvois vers des publications ne transfèrent aucun droit sur celles-ci.

| Ressource | Emploi et vérification |
| --- | --- |
| Accueil, choix par situation et recherche | Le lecteur choisit une méthode par sa question ou son nom. Vérifier la lisibilité des six choix, la navigation clavier et le retour depuis une définition. |
| Fiches et glossaire commun | Les calculs vivent dans les domaines. Les renvois sont filtrés à l’export. Vérifier les alias, les identifiants, les cas limites et les références dans les tests Node. |
| Figures SVG et tableaux | Les valeurs, titres et repères sont calculés localement. Les reproductions de la série d’Anscombe sont liées à la référence de 1973 dans la fiche de corrélation. Vérifier les valeurs, le cadrage des textes, les contrastes et l’impression. |
| Prévalence et VPP | `films/prevalence.mp4` et piste française `.vtt`. Comparer les vrais et faux positifs pour deux populations fictives à sensibilité et spécificité fixées. |
| Biais et variance | `films/biais-variance.mp4` et piste française `.vtt`. Faire varier la part de la moyenne retenue et repérer le minimum de la perte attendue de cet exemple. |

Les films durent 16 secondes, sans son ni démarrage automatique. Les plans sont calculés avec le script `outils/films.cjs`. Une description textuelle accompagne chaque film. Le test hors ligne vérifie le chargement, la durée, la lecture et les pistes de texte.

## Entretien dans le dépôt source

```sh
python3 ../fenohasina-socle/outils/verifie.py .
python3 ../fenohasina-pieces/prendre.py --verifie illustrations
python3 ../fenohasina-socle/outils/colonnes.py http://127.0.0.1:8000/
```

Le contrôle des colonnes retire les paramètres d’URL. Le parcours de `tests/navigation.cjs` ajoute explicitement les cinq domaines et chacune des fiches.
