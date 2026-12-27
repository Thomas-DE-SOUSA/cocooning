# Écarts : groceries

Écarts constatés dans le contexte `groceries`. On ajoute en fin de fichier ; une entrée traitée garde sa trace avec son nouveau statut.

### 001. Rayons et produits se suppriment pour de bon, sans suppression douce

- Type : décision à trancher
- Constaté le : 2026-12-09, serveur des courses (branche `feat/groceries-server`)
- Où : `packages/couple/prisma/prisma/models/groceries-grocery-aisle.prisma`, `groceries-grocery-product.prisma`, `apps/couple/api/src/modules/groceries/secondary/repositories/grocery-aisle-prisma.repository.ts` (`delete`), `grocery-product-prisma.repository.ts` (`delete`)
- Constat : la règle 13 de `core-backend.md` veut une suppression douce par défaut pour les tables d'agrégats. La décision 0078 met dans la base la clé étrangère `RESTRICT` du produit vers son rayon et l'unicité du nom réduit ; une suppression douce rendrait la clé muette (un rayon « supprimé » garderait ses produits) et l'unicité devrait devenir partielle. Le serveur efface donc rayons et produits pour de bon, sur la version lue, sans `deleted_at`. Rien ne lit un rayon ou un produit supprimé, et aucun événement ne les cite.
- Règle concernée : `core-backend.md` règle 13, [décision 0078](../decisions/groceries/0078-modele-des-courses.md)
- Statut : ouvert, à confirmer par le propriétaire (à écrire dans une décision s'il garde ce choix)

### 002. Les courses ont encore « Chez nous » et un « Chez moi » secret

- Type : règle validée non construite
- Constaté le : 2026-12-27, décision 0086 (branche `docs/groceries-two-homes`)
- Où : `packages/couple/shared-kernel/src/enums/grocery-list-kind.enum.ts` (`HOME`, `MINE`), `packages/couple/server-business-logic/src/groceries/domain/value-objects/grocery-list.vo.ts` (`GroceryList.of`), `packages/couple/server-business-logic/src/groceries/domain/models/grocery-product.aggregate.ts` (`markMissingIn`, `unmarkMissingIn`, `missingAtHome`), `packages/couple/server-business-logic/src/messaging/domain/models/notification-paths.ts`, `apps/couple/web/src/modules/groceries/` (cartes, `PartnerHereChip` sur `HOME` seulement), et les glossaires (`docs/couple/business-rules/groceries/glossary.md`, `docs/architecture/glossary.md`), qui nomment les identifiants du code et changeront avec lui
- Constat : la décision 0086 veut une liste par maison, « Chez moi » et « Chez mon âme sœur », que les deux partenaires voient et changent, sans « Chez nous ». Le code garde les trois listes de la décision 0077 : `MINE` est toujours la liste de qui appelle et aucune route ne nomme celle de l'autre ; seul `HOME` écrit les événements des notifications et montre la présence de l'autre. Les lignes « il manque » de `HOME` sont encore en base.
- Règle concernée : [R1, R2, R5, R7, R10](../business-rules/groceries/rules.md), [R12, R13, R16 et R17 des notifications](../business-rules/messaging/notifications.md), [décision 0086](../decisions/groceries/0086-une-liste-par-maison.md)
- Statut : ouvert ; serveur fait, écran à venir (décision 0087, branche `feat/groceries-two-homes-server` : `MINE` et `PARTNER`, lignes `HOME` copiées dans les deux maisons par la migration `20261227100000_groceries_two_homes`, événements et notifications seulement pour un geste dans la maison de l'autre ; l'écran garde la mise en page de la décision 0079 avec les nouveaux libellés)
