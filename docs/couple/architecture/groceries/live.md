# Signal en direct des courses

Cette page décrit comment les changements d'une liste de courses arrivent tout de suite sur l'autre téléphone (R10) : le port, le flux SSE, qui reçoit quoi et la présence. À lire avant de toucher à `GroceryLiveNotifier`, à `apps/couple/api/src/modules/groceries/secondary/live/` ou à la route `GET /grocery-lists/:kind/live`.

## Rôle et limites

Le direct des courses ne passe pas par le canal Hocuspocus des notes : c'est un signal « ça a changé », envoyé par le serveur en Server-Sent Events ; le téléphone relit la liste à chaque signal et à chaque reconnexion ([décision 0078](../../decisions/groceries/0078-modele-des-courses.md)). Le signal ne porte que des identifiants, jamais un nom (`core.md` règle 33). Les flux ouverts vivent dans la mémoire de l'unique instance de l'API : un redémarrage les coupe, et `EventSource` les rouvre.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `GroceryLiveNotifier` | Port du domaine : `notify(changes)`. Chaque use case qui écrit l'appelle après son écriture (après le `UnitOfWork.run`), avec `changeOfList` (cocher, décocher) ou `changeOfEveryList` (rayon, produit, jeu de départ) | `packages/couple/server-business-logic/src/groceries/domain/ports/grocery-live-notifier.ts` |
| `GroceryLiveEventSchema` | Le contrat de chaque `data:` du flux : `{ type: 'CHANGED', productId, actorId }` (`productId` nul pour un rayon) ou `{ type: 'PRESENCE', partnerPresent }` | `packages/couple/contract/src/groceries/schemas/grocery-live-event.zod.ts` |
| `GroceryLiveStreams` | Adaptateur du port (`useExisting`, une seule instance) et source des flux : `watch(context, kind)` rend un `Observable<MessageEvent>` qui inscrit le téléphone à l'abonnement et le retire à la fermeture, fusionné avec un commentaire `keep-alive` toutes les 25 secondes (`GROCERY_LIVE_KEEP_ALIVE_MS`) | `apps/couple/api/src/modules/groceries/secondary/live/grocery-live-streams.ts` |
| `GroceryLiveViewers` | Les téléphones ouverts, en mémoire : la distribution des changements et la présence | `.../secondary/live/grocery-live-viewers.ts` |
| `WatchGroceryListController` | `@Sse(ApiRouterEnum.GROCERY_LIST_LIVE)` sous le garde de session et `GroceriesCoupleGuard` : sans session 401, sans couple formé 404, liste inconnue 422, avant tout envoi | `apps/couple/api/src/modules/groceries/primary/controllers/watch-grocery-list.controller.ts` |

## Qui reçoit quoi

| Changement | Reçu par |
|---|---|
| Cocher ou décocher dans « Chez nous » | Les flux « Chez nous » des deux partenaires |
| Cocher ou décocher dans mon « Chez moi » | Mes flux « Chez moi » seulement, jamais l'autre (R1) |
| Créer, modifier ou supprimer un produit ; créer, renommer, ranger ou supprimer un rayon ; jeu de départ créé | Tous les flux du couple, « Chez nous » et chaque « Chez moi » |
| Tout changement | Jamais un flux d'un autre couple |

L'auteur du geste reçoit aussi le signal, avec son `actorId` : un autre téléphone du même partenaire se met à jour, et le téléphone qui a fait le geste peut l'ignorer.

## Présence

À l'ouverture, le flux envoie `PRESENCE` : l'autre partenaire regarde-t-il la même liste ? Puis il la renvoie à chaque arrivée ou départ de l'autre sur cette liste, et seulement quand elle change. Sur « Chez moi », la réponse est toujours non : l'autre n'y a pas accès. Nest envoie le premier octet avec ce premier événement, et pose lui-même `Cache-Control: no-cache` et `X-Accel-Buffering: no`.

## Tests

`grocery-live-streams.spec.ts` (distribution, présence, maintien sous horloge simulée) et `apps/couple/api/test/groceries/groceries-live.e2e-spec.ts` (flux ouvert par `fetch` par `GroceryLiveStream`, écritures de l'autre partenaire, secret de « Chez moi », refus).
