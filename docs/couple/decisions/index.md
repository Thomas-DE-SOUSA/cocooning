# Décisions Couple

Le registre unique des décisions du domaine `couple`, dans l'ordre chronologique. Les fichiers sont rangés par module, avec les mêmes noms que le code.

- Un fichier par décision, nommé `NNNN-slug.md`, créé depuis `docs/templates/decision.md`. Nature (métier, technique, produit) et statut (proposée, acceptée, remplacée, rejetée) : `docs/CLAUDE.md`, section « Décisions ».
- Le numéro est unique pour tout le domaine : on prend le suivant de ce registre, quel que soit le module.
- Rangement : `<contexte>/<sous-module>/` pour un sous-module, `<contexte>/` pour une décision qui en touche plusieurs, la racine pour une décision qui touche plusieurs contextes.
- Une décision acceptée ne se modifie plus : une remise en cause donne une nouvelle décision qui remplace l'ancienne.
- Les décisions 0001 à 0012 sont les décisions fondatrices reprises de Malta ([plateforme 0010](../../platform/decisions/0010-numerotation-adr-fondatrices.md)) : validées par le propriétaire le 2026-11-23, la 0012 comme principes seulement.

| N° | Module | Décision | Nature | Statut | Date | Validé par |
|---|---|---|---|---|---|---|
| 0001 | transverse | [Mocks automatiques interdits](0001-mocks-automatiques-interdits.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0002 | transverse | [Enums en objets `as const`](0002-enums-as-const.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0003 | transverse | [Identifiants tirés par `Uuid.generateValue()`](0003-identifiants-uuid-generate-value.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0004 | transverse | [Nom d'un événement en littéral sur sa classe](0004-noms-evenements-litteral.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0005 | transverse | [Les domain services ne sont pas des providers](0005-domain-services-hors-providers.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0006 | transverse | [Les guard services sont des providers injectables](0006-guard-services-providers.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0007 | transverse | [Une échelle de gravité à trois niveaux pour les reviews](0007-echelle-gravite-review.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0008 | frontend | [Taille d'un composant React jusqu'à 125 lignes](frontend/0008-taille-composant-react.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0009 | frontend | [Traduction autorisée dans les vues](frontend/0009-use-translation-dans-les-vues.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0010 | frontend | [Une seule façon d'afficher une erreur serveur](frontend/0010-affichage-erreur-serveur.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0011 | frontend | [La PWA est rangée par fonctionnalité](frontend/0011-pwa-rangee-par-fonctionnalite.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0012 | frontend | [Principes de l'observabilité frontend](frontend/0012-observabilite-frontend-principes.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0013 | transverse | [Le premier lot : notes, agenda partagé et messages](0013-premier-lot.md) | produit | acceptée | 2026-11-22 | Thomas De Sousa |
| 0014 | transverse | [La photo instantanée, dans la PWA](0014-photo-instantanee.md) | produit | acceptée | 2026-11-22 | Thomas De Sousa |
| 0015 | transverse | [Nos envies d'abord, enrichies ensuite](0015-enrichissement-des-envies.md) | produit | acceptée | 2026-11-22 | Thomas De Sousa |
| 0016 | transverse | [Édition des notes à deux en temps réel](0016-edition-des-notes-en-temps-reel.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0017 | transverse | [Le couple est l'objet pivot, sans contexte composite](0017-couple-objet-pivot.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0018 | transverse | [Portée des données par `coupleId` et `ownerId`, sans multi-tenant](0018-portee-par-couple-et-proprietaire.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0019 | transverse | [Authentification locale, deux comptes](0019-authentification-locale.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0020 | transverse | [Statut HTTP des exceptions par une table dans le filtre](0020-statut-http-des-exceptions.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0021 | transverse | [Outbox PostgreSQL relayée dans le processus de l'API](0021-outbox-postgresql-relais-dans-l-api.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0022 | transverse | [Un compte par personne, mise en couple par code d'invitation](0022-mise-en-couple-par-code-d-invitation.md) | produit | acceptée | 2026-11-22 | Thomas De Sousa |
| 0023 | transverse | [Une seule signature de use case, des réactions aux événements en use cases](0023-forme-des-use-cases-et-des-reactions.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0024 | transverse | [Horloge injectée, identifiants UUID v7 par un générateur configurable](0024-determinisme-horloge-et-identifiants.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0025 | transverse | [Pagination par offset, curseur pour le défilement infini](0025-pagination.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0026 | transverse | [Pas de rôles ni de permissions, une portée par couple et par propriétaire](0026-permissions-par-portee-sans-roles.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0027 | transverse | [Photos stockées sur disque derrière un port `FileStorage`](0027-stockage-des-photos.md) | technique | acceptée | 2026-11-22 | Thomas De Sousa |
| 0028 | pairing | [Règles du code d'invitation et de la mise en couple](pairing/0028-regles-du-code-d-invitation.md) | produit | acceptée | 2026-11-23 | Thomas De Sousa |
| 0029 | pairing | [Le contexte `pairing` travaille avant qu'un couple existe](pairing/0029-pairing-avant-le-couple.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0030 | transverse | [Vérification du JWT de session en phase 2](0030-verification-du-jwt-en-phase-2.md) | technique | remplacée par [0034](0034-session-revocable.md) | 2026-11-23 | Thomas De Sousa |
| 0031 | frontend | [Schémas de formulaire construits avec la traduction](frontend/0031-messages-zod-traduits.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0032 | authentication | [Règles du compte et de la session](authentication/0032-regles-du-compte-et-de-la-session.md) | produit | acceptée | 2026-11-23 | Thomas De Sousa |
| 0033 | authentication | [Le contexte `authentication` travaille hors du couple](authentication/0033-authentication-hors-du-couple.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0034 | transverse | [Session révocable, cookie posé par la PWA](0034-session-revocable.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0035 | frontend | [Formulaires par react-hook-form, server action qui rend un résultat](frontend/0035-formulaires-de-la-pwa.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0036 | frontend | [Les données se lisent dans la page serveur, avec le cookie de session](frontend/0036-lecture-des-donnees-par-la-page-serveur.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0037 | frontend | [Chaque écran traduit les erreurs qu'il peut recevoir](frontend/0037-traductions-des-erreurs-par-ecran.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0038 | pairing | [Annuler un couple en attente](pairing/0038-annuler-un-couple-en-attente.md) | produit | acceptée | 2026-11-23 | Thomas De Sousa |
| 0039 | notes | [Règles des notes](notes/0039-regles-des-notes.md) | produit | acceptée | 2026-11-23 | Thomas De Sousa |
| 0040 | notes | [Édition à deux par Hocuspocus dans l'API](notes/0040-edition-a-deux-par-hocuspocus-dans-l-api.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0041 | transverse | [Le couple de la requête vient de `pairing`](0041-couple-de-la-requete.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0042 | frontend | [Une fabrique reçoit la session dès qu'un de ses use cases agit pour le partenaire connecté](frontend/0042-fournisseur-de-session-des-fabriques.md) | technique | acceptée | 2026-11-23 | Thomas De Sousa |
| 0043 | authentication | [Le tailnet borne les essais de connexion, la PWA ne transmet plus le navigateur](authentication/0043-le-tailnet-borne-les-essais-de-connexion.md) | technique | remplacée | 2026-11-23 | Thomas De Sousa |
| 0044 | frontend | [Navigation par une barre d'onglets en bas](frontend/0044-navigation-par-onglets.md) | produit | acceptée | 2026-11-24 | Thomas De Sousa |
| 0045 | pairing | [Les périodes ensemble du couple, en base](pairing/0045-periodes-ensemble-du-couple.md) | produit | acceptée | 2026-11-24 | Thomas De Sousa |
| 0046 | agenda | [Règles de l'agenda](agenda/0046-regles-de-l-agenda.md) | produit | acceptée | 2026-11-24 | Thomas De Sousa |
| 0047 | agenda | [Les jours et les heures de l'agenda sont ceux de Paris, sans instant](agenda/0047-moments-de-l-agenda-en-heure-de-paris.md) | technique | acceptée | 2026-11-24 | Thomas De Sousa |
| 0048 | frontend | [La grille du mois de l'agenda est le `Calendar` du design system, sur react-day-picker](frontend/0048-calendrier-react-day-picker.md) | technique | remplacée | 2026-11-24 | Thomas De Sousa |
| 0049 | frontend | [Supprimer un événement de l'agenda en le glissant vers la gauche](frontend/0049-suppression-par-glissement.md) | produit | acceptée | 2026-11-24 | Thomas De Sousa |
| 0050 | messaging | [Règles des messages](messaging/0050-regles-des-messages.md) | produit | acceptée | 2026-11-24 | Thomas De Sousa |
| 0051 | messaging | [Le relais des notifications, dans l'API, au moins une fois](messaging/0051-relais-des-notifications.md) | technique | acceptée | 2026-11-24 | Thomas De Sousa |
| 0052 | notes | [Dossiers de notes et dossiers IA](notes/0052-dossiers-et-dossiers-ia.md) | produit | acceptée | 2026-11-25 | Thomas De Sousa |
| 0053 | frontend | [L'écran des espaces et des dossiers de notes](frontend/0053-ecran-des-espaces-et-des-dossiers.md) | produit | acceptée | 2026-11-25 | Thomas De Sousa |
| 0054 | notes | [Les fiches se remplissent par SearXNG sur la VM et Gemini gratuit, en tâche de fond dans l'API](notes/0054-recherche-des-fiches-searxng-et-gemini.md) | technique | acceptée | 2026-11-25 | Thomas De Sousa |
| 0055 | notes | [Les fiches d'un lieu se complètent par OpenStreetMap](notes/0055-fiches-completees-par-openstreetmap.md) | technique | acceptée | 2026-11-25 | Thomas De Sousa |
| 0056 | agenda | [Pour qui est un événement, et des étiquettes de couleur](agenda/0056-pour-qui-et-etiquettes.md) | produit | acceptée | 2026-11-25 | Thomas De Sousa |
| 0057 | frontend | [Couleurs des étiquettes et feuille imbriquée de l'agenda](frontend/0057-ecran-pour-qui-et-etiquettes.md) | technique | acceptée | 2026-11-26 | Thomas De Sousa |
| 0058 | notes | [L'onglet Listes, des notes à cocher](notes/0058-listes-sur-les-notes.md) | produit | acceptée | 2026-11-26 | Thomas De Sousa |
| 0059 | frontend | [L'écran des listes coche les lignes dans le document Yjs de la note](frontend/0059-ecran-des-listes.md) | technique | remplacée | 2026-11-26 | Thomas De Sousa |
| 0060 | wishlist | [Les envies, des fiches que l'autre peut offrir en secret](wishlist/0060-envies-du-couple.md) | produit | acceptée | 2026-12-02 | Thomas De Sousa |
| 0061 | wishlist | [Les envies, un contexte `wishlist` où « Je m'en occupe » est un agrégat à part](wishlist/0061-modele-des-envies.md) | technique | acceptée | 2026-12-02 | Thomas De Sousa |
| 0062 | frontend | [L'écran des envies, un module web `wishlist` monté par la route de l'onglet Listes](frontend/0062-ecran-des-envies.md) | technique | acceptée | 2026-12-02 | Thomas De Sousa |
| 0063 | frontend | [L'onglet Wishlist remplace l'onglet Listes, les listes sont cachées sans être supprimées](frontend/0063-onglet-wishlist.md) | produit | acceptée | 2026-12-03 | Thomas De Sousa |
| 0064 | authentication | [Cinq essais de connexion par adresse en quinze minutes](authentication/0064-cinq-essais-par-adresse.md) | technique | acceptée | 2026-12-04 | Thomas De Sousa |
| 0065 | frontend | [Notes cachées, « Nous » ouvert par un cœur en haut de chaque onglet](frontend/0065-navigation-allegee.md) | produit | acceptée | 2026-12-04 | Thomas De Sousa |
| 0066 | wishlist | [Mes idées de cadeaux pour l'autre, secrètes, à côté des envies](wishlist/0066-idees-de-cadeaux.md) | produit | acceptée | 2026-12-04 | Thomas De Sousa |
| 0067 | wishlist | [Les idées de cadeaux, un agrégat `GiftIdea` du contexte `wishlist`](wishlist/0067-modele-des-idees.md) | technique | acceptée | 2026-12-04 | Thomas De Sousa |
| 0068 | outings | [Les dates, nos idées de sorties à deux](outings/0068-dates-du-couple.md) | produit | acceptée | 2026-12-07 | Thomas De Sousa |
| 0069 | outings | [Les dates, un contexte `outings` et la recherche de lieux par Photon](outings/0069-modele-des-dates.md) | technique | acceptée | 2026-12-07 | Thomas De Sousa |
| 0070 | frontend | [L'écran des dates, un module web `outings` et un quatrième onglet](frontend/0070-ecran-des-dates.md) | technique | acceptée | 2026-12-07 | Thomas De Sousa |
| 0071 | outings | [La carte des dates et « Autour de moi », la position reste sur le téléphone](outings/0071-carte-des-dates.md) | technique | acceptée | 2026-12-07 | Thomas De Sousa |
| 0072 | frontend | [Le thème clair ou sombre se choisit sur chaque téléphone](frontend/0072-theme-choisi-sur-le-telephone.md) | produit | acceptée | 2026-12-08 | Thomas De Sousa |
| 0073 | authentication | [Changer son mot de passe depuis « Nous »](authentication/0073-changer-son-mot-de-passe.md) | produit | acceptée | 2026-12-08 | Thomas De Sousa |
| 0074 | outings | [Un date privé fait reste à moi, sauf si je le partage](outings/0074-souvenir-rien-que-pour-moi.md) | produit | acceptée | 2026-12-08 | Thomas De Sousa |
| 0075 | agenda | [Des tâches qui se répètent tous les N jours dans l'agenda](agenda/0075-taches-qui-se-repetent.md) | produit | acceptée | 2026-12-08 | Thomas De Sousa |
| 0076 | agenda | [Les tâches, un agrégat `CalendarTask` de l'agenda et un rappel planifié dans l'API](agenda/0076-modele-des-taches.md) | technique | acceptée | 2026-12-08 | Thomas De Sousa |
| 0077 | couple | [L'onglet Listes revient, avec des courses rangées par rayon](0077-onglet-listes-courses-par-rayon.md) | produit | acceptée | 2026-12-09 | Thomas De Sousa |
| 0078 | groceries | [Les courses, un contexte `groceries` en tables et un signal en direct par SSE](groceries/0078-modele-des-courses.md) | technique | acceptée | 2026-12-09 | Thomas De Sousa |
| 0079 | frontend | [L'écran des courses, un module web `groceries` et l'onglet Listes à cinq onglets](frontend/0079-ecran-des-courses.md) | technique | acceptée | 2026-12-09 | Thomas De Sousa |
| 0080 | messaging | [Prévenu de tout ce que mon âme sœur fait en commun](messaging/0080-prevenu-de-ce-que-fait-l-autre.md) | produit | acceptée | 2026-12-10 | Thomas De Sousa |
| 0081 | messaging | [Les notifications communes, des événements dans chaque outbox, un relais qui regroupe et des réglages du compte](messaging/0081-modele-des-notifications-communes.md) | technique | acceptée | 2026-12-10 | Thomas De Sousa |
| 0082 | messaging | [Une seule carte « Notifications » et un bouton Urgence qui fait vibrer le téléphone de l'autre](messaging/0082-bouton-urgence.md) | produit | acceptée | 2026-12-10 | Thomas De Sousa |
| 0083 | messaging | [L'urgence, un envoi direct sans outbox, une limite en mémoire et une vibration du service worker](messaging/0083-modele-de-l-urgence.md) | technique | acceptée | 2026-12-10 | Thomas De Sousa |
| 0084 | frontend | [L'agenda montre le mois en plein écran, qu'on change en glissant](frontend/0084-agenda-mois-plein-ecran.md) | technique | acceptée | 2026-12-26 | Thomas De Sousa |
| 0085 | frontend | [Un appui long sur un produit des courses propose de le modifier ou de le supprimer](frontend/0085-appui-long-sur-un-produit.md) | produit | acceptée | 2026-12-27 | Thomas De Sousa |
| 0086 | groceries | [Une liste de courses par maison, que les deux partenaires changent](groceries/0086-une-liste-par-maison.md) | produit | acceptée | 2026-12-27 | Thomas De Sousa |
| 0087 | groceries | [Les deux maisons, des lignes « il manque » rangées par partenaire](groceries/0087-modele-des-deux-maisons.md) | technique | acceptée | 2026-12-27 | Thomas De Sousa |
