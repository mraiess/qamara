# qamara-main

État Dev A revu le 15/12/2026 : frontend React construit dans `app/`,
avec prototypes et styles de référence préservés.

Objectif : **application de production**, frontend React (Dev A) et Laravel (Dev B).
Les fixtures et sélecteurs de rôle sont des outils de développement uniquement.
`app/dist/` exclut ces simulations et permet de consulter les pages sans données ;
`app/dist-fixtures/` permet la revue locale et ne doit pas être publié.
Depuis `app/`, `npm run dev` ouvre maintenant les pages sans fixtures ;
`npm run dev:fixtures` ouvre l'atelier de référence préservé.
Les données manquantes et le raccordement React pour Dev B sont listés dans
`app/FRONTEND_HANDOFF.md`.

## Règle principale
- Préserver l'identité QAMARA et suivre les décisions les plus récentes :
  le preview est une référence historique, pas un cadre de faux appareil à reproduire.
- Les sources prototypes d'origine restent dans `../prototypes/` (ne pas les écraser).
- Les décisions produit/tech ouvertes restent dans `docs/` (ne pas inventer de règle métier).

## Contenu
- `app/` : frontend Vite + React JSX ; pages normales sans mocks, interfaces de raccordement et atelier de fixtures séparé. Routes : `app/FRONTEND_HANDOFF.md`.
- `app/DEVELOPMENT.md` : lancement, chemin des données, commentaires et raccordement Laravel pour les deux développeurs.
- `previews/desktop/` : copie du preview desktop à respecter (référence visuelle/comportement démo).
- `styles/tokens.css` : tokens de base (couleurs/typo/rayons/focus) à réutiliser.
- `styles/preview-base.css` : copie du CSS de base du prototype (référence).
- `docs/` : docs projet utiles au dev (produit, décisions, UX, tokens, archi, domaine, contrats, sécurité, media/export, tests, livraison, structure).
- `database/` : MCD/MLD/dictionnaire de données (PDF) à consulter pendant la modélisation/implémentation.
- `pages/` : index documentaire ; les vrais composants de page sont dans `app/src/pages/`.
- `checks/` : notes/scripts de vérification liés au respect du preview.

## État et revue frontend

- Connexion autonome, sans sidebar/barre basse : split 55/45 sur desktop,
  marque compacte au-dessus du formulaire sur mobile ; logo original, français
  et logique d'authentification conservés. Formulaire jusqu'à 440px sur desktop.
- Accueil : indicateurs avant les sections sur mobile, états inconnus explicites,
  cartes harmonisées et survol/focus clavier sans déplacement de mise en page.
- Effectifs : équipes et catégories libres, totaux dérivés ; Grues/Engins ajoutables.
- Avancement B : neuf phases blocs / cinq villas, catalogue configurable.
- Photos : import desktop ; import + capture sur navigateur téléphone, pas en
  redimensionnant une fenêtre desktop. Caméra physique encore à vérifier.
- 41 tests Node et contrôles Chromium passent ; revue humaine des autres pages
  et raccordement Laravel encore à terminer. Suivi : `TODO_DEV_A.md`.

## Vérification visuelle
1. Ouvrir le preview référence: `previews/desktop/index.html`.
2. Ouvrir la page en cours de dev et comparer visuellement (layout, couleurs, typo, composants, états).
3. Vérifier desktop/mobile selon les décisions approuvées, pas les dimensions fixes des prototypes.
4. Noter les écarts dans `checks/preview-checklist.md` avant de valider.

## Docs à consulter en priorité
- `docs/02-decisions.md` (règles bloquantes / décisions ouvertes)
- `docs/03-design-tokens.md` (tokens visuels)
- `docs/04-ux.md` (UX/écrans)
- `docs/05-architecture.md` + `docs/06-domain-model.md` + `docs/07-contracts.md`
- `docs/09-media-and-export.md` (photos/PDF/Excel)
- `database/*.pdf` (MCD/MLD/dictionnaire)
