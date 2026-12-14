# Recette du 14 décembre 2026 — corrections applicatives et raccordement Azure

Ce lot part de `origin/main` au commit `e5ae4852ccc704c8716729d60ba4d47156229107`.
Il prépare les corrections dans GitHub ; il ne constitue pas un déploiement sur Lovable ou Azure.
Les numéros F01–F12 renvoient au rapport de recette Azure du 14 décembre 2026.

## Réponse sur le moteur 230 VAC / 5 A

**F02 est un défaut de code applicatif, indépendant d'Azure.**
`src/lib/leadmagnet/application-fit.ts` analyse localement les réponses. Les variantes
« commuter directement » et « commander directement » n'étaient pas traitées de
la même façon. La seconde pouvait échapper au blocage de commande de puissance.
La règle reconnaît désormais notamment « commander », « commande », « piloter »
et « actionner » dans ce contexte. Les gardes existants sur la charge chiffrée,
les négations et le relais/contacteur intermédiaire restent actifs.

Recette : les formulations de commande directe 230 VAC / 5 A doivent bloquer
les recommandations ; une entrée automate 24 VDC / 5 mA ou une simple détection
de position d'un moteur ne doivent pas déclencher ce motif de refus. Cela reste
un contrôle textuel borné, pas une validation universelle du câblage électrique.

## Corrections relevant du dépôt commun

| Point | Modification livrée | Validation / limite |
|---|---|---|
| F02 — moteur | Reconnaissance des variantes de commande directe. | Six formulations bloquées, quatre contre-exemples acceptés pour ce motif ; suite existante conservée. |
| NDA — demande nouvelle | Suppression de « Lieu et date de signature du client » du formulaire et des champs requis pour préparer le NDA. | Six renseignements client restent demandés. Préparation et DOCX testés sans lieu/date. |
| F05 — accessibilité | Identifiants propres à chaque instance pour contexte projet, industrie, pays/ville, NDA et contraintes. | Test avec parcours position masqué et niveau visible montés ensemble ; les libellés visent leurs propres champs. |
| F06 — petit écran | Bouton de téléchargement du rapport autorisant le retour à la ligne et une hauteur variable. | Correction CSS ciblée ; recette finale à 320 px à refaire sur le build Azure. |
| F07 — historique | Le type de montage choisi fait partie de l'état sérialisé et de l'historique. | Test navigateur : surface → paroi → annuler → surface → rétablir → paroi. Compatibilité des anciens dossiers testée. |
| F08/F09 — vignettes / console | Le Canvas individuel attend un conteneur mesuré et reçoit une source d'événements DOM explicite et stable. | Huit vignettes locales, trois cycles de démontage/remontage : rendu visible, aucune erreur console. **Durcissement livré ; causes et disparition des symptômes Azure à confirmer sur le même navigateur/build.** |
| F10 — PDF image | Couche de texte Unicode invisible sur les pages du brief, avec correspondance ToUnicode. | Extraction française, chinoise, japonaise et caractère hors BMP vérifiée avec un lecteur PDF indépendant ; pièce jointe JSON conservée. Ce n'est pas une certification PDF/UA ni un PDF entièrement balisé. |
| F11 — câble | Une saisie refusée reste affichée avec un message ; seule une longueur valide est enregistrée. Virgule décimale acceptée. | −20 : erreur et valeur enregistrée nulle ; 20,5 cm : 205 mm, erreur effacée. |
| F12 — matière | Traduction à l'affichage des matières de boîtier, dont le PBT renforcé de fibres de verre. | Valeurs catalogue d'origine conservées ; dictionnaire des huit langues contrôlé. |

Le modèle juridique NDA d'origine reste inchangé. Le champ historique
`clientPlaceDate` reste lisible pour la compatibilité des dossiers anciens ; il
n'est plus demandé dans Sensor Studio. Une préparation neuve laisse l'emplacement
de signature vide. L'intégration DocuSign et son remplissage au moment de la
signature ne sont pas réalisés par ce lot.

## Points à traiter par l'IT pour l'environnement Azure

Les écarts ci-dessous ont été constatés sur Azure et reconfirmés par Thomas.
Leur fonctionnement dans Lovable est rapporté par Thomas ; ce lot n'a pas refait
une soumission réelle ni une réservation Outlook sur Lovable. Aucun accès à la
configuration Azure ni aux journaux serveur n'a été utilisé : les causes serveur
restent à confirmer par l'IT, sauf les gardes explicitement retrouvés dans le dépôt.

| Fonction | Constat et dépendances identifiées | Intervention attendue de l'IT | Critère de recette |
|---|---|---|---|
| F01 — soumission | Azure affiche que la liaison n'est pas configurée. Dans le code commun, cet état correspond au client métier non configuré. | Vérifier les variables du build, la base et ses migrations, les droits et la session métier ; ou fournir l'adaptateur Azure équivalent si Supabase a été remplacé. | Un dossier de test est réellement enregistré, un identifiant/accusé est reçu et le dossier est visible dans l'espace autorisé. |
| F03 — recherche de ville | `SiteLocation` appelle `searchCities`, qui utilise `lead_geo_search`. Un pays doit être choisi. Une erreur donne actuellement une liste vide. | Raccorder le RPC/service équivalent et importer les données géographiques ; vérifier droits, réseau et normalisation. | France + Paris donne des propositions sélectionnables ; la ville choisie est conservée dans le dossier soumis. |
| F04 — titre automatique | **Cause client certaine dans le dépôt : seuls deux domaines Lovable sont autorisés**, avant même l'appel réseau. La fonction serveur applique la même restriction d'origine. | Adapter ensemble les origines client/serveur à l'URL Azure exacte ; déployer le service de génération, ses secrets et sa limitation de débit ; vérifier les réponses CORS et le contrat JSON. | Une description produit un titre pertinent sur Azure ; un titre modifié manuellement n'est pas écrasé. |
| Attribution commerciale | `lead_sales_contact_for_industry` dépend des données pays/ville/industrie et de l'annuaire. | Raccorder les règles et les contacts correspondants, vérifier leur disponibilité pour la session. | Le dossier de test obtient le bon interlocuteur et non un contact factice ou arbitraire. |
| Popup / calendrier | Le dialogue intervient après une soumission réussie ; les options de rendez-vous dépendent du contact résolu et du fournisseur configuré. L'échec de soumission peut donc empêcher tout le parcours. | D'abord rétablir soumission et attribution, puis contrôler le déclenchement du dialogue et le calendrier. Pour Outlook réel : route serveur, Entra/Graph, boîtes autorisées, configuration et reconstruction du client. | Dialogue après envoi, interlocuteur correct, créneaux réels ; confirmation uniquement après création effective de l'événement. |
| DocuSign | Intégration future, distincte de la préparation locale du NDA. | Renseigner lieu/date dans le processus de signature et reprendre le statut du document signé. | Aucune saisie de lieu/date exigée dans Studio ; données de signature issues du processus DocuSign. |

Le nommage est donc un **point mixte code + intégration** : le verrou d'origine
est dans GitHub, mais le modifier seul ne déploie pas le service et ne rétablit
pas Azure. Les listes d'origines n'ont pas été élargies dans ce lot. Ce point est
confié à l'IT avec les deux emplacements exacts à modifier selon l'architecture
de migration retenue.

## Repères techniques pour l'IT

- Backend : `src/lib/standex/supabase.ts`, `src/lib/leadmagnet/backend.ts`,
  `src/lib/leadmagnet/supabase-adapter.ts`, `src/lib/leadmagnet/rpc.ts`.
  Le client lit `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` (ou
  `VITE_SUPABASE_ANON_KEY`) **au build**. Une simple variable ajoutée après build
  n'injecte pas sa valeur dans le JavaScript déjà compilé. L'authentification
  d'accès au site Azure ne prouve pas qu'une session métier est disponible.
- Géographie et routage : `src/lib/leadmagnet/territory-adapter.ts` et
  [sales-territories.md](sales-territories.md). Fonctions `lead_geo_search` et
  `lead_sales_contact_for_industry`, données et autorisations associées.
- Nommage : `src/lib/leadmagnet/project-identity-client.ts` et
  `supabase/edge-functions-src/project-identity/index.ts` ; déploiement via
  `scripts/package-project-identity.mjs`. La fonction utilise notamment
  `ANTHROPIC_API_KEY`, `ANTHROPIC_PROJECT_IDENTITY_MODEL`/`ANTHROPIC_MODEL`,
  la base et `lead_project_identity_rate`. Les secrets restent côté serveur.
- Réservation réelle : [outlook-booking.md](outlook-booking.md).
  `VITE_BOOKING_PROVIDER=outlook` côté build ; route `/api/booking`,
  `OUTLOOK_TENANT_ID`, `OUTLOOK_CLIENT_ID`, `OUTLOOK_CLIENT_SECRET`,
  `OUTLOOK_SALES_MAILBOXES`, `STANDEX_SITE_URL`, `STANDEX_SUPABASE_URL` et
  `SUPABASE_PUBLISHABLE_KEY` côté serveur selon l'architecture actuelle.
  Le mode `demo` ne remplace pas une intégration réelle.

## Ordre de livraison et de recette

1. Revoir puis intégrer les corrections de cette branche dans le dépôt commun.
2. Identifier le commit réellement déployé sur Azure ; cette information n'était
   pas disponible lors de la recette. Refaire le build à partir de la version retenue.
3. Raccorder soumission, géographie, nommage, attribution puis calendrier.
4. Tester bout en bout position **et** niveau avec un compte et un dossier de
   test autorisés : saisie → titre/ville → NDA facultatif → soumission → reprise
   du dossier → interlocuteur → rendez-vous.
5. Rejouer les cas moteur, petit écran, labels, annuler/rétablir, vignettes,
   export PDF et câble sur ce même build. Ne pas clôturer F08/F09 sur la seule
   base de la recette locale.

## Vérifications du lot

Les résultats finaux des commandes de validation sont consignés dans la PR.
Les vérifications locales ne constituent pas une recette des secrets, données,
droits ou services du tenant Standex. Aucun projet ni rendez-vous réel n'a été
créé au cours de ce lot de corrections.
