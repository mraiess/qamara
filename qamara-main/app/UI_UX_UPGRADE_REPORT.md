# QAMARA — rapport d'application de l'upgrade UI/UX

18/12/2026. Patch source : `Downloads/QAMARA_UI_UX_Upgrade.patch`, accompagné de
`QAMARA_UI_UX_Upgrade.md`. Appliqué localement, sans commit, push ou déploiement.

## Contrôle préalable et préservation

- Lecture d'`AGENTS.md`, du document fourni, du patch, des règles de design,
  des décisions confirmées et des sources concernées.
- `git apply --check` : aucun conflit. Les 20 fichiers du patch ne chevauchaient
  pas les modifications locales préexistantes.
- Diff binaire et empreintes des 29 fichiers déjà modifiés sauvegardés dans
  `/tmp/opencode/qamara-ui-upgrade/`. Leur identité a été vérifiée après application.
  Seuls `TODO_DEV_A.md` et `FRONTEND_HANDOFF.md` ont ensuite reçu les ajouts
  documentaires de ce travail ; leur contenu existant est conservé.
- Aucun changement aux sources DOCX, modèles PO, médias privés, logo, prototypes,
  FigCraft, dépendances, lockfile ou choix React/JSX + Laravel.
- Connexion autonome préservée. Avancement B conserve les neuf phases des blocs
  jusqu'à R+3 et les profils configurables des villas.

## Modifications applicatives — 18 fichiers

Chemins relatifs à `qamara-main/app/`.

| Fichier | Modification |
|---|---|
| `src/styles/app.css` | En-tête plus compact, avatar 44px, texte secondaire plus contrasté, espacements/cartes/boutons/focus harmonisés, réduction du mouvement, matériel en une colonne et champs en deux colonnes desktop, contrôles fichiers natifs, dépenses et administration adaptés au mobile. Styles de connexion inchangés. |
| `src/layouts/AppShell.jsx` | Libellé mobile « Suivi » ; nom accessible et titre « Tableau de bord » conservés. |
| `src/components/SectionNavigation.jsx` | Défilement horizontal de l'onglet actif sans déplacement vertical ; observation du redimensionnement et nettoyage au démontage. |
| `src/components/EquipmentCard.jsx` | Nouveau composant natif `details/summary`, désignation/statut visibles, champs montés même repliés, ouverture sur erreur. |
| `src/pages/EquipmentPage.jsx` | Cartes repliables pour l'atelier, première carte et nouveaux éléments ouverts, ouverture/focus du champ en erreur, handlers de brouillon/photo/conservation inchangés. |
| `src/pages/ServerReportPage.jsx` | Même composant pour les groupes matériel fournis par le serveur, sans modification des payloads ou des verrous. |
| `src/pages/DashboardPage.jsx` | Sélecteurs toujours disponibles lorsque seule la série sélectionnée est vide ; message de récupération, aucune donnée fictive ajoutée. |
| `src/pages/ExpensesPage.jsx` | Liste mobile et tableau desktop, même action Ouvrir, zéro et devise absente conservés. |
| `src/pages/ServerPhotosPage.jsx` | Classes de présentation des contrôles fichiers ; détection téléphone et capture inchangées. |
| `src/app/FrontendApp.jsx` | Transmission des permissions d'export ; filtrage du rôle attribuable SuperAdmin ; support réservé au rôle effectif SuperAdmin hors session de support. |
| `src/pages/ServerExportsPage.jsx` | Génération bloquée sauf rapport identifié/versionné, validé et verrouillé, rôle/capacité/format autorisés et callback disponible. Titres sans étapes décoratives, date/révision/statut explicites. |
| `src/pages/ServerPreviewPage.jsx` | Consultation HTML maintenue ; lien export seulement si autorisé. |
| `src/pages/ProfilePage.jsx` | Lien PDF/Excel conditionné à la capacité d'export. |
| `src/pages/HomePage.jsx` | Libellé de consultation sans promesse de PDF pour les comptes sans export. |
| `src/pages/AccountsPage.jsx` | Action/formulaire de support masqués sans callback et cible éligible. |
| `src/app/App.jsx` | Route export de l'atelier indisponible pour le parcours lecture seule. |
| `src/pages/AccountPage.jsx` | Lien export retiré pour le Responsable de l'atelier. |
| `src/pages/ReportPreviewPage.jsx` | Responsable : consultation des données autorisées, sans référence PDF, lien export ou téléchargement. |

La mise en page des documents officiels n'est pas redessinée. Les modes
officiel/personnalisé, l'aperçu final facultatif et les fichiers générés ne sont
pas implémentés par ce patch.

## Tests et corrections complémentaires

- `tests/ui-harness.jsx` : état canonique du rapport et contrôles de rôle/support/
  formats pour les tests uniquement, exclus du build production.
- `tests/check_browser.py` : assertions du patch plus 56 états connectés
  supplémentaires (14 routes × 4 largeurs), matériel monté/replié/ouvert au clavier,
  ajout ouvert, absence d'observations avec sélecteurs utilisables, dépenses
  desktop/mobile avec montant zéro et devise absente, droits de support et
  refus d'attribution générique SuperAdmin.
- Exports : brouillon, non verrouillé, statut inconnu, révision absente,
  formats absents, Responsable malgré capacités périmées ; demande autorisée
  acquittée et réponse sans acquittement ; correction simulée vers brouillon.
- Défaut du patch reproduit par un test rouge : après passage de 1440 à 320px
  sans changement de route, l'onglet actif disparaissait hors champ. Correction
  minimale dans `SectionNavigation`, puis test vert ; scroll vertical inchangé.
- Deux problèmes de synchronisation du runner corrigés : attente conditionnelle
  du focus différé par `requestAnimationFrame`, suppression par l'UI de la photo
  temporaire avant de quitter le scénario d'import. Aucun contournement du
  garde-fou `beforeunload`, délai arbitraire ou filtrage des erreurs console.
- Documentation mise à jour : `DEVELOPMENT.md`, `FRONTEND_HANDOFF.md`,
  `../TODO_DEV_A.md` et ce rapport.

## Vérifications exécutées

| Commande / contrôle | Résultat |
|---|---|
| `npm test` | 41/41 réussis, zéro échec/ignoré. Inclut l'isolation du vrai build production. |
| `npm run test:browser` | Réussi : builds production/fixtures, suite WebDriver/Chromium complète et tests ajoutés. |
| `python3 qamara-main/checks/check_structure.py` depuis la racine | Réussi : 18 fichiers requis et 12 références preview. |
| `git diff --check` | Réussi. |
| Desktop/tablette/mobile | 320, 390, 768, 1440px ; zoom 200% dans la suite existante. |
| Contrôles supplémentaires | 56 états sans débordement horizontal root/main et onglets actifs visibles. Console Chromium sans erreur SEVERE en fin de suite. |
| PDF privé de référence | Suite complète : packaging/téléchargement et SHA-256 exact, séparé du build public. |

Captures hors Git : `/tmp/opencode/qamara-frontend-checks/`, dont
`upgrade-*-320.png`, `upgrade-*-390.png`, `upgrade-*-768.png`,
`upgrade-*-1440.png`. Revue visuelle des captures Accueil, Connexion, matériel,
Dépenses, tableau de bord vide et export. Les contrôles automatisés ne valent
pas acceptation humaine de chaque écran.

La CLI `21st` n'est pas installée ; aucune installation ou dépendance n'a été
ajoutée. Revue directe des sources et contrôles Chromium utilisés à la place.

## Points restants et limites

1. Laravel non raccordé : authentification, autorisations réelles, sauvegardes,
   uploads, concurrence et jobs ne sont pas validés bout en bout.
2. Export : révision **courante** validée à recontrôler côté serveur à chaque
   étape, invalidation sur correction, modes officiel/personnalisé, aperçu
   facultatif, livraison temporaire/nettoyage et audit restent à réaliser.
3. Mapping Excel R+2/R+3, Béton, photos quotidiennes et dépassement des emplacements
   du modèle restent O10/O18 ; R+3 n'est pas remis en question. Aucune fidélité
   d'export dynamique PDF/XLSX n'est revendiquée.
4. Confidentialité SuperAdmin : le backend doit filtrer les données accessibles,
   interdire la promotion générique et protéger provisioning/récupération/support.
   Les liens de profil non liés à l'export attendent les capacités de consultation
   serveur ; ne pas inventer ces permissions à partir du droit d'écriture.
5. Champs/états matériel, Béton, règles comptables, autorité/prérequis de validation
   et visibilité des brouillons restent soumis aux décisions ouvertes.
6. Caméra physique iPhone/Android, Safari, technologies d'assistance et audit
   d'accessibilité complet non testés. Les contrôles téléphone sont des simulations.
7. Mise en forme native des dates/sélecteurs fichiers dépend de la langue du
   navigateur. « Suivi » et ouverture initiale des cartes restent à accepter
   humainement ; aucune bibliothèque de remplacement n'est ajoutée.

Aucun commit, push ou déploiement effectué.
