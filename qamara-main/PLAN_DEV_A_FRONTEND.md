# Plan Dev A — Frontend (QAMARA)

État frontend revu le 15/12/2026. Le suivi détaillé et les limites de validation
sont dans `TODO_DEV_A.md`. Les cases ci-dessous distinguent l'UI construite du
raccordement serveur et de l'acceptation humaine encore attendus.

## Rôle
- **Dev A (toi)** : frontend React JS (UI, intégration écrans, composants, parcours).
- **Dev B** : Laravel/PHP, base de données, auth/RBAC serveur, API, exports, stockage photos.

Objectif Dev A : livrer l'application React responsive dans `app/`, avec l'identité
du preview et les évolutions visuelles approuvées, prête à recevoir les données
et callbacks Laravel. Le transport Inertia/API reste ouvert (O02).

## Sources à respecter
- Preview référence (desktop) : `previews/desktop/index.html`
- Tokens de base : `styles/tokens.css`
- CSS prototype (référence) : `styles/preview-base.css`
- Règles produit/UX :
  - `docs/02-decisions.md` (décisions ouvertes/bloquantes)
  - `docs/03-design-tokens.md`
  - `docs/04-ux.md`
  - `docs/07-contracts.md` (contrat API cible)
- Données/modèle (pour aligner les écrans) : `database/MCD_*.pdf`, `database/MLD_*.pdf`, `database/Dictionnaire_de_donnees_*.pdf`
- Checklist avant validation : `checks/preview-checklist.md`

## Règles importantes
- Respecter les décisions visuelles actuelles ; préserver les prototypes sans
  réintroduire leur cadre ou annuler les évolutions Login/Home approuvées.
- Ne pas inventer de règle métier. Les chiffres/dates/statuts du preview sont des exemples.
- Ne pas modifier les prototypes sources dans `../prototypes/` sauf demande explicite.
- **Avancement B choisi** : liste/détail, blocs jusqu'à R+3 et villas jusqu'à R+1 (D16–D18). Phases configurables ; ne pas inventer de règle d'ordre, de cumul ou de moyenne.
- Frontend = UI/parcours. Les permissions réelles, verrouillage rapport validé, audit, calculs sensibles doivent être appliqués côté serveur (Dev B).

## Mise en place (phase 1)
- [x] Point de départ confirmé : nouvelle app Vite + React JSX dans `app/`. L'ancien dossier `../qamara/` est absent.
- [x] Créer la structure :
  - `src/styles/` (importer `tokens.css` / base)
  - `src/components/` (UI réutilisable)
  - `src/layouts/` (shell admin)
  - `src/pages/` (écrans)
  - `src/features/` (logique UI par domaine)
  - `src/services/` (API/mock)
  - `src/mocks/` (données démo)
- [x] Mettre en place le shell plein viewport ; Connexion autonome sans navigation.
- [x] Ajouter les états UI communs : loading, vide, erreur, disabled, focus visible.

## Ordre de développement conseillé

### Étape 1 — Fondation UI
- [x] Intégrer les tokens et styles globaux.
- [x] Livrer le shell desktop/mobile et les variantes Login/Home approuvées.
- [x] Réutiliser les composants/primitives nécessaires : boutons, champs natifs,
  cartes, tableaux, badges, navigation de sections, dialogues et retours d'action.

### Étape 2 — Pages construites, entrée normale et atelier distincts
- [x] **Accueil / Rapport** : indicateurs dérivés, sections et formulaires ; aucune soumission/validation inventée.
- [x] **Effectifs** : équipes/catégories libres, totaux ; **Grues/Engins** : ajouts séparés.
- [x] **Avancement B** : liste/détail, phases configurables neuf blocs/cinq villas.
- [x] **Dashboard / Historique / Aperçu / Exports** : pages et états manquants explicites ; pas de faux historique/export serveur.
- [x] **Validation / Dépenses / Béton** : interfaces construites ; règles/champs encore ouverts signalés.
- [x] **Connexion / Profil / Comptes / Administration** : pages et callbacks, sans identité fictive dans l'entrée normale.
- [x] **Photos** : import, capture sur téléphone identifié, légendes, galerie et visionneuse ; caméra physique non encore validée.

### Étape 3 — Intégration API (avec Dev B)
- [x] Séparer `FrontendApp` des fixtures et documenter les props/callbacks dans `app/FRONTEND_HANDOFF.md`.
- [x] Tester les erreurs normalisées et les états autorisé/lecture seule/verrouillé avec callbacks contrôlés.
- [ ] Confirmer O02 puis raccorder session, données et actions Laravel réelles.
- [ ] Vérifier ces mêmes parcours contre les réponses et autorisations du vrai serveur.

### Étape 4 — Finitions
- [x] Contrôles automatisés responsive 320/390/768/1440px, zoom 200% et parcours clavier.
- [ ] Terminer la revue humaine de toutes les pages, contrastes et appareils réels.
- [ ] Passer la checklist `checks/preview-checklist.md`.
- [x] Partager les éditeurs/tables Effectifs et les primitives existantes ; pas de nouveau kit UI.

## Contrat de travail avec Dev B
- Partir des contrats React documentés, puis adopter ensemble le transport réel ;
  les données de fixture ne définissent ni la base de données ni les permissions.
- Endpoints à stabiliser en priorité :
  - auth/session + rôle utilisateur
  - rapports (liste/détail/création/modif/soumission)
  - validation rapport
  - dashboard agrégats
  - dépenses
  - engins + upload photo
- Pour chaque écran : définir `loading / empty / error / success`.
- Si un champ change : mettre à jour mock + contrat + UI.

## Découpage Git (simple)
- 1 branche par écran/module : `feat/ui-shell`, `feat/ui-accueil-admin`, etc.
- Petits commits cohérents.
- Ne pas mélanger refactor visuel large et nouvelle logique dans le même commit.

## Definition of Done par écran — modèle d'acceptation à remplir
- [ ] L'écran respecte la direction approuvée et sa comparaison visuelle est acceptée.
- [ ] Les tokens/styles réutilisent la base (`styles/tokens.css`).
- [ ] Aucun chiffre/date/statut démo présenté comme donnée réelle.
- [ ] États `loading/empty/error` gérés.
- [ ] Les actions sensibles sont bloquées en UI quand l'API indique non autorisé/verrouillé.
- [ ] Checklist `checks/preview-checklist.md` passée.
- [ ] Pas de secrets ni de données réelles dans le code.
