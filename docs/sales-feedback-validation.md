# Retours de la démonstration Sales — 2 décembre 2026

## Confidentialité : première version à valider par Standex

Le badge « Partage protégé par votre accord » décrit un contrôle existant, sans
revendiquer de certification ou de garantie absolue de sécurité. Le dialogue
est partagé par les parcours capteur et niveau.

Les textes de référence sont dans `project-privacy-notice.tsx` et traduits dans
les huit langues. Ils couvrent l’accord explicite lié au contenu relu, le choix
séparé du transfert des modèles 3D, l’envoi aux équipes techniques et commerciales
Standex et le blocage des transferts confidentiels quand un NDA demandé n’est
pas encore vérifié. Le dialogue n’affirme pas que toute interaction préalable
est locale : l’aide à l’identité projet dispose de son information distincte.

À faire valider par la direction avant diffusion client : rédaction, périmètre
des destinataires, rôle des prestataires et contact à proposer pour les demandes.
À documenter avant toute promesse supplémentaire : hébergement et régions,
chiffrement réellement configuré, durées de conservation, suppression, sous-traitants,
réutilisation éventuelle et engagements contractuels. Aucune affirmation RGPD,
ISO ou hébergement allemand/européen n’a été ajoutée sans preuve.

## Données magnétiques et reprise CRM

Champ additif `magneticEnvironment` dans le dossier JSON existant :

```json
{
  "present": true,
  "sources": [
    { "kind": "motor", "distanceMm": 12.5, "description": "Moteur de porte" },
    { "kind": "steel", "distanceMm": 0, "description": "Support en acier" },
    { "kind": "pump", "distanceMm": null, "description": "Distance à mesurer" }
  ]
}
```

Types stables : `motor`, `pump`, `coil`, `magnet`, `steel`, `other`. Une source
peut être répétée pour des éléments distincts. La distance est le minimum entre
la source et le capteur pendant le mouvement, toujours en millimètres ; zéro
signifie contact et `null` signifie inconnue. Une case non cochée ne certifie
jamais l’absence de perturbations. Ses sources masquées restent un brouillon
local mais sont retirées du DTO envoyé et des exports.

Le champ suit `toClientDto` → snapshot de soumission → JSON de révision existant.
La reprise `parseServerSnapshot` et l’import JSON le conservent. La réponse
Environnement enrichie alimente la revue, le résumé technique et les pages du
PDF. Le PDF joint aussi le JSON exact. L’extraction du rapport anglais prend
les descriptions libres et conserve types/distances pour les outils internes.
Le schéma de stockage JSON existant n’exige aucune migration SQL. Une intégration
CRM externe qui utilise une liste de champs propre devra mapper ce nouveau champ ;
aucun compte CRM ni enregistrement client réel n’a été modifié pendant la recette.

Les observations ne modifient pas le calcul du champ. L’interface et le rapport
indiquent que l’effet de ces éléments nécessite une vérification du montage réel.

## Guides et recette

Les clés de première visite sont `standex.workshop-guide.sensor.v1`, `.level.v1`
et `.model.v1` (préfixe partagé). Elles ne contiennent aucune donnée projet.
L’aide du modèle s’ouvre uniquement après chargement effectif de la géométrie,
après fermeture du premier guide si nécessaire. Les démos utilisent ce même
chemin. Les guides sont réouvrables sans réinitialiser les paramètres.

Recette locale : première ouverture, fermeture, saut d’étape, retour arrière,
réouverture, rappel après chargement, navigation clavier et retour de focus.
Formats inspectés : 320×568, 390×844, 667×375, 768×1024, 1366×768 et 1920×1080 ;
traductions françaises et allemandes à l’écran, huit langues contrôlées par tests.
Le contenu défile indépendamment des boutons dans les fenêtres de faible hauteur.
Sur mobile, la barre du configurateur niveau reste visible au défilement, sur
un fond opaque ; le déplacement du focus au clavier ne fait pas remonter cette
barre sous l’en-tête.

Les tests vérifient les distances distinctes, zéro/inconnu, retrait d’une source
dupliquée, rejet des valeurs invalides, reprise des dossiers anciens, empreinte
de consentement après modification, rapport lisible et données exportées.
Un PDF réel de trois pages a été généré et inspecté page par page. Son fichier
joint `dossier-complet.json` a été extrait : types, descriptions et distances
`12.5`, `0` et `null` correspondent exactement à la saisie de recette.
Les parcours premier lancement/réouverture sont aussi vérifiés avec un stockage
qui autorise la lecture mais refuse l’écriture.

Validation finale : `bun test tests/` — 2 733 réussis, 1 ignoré (test Blender
préexistant), aucun échec sur 208 fichiers. Contrôle TypeScript et build réussis.
Les quatre contrôles de charte ne trouvent aucune nouvelle occurrence dans les
lignes ajoutées ; les occurrences préexistantes hors changement restent inchangées.
