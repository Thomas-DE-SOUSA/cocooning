# Règles des courses

Ce que le couple veut que les courses de l'onglet Listes imposent : les listes « Chez moi » et « Chez mon âme sœur », les rayons, les produits, « il manque » et « on l'a ». À lire avant de toucher au contexte `groceries`. Les listes comme « Noël » sont des notes : [règles des listes](../notes/rules/lists.md). Le lot serveur de la [décision 0078](../../decisions/groceries/0078-modele-des-courses.md) construit R1 à R3 et R5 à R10 côté serveur ; le lot client ajoute R3, R4, R6 et R10 sur le téléphone ; l'écran les montre ([décision 0079](../../decisions/frontend/0079-ecran-des-courses.md)). Chaque lot ajoute ses lignes « Dans le code ».

## Les listes

### R1. Une liste par maison, que nous changeons tous les deux

Chaque partenaire a la liste de chez lui. Sur mon téléphone, la mienne s'appelle « Chez moi » et celle de l'autre « Chez mon âme sœur ». Nous voyons et changeons tous les deux les deux listes ; aucune n'est secrète. Ces deux listes existent dès que le couple est formé ; on ne les crée ni ne les supprime.

- Source : [décision 0077](../../decisions/0077-onglet-listes-courses-par-rayon.md), remplacée pour les listes par la [décision 0086](../../decisions/groceries/0086-une-liste-par-maison.md). Validée par : Thomas De Sousa, 2026-12-09 (« go ») et 2026-12-27.
- Dans le code ([décision 0087](../../decisions/groceries/0087-modele-des-deux-maisons.md)) : une liste est la maison d'un partenaire, `GroceryList.homeOf(partnerId)` ; `GroceryList.of(kind, context)` fait de `MINE` la maison de qui appelle et de `PARTNER` celle de l'autre, que `GroceriesCoupleGuardService` lit avec le couple (`PairedCoupleProvider.findPairedCoupleOf`, `GroceriesExecutionContext`) ; aucune route ne nomme un partenaire. `GroceryMissingProductRepository` filtre chaque lecture, écriture et compte sur la maison (`partner_id`, `findByList`, `mark`, `unmark`, `countMissing`). Les deux listes ne sont pas stockées. Les routes demandent un couple formé (`GROCERY_COUPLE_NOT_PAIRED`, 404). Écran : le serveur est fait, l'écran suit encore la [décision 0079](../../decisions/frontend/0079-ecran-des-courses.md) ([écart groceries 002](../../gaps/groceries.md)) : deux cartes en haut de l'onglet Listes, « Chez moi » « Ma maison » puis « Chez mon âme sœur » « Sa maison » (`GroceryListsCardsView`), chacune vers sa page `/lists/groceries/MINE` ou `/lists/groceries/PARTNER` ; la présence de l'autre se montre sur les deux.

### R2. Un produit est « il manque » ou « on l'a »

Dans une liste, chaque produit du couple est soit barré (on l'a), soit décoché (il manque). Je coche un produit, il se barre ; je le décoche, il manque. Il ne quitte jamais la liste. Un produit qui manque chez moi ne dit rien de chez mon âme sœur, et l'inverse.

- Source : décision 0077 (« on barre tout, ça veut dire qu'on a tout »). Validée par : Thomas De Sousa, 2026-12-09 (« go »).
- Dans le code : « il manque » est une ligne de `grocery_missing_product`, « on l'a » son absence ; `MarkGroceryProductMissingUseCase` (`PUT /grocery-lists/:kind/missing/:productId`) et `UnmarkGroceryProductMissingUseCase` (`DELETE`) sont idempotents (clé `grocery_missing_product_key` sur `couple_id`, `partner_id`, `product_id`, `createMany` avec `skipDuplicates`) ; le premier qui marque est gardé. Les deux partenaires marquent les deux maisons : marquer « Chez mon âme sœur » écrit dans la maison de l'autre, qu'il voit dans son « Chez moi ». Écran : un toucher sur une ligne la barre ou la décoche tout de suite (optimiste, `useGroceryList`), puis `PUT` ou `DELETE` ; un refus la remet et le dit en toast. Un produit qui manque a un rond à l'accent et un nom en gras, un produit qu'on a un rond plein et un nom barré (`GroceryProductRow`).

### R3. La liste est rangée par rayon

La liste montre les rayons dans l'ordre du couple, puis leurs produits par ordre alphabétique. Elle dit combien de produits sont à acheter, en tout et par rayon ; un rayon où rien ne manque dit « tout est là ». « À acheter » ne garde que les produits qui manquent.

- Source : décision 0077. Validée par : Thomas De Sousa, 2026-12-09 (« go »).
- Dans le code : `GetGroceryListUseCase` et `toGroceryListView` : rayons par `position` puis création, produits par nom (`localeCompare` français, accents ignorés), `missingCount` par rayon et en tout ; `GetGroceryListSummaryUseCase` donne les deux nombres de l'onglet. Sur le téléphone, `presentGroceryList(list, filter, folds)` garde cet ordre, recompte les nombres depuis les produits (0 est « tout est là ») et, sous `GroceryListFilterEnum.TO_BUY` (« À acheter »), ne garde que les produits qui manquent et cache les rayons où rien ne manque. Les mots sont à l'écran. Écran : « N à acheter » à l'accent ou « tout est là » sur chaque rayon et en tête de la liste, segment « Tout / À acheter » (`GroceryListView`, `GroceryFilterSegment`).

### R4. Un rayon se replie en touchant son titre

Je touche le titre d'un rayon : il se replie en une ligne qui dit combien il y a à acheter ou « tout est là » ; je le touche encore, il se déplie. Un rayon où tout est là est replié à l'ouverture. Ce que je replie reste replié sur ce téléphone, sans rien changer chez l'autre.

- Source : décision 0077 (retour du propriétaire sur la maquette). Validée par : Thomas De Sousa, 2026-12-09 (« go »).
- Dans le code : sur le téléphone seulement, rien au serveur. `GroceryAisleFolds` garde les seuls rayons repliés (`true`) ou dépliés (`false`) à la main, relue par `GroceryAisleFoldsSchema` ; `isGroceryAisleFolded` replie sans choix un rayon où rien ne manque ; `toggleGroceryAisleFold` rend la nouvelle carte. Le web la garde sur le téléphone, une par liste. Écran : le titre d'un rayon est un bouton `aria-expanded` ; la carte est gardée dans `localStorage`, une par liste, chaque accès dans un `try/catch`, et en mémoire si le stockage refuse (`LocalStorageGroceryAisleFoldsStore`, `useGroceryAisleFolds`).

## Les produits et les rayons

### R5. Rayons et produits sont communs au couple

Les rayons et leurs produits sont les mêmes pour nos deux listes. Un produit appartient à un seul rayon. Un produit que j'ajoute depuis une liste est proposé aussi dans l'autre.

- Source : décision 0077. Validée par : Thomas De Sousa, 2026-12-09 (« go »).
- Dans le code : `GroceryAisle` et `GroceryProduct` n'ont qu'un `coupleId`, sans liste ; un produit a un seul `aisleId` (clé étrangère `RESTRICT`). `GetGroceryListUseCase` rend tous les produits du couple dans chaque liste ; un produit créé « Il manque » ne manque que dans la maison où il a été tapé (`GroceryList.listedIn`). Écran : « Rayons » lit une liste, qui porte tous les rayons et produits du couple (`presentGroceryAisles`).

### R6. Ajouter un produit le fait manquer

Je tape un nom : l'app propose les produits du couple qui le contiennent, sans compter majuscules et accents. Un produit qu'on a passe en « Il manque » ; un produit qui manque déjà le dit. Si aucun ne correspond, je crée un nouveau produit : son nom, son rayon (obligatoire) et « Il manque » allumé par défaut. Deux produits du couple ne portent pas le même nom, sans compter majuscules et accents.

- Source : décision 0077. Validée par : Thomas De Sousa, 2026-12-09 (« go »).
- Dans le code : `CreateGroceryProductUseCase` (`POST /grocery-products`) : nom `GroceryProductName` (1 à 40 signes, `GROCERY_PRODUCT_NAME_INVALID`), rayon du couple obligatoire (`loadAisle`, `GROCERY_AISLE_NOT_FOUND`), nom réduit libre (`normalizeGroceryName`, `ensureNameFree`, `GROCERY_PRODUCT_NAME_TAKEN` avec le `productId` du produit existant, index unique `grocery_product_couple_id_normalized_name_key`), ligne « il manque » dans `missingIn` dans la même transaction. Sur le téléphone, `suggestGroceryProducts(list, text)` propose les produits dont le nom réduit (`normalizeGroceryName`, le même que le serveur) contient le texte, avec leur rayon et leur état (le nom exact d'abord, puis ceux qu'on a, puis ceux qui commencent par le texte, 8 au plus), et `newProductName` quand aucun ne porte ce nom ; `CreateGroceryProductUseCase(form, kind)` envoie `missingIn` = la liste ouverte si « Il manque » est allumé ; `takenGroceryProductIdOf` lit le produit d'un nom pris pour que l'écran le propose. Écran : « ＋ Ajouter un produit » ouvre une feuille ; « Il manque » sur une proposition la marque et laisse la feuille ouverte, champ vidé, pour enchaîner ; « Nouveau produit « X » » demande son nom, son rayon (puces et « ＋ Nouveau rayon » sur place) et « Il manque chez moi / chez mon âme sœur », allumé ; un nom pris propose le produit existant (`TakenProductNotice`).

### R7. Un produit se renomme, change de rayon et se supprime

Les deux partenaires renomment un produit ou le changent de rayon. Supprimer un produit le retire des deux listes, après une confirmation.

- Source : décision 0077, écran de la liste : décision 0085, deux listes : décision 0086. Validée par : Thomas De Sousa, 2026-12-09 (« go ») et 2026-12-27.
- Dans le code : `EditGroceryProductUseCase` (`PUT /grocery-products/:productId`, `GroceryProduct.edit`) ; `DeleteGroceryProductUseCase` (`DELETE`) retire les lignes des deux maisons puis le produit dans une transaction. La confirmation est à l'écran. Écran : dans « Rayons », un produit s'ouvre dans une feuille (nom, rayon, « Supprimer des deux listes » après confirmation, `GroceryProductSheetContainer`) ; « ＋ Produit » en crée un, « on l'a » partout. Dans la liste, un appui long sur un produit propose « Modifier » (la même feuille) ou « Supprimer le produit » (`GroceryProductActionsContainer`, [décision 0085](../../decisions/frontend/0085-appui-long-sur-un-produit.md)).

### R8. Les rayons se rangent dans l'ordre du magasin

Les deux partenaires ajoutent, renomment et glissent les rayons dans l'ordre voulu. Un rayon qui contient encore des produits ne se supprime pas : l'app dit combien il en reste.

- Source : décision 0077. Validée par : Thomas De Sousa, 2026-12-09 (« go »).
- Dans le code : `CreateGroceryAisleUseCase` (après le dernier rayon, `nextAislePosition`), `RenameGroceryAisleUseCase`, `ReorderGroceryAislesUseCase` (`PUT /grocery-aisles/order`, l'ordre entier, `GROCERY_AISLE_ORDER_INVALID` s'il en manque), `DeleteGroceryAisleUseCase` (`ensureAisleEmpty`, `GROCERY_AISLE_NOT_EMPTY` avec `productCount`, et la clé étrangère `RESTRICT` pour la course) ; nom `GroceryAisleName` (1 à 40 signes). Écran : dans « Rayons », un rayon se glisse par sa poignée (événements pointer, ou flèches du clavier, `useAisleDrag`) et l'ordre entier part au lâcher ; « Renommer », « ＋ Nouveau rayon » ; un rayon occupé dit « Il reste N produits dans ce rayon. »

### R9. Le couple démarre avec des rayons et des produits de tous les jours

Quand l'onglet arrive, ou quand un couple se forme, le couple a les rayons et les produits du tableau « Rayons et produits de départ », tous « on l'a » dans chaque liste. Il les change ensuite comme les siens.

- Source : décision 0077. Validée par : Thomas De Sousa, 2026-12-09 (« go »).
- Dans le code : `STARTER_GROCERY_AISLES` ; la migration `20261209100000_groceries_groceries` écrit ce jeu pour chaque couple déjà formé ; `CreateStarterGroceryAislesUseCase` (`POST /grocery-aisles/starter`, idempotent) l'écrit pour un couple sans rayon, sans ligne « il manque ». Écran : la page d'une liste ou de « Rayons » appelle `CreateStarterGroceryAislesUseCase` quand le couple n'a aucun rayon, puis relit (`readListWithStarter`).

## Le direct

### R10. Les changements de l'autre arrivent tout de suite

Pendant que nous sommes tous les deux sur la même liste, je vois « Ton âme sœur est là », et ce que l'autre coche, décoche ou ajoute arrive tout de suite, surligné un instant (« Toi, à l'instant »). Rayons et produits changés par l'autre arrivent de la même façon.

- Source : décision 0077 (« c'est indispensable, il faut voir en direct »), les deux listes : décision 0086. Validée par : Thomas De Sousa, 2026-12-09 (« go ») et 2026-12-27.
- Dans le code : après chaque écriture validée, le use case appelle `GroceryLiveNotifier` ; `GroceryLiveStreams` envoie sur `GET /grocery-lists/:kind/live` (SSE) `CHANGED` (`productId`, `actorId`) et `PRESENCE` (`partnerPresent`) ; un flux regarde une maison, et un changement de cette maison va à chaque téléphone du couple qui la regarde, depuis son « Chez moi » ou son « Chez mon âme sœur » ; la présence dit si l'autre regarde la même maison ([le signal en direct](../../architecture/groceries/live.md)). Sur le téléphone, le port `GroceryLiveGateway` (adaptateur `EventSource` du web, messages lus par `parseGroceryLiveEvent`) et `WatchGroceryListUseCase` écoutent une liste ; `groceryHighlightOf(event, viewerId)` donne le produit changé par l'autre à surligner et `groceryPartnerPresenceOf` « Ton âme sœur est là ». La durée du surlignage est à l'écran. Écran : le navigateur ouvre le flux par le route handler `/api/grocery-lists/:kind/live`, qui le relaie de l'API sans tampon ; chaque `CHANGED` et chaque reconnexion relisent la liste par une server action, sans recharger la page ; « Ton âme sœur est là » au centre de l'en-tête, la ligne changée par l'autre surlignée trois secondes avec « Toi, à l'instant » (`useGroceryLive`, `presentGroceryLiveChange`, qui apprend l'identifiant du téléphone par le signal de son propre geste).

## Rayons et produits de départ

| Rayon | Produits |
|---|---|
| Fruits et légumes | Bananes, Pommes, Citrons, Tomates, Salade, Carottes, Courgettes, Oignons, Ail, Pommes de terre, Avocats |
| Viandes et poissons | Poulet, Steaks hachés, Jambon, Lardons, Saumon, Thon frais, Saucisses |
| Produits frais | Lait, Œufs, Beurre, Crème fraîche, Yaourts, Fromage râpé, Emmental, Mozzarella, Jus d'orange |
| Féculents | Pâtes, Riz, Semoule, Lentilles, Pain de mie, Farine |
| Conserves | Thon en boîte, Tomates pelées, Maïs, Pois chiches, Haricots rouges, Sauce tomate |
| Épicerie | Huile d'olive, Vinaigre, Sel, Poivre, Sucre, Café, Thé, Céréales, Confiture, Moutarde, Biscuits, Chocolat |
| Boissons | Eau plate, Eau gazeuse, Jus de fruits, Sirop, Bière, Vin |
| Surgelés | Légumes surgelés, Frites, Pizza, Poisson pané, Glaces |
| Hygiène | Déodorant, Gel douche, Shampoing, Dentifrice, Brosses à dents, Papier toilette, Mouchoirs, Coton-tiges, Lingettes |
| Entretien | Liquide vaisselle, Pastilles lave-vaisselle, Lessive, Adoucissant, Éponges, Essuie-tout, Sacs poubelle, Nettoyant multi-surfaces |

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| Ouvrir ou changer la liste de l'autre | Permis : c'est « Chez mon âme sœur », `PARTNER` (R1, décisions 0086 et 0087) |
| Créer un produit au nom d'un produit existant | Refusé, `GROCERY_PRODUCT_NAME_TAKEN` (409) avec son `productId`, l'app propose le produit existant (R6) |
| Créer un produit sans rayon ou dans un rayon inconnu | Refusé, 422 ou `GROCERY_AISLE_NOT_FOUND` (404) (R6) |
| Supprimer un rayon qui a des produits | Refusé, `GROCERY_AISLE_NOT_EMPTY` (409) avec `productCount` (R8) |
| Nom de produit ou de rayon vide ou de plus de 40 signes | Refusé, `GROCERY_PRODUCT_NAME_INVALID` ou `GROCERY_AISLE_NAME_INVALID` (422) (R6, R8) |
| Plus de 30 rayons ou de 500 produits | Refusé, `GROCERY_AISLE_LIMIT_REACHED` ou `GROCERY_PRODUCT_LIMIT_REACHED` (409) |
| Ranger les rayons sans les nommer tous une fois | Refusé, `GROCERY_AISLE_ORDER_INVALID` (422) (R8) |
| Les deux cochent le même produit au même moment | Une seule ligne, les deux reçoivent 204 ; le dernier geste l'emporte, les deux téléphones relisent le même état (R10) |
