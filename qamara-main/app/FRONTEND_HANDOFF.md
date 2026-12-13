# Livraison des pages Dev A — raccordement Dev B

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
| `#report` / `#report/effectifs` | Effectifs | Groupement final O07 |
| `#report/grues`, `#report/engins` | Éditeurs distincts et lecture seule | Matériels, états autorisés O08, médias privés |
| `#report/beton` | Situation d'activité et zone de saisie | Tableau, champs, unités O09 ; pas de quantités inventées |
| `#report/avancement` | Contexte unité/phase, valeurs disponibles | Composition A/B/C O01 ; pas d'éditeur final choisi |
| `#photos` | Import/capture, galerie, légendes, ordre, suppression, visionneuse | Média/version/limites, callbacks d'upload et permissions |
| `#history`, `#history/{id}` | Filtre et détail des métadonnées | Contenu historique et révisions ; pas de copie du rapport courant |
| `#dashboard` | Courbes et valeurs | Unités/phases, séries datées et politique O19 |
| `#validation`, `#validation/{id}` | Liste, filtres, examen, confirmation et commentaire | Rapports complets, version, critères et autorité O04 |
| `#expenses` | Liste, filtres, ajout/édition préparatoire | Schéma comptable, devise, règles, catégories et justificatifs |
| `#preview` | Aperçu HTML de la révision | Rapport complet et médias autorisés ; mise en page finale PDF |
| `#exports` | Choix PDF/Excel et demande de génération | Formats autorisés, modèle Excel, jobs et téléchargement privé |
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
- `data.units`, `data.stages` : `{ id, label }[]` ; `report.progress` :
  `{ unitId, stageId, value }[]`. Absence ≠ 0.
- `data.history[unitIndex][stageIndex]` : `{ date, value }[]`, chronologiques ;
  `null` coupe la courbe. Cet index est un modèle d'affichage, pas une identité API.
- `data.historyReports` : métadonnées de rapports historiques autorisés.
- `data.equipmentStatuses` : valeurs autorisées, jamais déduites des options de démo.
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
`saveConcrete`, `reviewReport`, `saveExpense`, `saveAccount`, `startSupport`,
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
Pas de récupération de mot de passe, suppression de compte, restauration ou
éditeur final Avancement inventé pour combler des règles non approuvées.
