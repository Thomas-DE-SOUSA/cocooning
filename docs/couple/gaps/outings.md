# Écarts : outings

Écarts constatés dans le contexte `outings`. On ajoute en fin de fichier ; une entrée traitée garde sa trace avec son nouveau statut.

### 001. Une étiquette portée par les seuls dates privés de l'autre se supprime

- Type : décision à trancher
- Constaté le : 2026-12-07, serveur des dates lot A (branche `feat/outings-server-a`)
- Où : `packages/couple/server-business-logic/src/outings/domain/services/outing-label-precondition.service.ts` (`ensureLabelUnused`), `OutingRepository.countVisibleWithLabel`
- Constat : R8 refuse de supprimer une étiquette portée par un date et dit combien la portent ; R1 veut que l'autre ne voie jamais mes dates privés, « nulle part ». Compter les dates privés de l'autre trahirait leur existence (un voyage surprise sous l'étiquette Voyage). Le serveur ne compte donc que les dates que voit celui qui supprime : si seuls des dates privés de l'autre portent l'étiquette, elle est supprimée et ces dates gardent un `labelId` vers une étiquette supprimée, que l'écran montrera sans étiquette et qu'il faudra changer à la prochaine modification.
- Règle concernée : R1 et R8 des [règles des dates](../business-rules/outings/rules.md)
- Statut : clos, choix gardé par le propriétaire le 2026-12-07 (« A », plutôt que refuser sans nombre) ; écrit dans R8
