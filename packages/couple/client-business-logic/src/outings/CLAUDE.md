# Outings

Les dates du couple depuis la PWA (decisions 0068, 0069), lot A : lire « Nos dates » et « Mes dates » (une seule liste a faire), « Souvenirs », ouvrir, creer, modifier, supprimer, partager, rendre prive un date ; « On l'a fait », « On y retourne », corriger un souvenir ; lister, creer, modifier, supprimer les etiquettes, et demander les etiquettes de depart ; chercher, filtrer et presenter la liste sans appel au serveur (R9, R11). La recherche de lieux (Photon), « Remplir » et les photos viennent avec le lot serveur B.

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/outings/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/outings/rules.md

Architecture front :
@../../../../../docs/couple/architecture/frontend/index.md

## Consignes de code

- Deux ports, chacun pour le partenaire connecte (decision 0036), sans `coupleId` ni `userId` : `OutingsGateway` (`listPlanned`, `listMemories`, `get`, `create`, `edit`, `delete`, `share`, `makePrivate`, `markDone`, `revisit`, `editMemory` ; `delete` rend `null`, l'API repond 204) et `OutingLabelsGateway` (`list`, `createStarter`, `create`, `edit`, `delete`).
- Un use case par action, au nom du use case serveur : `ListPlannedOutingsUseCase`, `ListOutingMemoriesUseCase`, `GetOutingUseCase`, `CreateOutingUseCase(form, labelKind)`, `EditOutingUseCase(outingId, form, labelKind)`, `DeleteOutingUseCase`, `ShareOutingUseCase`, `MakeOutingPrivateUseCase`, `MarkOutingDoneUseCase(outingId, form)`, `RevisitOutingUseCase`, `EditOutingMemoryUseCase(outingId, outingMemoryId, form)` ; `ListOutingLabelsUseCase`, `CreateStarterOutingLabelsUseCase` (l'ecran l'appelle quand la liste des etiquettes est vide ; l'API rend les etiquettes du couple dans tous les cas), `CreateOutingLabelUseCase`, `EditOutingLabelUseCase`, `DeleteOutingLabelUseCase`.
- `createOutingFormSchema(t)` (R1, R3 a R5) : etiquette obligatoire (`form.label.errors.required`), nom coupe de 1 a `OUTING_NAME_MAX_LENGTH` (`form.name.errors.{required,tooLong}`), adresse, cuisine, note coupees et bornees (`form.{address,cuisine,note}.errors.tooLong`), lien `http(s)` (`form.link.errors.{invalid,tooLong}`), fourchette `OutingPriceRangeEnum` ou `null`, prix fixe tape en euros rendu en centimes (`form.fixedPrice.errors.{invalid,tooHigh}`), `visibility` « Pour nous deux » (`SHARED`) par defaut ; `countryCode`, `latitude` et `longitude` ne sont pas tapes, ils viennent d'un lieu trouve et restent a la modification ; une position a ses deux coordonnees ou aucune (`hasBothCoordinatesOrNeither` du contrat, `form.position.errors.invalid`). Les champs `optionalText`, `euroPriceText` (borne `OUTING_FIXED_PRICE_MAX_CENTS`), `linkText` et les montants `toEuroText`, `formatEuroCents` viennent du sous-chemin `shared` ; jamais d'import de `wishlist` ni d'un autre contexte.
- R5 : le formulaire ne connait pas le type de l'etiquette ; `toOutingDetailsRequest` (interne) n'envoie la cuisine que pour une etiquette `RESTAURANT`, sinon `null`. La modification n'envoie pas la visibilite (R2 : `share`, `makePrivate`). `toOutingFormInput(outing)` et `toOutingMemoryFormInput(memory)` remettent un date ou un souvenir dans leur formulaire.
- `createMarkOutingDoneFormSchema(t, dateTimeProvider)` (R12) : un jour vide devient aujourd'hui a Paris (`toParisDay(dateTimeProvider.now())`), sinon un jour du calendrier (`form.day.errors.invalid`) ; mot d'au plus `OUTING_MEMORY_NOTE_MAX_LENGTH` (`form.note.errors.tooLong`). `createOutingMemoryFormSchema(t)` exige le jour (`form.day.errors.{required,invalid}`). `createOutingLabelFormSchema(t)` (R7) : comme l'etiquette d'une envie, `form.labelName.errors.{required,tooLong}`, `form.labelColor.errors.required`.
- Liste, fonctions pures sur les dates de la vue montree : `searchOutings(outings, labels, query)` (R9 : chaque mot tape dans le nom, l'adresse, la cuisine ou le nom de l'etiquette, sans casse ni accents, `toOutingSearchText`) ; `filterOutings(outings, filters)` avec `OutingFilters` et `NO_OUTING_FILTERS` (R11 : OU dans un groupe, ET entre groupes ; R4 et R10 : un date sans fourchette ou sans zone ne passe jamais un filtre de prix ou de zone, quel que soit son prix fixe) ; puces : `OutingFilterChoice` (`OutingFilterGroupEnum`), `listOutingFilterChoices`, `isOutingFilterChosen`, `toggleOutingFilterChoice`, `removeOutingFilterChoice` ; feuille Filtres : `countOutingsByLabel` (toutes les etiquettes, 0 compris), `presentOutingAreaOptions` (les `OUTING_TOP_DISTRICT_COUNT` = 3 arrondissements les plus presents, puis « Autres… » dans l'ordre des numeros, puis Autour de Paris, France, Monde), `listOutingCuisines` (R5, une fois chacune, ordre alphabetique).
- Presentation, sans texte francais : `formatOutingPrice(outing, locale)` (« €€ », « 12,50 € », « € · 12,50 € », `null` sans prix ; `OUTING_PRICE_RANGE_SIGNS`), `presentOutingArea(area)` -> `{ display: OutingAreaDisplayEnum, district }` (« 1er » a part), `presentOutingMemories(outings)` -> `{ memoryCount, outings }` (R12 : le souvenir le plus recent d'abord, un date fait deux fois compte deux souvenirs).
- Le refus `OUTING_LABEL_IN_USE` n'arrive pas avec son nombre de dates (`ApiError` n'a pas de contexte) : l'ecran le compte par `countOutingsByLabel`.

## Tests

- Fakes du sous-chemin `testing` : `FakeOutingsGateway`, `FakeOutingLabelsGateway`, chacun avec son journal `calls` et `givenRefusal(error)`. Donnees : `outings-fixtures.ts` (`AN_OUTING`, `A_PRIVATE_OUTING`, `A_DONE_OUTING`, `A_PLANNED_OUTING_LIST`, `AN_OUTING_MEMORY_LIST`, `A_RESTAURANT_OUTING_LABEL`, `AN_EXPO_OUTING_LABEL`, `AN_OUTING_LABEL_LIST`).
- Aujourd'hui a Paris se teste avec `DeterministicDateTimeProvider` (`@cocooning/shared-kernel/testing`), autour de minuit UTC.
