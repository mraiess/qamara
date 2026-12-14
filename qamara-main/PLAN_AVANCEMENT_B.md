# Avancement B — plan d'implémentation

Décisions approuvées D16–D18 : liste de bâtiments + panneau de détail ; blocs
jusqu'à R+3 (neuf phases), villas jusqu'à R+1 (cinq). La liste reste révisable.
Le « go » utilisateur autorise l'implémentation de cette composition.

## Choix techniques
- React JSX, tokens et composants actuels ; aucune installation UI.
- Catalogue de phases séparé du rendu ; type explicite `bloc`/`villa` ou `stageIds`
  par unité. Aucun type déduit du nom, aucune valeur initiale inventée.
- Saisie 0–100, vide distinct de zéro ; décimales en chaînes, sans arrondi.
  Pas de moyenne globale, de progression monotone ni de dépendance entre phases.
- Brouillons, sélection et filtres préservés lors des changements d'unité/route.
- Sauvegarde par unité, identifiants et version explicites ; succès uniquement après
  acquittement serveur. Refus, verrou, expiration et conflit préservent les saisies.
- Téléphone : liste puis détail plein écran avec retour, recherche conservée.
- Rapport/aperçu/dashboard : retirer les messages A/B/C obsolètes ; conserver les
  modèles de référence et le PDF fourni inchangés.

## Tâches
- [x] Tests rouges : configuration par type/unité, valeurs absentes, bornes/décimales.
- [x] Modèle `features/reports/progress.js` et éditeur `pages/ProgressPage.jsx`.
- [x] Raccordement par props à `FrontendApp`, cache de brouillons et callbacks.
- [x] Atelier local avec inventaire explicite, sans relevés synthétiques de rapport.
- [x] Tests navigateur : blocs/villas/personnalisation, filtres, navigation, annulation,
  attente/erreurs/succès, lecture seule, verrou et tailles 320/390/768/1440.
- [x] Actualiser TODO, contrat React, documentation de domaine et résultats.

Laravel et les règles produit encore ouvertes restent hors de cette tranche.
