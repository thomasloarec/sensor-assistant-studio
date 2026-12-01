# Recette des retours niveau — 1er décembre 2026

## Corrections

| Retour | Comportement corrigé |
| --- | --- |
| 1 | Industrie propose « Autre », confirmé explicitement, avec routage géographique par défaut. |
| 2 | Réinitialiser ma recherche efface réponses, réglages, demande de personnalisation et préférences techniques. L'identité et les coordonnées du dossier ouvert restent conservées. |
| 3, 6 | Valeurs animées à décimales fixes, chiffres tabulaires et largeur réservée ; unités stables. La précision des champs éditables est conservée. |
| 4 | Le seuil LS03 est la position horizontale du flotteur. Fixation, repère de hauteur et signal utilisent le même seuil. |
| 5 | La précision et la sortie électrique déjà saisies sont conservées pour les ingénieurs. Aucun nouveau champ obligatoire ; CTA vers Avec Standex. |
| 7 | Encarts avec titre, liste espacée, marges et actions regroupées ; même présentation pour les réserves. |
| 8 | Erreurs de niveaux placées avant la question sur les vaguelettes. |
| 9, 10 | Sans aperçu possible, message et action au centre. Revoir avec Standex ouvre directement la revue sans modifier la demande. La hauteur de cinq mètres reste conservée. |
| 11 | Champ facultatif de pression/vide avec valeur et unité, uniquement lorsque la cuve est sous pression/vide. Conservé à la reprise et dans les données communes à la revue et au PDF. |
| 12 | Deux seuils latéraux réalisables donnent deux illustrations LS03, avec réserves visibles pour pression, matériaux et immersion. Finition DK/DL/GZ retirée du choix utilisateur. |
| 13, 14 | Les réserves de nettoyage, viscosité et certifications proposent une revue Standex, pas une correction obligatoire du besoin. |
| 15 | Une demande de commande directe de moteur conserve la démonstration de détection ; l'avertissement électrique et la revue restent nécessaires. |

## Vérification

- Régression LS03 : seuil 180 mm, flotteur horizontal au seuil, signal inactif juste avant et actif au seuil/après.
- Tests d'interface : réinitialisation, erreurs avant vaguelettes, navigation directe, conservation des contraintes, pression facultative, deux LS03 latéraux et option Autre.
- Reprise/export : ancien schéma sans pression toujours accepté ; pression présente dans les faits communs à l'écran et au PDF.
- Contrôle visuel dans Chrome : LS03 à 18 cm, alerte centrale pour une cuve de cinq mètres, texte de précision et mesures continues stabilisées.
- Navigation vers la revue vérifiée dans les tests des composants réels. La route locale complète reste derrière l'authentification ; l'aperçu Vite isolé ne charge pas les modules serveur de la revue. Aucun projet envoyé à Standex.

## Mise en ligne

Appliquer `20261201120000_other_industry.sql` avant de publier le formulaire qui propose Other. Cette migration ajoute un libellé et ne modifie aucun droit ni aucune attribution existante. Les tests SQL vérifient son acceptation et le routage géographique.

La démonstration du flotteur ne qualifie ni une référence commerciale, ni sa tenue chimique/pression, ni sa précision, ni une fonction de sécurité.
