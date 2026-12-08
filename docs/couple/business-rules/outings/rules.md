# Règles des dates

Ce que le couple veut que l'onglet Dates impose : la liste commune et les dates privés, la fiche d'un date, ses étiquettes, la recherche, les filtres et les souvenirs. À lire avant de toucher au contexte `outings`. Les lots serveur A et B de la [décision 0068](../../decisions/outings/0068-dates-du-couple.md) construisent R1 à R10 et R12 à R14 côté serveur (le lot B : R6, R9, les photos et la position) ; R11 vient avec le client, qui applique aussi R3 à R6, R8 à R10 et R12, puis l'écran ([décision 0070](../../decisions/frontend/0070-ecran-des-dates.md)). Chaque lot ajoute ses lignes « Dans le code ».

## La liste

### R1. Nos dates sont à nous deux, mes dates à moi seul

Un date « Pour nous deux » est dans « Nos dates » : nous le voyons, le modifions et le supprimons tous les deux. Un date « Rien que pour moi » est dans « Mes dates » : mon âme sœur ne le voit jamais, nulle part.

- Source : décision 0068, [décision 0018](../../decisions/0018-portee-par-couple-et-proprietaire.md). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `Outing.create` (`ownerId` et `coupleId` de l'`ExecutionContext`, visibilité choisie) ; `OutingRepository` filtre chaque lecture et chaque compte par `SHARED` ou l'auteur qui lit (`findVisibleById`, `findVisibleByStatus`, `countVisibleWithLabel`) ; `OutingPreconditionService.loadVisibleOuting` répond `OUTING_NOT_FOUND` (404) au date privé de l'autre comme à un date inconnu, sur chaque route ; modifier et supprimer ne vérifient pas l'auteur. Les routes demandent un couple formé (`OutingsCoupleGuardService`, `OUTING_COUPLE_NOT_PAIRED`). Écran ([décision 0070](../../decisions/frontend/0070-ecran-des-dates.md)) : onglet « Dates », `/dates?view=OURS` (« Nos dates », les dates à faire communes) ou `MINE` (« Mes dates », sous « Rien d'ici n'apparaît chez ton âme sœur. »), module web `outings` (`loadOutings`, `presentOutingsPage`, `OutingsListView`) ; page d'un date `/dates/:outingId` (`loadOuting`, `presentOutingPage`), un date inconnu ou privé de l'autre renvoie vers « Nos dates » ; « Supprimer » demande « Supprimer « … » ? » ; « Pour nous deux / Rien que pour moi » dans la feuille, « Rien que pour moi » par défaut depuis « Mes dates ».

### R2. Seul l'auteur d'un date commun peut le rendre privé

Je peux partager un de mes dates privés. Un date commun ne redevient privé que par celui qui l'a ajouté : personne ne fait disparaître une idée de l'autre.

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `Outing.share` ; `Outing.makePrivate` vérifie l'auteur (`OutingAccessValidator.ensureOwner`, `OUTING_RESERVED_TO_OWNER`, 403). Écran : dans la feuille de modification, « Rien que pour moi » est grisé sur un date commun de l'autre (`canMakePrivate`, `presentOutingEdition`) ; « Enregistrer » envoie les détails puis `share` ou `makePrivate` si « Pour qui » a changé (`useOutingSave`).

### R3. Un date a une étiquette et un nom, le reste est facultatif

L'étiquette et le nom sont obligatoires. L'adresse, la fourchette de prix, le prix fixe, la cuisine, le lien, la note et la photo sont facultatifs.

- Source : décision 0068 ; retour du propriétaire du 2026-12-07 (« label obligatoire »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `createOutingDetails` (`OutingName`, `OutingAddress`, `OutingLink`, `toOptionalOutingText`), bornes de `@cocooning/couple-shared-kernel/limits` (`OUTING_NAME_MAX_LENGTH`, `OUTING_ADDRESS_MAX_LENGTH`, `OUTING_LINK_MAX_LENGTH`, `OUTING_NOTE_MAX_LENGTH`) ; l'étiquette est un UUID obligatoire du contrat (`OutingDetailsSchema`), chargée parmi celles du couple (`OutingLabelPreconditionService.loadOutingLabel`, `OUTING_LABEL_NOT_FOUND`). La photo (`OutingPhoto`, `SetOutingPhotoUseCase`, `RemoveOutingPhotoUseCase`, `GetOutingPhotoFileUseCase`) se change par qui voit le date, aux formats et au poids d'une photo instantanée (`OutingPhotoContent`, `OUTING_PHOTO_INVALID`, `OUTING_PHOTO_TOO_LARGE`) ; la position d'un lieu trouvé (`OutingPosition`, latitude et longitude ensemble, `OUTING_POSITION_INVALID`) suit les détails ([décision 0069](../../decisions/outings/0069-modele-des-dates.md)). Côté PWA, `createOutingFormSchema(t)` exige l'étiquette et le nom et garde le pays et la position d'un lieu trouvé en champs cachés, à la création comme à la modification (`toOutingFormInput`), les deux coordonnées ou aucune ; la photo part en `multipart/form-data` (`SetOutingPhotoUseCase`, `ApiOutingPhotosGateway`), ses octets reviennent refusés hors des formats d'une photo instantanée (`toOutingPhotoFile`). Écran : feuille « Nouveau date » ou « Modifier le date » (`OutingSheetView`, `useOutingSheet`), étiquette obligatoire marquée d'un astérisque, photo choisie sur le téléphone (poids seul vérifié, `presentOutingPhotoRefusalKey`, revérifié par la server action) ; la photo est servie par `/api/outings/:outingId/photo?v=<photoId>` sans cache (`toPhotoFileResponse`, `isCouplePhotoRequest` du service worker).

### R4. Le prix a une fourchette et un prix fixe, ensemble ou séparés

La fourchette (€, €€ ou €€€) dit l'ordre de prix et sert aux filtres. Le prix fixe, en euros par personne, dit le prix d'une entrée ou d'une activité (« 12,50 € »). On peut remplir l'une, l'autre, les deux ou aucun. Le prix fixe ne range pas un date dans une fourchette.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« l'utilisateur peut faire un prix fixe + fourchette »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `priceRange` de `OutingPriceRangeEnum` et `OutingFixedPrice` en centimes d'euro, de 0 (entrée gratuite) à `OUTING_FIXED_PRICE_MAX_CENTS`, indépendants l'un de l'autre. Côté PWA, `createOutingFormSchema(t)` (`packages/couple/client-business-logic/src/outings/`) lit le prix fixe tapé en euros (« 12,50 € ») et l'envoie en centimes ; `formatOutingPrice` écrit « €€ », « 12,50 € » ou « € · 12,50 € » ; `filterOutings` ne garde jamais pour un filtre de fourchette un date qui n'a qu'un prix fixe. Écran : la fourchette en trois boutons à côté du prix fixe, « Fourchette pour les filtres, prix fixe facultatif (par personne) » (`OutingPriceFields`) ; la carte montre `formatOutingPrice`.

### R5. La cuisine appartient aux restaurants

Le champ Cuisine ne s'offre que pour un date de l'étiquette Restaurant. Le filtre Cuisine ne montre que les cuisines déjà écrites sur nos dates.

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `createOutingDetails(input, label.kind)` refuse une cuisine hors d'une étiquette `RESTAURANT` (`OUTING_CUISINE_NOT_ALLOWED`, 422). Côté PWA, `CreateOutingUseCase` et `EditOutingUseCase` reçoivent le type de l'étiquette choisie et n'envoient la cuisine que pour `RESTAURANT` (une cuisine tapée avant de changer d'étiquette part en `null`) ; le filtre Cuisine ne propose que les cuisines écrites sur les dates de la vue, une fois chacune sans casse ni accents (`listOutingCuisines`). Écran : le champ Cuisine n'apparaît que pour une étiquette Restaurant (`useOutingSheet`, `hasCuisine`).

### R6. « Remplir » lit la page du lien

Avec un lien, « Remplir » préremplit le nom, la photo, l'adresse et la fourchette de prix quand la page les donne. Ce qui manque se remplit à la main ; rien n'est écrasé sans que je le voie.

- Source : décision 0068 ; comme la règle R3 des [envies](../wishlist/rules.md). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `PreviewOutingLinkUseCase` (`POST /outing-link-previews`) lit la page par le port `OutingLinkReader` (`preview`) et n'enregistre rien ; `toOutingLinkPreview` ne garde que ce que le formulaire accepte tel quel (nom ramené à une ligne et coupé à `OUTING_NAME_MAX_LENGTH`, adresse d'au plus `OUTING_ADDRESS_MAX_LENGTH`, image `http(s)`, pays ISO à deux lettres). L'adaptateur `FetchOutingLinkReader` lit sans IA le lieu schema.org de la page (`Restaurant`, `FoodEstablishment`, `LocalBusiness`, `TouristAttraction`… : nom, image, `PostalAddress`, `priceRange` écrit `€` à `€€€` ou en `$`, `£`), puis ses balises Open Graph (`og:title`, `og:image`, `business:contact_data:*`), puis son `<title>`, par la lecture gardée commune avec les envies (`apps/couple/api/src/web-reading/`, décision 0069). Quand le partenaire garde l'image trouvée, la PWA enregistre d'abord le date, puis `SetOutingPhotoFromLinkUseCase` (`PUT /outings/:outingId/photo/from-link`) la télécharge et la range comme une photo du téléphone ; un refus (`OUTING_LINK_FORBIDDEN`, `OUTING_LINK_UNREADABLE`, `OUTING_PHOTO_INVALID`, `OUTING_PHOTO_TOO_LARGE`, tous `422`) laisse le date enregistré sans photo. Côté PWA, `PreviewOutingLinkUseCase` (`packages/couple/client-business-logic/src/outings/`) puis `mergeOutingLinkPreview(form, preview)`, qui ne remplit que le nom, l'adresse (avec son pays) et la fourchette laissés vides et ne réécrit jamais un champ déjà tapé ; l'image trouvée attend l'enregistrement du date pour `SetOutingPhotoFromLinkUseCase` ; le lien est vérifié `http(s)` par `OutingWebAddressSchema` du contrat avant tout appel. Écran : « Remplir » (`useOutingLinkFill`) garde l'image sans l'afficher ; `useOutingSave` enregistre le date puis demande `setPhotoFromLink` ; un refus `VALIDATION_ERROR` laisse le date et dit « Date enregistré, photo introuvable ».

## Étiquettes

### R7. Les étiquettes de dates sont communes au couple

Une étiquette a un nom et une couleur parmi les huit de l'agenda. Le couple démarre avec Restaurant, Bar, Expo, Voyage et Balade. Chacun peut en ajouter, en renommer, en recolorer : vingt au plus.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« liste commune modifiable »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `OutingLabel` (`OutingLabelName`, `LabelColorEnum`, `OutingLabelKindEnum`), `OUTING_LABEL_MAX_COUNT` (`OutingLabelPreconditionService.ensureLabelRoomLeft`, `OUTING_LABEL_LIMIT_REACHED`). Les étiquettes de départ (`STARTER_OUTING_LABELS`) sont écrites par la migration `20261207100000_outings_outings` pour les couples déjà formés, et par `CreateStarterOutingLabelsUseCase` (`POST /outing-labels/starter`, idempotent) pour les autres. Écran : la page de l'onglet appelle `CreateStarterOutingLabelsUseCase` quand la liste des étiquettes est vide (`loadOutings`) ; « + Nouvelle » dans la feuille d'un date, « Modifier les étiquettes » dans la feuille Filtres (renommer, recolorer, supprimer, `OutingLabelsDrawerContainer`, décision 0070).

### R8. Une étiquette portée par un date ne se supprime pas

Supprimer une étiquette encore posée sur un date est refusé, et l'app dit combien de dates la portent. L'étiquette Restaurant ne se supprime jamais : elle ouvre la cuisine (R5).

Seuls comptent les dates que voit celui qui supprime : si seuls des dates privés de mon âme sœur portent l'étiquette, elle est supprimée, et ces dates restent sans étiquette jusqu'à leur prochaine modification. Le secret de « Mes dates » passe avant (R1).

- Source : décision 0068 (choix proposé) ; secret d'abord, choix « A » du propriétaire le 2026-12-07 (écart [outings 001](../../gaps/outings.md)). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `OutingLabel.delete` refuse l'étiquette Restaurant (`OUTING_LABEL_UNDELETABLE`, 409) ; `OutingLabelPreconditionService.ensureLabelUnused` refuse une étiquette portée par des dates que voit celui qui supprime (`OUTING_LABEL_IN_USE`, 409, `context.outingCount`) ; les dates privés de l'autre ne sont pas comptés (écart [outings 001](../../gaps/outings.md)). Côté PWA, l'`ApiError` du refus ne porte pas `context.outingCount` : l'écran compte les dates qu'il a lus par `countOutingsByLabel`. Écran : « Supprimer l'étiquette » n'est pas proposé pour Restaurant ; le refus `OUTING_LABEL_IN_USE` dit « Elle est encore sur N dates » avec le nombre compté sur les dates à faire et les souvenirs lus (`labelUseCounts`, `useOutingLabelFeedback`).

## Chercher et filtrer

### R9. Une seule recherche, nos dates d'abord

La recherche cherche d'abord dans les dates que je vois (nom, adresse, cuisine, étiquette), puis propose des lieux trouvés sur OpenStreetMap, puis « Remplir à la main ». Choisir un lieu ouvre « Nouveau date » avec son nom et son adresse.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« chercher aussi et si y'a pas proposer Rien ne correspond »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : les lieux d'OpenStreetMap par `SearchPlacesUseCase` (`GET /outing-places?query=`, texte de `OUTING_PLACE_QUERY_MIN_LENGTH` à `OUTING_PLACE_QUERY_MAX_LENGTH` signes) et le port `PlaceSearch`, dont l'adaptateur `PhotonPlaceSearch` appelle Photon ([décision 0069](../../decisions/outings/0069-modele-des-dates.md)) à l'adresse, au délai, au nombre de lieux et au point de Paris de la configuration (`PLACE_SEARCH_*`) ; un lieu (`PlaceSuggestion`) donne nom, ligne d'adresse, code postal, ville, pays, position et type (`osm_value`), et `toPlaceSuggestions` écarte un lieu sans nom ni position. Photon en panne ou trop lent répond `503` `OUTING_PLACE_SEARCH_UNAVAILABLE` : l'écran propose alors « Remplir à la main ». Côté PWA, `SearchPlacesUseCase` n'appelle l'API qu'à partir de `OUTING_PLACE_QUERY_MIN_LENGTH` signes (`isPlaceSearchQuery`), le refus de Photon garde son code (`UNKNOWN`, `OUTING_PLACE_SEARCH_UNAVAILABLE`, reconnu par `isPlaceSearchUnavailable`), et `toPlaceFormFields` remplit « Nouveau date » du nom, de la ligne d'adresse avec son code postal, du pays et de la position du lieu choisi.
- Dans le code : côté PWA, la recherche dans les dates que je vois se fait sur le téléphone, sans appel au serveur (décision 0069) : `searchOutings(outings, labels, query)` garde les dates dont le nom, l'adresse, la cuisine ou le nom de l'étiquette contient chaque mot tapé, sans casse ni accents (`toOutingSearchText`). Écran : « Chercher ou ajouter un lieu… » (`OutingSearchField`) ; dès la première lettre, « Déjà dans nos dates », puis « Ajouter un nouveau lieu », demandé après 400 ms sans frappe (`usePlaceSearch`, `PLACE_SEARCH_DEBOUNCE_MS`) et caché si Photon est en panne, puis « Rien ne correspond ? Remplir à la main » (`OutingSearchResultsView`).

### R10. Où se déduit de l'adresse

Une adresse à Paris donne son arrondissement (Paris 10e) ; ailleurs en Île-de-France, « Autour de Paris » ; ailleurs en France, « France » ; hors de France, « Monde ». Le filtre Où montre d'abord les arrondissements qui ont le plus de dates, les autres sous « Autres… ». Un date sans adresse n'a pas de zone.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« surtout Paris pour arrondissement sinon autour / France / monde »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `resolveOutingArea` (`OutingArea`, `OutingAreaKindEnum`), appelé par `createOutingDetails` à chaque écriture de l'adresse ; colonnes `area_kind` et `area_district` ; `countryCode` d'un lieu trouvé, autre que `FR`, donne `WORLD`. Côté PWA, `presentOutingAreaOptions` montre les trois arrondissements qui ont le plus de dates de la vue (`OUTING_TOP_DISTRICT_COUNT`), les autres sous « Autres… », puis Autour de Paris, France et Monde ; `presentOutingArea` dit comment écrire la zone (« 1er » à part) ; un date sans zone ne passe jamais un filtre Où (`filterOutings`) ; `toOutingFormInput` garde le pays d'un date modifié. Écran : la carte et la page écrivent la zone « Paris 1er », « Paris 10e », « Autour de Paris », « France » ou « Monde » (`areaWords`) ; la feuille Filtres montre « Autres… » (`presentOutingFilterGroups`).

### R11. Les filtres se cumulent

Dans un même groupe, les choix s'additionnent (Paris 10e ou Paris 11e) ; d'un groupe à l'autre, ils se combinent (Restaurant et €€). Chaque filtre choisi reste en puce sous la recherche, et se retire d'un geste.

- Source : décision 0068, maquette `Dates`. Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : côté PWA, sans appel au serveur (décision 0069) : `filterOutings(outings, filters)` (`OutingFilters`, un groupe vide ne filtre rien), les puces `listOutingFilterChoices` et `removeOutingFilterChoice`, une option de la feuille choisie ou retirée par `toggleOutingFilterChoice`, et le nombre de dates de la vue par étiquette `countOutingsByLabel` (`packages/couple/client-business-logic/src/outings/domain/models/`). Écran : bouton « Filtres » ou « Filtres · N » et une puce retirable par filtre (`OutingFilterBar`), feuille Filtres (`OutingFiltersSheetView`, « Effacer », « Voir N dates ») ; les filtres restent dans le navigateur (`useOutingFilters`, décision 0070).

## Souvenirs

### R12. « On l'a fait » range le date dans les souvenirs

Le date quitte la liste et entre dans « Souvenirs » avec le jour (aujourd'hui par défaut), un mot et une photo facultatifs. « Souvenirs » va du plus récent au plus ancien et compte nos souvenirs, ceux rien qu'à moi à part (R13).

- Source : décision 0068 ; propriétaire, 2026-12-07 (« de fou bonne idée l'historique »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `Outing.markDone` ajoute un `OutingMemory` (`createOutingMemoryInput` : jour de Paris par défaut, `OUTING_MEMORY_DAY_INVALID`, mot d'au plus `OUTING_MEMORY_NOTE_MAX_LENGTH`) et passe le date à `DONE` ; `ListOutingMemoriesUseCase` (`GET /outing-memories`) range les dates faits par souvenir le plus récent (`byLatestMemory`) ; `EditOutingMemoryUseCase` corrige le jour et le mot d'un souvenir. La photo d'un souvenir se change par qui voit le date (`SetOutingMemoryPhotoUseCase`, `RemoveOutingMemoryPhotoUseCase`, `GetOutingMemoryPhotoFileUseCase`) et suit sa visibilité. Côté PWA, `SetOutingMemoryPhotoUseCase`, `RemoveOutingMemoryPhotoUseCase` et `GetOutingMemoryPhotoFileUseCase` (`ApiOutingMemoryPhotosGateway`) ; `createMarkOutingDoneFormSchema(t, dateTimeProvider)` donne aujourd'hui à Paris à un jour laissé vide (`toParisDay`), `createOutingMemoryFormSchema(t)` corrige un souvenir, et `presentOutingMemories` range « Souvenirs » par souvenir le plus récent et compte chaque souvenir (un date fait deux fois en compte deux), ceux des dates restés privés à part (`sharedMemoryCount`, `privateMemoryCount`). Écran : « On l'a fait » sur la page d'un date ouvre une feuille, jour d'aujourd'hui à Paris, un mot et une photo (`MarkDoneSheetView`, `useMarkDoneSheet`) ; vue « Souvenirs » `/dates?view=MEMORIES` (« N souvenirs ensemble », « 3 souvenirs ensemble · 1 rien qu'à moi » dès qu'un souvenir est privé, `OutingMemoriesHeader`, `OutingMemoriesView`) ; les souvenirs d'un date sur sa page ; leur photo par `/api/outings/:outingId/memories/:outingMemoryId/photo`. Corriger un souvenir n'a pas encore d'écran.

### R13. Un date privé fait reste à moi, sauf si je le partage

« On l'a fait » sur un de mes dates me laisse choisir : « Rien que pour moi » (par défaut), il entre dans mes « Souvenirs » sans que mon âme sœur le voie ; « Pour nous deux », il devient commun. Un date commun fait reste commun.

- Source : [décision 0074](../../decisions/outings/0074-souvenir-rien-que-pour-moi.md), qui remplace le choix de la décision 0068 (un date privé fait devenait toujours commun) ; propriétaire, 2026-12-08 (« C'est cool si j'ai le choix », maquette `Dates-fait-prive`). Validée par : Thomas De Sousa, 2026-12-08 (« go ça me va »).
- Dans le code : `POST /outings/:outingId/done` reçoit `visibility` (`MarkOutingDoneRequestSchema`, obligatoire) ; `Outing.markDone(userId, memory, visibility, now)` prend la visibilité que rend `doneOutingVisibility(actuelle, demandée)` : un date privé reste privé (`PRIVATE`) ou devient commun (`SHARED`), un date commun reste commun et `PRIVATE` y est refusé (`OUTING_DONE_PRIVATE_NOT_ALLOWED`, 422). Un date privé fait reste filtré pour l'autre par `OutingRepository` comme tout date privé (R1). `Outing.makePrivate` refuse un date fait (`OUTING_STATUS_INVALID`). Côté PWA, `MarkOutingDoneUseCase(outingId, form, visibility)` envoie la visibilité choisie. Écran : sur un de mes dates, la feuille « On l'a fait » demande « Ce souvenir est » « Rien que pour moi » (par défaut, à chaque ouverture) ou « Pour nous deux », avec la phrase qui dit ce que voit l'autre (`MemoryVisibilityField`, `useMemoryVisibility`) ; sur un date commun, elle ne demande rien et envoie `SHARED` ; un refus `OUTING_DONE_PRIVATE_NOT_ALLOWED` s'affiche en toast. Dans « Souvenirs », un souvenir resté à moi porte le badge « Rien qu'à moi » (`PrivateMemoryBadge`). Une fois fait, il revient sur sa page dans « Souvenirs », et « Rien que pour moi » est grisé dans sa feuille.

### R14. « On y retourne » remet un date dans la liste

Depuis sa page, un date fait revient dans sa liste : « Nos dates » s'il est commun, « Mes dates » s'il est resté à moi (R13) ; ses souvenirs restent, et un nouveau « On l'a fait » en ajoute un.

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).
- Dans le code : `Outing.revisit` (date fait seul, `OUTING_STATUS_INVALID` sinon) repasse à `PLANNED`, garde la visibilité et les souvenirs ; un nouveau `markDone` en ajoute un. Écran : « On y retourne » remplace « On l'a fait » sur la page d'un date fait (`OutingActions`, `useOutingCommands`).

## Carte et autour de moi

### R15. Nos dates se voient aussi sur une carte

Chaque vue de la liste se montre aussi en carte, avec les mêmes filtres : un point par date qui a une position, de la couleur de son étiquette. « Souvenirs » aussi : un point à cœur par date fait, pour voir où on est déjà allés. Un date tapé à la main reçoit sa position depuis son adresse quand l'app la trouve.

- Source : [décision 0071](../../decisions/outings/0071-carte-des-dates.md) ; propriétaire, 2026-12-07 (« J'adore », maquette `Dates-carte`) ; carte des souvenirs demandée le 2026-12-08 (maquette `Dates-souvenirs`, « Oui ça me va »). Validée par : Thomas De Sousa, 2026-12-07 et 2026-12-08.
- Dans le code : à la création et à la modification, `OutingPositionLookupService.locate` demande à Photon la position d'un date qui a une adresse sans position (`PlaceSearch.locate`, premier résultat, nommé ou non), avant l'enregistrement et hors de toute transaction ; `Outing.locate` garde la position et, si le date n'a pas de pays, celui trouvé (zone recalculée, R10). Photon en panne, trop lent ou sans résultat n'empêche jamais l'enregistrement : le date reste sans position, l'échec est journalisé par l'identifiant du date seul. À la modification, `keptOutingPlace` garde la position d'une adresse inchangée et retire la position (et le pays) renvoyés avec une nouvelle adresse, pour la redemander ; une position choisie avec la nouvelle adresse est gardée. Les dates d'avant sont cherchés une fois par la commande d'exploitation `locate-outings` (`LocateOutingsUseCase`, `UnlocatedOutingRepository`, un date à la fois avec une pause, `PlaceSearchPacer`) : [runbook](../../infrastructure/runbooks/outings/outing-positions.md).
- Côté PWA : `toMapPoints(outings)` fait un point (`OutingMapPoint` : identifiant, nom, étiquette, latitude, longitude) de chaque date de la vue, déjà cherchée et filtrée (`searchOutings`, `filterOutings`), qui a ses deux coordonnées (`outingPositionOf`) ; `mapBounds(points)` donne le cadre qui les montre tous, aucun sans point, un petit cadre autour d'un lieu seul (`OUTING_MAP_SINGLE_POINT_PADDING_DEGREES`) ; `OutingListModeEnum` (`LIST`, `MAP`) dit si la vue se montre en liste ou en carte (`packages/couple/client-business-logic/src/outings/domain/models/`).
- Écran : dans « Nos dates » et « Mes dates », un bouton à deux icônes à côté de la recherche montre la liste ou la carte (`OutingListModeSwitch`, `useOutingListMode`), gardée dans l'adresse (`/dates?view=OURS&mode=MAP`, `presentOutingListMode`, `outingListModeHref`). La carte MapLibre GL JS (`OutingsMapContainer`, `LazyOutingsMap` chargée par `next/dynamic` à son ouverture seulement, `useOutingsMap`) prend le style clair ou sombre d'OpenFreeMap selon le thème du téléphone (`OUTINGS_MAP_STYLE_LIGHT_URL`, `OUTINGS_MAP_STYLE_DARK_URL`), garde l'attribution OpenStreetMap visible, se cadre sur `mapBounds` (Paris sans point) et pose un point de 44 px de la couleur de l'étiquette par date de `presentOutingsMap(cards, kind)` ; toucher un point ouvre en bas sa fiche (étiquette, zone, prix, distance si ma position est connue, « Y aller » vers la page du date, `OutingMapCardView`). « Souvenirs » a le même bouton à côté du nombre de souvenirs (`OutingMemoriesHeader`, `/dates?view=MEMORIES&mode=MAP`, aucun bouton avant le premier souvenir) : `OutingMemoriesMapContainer` pose un point à cœur (`OutingMapPinKindEnum.MEMORY`, `pinMark`) par souvenir qui a une position, sans filtres, avec « Autour de moi » pour me situer ; sa fiche dit l'étiquette, la zone et « Fait le » jour du souvenir le plus récent, avec sa photo, et « Revoir » ouvre la page du date (`OutingMemoryMapCardView`).

### R16. Autour de moi trie du plus proche au plus loin

Avec ma position, la liste se trie par distance à vol d'oiseau, affichée sur chaque date ; les dates sans position viennent à la fin.

- Source : décision 0071. Validée par : Thomas De Sousa, 2026-12-07.
- Côté PWA : `sortOutingsAroundMe(outings, position)` rend les dates qui ont une position, du plus proche au plus loin, chacune avec sa distance (`distanceInMeters`, formule de haversine sur une Terre de rayon `EARTH_RADIUS_METERS`), puis à part les dates sans position dans l'ordre de la liste, pour « Sans adresse précise » ; à distance égale, l'ordre de la liste est gardé. `formatDistance(meters)` rend une unité et un nombre, que le web écrit dans sa langue : mètres arrondis à 50 sous un kilomètre (« à 450 m »), kilomètres à une décimale (« à 1,2 km »), kilomètres entiers à partir de 10.
- Écran : une fois ma position donnée, la puce « Autour de moi ✕ » de la barre des filtres trie la liste (`presentOutingsAroundMe`, `OutingNearbyList`) : « Du plus proche au plus loin de toi », chaque date avec sa distance (`DistanceBadge`, le plus proche en accent, écrite par `presentOutingDistance` en français), puis « Sans adresse précise » ; la carte montre ma position (un point et son halo) et la distance dans la fiche d'un point ; retirer la puce rend l'ordre habituel et oublie la position.

### R17. Ma position reste sur mon téléphone

L'app explique pourquoi avant de demander ma position. Elle ne l'envoie jamais, ne la garde pas et ne la montre pas à mon âme sœur.

- Source : décision 0071. Validée par : Thomas De Sousa, 2026-12-07.
- Côté PWA : le web lit la position par le navigateur et la donne à `toAroundMeState(latitude, longitude)`, qui ne la garde que si ses deux nombres sont finis et dans les bornes `OUTING_LATITUDE_MAX_DEGREES` et `OUTING_LONGITUDE_MAX_DEGREES` (`toGeoPoint`), sinon « position illisible » ; la demande se suit par `AroundMeState` (`AroundMeStatusEnum` : `NOT_ASKED`, `ASKING`, `GRANTED` avec la position, `REFUSED`, `UNAVAILABLE`), et `aroundMePositionOf` ne rend une position qu'une fois donnée. `client-business-logic` n'appelle aucune API du navigateur, et aucun port, use case ni mapper n'y met la position dans une requête.
- Écran : le bouton « Autour de moi » de la carte (`LocateButton`, `useAroundMe`) ouvre la première fois la feuille « Les dates autour de toi » (`AroundMeExplanationSheetView`, « Continuer » ou « Pas maintenant ») avant que le téléphone ne demande la position ; seul le fait que l'explication a été lue est gardé (`localStorage`, `BrowserAroundMeExplanationGateway`). La position est lue par `navigator.geolocation.getCurrentPosition` (`BrowserPhonePositionGateway`) et ne vit que dans l'état de l'écran : aucune server action, aucune adresse, aucun journal, aucun stockage ne la reçoit. Un refus dit comment l'autoriser dans les réglages du téléphone, une position introuvable le dit aussi (`AroundMeNotice`) ; la liste et la carte restent utilisables.

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| Date sans étiquette ou sans nom | Refusé, `422` (`OUTING_NAME_INVALID`) ; étiquette d'un autre couple `404` `OUTING_LABEL_NOT_FOUND` (R3) |
| Mon âme sœur ouvre un de mes dates privés | Introuvable, `404` `OUTING_NOT_FOUND`, comme s'il n'existait pas, sur chaque route (R1) |
| L'autre rend privé un date commun que j'ai ajouté | Refusé, `403` `OUTING_RESERVED_TO_OWNER` (R2) |
| Rendre privé un date fait | Refusé, `409` `OUTING_STATUS_INVALID` (R13) |
| « On l'a fait » « Rien que pour moi » sur un date commun | Refusé, `422` `OUTING_DONE_PRIVATE_NOT_ALLOWED` (R13) |
| Une cuisine sur un date qui n'est pas un restaurant | Refusée, `422` `OUTING_CUISINE_NOT_ALLOWED` (R5) |
| « On l'a fait » sur un date fait, « On y retourne » sur un date à faire | Refusé, `409` `OUTING_STATUS_INVALID` (R12, R14) |
| 21e étiquette | Refusée, `409` `OUTING_LABEL_LIMIT_REACHED` (R7) |
| Supprimer une étiquette portée, ou Restaurant | Refusé, `409` `OUTING_LABEL_IN_USE` avec le nombre de dates que je vois qui la portent, ou `OUTING_LABEL_UNDELETABLE` (R8) |
| Adresse sans code postal | Pas de zone, hors du filtre Où (R10) |
| Mon âme sœur lit, change ou retire la photo d'un de mes dates privés ou de ses souvenirs | Introuvable, `404` `OUTING_NOT_FOUND` (R1) |
| Une photo qui n'en est pas une, ou plus lourde qu'une photo instantanée | Refusée, `422` `OUTING_PHOTO_INVALID` ou `OUTING_PHOTO_TOO_LARGE` |
| Lire ou retirer la photo d'un date ou d'un souvenir qui n'en a pas | `404` `OUTING_PHOTO_NOT_FOUND` |
| « Remplir » sur une adresse locale, ou une page illisible | Refusé, `422` `OUTING_LINK_FORBIDDEN` ou `OUTING_LINK_UNREADABLE` (R6) |
| Une latitude sans longitude, ou hors des bornes | Refusée, `422` `OUTING_POSITION_INVALID` |
| Photon en panne ou trop lent | `503` `OUTING_PLACE_SEARCH_UNAVAILABLE`, « Remplir à la main » (R9) |
| Photon en panne, trop lent ou sans résultat à l'enregistrement d'un date tapé à la main | Enregistré sans position, `201` ou `200` ; `locate-outings` le cherche plus tard (R15) |

## Voir aussi

- [Glossaire des dates](glossary.md)
- [Décision 0068](../../decisions/outings/0068-dates-du-couple.md)
- [Décision 0071](../../decisions/outings/0071-carte-des-dates.md)
