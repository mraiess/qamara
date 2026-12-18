# TODO — Dev A (Frontend)

État documentaire vérifié le 16/12/2026. Pages construites et tests automatisés
ne signifient pas acceptation humaine complète ni intégration Laravel terminée.

Référence obligatoire: `previews/desktop/index.html` + `styles/tokens.css` + `docs/02-decisions.md`.

## En cours
- [x] Upgrade UI/UX du 18/12/2026 appliqué après contrôle des conflits : shell compact, matériel repliable, dépenses mobiles, navigation active visible et garde-fous export/support. Aucun modèle PO ni nouvelle dépendance. Rapport : `app/UI_UX_UPGRADE_REPORT.md`.
- [x] Vérifier cet upgrade avec la suite Chromium complète et 56 états supplémentaires sur 320/390/768/1440px ; corriger l'onglet actif lors d'un redimensionnement sans changer de route. Acceptation humaine et sécurité Laravel restent ouvertes.
- [x] Corriger l'objectif : application de production React + Laravel, pas un livrable de démonstration (D14).
- [x] Séparer les builds : production sans fixtures/simulations/PDF privé ; atelier explicite dans `dist-fixtures/`.
- [x] Rendre les pages consultables dans l'entrée normale/production même sans données, sans écran bloquant d'intégration.
- [x] Fournir `FrontendApp` avec données/capacités/callbacks en props ; documenter l'interface de raccordement dans `app/FRONTEND_HANDOFF.md`.
- [ ] Alimenter ces props par une session et des données Laravel réelles (intégration Dev A + Dev B).
- [ ] Confirmer O02 avec Dev B : Inertia ou SPA/API avant d'implémenter le transport réel.
- [ ] Revue finale utilisateur : parcourir les écrans disponibles et noter les écarts au preview.
- [x] Construire les pages malgré les données manquantes et signaler chaque manque (D15).
- [x] Choix Avancement confirmé : **B**, liste de bâtiments + panneau de détail ; blocs jusqu'à R+3 (D16/D17).
- [x] Confirmer les phases actuelles : neuf pour les blocs jusqu'à R+3, phases existantes des villas jusqu'à R+1 ; liste révisable ultérieurement (D18).
- [x] Implémenter l'éditeur B avec phases configurables selon l'unité/type, sans nombre de phases fixé dans les composants.
- [x] Préserver recherche, sélection et brouillons par unité à la navigation ; isoler l'aperçu des données non enregistrées.
- [x] Gérer vide/zéro, 0–100 et décimales exactes, version d'origine, annulation par unité, conflit/refus/expiration/verrou, attente et acquittement.
- [x] Bloquer une sauvegarde si la configuration des phases a changé pendant la saisie, sans effacer silencieusement le brouillon.

## À faire (prochaines étapes)
- [x] Initialiser `app/` en Vite + React JSX (`src/styles`, `components`, `layouts`, `pages`, `features`, `services`, `mocks`).
- [x] Importer les tokens de base et réutiliser les CSS du preview sans modifier les références.
- [x] Livrer un shell de site plein viewport (sidebar, en-tête, contenu, navigation mobile), sans wrapper `.phone.desktop-preview` ni cadre extérieur (D20).
- [x] Ajouter les composants partagés utilisés : bouton, champ d'effectif, navigation de sections, icône, badge.
- [x] Ajouter les composants nécessaires : états de lecture, notice de données manquantes et traitement d'actions serveur acquittées ; pas de nouveau kit UI.
- [x] Implémenter l'**Accueil Admin** avec données mock, indicateurs dérivés et liens de navigation.
- [x] Revoir Accueil : cartes/typographie harmonisées, indicateurs avant les sections sur mobile et « Statut non renseigné » si la complétude manque ; actions et droits inchangés.
- [x] Implémenter **Effectifs** : saisie, validation, zéro distinct du vide, total, erreurs, annulation et conservation dans la session.
- [x] Préserver la saisie Effectifs pendant la navigation et refléter les valeurs conservées dans l'accueil.
- [x] Ajouter équipes/catégories à noms libres, totaux équipe/chantier, lecture seule et aperçu détaillé (D21).
- [x] Ajouter des grues/engins indépendamment, y compris dans un groupe vide autorisé, avec brouillons et annulation.
- [x] Implémenter le **Tableau de bord** du preview : 22 unités, phases adaptées aux blocs/villas, données synthétiques, trous préservés, points clavier/tactile et tableau de valeurs.
- [x] Implémenter l'**Historique** : filtre par date, état vide et consultation des métadonnées disponibles ; ne pas fabriquer le contenu historique.
- [x] Implémenter les **Photos locales** : import/capture, légendes, réorganisation, suppression, visionneuse et erreurs de lecture.
- [x] Photos : import uniquement sur desktop ; import + capture native sur téléphone (`capture="environment"`), avec le même traitement après acceptation. Vérification physique iPhone/Android encore à faire.
- [x] Libérer les URL d'images à la suppression/fermeture et signaler la perte des données locales au rechargement.
- [x] Implémenter **Grues / Engins** en deux groupes locaux distincts : 4 grues et 11 équipements fictifs, champs du preview, édition, conservation et annulation.
- [x] Préserver leurs brouillons pendant la navigation ; contrôler les dates sans imposer de champs métier obligatoires non approuvés.
- [x] Ajouter les photos de matériel : import/décodage, remplacement, retrait, erreur et restauration du snapshot ; ne pas les compter comme photos quotidiennes.
- [x] Garder les photos encore utilisées par le snapshot lors d'une modification du brouillon et libérer les URL devenues inutilisées.
- [x] Construire **Béton** : situation inconnue/absence d'activité, saisie/annulation, absence de quantités inventées ; champs finaux signalés.
- [x] Remplacer la page de contexte **Avancement** par l'éditeur **B** approuvé, y compris liste/détail mobile et lecture seule.
- [x] Implémenter l'écran **Validation des rapports** : liste, recherche/date/statut, détail, commentaire, confirmation, actions bloquées sans contenu/version/permission/service.
- [x] Implémenter l'écran **Dépenses** : liste, filtres, formulaire ajout/édition, erreurs et attente/succès/refus/conflit ; champs provisoires et devise non présélectionnée.
- [x] Préserver les brouillons Effectifs/Matériel/Dépenses dans la navigation de l'entrée sans fixtures, sans stockage durable ni faux acquittement.
- [ ] Finaliser les champs et états **Grues / Engins** après décision O08 puis raccorder le serveur ; l'interface locale est disponible.
- [ ] Raccorder les photos au stockage Laravel et gérer les vrais états d'upload (pas de faux indicateur d'envoi).
- [x] Ajouter **Aperçu du rapport** avec deux modes : huit pages du PDF fourni / données conservées dans la session.
- [x] Lire les snapshots Grues/Engins et Effectifs conservés, pas les brouillons ; prévenir si des modifications sont exclues.
- [x] Télécharger le **PDF fourni exact** via « Générer le rapport PDF », sans appliquer les modifications locales.
- [x] Vérifier SHA-256 au packaging et lors d'un vrai téléchargement Chrome ; afficher les états absent/erreur/nouvelle tentative.
- [x] Générer les huit images d'aperçu avec Poppler si disponible, cache privé ignoré par Git ; lecteur PDF natif en fallback.
- [x] Ajouter l'écran **PDF et Excel** ; l'Excel est explicitement indisponible, sans faux export.
- [ ] Générer les vrais PDF/Excel des données conservées via Laravel, après stabilisation du modèle et des permissions.
- [x] Ajouter **Mon espace** : parcours Admin/Responsable/SuperAdmin, liens vers les vues et explication explicite du mode démo.
- [x] Afficher le rôle effectif dans l'en-tête et rendre l'avatar cliquable vers Mon espace.
- [x] Fournir un parcours **Responsable en lecture seule**, avec tables/valeurs plutôt qu'un formulaire désactivé.
- [x] Utiliser un exemple validé fictif indépendant pour Responsable : ne pas transformer ni afficher le brouillon Admin, sans décider O04.
- [x] Préserver le brouillon Admin pendant les changements de parcours.
- [x] Ajouter les comptes fictifs **Agir en tant que** pour SuperAdmin, bandeau permanent, retour explicite et absence de simulation imbriquée.
- [x] Interrompre les imports de photos de l'ancien parcours, y compris après un aller-retour rapide vers Admin.
- [ ] Remplacer le sélecteur de démo par l'identité authentifiée et les capacités serveur pendant l'intégration Laravel.
- [x] Construire **Connexion**, **Profil**, **Comptes** (création/édition/support) et **Administration** avec données absentes explicites, callbacks et droits non déduits.
- [x] Donner aux pages rapport/photos/aperçu/exports/dashboard/historique une entrée sans mocks ; un verrou inconnu ne permet pas l'édition.
- [x] Faire de `npm run dev` l'entrée sans fixtures ; garder les simulations uniquement sous `npm run dev:fixtures`.
- [x] Intégrer le logo PNG fourni dans **Connexion** et l'en-tête partagé, avec proportions conservées et original inchangé.
- [x] Remplacer le bouton texte de visibilité du mot de passe par un bouton œil intégré au champ, accessible au clavier et sans soumission du formulaire.
- [x] Isoler Connexion du shell applicatif : aucune sidebar, barre de navigation basse ni en-tête de compte, sur téléphone et desktop. Contrôle navigateur à 320/390/768/1440px.
- [x] Revoir Connexion : split 55/45 desktop, marque compacte au-dessus du formulaire mobile, logo original non recoloré, formulaire 440px, français/messages et logique inchangés.
- [x] Harmoniser le hover/focus des listes Accueil sans décalage de mise en page, avec réduction du mouvement.
- [ ] Tester la caméra native sur iPhone/Android réels : ouverture, acceptation, annulation et retour/import. La simulation de navigateur téléphone ne valide pas le matériel.
- [ ] Brancher les services API (remplacer mocks) selon `docs/07-contracts.md`.
- [x] Gérer chargement/erreur/nouvelle tentative pour la lecture du jeu de démonstration ; états vides et erreurs locaux des modules livrés.
- [ ] Tester les erreurs réelles HTTP, permissions et conflits lors du raccordement Laravel.
- [ ] Passer `checks/preview-checklist.md` avant validation de chaque écran.

## Bloqué / à valider avant implémentation
- [x] **Avancement B / phases blocs** : direction et liste actuelle confirmées (D16–D18). Les futures modifications seront enregistrées sans traiter cette liste comme immuable.
- [ ] **Validation / réouverture** : D26/D28 confirmés (Admin/SuperAdmin, correction sans limite de date, nouvelle validation avant export). Critères et autorité de validation / visibilité des brouillons restent O04.
- [x] **Effectifs** : équipes, catégories libres et totaux confirmés (D21, O07 résolu).
- [ ] **Engins / Béton** : champs/états et sémantique finale O08/O09 encore ouverts.
- [ ] **Dépenses** : confirmer les champs/règles comptables proposés avant intégration ; la page est construite et indique ce manque.
- [ ] **Laravel / exports** : D25–D32 confirmés, modèles PO intacts, direct/personnalisé, aperçu facultatif, éligibilité/permissions, fichiers temporaires. R+3 définitif pour les blocs (D17), sans retour à R+1 ni omission de phases. Raccordement, compatibilité O10/O18 et mapping Excel restent à faire.
- [ ] **Support SuperAdmin réel** : consentement/notification, durée, réauthentification, cibles protégées et audit à approuver (O17). La simulation locale ne tranche pas ces règles.

## Fait
- [x] Installer les dépendances et générer `app/package-lock.json` ; blocage réseau npm résolu.
- [x] `npm test` : **41 tests passent** (détection téléphone, catégories libres/totaux, ajout matériel, Avancement par type/unité, pages sans données et isolation du build production).
- [x] `npm run test:browser` : **build + parcours Chromium passent**, avec contrôle 320/390/768/1440px, zoom 200%, console, root plein viewport, bouton œil, équipes/catégories libres (7 + 5 = 12), ajouts grues/engins, annulation, brouillons exclus de l'aperçu et verrouillage.
- [x] `python3 qamara-main/checks/check_structure.py` : contrôle de structure validé.
- [x] Captures de contrôle disponibles dans `/tmp/opencode/qamara-frontend-checks/` (hors dépôt).
- [x] Vérifier les parcours Responsable/SuperAdmin à 320/390/768/1440px, les liens directs vers les comptes, le retour de simulation et les imports commencés avant un changement de parcours.
- [x] Vérifier également le serveur Vite : manifeste, HEAD PDF, octets du PDF et refus des méthodes autres que GET/HEAD.
- [x] Premier contrôle navigateur des nouvelles pages : routes production à 320/390/768/1440px, callbacks contrôlés pour conflit/expiration/refus/pending/acquittement, confirmation et mot de passe effacé après succès.
- [x] Ignorer les copies privées des médias/PDF dans `qamara-main/previews/desktop/` et le cache `app/.local/` sans supprimer les fichiers.
- [x] Base frontend confirmée : `qamara-main/app/` (et non l'ancien dossier `qamara/`, absent).
- [x] Première tranche : shell + accueil uniquement, sans règles de validation ou d'Avancement.
- [x] Ajouter des commentaires utiles en français et `app/DEVELOPMENT.md` pour le collègue backend.
- [x] Créer `qamara-main/` comme base de travail dev.
- [x] Copier le preview desktop de référence dans `qamara-main/previews/desktop/`.
- [x] Centraliser tokens/styles (`qamara-main/styles/tokens.css`, `qamara-main/styles/preview-base.css`).
- [x] Copier les docs utiles et les PDFs MCD/MLD/dictionnaire.
- [x] Ajouter checklist et script de vérification (`checks/preview-checklist.md`, `checks/check_structure.py`).
- [x] Créer le plan Dev A (`PLAN_DEV_A_FRONTEND.md`).

## Limite de validation

Audit Markdown Dev A terminé le 16/12/2026 : README d'entrée, guide, index de pages,
plans Dev A, guides de développement/handoff, checklist et références frontend
dans `docs/` / leurs copies ont été rapprochés du code et des 41 tests.
Les sources importées, comptes rendus historiques et prototypes restent des
références préservées ; ils ne définissent pas l'état actuel de l'application.
Les décisions backend encore ouvertes n'ont pas été approuvées par cet audit.

Les cases cochées décrivent les pages construites (avec notices pour les données
manquantes) et les comportements testés sur des fixtures,
pas une livraison production terminée. Les simulations sont réservées au développement.
Authentification, sauvegarde persistante, droits, jobs, vrais
uploads et exports serveur restent au périmètre Dev B / intégration. La checklist
visuelle complète et l'acceptation humaine ne sont pas cochées automatiquement.
