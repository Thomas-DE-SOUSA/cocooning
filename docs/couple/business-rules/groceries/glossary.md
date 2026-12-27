# Glossaire des courses

Les termes des courses de l'onglet Listes, avec leur nom dans le code. Les termes communs (couple, partenaire, liste) sont dans le [glossaire transverse](../../../architecture/glossary.md). Les noms de code sont une première proposition, confirmée par la [décision 0078](../../decisions/groceries/0078-modele-des-courses.md), puis changée par la [décision 0087](../../decisions/groceries/0087-modele-des-deux-maisons.md).

| Terme | Nom dans le code | Définition |
|---|---|---|
| **Liste de courses** | `GroceryList` (`homeOf(partnerId)`), `GroceryListKindEnum` (`MINE`, `PARTNER`) | La liste d'une de nos deux maisons, celle d'un partenaire ; les deux partenaires voient et changent les deux. Il n'y a pas de « Chez nous » |
| **Chez moi** | `GroceryListKindEnum.MINE` | La liste de ma maison, nommée depuis qui regarde |
| **Chez mon âme sœur** | `GroceryListKindEnum.PARTNER` | La liste de la maison de l'autre, que je vois et change ; c'est son « Chez moi » |
| **Rayon** | `GroceryAisle` | Une catégorie de produits commune au couple (Conserves, Hygiène…), rangée dans l'ordre du magasin |
| **Produit** | `GroceryProduct` | Un produit de tous les jours, commun au couple, rangé dans un seul rayon |
| **Il manque / On l'a** | `missing`, table `grocery_missing_product` | L'état d'un produit dans la liste d'une maison : décoché, il est à acheter (une ligne) ; barré, on l'a (pas de ligne) |
| **Rayons et produits de départ** | `STARTER_GROCERY_AISLES` | Les dix rayons et leurs produits avec lesquels le couple démarre |
| **Nom réduit** | `GroceryProductName.normalized`, `normalizeGroceryName`, colonne `normalized_name` | Le nom d'un produit sans majuscules, sans accents et sans espaces en trop ; deux produits du couple n'ont jamais le même (R6) |
| **Ordre des rayons** | `position`, `ReorderGroceryAislesUseCase` | La place de chaque rayon dans l'ordre du magasin, choisie par le couple (R8) |
| **Signal en direct** | `GroceryLiveNotifier`, `GroceryChange`, `GroceryLiveEvent` | Ce que le serveur dit aux téléphones qui regardent une liste après chaque geste : quel produit (ou quel rayon) a changé et qui l'a fait, des identifiants seulement (R10) |
| **Présence** | `GroceryLiveEventTypeEnum.PRESENCE`, `partnerPresent` | Le fait que l'autre regarde la même maison en ce moment : « Ton âme sœur est là » (R10) |
