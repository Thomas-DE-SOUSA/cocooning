# Écarts : wishlist

Écarts constatés dans le contexte `wishlist`. On ajoute en fin de fichier ; une entrée traitée garde sa trace avec son nouveau statut.

### 001. L'agrégat `GiftIdea` n'enregistre aucun événement de domaine

- Type : écart avec une règle validée
- Constaté le : 2026-12-04, serveur des idées de cadeaux (branche `feat/gift-ideas-server`)
- Où : `packages/couple/server-business-logic/src/wishlist/domain/models/gift-idea.aggregate.ts`, `apps/couple/api/src/modules/wishlist/secondary/repositories/gift-idea-prisma.repository.ts`
- Constat : `GiftIdea.create`, `edit`, `plan`, `unplan`, `markPurchased`, les changements de photo et `delete` changent l'état sans enregistrer d'événement, et `GiftIdeaPrismaRepository.save` n'écrit rien dans `wishlist_event`. Aucun contexte ne réagit à une idée, et le relais de `messaging` en ferait une notification qui trahirait le secret (R13).
- Règle concernée : `_knowledge/backend/domain.md` règle 3
- Statut : ouvert, assumé par la [décision 0067](../decisions/wishlist/0067-modele-des-idees.md)
