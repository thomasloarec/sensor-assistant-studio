# Langage de design Standex DETECT

### Recette Azure du 16 décembre 2026 - messages et câble niveau

Le message de renouvellement d'accord reste canonique dans l'état du projet et
se traduit au rendu, y compris si la langue change après son apparition.
L'erreur d'envoi lorsque la liaison métier est absente possède une traduction
complète dans les huit langues. Les règles d'autorisation restent inchangées.

Le champ de longueur de câble niveau associe son erreur visible par un identifiant
propre à l'instance et expose son état invalide aux technologies d'assistance.
Une correction valide retire ces indications. Aucun nouveau jeton visuel.
Le brief PDF omet les champs réservés à la signature ; leurs éventuelles valeurs
historiques restent dans le JSON joint et le modèle juridique NDA reste intact.

### Mesure libre hors du modèle — 10 décembre 2026

La distance entre les deux repères apparaît dans une ligne réservée sous la
scène, au-dessus de la chronologie. Aucun texte de mesure n'est superposé au
capteur ou à l'aimant. Les points et leur segment restent dans la 3D ; la valeur
suit le même instant du mouvement et reste visible après la fin du pointage.
Effacer les repères retire aussi cette ligne, sans espace vide résiduel. Le
libellé existant est traduit dans les huit langues et se replie sur petit écran.
Surface, couleur, rayon et typographie utilisent les jetons existants. Aucun
changement de caméra, de pose, de mesure enregistrée ou de calcul de détection.

### Orientation du modèle importé — 9 décembre 2026

Un petit outil « Orienter » apparaît dans le coin supérieur gauche de la scène
quand un modèle est chargé. Replié par défaut, il ouvre « Orientation du modèle » :
choix Bascule avant / arrière, Bascule sur le côté ou Rotation à plat, puis deux
commandes −90° / +90° et Rétablir l’orientation d’origine. Choisir le type ne
déplace rien. Échap replie l’outil et rend le focus à son bouton. Le menu gauche
et les cinq étapes restent inchangés. Cibles de 44 px, icônes décoratives et
libellés accessibles, surfaces opaques du menu, jetons et huit langues existants.
Les valeurs −90° / +90° héritent de la couleur du bouton pour conserver leur
contraste sur sa surface claire, y compris dans le panneau immersif du parcours.

Toute la scène du montage tourne ensemble autour de son centre statique :
pièces fixes et mobiles, capteur, aimant, zones, fixations, mesures et câble.
Le quadrillage reste horizontal sous le modèle et la vue se recadre. La pose
dans le fichier, les mouvements, les résultats et les caches de détection sont
conservés. Les clics de placement sont ramenés au repère du fichier ; les outils
de déplacement suivent la nouvelle présentation. Ce réglage est enregistré et
annulable, sans interrompre le cycle ni relancer l’import STEP. Les anciens
montages gardent l’orientation du fichier lorsqu’aucun réglage n’est enregistré.

### Navigation commune aux deux parcours — 8 décembre 2026

Commencer ouvre toujours le choix du type. Fermer (ou Échap) depuis ce choix,
le questionnaire niveau, son résultat ou son configurateur revient à l’accueil.
Le parcours reste monté et Reprendre mon projet retrouve son écran et ses réponses ;
un nouveau Commencer retourne au choix sans effacer les brouillons. Seul le choix
explicite Position ouvre ses questions, depuis la première question. Retour à mon
besoin reste dans le parcours niveau. Les mêmes règles s’appliquent au
configurateur d’un dossier niveau rouvert.

Nouveau projet depuis le compte ouvre un choix vierge. Ouvrir un autre dossier
ou reprendre un fichier ferme le parcours suspendu pour afficher le bon dossier.
Passer d’un dossier niveau rouvert à Position crée un dossier de position, avec
la garde existante des modifications non enregistrées.

Les panneaux secondaires se ferment avant leur parcours parent avec Échap.
Le verrou de défilement dure jusqu’à la fermeture du dernier panneau ; une boîte
de dialogue conserve la priorité clavier. La reprise du parcours niveau ne déplace
pas le focus dans le questionnaire position situé derrière. Aucun nouvel élément visuel.

Le lien textuel « Types de capteurs » apparaît uniquement dans le questionnaire
niveau : il permet de revenir au choix. Il est absent du choix lui-même, où il
renvoyait vers l’écran déjà ouvert et réservait une rangée inutile. Le titre du
panneau et les autres commandes de navigation restent présents.

### Accueil centré sur portable — 8 décembre 2026

Dès 1024 px, le texte, le film et le bandeau des étapes partagent une largeur
centrée de 88 % de la fenêtre, plafonnée à 76 rem. Les marges latérales sont
ainsi plus généreuses sur portable, sans élargir le contenu sur grand écran.
Le film se place au début de sa colonne : lorsque la hauteur disponible réduit
sa taille, il reste proche du texte au lieu de glisser vers le bord droit.
L’écart entre les colonnes évolue de 32 à 56 px. Les tailles du titre et des
boutons, les espacements verticaux et la disposition empilée sous 1024 px sont
conservés.

### Accueil compact et continu — 8 décembre 2026

Le héros et les trois étapes partagent une section immersive couvrant au moins
la hauteur visible, sans section blanche ni apparition au défilement. Les étapes
sont une liste ordonnée sur une surface teintée, avec des numéros discrets et du
texte courant de 18 px. Le titre utilise l’échelle display-xl (jusqu’à 72 px)
sur ordinateur dès 800 px de hauteur disponible, et display-l sur les écrans
plus courts et mobiles. L’espace entre la scène et les étapes est de 40 px sur
mobile et de 7 % de la hauteur visible sur ordinateur (32 à 80 px), afin de
répartir davantage l’espace libre entre les deux blocs. Sous 800 px de hauteur
sur ordinateur, les marges extérieures passent à 16 px pour préserver cet espace
sans repousser les étapes hors écran. Les marges et la
largeur de l’animation s’adaptent à la hauteur sur ordinateur, sans hauteur fixe
ni contenu coupé. Sous 1024 px, le texte précède le film ; sous 768 px les étapes
s’empilent. Le défilement reste naturel sur mobile et avec du texte agrandi.
Les descriptions lisent directement le jeton immersif --foreground pour éviter
la résolution d’un alias de couleur du thème clair. Les huit langues annoncent
quelques questions, sans imposer le nombre du parcours proximité au parcours niveau.
La navigation, le contenu de l’animation et ses contrôles restent identiques.

### Animation d’accueil et sortie de l’aperçu — 8 décembre 2026

La mention « Aperçu du parcours niveau » est retirée du choix et du questionnaire.
Les réserves utiles à la simulation restent présentes.
L’accueil remplace MagnetPlay par l’animation fournie (proximité puis niveau,
12 secondes, ratio 4:3), encodée en MP4 H.264 silencieux avec démarrage progressif.
Les fichiers 640/1280 sont choisis selon la largeur initiale ; un redimensionnement
ne relance pas le film et ne télécharge pas la deuxième version. Le poster WebP
adapté à l’écran est préchargé, prioritaire et présent avant le premier frame.
Le bloc réserve son ratio, conserve toute l’image sans recadrage et n’a plus
d’animation d’entrée retardée. Les inscriptions anglaises du GIF fourni sont conservées.
Le bouton affiche toujours « Play » ou « Pause », dans les huit langues. Son
libellé est explicitement anglais et exclu de la traduction automatique du navigateur.
Il garde 44 px, le focus et les jetons existants. La lecture
s’arrête lorsque l’accueil ou l’onglet est masqué. Sous réduction des mouvements,
seul le poster est affiché et aucune vidéo n’est chargée. Une erreur de lecture
conserve également le poster. La description accessible suit les huit langues.
Aucun changement du bouton Start ou des parcours projet.

### Visuels immédiats du choix de capteur — 8 décembre 2026

Les deux vignettes fixes de « Que souhaitez-vous détecter ? » sont des exports
WebP transparents des rendus existants : MK04/M04 (PositionChoiceScene) et LS01
dans la cuve (LevelScene, montage haut, niveau 75 mm, PP, sans repères).
Elles mesurent 1056 × 640 px, soit deux fois la carte de capture 528 × 320 px,
et pèsent environ 12 ko chacune. Le cadrage, les matériaux et l’éclairage sont
ceux des scènes, sans image de produit inventée. Régénérer les exports si ces
modèles changent ; les fichiers sources restent dans src/assets/sensor-choice.
Le navigateur les précharge dès l’accueil ; la page de choix affiche des images
avec dimensions réservées et object-fit: contain, sans moteur 3D ni attente WebGL.
Les images restent visibles sans WebGL. Les scènes du configurateur et du résultat
restent interactives et chargées à la demande. Aucun nouveau jeton ni animation.

### Entrée par type de détection — 8 décembre 2026

Le bouton Commencer de l’accueil ouvre désormais « Que souhaitez-vous détecter ? »
dans le panneau plein écran existant. Position et mouvement rejoint le parcours
de proximité ; Niveau de liquide ouvre ses questions. L’entrée « Capteurs de niveau
· aperçu » est retirée du menu et le panneau porte le titre neutre « Types de capteurs ».
Un nouveau clic sur Commencer réaffiche ce choix sans effacer les réponses niveau.
Reprendre mon projet, Mon espace, les liens de dossiers et la démonstration
magnétique conservent leur navigation. Aucun nouveau style ni jeton.
Cette entrée remplace le raccordement provisoire décrit au 25 novembre ci-dessous.

### Retours Sales : confidentialité, environnement et guides — 2 décembre 2026

Sous l’envoi à Standex, une pilule avec bouclier explique que le partage exige
l’accord du client. Son lien ouvre les protections vérifiables : consentement
lié au contenu, choix séparé des fichiers 3D, destinataires et blocage NDA.
Aucune certification ni localisation d’hébergement n’est inventée. La copie
et les points de validation Standex sont suivis dans `sales-feedback-validation.md`.

La question Environnement conserve sa réponse libre et reçoit une déclaration
facultative de sources magnétiques. Chaque source porte un type, une distance
minimale en mm (zéro = contact, absence = inconnue) et des précisions. Les sources
répétées sont possibles. Les champs se détachent sur une surface claire ; les
choix et les textes longs se replient sans débordement. Ces observations
accompagnent la revue, le PDF et les données du dossier sans modifier la physique.

Les guides emploient des bulles courtes ancrées à la commande réelle. Une seule
consigne apparaît à la fois, sans plan de l’écran ni liste de huit étapes. La
première action consiste à lancer le mouvement ; le circuit puis le curseur
viennent ensuite. Un repère azure et le masque léger `--e-guide-focus` (18 % Abyss) désignent
la cible, qui reste utilisable pendant
le guide. La bulle choisit le côté disponible, suit le défilement et s’ajuste
aux dimensions de l’écran ; son corps peut défiler si la hauteur est limitée.

Précédent, suivant, passer et fermer sont accessibles au clavier, avec retour
du focus au bouton Guide. Échap ferme le guide sans fermer l’atelier qui le
contient. Les menus repliés sont révélés si nécessaire, sans changer les réglages
du montage. Les détails de zoom et de déplacement restent à la demande ; les
consignes souris et tactiles suivent le type de pointeur. Aucune animation imposée.

Le guide capteur (8 conseils), le guide niveau (6) et l’aide après chargement
d’un modèle (4) ont des états de première visite indépendants, version v2,
mémorisés sur ce navigateur, avec repli en mémoire si le stockage est indisponible.
Ils ne s’ouvrent pas dans un atelier masqué. Ouvrir un guide met la lecture en
pause ; l’utilisateur peut relancer l’essai pendant la lecture des conseils.
Les boutons Guide restent accessibles dans les commandes. Le guide niveau
décrit sa vue en coupe fixe, pas les commandes de rotation du capteur.

Le bloc des sources magnétiques utilise une surface grise sans cadre extérieur.
Sa case et son texte sont centrés verticalement ; les titres des sources sont
placés à l’intérieur de leur surface claire, jamais à cheval sur son bord.

L’arrivée dans Couples proposés revient sur le titre, en conservant la position
pendant une modification des filtres. Les vignettes animées partagent leur moteur
3D et conservent une image de leur vrai rendu hors écran ; le défilement ne les
remplace plus par une silhouette plane. Le cache reste propre à chaque géométrie.

Références : [NN/g — Onboarding Tutorials](https://www.nngroup.com/articles/onboarding-tutorials/)
(aide contextuelle et apprentissage dans l’action), [W3C — No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html).
La notice de confidentialité conserve son dialogue modal distinct.

### Reprise d'un dossier niveau - 30 novembre 2026

Un dossier niveau rouvert depuis Mon espace ou un export retrouve ses quatre
étapes niveau, directement sur Avec Standex. Les boutons de modification ouvrent
les réponses et réglages restaurés sans appliquer de nouveau les valeurs
d'illustration. La revue, les coordonnées et le contexte serveur restent montés
pendant ces allers-retours. Une personnalisation conserve l'absence de modèle.
Le parcours occupe la hauteur disponible sous la barre projet, avec son propre
défilement : le configurateur conserve ses panneaux indépendants sur ordinateur.
Le PDF, son nom de fichier et ses données jointes utilisent la même révision :
version ouverte, ancienne version reprise, puis version confirmée après envoi.
Le numéro courant du serveur reste indépendant pour le prochain envoi.

### Personnalisation du parcours niveau - 30 novembre 2026

Le bloc existant « Une autre forme ? » porte la demande de personnalisation.
Après ouverture du champ et saisie d'un besoin non vide, « Personnaliser avec
Standex » mène directement à Avec Standex. Aucun CTA supplémentaire ne double
ce bloc. « Pourquoi cette piste ? » et sa liste d'exclusions documentaires sont
retirés du configurateur. Les avertissements utiles à l'application restent visibles.

La synthèse porte le titre « Votre demande de personnalisation » et indique
qu'aucun modèle n'est retenu. Les adaptations restent éditables et facultatives
lors de l'échange. Seuls les réponses du questionnaire et les réglages explicitement
modifiés alimentent les paramètres souhaités ; les valeurs d'illustration ne
deviennent pas des exigences. Le câble reste une préférence à confirmer. Cette
distinction est conservée dans la sauvegarde, la reprise, le JSON et les rapports.
Le retour aux familles reste un choix explicite. Surfaces, champs et boutons
réutilisent les composants existants ; textes traduits et boutons multilignes
restent accessibles sur petit écran, sans nouveau jeton.

### Reprise et export du parcours niveau - 30 novembre 2026

Le parcours niveau ne présente aucun contrôle de partage de fichier 3D, y
compris après reprise d'un dossier. Le parcours standard conserve cette action.
Le PDF fait suivre les chapitres sur la page disponible avec un titre visible,
sans saut systématique laissant une page presque vide. Les titres de section
restent accompagnés de contenu ; les suites conservent leur repère. Les marges,
polices, couleurs, données jointes et empreintes restent celles du brief existant.
Les informations projet non définies utilisent leurs libellés traduits, jamais
leurs clés de stockage.

### Messages sous l'envoi du projet - 30 novembre 2026

Les messages de validation conservent leurs éléments structurés : une puce par
information manquante, espacée des suivantes, sous un titre explicite. Aucune
découpe de phrase traduite ne sert à fabriquer cette liste. Les autres retours
(NDA, opération en cours, succès, reprise ou erreur) partagent un encart avec
icône décorative, titre et corps lisible ; la couleur n'est jamais le seul repère.
Les actions NDA et de vérification d'adresse sont empilées, reviennent à la
ligne et conservent leur cible minimale de 44 px. Les rôles d'alerte/statut et
les descriptions du bouton distinguent chaque instance de la revue. Surfaces,
typographie et espacements réutilisent le socle existant, sans nouveau jeton.

### En-tête de projet sur petit écran — recette du 27 novembre 2026

Sous 640 px, le titre et son bouton de renommage occupent toute la deuxième
rangée ; le statut dispose de sa propre rangée. Le formulaire de renommage
utilise le même emplacement, y compris sur tablette. Les titres sans espaces
peuvent revenir à la ligne sans recouvrir l'action ou le statut. Les cibles
de 44 px, la typographie, les jetons et la mesure dynamique de hauteur restent
ceux du socle existant.

### Catalogue : commandes et guide des matériaux — 27 novembre 2026

Capteurs/Aimants et Vue 3D/Vue 2D partagent une barre de commandes dans
l’en-tête : segments égaux, pouce glissant, cibles de 44 px, retour à la ligne
sur écran étroit. « Même échelle » est désactivé à chaque nouvelle ouverture ;
les produits sont cadrés individuellement par défaut. Un choix explicite reste
conservé lors des changements de vue et de famille dans le catalogue ouvert.

Le filtre matériau rejoint les commandes. Le guide occupe le haut droit sur
ordinateur et passe sous les commandes sur petit écran. La réserve sur la
distance reste visible ; le matériau filtré affiche directement son conseil.
Les explications complètes et la réserve documentaire restent accessibles dans
« En savoir plus », replié par défaut. Aucun texte technique n’est supprimé.
Surfaces, élévations, typographie et focus réutilisent les jetons existants ;
le pouce ne s’anime pas sous mouvement réduit. Les huit langues sont couvertes.

### Parcours niveau en aperçu — 25 novembre 2026

Le menu principal ouvre « Capteurs de niveau · aperçu » dans le panneau plein
écran existant ; le dossier de proximité reste monté et inchangé. L’accueil et
son bouton Commencer conservent leur parcours. La route /niveau sert aussi
l’aperçu isolé. Les deux cartes Position et mouvement / Niveau de liquide sont
une préfiguration de la future entrée, sans la raccorder au bouton d’accueil.

L’en-tête reprend project-header, le titre renommable partagé, l’état Brouillon,
la langue et le menu. La progression réutilise project-stepper, son pouce et
ses quatre segments : Mon besoin / Configuration / Résultat / Avec Standex.

Le cadrage reprend les classes questionnaire-card, questionnaire-meta,
questionnaire-progress et questionnaire-grid, avec la même typographie, les
mêmes champs remplis et les mêmes encarts latéraux. Trois écrans précèdent le
configurateur. Le contexte liquide/température est éditable par retour à ces
questions sans effacement des réglages.

Résultat et Avec Standex reprennent review-grid : grande colonne à gauche,
colonne de 420 px à droite, empilement sous 1024 px. Le projet et la solution
occupent les cartes supérieures gauches, les données du projet la partie basse.
La droite accueille les actions puis les coordonnées. panel-block-lg,
review-facts, ProjectContextFields, IndustryField et ConnectorChoices sont
réutilisés. Le câble reste modifiable dans Résultat, récapitulé dans Avec Standex.

Le configurateur place les commandes à gauche, la cuve et sa lecture au centre,
et la piste de famille à droite. Sous 1200 px, les pistes passent sous la scène ;
sous 768 px, tous les blocs suivent le flux de lecture. Les styles propres au
niveau sont limités à .lv-*. Aucun jeton global n’est changé. Les curseurs ont
une cible de 44 px et les valeurs utilisent t-metric. Le signal est expliqué
par le texte autant que par la couleur. Les mouvements sont arrêtés en onglet
masqué, à la fermeture du panneau et sous prefers-reduced-motion.

La cuve est une vue en coupe rendue en matériaux physiques, sans carte de champ
ni contrôle magnétique. Les couleurs littérales du rendu sont confinées aux
matériaux Three.js dans level-scene.tsx, comme dans l’atelier existant ; tous les
éléments d’interface reprennent les jetons. Les enveloppes sont reconstruites
pour discussion à partir des fiches, sans qualification dimensionnelle ni
substitution aux futurs STEP. La lecture illustre les seuils souhaités ; aucun
code résistif ni réglage de commutation fabricant n’est inventé.

Les nouveaux textes passent par t()/useLocale et le dictionnaire des huit
langues du site. La relecture linguistique métier reste à faire avant diffusion
client. Le parcours réutilise les choix de connecteurs. Avec Standex exporte un brouillon local
explicitement non soumis : le raccordement à la soumission n’est pas activé.

### Correction d’échelle à l’import — 24 novembre 2026

Un GLB lisible mais hors échelle ouvre « Ajuster la taille du modèle » dans un
encart informatif, sans message d’échec doublonné. Les dimensions lues restent
visibles. Un champ demande la plus grande dimension réelle en cm, sans valeur
supposée ; les trois dimensions résultantes apparaissent avant l’action principale
« Importer à cette taille ». Les unités connues restent dans un volet secondaire,
avec dimensions calculées et choix hors limites désactivés. Annuler conserve le
montage précédent. Le facteur confirmé est enregistré et restauré avec le montage.
Les styles, surfaces, focus et cibles de 44 px existants sont réutilisés ; aucun
nouveau jeton. Les huit langues sont couvertes.

### Hiérarchie des actions d’installation — 24 novembre 2026

La sélection Capteur / Aimant est une navigation teintée avec repère latéral,
distincte de l’action principale. Les outils Choisir/changer de face, Déplacer
et Centrer dans un trou sont regroupés sous « Ajuster la position » et utilisent
tous le style secondaire. Un outil actif se distingue par sa surface et son
repère latéral ; aucun outil de réglage ne prend le remplissage principal.

La confirmation de position occupe un bloc séparé par de l’espace et une surface
teintée. Elle reste l’unique action principale de ce groupe, avec un chevron pour
la suite du parcours. Les coches de progression et tous les comportements sont
conservés. Surfaces, élévations, focus et couleurs viennent des jetons existants ;
le bouton principal garde une cible d’au moins 44 px et le texte revient à la ligne.

### Enfoncement et confirmation de pose — 24 novembre 2026

Installation réutilise le même outil de déplacement après fixation : deux axes
tangents sur une surface, un axe d’insertion dans un trou. « Régler l’enfoncement »
expose cette seconde possibilité sans ouvrir Position précise. Le centre désigné,
l’axe, le support, l’orientation et le mouvement sont conservés ; seule la profondeur
change. L’aperçu suit le geste, le relâchement enregistre un réglage annulable.

Chaque tâche propose une confirmation explicite de position. Confirmer le capteur
ouvre l’aimant ; les deux restent accessibles dans n’importe quel ordre. Les cartes
confirmées gardent une coche, le texte « Position confirmée » et les jetons
`--success-soft` / `--success`, même lorsqu’une autre carte est ouverte. L’état
actif reste distinct par l’élévation et un repère latéral. Les confirmations sont
des repères de progression de la session d’atelier, jamais une validation de
détection. Elles portent sur la référence et la pose exactes : modifier un composant
demande sa reconfirmation, naviguer ou lire le mouvement ne l’efface pas. Revenir à
la pose confirmée par Annuler retrouve sa confirmation. Un nouveau modèle ou une
nouvelle session recommence ce suivi. Aucun changement du centrage initial ni de
la politique de propositions. Traductions, focus et cibles suivent le socle existant.

### Sélection pédagogique de l’aimant — 24 novembre 2026

Dans les caractéristiques de l’aimant, trois champs natifs ordonnés portent la
forme/fixation, les dimensions réelles puis les puissances disponibles. Cylindres,
blocs, boîtiers à visser à plat, filetés et à emmancher sont accessibles quel que
soit le capteur. Les dimensions sont triées par volume d’enveloppe croissant ;
les moments scalaires publiés sont classés à dimensions identiques, sans classer
les valeurs absentes ni les variantes à plusieurs moments. Un niveau unique est
annoncé comme tel. Aucun curseur ne crée de puissance ou de dimension fictive.

La référence et le matériau apparaissent en conséquence, dans une carte avec
la silhouette exacte. Les variantes partageant dimensions et moment restent
choisissables à ce stade. L’explication du matériau est visible ; la valeur du
moment, sa limite et sa source sont repliées. Surfaces, typographie, focus et
cibles de 44 px réutilisent les jetons existants, dans les huit langues.

Le choix exact voyage dans le montage, sa reprise, le résultat et le dossier
soumis. La politique des propositions initiales reste distincte et inchangée ;
une forme différente n’est plus une raison de remplacer un choix enregistré.

### Usage produit — 20 novembre 2026

L’administration accueille quatre blocs de lecture : indicateurs, parcours,
points d’arrêt et difficultés. Les cartes réutilisent les surfaces `panel-block`,
les parcours le contrôle segmenté et les barres `progress-mini`, les nombres
`t-metric`. Les difficultés détaillées utilisent des disclosures natifs. Le choix
facultatif de mesure, en bas de l’espace client, donne deux boutons de même poids.
Aucun nouveau jeton. États vide, chargement et erreur distincts, huit langues
réactives, cibles de 44 px et comportement mobile du socle conservés.

### Configuration directe et aperçus en mouvement — 20 novembre 2026

Dans Résultat, l'absence d'essai enregistré n'affiche plus d'invitation à tester un
couple. La configuration garde son accès de retour aux couples ; sans sélection,
l'invitation à choisir le capteur reste disponible. Les résultats effectivement
enregistrés et les réserves de compatibilité sont conservés. La phrase introductive
des options est supprimée afin d'aligner l'image et le bloc de configuration.

Les capteurs et aimants des couples proposés et du résultat tournent lentement
avec la même caméra et les mêmes modèles que les aperçus historiques. Un seul
contexte WebGL rend leurs scènes indépendantes et transmet chaque image fraîche
à leur canevas visible : ils ne sont plus remplacés par des instantanés définitifs.
Les gestes restent locaux à la vignette ; le rendu suit ses dimensions et son
clipping natif. Les scènes hors champ sont démontées, l'onglet masqué suspend la
boucle et la dernière vignette démontée libère le moteur. La réduction des
mouvements désactive la rotation et l'amortissement. WebGL indisponible ou perdu
conserve le repli dessiné de la référence exacte. Aucun nouveau jeton de design.


### Suggestions et configuration — 20 novembre 2026

Les critères actifs ne sont affichés qu'une fois dans les bulles bleues de l'en-tête.
Les fiches regroupent les caractéristiques dans une liste à libellés, avec une icône
16 px décorative par ligne. La distance d’activation rejoint cette liste : la valeur
reste qualifiée « indicatif, à confirmer ». La plage documentaire et sa référence,
la distance typique publiée ou l'absence de publication restent distinctes.
Un unique encart « Points de vigilance » par produit conserve les réserves thermiques,
les compromis mécaniques, le besoin d'adaptateur et les incompatibilités électriques.
Désactiver ou remplacer un filtre n'efface pas les écarts aux réponses initiales.

Dans Résultat, le produit est illustré dans la fiche supérieure à droite. Le bloc
« Configurer votre capteur » ne répète pas cette image : il ne contient que les
champs de câble et de connexion, en pleine largeur. Les cas sans sélection et
PCB restent inchangés. Surfaces, typographie et actions sont communes aux deux
parcours produit.


### Atelier : expliquer l’instant et alléger la lecture — 9 novembre 2026

Dans l’atelier client, « À cette position » précède l’état de détection, issu du même calcul nominal que le circuit. Le départ MK04/M04 hors détection n’est plus présenté comme un verdict défavorable sur tout le mouvement. Un obstacle ou un mouvement non défini conserve une explication d’action spécifique ; aucun état positif n’est forcé et aucun montage n’est déplacé.

La lecture par défaut se limite à cet état, une invitation à observer le circuit, l’identité du couple et trois légendes courtes des couleurs de la vue 3D. La zone jaune n’est expliquée que si cette plage de sensibilité existe. Une seule mention « Simulation indicative » reste visible. Les explications du reed, de la lampe, du repère et les réserves du modèle restent accessibles derrière « En savoir plus », fermé par défaut. Les erreurs de calcul et les limites de zones affichées restent visibles lorsqu’elles surviennent. Le circuit électrique et toutes les commandes sont conservés.

Le volet utilise les jetons, la typographie et le focus existants, avec une cible de 44 px pour son ouverture. Les libellés accessibles suivent le même état instantané que le texte visible.


### Rendez-vous après soumission — 9 novembre 2026

Après confirmation réelle de soumission, le dialogue remercie le client et
confirme « Projet envoyé ». La recherche du commercial reste invisible : sans
attribution, pendant la recherche ou en cas d'erreur, seul ce message de complétion
apparaît, sans mention d'indisponibilité ni relance technique. Le contact résolu
pour le pays, la ville et l'industrie courants et son calendrier configuré viennent
compléter cette confirmation. Aucun contact ni lien n’est inventé. Les créneaux fictifs du mode démonstration sont explicitement identifiés.
Le suivi permet de rouvrir la confirmation, sans promettre un rendez-vous.
Le dialogue conserve les jetons existants et peut défiler sur un écran peu haut.
La vérification d'adresse requise avant une première soumission reste distincte.

Avant envoi, les contrôles de soumission existants alimentent un dialogue listant
les éléments à compléter. Il indique explicitement que le projet n'est pas envoyé.
Pour un NDA requis non vérifié, les champs client manquants sont nommés séparément,
sans réclamer les champs réservés à Standex. Un accès ouvre le formulaire NDA.
Les règles d'envoi, de consentement et de preuve NDA ne sont pas assouplies.
Les erreurs de volume ou de préparation du partage 3D rejoignent la même liste.

L’atelier client dispose désormais d’une scène centrale et d’une colonne de lecture à droite à partir de 1024 px. Le verdict et la légende complète y sont déplacés sans supprimer de texte, de mesure, de réglage ni d’état. Le circuit électrique reste toujours présent dans la scène. La chronologie conserve son bandeau coloré, son curseur et sa précision, sous la scène. Les réglages et les explications défilent indépendamment sur ordinateur ; sous 1024 px, tout reste dans le flux vertical. La scène conserve son instance et sa caméra lors du redimensionnement. Les jetons existants sont réutilisés.

Le calendrier de démonstration est restauré pour un commercial identifié sans lien de réservation. Il indique le fuseau horaire, affiche uniquement les créneaux futurs, et précise avant/après confirmation qu’aucune invitation réelle n’est créée. L’adaptateur Outlook utilise la même interface avec disponibilités et confirmation serveur. Aucun repli silencieux du réel vers la démonstration. Les dates et horaires sélectionnés héritent du texte contrasté de leur bouton. Le raccordement et la recette IT sont décrits dans [outlook-booking.md](outlook-booking.md).


### Définition du mouvement et tâches de pose — 5 novembre 2026

Le choix exclusif Coulisse / Pivote garde son contrôle segmenté avec pictogrammes.
Le pointage vient en premier, sous Axe de rotation ou Direction du déplacement :
Pointer deux points et Perpendiculaire à une face, chacun avec une légende courte.
Amplitude et sens forment un second groupe ; les axes du modèle et coordonnées
restent dans un volet replié. Le curseur et Voir fermé / Voir ouvert sont communs
à Mouvement et Installation. Permuter ouvert / fermé enregistre la convention
sans déplacer le modèle ni ses attaches ; mesures et événements la suivent.

L'action primaire valide puis ouvre Installation. Un accès direct avec un
mouvement non validé présente un choix explicite de validation ou de poursuite,
avec focus accessible. Installation affiche une liste de deux tâches numérotées,
Capteur et Aimant, avec l'état À placer / Face choisie, distincte d'un choix exclusif.
Le statut signifie seulement qu'une face est choisie, sans qualifier la détection.
Surfaces, élévations, typographie et focus utilisent les jetons existants.


### Pointage et installation en mouvement — 5 novembre 2026

Le premier point d’un axe porte un repère numéroté de 28 px dans la scène,
indépendant du zoom et sans capturer les clics. Il suit son support et disparaît
à la validation ou à l’annulation. Couleurs, halo et typographie reprennent les jetons.
Le curseur d’aperçu reste disponible dans Mouvement et Installation, avec la même
ouverture ou le même temps de clip. Passer à un outil de pose suspend la lecture
et conserve cette position ; le déplacement sur la face et son annulation
conservent également la pose affichée. Aucun nouveau déplacement automatique.
La préparation des zones partage les calculs invariants et utilise jusqu’à trois
tâches en arrière-plan, avec progression et annulation communes. Les seuils,
la grille, les exclusions mécaniques et les orientations préparées restent identiques.

### Format de modèle 3D — 5 novembre 2026

Le libellé d’import précisait initialement l’extension `.glb`. Une aide toujours présente sous
ce contrôle, même après chargement, annonçait GLB uniquement, 30 Mo maximum et
textures incluses. Elle utilise `t-caption` et l’encre secondaire existante,
revient à la ligne sur mobile et décrit le champ pour les lecteurs d’écran.
Les huit langues sont couvertes. L’ajout de STEP et les plafonds actuels sont décrits
dans les sections Import STEP et Atelier du 9 décembre.

### Industries traduites — 5 novembre 2026

Les 21 industries utilisent les mêmes libellés localisés dans le formulaire,
l’annuaire, les récapitulatifs de responsabilité, la fiche projet et le rapport.
Un changement de langue actualise les choix et la valeur affichée sans modifier
la sélection enregistrée. Les identifiants Quickbase restent anglais dans les
données et le routage. Le champ reste une liste simple, sans aide ni confirmation.

### Localisation et rendez-vous côté prospect — 4 novembre 2026

L’étape Avec Standex conserve la saisie libre de ville lorsque la recherche ne
donne aucun résultat ou est indisponible. Aucun avertissement sur le référentiel
ou la répartition commerciale n’apparaît. L’aide de sélection n’est affichée
que lorsque des résultats existent. L’attribution GeoNames est déplacée dans
le panneau Documents, hors du formulaire d’envoi.
Après envoi, la recherche du commercial reste invisible : aucun dialogue ne
s’ouvre pendant la résolution, en cas d’absence de responsable ou d’erreur.
Le dialogue et son accès dans le suivi apparaissent uniquement pour un contact
identifié. Les réponses périmées d’un autre pays, ville ou secteur sont ignorées.

### Visibilité des responsabilités actives — 4 novembre 2026

Les règles enregistrées apparaissent avant le formulaire dans une section
« Responsabilités actives ». Chaque règle a son encart `notice-success`, un
libellé pays/industrie en `t-title-s` et une mention de sa portée nationale.
Le bouton « Modifier » sélectionne cette règle dans le formulaire sans écrire
de données. « Configurer une responsabilité » distingue les champs de saisie
des règles actives, visibles même lorsqu’aucun pays n’est sélectionné.
Une liste vide explique explicitement le recours à la géographie.

### Industrie déjà attribuée — 4 novembre 2026

Lorsqu’un pays et une industrie sont déjà attribués à la personne affichée,
un état `notice-success` nomme le responsable et indique qu’aucun enregistrement
supplémentaire n’est nécessaire. Le bouton d’attribution est remplacé par cet
état, et le retrait reste disponible avec sa confirmation habituelle. Un autre
responsable ou une industrie sans exception conserve le parcours d’attribution.

### Structure des fiches de l’annuaire — 4 novembre 2026

Chaque fiche propose deux boutons visibles : « Profil » et « Responsabilités
commerciales » (pour un commercial actif). Le profil regroupe prénom, nom,
fonction et photo, puis un encart « Prise de rendez-vous » pour le lien personnel.
Les responsabilités regroupent les territoires géographiques et les exceptions
nationales par industrie, dans deux blocs métier distincts. Un seul panneau est
ouvert à la fois. Les actions de compte et de désactivation restent dans le menu
secondaire. Les boutons indiquent leur état développé et contrôlent le panneau
nommé correspondant. Surfaces, typographie et cibles reprennent les jetons existants.
Cette organisation remplace l’ancien bloc « Photo et territoires ».

### Pays — 4 novembre 2026

Les sélecteurs de pays partagent les mêmes libellés localisés que le CRM.
« République tchèque (Tchéquie) » conserve les deux appellations dans une seule
entrée, classée à R en français. Les 249 codes ISO sont complétés par le Kosovo
(XK), déjà accepté par le référentiel serveur. Les contrôles natifs et leurs
surfaces restent identiques ; aucun code de pays enregistré n’est renommé.

### Industrie et titre du projet — 4 novembre 2026

Le champ Industrie se place entre Entreprise et E-mail dans Avec Standex. La liste
native utilise la surface remplie et des libellés traduits dans les huit langues. Le champ
reste seul : aucune aide, aucun encart de suggestion, statut ou bouton de confirmation.
La valeur affichée, préremplie ou choisie, est acceptée lors de l’envoi du formulaire.
Depuis le 6 novembre, Claude propose automatiquement le titre et l’industrie à la
sortie du questionnaire, sans encart, case à cocher ni mention dans le parcours.
Les protections existantes des projets NDA et des valeurs saisies restent actives.
Les responsabilités nationales par industrie utilisent
les mêmes contrôles et le même récapitulatif avant/après que les territoires.
Typographie, surfaces, focus et cibles de 44 px reprennent les jetons existants.
Le texte de revue réserve la confirmation d’envoi au dossier destiné aux ingénieurs Standex.

### Territoires et portraits — 4 novembre 2026

L’annuaire ouvre « Photo et territoires » depuis les actions de la personne.
Les sélections de pays et de régions utilisent les surfaces remplies du socle,
des cases natives et des cibles d’au moins 44 px. La confirmation présente la
répartition avant/après dans une table, avec les responsables non modifiés et
les zones non attribuées. Les messages de conflit utilisent `notice-warning`.
Les portraits ronds partagent le même composant entre annuaire et réservation,
avec repli sur la photo Microsoft puis les initiales. La ville du prospect est
sélectionnée dans une liste avec région ; une modification efface la résolution.
La réservation ouvre le lien configuré, sans calendrier de démonstration dans
le parcours réel. Aucun nouveau jeton ni animation n’est ajouté.

### Transactional customer emails — 3 November 2026

The Supabase signup and magic-link email uses the official light-background
lockup, obtained through `documentLogoSource`, without modification. It displays
at 240 px wide with at least 24 px horizontal and 28 px vertical clearance on
mobile. Detect Blue, Electronics Gray, the blue 10% tint and white surface are
resolved from the existing brand definitions by `tools/build-customer-email.ts`.
The generated HTML necessarily contains literal email-safe sRGB colors and a
resolved logo path: email clients cannot render BrandLogo or site CSS variables.
This export exception does not introduce an alternate brand definition.

Presentation tables and inline styles provide an email-compatible layout with
a 600 px maximum width, a 52 px action, 18 px body copy and at least 14 px secondary
copy. Arial/Helvetica are local fallback fonts; no remote font or tracking pixel
is loaded. The white logo area remains explicit for dark-mode clients. Some mail
clients may still force color inversion; actual Outlook/Gmail dark-mode checks
remain part of deployment acceptance. Images carry alt text and the action remains
usable when images are blocked. Regenerate the email whenever brand assets change.

### Customer email access — 3 November 2026

The account screen uses the existing BrandLogo, language picker, typography,
filled inputs, panel surfaces and status notices. Email access is primary;
existing-password access is a secondary action. New visitors do not see a
registration step before project submission. Pending verification is shown as
an informational state, never as a completed submission.

Controls keep 44 px minimum targets and visible focus. Email fields occupy a
full row; actions wrap on narrow screens. The language selector and logo wrap
without compressing the brand lockup. The confirmation screen consumes the
email token only after an explicit button press. No new design token, color,
animation or global dark mode is introduced. New interface messages cover all
eight supported languages; deployment documentation and email templates are English.

### Brief projet imprimable — 2 novembre 2026

Le téléchargement client utilise une mise en page A4 distincte de la fiche de
revue interne. Le nom du projet ouvre le document, puis viennent les coordonnées
du prospect et le calendrier/volume, les besoins de l’application, la solution
étudiée, et la préparation de l’échange (questions, confidentialité, historique,
références). L’export ne reproduit plus le résumé Markdown en bloc.

Logo officiel via `documentLogoSource`, Source Sans 3, bleu/gris et surfaces issus
des jetons existants. Grilles de deux ou trois colonnes pour les valeurs courtes,
lignes à libellés pour les descriptions, marges d’impression et pied de page
avec pagination totale. Les commentaires longs se poursuivent avec un titre de
suite ; mots, références longues et caractères internationaux restent entiers.
Le rendu local est à 300 dpi. Un espace de notes est ajouté en fin de document
si la place le permet. Le JSON complet reste joint, sans notes internes.

Le montage d’une machine décrit son mouvement effectif, sans reprendre les
positions ouvertes/fermées de la démonstration préalable. Les réserves et les
limites des résultats restent visibles ; aucune estimation n’est une validation.
Les données sans choix explicite restent inconnues, notamment le connecteur.

Avec Standex conserve une seule formulation visible de l’accord d’envoi et ne
présente plus de délai promis de réponse d’un ingénieur.

### Pile du circuit et envoi Standex — 2 novembre 2026

Les schémas de contact représentent une pile à un seul élément : un trait long
et un trait court plus épais, horizontaux, espacés de 4 unités SVG et raccordés
en leur centre au fil vertical. La couleur suit celle du circuit ; le trait
long reprend son épaisseur. Aucun trait de courant animé ne traverse l’espace
entre les deux pôles. Référence de symbole :
[pile à un élément, Siemens](https://symbols.radicasoftware.com/226/electronic-symbols/22/battery-single-cell).

Avec Standex ne demande plus de cocher une relecture du résumé technique.
Cette confirmation ne bloque plus l’envoi ; aucun acquittement n’est inventé
dans les instantanés historiques. L’accord d’envoi du contenu reste explicite.

### Installation dans le modèle importé — 2 novembre 2026

Le parcours conserve ses cinq étapes. Les caractéristiques de l’aimant utilisent
un volet natif avec chevron visible et cible de 44 px. La mesure libre est
facultative et repliée par défaut dans Essai. Les deux accès à la lecture
(barre et Essai) partagent préparation, annulation et pause ; le bleu reprend
`--signal` avec texte `--standex-abyss`. Aucun jeton nouveau.

Installation propose une recherche indicative de positions dans les zones C1 %,
sur la seule face plane connectée d’origine. Toute l’empreinte rectangulaire
conservatrice de l’aimant doit rester couverte par les triangles de cette face :
les bords, trous et îlots séparés sont exclus. Orientation, écart et support
restent inchangés. Les positions sont parcourues avec un compteur ; la scène
se place au rapprochement maximal échantillonné. Une absence de résultat
conserve le montage. Les résultats sont invalidés par toute autre modification
ou relecture de géométrie. La recherche se limite au domaine du modèle et
reste une suggestion indicative, sans qualification physique du montage.


### Lobes complets sans coupure d’affichage — 30 octobre 2026

La grille catalogue s’étend automatiquement, axe par axe, lorsqu’un lobe atteint
son bord. Les surfaces gardent leur arrondi issu du même calcul que le point et
la lampe ; aucun cercle décoratif ni nouvelle zone d’activation n’est ajouté.
Le calcul reste dans le worker, sans changement de caméra ou de commandes.
Les zones mortes, exclusions mécaniques et couleurs existantes sont conservées.
Les bornes explicites des rapports d’audit restent des recadrages intentionnels.

### Commande de lecture toujours visible — 30 octobre 2026

« Lancer le mouvement » se place à gauche de la rangée d’actions de la scène
sur ordinateur (à partir de 1024 px), avant l’import 3D. Son fond utilise
`--signal`, son texte `--standex-abyss`, avec les élévations existantes.
Sous 1024 px, il reste dans une barre dédiée au-dessus de la grille et utilise toute la largeur. La barre
réserve sa propre hauteur et ne recouvre aucun contenu. Le même bouton conserve
les états lecture, pause, préparation et annulation, y compris après import dans
le parcours catalogue client. Depuis le 2 novembre, une seconde commande partage
exactement le même état dans l’étape Essai du modèle importé. Les restrictions de mouvement restent inchangées. Cible ≥ 44 px,
libellé multiligne si nécessaire, surfaces et élévation issues des jetons existants.
Une seule commande de barre est montée à la fois lors d’un redimensionnement ;
le guide Essai conserve son accès supplémentaire.
Le témoin de calcul se trouve à 8 px du bord supérieur de la scène.
Le sélecteur 3D/coupe est masqué uniquement dans l’atelier ; les outils de coupe
restent disponibles aux autres consommateurs. La fiche MK06 regroupe les cinq
tailles actives dans un champ rempli, avec dimensions et caractéristiques mises à jour
ensemble. Les badges techniques répétitifs ont été retirés de la grille catalogue.

Référence contraignante. Les règles opérationnelles condensées sont dans
`AGENTS.md` ; ce document en est la version complète et fait autorité en cas
d'écart.

Référence unique du produit pour toute évolution visuelle. Ce document décrit la
**forme** : couleurs, typographie, formes, élévations, mouvement, règles de
composants. Il ne décrit aucun comportement métier.

## 1. Principes

1. **La lumière remplace les bordures.** Une séparation grise de 1 px est un
   dernier recours ; on hiérarchise par élévation (`--e-1` → `--e-4`), par
   surface (`--surface`, `--surface-sunken`, `--surface-tint`) et par espace.
2. **Sobriété technique, pas austérité.** Bleu Detect pour la structure et
   l'action, gris Electronics pour l'encre, couleur d'état seulement quand elle
   informe.
3. **Lisibilité non négociable.** Corps 18 px, champs et libellés ≥ 16 px,
   cibles tactiles ≥ 44 px, focus visible partout, contraste AA minimum.
4. **Le mouvement explique, il ne décore pas.** Toute animation est annulée
   sous `prefers-reduced-motion: reduce`.
5. **Aucune dépendance ajoutée.** Tout le mouvement est en CSS natif.

## 2. Couleurs

Valeurs de charte, jamais altérées :

| Jeton                        | Valeur                        | Usage                        |
| ---------------------------- | ----------------------------- | ---------------------------- |
| `--standex-blue`             | `oklch(0.3665 0.0662 254.28)` | actions, titres, structure   |
| `--standex-blue-75/50/25/10` | déclinaisons OKLCH            | états, teintes, pilules      |
| `--standex-gray`             | `oklch(0.4539 0.0061 228.93)` | encre courante               |
| `--standex-gray-75/50/25/10` | déclinaisons OKLCH            | textes secondaires, fonds    |
| `--standex-abyss`            | `oklch(0.2261 0.0353 251.2)`  | fond des sections immersives |
| `--standex-deep`             | `oklch(0.2717 0.0444 252.09)` | popovers immersifs           |

Surfaces et encre : `--background`, `--surface`, `--surface-sunken`,
`--surface-tint`, `--foreground`, `--heading`, `--ink`, `--muted-foreground`.

États : `--success` / `--success-soft`, `--warning` / `--warning-soft`,
`--destructive` / `--destructive-soft`, `--signal` (bleu-cyan de détection) et
`--signal-glow` pour les halos de champ magnétique.

Les deux valeurs de texte les plus sensibles sont figées à
`--muted-foreground: oklch(0.54 0.0102 252)` et
`--warning: oklch(0.53 0.098 72)` afin de rester au-dessus de 4,5:1 sur la toile
claire. Les valeurs locales de `.immersive` ne sont pas remplacées.

| Couleur d'état sur sa teinte claire | Contraste |
| ----------------------------------- | --------- |
| Succès sur `--success-soft`         | 5,07 : 1  |
| Danger sur `--destructive-soft`     | 5,23 : 1  |
| Avertissement sur `--warning-soft`  | 4,81 : 1  |

Sur la toile claire `--background`, `--warning` atteint 5,02 : 1 ; sur blanc pur,
il atteint 5,38 : 1.

Traits : `--hairline` (0.10) et `--hairline-strong` (0.18) — teintés bleu, jamais
gris neutre.

### Alias de l'atelier 3D

L'atelier magnétique et le sélecteur de langue ont leur propre feuille CSS et ne
peuvent pas utiliser directement les classes Tailwind. Trois alias, définis en
tête de `src/components/standex/workshop/workshop.css`, y relaient les jetons du
socle. Ils ne portent aucune valeur littérale : ce sont des renvois.

| Alias            | Renvoie vers           | Usage                                       |
| ---------------- | ---------------------- | ------------------------------------------- |
| `--mw-surface`   | `--surface`            | panneaux et cartes de l'atelier             |
| `--mw-field`     | `--popover`            | champs, listes déroulantes, options natives |
| `--mw-on-accent` | `--primary-foreground` | texte posé sur une action pleine            |

En contexte `.immersive`, ces trois alias suivent automatiquement les jetons
sombres : aucun `background: white` ni `color: white` ne subsiste dans l'atelier.

### Contexte immersif

`.immersive` est une **classe de section**, pas un thème global. Elle bascule les
mêmes jetons vers une palette sombre (fond abyss, surfaces translucides,
primaire blanc sur bleu). `.dark` reste présent pour shadcn mais n'est pas
utilisé par l'espace client.

## 3. Typographie

Familles : **Source Sans 3** variable (texte), **Lato** (repli historique),
**IBM Plex Mono** (valeurs, mesures).

Échelle, en jetons composés `font` :

| Jeton                          | Rôle                                                         |
| ------------------------------ | ------------------------------------------------------------ |
| `--t-display-xl` / `-l` / `-m` | titres d'accueil, graisse 300 (Light), fluides via `clamp()` |
| `--t-title-l` / `-m` / `-s`    | titres de section, cartes, panneaux (600)                    |
| `--t-body-l`                   | corps par défaut (18 px)                                     |
| `--t-body`                     | corps dense (16 px)                                          |
| `--t-caption`                  | légendes (14 px)                                             |
| `--t-label`                    | sur-titres capitales espacées (14 px)                        |

Interlettrage : `--tracking-display` (-0.022em), `--tracking-title` (-0.011em),
`--tracking-body` (0), `--tracking-label` (0.08em).

Utilitaires prêts : `.t-display-xl`, `.t-display-l`, `.t-display-m`,
`.t-title-l/m/s`, `.t-body-l`, `.t-body`, `.t-caption`, `.t-label`, `.t-metric`
(monospace tabulaire pour les mesures).

Les chiffres sont tabulaires (`font-variant-numeric: tabular-nums`) pour que les
tableaux de valeurs ne dansent pas.

## 4. Forme

`--r-xs` 0.5rem · `--r-sm` 0.75rem · `--r-md` 1rem (= `--radius`) ·
`--r-lg` 1.25rem · `--r-xl` 1.75rem · `--r-2xl` 2rem · `--r-pill` 999px.

Règle : contrôles = `--r-sm`, cartes et panneaux = `--r-lg`, surfaces
héroïques = `--r-xl`/`--r-2xl`, grandes actions d'appel = `--r-pill`.

Géométrie de marque : la barre Standex inclinée à `-15deg`
(`--standex-slant`, `--standex-skew`), disponible en `.standex-bar` et
`.standex-rule`.

## 5. Élévation

`--e-0` néant · `--e-1` posé (carte au repos) · `--e-2` détaché (bouton primaire,
carte survolée) · `--e-3` flottant (menus, popovers, contenu de select) ·
`--e-4` modal (dialogues, feuilles). `--e-inset` ajoute un liseré de lumière
haut. Chaque niveau inclut un anneau `0 0 0 1px` très faible qui remplace la
bordure.

Matières : `--material-thin`, `--material-regular` et `--material-blur`
(`saturate(180%) blur(24px)`) pour les barres et surfaces translucides.

### Curseurs documentaires à crans

Un choix ordinal documenté peut prendre la forme d’un curseur à crans si plusieurs valeurs existent. Une valeur unique est affichée sans faux curseur. La valeur métier lisible précède toujours son code secondaire.

## 6. Mouvement

Courbes : `--ease-out` (sortie naturelle), `--ease-in-out`, `--ease-spring`
(apparition avec léger rebond), `--ease-glide` (superpositions).

Durées : `--d-instant` 90ms (pression), `--d-fast` 160ms (survol, champs),
`--d-base` 260ms (panneaux, onglets), `--d-slow` 420ms (apparition de contenu),
`--d-page` 620ms (changement d'étape), `--d-hero` 900ms, `--stagger` 55ms.

Animations : `standex-rise`, `standex-fade`, `standex-scale-in`,
`standex-sweep`, `standex-drift`, `standex-pulse`.
Utilitaires : `.anim-rise`, `.anim-fade`, `.anim-scale-in`, `.anim-stagger`
(cascade jusqu'à 6 enfants puis plateau), `.step-enter`, `.press`.
La classe `.reveal` est pilotée par `useReveal` et devient visible immédiatement
si `IntersectionObserver` n'existe pas ou si le mouvement réduit est demandé.

`@media (prefers-reduced-motion: reduce)` réduit toutes les durées à 1 ms et
neutralise les translations de survol et de pression. Aucune exception.

## 7. Règles de composants

- **Bouton** — coins `--r-sm`, hauteur ≥ 44 px sur toutes les tailles, pression
  `scale(0.975)`. `default` : bleu, `--e-2`, léger dégradé de lumière en haut,
  survol `--primary-hover` + `--e-3` + `translateY(-1px)`. `outline` n'est plus
  une bordure grise mais un liseré teinté en `inset box-shadow`. `lg` et `pill`
  sont des pilules.
- **Carte** — pas de bordure : `--surface`, `--r-lg`, `--e-1`. Titre en
  `t-title-m`, description en `t-caption`.
- **Champs (input, textarea, select trigger)** — remplis, pas encadrés :
  `--surface-sunken`, sans bordure, `--r-sm`, hauteur 2.75rem, padding
  0.75rem 1rem. Focus : fond `--surface` + anneau `0 0 0 2px var(--ring)`, sans
  outline en double. Textarea `resize-y`, min 6rem.
- **Onglets** — contrôle segmenté : piste `--surface-sunken`, `--r-sm`,
  padding 4 px ; onglet actif en `--surface` + `--e-1`, sans bordure ni
  soulignement.
- **Badges** — pilules teintées sans bordure ; variantes `default`, `secondary`,
  `outline`, `destructive`, `success`, `warning`.
- **Superpositions** (dialogue, feuille, popover, menu, infobulle) — coins
  `--r-lg` (infobulle `--r-xs`), `--e-3`/`--e-4`, pas de bordure, voile
  `oklch(0.2261 0.0353 251.2 / 0.32)` avec flou 3 px, entrée en `--ease-glide`
  sur 260 ms.
- **Curseur (slider)** — piste 6 px, poignée blanche 24 px avec `--e-2` qui
  grossit à 1.08 au survol et à la saisie.
- **Progression** — 6 px, coins pleins, remplissage `--primary`.

### Classes de composition

- `.surface`, `.surface-raised`, `.surface-interactive` : niveaux de matière
  sans bordure structurelle ; `.material` ajoute transparence et flou aux
  barres collantes.
- `.panel-block` et `.panel-block-lg` : groupes métier et grands ensembles,
  avec espace, rayon et élévation homogènes.
- `.notice-info`, `.notice-warning`, `.notice-danger`, `.notice-success` : états
  sémantiques lisibles ; la couleur ne porte jamais seule l'information.
- `.code-block` : JSON, traces et résumés techniques en monospace, avec
  défilement horizontal plutôt que rupture de données.
- `.t-display-*`, `.t-title-*`, `.t-body-*`, `.t-caption`, `.t-label` et
  `.t-metric` : seule échelle typographique applicative.
- `.anim-*`, `.step-enter`, `.press` et `.reveal` : vocabulaire de mouvement
  natif, intégralement neutralisé en mouvement réduit.
- `.immersive` : contexte sombre borné aux démonstrations et à l'atelier ; il ne
  constitue pas un thème global.

## 8. Trois moments signature

1. **Comprendre** — le héros et l'aimant pédagogique associent zones de commutation,
   déplacement direct et retour d'état dans une seule carte immersive.
2. **Concevoir** — l'espace projet utilise un rail segmenté, une question calme
   à la fois et des panneaux contextuels qui préservent toujours le contexte.
3. **Vérifier** — l'atelier magnétique passe en matière immersive, tandis que le
   banc et la console R&D restent denses, lumineux et strictement hérités du
   même socle.

## 9. Garde-fous conservés

Le bloc `[data-readable]` de `src/styles.css` reste la protection de lisibilité
des espaces client et internes : tailles minimales réelles, cibles 44 px, focus
renforcé, tableaux lisibles et défilables. Il n'impose plus de rayon ni de
couleur de composant — c'est le rôle du système ci-dessus.

Les tables applicatives sont placées dans un conteneur défilable. Les contrôles
ont une cible minimale de 44 px, un focus visible, et le texte d'interface est
maintenu à 14 px minimum au rendu, y compris dans l'atelier dense.

## 10. Logo

Fichiers officiels dans `public/brand/`, référencés uniquement par
`src/components/standex/brand-logo.tsx` :

| Fichier                        | Usage                                      |
| ------------------------------ | ------------------------------------------ |
| `logo-lockup.png` (600×141)    | logo primaire sur fond clair               |
| `logo-lockup-reversed.png`     | logo primaire sur fond sombre              |
| `logo-mark.png` (120×117)      | bloc « S » seul, fond clair (chrome dense) |
| `logo-mark-reversed.png`       | bloc « S » seul, fond sombre               |
| `favicon-32.png`               | favicon navigateur                         |
| `apple-touch-icon.png`         | écran d'accueil iOS (180×180)              |
| `icon-192.png`, `icon-512.png` | `site.webmanifest`                         |

- **Taille minimale** : le lockup ne descend jamais sous 185 px de large, soit
  44 px de haut (ratio 600/141 → 187 px). Le composant force ce plancher.
  Lorsque la place manque (en-tête sous 640 px), on bascule sur le bloc « S ».
- **Zone de protection** : `0,51 × H` à gauche et à droite, `0,34 × H` en haut
  et en bas — demi-largeur du bloc « S » sur les côtés, hauteur de son plus
  petit segment au-dessus et au-dessous.
- **Clair / inversé** : version claire sur fond clair, version inversée sur
  fond sombre ou photographique.
- **Interdits** : recolorer, remodeler ou étirer, ajouter une tagline, poser le
  logo sur un fond chargé.
- Les fichiers livrés sont des **PNG** alors que la charte recommande le SVG
  pour le web. Le jour où les SVG officiels arrivent, seul `brand-logo.tsx`
  change.

## 10 bis. Socle de l'espace de travail interne

### Beta status - 3 November 2026

The shared `/standex` workspace navigation displays a visible `Beta` badge
above the Projects, Tasks and Dossiers tabs, including on small screens.
It uses the existing Badge component and `t-caption` typography. The label
applies to the internal project and lead-management workspace; it does not
change its routes, role checks, actions or saved data. Quickbase integration
is a separate planned capability and is not implied by the badge.

Classes introduites pour `/standex` et réutilisables partout ailleurs. Toutes
leurs valeurs viennent des jetons.

- `.segmented`, `.segmented-item`, `.segmented-thumb` — navigation en contrôle
  segmenté. Le pouce glisse via `--seg` (index actif) et `--seg-count`. Sous
  640 px, la barre défile horizontalement et l'onglet actif est marqué par sa
  surface, sans pouce animé. Chaque onglet fait au moins 44 px de haut.
- `.skeleton` — attente : une forme qui annonce le contenu, balayée par
  `standex-sweep`. Le mot « Chargement… » reste présent pour les lecteurs
  d'écran, jamais seul à l'écran.
- `.toast-region`, `.toast`, `.toast-leaving` — pastilles flottantes en bas à
  droite, pleine largeur sur mobile. **Règle d'emploi : le succès d'une écriture
  part en pastille ; une erreur ou un refus reste en place, à côté de l'action
  refusée.** Le chronomètre se suspend au survol et au focus.
- `.anim-nudge` — deux oscillations courtes pour attirer l'œil sur un bloc
  d'erreur déjà visible. Jamais utilisé pour signaler un succès.
- `.field-row`, `.field`, `.field-actions` — rangées de formulaire alignées :
  libellés, champs et textes d'aide se posent sur les mêmes lignes grâce à
  `grid-template-rows: subgrid`, avec repli en colonne quand `subgrid` manque.
  `.field-actions` colle le bouton à la ligne des champs.
- `.num` — valeurs numériques alignées à droite en chiffres tabulaires.

### Socle du tableau Projets

- `.workbar` — barre de travail compacte, collante sous l'en-tête grâce à
  `--standex-header-h`, publiée par l'en-tête de `/standex`. Matière
  translucide, une seule ligne : recherche, tiroir de filtres, tri, affichage.
- `.workbar-progress` — filet de rechargement. Une actualisation ne vide jamais
  un tableau déjà lisible : elle pose ce filet et `aria-busy` sur le résultat.
- `.chip` et `.filter-count` — un filtre actif est une pilule teintée, retirable
  là où elle se lit ; le compteur du tiroir dit combien de filtres agissent.
- `.stage-pill` — étape du projet, teintée par `data-tone`
  (`success`, `warning`, `muted`, défaut bleu). Le libellé anglais reste
  l'information ; la couleur n'est qu'un repère de balayage.
- `.stage-gauge` — quatre barres inclinées de la marque, décoratives
  (`aria-hidden`), qui situent l'étape dans le cycle.
- `.progress-mini` — avancement des tâches ; la valeur chiffrée reste affichée
  à côté, la barre ne porte jamais seule l'information.
- `.data-table` — lignes-objets : chaque ligne est une carte posée (`--e-1`),
  séparée par l'espace, repérée par un liseré `--row-accent`, sans bordure de
  grille. En-têtes collants en `.t-label`, colonnes de valeurs en `.num`.
- `.pipeline-rail` et `.pipeline-card` — pipeline en rail horizontal défilable
  avec accroche, jamais deux rangées de quatre colonnes.

Les primitives montées par ces écrans sont migrées dans le même commit :
`dropdown-menu.tsx` l'a été pour le menu de compte (rayons, tailles de texte et
cibles de 44 px conformes).

### Socle de la fiche projet et de l'écran Tâches

- `.kpi-row` / `.kpi` — bande de repères : quatre tuiles posées (`--e-1`),
  libellé en `.t-label` majuscule, valeur en `.t-title-s`, chiffres mesurés en
  `.t-metric`. Jamais un tableau de définitions serré. Une valeur absente reste
  écrite « inconnu » en clair, elle n'est jamais remplacée par un zéro.
- `.status-pill` — état d'une tâche : pilule teintée sans bordure, teinte par
  `data-status` (`in_progress` bleu de marque, `blocked` danger, `done` succès,
  le reste posé sur `--surface-sunken`). Le libellé traduit porte seul le sens ;
  montée comme déclencheur de sélection, elle garde ses 44 px de haut.
- `.task-row` — une tâche tient sur une ligne : état, contenu, rôle et personne,
  échéance et retard, bouton d'ouverture. Sous 48 rem, la ligne se replie sur
  trois colonnes sans rien masquer.
- `.task-more` — les champs rarement touchés (échéance, rôle, motif « sans
  objet ») se déplient sous la ligne via `grid-template-rows: 0fr → 1fr` ; ils
  ne s'empilent plus en permanence. Transition neutralisée sous
  `prefers-reduced-motion: reduce`.
- `TaskRow`, `StatusPill` et `sortByUrgency` vivent dans `crm-shared.tsx` : la
  fiche projet et l'écran Tâches partagent une seule définition, pour que les
  deux lectures ne divergent jamais. L'ordre d'urgence est le même des deux
  côtés : retard décroissant, puis bloquées, puis échéance la plus proche, puis
  sans échéance. Aucune tâche n'est masquée, seul l'ordre change.
- Les onglets de la fiche sont un contrôle segmenté (`.segmented`) avec
  `role="tablist"`, `aria-controls` et panneaux `role="tabpanel"`.
- Les formulaires de la fiche utilisent `.field-row` / `.field` /
  `.field-actions` : libellé, champ et aide alignés sur la même grille, actions
  d'enregistrement en fin de bloc, indicateur d'attente dans le bouton.
- `.person-row` — ligne-personne des réglages : initiales, identité, fonction,
  état de compte, puis menu d'actions. Une personne désactivée est atténuée,
  jamais masquée. Un seul formulaire d'une ligne est déplié à la fois.
- `.account-pill` — état de rattachement d'un compte : neutre, en attente ou
  rattaché. Teinte de fond seulement, aucune bordure.
- `.timeline`, `.timeline-entry` — journal des actions groupé par jour, lu du
  plus récent au plus ancien, paginé côté écran par tranches de 20.
- Les capitales viennent du CSS (`text-transform`), jamais de la chaîne. Aucune
  capitale d'insistance au milieu d'une phrase.

### Bandeau de tête unique

- `<AppHeader>` (`src/components/standex/app-header.tsx`) est le seul bandeau du
  produit : espace client, banc interne `/internal`, espace `/standex` et atelier
  magnétique. Même matière, même élévation, même ordre de lecture — retour, logo,
  contexte, centre, puis zone de droite dont le **premier** élément est toujours
  `LanguagePicker`. Un écran n'écrit plus son propre en-tête.
- Il publie sa hauteur réelle dans `--standex-header-h` (via `ResizeObserver`) sur
  `document.documentElement` et sur un éventuel conteneur `[data-readable]` : tout
  élément collant (`.workbar`) se cale dessous sans valeur écrite à la main. Le
  hook `usePublishedHeaderHeight()` sert aux écrans qui gardent une mise en page
  propre, comme l'accueil immersif.
- `tone="reversed"` bascule le verrou de marque en version inversée sur fond
  sombre. Les anciennes règles `.mw-header`, `.mw-brand`, `.mw-back`,
  `.studio-header`, `.studio-brand` et leurs variantes responsives ont été
  supprimées avec l'adoption ; il ne reste aucun chrome de tête dupliqué.

### Atelier magnétique

- Un circuit compact, placé sous « Affichage », relie alimentation, reed et
  lampe à l'état du contact calculé. La lampe, la position des lames et le
  libellé rendent cet état lisible sans dépendre de la couleur. L'état inconnu
  affiche un point d'interrogation, sans courant. Le menu passe devant ce
  schéma non interactif ; les gestes de la scène restent disponibles. Le
  mouvement suit les jetons existants et s'arrête en mouvement réduit. Sur
  téléphone, le circuit se place en bas à droite pour libérer le centre de la
  scène et la deuxième ligne de commandes.

- L'atelier utilise l'échelle typographique unique par des alias locaux
  `--mw-t-body`, `--mw-t-dense`, `--mw-t-label`, `--mw-t-title`, `--mw-t-title-m`,
  `--mw-t-title-l`, `--mw-t-display`, définis dans `.mw` comme de simples renvois
  vers `--t-*`. Aucune taille écrite à la main.
- Le plancher aveugle `font-size: max(0.875rem, 1em)` posé sur tous les éléments
  de l'atelier a été retiré : `1em` se résolvant contre `.mw` (16 px), il
  ramenait à 16 px tout ce qui devait rester en `--mw-t-dense` et élargissait la
  colonne de réglages. Les deux garde-fous réels du même bloc restent en place :
  `min-height: 44px` sur les contrôles et le `:focus-visible`.
- La fiche capteur en surimpression (`sensor-card.css`) suit le même socle : ses
  32 tailles écrites à la main sont remplacées par les renvois `--mw-t-*`
  choisis par rôle (titre de fiche, sous-titres, corps, légendes), les valeurs
  mesurées passent en `var(--font-mono)` tabulaire, et les renvois sont
  redéclarés sur `.sensor-card` parce qu'un `<dialog>` peut être monté hors du
  sous-arbre `.mw`. Le verrou de marque du bandeau de la fiche est rendu par
  `<BrandLogo tone="reversed">`, jamais recomposé en texte.
- Contraste du bandeau de la fiche (§8, mesuré) : le bandeau est toujours peint
  sur le dégradé sombre, il porte donc la classe `immersive`. Le sous-titre, la
  catégorie, la note de contacts et le libellé « Dimensions du corps »
  utilisaient `--hairline-strong` — un jeton de trait, 1,9:1 sur le dégradé. Ils
  passent à `--muted-foreground` (5,0 à 7,5:1). Un jeton de trait ne sert jamais
  de couleur de texte. En contexte sombre, `--success` est éclairci
  (`oklch(0.78 0.11 168)`, 7,8:1) : la valeur claire tombait à 2,6:1.
- Le sélecteur de langue n'a plus de plafond de largeur en pixels : un nom de
  langue tronqué est le pire défaut possible sur le contrôle que cherche
  justement qui ne comprend pas la langue affichée. La rangée du bandeau passe à
  la ligne. Vérifié en 390 px et 320 px dans les huit langues.
- Exceptions assumées et documentées :
  - `--mw-flow-duration` (jeton local) — la boucle continue du courant du schéma
    n'a pas d'équivalent parmi les six durées du socle.
  - `--mw-legend-dot-radius` (jeton local, 2 px) — la puce de légende est un
    carré de 7 px ; le plus petit rayon du socle (8 px) la transformerait en
    rond et effacerait la distinction entre puce carrée et pastille ronde.
  - Les textes des schémas SVG sont dimensionnés en unités utilisateur du
    `viewBox` : ils suivent l'échelle du dessin, pas l'échelle typographique CSS.
  - Les matériaux Three.js, les dégradés de scène et les couleurs de rendu du
    catalogue capteur restent des données techniques, jamais des jetons.
  - Les filets de séparation encore présents dans l'atelier sont des séparateurs
    de scène interne, pas la bordure grise 1 px proscrite par la règle 2.

#### Parcours guidé du modèle importé (lot 1, 22 octobre 2026)

Sans modèle importé, l'atelier reste inchangé. Dès qu'un GLB (ou un exemple)
est ouvert, un bloc `.mw-guide` apparaît en tête de la colonne de réglages,
au-dessus de « Lancer le mouvement » et des réglages avancés : cinq étapes
Modèle → Pièces mobiles → Mouvement → Installation → Essai, **une seule
développée**, la scène restant visible à droite.

- Navigation des étapes : grille de boutons ≥ 44 px sur `--surface-sunken`,
  étape courante en `--surface-tint` + `--e-1`, `aria-current="step"`.
- Choix exclusifs (Coulisse/Pivote, Capteur/Aimant, Sur une surface/À travers
  une paroi) : contrôle segmenté `.mw-segmented`, `role="radio"`.
- Arborescence des pièces : liste indentée par `--depth`, noms du fichier en
  `translate="no"` (jamais traduits), pièce mobile en `--surface-tint`.
- Champs numériques remplis sans bordure (`--mw-field`), invalidité signalée
  par `aria-invalid` et un anneau `--destructive`, valeur précédente rétablie.
- Couleurs ajoutées seulement dans la scène Three.js (exception documentée) :
  surlignage des pièces mobiles, axe en tirets, points relevés.
- Toutes les couleurs suivent le contexte `.immersive` de l'atelier
  (`--foreground`, `--heading`, `--surface*`), jamais les jetons de marque bruts.
- La source du contact (illustratif, non prédit) est affichée dans l'étape
  Essai, à l'endroit où on lit le résultat.

Revue indépendante du lot 1 (22 octobre 2026) :

- Avec un modèle importé, le parcours passe **en premier** ; les gabarits
  D1/D3 et le bouton « Lancer le mouvement » général sont retirés de la
  colonne, la distance d'activation réelle reste juste sous le parcours.
- Boutons secondaires du parcours sous `.immersive` : `--surface-sunken` +
  `--heading` (contraste mesuré ≥ 10:1), jamais `--standex-blue` sur sombre.
- Saisie refusée : message `.mw-field-error` (`role="alert"`, `--destructive`)
  avec les bornes, en plus de `aria-invalid` ; jamais de retour silencieux.
- Pointage refusé (points confondus, supports non solidaires, traversant
  incompatible) : encart `.notice-warning` dans l'étape Installation.
- Démonstrations : raccourci `.mw-demo-shortcut` (pilule ≥ 44 px) à côté de
  « Importer mon modèle 3D », refermé après un choix ; le café annonce les
  produits qu'il impose.
- Mouvement réduit : « Lancer le cycle » est désactivé et expliqué, les pas
  ◀ ▶ et le curseur restent disponibles.
- Aucun débordement horizontal à 1265 px ni à 390 px (champs `min-width: 0`).

Lot 2 — animations du fichier et repères (22 octobre 2026) :

- Étape Modèle : liste `.mw-clip-list` des clips dans un encart `.notice-info`,
  nom exact `translate="no"` et durée en `.t-metric` ; un clip refusé dit
  pourquoi (morphing, squelette, échelle, non rigide, piste orpheline).
- Étape Mouvement : contrôle segmenté « Définir le mouvement » / « Animation du
  fichier », la seconde option n'existant que si un clip pris en charge existe.
- Étape Essai : temps du clip (`.t-metric`) au lieu de l'ouverture pour une
  animation générale ; boutons ⏮ ◀ ▶ ⏭ ≥ 44 px ; bloc `.mw-markers` sur
  `--surface-sunken` (sans bordure) pour la « distance entre les repères »,
  toujours distinguée de l'écart capteur–aimant et de l'entrefer.
- Scène : repères et cote en couleur de rendu Three.js (exception documentée).

Revue lot 2 (22 octobre 2026) :

- Menu « Essayer un modèle de démonstration » : surface OPAQUE `--popover` /
  `--popover-foreground`, élévation `--e-4`, défilement interne ; il passe
  au-dessus du verdict et de la scène sans les laisser transparaître.
- Refus d'échelle à l'import : encart `.notice-warning` `.mw-units-retry` sous
  les actions principales, sélecteur d'unités et « Réessayer avec ces unités » ;
  aucune unité devinée, montage précédent intact jusqu'à validation.
- Étape Essai : bloc `.mw-switch-events` sur `--surface-sunken` — résumé
  « fermeture(s) / ouverture(s) » en `.t-metric`, liste repliable d'événements
  (boutons ≥ 44 px sur `--surface-tint`) qui placent la lecture ; pas
  d'échantillonnage et source de l'illustration (ligne nominale publiée, plage
  du guide ou repli 15 / 18 mm) en `.t-caption`.

## 11. Ce qui reste ouvert

### Atelier pédagogique interne — 27 octobre 2026
Complément sources15:57 : distances du registre publié affichées avec référence et aimant exacts dans Sources et limites, séparées des bornes up/to ; variantes66/85/90 non fusionnées. F1 garde son repère frontal entre faces, sans requalification enD1. Aucun nouveau jeton.
Extension catalogue autorisée15:41 : les zones d’activation estimées sont superposées aux vrais corps sélectionnés, sans capsule générique de remplacement. Bandeau constant « Simulation indicative · distances à confirmer avec Standex » et statut Modèle66 adapté / distances documentées / analogie ; paramètres/centres/axes estimés repliés. Coupe du même évaluateur avec enveloppe produit simplifiée, sans nouveau jeton. Le résultat/reprise conserve une trace indicative nonqualifiante, jamais un contact binaire promis.
Complément15:32 : un seul accordéon « Position et environnement » en produit simple rassemble D1/D3, trajectoire, orientation et environnement ; capteurs PCB sans commande de câble. Aucun nouveau libellé ni jeton.
En-tête mobile client (complément 15:28) : placement explicite en deux rangées, retour / marque+titre / fermer puis contexte+statut / langue. Le contexte est un frère de la zone titre, pas son enfant comprimé ; ses retours à la ligne utilisent toute la largeur réservée de la seconde rangée. Cibles ≥44px, typographies et jetons inchangés. Bureau et autres panneaux conservent leur disposition.
Complément client embedded (recette mobile 15:19) : `.mw-client-pedagogical` identifie ce seul contexte, sans changer le staff ni la scène normale. Sous 1024 px, la grille entière défile verticalement avec deux rangées `max-content` : scène/chronologie puis réglages, jamais une rangée résiduelle comprimée ; les deux blocs n'ont pas de défilement imbriqué. Sur bureau, chaque colonne peut défiler sans compresser la scène ou la chronologie. Les références du couple en tête reviennent à la ligne dans la largeur disponible. Aucun nouveau jeton.
Contre-revue client : contexte générique persistant adjacent au verdict, en `notice-info t-body`, indépendant du défilement de la colonne ; en-tête « Exemple générique », statut d’enregistrement réservé au produit. Action « Comprendre les zones de détection » ; détails Form66 repliés dans Sources et limites. Réglages mécaniques et environnement existants en divulgation progressive, sans circuit binaire ni nouveau jeton.
Lot UX 28/10 (demande explicite du propriétaire, qui lève le masquage du circuit en mode client) : un « Circuit de principe · état indicatif » compact (`.mw-circuit-ped`) réutilise le schéma existant sous le menu « Affichage », piloté par le même état pédagogique que le bandeau — favorable allumé, défavorable éteint, variable/indisponible/non caractérisé en inconnu — jamais par le contact binaire historique. Le banc staff reste sans circuit. Les volumes 3D sont rendus en surface lisse à sommets partagés issue des mêmes échantillons que le verdict (aucune nouvelle physique, aucun pont sur les zones nulles ni les obstacles) ; la clé du volume ignore la translation de l’aimant pour rester affichée pendant la lecture, la coupe suit le plan choisi. La colonne de découverte avant import ne propose que trois choix (disposition, mouvement, quart de tour) ; les curseurs numériques restent disponibles après import et en exploration.
Intégration client autorisée : le même atelier de l’étape 2 conserve le corps produit opaque, les commandes et le montage du dossier. L’indisponibilité du repère produit est un bandeau textuel du socle ; les sources manquantes et distances documentaires se replient dans « Sources et limites ». L’exploration Form66 est déclenchée explicitement avec retour au couple, sans panneau parallèle ; aucune représentation électrique binaire dans ces états. La légende produit et la légende exploratoire sont distinctes. Le retour Résultat conserve l’indisponibilité produit, jamais un favorable exploratoire. Aucun nouveau jeton.
Le mode expérimental réutilise la colonne et les scènes de l’atelier. Lot causes/légendes (27 oct., contre-revue 4311e3ca) : le bandeau a trois étages dans `.mw-verdict-banner` (état `t-title-s` + « Estimation indicative » `t-caption` ; cause `t-body` ; constats nominaux et remède `t-caption`) ; pendant la lecture la cause est remplacée par « Mettre en pause pour analyser la cause », jamais une cause ancienne. Légende pédagogique : pastille pleine `--standex-blue` arrondie `--r-pill` = corps générique opaque ; carré `--standex-gray-25` = centres où l’aimant rencontre ce corps ; hachures `--standex-gray-75`/`--standex-gray-25` = chevauchement possible avec une pièce importée. Coupe : corps plein `.mw-cut-body` si le plan le traverse, sinon contour pointillé `.mw-cut-body-projection` ; les légendes longues de la coupe sont en HTML (`figcaption.mw-ped-cut-caption`, `t-caption`, retour à la ligne) sous la zone de dessin, jamais en texte SVG tronquable. Bornes : libellé en police courante, nombre + unité seuls en `.t-metric`. Jargon et chiffres de calcul repliés dans « Sources et limites ». Bulle 3D du corps `.mw-ped-body-label` : masquée à toutes les tailles (mode pédagogique seulement, recettes 12448 puis 1b3dcbb) car elle se repliait en 4 lignes et recouvrait reed et lobes, sur téléphone comme sur bureau ; la légende complète reste sous la scène dans `.mw-legend`, avec la légende de coupe et les repères N/S. Aucun nouveau jeton. Les volumes nominaux distinguent signal cyan et sensibilité intermédiaire ambre ; les collisions sont neutres dans la coupe. La coupe dimensionne son repère en pixels réels pour préserver les légendes 14 px sur téléphone. Les contrôles utilisent les surfaces, élévations, typographies et boutons du socle ; aucun nouveau jeton. L’état de placement reste textuel et ne représente pas un contact électrique. Le bandeau sépare état et cause par un espacement réel ; la légende reste dans le flux visible sous la chronologie, y compris sur téléphone. Les intervalles chronologiques sont proportionnels au temps, sans supprimer de transitions. Les commandes 3D/coupe restent accessibles dans un groupe, jamais masquées par un ancêtre image. La profondeur minimale rejoint course et décalage dans la colonne existante, avec valeur mm en t-metric, cible44px et focus du socle.

### Atelier intégré — lisibilité et placement (23 octobre 2026)

Le même `.mw-stage` utilise la hauteur réellement disponible dans le panneau
client ou l'écran autonome. Sur grand écran, la colonne de commandes mesure
360 à 400 px ; elle est l'unique zone de défilement des réglages. Le parcours
et l'arbre n'ont plus de défilement imbriqué ni de panneau décoratif interne.
La scène absorbe la hauteur restante, la chronologie reste en dehors du
défilement. Sur téléphone, scène et chronologie précèdent les commandes qui
défilent dans l'espace restant. Aucun texte n'est réduit pour gagner de la place.
Sources, résumé et outils secondaires rejoignent le même défilement de commandes.
Sur téléphone, les étapes et le cadrage sont des sélecteurs natifs de 44 px ;
les actions d'import/résultat se replient dans « Modèle et résultat ».

Axes X/Y/Z et course sont accessibles directement ; course nulle et mouvement
non prêt donnent une prochaine action explicite. L'installation réaffiche les
pièces fixes sans changer la sélection. L'arbre simplifié masque uniquement les
parents sans maillage ayant un seul enfant ; les noms, chemins et sélections
restent ceux du fichier, avec accès à l'arbre complet.

Les commandes Vue d'ensemble / pièce mobile / capteur / aimant utilisent les
boutons du socle et les surfaces opaques `--popover` / `--popover-foreground`.
Le cadrage suit la pose courante sans remettre le zoom manuel à zéro ; il ne
modifie aucune pose du montage. Le support courant reste nommé et remplaçable
dans Installation. Les couleurs, rayons, typographies et mouvements gardent
les jetons existants et la neutralisation en mouvement réduit.
L'en-tête autonome conserve le composant partagé avec le bloc S inversé pour
réserver la hauteur au travail ; le verrou complet n'est jamais rétréci.

- La console `/standex` ne peut être validée de bout en bout sans session staff
  et rôle attribué par le backend. Son écran d'authentification et son état
  protégé restent néanmoins couverts visuellement.
- Les couleurs des matériaux Three.js et du catalogue capteur restent des
  données de rendu technique. Elles ne doivent pas être remplacées par des
  jetons CSS au risque de modifier la lecture des modèles.
- Les primitives shadcn non montées dans les parcours actuels conservent leur
  structure amont. Elles seront migrées lorsqu'un écran produit les adoptera,
  plutôt que modifiées sans recette réelle.
- Primitives shadcn encore en dette de migration, nominativement :
  `accordion.tsx`, `calendar.tsx`, `chart.tsx`, `context-menu.tsx`, `drawer.tsx`, `hover-card.tsx`,
  `menubar.tsx`, `navigation-menu.tsx`, `sidebar.tsx`, `sonner.tsx`, `switch.tsx`,
  `toggle.tsx`. Elles utilisent encore `border`, `bg-background`,
  `shadow-lg`, `duration-200` ou `text-sm`. Chacune doit être migrée sur le socle
  dans le commit qui la monte sur un écran, jamais après.

### Fond des visuels produit

`--surface-product` reste clair dans les sections immersives, pour détacher les boîtiers sombres. Les vignettes 3D utilisent une caméra commune pour comparer les tailles.

### Catalogue et navigation — retour utilisateur V2

Le sélecteur de langue et le menu restent groupés à droite dans les en-têtes de projet et de panneau. Les filtres actifs associent un anneau primaire, une graisse renforcée et un compteur textuel. Le repère de 50 mm est un texte HTML de légende, indépendant du redimensionnement du dessin SVG. La vue 3D est proposée par défaut ; la même échelle et le cadrage individuel restent contrôlables. Les petites références peuvent ainsi être agrandies sans changer leurs dimensions. Les vignettes conservent la limite de quatre contextes WebGL et le respect du mouvement réduit.

### Corrections du parcours du 16 septembre 2026

L'atelier présente deux actions en tête : import secondaire et validation primaire.
Les boutons d'approche peuvent revenir à la ligne ; ils conservent leur cible de
44 px et une marge intérieure. Câble et réglages avancés sont des dépliants dans
la colonne de contrôles, sans positionnement flottant. Les liens STEP/datasheet
utilisent une surface claire, le texte courant et l'élévation existante.
Le formulaire de contexte reste visible. Le NDA utilise la fenêtre modale du
socle, avec fermeture accessible de 44 px. Aucun nouveau jeton de marque.
Les demi-couleurs des aimants 3D sont des matériaux de scène : repères visuels
seulement, sans attribution d'un axe magnétique caractérisé.
La progression conserve ses quatre libellés, son pouce et sa structure segmentée
à toutes les largeurs ; les sous-textes explicatifs ne font plus partie de ce
rail afin de laisser la priorité au questionnaire.

### Corrections du 17 septembre 2026

Les panneaux plein écran sont rendus à la racine du document pour rester indépendants des transformations des cartes. Leur en-tête reste fixe, le contenu défile dans son propre espace. Dans l'atelier, les réglages et la scène ont des défilements indépendants ; la scène réserve la place des actions, du verdict et de la chronologie. Sur mobile les deux colonnes s'empilent.

Le menu Affichage utilise une surface opaque sombre et le texte clair du contexte immersif. Le catalogue complet est regroupé par familles et les compromis utilisent l'encart d'avertissement du socle. Les choix « Non défini » montrent un état sélectionné. Les exemples proposent uniquement Précédent et Suivant, sans rotation automatique ni commande de pause. Les portraits de responsables sont circulaires, avec nom et territoire en texte. Aucun nouveau jeton de marque.

Les noms du capteur et de l'aimant se masquent indépendamment. Les vignettes montrent les câbles ou gaines prévus par le modèle ; les références pour carte gardent leurs pattes. Le calendrier de démonstration utilise les boutons du socle, des cibles de 44 px et une fenêtre limitée à 90 % de la hauteur disponible avec défilement. La confirmation d'envoi remercie l'utilisateur, annonce le suivi Standex et accompagne la réussite d'une coche avec `anim-scale-in`, neutralisée en mouvement réduit. Le NDA précède la soumission ; les actions de suivi sont regroupées après l'envoi.

### Questionnaire client — composition validée

Le rappel du résultat attendu précède la carte. La carte associe l'avancement et
la catégorie, puis une question en `t-title-l`. Sur grand écran, la réponse
occupe trois parts et les exemples deux parts ; sur mobile, les exemples passent
avant le champ sans masquer de contenu. Le champ conserve un libellé visible.
À la question de montage, les choix structurés facultatifs sont visibles sans
dépliant, regroupés sur une surface teintée avec un choix « Je ne sais pas encore »
qui laisse le montage inconnu. La précision libre précède toujours la navigation
finale. Les exemples utilisent des puces de pagination manuelle, avec une cible
de 44 px, `aria-label` explicite et `aria-pressed` ; aucune rotation automatique
n'est autorisée.

## Carte de question — champ et exemple (9 octobre 2026)

- Champ de réponse (`.answer-field`, aussi sur les trois dimensions de la question 4) : fond `--surface`, bordure 1,5 px `--standex-gray-75`, `--standex-gray` au survol, `--standex-blue` au focus avec l'anneau unique `--ring`. Dérogation assumée à « la lumière remplace le trait » : c'est l'affordance d'un champ, pas un séparateur. Gray 75 plutôt que Gray 50 car Gray 50 n'atteint pas 3:1 sur blanc.
- Libellé « Votre réponse » et « Question X sur 6 » en casse normale, SemiBold ; seule la pastille de catégorie garde les capitales.
- Exemple (`.questionnaire-examples`) : note sans fond ni coins, filet gauche 2 px `--standex-blue-25`, retrait 14 px, icône ampoule + « Exemple » en Detect Blue, texte italique Electronics Gray entre guillemets, aligné sur le haut du champ ; sous 768 px il passe sous le champ.
- Navigation : flèches précédent/suivant (44 px, aria-label), points décoratifs rapprochés (6 px), actif Detect Blue, autres Gray 25. Aucun défilement automatique ; fondu neutralisé sous `prefers-reduced-motion`.
- Progression remplie de 1/6 dès la question 1 ; « Question précédente » masquée à la question 1 ; focus automatique dans le champ sur desktop (≥ 768 px, pointeur fin).

### Connecteurs — divulgation progressive (12 octobre 2026)
Chaque tuile documentée montre son aperçu géométrique avant sélection dans une grille à deux colonnes. Le bouton du socle, avec état sélectionné explicite et dimensions en `t-metric`, est un frère de l’aperçu : la rotation ne sélectionne pas le connecteur. Le nom choisi et la confirmation Standex restent visibles ; seules les sources et limites sont regroupées dans un dépliant natif fermé par défaut, sans aperçu supplémentaire. Aucun lien, dépliant ni canevas interactif n’est imbriqué dans le bouton de sélection. Les couleurs du repli SVG utilisent les jetons existants, sans nouveau jeton.

### Découverte Reed — 13 octobre 2026
Retouche parallèle : les deux lobes principaux ont des flancs continus se resserrant vers une racine sous le boîtier, un capuchon arrondi et une proportion verticale allongée. Les racines ON sont explicitement contraintes et élargies sous le boîtier dans les deux orientations, sans bouchon HOLD/OFF ; réduction progressive loin des attaches, petites racines latérales émoussées, croix OFF et séparations diagonales conservées.
Finition du courant : les tirets partagés câble/contacts utilisent `--reed-current` et un trait de 1,5 unité SVG, distinct des lames fermées `--reed-closed` à 2,5 unités ; la lumière du flux reste perceptible sur le trait plein sans changer l'état ni la boucle.
La carte d'accueil présente un capteur générique complet en boîtier avec câble, opaque par défaut. L'intérieur optionnel montre les lames, jamais une LED fictive. Le contact extérieur associe symbole et texte. Les zones ON translucides utilisent `--signal`, HOLD des hachures `--muted-foreground`, OFF la surface sombre ; elles représentent la commutation, pas des lignes de champ. Les deux orientations utilisent un pouce glissant, les autres commandes des boutons du socle. La poignée seule neutralise le défilement tactile ; cible 56 px, déplacement 2D et focus visible. Les contours et hachures restent immobiles. Fermé, le boîtier, les lames et le statut prennent `--reed-closed` ; des tirets parcourent le câble et, en vue intérieure seulement, les contacts. La boucle utilise `calc(var(--d-hero) * 2)` et `--ease-in-out`, disparaît ouvert et reste statique sous mouvement réduit. Les couleurs, rayons et transitions renvoient aux jetons existants, avec neutralisation sous mouvement réduit. Dérogation couleur demandée par le propriétaire : `--reed-closed: oklch(0.82 0.16 85)` (jaune ambré électrique), `--reed-current: oklch(0.98 0.06 100)` (jaune pâle très lumineux), définis uniquement sur `.reed-discovery` dans le socle CSS. Le cyan des lobes et le thème global restent inchangés. Aucune nouvelle dépendance.

Révision PIC intentionnelle : les silhouettes originales sont des régions géométriques pédagogiques, pas un dipôle ni une calibration. À 90°, quatre volumes arrondis aux bords intérieurs plats bordent une croix OFF régulière. En parallèle, les grands lobes allongés sont verticaux, les petites gouttes latérales. Les mêmes polygones échantillonnés sont dessinés et testés ; ON intérieur, HOLD entre contours, OFF extérieur/couloirs, sans disque de masquage. L'invitation initiale est une main fantôme non interactive, sans texte : déplacement faible, cycle `calc(var(--d-hero) * 6)` avec pause et `--ease-in-out`. Elle disparaît à la prise ou première flèche et reste terminée en mémoire de l'onglet ; mouvement suspendu hors écran/onglet masqué, main statique sous mouvement réduit. Les zones sont visibles par défaut ; « Champ magnétique » garde une légende de commutation indicative. La légende revient naturellement à la ligne au lieu d'imposer trois rangées. Finition visuelle : la scène occupe toute la largeur intérieure, sans retrait supplémentaire ; son débordement visible et les marges de la carte protègent la poignée de 56 px et son focus. Le libellé visible « À 90° » conserve « Perpendiculaire » comme nom accessible et infobulle, sans césure ni réduction typographique. Seuls les deux jetons électriques locaux ci-dessus sont ajoutés ; changement de modèle pédagogique explicitement demandé.
- Coupe pédagogique client : hauteur de dessin bornée (clamp 400 px – 100dvh-280 px – 720 px), SVG en flex-basis 0, pour éviter que la mesure du SVG n'agrandisse sa propre viewBox.

### Atelier client — continuité des zones (28 octobre 2026)
La colonne de découverte conserve disposition, mouvement et quart de tour. Un choix explicite de passage latéral ou de pivot règle le dégagement mécanique du parcours ; il ne recherche jamais un verdict favorable. Aucun réglage automatique à l'ouverture, à la restauration ou dans le montage importé.

Avant la première lecture, les orientations du cycle complet sont préparées avec progression et annulation ; le même adaptateur fournit les poses des clips importés. La durée du clip et le calcul du verdict restent ceux de la pose courante. Les volumes ne sont jamais mélangés entre orientations : l'orientation calculée la plus proche est annoncée. Les intervalles à évolution rapide non résolus par les sondes restent explicitement approximatifs et invitent à mettre en pause pour un recalcul exact ; ils ne portent aucune certification de précision. Le contrôle sur trois rayons centraux est un indicateur local, pas une validation globale de la topologie. Le premier calcul peut prendre du temps selon le couple et le montage.

Les surfaces sont construites dans le worker puis réutilisées. Les enveloppes mobiles masquent les fragments par le même test de séparation des boîtes complètes que le moteur ; aucun ancien masque n'est conservé pendant la lecture. La coupe utilise une section spatiale du même volume pendant la lecture et son calcul direct en pause. Ses contours linéaires remplacent les pixels sans raccorder les lobes à travers une cellule ambiguë ou invalide. Ni les seuils, ni les classes, ni la calibration ne changent.

Les notes restent dans le bandeau, jamais dans le flux du canevas. Les matériaux Three conservent les deux couleurs de zone existantes. Aucune nouvelle dépendance ni nouveau jeton.

### Retours utilisateur — démonstration du 28 octobre 2026

Le circuit est toujours visible, sans commande pour le masquer. Il représente un contact illustratif à sensibilité médiane, ouvert ou fermé, issu de la même réponse nominale que les zones ; A conserve sa seule borne prudente. Une pose non calculable désactive le schéma et porte un message explicite, sans point d’interrogation ni faux état réel. « Voir les contacts » rend le corps transparent et montre le même état dans la scène. Le jaune indique une dispersion de sensibilité, pas l’hystérésis. Les contacts sont symboliques, pas une reproduction qualifiée de chaque Form A/B/C.

La sensibilité est visible en tête de colonne. Disposition, mouvement et quart de tour restent les choix principaux ; un seul curseur d’écart minimal entre boîtiers complète l’approche. Les préréglages explicites se rapprochent à 0,5 mm sans chevauchement, et le pivot de découverte parcourt 30°. Un dossier restauré ou un modèle importé conserve ses réglages. La préparation annonce son avancement et son démarrage automatique dans le bandeau ; aucun changement de hauteur ne réinitialise la caméra manuelle.

La largeur des lobes centraux suit une hypothèse qualitative inspirée des dessins Standex, partagée par le calcul et le rendu. Les distances sur les axes calibrés restent identiques, les orientations perpendiculaires et collisions restent exclues. Cette largeur n’est pas présentée comme mesurée ; la limite est repliée dans Sources et limites. Pas de nouveau jeton ni de dépendance applicative.


### Simplification MVP — 29 octobre 2026

Cette révision remplace les choix de découverte et de contact du 28 octobre : l’entrée « Comprendre les zones de détection » et le pivot avant import sont retirés. Approche/retrait et passage latéral restent disponibles ; les montages importés conservent leur rotation. Les anciens préréglages pivot sans import sont ramenés à une approche. Le curseur d’écart suit l’orientation dans la colonne.

Le contact illustratif utilise désormais la borne la plus sensible documentée de la classe (A : borne prudente seulement), et ferme donc dans le jaune nominal valide comme dans le vert. Le bandeau de placement conserve sa distinction favorable/variable. Une légende explique la dispersion et l’absence de garantie. Un point blanc cerclé Detect Blue indique le centre magnétique estimé : le recouvrement du corps de l’aimant avec un lobe ne suffit pas. Les positions invalides restent indisponibles, sans fermeture forcée. Le matériau du repère appartient à l’exception Three.js existante ; aucun nouveau jeton.

En approche axiale à +90°, le boîtier d’aimant compatible reçoit un demi-tour de présentation pour orienter sa bride vers l’extérieur. Les poses importées et les passages latéraux restent inchangés. Aucun seuil physique, distance calibrée ni contour de lobe n’est modifié.

Limite constatée : pour MK04/M04 B, le passage parallèle rectiligne sans chevauchement ne traverse pas les lobes secondaires avec le centre magnétique dans le modèle actuel. Trois activations ne sont donc pas promises ; le passage perpendiculaire montre deux fenêtres distinctes.


### Colonne épurée et D1 évasé — 29 octobre 2026

La sidebar client supprime polarité, matière ferromagnétique, température, statut technique du modèle et Sources et limites. Les données sources et le moteur restent disponibles dans le code et le laboratoire staff. Le bandeau indicatif reste présent. Le réglage s’intitule « Écart minimal entre le capteur et l’aimant ». Aucun paramètre enregistré n’est réécrit par cette suppression visuelle.

La morphologie qualitative central-lobe-2 développe progressivement la largeur loin du reed : compression longitudinale x’=x(1−a), avec a=0,98·cos⁸(angle)·(1−(x/L)²)²·smoothstep(u), u=clamp((r/L−0,7)/0,6,0,1), r=√(y²+z²). Hors |x|<L, la transformation est identité. La transformation est strictement croissante en x ; les axes x=0 et r=0 ainsi que l’orientation perpendiculaire restent inchangés. Point, volume, coupe, chronologie et circuit partagent la transformation ; les collisions utilisent la position réelle avant transformation. Ni la calibration ni les distances axiales ne sont réajustées. L’évasement est une hypothèse de présentation/calcul pédagogique, pas une mesure physique.

Recette numérique MK04/M04 B : demi-largeur centrale jaune environ 6,4 mm à r=14,2 mm, 7,35 mm à r=18 mm, puis fermeture du lobe avant r=22 mm. L’évasement ne signifie donc pas une largeur croissante à toute distance : le sommet reste fermé. Les valeurs ne constituent pas des nouvelles spécifications fabricant. Ce modèle peut être soumis à Claude avec les tests d’identité axiale, de monotonie, de symétrie N/S et de préservation des zones mortes.


### Évasement D1 visible — révision 3, 29 octobre 2026

La révision 2 était trop peu évasée. La révision 3 remplace x(1−a) par x·exp(−a), a=4·cos⁸(angle)·(1−(x/L)²)²·smoothstep(u), u=clamp((r/L−0,9)/0,45,0,1). La dérivée longitudinale exp(−a)·(1−x·∂a/∂x) reste positive car x·∂a/∂x≤0. Identité sur les axes calibrés, hors |x|<L et à 90° ; exclusion mécanique avant transformation. Même fonction pour volumes et activation, aucune qualification physique nouvelle.

MK04/M04 B, coupe y=0 : demi-largeur jaune environ 6,4 mm à r=14,2 mm, 9 mm à r=16 mm, 9,75 mm à r=18 mm et 9,1 mm à r=20 mm. La largeur à distance intermédiaire augmente de plus de 45 % par rapport à la racine accessible, avant fermeture du sommet. Les paramètres de ce profil restent une hypothèse pédagogique et non des valeurs mesurées.

La profondeur de l’évasement est |z| dans le repère reed de l’approche, et non √(y²+z²). Ce choix pédagogique anisotrope évite que les parties hors plan du volume remplissent visuellement la taille resserrée en projection de dessus. Il ne revendique pas la symétrie d’un champ physique exact.

### Réponse C1 % et coupe par la face plate — 29 octobre 2026

Cette décision remplace les déformations pédagogiques D1 décrites ci-dessus : aucune transformation de forme n'est appliquée. La réponse C utilise l'amplitude de A, autorisée seulement lorsque les deux moyennes de lame ont le même signe et dépassent la bande relative de 1 %. Les surfaces, le point, la chronologie et le circuit partagent cette réponse. La frontière de signe reste une hypothèse de modèle ; son aspect net ne constitue pas une mesure.

La coupe catalogue utilise le plan local XY à z=0, contenant l'axe du reed et la normale à la face plate du MK04. Le montage ne change pas avec la vue. Si le centre de l'aimant est hors du plan, son marqueur est masqué et une légende courte l'indique. Les commandes et le circuit occupent un espace propre au-dessus du tracé de coupe : ils ne recouvrent ni les axes ni les légendes, y compris sur mobile. Les légendes sur fond clair utilisent Electronics Gray. Aucun nouveau réglage ni jeton de design.

### Commandes pédagogiques et contacts visibles — 29 octobre 2026

Les classes de sensibilité documentées et prises en charge sont ordonnées sur un curseur horizontal : plus sensible et détection plus lointaine à gauche, moins sensible et aimant plus proche à droite. Le code de classe reste secondaire. Une seule classe ne crée pas un faux curseur ; les références de contact comme 1A ne deviennent pas une échelle de sensibilité. Les références MK15-B-X à MK15-F-X donnent bien accès au curseur ; G reste hors des nouvelles sélections tant que son seuil n'est pas modélisé.

Avant import, modifier l'écart minimal ou le décalage de l'aimant met la démonstration en pause à son point le plus proche ; son prochain lancement repart de loin. Un seul curseur de décalage signé, placé après l'orientation pour l'approche et retrait, translate l'aimant dans le plan de mouvement sans le tourner ; « Recentrer » ramène ce décalage à zéro. Il permet d'explorer la sortie d'une zone morte sans garantir une activation. Le passage latéral assure déjà ce balayage et n'ajoute pas ce réglage. Cette prévisualisation ne déplace aucun montage importé. Le bouton de pointage du câble n'apparaît qu'après import sur un capteur câblé.

Dans la visualisation explicite des contacts, les lames utilisent une ligne bleu sombre à l'ouverture et cuivre sombre à la fermeture, avec silhouette blanche et épaisseur écran constante, tracée au-dessus des lobes translucides. Les positions des lames et leur jonction restent celles du schéma interne ; leur épaisseur à l'écran est illustrative. Le courant animé conserve son arrêt sous mouvement réduit. Ni la couleur, ni ce traitement de lisibilité ne changent le modèle C1 % ou les seuils.

### Catalogue et affichages de l’atelier — 30 octobre 2026

Les onglets du catalogue respectent les marges de son en-tête. La recherche occupe une ligne complète ; les filtres se répartissent sur plusieurs lignes, avec une largeur lisible et une colonne sur téléphone. La commande de mouvement reste dans la barre persistante existante.

« Caractéristiques de l’aimant » désigne le seul produit modifiable dans ce sous-menu. L’affichage de la distance capteur–aimant est activé par défaut et indépendant des dimensions. Il concerne l’annotation de distance de la scène 3D avant import ; les mesures entre repères d’un montage importé conservent leur propre fonction. Les MK03, MK14, MK18, MK20/1 et MK20/2 sont classés en insertion dans un alésage, distincte des modèles à emmancher MK36/MK37/MK38.

Le Custom conserve le PCB et reçoit un surmoulage illustratif de type MK15. Seul le surmoulage devient transparent sur demande ; les contacts ne sont plus forcés au premier affichage. La coupe et le calcul suivent le centre du reed au-dessus de la carte. L’exclusion mécanique utilise deux enveloppes conservatrices (carte et surmoulage), sans remplir artificiellement tout l’espace au-dessus du PCB. Les dimensions restent illustratives, sans référence commandable.

La coloration axiale Nord/Sud est recréée lors d’un changement de géométrie afin qu’un cylindre ne conserve pas le programme de coloration d’un bloc. Le profil à méplat utilise son axe d’extrusion centré ; aucune pose ni polarisation physique n’est modifiée.

Les variantes N42 des trois modèles Press fit utilisent, sur demande utilisateur, une approximation magnétique de la même famille M36/M37/M38 (moments 49/75/101,5 du catalogue Packaged-Magnets). Le moment documentaire N42 reste inconnu ; le bandeau signale cette approximation et ne conclut jamais à un placement favorable qualifié. L’intégrale C1 %, ses seuils et les hypothèses d’insert équivalent restent communs à tous les rendus. Leur domaine affiché passe de ±24 à ±48 mm pour inclure les lobes secondaires au-delà des boîtiers longs ; la limite physique du moteur n’est pas changée. Aucun nouveau jeton de design.

### Calcul des zones — 30 octobre 2026

Un indicateur circulaire sans texte visible est placé en haut à gauche de la scène, sous les commandes de vue. Il apparaît dès le changement de paramètres et disparaît après calcul ou erreur ; les résultats anciens ne sont pas réaffichés. Son nom accessible annonce le calcul aux lecteurs d’écran. Surfaces, contraste et animation utilisent les jetons existants ; mouvement neutralisé si demandé par le système. La sensibilité n’est affichée que si des classes sont documentées pour le couple. Le MK07 partage son profil à pointe lisse et écrou entre scène, plan et STEP simplifié ; le câble est visuellement raccourci.


### Forme du contact dans le catalogue et l’atelier — 17 décembre 2026

Chaque carte de capteur et chaque proposition de couple indique les contacts
possibles avec leur désignation complète. Les tailles du MK06 ont leur propre
liste. Le MK01 affiche uniquement « Inverseur SPDT · forme C ». Les boîtiers
NO et NC des MK15 et MK24 restent réunis par gamme. La forme sélectionnée
détermine le boîtier affiché et enregistré.

Dans l’atelier, le groupe « Forme du contact » propose les boutons radio NO,
NC et SPDT disponibles. Le libellé complet et le comportement au repos et à
la détection accompagnent le choix. Une forme unique est en lecture seule.
Dès l’ouverture, le bouton coché correspond au circuit affiché. L’atelier
reprend une forme enregistrée ou demandée et, à défaut, présélectionne NO
quand le produit le permet. « Valider ce choix et voir le résultat » confirme
la forme affichée, même si l’utilisateur n’a pas touché au sélecteur.
La classe de sensibilité magnétique est présentée séparément.

Une même détection commande le schéma et les lames dans les vues 2D et 3D.
Au repos, le NO est ouvert, le NC fermé et le commun COM relié à NC pour le
SPDT. À la détection, les deux premiers changent d’état et COM rejoint NO.
Une seule des deux lampes de l’inverseur s’allume à la fois. Si la réponse
est indéterminée ou indisponible, aucune branche ne s’allume. Les étiquettes
et la position du contact permettent de lire le circuit indépendamment de la
couleur. La légende, les noms accessibles et le récapitulatif du projet
suivent les huit langues de l’interface et les jetons existants. Sur un écran
de bureau peu haut, la scène conserve au moins 340 px et la colonne de
commandes reste défilante. Sur mobile, la légende et le circuit sont côte à
côte au pied de la scène pour garder les trois bornes lisibles. Dans les
vignettes du catalogue, des suggestions et du résultat, la vue 2D et le rendu
3D partagent la forme illustrée. Le cache des images distingue les formes
afin de ne jamais réutiliser un dessin à deux fils pour un inverseur.

Pour un modèle STEP ou GLB, le schéma précise aussi « Aimant détecté » ou
« Aimant non détecté ». Cette ligne et l’état du circuit partagent la même
carte et le même libellé accessible. Un NC peut ainsi être fermé sans détection.
Sur mobile, le schéma reste dans la colonne de droite, à côté du bouton
« Orienter », même en l’absence de légende de classe A.
Le guide d’essai, la distance entre centres, les lames et la scène utilisent
l’instant exact du curseur. À l’arrêt, quand le centre reste hors des zones
calculées, une aide invite à vérifier l’alignement sous un autre angle.

Voir [l’audit des fiches et les exceptions](audit-formes-contact.md).

### Téléchargements des fiches produit et références MK06 — 17 décembre 2026

Deux liens compacts avec pictogrammes permettent de télécharger le STEP simplifié
et de consulter la fiche PDF. Ils restent au-dessus de l’action « Utiliser ce
capteur ». Un bouton d’information déplie les limites du STEP, les révisions et
les éventuelles sources complémentaires. Il est utilisable au clavier et au
toucher. La ligne utilise les jetons existants de légende, de contraste et de
focus. Les cibles mesurent au moins 44 px. Quand le panneau offre au plus
300 px, les libellés visuels se limitent à STEP et PDF. Les noms accessibles
restent complets.

La taille MK06 et, pour la taille 8, la forme du contact pilotent la vue de
face, le brochage, les caractéristiques et les deux fichiers. Les cinq fiches
NO portent le suffixe de sensibilité B. La fiche SPDT porte la référence
MK06-8-H. Pour une autre sensibilité NO, la fiche de série est proposée en
premier. La taille 10 reste consultable dans les anciens dossiers.

### Passage latéral Custom — 30 octobre 2026

Le préréglage de passage latéral est plafonné à la demi-course de 50 mm
acceptée par l'atelier. Le PCB Custom ne produit plus une configuration
invalide qui empêchait de sélectionner ce mouvement. Aucun montage importé,
seuil de détection ou volume magnétique n'est modifié.

### Installation et Résultat — 2 novembre 2026

Dans Installation, le groupe de rotation du composant choisi suit les commandes de pose et se replie par défaut : axes libres avant fixation, puis rotation dans le plan, pas de 90°, montage longitudinal parallèle/perpendiculaire et retournement à 180°. Le point et la face support restent conservés ; le centre est ajusté à la nouvelle dimension d’appui. Les champs, boutons et titres réutilisent les jetons et tailles existants, dans les huit langues.

Les zones indicatives restent visibles à travers les pièces importées : leur géométrie ne constitue pas un modèle de blindage magnétique. Les contrôles de chevauchement restent actifs pour le placement et la recherche des positions. Aucun seuil ni réponse C1 % ne change.

Résultat affiche les illustrations du couple effectivement validé et utilise le même capteur pour la configuration. Le titre indicatif est unique ; les détails répétitifs de modélisation quittent cet en-tête, tout en restant dans les données du dossier. Les actions sont ordonnées : Tester un autre couple (secondaire), puis Configurer votre capteur (primaire). Les entrées Replacer l’aimant et atelier câble sont retirées de Résultat en V1.

### Organisation du montage — 2 novembre 2026

Les cinq étapes restent identiques. Installation regroupe le choix du composant, le type de montage et les outils de fixation/déplacement dans une même surface. Choisir/changer la face sert uniquement à la fixation ; Déplacer sur la face active deux axes tangents et conserve la face finie, le support, les rotations et l’écart. Les réglages de position et de rotation sont repliés par défaut après les outils. La recherche conserve un bouton direct, ses explications passent dans un menu replié. Aucun réglage n’est supprimé.

Tous les menus natifs de la colonne de gauche portent un chevron orienté selon leur état, sauf ceux ayant déjà leur icône. Surface, rayons, focus et typographie reprennent les jetons existants ; cibles de 44 px et retour à la ligne conservés.

La recherche sur face échantillonne plus finement les lobes. Elle privilégie le seuil prudent et accepte, à défaut, une position au seuil de la lampe illustrative ; ce second cas est explicitement signalé. Les collisions, limites de face et critères physiques ne sont pas assouplis.


### Import et contrôle du montage — 5 novembre 2026

La barre principale aligne les actions sur le haut des boutons. La légende GLB reste sous le bouton d’import sans décaler les autres commandes ; le retour à la ligne et les cibles de 44 px sont conservés. Aucun nouveau jeton.

Dans un modèle importé, les boîtes englobantes servent de premier filtre de collision. Le contrôle vérifie ensuite les surfaces triangulées et les volumes fermés du fichier : un intérieur vide ou l’espace autour d’une porte inclinée ne devient plus un obstacle plein. L’appui sur la face reste autorisé, une pénétration reste indisponible. La recherche, le point courant et la chronologie partagent ce contrôle ; le circuit est calculé pendant Installation comme pendant Essai. Les corps catalogue restent des enveloppes conservatrices, sans changement des lobes, des seuils ni du modèle magnétique.


### Orientation de départ et vitesse — 5 novembre 2026

Une nouvelle fixation de l’aimant propose une orientation dans le plan rapportée au capteur à la position affichée. Les deux orientations orthogonales sont comparées par le calcul commun ; cette proposition ponctuelle conserve le point cliqué et reste modifiable et annulable. Aucun effet ne réoriente ensuite une rotation manuelle.

Installation conserve deux tâches numérotées avec leur statut de face. La carte active utilise la surface primaire et son texte contrasté ; les coches ambiguës sont supprimées. La recherche commence à la position visible puis essaie l’approche la plus proche : translation, rotation dans le plan, appui latéral ou en bout et remise à plat de l’écart si nécessaire. Le capteur, la face finie et le mouvement défini restent invariants ; le corps entier doit être supporté sans collision. Une recherche infructueuse conserve le montage.

Le sélecteur Vitesse accompagne la commande de lecture et reste utilisable pendant le mouvement : 0,05× à 4×. Il modifie uniquement la cadence de lecture, sans réinitialiser la position, modifier les attaches ni recalculer les zones. Typographie, surfaces, focus et cibles de 44 px réutilisent les jetons existants.


### Import STEP — 5 novembre 2026

Le contrôle unique « Importer mon modèle 3D » accepte GLB, STEP et STP, avec une aide courte. Depuis le 9 décembre, elle distingue STEP 100 Mo et GLB 30 Mo. La préparation, la conversion et la vérification sont annoncées par un statut accessible et restent annulables. Le montage courant reste affiché et intact tant que le nouvel import ne réussit pas. Les pièces séparées rejoignent les cinq étapes existantes sans mouvement présumé. Aucun nouveau jeton ni animation.

### Modèles d'exemple de l'atelier — 20 novembre 2026

- Le sélecteur propose exactement quatre modèles réels, chacun en bouton
  secondaire (`.mw-button.mw-secondary`) suivi d'une phrase d'usage en
  `.t-caption` : une ligne, sans jargon de fichier ni d'animation.
- Les crédits (titre, auteur, licence) sont une seule ligne `.t-caption`
  `.mw-demo-credit` : liens soulignés dans la couleur du texte courant, focus
  visible hérité, aucune couleur ni taille propre. Aucun lien de
  téléchargement : les licences Sketchfab Standard ne le permettent pas.
- Aucun mouvement n'est annoncé comme défini : une note commune rappelle que
  pièces mobiles ou animation restent à choisir.

### Direction du mouvement — 24 novembre 2026

Le pointage d'une face affiche sa consigne en gras dans un encart `notice-warning`
au-dessus des méthodes, avec annulation directe et annonce `role=status`.
Le bouton actif emploie la surface primaire ; l'encart réutilise `--e-2` et les
jetons existants, sans animation. La course saisie avant la direction reste
visible et s'applique dès que le trajet est défini, sans direction inventée.


### Lecture stable pendant l’essai — 24 novembre 2026

Le nom du clip occupe une ligne dédiée, tronquée avec son nom complet au survol.
Le temps et le pourcentage utilisent des colonnes distinctes et des chiffres
à largeur fixe. La distance occupe une ligne propre sous son libellé. Les valeurs
ne changent donc plus la hauteur du bloc ni la position des commandes de lecture.
Les classes typographiques et les jetons existants sont conservés, sans animation
ajoutée ni annonce vocale répétée à chaque image.

### Stabilité de la colonne de droite pendant le mouvement — 17 décembre 2026

Pendant la lecture, le statut de détection et le circuit suivent immédiatement
la position de l’aimant. Si le trajet comporte des orientations où les zones
affichées sont approximatives, le conseil de mettre en pause pour les affiner
reste lisible pendant tout le mouvement. Une position impossible à évaluer
garde son diagnostic prioritaire.

Le bandeau réserve l’espace nécessaire aux consignes traduites pour que la
légende reste en place. La durée et l’avancement de la préparation y apparaissent
avant le démarrage automatique, sans déplacer la vue 3D. Seule la consigne
visible est accessible aux lecteurs d’écran.

### Modèles et sélection d’installation — 24 novembre 2026

Les quatre exemples sont Fenêtre ouvrante, Volet et paroi percée, Compteur à roues
dentées et Vérin à piston. Noms, descriptions et mention d’adaptation sont traduits
dans les huit langues ; auteurs et titres originaux restent dans les crédits.

La carte d’installation sélectionnée garde une surface teintée, avec un contour
intérieur de 2 px, un repère latéral plus large, un numéro contrasté et la mention
« Sélectionné ». Les alias locaux --mw-selection / --mw-selection-ink utilisent
Detect Blue sur fond clair et le signal turquoise / abyss en contexte immersif.
La position confirmée conserve le vert et sa coche, indépendamment de la sélection.
Le blanc reste réservé à l’action principale de confirmation. Aucun mouvement ajouté.

Sous l’explication d’un montage traversant indisponible, « Changer de capteur »
est une commande textuelle soulignée qui ouvre le catalogue existant. Elle conserve
une cible de 44 px et un focus visible, sans ajouter un bouton plein concurrent.

### Ajustements du parcours niveau — 25 novembre 2026

Les deux cartes de choix ont la même action primaire bleue, alignée en bas de
carte. La paire de position est cadrée sur ses volumes et reprend l’aimant rouge
et bleu de l’atelier ; aucune séparation interne ni annotation de seuil ne
subsiste dans ces illustrations. Un statut de chargement discret couvre la
scène jusqu’au premier rendu complet, sans silhouette provisoire. Il utilise
les surfaces, couleurs et durées existantes et respecte la réduction du mouvement.

L’application vient en première question, en texte libre, puis le liquide et
les températures, puis les conditions d’installation. Chaque écran réutilise
le composant d’exemples du questionnaire classique avec des réponses adaptées
à la question affichée. Les exemples ne préremplissent pas le champ.

Le nombre de points met à jour simultanément la piste, la longueur illustrative
et le nombre de flotteurs. Les flotteurs sont des corps rigides, mobiles entre
des butées fixes et sans superposition. Une configuration incohérente affiche
un état à corriger au lieu d’un assemblage déformé. Aucun nouveau jeton.

### Moniteur et réglages niveau — 25 novembre 2026

Sur grand écran, le configurateur réserve la gauche aux réglages, à la piste
et à la poursuite ; cette colonne défile indépendamment. La scène centrale et
le moniteur de droite restent ancrés sous la navigation. Sur tablette le
moniteur passe sous la scène ; sur téléphone les trois blocs se suivent.
Un blocage apparaît en `notice-warning` avec des actions secondaires explicites
et remonte la colonne de réglages, sans déplacer automatiquement le besoin.

Le moniteur réutilise `ContactCircuit` pour un point. Le multipoint présente
un empilement vertical de N barres pour N seuils, P1 en bas. Une barre remplie
indique un repère atteint ; les états de contact restent distincts. Le continu
emploie une jauge verticale avec la même échelle de lecture que
la valeur et le pourcentage. Aucun réglage dans cette colonne, aucune annonce
vocale à chaque image, réduction du mouvement respectée. Aucun nouveau jeton.

Les volumes LS03 distinguent le corps fixe du flotteur articulé ; le LS04
reprend les rainures de tige et l’embout incurvé. Ces matériaux Three.js
restent dans l’exception existante ; les détails non cotés sont documentés
comme estimations, en attente des modèles du bureau d’études.

### Intention et montage du parcours niveau — 25 novembre 2026

Le questionnaire comporte quatre cartes communes : application libre, liquide,
installation, puis détection. L’installation recueille accès et hauteur ; les
trois champs pression/immersion restent disponibles dans un détail dépliable.
La dernière carte recueille haut/bas/multipoint/continu et la réaction souhaitée.
Les exemples restent séparés des réponses et traduits dans les huit langues.

Le configurateur propose le niveau haut/bas avec le segment existant, et les
trois fixations avec un menu natif : capteur droit à hauteur libre, ouverture
haute imposée, insertion par le fond. Les formulaires n’exposent pas le choix
A/B ; le moniteur en lecture seule indique la forme produit proposée lorsque
la construction compacte droite permet de la déduire. Un réglage de course
localisée apparaît pour une tige configurable à un point. La scène LS04 utilise
des collerettes ouvertes de la même matière que la tige, fixes pendant l’animation.

La navigation possède un fond opaque sur toute la largeur du panneau et reste
ancrée sous l’en-tête. Ses boutons restent centrés dans une largeur maximale
de 76rem, commune au niveau et à la proximité. Les actions restent inchangées.
Sur téléphone, le libellé visible de l’étape niveau devient « Configurer » pour
éviter une coupure au milieu du mot ; son nom accessible reste « Configuration ».

### Lisibilité du configurateur niveau — seconde passe du 25 novembre 2026

Le champ de hauteur du questionnaire affiche des centimètres, convertis en mm
pour le modèle et le dossier. « Le liquide peut-il faire des vaguelettes ? »
remplace la question de course, avec l’exemple du réservoir qui bouge ou de la
pompe qui démarre. Le choix du comportement reste une intention à vérifier.

Les repères occupent une colonne latérale, hors du produit. Leur disposition
tient compte de leur taille à l’écran : cibles de 44px, centres espacés de 48px.
La colonne défile si nécessaire. Cliquer un repère cadre sa zone. Vue d’ensemble,
Voir le capteur, Agrandir et Réduire conservent l’angle de coupe. Zoom et déplacement
ne modifient pas les dimensions du modèle. Un capteur compact dans une grande cuve
s’ouvre en vue rapprochée, avec retour explicite à l’ensemble.

Le moniteur affiche N points pour N points demandés, du haut vers le bas. Deux
points donnent Niveau haut et Niveau bas ; « Entre les deux niveaux » ne crée
pas un troisième point. Chaque état est écrit et accompagné d’un témoin. Le
moniteur reste sans réglage. La quantité de capteurs latéraux figure dans les
réglages et la revue. Surfaces, contrastes, focus et dimensions des commandes
réutilisent les jetons ; aucun nouveau jeton.

### Réglages contraints du niveau — 25 novembre 2026

Les dimensions sont éditables dans un champ rempli à côté du curseur, avec unité
mm et cible de 44 px. Entrée ou sortie du champ valide la saisie ; les décimales
et la virgule sont acceptées. Les limites mécaniques sont partagées avec le curseur.
Le montage et les dimensions précèdent le nombre de points et leurs positions.
Raccourcir une tige recale les points dans sa zone accessible, avec une explication
visible ; les limites restent celles de l’enveloppe illustrative, sans qualification.
Le moniteur commence par la famille proposée puis décrit le comportement.
Le zoom change seulement le grossissement ; les commandes de cadrage remettent
explicitement la caméra et son centre de visée en cohérence. Aucun nouveau jeton.

### Longueur compacte et pivot horizontal — 25 novembre 2026

La longueur minimale à un point reste accessible depuis une tige configurable.
Revenir à cette longueur recale le point selon la fixation et repropose la famille
compacte adaptée à la course, sous réserve des contraintes du liquide. Une pose
retournée conserve sa mention de validation nécessaire et aucune forme A/B déduite.
Sur le capteur horizontal, le seuil demandé correspond au début du pivotement
dans le sens de détection : montée depuis la position basse, descente depuis la
position horizontale. Le moniteur et les repères partagent ce seuil illustratif ;
aucun angle de commutation fabricant n’est présenté comme vérifié. Aucun nouveau jeton.

### Centimètres et vue locale de cuve — 26 novembre 2026

Le parcours niveau affiche désormais toutes ses dimensions en cm : questions,
réglages, repères, moniteur, exemples, revue et câble. La virgule décimale est
acceptée ; les unités du modèle et de l’export JSON restent explicitement en mm
pour conserver les dossiers existants et les données des fiches. Les champs
reprennent les surfaces, focus et cibles existants, sans nouveau jeton.

L’aperçu représente une portion de cuve, ouverte et estompée à droite. La largeur
n’est pas une cote de cuve. Un capteur vertical à fixation libre est placé près de
la paroi gauche avec un support court ; un montage par le dessus reste centré.
Les grands réservoirs s’ouvrent
en vue rapprochée pour les capteurs compacts et horizontaux ; le cadrage suit le
point déplacé sans modifier les dimensions physiques ni l’angle de vue.

Le remplissage illustratif d’un capteur vertical droit s’arrête au plan de
fixation, avant le raccordement du câble, et non aux butées du flotteur. Le curseur
de liquide partage cette limite, qui ne constitue pas une limite de remplissage
du réservoir réel. Les montages par le fond et latéraux gardent leur câble hors
de la cuve. Le moniteur et la scène utilisent le même niveau borné.

Les curseurs des points respectent l’encombrement et les voisins, notamment
l’amplitude du flotteur horizontal. Réduire une cuve horizontale recale les points
et conserve l’espace nécessaire à leur nombre. Une saisie manuelle de point hors
limites est refusée avec un message près du champ ; la simulation conserve la dernière configuration valide.
Une saisie valide retrouve la même géométrie que le curseur.

### Niveaux préparés et lisibilité sur portable — 26 novembre 2026

La dernière question propose 2 à 12 niveaux avec saisie synchronisée en cm et en
pourcentage de hauteur utile (jamais de volume). Ces réponses préparent le nombre
de points, les flotteurs et leurs positions. Les objectifs 0 % / 100 % restent
conservés dans le contexte ; tout décalage initial nécessaire au mouvement des
flotteurs reste visible dans les réglages ; les valeurs demandées figurent dans le récapitulatif.
Les réglages, repères latéraux, moniteur et revue affichent cm et pourcentages.
La hauteur canonique reste en mm pour les calculs et les exports existants.

« Lancer / Pause » est placé dans l’en-tête de la simulation. Le panneau central
réserve sa hauteur disponible à la scène ; le pied regroupe le niveau, son curseur
et le sens de variation. Les explications longues sont accessibles dans un volet
« À propos de l’aperçu » dans le pied, ouvert au-dessus sans réduire la scène.
Les repères à deux lignes conservent
un espacement sans recouvrement ; tous les contrôles gardent une cible de 44 px.
Les surfaces, échelles typographiques, focus et couleurs existants sont réutilisés.

### Ordre physique et lecture multipoint — 26 novembre 2026

Questionnaire et réglages présentent Pn en premier, P1 en dernier : haut et bas
portent un libellé explicite, les points intermédiaires gardent leur identifiant.
Une cuve schématique réagit aux hauteurs saisies ; ses repères cliquables ciblent
les champs. Les champs vides restent « À définir » sans fausse position mesurée.
Les valeurs manuelles hors limites sont refusées près du champ, avec la plage
permise ; les données, la scène et la lecture gardent leur dernier état valide.

Le moniteur multipoint emploie N barres verticalement empilées pour N seuils,
remplies au franchissement de chaque repère. La lecture indique niveau bas,
intervalle entre deux repères ou niveau haut, jamais un compteur de contacts
actifs assimilé au remplissage. Cm et % de hauteur restent visibles. Les signaux
électriques, dont le contact bas inversé, sont consultables dans un détail séparé.
Aucune hauteur exacte entre les seuils ni mesure continue n’est inventée.
Les repères sont lisibles sans couleur ; couleurs, surfaces et typographie
emploient les jetons existants. Boutons et segments peuvent croître et revenir
à la ligne ; les repères de scène possèdent une largeur réservée.

Référence de conception : Rockwell Automation, Process HMI Style Guide,
sections 8.12.4 (indicateurs binaires) et 8.12.5 (barres et limites).
https://literature.rockwellautomation.com/idc/groups/literature/documents/wp/proces-wp023_-en-p.pdf
Le choix de barres discrètes séparées des contacts est une adaptation au parcours
Reed, pas une revendication de certification HMI.

La scène conserve les couleurs des matières produits. Un fond de cuve bleu-gris
plus soutenu, un éclairage latéral moins uniforme et un plastique plus mat
renforcent le volume des flotteurs. Le liquide reste teinté mais ne cumule plus
l’opacité de ses deux faces devant le produit. Ces couleurs physiques restent
confinées à l’exception Three.js ; dimensions, seuils et mouvement sont inchangés.

### Configuration plein écran et revue commune — 26 novembre 2026

Sur bureau et portable (à partir de 1200 px), le configurateur niveau remplit la
hauteur restante sous la navigation, dans la page autonome comme dans le panneau
plein écran. Les colonnes latérales défilent indépendamment ; simulation,
remplissage/vidange et validation restent visibles. Aucun bandeau d’introduction
n’occupe le haut. Le liquide et les températures sont consultables en bas des
réglages ; leur modification rejoint la question du liquide puis revient au
montage conservé. La validation reste en haut à droite, au-dessus du moniteur.

Résultat reprend la grille standard : titre, détection et trois indicateurs à
gauche, produit et caractéristiques à droite ; ensuite le bloc de câble et de
connexion, puis les actions de continuation. Avec Standex regroupe le projet,
la configuration en lecture seule et les détails du projet à gauche, les
coordonnées à droite. Les objectifs du questionnaire restent dans ce récapitulatif.
Les composants CableConnectionPanel, ConnectorPreferenceFields et
ProjectContactFields sont partagés avec le parcours standard, ainsi que
ProjectContextFields, les grilles, les surfaces et les actions du socle.

Les choix « Je ne sais pas / Standard / Sur mesure » et « Je ne sais pas /
J’ai une préférence / Pas besoin de connecteur » ont la même présentation.
Aucune longueur standard n’est inventée pour les familles niveau. Une valeur
personnalisée masquée par un autre choix reste un brouillon et n’est pas exportée
comme décision active. Les choix explicites accompagnent le dossier niveau. La page Avec Standex
réutilise désormais la revue du parcours standard : même envoi, confidentialité,
coordonnées, consentements et téléchargement du rapport PDF complet.
Aucun nouveau jeton, aucune modification du moteur physique.

Le portrait produit de Résultat est toujours à sec : chaque flotteur repose
sur sa propre butée basse, y compris les montages à plusieurs flotteurs et
l’insertion par le fond. Il ne reprend pas le niveau du liquide de la simulation ;
revenir au configurateur conserve ce niveau et les réglages.

### Proposition initiale et envoi niveau — 26 novembre 2026

Pour un seul niveau haut ou bas, le questionnaire demande l’intention et les
mouvements du liquide ; il ne demande plus la hauteur précise. La proposition
respecte les dégagements du montage. Le configurateur garde la saisie en cm et
en pourcentage ; les objectifs multiples conservent leurs champs dès le besoin.

Les longueurs standard LS01 à LS05 sont 50, 100 et 500 cm, selon les tables de
commande des fiches série v02, page 1. Elles restent à confirmer pour la version
exacte, comme dans le parcours standard. Aucun choix masqué ne devient actif.

Avec Standex emploie DesignSpace en revue seule, conservée pendant les retours
vers Résultat ou Configuration. Le bouton principal est « Envoyer mon projet » ;
le PDF reste une action secondaire grise au bas de la colonne gauche. Les
données niveau alimentent le récapitulatif, le résumé d’envoi, le PDF et son
dossier joint. Une modification technique renouvelle le consentement lié au
contenu sans perdre les coordonnées ni l’identité serveur. Les conditions de
confidentialité et d’accès existantes restent applicables.

## Questionnaire — clarification et réserves (27 novembre 2026)

Les dimensions nulles ou négatives portent une erreur liée au champ (`aria-invalid`,
`aria-describedby`, `role="alert"`) dans une `notice-warning`. Les cartes affichent
« Piste à étudier avec Standex » lorsqu'une réserve de température, d'entrefer,
de qualification ou d'information manque de confirmation. L'espace saisi est
nommé « Place annoncée » : cette contrainte n'affirme aucune compatibilité du sur-mesure.
Ces états réutilisent les surfaces, typographies et jetons existants.
# Recette du parcours niveau — 27 novembre 2026

Les contraintes du questionnaire niveau apparaissent dans un encart `notice-warning`
avant le configurateur et restent présentes dans le résultat et la revue Standex.
Un accès « Modifier le besoin » conserve les réponses. Sans contrainte détectée,
aucun emplacement vide n'est réservé à cet encart.

Sous 768 px, l'étape Configuration utilise le libellé court « Réglages » ; ses
indicateurs décoratifs sont masqués, le texte se replie entre les mots sans césure
et les cibles conservent une hauteur minimale de 44 px. Les jetons existants restent
la source des couleurs, surfaces, espacements typographiques et mouvements.
Sous 360 px, les quatre étapes occupent deux lignes pour préserver leurs libellés,
y compris dans les traductions longues. Sur ordinateur, les contraintes ont leur
propre zone défilante limitée à 30 % de la hauteur, laissant le configurateur accessible.
L'en-tête des panneaux conserve ses règles de disposition dans la couche de styles
du composant : les utilitaires ne remplacent plus sa grille mobile ni la largeur
de sa seconde rangée. Le titre se replie à côté du logo, sans débordement à 320 px.


### Recette niveau — 1er décembre 2026
Les erreurs de saisie restent près des champs, avant les vaguelettes. Les demandes
sans aperçu ont un encart central avec titre, liste espacée et action explicite.
Les réserves d'ingénierie ouvrent Avec Standex ; les contradictions proposent une
correction du besoin. Une charge moteur ne masque pas l'illustration de détection.
Les nombres animés utilisent chiffres tabulaires, décimales fixes et espaces réservés
aux nombres et unités. La jauge garde ses unités sur une ligne. Aucun nouveau jeton.
La finition latérale reste une décision d'ingénierie. Une pression libre avec unité
est facultative et conservée dans la revue et les exports. Industrie inclut Autre.
Le questionnaire permet de réinitialiser réponses, réglages et préférences techniques
sans effacer les coordonnées du dossier. Les seuils LS03 correspondent à la position
horizontale du flotteur, dans le rendu comme dans le signal illustratif.

### Action de progression niveau — 1er décembre 2026
Le bouton principal de Configuration indique « Continuer vers le résultat » et
ouvre l’étape Résultat. Les cas spécifiques conservent leur action vers Standex.
Le style et la navigation restent inchangés ; le libellé est traduit dans les huit langues.

### Configuration des capteurs de niveau

L’étape Configuration reprend le cadre de l’atelier standard : en-tête `WorkspacePanelHeader` partagé (retour au besoin, langue et fermeture), sans menu projet ni barre d’étapes pendant la simulation. Les étapes restent accessibles en revenant au besoin ou en continuant vers le résultat. La section `.immersive` utilise le même jeton `--simulation-backdrop` que l’atelier standard ; seule la cuve garde la surface claire `--surface-product`. Les réglages, commandes et moniteur restent sombres.

`simulation-controls.css` partage les dimensions et couleurs des boutons : continuation blanche, lancement en `--signal` avec contour blanc. Les messages, réglages et données métier restent inchangés. Sur mobile, les actions, la simulation et le moniteur précèdent les réglages dans la section défilante.

### Configuration niveau sur petits écrans — 1er décembre 2026

Sur ordinateur de faible hauteur (760 px disponibles ou moins), les panneaux latéraux se resserrent et la commande du liquide occupe deux rangées : curseur avec lecture, puis sens de variation et aide. Le titre reste accessible aux lecteurs d’écran ; les libellés, tailles de texte et cibles de 44 px restent inchangés. Sous 520 px de hauteur, le cadre défile plutôt que de tronquer la cuve. Le grand écran conserve sa présentation.

Sur mobile, la simulation et son moniteur précèdent les réglages longs. La cuve adapte sa hauteur à l’écran et les repères utilisent une colonne plus étroite pour préserver la largeur du dessin. L’ordre des éléments dans le document suit cet ordre mobile pour que la navigation au clavier reste cohérente. Aucun contrôle ni avertissement n’est supprimé.


### Retours commerciaux et capteurs de niveau — 8 décembre 2026

Les suggestions de ville affichent uniquement la ville et la région. Le champ
GeoNames admin2 conservé en base sert de donnée administrative, jamais de code postal.
L’administration des industries permet plusieurs spécialistes dans un pays : le
responsable géographique gagne s’il appartient à ce groupe, sinon le premier
spécialiste conserve le rôle de contact par défaut. L’ajout et le retrait montrent
la liste avant/après, sans remplacer silencieusement les collègues.

La question sur les vaguelettes et l’exemple de la dernière étape sont retirés.
Les propositions initiales compactes utilisent LS01 ; les dossiers LS02 existants
restent lisibles. Densité du liquide est un texte facultatif pour huile/autre,
avec unité et température de référence libres. La fixation mécanique distingue
insertion (Push-in), filetage, bride et autre, avec À définir par défaut. Ces
réponses restent déclaratives, sauvegardées et reprises dans les faits du dossier.
Leur présence ne prouve aucune compatibilité matière ou mécanique.

La limite du parcours autonome passe à 150 cm pour le continu et les cuves à
capteur vertical tubulaire. Les points indépendants LS01 et LS03 restent possibles
dans les grandes cuves (jusqu’à la limite d’aperçu existante de 10 m). Ce réglage
produit n’est pas une modification des spécifications documentaires du catalogue.

La scène Three.js renforce la teinte et l’opacité du liquide (48 %), avec une
ligne de surface contrastée. L’huile est ambrée orangée ; les autres liquides
conservent le bleu. Couleurs confinées aux matériaux de scène, sans nouveau jeton.
Les dimensions, seuils et mouvements ne sont pas affectés par la couleur.
La présence du support latéral et de son avertissement partage la même condition
géométrique. Une notice permanente sous la scène, hors volet replié, précise que
ce support illustratif n’est pas fourni par Standex ; le récapitulatif et les
faits du rapport reprennent cette réserve. Surfaces, typographie et focus existants.

Référence de vocabulaire : [Standex, Side Mount Liquid Level Sensors](https://standexdetect.com/products/sensors/liquid-level-sensors-and-floats/side-mount-liquid-level-sensors/)
(filetage et insertion dans un joint). « Push-in » décrit ici une préférence de
montage, pas une référence produit ni une validation d’étanchéité.

### Clarté du configurateur niveau — 8 décembre 2026

La dernière question ne monte le cadre latéral que pour le schéma multipoint.
Sans contenu latéral, le champ occupe la grille sans séparateur vide.
L’alerte au-dessus de la simulation est ouverte initialement, puis repliable vers
une ligne avec son titre et un bouton de réouverture. Toute modification du message
la rouvre. Les réserves bloquantes au centre, le résultat et la revue restent développés.
Le moniteur sépare « Référence proposée » de « État simulé du capteur ». L’état
nomme le niveau haut/bas détecté ou non détecté et suit le même calcul que le circuit.
Le seuil tient sur une ligne ; description produit et forme de contact passent
dans « Détails du capteur ». Le statut texte et son point coloré évitent de dépendre
de la couleur seule. Les boutons conservent 44 px, focus et aria-expanded ; aucun
jeton ni animation supplémentaire.

### Atelier : import local, passage latéral et matériau — 9 décembre 2026

L’import distingue la taille du fichier source de celle du modèle affiché :
STEP jusqu’à 100 Mio, GLB jusqu’à 30 Mio (libellés usuels « Mo » dans l’interface).
La conversion reste locale, annulable et transactionnelle. Au-delà de 30 Mio,
le maillage est préparé directement avec une tolérance linéaire de 0,1 mm et
angulaire de 0,5 rad. Les fichiers anciennement acceptés conservent leurs réglages
et leur empreinte pour qu’une réimportation retrouve les placements enregistrés ;
un dépassement du budget de maillage autorise un seul nouvel essai à cette
tolérance. Aucune pièce n’est supprimée. Le budget d’affichage de 30 Mio et
1,5 million de sommets reste inchangé ; le délai maximal est de 180 secondes.
Le texte « Préparation d’un modèle STEP allégé… » explicite cette étape.
Cette limite d’entrée ne garantit pas que tout assemblage de 100 Mio soit
convertible sur tout appareil. Aucun service de conversion serveur n’est ajouté.

Avant import, les deux choix de position et les deux choix de mouvement restent
en place. « Dans l’alignement » + « Passage latéral » balaie devant l’extrémité du
capteur sans rotation. Le réglage unique « Écart fixe entre les extrémités »
commande l’écart axial entre enveloppes ; aucun sélecteur d’axe n’est ajouté.
La sélection montre d’abord l’alignement ; Lecture rejoue l’aller-retour complet.
Le titre « Position de l’aimant » suffit, sans répétition visuelle « Disposition ».
Les anciens essais gardent leur trajectoire et annoncent comment choisir le
nouveau passage. Aucun montage importé ni résultat physique n’est réinterprété.

« Caractéristiques de l’aimant » présente Forme et fixation, Matériau de
l’aimant, puis Dimensions. Le matériau concerne l’aimant, pas son boîtier.
Les listes ne proposent que des combinaisons catalogue ; les dimensions sont
conservées lors d’un changement de matériau si elles existent, sinon une notice
annonce leur ajustement. Puissance magnétique apparaît seulement s’il reste
plusieurs valeurs pour ce matériau et ces dimensions ; la valeur publiée reste
consultable dans le détail. Les valeurs absentes ou variables ne sont pas
classées. L’identifiant exact gouverne scène, sauvegarde et résultat, sans
modification des recommandations initiales. Libellés traduits dans les huit
langues, composants et jetons existants, aucun nouveau niveau de menu.

### Atelier 3D — retours utilisateurs du 10 décembre 2026

Les quatre commandes de cadrage sont des boutons à icône de 44 px dans le coin supérieur gauche de la scène, avec nom accessible et infobulle. Elles ne prennent plus une rangée au-dessus de la vue. L’outil Orienter se trouve en bas à gauche. Le plein écran conserve le même Canvas, le circuit animé et le bouton de lecture ; Échap ou le bouton permet de revenir. Aucun changement de disposition ni lancement du mouvement ne recadre la caméra : seul un cadrage explicite la repositionne.

Les boutons de cadrage et de plein écran reprennent le matériau translucide, le flou, la couleur de premier plan et l’élévation du bouton Orienter (`--material-thin`, `--material-blur`, `--foreground`, `--e-2`) pour un contraste homogène sur la scène.

Un clic droit sur une pièce du modèle ouvre les commandes Rendre transparent / Rétablir l’opacité, avec une commande pour rétablir toutes les pièces. Les matériaux d’origine sont conservés ; la transparence est un réglage de vue de la session, sans effet sur la géométrie ou les calculs. Une pièce transparente laisse passer les clics de placement vers les pièces derrière elle, tout en restant accessible par clic droit.

Enregistrer / ouvrir permet de télécharger un fichier .sensorstudio autonome (modèle GLB interne, montage et instant de lecture), sans soumission. Le fichier est borné, versionné et vérifié avant de remplacer le montage. La conservation du modèle dans ce navigateur demande un choix explicite par modèle ; elle est distincte du partage. À la réouverture d’un projet soumis, un modèle effectivement joint peut être relu avec l’accès existant, après vérification de son empreinte. Les anciens projets sans modèle conservé ou partagé demandent encore une réimportation.

La case de partage du modèle déclenche sa préparation automatiquement, conserve l’état de vérification et propose une relance en cas d’échec. La soumission reste conditionnée à l’accord sur le contenu et à la vérification du fichier. Les instructions de zoom et déplacement sont visibles sans déplier un lien ; la bulle d’exploration est ancrée dans la scène et comporte des flèches directionnelles.


### Atelier : reprise, import et guide Affichage — 10 décembre 2026

La navigation Position comporte Mon besoin, Couples proposés, Atelier 3D, Résultat et Avec Standex. Atelier 3D rouvre le montage existant ; Résultat propose aussi un retour direct en tête de page. Un questionnaire incomplet ne bloque pas la consultation d’un montage déjà enregistré ; les nouveaux essais et les résultats conservent leurs contrôles de compatibilité. Le parcours Niveau garde ses quatre étapes.

Enregistrer / ouvrir se trouve dans la barre au-dessus de la scène, près de l’import et des exemples, avec une surface et une couleur sémantiques contrastées. Son menu se ferme au clic extérieur, à la sortie du focus ou par Échap. Les exemples restent accessibles uniquement dans cette barre. Échap quitte d’abord le plein écran, natif ou intégré, et rend les menus accessibles sans fermer l’atelier ni remonter le Canvas.

Pendant un import, une carte dans la scène affiche le fichier, les étapes effectivement atteintes, le temps écoulé et Annuler. STEP : lecture/préparation, conversion des pièces, assemblage 3D, vérification/ouverture. GLB : préparation, vérification/ouverture. Aucun pourcentage de conversion n’est inventé ; l’étape de conversion peut durer plusieurs dizaines de secondes. Le traitement reste local et annulable. L’indicateur animé respecte la réduction des mouvements.

L’étape 5 du guide ouvre le véritable menu Affichage et surligne le menu avec ses options. La bulle se place à côté de ce bloc, jamais sur Orienter. Quitter cette étape rétablit l’ouverture initiale du menu ; les changements des options de visibilité restent appliqués.

### Aide de l’atelier et superposition — 10 décembre 2026

La scène et ses étiquettes HTML occupent un contexte de superposition isolé sous les commandes. La carte d’import passe au-dessus de toutes les étiquettes et commandes de scène ; le guide et l’aide se ferment pendant l’import. Aucun z-index dépendant de la profondeur Three.js ne peut sortir de cette couche.

Un seul bouton rond Aide de l’atelier (48 px, nom accessible et focus visible) se trouve en bas de la colonne droite. Il remplace la rangée des deux guides. Son panneau permet de revoir le guide ou de poser une question ; le guide réunit les étapes générales et celles du modèle chargé. Sur écran étroit, le bouton reste dans la colonne de lecture sous la scène, et le panneau s’adapte à la hauteur disponible.

L’aide utilise les surfaces, élévations et styles typographiques existants. Les réponses sont du texte simple avec des liens vers les étapes connues du guide. L’envoi est explicite et annonce le transfert de la conversation à Claude : ni fichier 3D ni dossier ne sont joints. Les projets sous confidentialité conservent le guide sans assistant externe. Indisponibilité, limite de requêtes et annulation laissent le guide accessible et ne modifient jamais le montage. Les libellés sont traduits dans les huit langues.

Une nouvelle réponse se lit depuis son début : seul le journal de conversation défile, sans déplacer le panneau ni le focus. Fermer puis rouvrir l’aide conserve la position de lecture ; effacer la conversation la réinitialise. Le contexte de l’assistant distingue le couple capteur/aimant seul d’un modèle importé : Caractéristiques de l’aimant est disponible dans les deux cas, tandis que les étapes de placement sur une face sont réservées au modèle chargé.
### Recette Azure du 14 décembre 2026 — formulaires et exports

Les parcours position et niveau peuvent rester montés simultanément : chaque
instance de leurs champs partageables utilise son propre `useId` pour associer
libellé, contrôle et aide. Les champs NDA et contraintes suivent la même règle.
Le lieu et la date de signature ne sont plus saisis dans le formulaire NDA ; ils
relèvent de la signature future. Le modèle juridique original reste intact.

Le bouton d'export du rapport peut revenir à la ligne à faible largeur, avec une
hauteur minimale de 44 px. La longueur de câble sur mesure conserve une saisie
invalide visible, accompagnée d'une `notice-warning`, d'un message traduit et de
`aria-invalid`/`aria-describedby`, sans enregistrer une longueur invalide.

Le choix du type de montage appartient à l'historique de l'atelier. Une vignette
Canvas individuelle attend un hôte mesuré et conserve une source d'événements
DOM explicite. Le brief PDF conserve son rendu paginé et ajoute une couche de
texte Unicode pour la recherche et la copie ; il n'est pas présenté comme un
document PDF/UA. Aucun jeton visuel nouveau n'est introduit par ce lot.
