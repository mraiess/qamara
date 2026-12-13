# Plan Dev A — Frontend (QAMARA)

Le suivi d'exécution et les résultats de vérification à jour sont dans
`TODO_DEV_A.md`. Ce document reste le plan de périmètre ; les étapes non cochées
ici ne remplacent pas le suivi détaillé.

## Rôle
- **Dev A (toi)** : frontend React JS (UI, intégration écrans, composants, parcours).
- **Dev B** : Laravel/PHP, base de données, auth/RBAC serveur, API, exports, stockage photos.

Objectif Dev A : reproduire fidèlement le preview et livrer des écrans prêts à connecter à l'API.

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
- Respecter le preview (layout, couleurs, typo, composants, états).
- Ne pas inventer de règle métier. Les chiffres/dates/statuts du preview sont des exemples.
- Ne pas modifier les prototypes sources dans `../prototypes/` sauf demande explicite.
- **Blocage “Avancement”** : ne pas implémenter la logique finale du module Avancement tant que la direction A/B/C/combinaison n'est pas choisie (voir `docs/02-decisions.md`). Faire seulement un squelette si nécessaire.
- Frontend = UI/parcours. Les permissions réelles, verrouillage rapport validé, audit, calculs sensibles doivent être appliqués côté serveur (Dev B).

## Mise en place (phase 1)
- [x] Point de départ confirmé : nouvelle app Vite + React JSX dans `app/`. L'ancien dossier `../qamara/` est absent.
- [ ] Créer la structure :
  - `src/styles/` (importer `tokens.css` / base)
  - `src/components/` (UI réutilisable)
  - `src/layouts/` (shell admin)
  - `src/pages/` (écrans)
  - `src/features/` (logique UI par domaine)
  - `src/services/` (API/mock)
  - `src/mocks/` (données démo)
- [ ] Mettre en place le shell commun : sidebar, topbar, zone contenu, navigation.
- [ ] Ajouter les états UI communs : loading, vide, erreur, disabled, focus visible.

## Ordre de développement conseillé

### Étape 1 — Fondation UI
- [ ] Intégrer les tokens et styles globaux.
- [ ] Reproduire le layout desktop du preview.
- [ ] Créer les composants de base :
  - bouton (primaire/secondaire/danger)
  - champ texte/select/date/textarea
  - carte KPI
  - tableau
  - badge statut
  - onglets/sections
  - modal / confirmation
  - toast/alerte

### Étape 2 — Écrans prioritaires (avec mock)
- [ ] **Accueil / Admin (Saisie Rapport)** : formulaire structuré, sections, actions enregistrer/soumettre.
- [ ] **Vue globale** : cartes KPI + zones graphiques/tableaux (données mock).
- [ ] **Validation des rapports** : liste, filtre, détail, actions valider/rejeter (UI seulement; règle serveur côté Dev B).
- [ ] **Dépenses** : tableau + formulaire ajout/édition.
- [ ] **Engins & photos** : galerie, ajout photo, métadonnées visibles.

### Étape 3 — Intégration API (avec Dev B)
- [ ] Remplacer les mocks par des appels API (service layer).
- [ ] Gérer les réponses/erreurs normalisées (`docs/07-contracts.md`).
- [ ] Afficher les états selon permissions/rôle renvoyés par l'API.
- [ ] Gérer le verrouillage des rapports validés (UI désactivée + message clair).

### Étape 4 — Finitions
- [ ] Vérifier responsive (desktop d'abord, puis mobile si prévu).
- [ ] Vérifier accessibilité de base : labels, focus clavier, contrastes, messages d'erreur.
- [ ] Passer la checklist `checks/preview-checklist.md`.
- [ ] Nettoyer les composants dupliqués.

## Contrat de travail avec Dev B
- S'aligner sur un JSON de mock partagé (mêmes champs que l'API).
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

## Definition of Done (frontend)
- [ ] L'écran respecte le preview (comparaison visuelle faite).
- [ ] Les tokens/styles réutilisent la base (`styles/tokens.css`).
- [ ] Aucun chiffre/date/statut démo présenté comme donnée réelle.
- [ ] États `loading/empty/error` gérés.
- [ ] Les actions sensibles sont bloquées en UI quand l'API indique non autorisé/verrouillé.
- [ ] Checklist `checks/preview-checklist.md` passée.
- [ ] Pas de secrets ni de données réelles dans le code.
