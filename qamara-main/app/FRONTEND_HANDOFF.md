# Livraison des pages Dev A — raccordement Dev B

État documentaire Dev A revu le 16/12/2026 ; suivi d'acceptation dans `../TODO_DEV_A.md`.

## Présentation actuelle des pages

- Connexion autonome sans sidebar, barre basse ni en-tête de compte : split 55/45
  marque/formulaire desktop et empilement mobile, logo original inchangé, formulaire
  jusqu'à 440px et messages français conservés. Le bouton reste désactivé sans service.
- Accueil : indicateurs avant la liste sur mobile, complétude inconnue affichée
  « Statut non renseigné », cartes et hover/focus clavier harmonisés, mouvement
  réduit respecté. Aucun changement des actions ou permissions.
- Photos : import desktop, capture supplémentaire sur navigateur téléphone ;
  une fenêtre desktop redimensionnée ne montre pas « Prendre une photo ».
- Les 41 tests Node et contrôles Chromium sont validés ; l'acceptation humaine de
  toutes les pages, la vraie caméra iPhone/Android et le raccordement Laravel restent ouverts.

## Ouvrir les pages sans fixtures

```bash
npm run build
npm run preview
```

Le build `dist/` contient le frontend navigable, sans comptes fictifs, historique
synthétique ni PDF privé. Le bandeau « Serveur non raccordé » indique le vrai
statut d'intégration. Ce n'est pas une application authentifiée prête à déployer.

Pour développer avec le même point d'entrée sans reconstruire :
`npm run dev` (Vite local, sans fixtures ni PDF privé).
`npm run dev:fixtures` garde l'atelier de référence existant pour éviter de perdre ses parcours.

## Pages disponibles

| Route hash | Page | Données encore nécessaires |
|---|---|---|
| `#home` | Accueil et indicateurs dérivés | Rapport autorisé, équipes, médias, complétude |
| `#report` / `#report/effectifs` | Équipes / catégories libres / totaux (D21) | Persistance Laravel |
| `#report/grues`, `#report/engins` | Éditeurs distincts et lecture seule | Matériels, états autorisés O08, médias privés |
| `#report/beton` | Situation d'activité et zone de saisie | Tableau, champs, unités O09 ; pas de quantités inventées |
| `#report/avancement` | Éditeur B : liste/recherche/type, détail, sauvegarde par unité | Unités autorisées, observations de la révision, version et callback serveur |
| `#photos` | Import/capture, galerie, légendes, ordre, suppression, visionneuse | Média/version/limites, callbacks d'upload et permissions |
| `#history`, `#history/{id}` | Filtre et détail des métadonnées | Contenu historique et révisions ; pas de copie du rapport courant |
| `#dashboard` | Courbes et valeurs | Unités/phases, séries datées et politique O19 |
| `#validation`, `#validation/{id}` | Liste, filtres, examen, confirmation et commentaire | Rapports complets, version, critères et autorité O04 |
| `#expenses` | Liste, filtres, ajout/édition préparatoire | Schéma comptable, devise, règles, catégories et justificatifs |
| `#preview` | Aperçu HTML de la révision | Rapport complet et médias autorisés ; mise en page finale PDF |
| `#exports` | Choix PDF/Excel et demande de génération | D25–D29 : modèle PO, éligibilité/permissions, mapping O18, jobs temporaires et téléchargement privé |
| `#login` | Connexion | Auth Laravel/CSRF, conventions d'identifiant et erreurs |
| `#plus` | Profil, accès rapides, déconnexion, retour de support | Identité et session authentifiées |
| `#accounts` | Recherche, création/édition et préparation du support | Comptes autorisés, rôles attribuables, cibles protégées O17 |
| `#administration` | Projet, audit, sauvegardes | Périmètre SuperAdmin, données d'audit et procédure d'exploitation |

Les champs Dépenses (date/libellé/montant/devise/observations) et statuts de revue
sont des **propositions UI**, pas un modèle métier approuvé. Le montant reste une
chaîne : pas de float, total, conversion, arrondi ni devise par défaut.

## Interface React, pas contrat HTTP

`src/app/FrontendApp.jsx` reçoit :

```jsx
<FrontendApp
  user={user}
  data={data}
  capabilities={capabilities}
  actions={actions}
  status="ready"
  connected
  support={support}
/>
```

L'adaptateur Inertia/API sera choisi séparément (O02). Aucun endpoint, cookie ou
token fictif n'est fourni. Monter ce composant depuis l'entrée Laravel ou l'adaptateur
réel ; ne pas injecter de données via des variables globales non validées.

- `user` : `{ id, name, identifier, role, projectLabel }` ou `null`.
- `data.report` : `{ id, date, version, locked, statusLabel, staff, equipmentGroups,
  photos, completedSections, concrete, progress }`. `locked: false` et une version
  sont nécessaires à l'édition ; l'absence de verrou ne signifie pas « modifiable ».
- `data.reviewReports` : `{ id, date, version, status, label, author, content }[]`.
  `content` est du texte ou un rendu React produit par l'adaptateur, jamais du HTML
  brut serveur. Sans contenu ni version : décisions indisponibles.
- `data.expenses`, `data.accounts`, `data.audit`, `data.project` : listes/objets
  déjà filtrés et autorisés côté serveur ; les composants documentent leurs champs.
- `data.units` : `{ id, label, type, stageIds? }[]`. `type` vaut `bloc` ou `villa`
  pour les profils actuels. `stageIds` remplace explicitement le profil pour une
  unité ; `[]` veut dire aucune phase, jamais « utiliser neuf par défaut ».
- `data.stages` : catalogue optionnel `{ id, label }[]`. Sans catalogue, le modèle
  UI utilise le profil approuvé D18 (neuf phases blocs / cinq villas). Les unités,
  elles, ne sont jamais créées automatiquement dans le build normal.
- `report.progress` : `{ unitId, stageId, value }[]`, unique par unité/phase.
  Absence ou `null` ≠ 0. Les identifiants, pas les libellés, définissent les associations.
- `data.history[unitIndex][stageIndex]` : `{ date, value }[]`, chronologiques ;
  `null` coupe la courbe. `stageIndex` suit l'ordre applicable à cette unité,
  pas un catalogue global fixe. Cet index est un modèle d'affichage, pas une identité API.
- `data.historyReports` : métadonnées de rapports historiques autorisés.
- `data.equipmentStatuses` : valeurs autorisées, jamais déduites des options de démo.
- Photos : le sélecteur d'import reste disponible sur desktop. La capture
  `accept="image/*" capture="environment"` est proposée aux navigateurs identifiés
  comme téléphones, sans se baser sur la largeur d'écran. La capture acceptée suit
  le même callback/validation que l'import ; annuler ne déclenche aucun envoi.
  Le navigateur/OS décide du sélecteur réellement ouvert. La capture physique
  iPhone/Android reste à vérifier ; ce contrôle UI ne remplace pas les droits serveur.
- `capabilities` : `canEditReport`, `canValidate`, `canEditExpenses`,
  `canManageAccounts`, `canAdminister`, `assignableRoles`, `exportFormats`.
  Aucun rôle, en particulier SuperAdmin, n'est automatiquement attribuable.
- Pour chaque compte : `canEdit` et `canImpersonate` explicites, calculés par Laravel.
- `support` : `{ id, actorName, targetName }` ou `null`. Le bandeau reste visible ;
  les permissions sont celles du compte effectif.
- `status` : `ready`, `loading`, `error`, `forbidden`, `expired`.
  La connexion reste accessible si la session de lecture a expiré.

### Actions

Callbacks optionnels : `login`, `logout`, `reload`, `saveReportSection`,
`saveConcrete`, `saveProgress`, `reviewReport`, `saveExpense`, `saveAccount`, `startSupport`,
`endSupport`, `uploadPhotos`, `updatePhoto`, `removePhoto`, `requestExport`.
Sans callback, la page explique l'indisponibilité ; aucune fausse réussite.

Chaque action renvoie une Promise et doit confirmer **`{ ok: true }`** uniquement
après acquittement réel. Pour un export, cela signifie demande acceptée, pas fichier
généré. Une Promise résolue sans acquittement reste une erreur.

L'adaptateur doit mettre à jour les props avec les valeurs/version renvoyées par
Laravel après sauvegarde, support ou connexion. Les composants ne modifient pas
la liste serveur en prétendant que l'écriture est faite.

Les brouillons Effectifs/Matériel/Dépenses survivent à la navigation dans la même
session frontend et restent séparés par identité/rapport. Ils ne sont pas persistés
après rechargement. Les formulaires de compte et le mot de passe ne sont pas mis
en cache. Prévenir l'utilisateur avant les transitions d'identité et préserver
les saisies lors d'un conflit ; le serveur doit recontrôler toutes les permissions.

### Collections Effectifs / Grues / Engins (D21)

`report.staff` accepte des équipes détaillées :
`{ id, label, categories: [{ id, label, count }] }`. Les noms sont libres ;
`count` est un entier positif ou nul. Le champ vide n'est pas zéro. Les totaux
équipe/chantier sont dérivés des catégories, même si un ancien total est fourni.
Une équipe sans catégorie ou avec une valeur inconnue n'affiche pas un total complet.

Les anciens `{ id, label, count }` restent pris en charge sans inventer une catégorie.
« Détailler par catégories » demande confirmation avant de remplacer l'agrégat
dans le brouillon ; « Annuler » restaure les dernières données fournies/conservées.

`saveReportSection({ reportId, expectedVersion, section, values })` conserve son
enveloppe. Pour `effectifs`, `values` contient les équipes ci-dessus ; pour `grues`
ou `engins`, les éléments `{ id, designation, entryDate, operator, status, photo }`.
Les nouveaux IDs préfixés `team-`, `category-`, `equipment-` sont des UUID de
brouillon : l'adaptateur Laravel doit les valider/mapper, pas présumer qu'ils
référencent déjà une ligne autorisée. Le serveur recalcule les totaux, valide les
libellés/nombres et contrôle le rapport, le groupe, la version et les permissions.

Les ajouts fonctionnent aussi dans un groupe vide autorisé ; sans rapport/version
ou en lecture seule/verrouillé, ils sont indisponibles. Aucun état/date/photo n'est
créé par défaut. La persistance et les uploads restent à raccorder par Dev B.

### Avancement B — configuration

`ProgressPage` utilise `features/reports/progress.js` : catalogue actuel séparé,
configuration par type ou `stageIds`, aucun test du nom « BLOC » pour déduire le type.
Les filtres, l'unité sélectionnée et les brouillons de chaque unité sont conservés
par `FrontendApp` pendant la navigation. Sur téléphone, « Revenir à la liste »
retrouve la recherche et le défilement interne de la liste.

Le callback `saveProgress` reçoit un instantané de **l'unité sélectionnée seulement** :

```js
{
  reportId, unitId, expectedVersion,
  entries: [{ stageId: 'foundation', percentage: '12.5' }]
}
```

Toutes les phases applicables de cette unité sont incluses ; un champ vide donne
`percentage: null`, un zéro explicite donne `'0'`. La virgule décimale est normalisée
en point, sans conversion float ni arrondi. La précision finale reste une règle
serveur à confirmer, pas une limite inventée côté UI.

La première modification capture la version du rapport. Une nouvelle version
ne rebascule pas silencieusement les autres brouillons : le serveur doit refuser
une version périmée. Une configuration de phases modifiée pendant la saisie bloque
la sauvegarde ; les anciennes valeurs restent en mémoire jusqu'à annulation explicite.
L'annulation recharge les valeurs fournies pour cette unité, sans effacer les autres.

Le callback doit appliquer dans les props les observations et la nouvelle version
acquittées. `ProgressReport` affiche uniquement ces observations dans l'aperçu, jamais
les brouillons. Le dashboard propose les phases de l'unité choisie et revient à la
première phase au changement d'unité ; les phases supplémentaires sans historique
restent absentes, pas artificiellement à zéro.

Les verrous, autorisations, appartenance unité/phase et mises à jour atomiques
doivent être vérifiés à nouveau par Laravel. Aucun ordre obligatoire, cumul,
interdiction de diminuer ou pourcentage global n'est ajouté.

### Erreurs normalisées

L'adaptateur transforme les réponses HTTP en erreurs avec `code` :

| Réponse | Code UI |
|---|---|
| 401 | `expired` |
| 403 | `forbidden` |
| 409 version | `conflict` |
| 409 rapport verrouillé | `report_locked` |
| 422 | `validation` |

Les autres erreurs affichent un message générique, sans stack ni chemin serveur.
Le brouillon reste affiché ; un verrou/refus/expiration bloque le formulaire du rapport.
Laravel reste autoritaire pour chaque écriture, média, job et export.

## Vérifications et limites

`npm test` : filtres, saisies, lecture des pages sans données, accès refusé, erreurs,
verrouillage, valeurs inconnues et exclusion des fixtures du build production.

`npm run test:browser` : parcours existants, routes production vides aux quatre
largeurs, puis callbacks contrôlés via `tests/ui-harness.html` dans le build
fixtures seulement (conflit, expiration, refus, absence d'acquittement, attente,
succès, confirmation et brouillon préservé). Ces tests ne prouvent pas le backend.

Le document source PDF reste téléchargeable à l'identique dans l'atelier local
et les prototypes préservés, pas dans le bundle public de production.
Pas de récupération de mot de passe, suppression de compte ni restauration
inventée pour combler des règles non approuvées.


## Décisions fonctionnelles du 18/12/2026 — à implémenter, pas encore dans le code

Voir [registre D25–D32](../docs/02-decisions.md) et [export](../docs/09-media-and-export.md).
Le modèle PDF et le classeur Excel PO restent intacts. Une seule date, révision
courante validée, Admin/SuperAdmin uniquement (Responsable consultation sans
téléchargement), direct ou copie personnalisée sans modification du rapport,
aperçu facultatif, photos automatiques suivant modèle, historique d'actions
uniquement et fichiers temporaires. La correction d'une date passée ou actuelle
est autorisée pour Admin/SuperAdmin, ouvre une version non exportable et nécessite
une nouvelle validation. Réutilisation explicite de photos anciennes autorisées
dans un nouveau rapport sans écraser l'association source. Le SuperAdmin est
réservé au propriétaire et non affiché aux comptes ordinaires ; serveur autoritaire.
Le contrat `requestExport` actuel reste celui du frontend existant ; étendre
ultérieurement avec mode, référence de révision/validation, aperçu facultatif,
statuts et capacités explicites, en accord avec Dev B. Pas de faux succès.

D32 : ordre du PDF conforme au §4.1 du cahier des charges V1.1, photos du chantier en dernières pages après Avancement ; photos des grues/engins dans leurs tableaux respectifs.

R+3 est la décision définitive pour les blocs (D17, reconfirmée le 18/12/2026).
Les neuf phases D18 restent configurables par unité/type ; la limite R+1 du
classeur historique n'autorise ni retour à cinq phases pour les blocs ni omission.
O18 porte sur leur mapping dans l'export, pas sur la décision R+3.

### Garde-fous UI livrés le 18/12/2026

L'upgrade UI/UX applique une partie des décisions ci-dessus, sans implémenter
le moteur d'export : `user.role` doit être le rôle **effectif** `Admin` ou
`SuperAdmin`, `capabilities.exportFormats` doit autoriser le format demandé,
et le rapport doit fournir `status: 'validated'`, `locked: true`, `id` et
`version`. Le callback `requestExport` doit être présent et acquitter la demande.
Un libellé français de statut seul ne permet pas l'export.

Laravel doit vérifier que cette révision est encore la révision courante validée,
sur demande, job, aperçu de fichier et téléchargement. Aucun contrôle React ne
remplace cette autorisation serveur. Responsable conserve la consultation HTML,
sans lien d'export ni téléchargement du PDF de référence dans l'atelier.

Le support connecté n'est exposé qu'au SuperAdmin effectif hors session de support,
avec cible éligible et callback. `SuperAdmin` est retiré des rôles attribuables
génériques. Le serveur doit aussi filtrer les comptes/rôles confidentiels dans
ses réponses et protéger les routes, le provisioning et la récupération.
Modes officiel/personnalisé, aperçu final facultatif, corrections tracées,
réutilisation des photos et nettoyage des exports restent à intégrer.
Voir [rapport et vérifications](UI_UX_UPGRADE_REPORT.md).
