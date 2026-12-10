# Agrégats GroceryAisle et GroceryProduct

Cette page décrit les deux agrégats du contexte `groceries` : leur état, leurs transitions et les invariants qu'ils garantissent. À lire avant de toucher à `grocery-aisle.aggregate.ts` ou `grocery-product.aggregate.ts`.

## Rôle et limites

`GroceryAisle` porte un rayon du couple : son nom et sa place dans l'ordre du magasin. `GroceryProduct` porte un produit du couple : son nom (et son nom réduit) et son rayon. « Il manque » n'est l'état d'aucun des deux : c'est une ligne de `grocery_missing_product`, écrite par `GroceryMissingProductRepository` ([décision 0078](../../decisions/groceries/0078-modele-des-courses.md)). Leurs gestes sont dits à l'autre partenaire ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)) : `GroceryAisle.add`, `rename`, `delete` et `GroceryProduct.add`, `edit`, `delete`, `markMissingIn`, `unmarkMissingIn` enregistrent un événement avec le nom (`title`), écrit par le repository dans la transaction ; marquer ou retirer dans un « Chez moi » n'enregistre rien (R1), et `create`, le jeu de départ, rien non plus. Le signal en direct part du use case, après l'écriture. Ni l'un ni l'autre n'a de suppression douce : le repository les efface pour de bon, sur la version lue.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `GroceryAisle.create(input, now)` | Rayon du couple à la place donnée par `nextAislePosition` (après le dernier) ; version 1 (R8) | `domain/models/grocery-aisle.aggregate.ts` |
| `GroceryAisle.rename(name, now)` | Les deux partenaires renomment ; la place ne change pas (R8) | idem |
| `GroceryProduct.create(input, now)` | Produit du couple dans un rayon chargé par `loadAisle` (R5, R6) | `domain/models/grocery-product.aggregate.ts` |
| `GroceryProduct.edit(name, aisleId, now)` | Renommer et changer de rayon en un geste (R7) | idem |
| `toSnapshot()` | Le produit donne aussi `normalizedName`, écrit dans la colonne unique ; `fromSnapshot` le recalcule depuis le nom | idem |
| `StarterGroceryAislesService.missingStarterSet` | Les dix rayons (places 0 à 9) et leurs soixante-dix-neuf produits, au nom de qui appelle, seulement pour un couple sans rayon ; sinon rien, et personne n'est prévenu (R9) | `domain/services/starter-grocery-aisles.service.ts` |

## Invariants

| Id | Invariant | Où |
|---|---|---|
| INV-001 | Un nom de rayon ou de produit est coupé et compte de 1 à 40 signes (R6, R8) | `GroceryAisleName.create`, `GroceryProductName.create` |
| INV-002 | Deux produits du couple n'ont jamais le même nom réduit (R6) | `GroceryProductPreconditionService.ensureNameFree`, index unique `grocery_product_couple_id_normalized_name_key` |
| INV-003 | Un produit est toujours dans un rayon du couple (R5, R6) | `loadAisle`, clé étrangère `RESTRICT` |
| INV-004 | Un rayon qui a des produits ne se supprime pas (R8) | `ensureAisleEmpty`, clé étrangère `RESTRICT` |
| INV-005 | Un couple a au plus 30 rayons et 500 produits ; deux créations au même instant peuvent dépasser la borne d'une unité, limite connue | `nextAislePosition`, `ensureProductRoomLeft` |
| INV-006 | Un nouvel ordre nomme chaque rayon du couple une fois, et rien d'autre (R8) | `ensureCompleteOrder` |
| INV-007 | Un produit a au plus une ligne « il manque » par liste ; `HOME` sans partenaire, `MINE` avec (R1, R2) | clé `grocery_missing_product_key` (`NULLS NOT DISTINCT`), contrôle `grocery_missing_product_partner_check` |
| INV-008 | Supprimer un produit retire ses lignes des trois listes dans la même transaction (R7) | `DeleteGroceryProductUseCase` (`UnitOfWork.run`), clé étrangère `CASCADE` |
