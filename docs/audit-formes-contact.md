# Sensor Studio · audit des formes de contact

17 décembre 2026 · Périmètre du catalogue de Sensor Studio

## Constats et décisions

La recherche s’appuyait sur la géométrie, le montage et les caractéristiques électriques sans vérifier la fonction du contact. Le catalogue utilisait surtout un indicateur d’éligibilité au calcul. L’atelier traitait l’inverseur comme un cas propre au MK01. Le projet ne disposait pas d’un choix de forme indépendant de la sensibilité magnétique.

Les 29 fiches MK de [public/datasheets](../public/datasheets) ont été relues, y compris les plans et les tableaux en image. Elles couvrent 37 configurations géométriques après ajout des deux boîtiers NC. Les dessins de connexion, les codes de modèle et les tableaux de commande propres à chaque taille priment sur un glossaire générique A/B/C ou sur une courbe d’endurance commune. La lettre d’une **classe de sensibilité** ne détermine jamais la forme du contact.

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
| [MK06](../public/datasheets/MK06.pdf) | A pour les tailles 4, 5, 6, 7, 8 et 10. C pour la taille 8 uniquement. | Modèle 90 en taille 8 p. 1, classes H/I/K associées à C p. 2 et 1C90 p. 3. Brochage et disponibilité à confirmer. |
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

## Divergences et limites

- **MK01**. La fiche locale mentionne plusieurs modèles et la [page de série Standex](https://standexdetect.com/products/reed-switches/mk01/) décrit une offre plus large. La consigne produit du 17 décembre 2026 fixe la gamme de Sensor Studio à C uniquement, y compris à la reprise d’un dossier. Les caractéristiques du modèle 66 ont été écartées pour ce produit.
- **MK06**. La [page de série Standex](https://standexdetect.com/products/reed-switches/mk06/) indique 1A. La possibilité SPDT en taille 8 est issue du PDF du projet. Elle est signalée comme restant à confirmer. Le plan du modèle NO ne permet pas de déduire le brochage de l’inverseur.
- **MK07**. La [page publique](https://standexdetect.com/products/sensors/proximity-sensors/mk07) inclut aussi C. Le périmètre retenu suit le tableau de commande du projet, A et B.
- **MK15 et MK24**. Les dessins établissent deux enveloppes. Les pages de série [MK15](https://standexdetect.com/products/reed-switches/mk15/) et [MK24](https://standexdetect.com/products/reed-switches/mk24/) confirment A et B. Les limites électriques propres à B ne sont pas établies par ces fiches. Elles restent à confirmer. Les identifiants internes `MK15-NC` et `MK24-B-J` servent à distinguer les géométries, sans valeur de référence de commande.
- **Reed pédagogique et sur mesure**. Ces deux éléments sans fiche commerciale servent respectivement à illustrer A et à exprimer un souhait A, B ou C. Aucun résultat de qualification n’en est déduit.

## Règles d’utilisation et de vérification

1. La [matrice de contacts](../src/lib/standex/contact-forms.ts) alimente catalogue, recherche, atelier et dossier. La recherche suggère par défaut des produits disposant d’une forme A. Une demande explicite et univoque de B ou C restreint les propositions aux produits compatibles. Le catalogue complet reste accessible. Les filtres mécaniques et les réserves métier continuent à s’appliquer.
2. Sur un produit à plusieurs formes, l’atelier peut reprendre la demande confirmée. L’utilisateur peut la modifier. Sans choix établi, la vue emploie une convention NO signalée et le dossier indique « À préciser ». Sur une référence à forme unique, la forme est imposée.
3. Le circuit et les lames partagent une même réponse magnétique illustrative. Une inversion NC change la lecture électrique. Elle ne modifie ni la détection magnétique, ni le calcul des zones. Les formes B et C ne récupèrent pas de distances de commutation ou de verdict de qualification réservés à A. Les conducteurs dessinés sont symboliques.
4. Le champ `workshop.contactForm` accompagne le projet, les fichiers de reprise et l’instantané transmis à Standex. Les anciens dossiers sans champ sont acceptés. Une forme unique ou un modèle explicite permet de retrouver la forme. Un choix incompatible est rejeté à l’import.
5. Les tests [métier](../tests/contact-forms.test.ts) et [interface](../tests/contact-forms-ui.test.tsx) couvrent les références et les états électriques. Le [parcours du questionnaire](../tests/questionnaire-render.test.tsx) et les [tests SQL locaux](../tests/customer-email-access-sql.test.ts) contrôlent la continuité jusqu’à la relecture du dossier. Les essais utilisent des données fictives.
