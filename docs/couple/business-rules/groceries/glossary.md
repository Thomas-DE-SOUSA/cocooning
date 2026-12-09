# Glossaire des courses

Les termes des courses de l'onglet Listes, avec leur nom dans le code. Les termes communs (couple, partenaire, liste) sont dans le [glossaire transverse](../../../architecture/glossary.md). Les noms de code sont une première proposition, confirmée par la [décision 0078](../../decisions/groceries/0078-modele-des-courses.md).

| Terme | Nom dans le code | Définition |
|---|---|---|
| **Liste de courses** | `GroceryList`, `GroceryListKindEnum` (`HOME`, `MINE`) | « Chez nous », commune au couple, ou « Chez moi », une par partenaire et invisible pour l'autre |
| **Chez nous** | `GroceryListKindEnum.HOME` | La liste de courses commune |
| **Chez moi** | `GroceryListKindEnum.MINE` | La liste de courses d'un partenaire, qu'il est seul à voir |
| **Rayon** | `GroceryAisle` | Une catégorie de produits commune au couple (Conserves, Hygiène…), rangée dans l'ordre du magasin |
| **Produit** | `GroceryProduct` | Un produit de tous les jours, commun au couple, rangé dans un seul rayon |
| **Il manque / On l'a** | `missing`, table `grocery_missing_product` | L'état d'un produit dans une liste : décoché, il est à acheter (une ligne) ; barré, on l'a (pas de ligne) |
| **Rayons et produits de départ** | `STARTER_GROCERY_AISLES` | Les dix rayons et leurs produits avec lesquels le couple démarre |
| **Nom réduit** | `GroceryProductName.normalized`, `normalizeGroceryName`, colonne `normalized_name` | Le nom d'un produit sans majuscules, sans accents et sans espaces en trop ; deux produits du couple n'ont jamais le même (R6) |
| **Ordre des rayons** | `position`, `ReorderGroceryAislesUseCase` | La place de chaque rayon dans l'ordre du magasin, choisie par le couple (R8) |
| **Signal en direct** | `GroceryLiveNotifier`, `GroceryChange`, `GroceryLiveEvent` | Ce que le serveur dit aux téléphones qui regardent une liste après chaque geste : quel produit (ou quel rayon) a changé et qui l'a fait, des identifiants seulement (R10) |
| **Présence** | `GroceryLiveEventTypeEnum.PRESENCE`, `partnerPresent` | Le fait que l'autre regarde la même liste en ce moment : « Ton âme sœur est là » (R10) |
