# Atelier 3D — retours utilisateurs du 10 décembre 2026

## Comportements livrés

| Demande | Réponse |
|---|---|
| 1. Transparence d’une pièce | Clic droit, Rendre transparent, Rétablir l’opacité, Rétablir toutes les pièces. Matériaux clonés uniquement pour les pièces concernées ; originaux intacts. Les clics de placement traversent une pièce transparente. |
| 2. Plein écran | Même Canvas et même caméra, circuit et lecture conservés, commandes de navigation accessibles. Repli dans la page si l’API native est indisponible. Échap revient à l’atelier. |
| 3. Vue au lancement | Aucun recentrage sur changement de taille ou de position de la pièce mobile. Une commande explicite capture le cadrage à l’instant courant. |
| 4–5. Commandes dans la vue | Quatre boutons à icône de 44 px, noms accessibles et infobulles, en haut à gauche. Orienter en bas à gauche. Même matériau translucide, couleur et élévation pour ces commandes et Orienter. |
| 6. Partage | La case prépare le fichier existant automatiquement. État de dépôt/vérification visible ; bouton de relance seulement après échec. Choix de partage placé avant l’accord final lié au contenu. |
| 7. Démonstration indépendante | Export/import .sensorstudio : GLB interne autonome, WorkshopConfig complet et instant de lecture. Aucun dossier serveur nécessaire. |
| 8. Réouverture | Conservation locale facultative par empreinte. Sinon récupération du fichier déjà joint au dossier par l’API privée existante, avec contrôle d’empreinte. |
| 9. Onboarding | Bulle d’exploration dans la scène ; zoom et déplacement visibles immédiatement, avec flèches et variantes souris/tactile. Correction du surlignage dans un panneau fixe dont le body a une hauteur de contenu nulle. |

Le fonctionnement de transparence reprend la commande contextuelle d’apparence rencontrée dans les outils CAO : [Autodesk Fusion, opacité d’un corps](https://www.autodesk.com/support/technical/article/caas/sfdcarticles/sfdcarticles/How-to-adjust-the-opacity-of-a-body-in-Fusion-360.html) et [SOLIDWORKS, affichage des assemblages](https://help.solidworks.com/2020/english/SolidWorks/sldworks/c_Controlling_the_Display_of_Assemblies.htm?format=P&value=).

## Conservation et limites

Le problème initial vient de la séparation entre configuration enregistrée (positions, supports, mouvement, référence du fichier) et octets du fichier, auparavant disponibles seulement dans l’onglet du parcours client. Un montage JSON seul ne peut donc pas rétablir la géométrie.

Le nouveau conteneur conserve la géométrie GLB issue de l’import, y compris d’un STEP. Ce n’est pas un export STEP CAO : il permet de retrouver et modifier la démonstration dans Sensor Studio. Format non compressé et borné, sans ressources externes ; validation du montage, des dimensions, de la géométrie et du SHA-256 avant remplacement. Les clips restent dans le GLB et leurs références sont réenregistrées au chargement.

La conservation dans le navigateur est explicite et distincte du partage. Elle ne constitue pas une sauvegarde indépendante du navigateur. Les anciens projets sans fichier conservé localement ou effectivement joint demandent toujours le fichier d’origine. La transparence reste un réglage d’affichage de la session ; les calculs mécaniques et magnétiques ne changent pas.

Aucun changement de schéma, de droits d’accès, de règles de confidentialité ou de moteur physique. Le téléchargement distant réutilise l’accès privé existant ; aucune URL publique n’est créée.

## Vérification

- Tests de fichier réel : aller-retour du modèle, des positions exactes et du temps après effacement de la mémoire, refus des fichiers tronqués/modifiés, démonstration sans modèle.
- Tests de caméra : position, rotation et cible conservées pendant lecture et redimensionnement ; commande explicite encore fonctionnelle.
- Tests de partage : la case déclenche un seul dépôt des octets importés, avec nom GLB correct pour un STEP ; aucune étape de dépôt supplémentaire.
- Tests de reprise distante : seules les pièces effectivement transférées avec empreinte correspondante sont lues ; accès refusé ou octets invalides ne produisent aucun modèle utilisable.
- Tests de plein écran : Canvas conservé, reste de la page inerte, Échap rétablit l’accès sans fermer l’atelier.
- Tests du guide : surlignage de toute la scène dans un panneau fixe et commandes affichées sans dépliant.
- Navigateur local, français et allemand, ordinateur et largeur 390 px : transparence/restauration, cadrages, plein écran et retour, guide. Export .sensorstudio puis import par le sélecteur de fichiers, conservation locale et rechargement complet : modèle restauré sans réimportation.
- Les échanges serveur sont simulés dans les tests de partage ; aucun projet client n’a été envoyé pour cette vérification.
- Contrôles de charte : aucune nouvelle occurrence ; restent les six couleurs préexistantes autorisées (matériaux et meta) et six occurrences dans des primitives UI préexistantes hors périmètre.

Résultat final : `bun test tests/` — **2 793 réussis, 1 ignoré, 0 échec**, 224 fichiers (556 s). Le test ignoré préexistant concerne les clics Blender sur le capuchon noir. Vérification TypeScript (`tsgo --noEmit`), compilation de production après l’ajustement de contraste et `git diff --check` réussis.

Dernier contrôle visuel : les cinq boutons de vue/plein écran et Orienter ont les mêmes valeurs calculées de fond, couleur, flou et ombre. En plein écran à 390 × 844 px, le circuit reste en haut à droite et ne recouvre pas la commande de lecture en bas. Aucune erreur dans la console du navigateur de vérification.
