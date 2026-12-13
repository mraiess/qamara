# Checklist respect du preview

Utiliser avant de valider une page/composant.

## Référence
- Preview desktop: `../previews/desktop/index.html`
- Tokens: `../styles/tokens.css`
- Décisions produit/UX: `../docs/02-decisions.md`, `../docs/04-ux.md`

## Contrôles visuels
- [ ] Couleurs conformes aux tokens (vert SBTH, vert foncé, navy, cyan focus).
- [ ] Typographie Inter/hiérarchie proche du preview.
- [ ] Espacements/alignements cohérents (pas de dérive de layout).
- [ ] Boutons, champs, cartes, tableaux respectent le style existant.
- [ ] États visibles: hover/focus/disabled/erreur.
- [ ] Responsive vérifié (desktop cible d'abord; mobile si écran concerné).

## Contrôles fonctionnels (prototype)
- [ ] Navigation entre écrans fonctionne.
- [ ] Données affichées correspondent au contexte (pas de valeurs inventées présentées comme réelles).
- [ ] Export/téléchargement PDF respecte le comportement décidé.

## Contrôles projet
- [ ] Aucun secret/donnée réelle commité.
- [ ] Pas de règle métier inventée (voir décisions ouvertes).
- [ ] MCD/MLD consultés si la modification touche les données.
