# Atelier : superposition, fichiers et aide — 10 décembre 2026

## Vérification visuelle

Prévisualisation locale du véritable `MagneticWorkshop`, fenêtre 1280 × 720, capteur MK04 / aimant M04 puis modèle de démonstration Fenêtre ouvrante :

- Enregistrer / ouvrir est dans la barre d’import ; son menu est lisible, n’agrandit pas la barre et se referme à l’ouverture de l’aide.
- Plus de rangée contenant deux guides. Le bouton rond Aide de l’atelier est en bas de la colonne droite.
- Le champ de question accepte la saisie. Dans la prévisualisation locale sans connexion externe autorisée, l’indisponibilité conserve la question et Revoir le guide fonctionne.
- Le guide général a 8 étapes avant import ; son ouverture depuis l’aide avec un modèle chargé rassemble les 12 étapes. L’étape 8 explique les pièces mobiles. Le premier import présente toujours son introduction contextuelle.
- Affichage ouvre ses véritables options et positionne la bulle juste à côté.
- Aucune erreur console relevée lors du chargement du modèle de démonstration.

Contrôle ciblé de superposition avec les vrais composants `Canvas`, `Html` de Drei et `ModelImportProgress`, dans un montage local temporaire supprimé après vérification : l’étiquette centrale Aimant M04 / capteur MK04 est visible avant le chargement, puis intégralement recouverte par la carte. La lecture DOM au centre de l’étiquette confirme que l’élément au premier plan appartient au popup. Ce contrôle maintient volontairement la phase de conversion pour examiner la superposition ; il ne mesure pas un temps réel de conversion STEP. Les règles mobiles ont été conservées/adaptées dans le CSS ; cette vérification visuelle concerne le format de bureau.

## Assistant réel

Edge Function `workshop-help`, projet Sensor Studio, version 2, JWT vérifié. Questions synthétiques uniquement : déplacement de la vue et sauvegarde locale répondus correctement, en anglais/français. Une demande de certification ne prétend pas avoir analysé le fichier et renvoie la validation technique à Standex. Une langue reçue sous forme de tableau est rejetée avec HTTP 400.

Les tests de contrat couvrent les bornes, le consentement, les champs inconnus, les origines, le débit, les références autorisées, les refus et les erreurs fournisseur sans fuite de diagnostic. Les tests d’interface couvrent l’envoi explicite, l’abandon d’une réponse tardive, la confidentialité, le retour au guide et l’absence d’un second guide après fermeture du parcours combiné.

## Contrôles de livraison

La compilation et le contrôle TypeScript passent. Les quatre scans de charte ne signalent aucune nouvelle occurrence ; seules restent les exceptions préexistantes de la balise theme-color, des matériaux Three.js et des primitives shadcn non migrées. Le résultat de la suite complète est consigné dans la proposition de fusion.

## Correctif après retour utilisateur : contexte et lecture

La version 3 de `workshop-help` a été interrogée avec la question exacte « Comment je modifie l'aimant sans changer le capteur ? », avec `modelLoaded: false` puis `true`. Les deux appels HTTP 200 expliquent Caractéristiques de l’aimant, forme/fixation, matériau, dimensions et la conservation du capteur. Sans import, la réponse précise que le choix reste possible et cite les commandes de démonstration pour l’orientation ; avec import, elle distingue le positionnement dans Installation. Aucune source de guide artificielle n’est jointe. Les tests de contrat vérifient également que les commandes de montage sur une face et leurs sources ne sont pas proposées avant import.

Vérification locale du véritable composant `WorkshopHelp` à 1280 × 720, avec un transport temporaire simulant deux réponses longues : le début de chaque réponse est visible, aligné avec le haut du journal à moins d’un pixel. Après défilement manuel, fermeture et réouverture conservent la position (1 561 px dans ce scénario). Effacer remet le journal à zéro. Cette vérification utilise une réponse simulée pour le défilement ; les deux appels externes ci-dessus vérifient séparément le contenu réel. Le montage temporaire a été supprimé. Les tests d’interface couvrent ces mêmes transitions sans déplacer la page ni le dialogue.
