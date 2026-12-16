# Finition des écrans Dev A

Demande du 13/12/2026 : finir les pages même lorsque les données manquent,
en signalant les informations à fournir. Ne pas attendre Laravel pour construire l'UI.
État Dev A revu le 15/12/2026 ; suivi courant dans `TODO_DEV_A.md`.

## Direction
- Garder React JSX, les tokens et les composants existants. Aucun nouveau kit UI :
  le CLI 21st n'est pas installé ; les composants du projet suffisent.
- Fournir des pages réutilisables avec données/capacités/callbacks en props.
  Ce sont des interfaces React, pas des contrats HTTP adoptés.
- L'entrée production ouvre les pages avec des états vides explicites, sans fixtures,
  faux compte connecté ou faux acquittement de sauvegarde.
- Les appels serveur absents restent indisponibles ; les brouillons de formulaire
  peuvent être saisis et ne sont jamais annoncés comme enregistrés.
- Béton reprend uniquement la situation prévue par le preview ; autres champs manquants.
- Avancement : la page de contexte initiale est remplacée par l'éditeur B explicitement
  approuvé depuis (D16–D18), suivi dans `PLAN_AVANCEMENT_B.md`.
- Dépenses : composition liste/formulaire avec champs proposés explicitement provisoires.

## Exécution
- [x] Tester les états manquants, erreurs, accès refusé et les filtres/formulaires.
- [x] Créer Validation, Dépenses, Béton, Connexion, Profil, Comptes et Administration ; remplacer le contexte Avancement initial par l'éditeur B approuvé.
- [x] Ajouter un shell de pages production sans identité fictive, accessible sans données.
- [x] Relier les mêmes pages à l'atelier local sans casser les écrans existants.
- [x] Premier contrôle des routes, 320/390/768/1440px et contrôles de confirmation/saisie.
- [x] Livrer l'éditeur Avancement B avec phases configurables ; sélection déjà confirmée.
- [x] Appliquer les évolutions approuvées de Connexion, Accueil et sélection/capture Photos.
- [ ] Terminer la revue d'acceptation humaine de toutes les pages et la vérification caméra sur téléphone réel.
- [x] Actualiser le TODO, la liste de données manquantes et le guide pour Dev B.

## Limites d'acceptation
Les pages peuvent être livrées sans que les règles ouvertes ni les données serveur
soient livrées. L'acceptation visuelle humaine et la sécurité Laravel ne sont pas
prouvées par les tests frontend. Le présent audit documentaire actualise également
les entrées Markdown décrivant Dev A ; il ne réalise aucune installation,
publication, migration ou modification des prototypes.
