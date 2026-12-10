# Atelier 3D — reprise, chargement et guide Affichage

## Corrections

- Échap quitte le plein écran de la scène et rend les menus de l’atelier accessibles, sans fermer son panneau ni recréer le Canvas. Le cas où le navigateur quitte le plein écran avant de transmettre la touche est couvert.
- Le bloc blanc était le résumé « Enregistrer / ouvrir », dont le texte héritait d’une couleur incompatible avec son fond. La surface et le texte utilisent désormais les jetons du contexte sombre. Cette commande se trouve en tête du menu gauche. Les modèles de démonstration restent accessibles par le menu supérieur ; le doublon gauche est retiré.
- Un import affiche le nom du fichier, les étapes effectivement atteintes, le temps écoulé et une commande d’annulation. Le travailleur STEP signale la fin de conversion avant l’assemblage du GLB. Aucun pourcentage artificiel n’est attribué à la conversion native. L’annulation et les limites existantes sont conservées.
- Le parcours Position comporte cinq étapes avec « Atelier 3D ». Un retour direct est également proposé en tête de Résultat. Un montage déjà enregistré peut être rouvert même si le questionnaire est incomplet, en conservant les réserves du résultat et les contrôles des nouveaux essais. Le parcours Niveau garde ses quatre étapes.
- L’étape 5/8 du guide ciblait une classe partagée avec Orienter. Elle cible maintenant explicitement Affichage, ouvre ses options et place la bulle auprès du menu entier. À la sortie, l’état d’ouverture antérieur est rétabli ; les choix de visibilité restent appliqués.

## Enregistrement pour une démonstration

En haut du menu gauche : **Enregistrer / ouvrir → Enregistrer la démonstration**.
Le fichier local **.sensorstudio** contient le modèle GLB utilisé dans l’atelier, le capteur, l’aimant, leurs positions, le mouvement et l’instant de lecture. **Ouvrir une démonstration** permet de le reprendre, sans soumettre de projet à Standex. Ce format de session n’est pas un export CAO STEP paramétrique. Cette fonction existait déjà ; cette correction la rend visible et accessible.

## Vérification

- Régression de navigation sur le véritable DesignSpace : reprise d’un dossier sans questionnaire, ouverture depuis le menu, confirmation vers Résultat, retour direct puis retour par l’étape Atelier, même instance de scène et même modèle. Seul le rendu WebGL est remplacé dans ce test.
- Tests plein écran natif simulé et de repli, y compris les deux ordres d’événements Échap/fullscreenchange ; même Canvas et menus réactivés.
- Progression STEP/GLB : transitions réelles, affichage de 45 secondes sans faux avancement pendant la conversion, annulation et nettoyage du compteur.
- Guide Affichage initialement ouvert ou fermé : bonne cible malgré Orienter, surbrillance du menu entier, bulle voisine, restauration de l’ouverture et conservation des cases modifiées.
- Navigateur local, 1280 × 720 : Enregistrer / ouvrir lisible en haut à gauche ; import effectif de public/step/MK04.step, indicateur présent puis modèle affiché ; guide 5/8 avec options ouvertes et bulle à gauche à 12 px ; fermeture du guide refermant le menu ; Échap rétablissant l’atelier après plein écran.
- Le parcours complet soumis au contrôle d’accès est couvert par le test d’intégration, pas par une session authentifiée dans le navigateur local. Le redimensionnement demandé à l’outil de navigateur est resté à 1280 × 720 ; aucune recette visuelle mobile n’est revendiquée.
- Traductions ajoutées dans les huit langues. Les scans de charte ne créent aucun nouvel écart ; les six couleurs historiques (métadonnée et matériaux 3D) et six occurrences des primitives UI non migrées sont inchangées.

Résultats finaux : **2 799 tests réussis, 1 ignoré (recette Blender réelle), 0 échec**, sur 226 fichiers, avec `bun test tests/ --timeout 30000`. Le typage `tsgo --noEmit`, la compilation de production et `git diff --check` passent. Les tests de positionnement fixent puis restaurent leur taille d’écran pour rester indépendants des scénarios mobiles précédents.
