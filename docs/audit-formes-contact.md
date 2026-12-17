# Sensor Studio · audit des formes de contact

17 décembre 2026 · Périmètre du catalogue de Sensor Studio

## Constats et décisions

La recherche s’appuyait sur la géométrie, le montage et les caractéristiques électriques sans vérifier la fonction du contact. Le catalogue utilisait surtout un indicateur d’éligibilité au calcul. L’atelier traitait l’inverseur comme un cas propre au MK01. Le projet ne disposait pas d’un choix de forme indépendant de la sensibilité magnétique.

Les 29 fiches MK initiales et les six fiches individuelles MK06 de [public/datasheets](../public/datasheets) ont été relues, y compris les plans et les tableaux en image. Le catalogue actif couvre 36 configurations commerciales et 69 combinaisons de capteur et de forme. La taille 10 du MK06 reste lisible pour les projets existants. Les dessins de connexion, les codes de modèle et les tableaux de commande propres à chaque taille priment sur un glossaire générique A/B/C ou sur une courbe d’endurance commune. La lettre d’une **classe de sensibilité** ne détermine jamais la forme du contact.

| Forme | Désignation | Au repos | À la détection |
| --- | --- | --- | --- |
| A · 1A | Normalement ouvert (NO) | Ouvert | Fermé |
| B · 1B | Normalement fermé (NC, aussi NF en français) | Fermé | Ouvert |
| C · 1C | Inverseur SPDT | COM relié à NC | COM relié à NO |

Un inverseur comporte deux voies. Les deux voies ne sont jamais présentées comme deux variantes indépendantes NO et NC du capteur. En cas de réponse inconnue ou indisponible, aucune lampe n’est allumée.

## Relevé des fiches du projet

Les liens pointent sur les PDF conservés avec le logiciel. La colonne « Formes » donne les choix proposés dans Sensor Studio.

| Fiche | Formes | Élément retenu |
| --- | --- | --- |
| [MK01](../public/datasheets/MK01.pdf) | **C uniquement** | Règle produit confirmée pour Sensor Studio. Montage à trois bornes p. 2, modèle 90 uniquement. Voir la divergence ci-dessous. |
| [MK02](../public/datasheets/MK02.pdf) | A, B, C | Tableau de commande p. 1. Détecteur de métal ferreux avec aimant intégré. L’activation par aimant externe reste hors modèle. |
| [MK03](../public/datasheets/MK03.pdf), [MK04](../public/datasheets/MK04.pdf), [MK05](../public/datasheets/MK05.pdf) | A, B, C | Tableau de commande p. 1 de chaque fiche. |
| [MK06](../public/datasheets/MK06.pdf) | A pour les tailles 4, 5, 6, 7 et 8. C pour la taille 8 uniquement. | La fiche individuelle du MK06-8-H confirme le modèle 90, l’inverseur et le brochage. Voir le relevé ci-dessous. |
| [MK07](../public/datasheets/MK07.pdf) | A, B | Tableau de commande p. 1. L’essai du 1C90 p. 3 ne suffit pas pour ajouter C. |
| MK11 [inox](../public/datasheets/MK11-Stainless.pdf), [plastique](../public/datasheets/MK11-Plastic.pdf), [laiton](../public/datasheets/MK11-Brass.pdf) | A, B, C | Tableau de commande p. 1 de chaque fiche. Variantes inox M5 et M8, plastique M8 et laiton M6. |
| [MK13](../public/datasheets/MK13.pdf), [MK14](../public/datasheets/MK14.pdf) | A, B, C | Tableau de commande p. 1. |
| [MK15](../public/datasheets/MK15.pdf) | A, B | Dessins p. 1. Hauteur de 2,5 mm pour A et de 3,75 mm pour B. Longueur hors tout de 19,5 mm. |
| [MK16](../public/datasheets/MK16.pdf), [MK17](../public/datasheets/MK17.pdf) | A | Modèles 1A87 et 1A80. |
| [MK18](../public/datasheets/MK18.pdf) | A | Tableau de commande p. 1. |
| [MK20/1](../public/datasheets/MK20_1.pdf), [MK20/2](../public/datasheets/MK20_2.pdf) | A | Modèle 1A80 pour le premier. Schéma NO p. 2 pour le second, corroboré par la [fiche publique MK20/2](https://standexdetect.com/products/sensors/proximity-sensors/mk20-2). |
| [MK21](../public/datasheets/MK21.pdf), [MK21PR](../public/datasheets/MK21PR.pdf) | A, B, C | Tableau de commande p. 1 de chaque fiche. |
| [MK22](../public/datasheets/MK22.pdf) | A | Modèle 1A35. |
| [MK24](../public/datasheets/MK24.pdf) | A, B | Dessins p. 1, connexions J. Encombrement de 5,5 mm et hauteur de 1,6 mm en A, contre 7 mm et 2,5 mm en B. |
| [MK26](../public/datasheets/MK26.pdf), [MK27](../public/datasheets/MK27.pdf) | A, B, C | Tableau de commande p. 1 de chaque fiche. |
| [MK30](../public/datasheets/MK30.pdf), [MK31](../public/datasheets/MK31.pdf) | A | Modèle 1A85 pour le premier. Schéma NO p. 2 pour le second, corroboré par la [fiche publique MK31](https://standexdetect.com/products/reed-switches/mk31/). |
| [MK36](../public/datasheets/MK36.pdf) | A | Modèle 1A p. 1. |
| [MK37](../public/datasheets/MK37.pdf) | A, B | Modèles 1A et 1B p. 1, lus sur le plan. |
| [MK38](../public/datasheets/MK38.pdf) | A, B, C | Modèles 1A66B et 1A85C pour A, 1B90C pour B, 1C90C pour C, p. 1. |

## Références individuelles MK06

Le nombre entre les deux tirets indique la taille. Pour le NO, B désigne la sensibilité magnétique. Les autres sensibilités NO restent disponibles avec la fiche de série. La référence SPDT proposée est MK06-8-H. Le schéma de face, broches vers le bas, montre de gauche à droite NO, NC, COM. L’écart entre NO et NC est de 2,54 mm et celui entre NO et COM de 20,32 mm. Le modèle 3D, la vue de face et les STEP simplifiés utilisent les mêmes positions nominales.

| Fiche, page 1 | Forme | Broches | Entraxe extérieur | Tension commutée max. | Courant commuté max. | Courant traversant max. |
| --- | --- | --- | --- | --- | --- | --- |
| [MK06-4-B](../public/datasheets/MK06-4-B.pdf) | A | 2 | 10,16 mm | 170 V | 0,5 A | 0,5 A |
| [MK06-5-B](../public/datasheets/MK06-5-B.pdf) | A | 2 | 12,70 mm | 200 V | 0,4 A | 0,5 A |
| [MK06-6-B](../public/datasheets/MK06-6-B.pdf) | A | 2 | 15,24 mm | 200 V | 0,4 A | 0,5 A |
| [MK06-7-B](../public/datasheets/MK06-7-B.pdf) | A | 2 | 17,78 mm | 180 V | 0,5 A | 1,5 A |
| [MK06-8-B](../public/datasheets/MK06-8-B.pdf) | A | 2 | 20,32 mm | 180 V | 0,5 A | 1 A |
| [MK06-8-H](../public/datasheets/MK06-8-H.pdf) | C | 3 | 20,32 mm | 175 V | 0,5 A | 1 A |

Les six fiches indiquent 10 W maximum et une température ambiante de −20 à +85 °C. Respecter les limites simultanément. La fiche de gamme indique +130 °C et 1,25 A de courant traversant pour le modèle 66. Les données individuelles priment pour les six références décrites ici. La fiche de série reste la source pour les autres sensibilités. La classe H correspond à l’intervalle de 15 à 20 AT dans le glossaire de gamme, p. 2. Les distances du NO ne sont jamais reprises pour le SPDT.

## Divergences et limites

- **MK01**. La fiche locale mentionne plusieurs modèles et la [page de série Standex](https://standexdetect.com/products/reed-switches/mk01/) décrit une offre plus large. La consigne produit du 17 décembre 2026 fixe la gamme de Sensor Studio à C uniquement, y compris à la reprise d’un dossier. Les caractéristiques du modèle 66 ont été écartées pour ce produit.
- La [page de série MK06](https://standexdetect.com/products/reed-switches/mk06/) mentionne le NO. Le dessin du [MK06-8-H](../public/datasheets/MK06-8-H.pdf) établit directement la forme C. La taille 10 est conservée à la réouverture et écartée des nouvelles sélections.
- Pour le MK07, la [page publique](https://standexdetect.com/products/sensors/proximity-sensors/mk07) inclut aussi C. Le périmètre confirmé suit le tableau de commande du projet, A et B uniquement.
- **MK15 et MK24**. Les dessins établissent deux enveloppes. Les pages de série [MK15](https://standexdetect.com/products/reed-switches/mk15/) et [MK24](https://standexdetect.com/products/reed-switches/mk24/) confirment A et B. Les limites électriques propres à B ne sont pas établies par ces fiches. Elles restent à confirmer. Les identifiants internes `MK15-NC` et `MK24-B-J` servent à distinguer les géométries, sans valeur de référence de commande.
- **Reed pédagogique et sur mesure**. Ces deux éléments sans fiche commerciale servent respectivement à illustrer A et à exprimer un souhait A, B ou C. Aucun résultat de qualification n’en est déduit.

## Règles d’utilisation et de vérification

1. La [matrice de contacts](../src/lib/standex/contact-forms.ts) alimente catalogue, recherche, atelier et dossier. La recherche suggère par défaut des produits disposant d’une forme A. Une demande explicite et univoque de B ou C restreint les propositions aux produits compatibles. Le catalogue complet reste accessible. Les filtres mécaniques et les réserves métier continuent à s’appliquer.
2. Sur un produit à plusieurs formes, l’atelier coche la forme du circuit dès l’ouverture. Il reprend le choix enregistré ou la demande confirmée, puis NO par défaut. L’utilisateur peut modifier ce choix. La validation enregistre la forme affichée, même sans clic sur le sélecteur. Un brouillon sans choix reste inchangé à la simple ouverture. Une référence à forme unique impose cette forme.
3. Le circuit et les lames partagent une même réponse magnétique illustrative. Une inversion NC change la lecture électrique. Elle ne modifie ni la détection magnétique, ni le calcul des zones. Les formes B et C ne récupèrent pas de distances de commutation ou de verdict de qualification réservés à A. Les conducteurs dessinés sont symboliques.
4. Le champ `workshop.contactForm` accompagne le projet, les fichiers de reprise et l’instantané transmis à Standex. Les anciens dossiers sans champ sont acceptés. Une forme unique ou un modèle explicite permet de retrouver la forme. Un choix incompatible est rejeté à l’import.
5. Les tests [métier](../tests/contact-forms.test.ts) et [interface](../tests/contact-forms-ui.test.tsx) couvrent les références et les états électriques. Le [parcours du questionnaire](../tests/questionnaire-render.test.tsx) et les [tests SQL locaux](../tests/customer-email-access-sql.test.ts) contrôlent la continuité jusqu’à la relecture du dossier. Les essais utilisent des données fictives.

## Essai d’un montage importé

Les zones représentent les positions du **centre magnétique estimé**. Le bord du boîtier peut recouvrir une zone à l’écran alors que le centre est en dehors, notamment si les faces de fixation sont décalées en profondeur. L’atelier conserve les positions enregistrées.

| Position simulée | NO | NC | SPDT |
| --- | --- | --- | --- |
| Aimant détecté | Fermé | Ouvert | COM–NO |
| Aimant non détecté | Ouvert | Fermé | COM–NC |
| Simulation indisponible | Grisé | Grisé | Aucune branche allumée |

La limite de calcul du profil C1 % est de 60 mm autour du centre du reed. Dans un montage chargé et animé, le dépassement de cette limite ne suffit pas à lui seul à établir le repos. Après les contrôles mécaniques, l’atelier majore le champ sur les deux lames à partir de la polarisation, du volume et de l’encombrement de la source modélisée. Il affiche le repos si cette borne reste strictement inférieure au seuil illustré. La réponse numérique reste absente hors domaine. Aucun seuil de relâchement ni distance de commutation ne sont déduits.

Le [test de la fenêtre](../tests/workshop-align-time-2026-10-26.test.tsx) vérifie la cohérence entre la scène et le schéma. Les [essais STEP](../tests/machine-step.test.ts) couvrent le passage de la limite et le retour. Les [contrôles des limites](../tests/workshop-imported-contacts.test.ts) couvrent les aimants du catalogue et les positions indisponibles.
