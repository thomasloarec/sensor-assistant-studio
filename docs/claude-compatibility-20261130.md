# Sensor Studio — vérification Claude du 30 novembre 2026

## Périmètre et état publié

Sensor Studio / Standex uniquement. Dépôt `thomasloarec/sensor-assistant-studio`.
Branche de correction `codex/claude-compat-20261130`, base
`1f37e0a69b1a90990527a5962fb4aa962f491765`. Réglage ciblé de production activé après autorisation explicite,
aucune soumission de projet, aucune donnée client, aucune intervention sur Azure.

Démo examinée : https://sensor-pal-tester.lovable.app/ avec session autorisée
existante. Bundle principal observé dans le DOM : `/assets/index-DilaV4gP.js`.
Le SHA Git du déploiement public n'est pas exposé par les interfaces consultées.
Le dernier commit du projet Lovable ne constitue pas une preuve de déploiement.
Le panneau de publication indique « Votre site web est à jour », sans fournir
le SHA de l'artefact servi ; nous ne transformons pas ce statut en preuve de SHA.
Backend confirmé par l'appel de la démo : `yyobodalwtsqdyrqwkjk.supabase.co`.

## Fonction Supabase project-identity

Version déployée : 3. Empreinte du bundle déployé :
`5213a256f21e5c7fc3fc34b2d92fb5a54cea9f89fc77da8e6912b9d0fb89ea23`.
Ordre de sélection lu dans le code déployé :
`ANTHROPIC_PROJECT_IDENTITY_MODEL ?? ANTHROPIC_MODEL ?? "claude-sonnet-4-5"`.
Avant correction, le tableau de bord Supabase, page Edge Function Secrets du projet, montrait
uniquement `ANTHROPIC_API_KEY` dans les secrets personnalisés. Les deux
surcharges de modèle étaient absentes : le défaut 4.5 était donc sélectionné.
Les valeurs secrètes n'ont pas été révélées.

Cas fictif exécuté : fermeture du capot d'une machine d'emballage, aimant sur
capot plastique, entrefer fermé 5 mm, fixation vissée sur plastique,
entrée automate 24 VDC 10 mA NO, atelier intérieur 10 à 50 °C.
Le journal Supabase confirme `POST | 503` à `2026-11-30T20:10:27.146Z`
(21 h 10 à Paris). Titre resté « Nouveau projet », secteur non sélectionné.
Ce 503 confirme un échec du parcours ; il ne révèle pas à lui seul l'erreur
Anthropic exacte (la fonction renvoie aussi 503 pour d'autres erreurs internes).
Le dernier succès consulté avant correction était à `2026-11-30T16:00:45.586Z`.

Après cet échec, saisie du titre « Essai fictif — fermeture du capot » et
sélection de « Applications industrielles » : valeurs visibles et conservées.
Le bouton d'envoi n'a pas été utilisé, aucun consentement d'envoi coché.

## Rapport anglais et mode expérimental

Ces deux parcours sont exécutés par le serveur applicatif, pas par la fonction
Supabase. Leur sélection est `ANTHROPIC_MODEL || défaut_du_code`.
Lovable possède les secrets `ANTHROPIC_API_KEY` et `ANTHROPIC_MODEL`.
Le processus du brouillon a classé le réglage serveur dans la famille Sonnet 5.
Cela ne prouve pas la configuration du serveur publié, car Lovable précise
qu'une modification de secret s'applique à l'aperçu immédiatement et au site
public après publication. Azure reste un environnement distinct non vérifié.

Brouillon d'essais, jamais accepté :
https://lovable.dev/projects/9aff67a3-e0d0-4a40-95e1-da809f7ff333?thread=thr_jwuz207g1pij
Son backend est partagé : les essais demandés appellent seulement Anthropic
avec des entrées fictives, sans écriture de base ni nouvelle route publique.

Essai réel enregistré à `2026-11-30T20:20:05.770Z`, code applicatif identique à
la base `1f37e0a6`, exécuté au commit de brouillon `a894e328410b11b143a1d91ddd8cd6f375a81e45`.
Preuves conservées au commit `88325f1a721d41a5d30aec7678fbd9a660026564` du brouillon.
Les commits intermédiaires de la plateforme n'ont changé que son outil de
compilation dans `package.json` (2.27.1 → 2.28.0). Cette mise à jour est exclue
de la branche de correction locale. Ne pas accepter tout le brouillon pour
livrer le correctif minimal.

| Appel réel en brouillon | HTTP | Modèle retourné | Arrêt | Jetons entrée / sortie | Conclusion |
| --- | --- | --- | --- | --- | --- |
| Identité | 200 | claude-sonnet-5 | tool_use | 1518 / 160 | Titre et Industrial Applications, parseProjectIdentity valide |
| Traduction | 200 | claude-sonnet-5 | tool_use | 1301 / 227 | parseProviderOutput et checkTranslation valides |
| Expérimental, 5 mm | 200 | claude-sonnet-5 | tool_use | 2912 / 2213 | Réponse acceptée par le parseur existant |
| Expérimental, S018 | 200 | claude-sonnet-5 | max_tokens | 2977 / 2400 | Incomplet, ne pas qualifier comme réussi |

Résultats complets expurgés : `claude-sonnet5-trial-20261130/results.json`.
Script exact dans le brouillon : `scripts/claude-sonnet5-trial-20261130.ts`.
Les fonctions fournisseur réelles sont appelées. Le transport TanStack et
`requireTester` sont remplacés dans ce processus local seulement : ce n'est pas
une preuve de bout en bout des parcours serveur authentifiés publiés.

L'utilisateur a confirmé que les comptes/espaces Anthropic Lovable et Supabase
sont distincts. La clé Supabase est non récupérable. Les essais prouvent donc
la disponibilité pour le compte Lovable uniquement. L'essai de la requête exacte
avec le compte Supabase dans un environnement de test reste obligatoire avant
toute proposition d'activation en production. Aucune clé n'a été recopiée ni remplacée.

## Correctif minimal préparé

Trois substitutions de défaut : `claude-sonnet-4-5` → `claude-sonnet-5` dans :

- `supabase/edge-functions-src/project-identity/index.ts`
- `src/lib/leadmagnet/english-report.server.ts`
- `src/lib/standex/experimental.functions.ts`

La documentation de routage suit le nouveau défaut. Priorités de configuration,
prompts, schémas, limites de jetons, `tool_choice` et logique métier inchangés.
Les seuls appels actifs 4.5 trouvés dans la base de travail sont ces trois défauts.
Les occurrences historiques et le présent rapport ne sont pas des appels actifs.

## Contrôles automatisés

Les tests `claude-compat.test.ts` lancent un processus isolé avec les vrais
adaptateurs et des réponses HTTP synthétiques : succès, erreur 404 fournisseur,
réponse vide, JSON invalide, entrée d'outil invalide, pour chacun des trois appels.
16 contrôles internes passent ; l'authentification expérimentale réelle est
exécutée contre une réponse Auth fictive (aucun service d'authentification réel).
Le framework de transport seul est remplacé dans ce processus.

145 tests ciblés passent (7 fichiers), couvrant aussi traduction/validation en
aval, identité, 96 cas du questionnaire et identité du parcours niveau.
Deux tests supplémentaires du hook réel vérifient les suggestions et le repli
manuel après 503 : 2 passent. Ces tests sont distincts des appels Anthropic réels.
Compilation réussie ; contrôle TypeScript sans diagnostic.
Suite complète : **2710 réussites, 1 ignoré, 0 échec**, 206 fichiers, 437,48 s.
Le test ignoré est le contrôle Blender réel préexistant. Les deux tests de repli
manuel ont également été exécutés séparément avec succès.
Contrôles de charte : palette et primitives sans résultat ; 6 occurrences de
mouvement et 6 de couleurs hexadécimales dans le code préexistant. Aucun fichier
d'interface ni de style n'est modifié par ce correctif.

## S018 — écart réel de 500 mm

Sur la démo publiée, remplacement de la réponse Q3 par :
« Détection à un entrefer aimant-capteur de 0,5 m, sans possibilité de rapprochement. »
L'écran affiche « Votre demande relève d'une étude d'ingénierie » et explique
qu'aucune distance standard documentée ne couvre 500 mm. Aucune carte ni référence
catalogue n'est affichée. Aucun contact de l'ingénierie n'a été déclenché.
Ce parcours déterministe est distinct du test Claude expérimental S018.
Dans l'essai Claude, le texte ne propose aucune référence MK, mais la sortie
tronquée est acceptée par le parseur existant avec `ok: true`. Le fichier de
preuve montre des champs internes vides ; le résumé initial de Lovable parlant
de garde-fous présents ne doit pas être retenu pour cet essai enregistré.
Ce problème de validation et de limite est documenté séparément, sans changer
le schéma ni la logique au sein de la migration de modèle.

## Activation de production autorisée et vérifiée

L'utilisateur a ensuite demandé de remplacer le modèle sans essai local préalable.
Le 30 novembre 2026 à 20:42:16 UTC (21:42 à Paris), ajout du seul réglage
`ANTHROPIC_PROJECT_IDENTITY_MODEL=claude-sonnet-5` dans Supabase
`yyobodalwtsqdyrqwkjk`, avec la clé existante. Aucun changement de clé,
de réglage global, de prompt, de schéma, de fonction ni de frontend publié.

Rejeu réel sur la démo : `POST | 200` à `2026-11-30T20:43:16.742Z`.
Titre affiché : « Détection de fermeture de capot d'emballage ».
Secteur automatiquement sélectionné : « Applications industrielles ».
Le modèle sélectionné est Sonnet 5 par la surcharge prioritaire enregistrée ;
le journal HTTP ne contient pas l'identifiant du modèle retourné par Anthropic.
Modification manuelle ensuite vérifiée : titre « Essai fictif — capot — saisie
manuelle » et secteur « Essais et mesures ». Aucun projet envoyé.
Le repli après erreur avait été vérifié avant correction (503), et par les tests
automatisés ; aucune panne artificielle n'a été provoquée en production.

Verdict : identité **corrigée et testée** sur la démo publiée / Supabase / Sonnet 5.
Rapport anglais : essai réel Sonnet 5 réussi en brouillon, production **non vérifiée**.
Mode expérimental : essai réel 5 mm réussi en brouillon ; S018 tronqué,
validation complète et production **non vérifiées**. Les corrections des défauts
source restent dans la branche, sans fusion ni publication du code.

Retour arrière de ce réglage : supprimer uniquement cette nouvelle surcharge
(elle était absente), puis vérifier le repli manuel. Attention : cela rétablit
le modèle retiré 4.5, donc ce retour arrière ne rétablit pas les suggestions IA.
Pour un futur déploiement du code : conserver les versions/bundles précédents,
puis rétablir les artefacts antérieurs si nécessaire. Une surcharge explicite
Sonnet 5 peut rester active pendant un retour arrière du code.

## Références

- https://platform.claude.com/docs/en/about-claude/model-deprecations
- https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide#forced-tool-use-is-not-supported
- https://supabase.com/docs/guides/functions/secrets

Les deux identifiants Sonnet 4.5 sont retirés le 30 novembre 2026. Sonnet 5 est
actif. Sonnet 5.5 rejette les choix d'outil forcés : migration séparée nécessaire,
incluant validation de schéma et réponse sans appel d'outil.
