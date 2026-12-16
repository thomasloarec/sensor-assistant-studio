# Recette Azure du 16 décembre 2026 : suite des corrections

La recette Chrome sur l'URL de test Standex couvre 59 contrôles : 48 réussis,
7 en échec, 3 bloqués et 1 ajustement. Plusieurs contrôles en échec portent
sur le même défaut rejoué en position et en niveau.

## Corrections du code commun dans ce lot

| Point | Cause retrouvée | Correction et validation attendue |
|---|---|---|
| A05 - erreur d'envoi partiellement française | Le message complet renvoyé par `submit()` ne possède pas d'entrée exacte dans le dictionnaire, contrairement à ses fragments et à une ancienne variante « dossier ». | Traduction du message complet dans les sept langues cibles. Le retour reste un échec réel lorsque le backend est indisponible ; le message suit les changements de langue. |
| A05 - renouvellement de l'accord | Le texte est traduit au moment de sa création, puis conservé en état sans nouvelle traduction au rendu. | Conserver le texte canonique et le traduire au rendu. Vérifier FR → EN et EN → FR après une modification consommant l'accord. Les empreintes et règles de consentement sont inchangées. |
| A06 - lieu/date NDA dans le PDF | Le brief parcourt les champs variables du modèle sans exclure `signatureOnly`. | Omettre les champs réservés à la signature dans le brief. Conserver les données historiques dans le JSON joint et le modèle DOCX original. Les six champs client restent présents. |
| L09 - accessibilité du câble niveau | L'erreur visuelle n'est pas associée au champ et celui-ci n'expose pas son état invalide. | Ajouter `aria-invalid` et une description par identifiant propre à l'instance. Les retirer après correction ; conserver le refus des longueurs invalides et l'acceptation de la virgule décimale. |

## Restent côté intégration et recette Azure

- **A01, envoi bloqué** : l'interface indique que la liaison métier n'est pas
  configurée ; une tentative complète échoue, même sans NDA. Vérifier le build
  réellement déployé, l'adaptateur/backend, la session métier, les droits et
  l'enregistrement. Le statut Microsoft « Connecté » ne suffit pas.
- **A02, villes** : aucune suggestion pour Paris, Lyon et Berlin. Vérifier
  service géographique, données et permissions, puis persistance de la sélection.
- **A03, titre automatique, responsabilité mixte** : l'analyse du 14 décembre
  identifie des restrictions d'origine dans le client et le service. Adapter
  conjointement les origines à Azure et vérifier le déploiement du service.
  Ce lot ne modifie pas ces autorisations ; un changement client seul ne
  valide pas le service.
- **A04, commercial et rendez-vous** : la soumission échoue en amont. L'absence
  de popup ne prouve pas une panne indépendante du calendrier. Après succès
  d'envoi, vérifier l'interlocuteur, la popup, les créneaux et un événement réel.
- **DocuSign** : intégration distincte ; le formulaire et le DOCX non signé
  ont été testés, pas la signature ni la validation serveur du NDA.

Le fonctionnement actuel de Lovable n'a pas été retesté en parallèle et les
journaux/configurations Azure n'ont pas été consultés. Les responsabilités
ci-dessus ne constituent donc pas une preuve de cause serveur.

## Non-régressions déjà confirmées sur Azure

Commande directe moteur 230 VAC / 5 A bloquée sous les deux formulations,
contre-exemple avec contacteur accepté, formulaire NDA réduit, labels distincts,
bouton PDF à 320 px, annulation/rétablissement du montage, vignettes visibles,
absence de l'ancienne erreur console dans la session, couche de texte PDF,
longueurs de câble et matière PBT traduite. Ces corrections du lot précédent
ne sont pas réimplémentées ici.

## Livraison et clôture

La PR de ce lot contient les tests et leur bilan. Une fusion GitHub n'est pas
un déploiement Azure. Après intégration et reconstruction de l'environnement,
rejouer les trois corrections applicatives, puis les scénarios métier position
et niveau jusqu'à l'enregistrement effectif et la proposition de rendez-vous.
