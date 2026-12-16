# Checklist de revue Dev A

Utiliser avant de valider une page/composant. Modèle de contrôle : ces cases ne
constituent pas un relevé d'acceptation déjà effectué. Les décisions approuvées
récentes priment sur les captures historiques.

## Référence
- Preview desktop: `../previews/desktop/index.html`
- Tokens: `../styles/tokens.css`
- Décisions produit/UX: `../docs/02-decisions.md`, `../docs/04-ux.md`

## Contrôles visuels
- [ ] Couleurs conformes aux tokens et variantes approuvées (vert Login/Home `#103C27`, fond Login `#F7F8F7`, focus vert local).
- [ ] Typographie Inter/hiérarchie proche du preview.
- [ ] Espacements/alignements cohérents (pas de dérive de layout).
- [ ] Boutons, champs, cartes, tableaux respectent le style existant.
- [ ] États visibles: hover/focus/disabled/erreur.
- [ ] Responsive vérifié à 320/390/768/1440px et zoom 200%, pour toutes les pages.
- [ ] Connexion sans sidebar, barre basse ni en-tête de compte ; logo original unique, messages français et état désactivé conservés.
- [ ] Accueil : chiffres avant les sections sur mobile ; complétude inconnue distincte de « À compléter » ; hover et focus clavier sans décalage.
- [ ] Photos : import seul sur desktop, capture ajoutée seulement sur navigateur téléphone ; une fenêtre desktop rétrécie reste desktop.
- [ ] Caméra testée physiquement sur iPhone/Android : accepter, annuler et revenir sur la page. Les tests à user-agent simulé ne prouvent pas ce point.

## Contrôles fonctionnels frontend
- [ ] Navigation entre écrans fonctionne.
- [ ] Données affichées correspondent au contexte (pas de valeurs inventées présentées comme réelles).
- [ ] Export/téléchargement PDF respecte le comportement décidé.
- [ ] Vérifier les deux entrées séparées : normale sans données et atelier avec fixtures ; aucune fausse sauvegarde serveur.

## Contrôles projet
- [ ] Aucun secret/donnée réelle commité.
- [ ] Pas de règle métier inventée (voir décisions ouvertes).
- [ ] MCD/MLD consultés si la modification touche les données.
