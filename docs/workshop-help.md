# Aide de l’atelier — 10 décembre 2026

Le bouton rond Aide de l’atelier remplace les deux raccourcis de guide. Revoir le guide rassemble les 8 étapes générales et, lorsqu’un modèle est chargé, les 4 étapes de montage avant la validation. Le premier import conserve son introduction contextuelle. L’assistant répond aux questions d’utilisation, sans déplacer de pièce, lire le modèle ou valider un choix technique.

## Connaissances et échanges

`src/lib/standex/workshop-help-knowledge.server.ts` contient 12 fiches relues à partir des commandes actuelles et des guides : caméra, affichage, import, sauvegarde, pièces, mouvement, installation, essai, transparence, lecture, résultat et limites. C’est une base d’aide versionnée ; ce n’est pas un accès automatique à une base documentaire externe ou à des dossiers clients. Toute évolution des commandes doit actualiser les fiches concernées.

Le contexte est désormais sélectionné côté serveur selon `modelLoaded`. Sans modèle, les fiches de pièces mobiles, mouvement importé, installation sur une face, essai de montage et transparence des pièces ne sont pas envoyées et leurs références de guide sont refusées. La caméra, la lecture et la sauvegarde décrivent le couple seul. Dans les deux modes, une fiche commune explique Caractéristiques de l’aimant → forme/fixation → matériau → dimensions, avec puissance/référence si disponibles, en conservant le capteur. Cette sélection n’a pas d’étape dédiée dans le guide : la réponse ne renvoie donc pas artificiellement vers Importer ou Installation. Aucun nouvel identifiant de source ni champ client n’est nécessaire, pour rester compatible avec l’interface déjà publiée.

Le journal aligne le début de la nouvelle réponse sur sa zone de lecture ; il ne suit pas le bas du texte. La réouverture conserve le défilement choisi et Effacer la conversation revient au début.

Le navigateur envoie seulement la question, au maximum 6 messages précédents (16 000 caractères au total), la langue et un booléen indiquant qu’un modèle est chargé. La question est bornée à 2 000 caractères. Ni nom de fichier, géométrie, contact, dossier, mesure, ni référence de capteur ne sont ajoutés automatiquement. Un utilisateur peut naturellement inclure des informations dans sa question ; la notice visible explique que la conversation est transmise à Anthropic. Aucune conversation n’est enregistrée par Sensor Studio ; elle reste en mémoire et se réinitialise lors du changement de projet/modèle. Cette règle ne constitue pas une promesse sur la politique de conservation d’Anthropic.

L’assistant externe est désactivé dans l’interface des projets demandant un NDA ; le guide reste disponible. L’API exige `consent: true` et `nda: false`, sans accepter d’identifiant de dossier : elle ne vérifie pas le statut NDA d’un dossier et n’y accède jamais. Les données inconnues sont refusées. Annulation, fermeture, nouvel import ou démontage du composant abandonnent la requête et ignorent les réponses tardives.

## Exécution

`workshop-help` est une Edge Function distincte, avec vérification JWT activée, origines de production/prévisualisation explicitement autorisées et clé publique anon pour les prospects non connectés. La clé `ANTHROPIC_API_KEY` demeure exclusivement côté serveur. Les réponses passent par un outil structuré puis une validation stricte : texte simple de 4 000 caractères maximum et 3 références de guide connues maximum. Aucun HTML ni commande d’édition n’est exécuté. Les erreurs ne renvoient ni question ni diagnostic fournisseur.

Le service partage volontairement le budget existant de `project-identity` via `lead_project_identity_rate` et le même espace HMAC : 120 appels par heure au total, 12 par adresse IP hachée et par heure. Il n’augmente pas ces plafonds, ne crée aucune table et n’élargit aucun droit sur les dossiers. Conséquence : un atelier très actif peut consommer le budget disponible pour l’assistant de titre/secteur, et inversement. Réexaminer ce plafond à partir de l’usage réel avant généralisation.

Modèle par défaut : `claude-haiku-5-5`, surcharge possible par `ANTHROPIC_WORKSHOP_HELP_MODEL` avec un modèle compatible avec `thinking: disabled` et les outils forcés. Version Messages API `2026-10-21`, 1 200 jetons de sortie maximum, délai fournisseur 25 s, délai client 30 s. La réponse indisponible ou limitée conserve la question et propose le guide.

Références vérifiées le 10 décembre 2026 : [modèle Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview), [configuration du raisonnement](https://platform.claude.com/docs/en/build-with-claude/thinking), [versions de l’API](https://platform.claude.com/docs/en/api/versioning), [authentification des Edge Functions](https://supabase.com/docs/guides/functions/auth).

## Packaging et déploiement

`node scripts/package-workshop-help.mjs` produit le paquet autonome dans `tmp/workshop-help/supabase/functions/workshop-help`. Déployer ces quatre fichiers avec `index.ts` comme entrée et `verify_jwt=true`. Aucune migration SQL. Le projet Sensor Studio `yyobodalwtsqdyrqwkjk` dispose déjà de la clé Anthropic et du compteur de débit.

La version 3 de la fonction est active depuis le 10 décembre 2026. Deux appels réels avec « Comment je modifie l'aimant sans changer le capteur ? », sans modèle puis avec modèle chargé, ont répondu HTTP 200 et indiqué Caractéristiques de l’aimant → forme/fixation → matériau → dimensions en conservant le capteur, sans renvoi artificiel au guide (`sources: []`). La version précédente avait confirmé le déplacement de la vue, la sauvegarde autonome, les limites de validation technique et le refus d’une langue mal formée. Aucun fichier client n’a été utilisé. Le correctif de connaissances est déjà compatible avec l’interface publiée ; le nouveau défilement sera disponible après fusion et publication de la branche applicative.
