# Écarts : groceries

Écarts constatés dans le contexte `groceries`. On ajoute en fin de fichier ; une entrée traitée garde sa trace avec son nouveau statut.

### 001. Rayons et produits se suppriment pour de bon, sans suppression douce

- Type : décision à trancher
- Constaté le : 2026-12-09, serveur des courses (branche `feat/groceries-server`)
- Où : `packages/couple/prisma/prisma/models/groceries-grocery-aisle.prisma`, `groceries-grocery-product.prisma`, `apps/couple/api/src/modules/groceries/secondary/repositories/grocery-aisle-prisma.repository.ts` (`delete`), `grocery-product-prisma.repository.ts` (`delete`)
- Constat : la règle 13 de `core-backend.md` veut une suppression douce par défaut pour les tables d'agrégats. La décision 0078 met dans la base la clé étrangère `RESTRICT` du produit vers son rayon et l'unicité du nom réduit ; une suppression douce rendrait la clé muette (un rayon « supprimé » garderait ses produits) et l'unicité devrait devenir partielle. Le serveur efface donc rayons et produits pour de bon, sur la version lue, sans `deleted_at`. Rien ne lit un rayon ou un produit supprimé, et aucun événement ne les cite.
- Règle concernée : `core-backend.md` règle 13, [décision 0078](../decisions/groceries/0078-modele-des-courses.md)
- Statut : ouvert, à confirmer par le propriétaire (à écrire dans une décision s'il garde ce choix)
