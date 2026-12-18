# Frontend QAMARA — guide pour les deux développeurs

État Dev A revu le 15/12/2026. Suivi courant : `../TODO_DEV_A.md`.

## Objectif : application de production

Dev A construit le frontend React destiné à la production ; Dev B réalise Laravel.
Les données fictives servent au développement des écrans, pas au produit livré.
Les pages sont navigables sans données et prêtes à recevoir des props/callbacks.
Le raccordement serveur n'est pas implémenté. Voir `FRONTEND_HANDOFF.md` pour les
routes, les données manquantes et l'interface React destinée à Dev B.

Les entrées sont désormais séparées :

- `npm run dev` : frontend sans fixtures, avec pages et données manquantes explicites.
- `npm run dev:fixtures` : atelier local préservé avec fixtures et simulations.
- `npm run build` : `dist/`, sans comptes fictifs, historique synthétique ni PDF privé.
  Les pages sont consultables même sans Laravel ; le bandeau « Serveur non raccordé »
  signale le statut réel et les actions indisponibles ne prétendent pas fonctionner.
  **L'intégration est incomplète : l'application n'est pas prête à déployer.**
- `npm run build:fixtures` : `dist-fixtures/`, réservé aux tests et à la revue locale,
  incluant le PDF de référence exact s'il est disponible. Ne jamais publier ce dossier.
- `npm run test:browser` construit les deux sorties, vérifie les écrans dans
  `dist-fixtures/`, les pages sans données dans `dist/` et des callbacks contrôlés
  dans une entrée de tests exclue de production.
- `npm test` vérifie aussi le vrai build production dans un dossier temporaire :
  aucune fixture ni copie du PDF privé ne doit y entrer.

Prochain raccordement : confirmer O02 (Inertia ou SPA/API) avec Dev B, puis alimenter
les écrans avec l'identité authentifiée, les rapports autorisés et les opérations
serveur. Ne pas inventer des endpoints ni remplacer une erreur serveur par des mocks.

### Upgrade UI/UX du 18/12/2026

Le patch fourni est appliqué sans dépendance ajoutée ni changement de modèle PO.
Les cartes matériel utilisent `EquipmentCard` (`details/summary` natif) et gardent
leurs champs montés quand elles sont repliées. La navigation de sections suit
l'onglet actif, y compris au redimensionnement, sans scroll vertical automatique.
Dépenses conserve son tableau desktop et présente une liste sur mobile ; le
tableau de bord garde ses sélecteurs quand une série n'a pas d'observation.
Connexion, logo original, données/calculs et profils Avancement R+3 restent préservés.

Les garde-fous export/support sont décrits dans `FRONTEND_HANDOFF.md` ; ils ne
constituent pas une autorisation serveur. La suite `test:browser` couvre maintenant
56 états connectés supplémentaires à quatre largeurs, les disclosures au clavier,
le redimensionnement sans changement de route, les dépenses à zéro/devise absente
et les restrictions de rôle/validation. Résultats et limites :
[UI_UX_UPGRADE_REPORT.md](UI_UX_UPGRADE_REPORT.md).

## Démarrer

Depuis `qamara-main/app/`, avec Node `^22.12.0 || >=24.0.0` :

```bash
npm ci
npm run dev
```

Ouvrir l'URL affichée par Vite (normalement `http://localhost:5173`).
Pour revoir les deux entrées simultanément, utiliser deux terminaux :
`npm run dev -- --port 5173 --strictPort` et
`npm run dev:fixtures -- --port 5174 --strictPort`.
Les liens `http://localhost:5173/#login`, `http://localhost:5173/#home` et
`http://localhost:5174/#home` désignent respectivement Connexion, l'accueil sans
fixtures et l'atelier. Après un redémarrage de l'environnement, relancer ces serveurs.
Pour vérifier l'entrée production : `npm run build`, puis `npm run preview`.
Pour revoir les écrans avec fixtures : `npm run build:fixtures`, puis
`npm run preview -- --outDir dist-fixtures`.
Ne pas ouvrir `index.html` directement par `file://`.

## Pages sans données et interfaces de raccordement

Les routes sont listées dans `FRONTEND_HANDOFF.md`. Validation, Dépenses, Béton,
Avancement B, Connexion, Profil, Comptes et Administration sont construits.
Les pages rapport/photos/aperçu/exports/dashboard/historique ont une entrée sans
fixtures. Les actions attendent un callback acquitté et conservent la saisie sur erreur.
Les champs manquants sont signalés. Avancement B est implémenté avec phases
configurables : neuf pour les blocs jusqu'à R+3, cinq pour les villas jusqu'à R+1.

## Atelier de référence préservé (`dev:fixtures`)

- Shell React, accueil Admin de démonstration et indicateurs issus des données locales.
- Navigation au clavier, retour navigateur, rechargement d'un lien `#report/avancement`.
- Identité visuelle conservée, avec un vrai shell de site plein viewport, sans cadre de prototype ; adaptation sur petits écrans.
- Effectifs : équipes/catégories libres, totaux équipe/chantier, valeurs validées,
  conservation locale, annulation et navigation sans perte du brouillon.
- Grues / Engins : deux groupes distincts et ajoutables, champs du preview, dates,
  états illustratifs, photos locales, conservation et annulation.
- Historique : filtre de date, état vide et détail des métadonnées disponibles.
- Photos : import sur desktop ; import/capture sur navigateur téléphone identifié,
  légendes, ordre, suppression et aperçu agrandi.
- Tableau de bord : 22 unités / phases applicables au type, points accessibles et tableau ; dates synthétiques et courbes interrompues sur valeur absente.
- Aperçu : huit pages du PDF fourni et, séparément, une vue HTML des valeurs conservées dans cette session.
- PDF : téléchargement exact du document fourni, contrôle de disponibilité et erreurs/nouvelle tentative ; Excel explicitement à venir.
- Mon espace : sélection de parcours fictif, lecture seule Responsable et simulation « Agir en tant que » SuperAdmin avec retour.
- Avancement B : recherche/type, liste et détail, saisie configurable et brouillons par unité. Aucun relevé de rapport ne provient des courbes synthétiques.
- Béton reste limité à la situation prévue par le preview ; aucune validation de rapport n'est simulée comme réelle.

Le formulaire Connexion existe dans l'entrée normale ; l'authentification réelle
n'est pas raccordée. Il n'y a ni écriture serveur, ni API Laravel, ni upload serveur, ni génération
de PDF/Excel à partir des saisies dans cette app. Le téléchargement est un fichier de référence fixe.
Recharger restitue les exemples d'origine. Les exports du prototype restent dans
`../previews/desktop/` ; ils n'ont pas été remplacés.

## Logo fourni

`CompanyLogo.jsx` utilise `src/assets/sbth-construction-logo.png`, copie du fichier
utilisateur `SBTH Construction Logo.png`. Seules les marges blanches sont réduites :
recadrage `(13, 284, 1240, 1017)`, image 1227×733, sans déformation ni redessin.
L'original dans Downloads reste inchangé. Le PNG est un asset de marque public,
packagé par Vite avec un chemin relatif, pas une photo privée de chantier.

Le même composant est utilisé dans le panneau de marque de Connexion et l'en-tête commun,
avec texte alternatif « SBTH Construction ». Les prototypes, le logo textuel de
l'aperçu HTML de référence et les octets du PDF fourni ne sont pas modifiés.

## Chemin des données

```text
main.jsx → normal / production : app/FrontendApp.jsx → pages sans mocks
         → mode fixtures : app/App.jsx → layouts/AppShell.jsx
                     ↘ services/demo-reports.js
                         ↘ mocks/home-data.js
                     ↘ pages/HomePage.jsx
                         ↘ features/reports/report-summary.js
                     ↘ pages/StaffingPage.jsx → features/reports/staffing.js
                     ↘ pages/HistoryPage.jsx → features/reports/history.js
                     ↘ pages/PhotosPage.jsx → services/local-photos.js
                     ↘ pages/DashboardPage.jsx → mocks/progress-history.js
                     ↘ pages/EquipmentPage.jsx → features/equipment/useEquipmentEditor.js
                         ↘ features/equipment/equipment.js
                         ↘ services/local-photos.js
                     ↘ pages/ReportPreviewPage.jsx
                         ↘ features/reports/session-report.js → snapshots conservés
                         ↘ components/ProvidedReportPanel.jsx → services/provided-report.js
                     ↘ pages/ExportsPage.jsx → téléchargement fixe / Excel indisponible
                     ↘ pages/AccountPage.jsx / DemoAccountsPage.jsx
                         ↘ features/demo-access/demo-access.js
                     ↘ pages/ReadOnlyReportPage.jsx → exemple validé fictif séparé
```

| Dossier | Responsabilité |
|---|---|
| `src/app/` | Chargement, état de lecture et navigation provisoire par hash |
| `src/layouts/` | En-tête, sidebar/navigation mobile, focus après navigation |
| `src/pages/` | Composition des écrans ; pas de requêtes réseau dans le JSX |
| `src/components/` | Petits composants partagés, icônes et statut textuel |
| `src/features/reports/` | Sections et indicateurs d'affichage du rapport |
| `src/features/photos/` | Filtrage local des fichiers et ordre des aperçus |
| `src/features/equipment/` | Brouillons/snapshots Grues et Engins, validation locale et cycle de vie des photos |
| `src/features/demo-access/` | Parcours UI fictifs et distinction acteur/rôle effectif, sans authentification |
| `src/mocks/` | Exemples explicitement fictifs, jamais des seeds réels |
| `src/services/` | Frontière de lecture à raccorder avec Dev B |
| `src/styles/` | Imports des références et adaptations propres à l'app |

Les commentaires en français expliquent les frontières, les choix non évidents
et les limitations. Éviter de commenter chaque ligne ou de recopier le code en prose.

## Styles : identité QAMARA, shell de site réel

`src/styles/app.css` réutilise les primitives de `../styles/` et les styles de
graphiques, sans importer `desktop.css` ni son cadre de prototype.
`#root` est directement la grille du site : en-tête, navigation et contenu.
Exception : `#login` utilise un `main.login-main` autonome sans en-tête de compte,
sidebar ni barre basse, quelle que soit la largeur.
Il n'y a plus de wrapper `.phone.desktop-preview`, marges extérieures, coins
de faux appareil ou bandeau de preview. Le point de montage React reste nécessaire.
Le mot de passe possède un bouton œil d'au moins 44×44px dans le champ, accessible au
clavier et nommé pour les lecteurs d'écran ; il ne soumet pas le formulaire.
**Conserver tout `qamara-main/` pour travailler et construire l'app** : copier seulement
`app/` sans les styles parents ne suffit pas. Après build, `dist/` est autonome.

Conserver l'identité visuelle de `../previews/desktop/index.html` et passer
`../checks/preview-checklist.md`. Aucun nouveau kit UI ni police distante n'est ajouté.
Le logo SBTH fourni et les icônes conservent l'identité du projet ; aucune photo privée n'est copiée
dans le code. Les images choisies par l'utilisateur restent dans la mémoire du navigateur.

### Évolutions visuelles approuvées

- Connexion : split desktop 55% marque / 45% authentification, fond `#103C27` et
  `#F7F8F7`, panneau de marque compact au-dessus du formulaire sur mobile.
  Logo original vert/blanc inchangé et unique, avec entourage blanc discret ;
  aucun filtre de recoloration. Le formulaire atteint 440px sur desktop et reste
  fluide sur mobile. Français, avertissements serveur, validation et désactivation
  du bouton sont conservés. Aucun lien de récupération ou contrôle supplémentaire.
- Accueil : cartes/typo/espacements harmonisés ; indicateurs avant les sections sur
  mobile et dans l'ordre de lecture. `completedSections` absent/invalide affiche
  « Statut non renseigné », pas « À compléter ». Les listes ont un hover/focus
  vert, accent latéral et mouvement de flèche sans déplacement des lignes ;
  le mouvement est supprimé avec `prefers-reduced-motion`.
- Le stack Inter/Arial/sans-serif est réutilisé ; aucune police distante installée.
- La revue humaine de l'ensemble des pages reste en cours, pas automatiquement acceptée.

## État local et gestion des photos

- `App.jsx` porte le snapshot local du rapport et le brouillon Effectifs séparé.
- Les champs gardent des chaînes pendant la frappe : une valeur vide n'est pas zéro.
- « Conserver » valide les champs puis remplace seulement le snapshot **en mémoire**.
- Les indicateurs de l'accueil utilisent ce snapshot ; ils n'intègrent pas une saisie invalide.
- Le brouillon survit aux changements d'écran, pas au rechargement. Un avertissement
  navigateur protège la fermeture lorsqu'une saisie est en cours ou des photos sont présentes.
- `prepareLocalPhoto()` vérifie le type annoncé et le décodage, puis fournit une URL `blob:`.
  L'app révoque ces URL à la suppression ou au démontage. Ce contrôle navigateur
  ne remplace jamais les contrôles de fichiers côté Laravel.
- Aucun `localStorage`, téléversement ou historique persistant n'est ajouté.
- `features/photos/camera.js` détecte les navigateurs téléphone via l'indication
  mobile du navigateur ou son user-agent, pas via la largeur. Une fenêtre desktop
  rétrécie n'affiche donc pas « Prendre une photo » ; le mode desktop d'un téléphone
  peut aussi masquer cette commande. L'import reste disponible.
- Le champ natif `accept="image/*" capture="environment"` demande la caméra arrière ;
  le navigateur/OS choisit l'écran réellement ouvert. Accepter la photo suit le même
  traitement que l'import ; annuler ne déclenche rien. Lecture seule et attente
  conservent leurs restrictions. Les formats acceptés restent JPEG/PNG/WebP/GIF :
  aucun support HEIC ni upload serveur n'est ajouté.
- Tests à user-agent mobile simulé ≠ validation d'une vraie caméra iPhone/Android :
  cette dernière reste à faire sur appareil physique.
- Le dashboard utilise un jeu de points synthétiques isolé dans `mocks/`. Il ne calcule
  ni historique réel, ni moyenne globale, ni règle de saisie Avancement.

### Grues et Engins : fonctionnement pour Dev B

- Le jeu initial vient de `mocks/equipment-data.js`, inclus dans la lecture démo :
  4 grues et 11 équipements **fictifs**, sans noms d'opérateurs réels ni photos privées embarquées.
- `useEquipmentEditor()` est monté dans `App.jsx`, pas dans la page : changer de
  section conserve les deux brouillons indépendamment.
- `equipmentReducer()` sépare `groups.grues.saved/draft` et `groups.engins.saved/draft`.
  « Conserver » met à jour `saved` en mémoire ; « Annuler » restaure ce dernier snapshot.
  **Les valeurs éditées sont dans ce hook**, pas dans le jeu initial immuable de
   `result.data.report.equipmentGroups`. L'aperçu de session lit les snapshots du hook.
- « Ajouter une grue » / « Ajouter un engin » créent une ligne de brouillon vierge,
  sans date/état présélectionné. Les ajouts suivent sauvegarde/annulation du groupe.
- Désignation, opérateur et date sont facultatifs tant que leur contrat final n'est pas
  approuvé. Une date présente doit être une vraie date ; aucune date actuelle n'est ajoutée.
- Les options En marche / En panne / En maintenance sont illustratives (O08 reste ouverte).
  L'état initial est « Non renseigné » ; aucun statut historique n'est déclaré actuel.
- Les photos de matériel sont séparées de la galerie quotidienne. Une seule lecture
  est active par groupe ; les actions sont suspendues pendant le décodage.
- Les URL `blob:` référencées par le snapshot **ou** le brouillon restent valides
  pour permettre l'annulation. Les URL non référencées sont libérées après
  remplacement/retrait/conservation/annulation, puis toutes à la fermeture de l'app.
- Recharger réinitialise cette démo. Les droits, verrous, formats de date, limites
  de fichiers et contrats définitifs devront être appliqués côté Laravel.

## Aperçu et PDF : deux usages distincts

Les routes ci-dessous décrivent l'atelier `dev:fixtures`. Dans l'entrée normale,
`#preview` lit seulement la révision passée en props à `ServerPreviewPage` et
`#exports` attend le callback Laravel ; aucun PDF privé de référence n'est embarqué.

- `#preview` affiche les huit pages du PDF fourni du **30 novembre 2026**.
- `#preview/session` montre les valeurs locales conservées. `buildSessionReport()`
  lit les Effectifs de la session et `equipmentEditor.groups.*.saved`, pas les
  brouillons ni les équipements du jeu initial. Les photos quotidiennes restent
   séparées des photos de matériel. Avancement affiche les observations explicitement
   fournies au rapport ; aucune courbe synthétique n'est injectée. Les champs Béton restent ouverts.
- Entrer dans l'aperçu ne conserve aucun brouillon automatiquement ; un avertissement
  indique les modifications exclues. Cette vue HTML n'est pas le futur PDF généré,
  ni une promesse de pagination définitive.
- `#exports` donne accès au PDF fixe et explique que le vrai Excel reste à réaliser.
- Le bouton **Générer le rapport PDF** télécharge toujours
  `QAMARA_BEACHE_Rapport_Engins_Complets.pdf` inchangé. Il ne contient pas les
  modifications de la session, même si l'on consulte l'aperçu des valeurs locales.

### Fichier privé et build autonome

L'original local est lu depuis :

```text
../previews/desktop/downloads/QAMARA_BEACHE_Rapport_Engins_Complets.pdf
```

Son identité est définie dans `src/features/reports/provided-report.js` :

```text
SHA-256 : fbe267e51adbab488dda39685490029f040c2a4fd85c777cddfe87b0cf418fc3
8 pages A4 · 30 novembre 2026
```

`tools/provided-report-plugin.js` vérifie le hash sans modifier l'original. Il sert
le document pendant `npm run dev:fixtures` et le copie à l'identique dans `dist-fixtures/downloads/`
avec `npm run build:fixtures`, avec un petit `report-reference.json` de disponibilité.

Si Poppler (`pdftoppm`, paquet système souvent nommé `poppler-utils`) est disponible,
le plugin prépare huit JPEG d'aperçu à partir du PDF. Ils restent dans un cache
privé `app/.local/`, puis sont copiés dans `dist-fixtures/report-preview/`. Sans cet outil,
le lecteur PDF natif et le lien d'ouverture restent disponibles ; l'installation
de Poppler n'est pas automatique.

Une copie du projet sans ce fichier privé reste construisible : le téléchargement
est alors indisponible, sans PDF fictif de remplacement. Si le fichier est absent
ou différent, restaurer la bonne copie privée puis relancer le serveur/reconstruire.
Les erreurs réseau disposent aussi d'une action de nouvelle tentative.

Le service client vérifie le manifeste et la disponibilité/type/taille du PDF
avec HEAD ; il ne prétend pas recalculer le hash dans le navigateur.
Les tests vérifient les octets d'un téléchargement Chrome réel.

**Confidentialité :** les fichiers source privés, le cache, `dist/` et `dist-fixtures/`
sont ignorés par Git. Le build fixtures **contient le PDF et ses pages**, contrairement
au build production : ne pas publier `dist-fixtures/`. Ce service local n'est pas protégé par les permissions
Laravel ; en production, les téléchargements devront être autorisés côté serveur.

## Dev B : raccordement Laravel

1. Lire les documents originaux `../../docs/02-decisions.md` et
   `../../docs/07-contracts.md` ; leurs copies sont disponibles dans `../docs/`.
2. Confirmer ensemble le transport : les routes hash et le service démo
   **ne décident pas** entre API séparée et Inertia.
3. Alimenter les props/callbacks de `FrontendApp` via le transport retenu, selon
   `FRONTEND_HANDOFF.md`. Garder `demo-reports.js` dans l'atelier seulement ;
   ne pas transformer les fixtures en fallback de production.
4. Préserver les états chargement, vide, erreur et nouvelle tentative.
5. Fournir l'identité authentifiée et les permissions depuis Laravel ;
   le badge « Admin · démo » actuel n'est pas une autorisation.
6. Appliquer les permissions et verrouillages sur chaque écriture côté serveur,
   y compris dans les jobs. Ne jamais faire confiance à un bouton désactivé.
7. Conserver la séparation des builds : le sélecteur de parcours est déjà exclu
   de `dist/` et doit rester dans `dist-fixtures/` uniquement.
   L'acteur réel, l'utilisateur effectif et les données visibles doivent provenir
   du serveur, jamais des flags ni du `targetId` fictif de cette démo.

## Mon espace et parcours de démonstration

**Ce n'est pas une connexion.** Le sélecteur de `#plus` permet de tester les vues ;
il ne crée, ne connecte, ne promeut et ne modifie aucun compte réel.

- `demo-access.js` définit uniquement les trois parcours connus et deux comptes
  fictifs. `demoIdentityReducer()` garde `role` (acteur choisi), `targetId`
  (simulation éventuelle) et `epoch` (version du parcours local).
- Admin et SuperAdmin hors support utilisent le même atelier d'édition fictif.
  Une simulation « Agir en tant que Admin » retrouve aussi cet atelier. Ce partage
  est un outil de revue, **pas un modèle d'isolation entre utilisateurs réels**.
- Responsable, y compris pendant une simulation SuperAdmin, consulte le jeu
  `readOnlyReport` indépendant dans `mocks/home-data.js`. Le brouillon Admin
  reste en mémoire mais n'est pas transmis aux composants de lecture seule.
  Passer en Responsable ne change jamais le statut du brouillon.
- Cet exemple porte « Validé · exemple » et une date fictive. Il évite de choisir
  implicitement la visibilité réelle des brouillons : **O04 reste ouverte**.
  Les exemples existent tous dans le bundle ; cela ne constitue pas une protection
  de données. En production, Laravel doit filtrer les données avant leur envoi.
- Les pages Responsable montrent des tables et valeurs, pas des champs désactivés.
  Les imports, suppressions, déplacements et modifications de photos sont absents.
  Les filtres du dashboard et le sélecteur de parcours restent des contrôles de lecture/revue.
- `#accounts` n'offre les simulations qu'au parcours SuperAdmin non déjà simulé.
  Un lien direct depuis un autre parcours affiche une explication, pas une fausse
  erreur d'authentification serveur.
- Le bandeau de support reste visible lors du défilement et sur chaque écran.
  « Revenir au SuperAdmin » restaure le parcours initial. Le sélecteur est désactivé
  pendant la simulation et aucun support imbriqué n'est proposé.
- Chaque changement incrémente `epoch`. Les imports locaux vérifient la version
  avant d'appliquer leur résultat et libèrent l'image si le parcours a changé,
  même si l'on est déjà revenu à Admin.
- Les garde-fous des callbacks sont une protection de cohérence UI, **pas des policies**.
  Les sessions réelles, CSRF, permissions, verrous, expirations, révocations et audit
  resteront des responsabilités serveur.
- Aucun mot de passe, token, cookie de session ou stockage persistant n'est ajouté.
  Un rechargement revient au parcours Admin et efface les saisies de démonstration.

Consentement, durée, réauthentification et cibles protégées du support réel restent
à approuver (O17). Ces écrans ne décident pas d'une politique de production.

MCD, MLD et dictionnaire : `../database/`. Ils doivent être rapprochés des décisions
produit avant de créer les migrations. Cette étape ne crée aucune table.

## Limites à ne pas transformer en règles

- Les nombres, équipes, dates et statuts sont des exemples du preview.
- Complétude d'une section ≠ validation métier.
- Pas de pourcentage global inventé.
- Avancement B et la liste actuelle des phases sont approuvés (D16–D18) ; précision, ordre, cumul et moyenne restent des règles ouvertes.
- L'interface Grues/Engins est locale ; son contrat final reste à approuver.
- Béton et l'autorité de validation nécessitent encore les règles/champs définitifs.
- Mon espace et le support sont des simulations : authentification et gestion réelle des comptes restent à raccorder.
- Les exports dynamiques PDF et Excel restent à réaliser côté serveur ; seul le PDF fourni est téléchargeable ici.
- Dépenses dispose d'une liste et d'un formulaire préparatoires ; champs, devise
  et règles comptables restent à confirmer avant intégration.
- Le contenu complet des anciens rapports n'est pas fourni par les mocks : seul un
  détail date/statut est affiché, jamais une copie trompeuse du rapport du jour.

## Vérifications

```bash
npm test
npm run build
npm run test:browser
```

Le dernier script nécessite Python 3, `/usr/bin/chromium` et `chromedriver`.
Il démarre et ferme ses propres serveurs/session headless ; aucun navigateur personnel
n'est utilisé. Il teste le build sous `/nested/qamara/`, la navigation, les dimensions
320/390/768/1440px sur les écrans livrés et vérifie que le site remplit le viewport
sans cadre de preview. Le bouton œil est contrôlé en clic et au clavier. Les captures sont dans
`/tmp/opencode/qamara-frontend-checks/`. Cela ne prouve pas une conformité pixel par pixel
ni la sécurité Laravel.

Dernier résultat vérifié : **41 tests passent**, dont détection téléphone, catégories libres et totaux Effectifs,
ajouts de matériel indépendants, Avancement B configurable, pages sans données et
isolation du build production. Les parcours Chromium vérifient également les
équipes/catégories, les ajouts de grues/engins, l'annulation et les verrous.
Ils vérifient aussi Connexion sans navigation et son split responsive, l'ordre
des indicateurs Home, le hover/focus des listes et le chemin capture/import avec
user-agent téléphone simulé (entrée normale à callbacks contrôlés et atelier).
Les parcours Chromium couvrent effectifs, grues/engins, historique, photos synthétiques
et dashboard, ainsi que l'entrée production sans session fictive.
Les parcours Grues/Engins couvrent les groupes séparés, les champs, le statut vide,
les photos, la conservation, l'annulation avec restauration d'image, la navigation
et la réinitialisation au rechargement, aux mêmes largeurs de contrôle.
L'aperçu est vérifié avec des valeurs conservées différentes des brouillons,
un vrai téléchargement Chrome et le SHA-256 attendu. Les cas PDF absent, manifeste
illisible et nouvelle tentative sont testés sans déplacer l'original.
Les huit images sont décodées si Poppler est disponible ; sinon le test vérifie
le fallback natif. Le lecteur natif et le rendu image ne prouvent pas une conformité
de l'export dynamique, qui n'est pas implémenté.
Les parcours Mon espace / Responsable / SuperAdmin de l'atelier sont aussi vérifiés : aucune
édition dans les vues Responsable, exemple indépendant du brouillon, conservation
de la saisie Admin, bandeau et retour de support, refus de simulation imbriquée,
rechargement sans restauration d'une fausse session et imports interrompus au
changement de parcours. Ces tests ne prouvent aucune autorisation serveur.
Les nouvelles pages production sont parcourues sans données aux quatre largeurs.
L'entrée isolée `tests/ui-harness.html` fournit des callbacks contrôlés pour vérifier
les erreurs de conflit/refus/expiration/verrou, l'absence d'acquittement, l'état
pending, la confirmation de décision, le brouillon préservé et le mot de passe
effacé après un succès. Elle est exclue du build production.
L'installation a nécessité de récupérer des paquets npm manquants après des délais
réseau ; les versions sont figées dans `package-lock.json`.

Suivi du travail : `../TODO_DEV_A.md`.
