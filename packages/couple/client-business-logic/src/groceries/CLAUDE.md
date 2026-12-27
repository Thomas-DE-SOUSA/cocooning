# Groceries

Les courses du couple depuis la PWA (decisions 0077, 0078) : lire les deux cartes de l'onglet et une liste « Chez moi » (`MINE`) ou « Chez mon ame soeur » (`PARTNER`) par rayon, marquer un produit « il manque » ou « on l'a », creer, modifier, supprimer un produit, creer, renommer, ranger, supprimer un rayon, demander les rayons de depart, et ecouter le signal en direct d'une liste ; presenter la liste, replier les rayons et proposer les produits en tapant, sur le telephone.

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/groceries/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/groceries/rules.md

Architecture :
@../../../../../docs/couple/architecture/groceries/index.md

## Consignes de code

- Quatre ports, chacun pour le partenaire connecte (decision 0036), sans `coupleId` ni `userId` : `GroceryListsGateway` (`summary`, `get(kind)`, `markMissing(kind, productId)`, `unmarkMissing(kind, productId)`), `GroceryProductsGateway` (`create`, `edit`, `delete`), `GroceryAislesGateway` (`createStarter`, `create`, `rename`, `reorder`, `delete`) ; `delete`, `markMissing` et `unmarkMissing` rendent `null` (204). `GroceryLiveGateway` (`watch(kind, onEvent, onReconnect)` -> fonction pour arreter) n'a pas d'adaptateur ici : `EventSource` est une API du navigateur, son adaptateur vit dans le web.
- Erreur des trois ports HTTP : `GroceryRefusal`, un `ApiRefusal` du sous-chemin `shared` (l'`ApiError` avec le `context` du refus, `null` sans contexte). `takenGroceryProductIdOf(refusal)` lit le produit qui porte deja le nom (`GROCERY_PRODUCT_NAME_TAKEN`, R6) pour que l'ecran le propose ; `remainingGroceryProductCountOf(refusal)` lit les produits restant dans un rayon (`GROCERY_AISLE_NOT_EMPTY`, R8). Un `GroceryRefusal` reste un `ApiError` pour le descripteur d'erreurs du web.
- Un use case par action, au nom du use case serveur : `GetGroceryListSummaryUseCase`, `GetGroceryListUseCase(kind)`, `MarkGroceryProductMissingUseCase(kind, productId)`, `UnmarkGroceryProductMissingUseCase(kind, productId)`, `CreateGroceryProductUseCase(form, kind)` (`missingIn` = la liste ouverte si « Il manque » est allume, sinon `null`), `EditGroceryProductUseCase(productId, form)`, `DeleteGroceryProductUseCase`, `CreateStarterGroceryAislesUseCase`, `CreateGroceryAisleUseCase(form)`, `RenameGroceryAisleUseCase(aisleId, form)`, `ReorderGroceryAislesUseCase(aisleIds)` (l'ordre entier), `DeleteGroceryAisleUseCase`, `WatchGroceryListUseCase(kind, onEvent, onReconnect)`.
- Formulaires : `createGroceryProductFormSchema(t)` (nom coupe de 1 a `GROCERY_PRODUCT_NAME_MAX_LENGTH`, `form.productName.errors.{required,tooLong}` ; rayon `form.aisle.errors.required`), `createNewGroceryProductFormSchema(t)` (le meme et `missing`), `createGroceryAisleFormSchema(t)` (`form.aisleName.errors.{required,tooLong}`). `toNewGroceryProductFormInput(text)` ouvre « Nouveau produit » avec le texte tape, sans rayon et « Il manque » allume ; `toGroceryProductFormInput(product, aisleId)` remet un produit dans son formulaire.
- Liste (R3), fonction pure : `presentGroceryList(list, filter, folds)` -> rayons dans l'ordre du couple, produits par nom (`localeCompare` francais sans accents, puis `productId`), `missingCount` recomptes depuis les produits (0 = « tout est la »), `folded` par rayon ; `GroceryListFilterEnum.TO_BUY` (« A acheter ») ne garde que les produits qui manquent et cache les rayons sans rien a acheter.
- Replier (R4) : `GroceryAisleFolds`, un objet `aisleId -> boolean` des seuls rayons touches a la main (`true` replie, `false` deplie), garde par le web sur le telephone, une carte par liste, relu par `GroceryAisleFoldsSchema` ; `NO_GROCERY_AISLE_FOLDS` ; `isGroceryAisleFolded(aisle, folds)` (sans choix : replie si rien ne manque) ; `toggleGroceryAisleFold(folds, aisle)` rend la nouvelle carte.
- Ajouter en tapant (R6) : `normalizeGroceryName` reprend exactement celui du serveur (minuscules, sans accents, espaces coupes et reduits). `suggestGroceryProducts(list, text)` -> `{ suggestions, newProductName }` : les produits dont le nom reduit contient le texte reduit, avec rayon et `missing` (`false` : « Il manque » ; `true` : « Dans la liste ») ; le nom exact d'abord, puis ceux qu'on a, puis ceux qui commencent par le texte, puis par nom, `GROCERY_SUGGESTION_MAX_COUNT` (8) au plus. `newProductName` est le texte tape (espaces reduits) quand aucun produit n'a ce nom reduit, sinon `null` ; un texte vide ne propose rien.
- Direct (R10) : `groceryHighlightOf(event, viewerId)` -> le produit change par l'autre (« Toi, a l'instant »), `null` pour mon geste, un rayon ou une presence ; la duree du surlignage est a l'ecran. `groceryPartnerPresenceOf(event, wasPresent)` suit « Ton ame soeur est la ».
- « Rayons » (R7, R8) : `presentGroceryAisles(list)` -> rayons avec `productCount` et leurs produits (puces) ; une liste porte tous les produits du couple (R5). `moveGroceryAisle(aisleIds, aisleId, toIndex)` rend l'ordre entier a envoyer.

## Tests

- Fakes du sous-chemin `testing` : `FakeGroceryListsGateway`, `FakeGroceryProductsGateway`, `FakeGroceryAislesGateway`, chacun avec son journal `calls` et `givenRefusal(refusal)` ; `FakeGroceryLiveGateway` joue le flux (`emit(kind, event)`, `cut(kind)` pour une reconnexion, `watchedKinds`). Donnees : `groceries-fixtures.ts` (`A_PARTNER_GROCERY_LIST`, `A_GROCERY_LIST_SUMMARY`, `A_FRESH_GROCERY_AISLE`, `A_HYGIENE_GROCERY_AISLE`, `A_GROCERY_AISLE_LIST`, `A_GROCERY_PRODUCT`, `A_GROCERY_PARTNER_ID`, `THE_OTHER_GROCERY_PARTNER_ID`).
