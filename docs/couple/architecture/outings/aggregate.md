# Agrégats Outing et OutingLabel

Cette page décrit les deux agrégats du contexte `outings` : leur état, leurs transitions et les invariants qu'ils garantissent. À lire avant de toucher à `outing.aggregate.ts`, `outing-memory.entity.ts` ou `outing-label.aggregate.ts`.

## Rôle et limites

`Outing` porte un date : son couple, son auteur, ses détails (`OutingDetails` : nom, étiquette, adresse et zone, fourchette, prix fixe, cuisine, lien, note, position), sa photo, sa visibilité, son statut et ses souvenirs. `OutingMemory` est une entité de l'agrégat : un jour, un mot facultatif, une photo facultative et l'instant où il a été écrit ; elle n'existe pas sans son date et suit sa visibilité ([décision 0069](../../decisions/outings/0069-modele-des-dates.md)). `OutingLabel` reprend `WishLabel` avec un type, `RESTAURANT` ou `CUSTOM`.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `Outing.create(input, now)` | L'auteur devient propriétaire, visibilité choisie, statut `PLANNED`, sans souvenir ; `OutingCreatedEvent` (`ownerId`, `visibility`) (R1, R3) | `domain/models/outing.aggregate.ts` |
| `Outing.edit(userId, details, now)` | Qui voit le date le modifie ; `OutingEditedEvent` (R1) | idem |
| `Outing.locate(location)` | La position trouvée pour l'adresse, et le pays trouvé si le date n'en a pas, la zone recalculée ; ni événement ni date de modification : ce n'est pas un geste d'un partenaire (R15, décision 0071) | idem, `domain/services/outing-place.resolver.ts` |
| `Outing.share(userId, now)` | Passe à `SHARED` ; `OutingSharedEvent` (R2) | idem |
| `Outing.makePrivate(userId, now)` | Auteur seul, date à faire seul ; `OutingMadePrivateEvent` (R2, R13) | idem |
| `Outing.markDone(userId, memory, visibility, now)` | Date à faire seul ; ajoute un souvenir, passe à `DONE` et à la visibilité demandée, `PRIVATE` refusé sur un date commun (`doneOutingVisibility`, `OUTING_DONE_PRIVATE_NOT_ALLOWED`) ; `OutingMarkedDoneEvent` (`outingMemoryId`) (R12, R13) | idem |
| `Outing.revisit(userId, now)` | Date fait seul ; repasse à `PLANNED`, garde ses souvenirs ; `OutingRevisitedEvent` (R14) | idem |
| `Outing.editMemory(userId, outingMemoryId, memory, now)` | Réécrit le jour et le mot d'un souvenir (`OUTING_MEMORY_NOT_FOUND`) ; `OutingMemoryEditedEvent` (R12) | idem, `domain/models/outing-memories.ts` |
| `Outing.delete(userId, now)` | Suppression douce avec ses souvenirs ; `OutingDeletedEvent` (R1) | idem |
| `Outing.replacePhoto(userId, contentType, now)`, `removePhoto(userId, now)` | Qui voit le date change sa photo, sous un nouvel identifiant ; rend la clé du fichier à ranger et celle à supprimer (`OutingPhotoReplacement`) ; `OutingPhotoAddedEvent` (`outingMemoryId` `null`) pour une photo nouvelle, `OutingEditedEvent` pour une photo retirée | idem, `domain/value-objects/outing-photo.ts` |
| `Outing.replaceMemoryPhoto(userId, outingMemoryId, contentType, now)`, `removeMemoryPhoto(...)` | La photo d'un souvenir, de même (`OUTING_MEMORY_NOT_FOUND`) ; `OutingPhotoAddedEvent` (`outingMemoryId`) pour une photo nouvelle, `OutingMemoryEditedEvent` pour une photo retirée | idem, `domain/models/outing-memories.ts` (`setMemoryPhoto`) |
| `Outing.photoFileKeys` | Les fichiers du date et de ses souvenirs, supprimés avec lui | idem |
| `OutingLabel.create`, `createStarterSet`, `edit`, `delete` | Étiquette du couple (`CUSTOM`) ; les cinq de départ (Restaurant en `RESTAURANT`) ; renommer et recolorer, Restaurant compris ; supprimer, jamais Restaurant (R7, R8) | `domain/models/outing-label.aggregate.ts`, `starter-outing-labels.ts` |

## Invariants

| Id | Invariant | Où |
|---|---|---|
| INV-001 | Un date a un nom de 1 à `OUTING_NAME_MAX_LENGTH` signes et une étiquette du couple ; adresse, pays, prix fixe, cuisine, lien et note respectent leurs bornes (R3, R4) | `createOutingDetails`, `OutingLabelPreconditionService.loadOutingLabel` |
| INV-002 | Seul un date de l'étiquette Restaurant a une cuisine, `OUTING_CUISINE_NOT_ALLOWED` (R5) | `createOutingDetails` |
| INV-003 | La zone se calcule de l'adresse à chaque écriture, jamais à la lecture (R10) | `resolveOutingArea` |
| INV-004 | Un date privé de l'autre n'est jamais lu ni compté : `OUTING_NOT_FOUND` partout (R1) | `OutingRepository`, `OutingPreconditionService.loadVisibleOuting` |
| INV-005 | Seul l'auteur rend privé un date commun, `OUTING_RESERVED_TO_OWNER`, et seulement à faire, `OUTING_STATUS_INVALID` (R2, R13) | `Outing.makePrivate`, `OutingAccessValidator` |
| INV-006 | « On l'a fait » sur un date à faire, « On y retourne » sur un date fait, `OUTING_STATUS_INVALID` ; un date commun fait reste commun, `OUTING_DONE_PRIVATE_NOT_ALLOWED`, un date privé fait reste privé ou devient commun au choix (R12 à R14) | `Outing.markDone`, `doneOutingVisibility`, `Outing.revisit` |
| INV-007 | Les souvenirs sont rangés du jour le plus récent au plus ancien | `sortMemories`, `byMostRecentMemory` |
| INV-008 | L'étiquette Restaurant ne se supprime pas, `OUTING_LABEL_UNDELETABLE` ; une étiquette portée par un date que voit le lecteur non plus, `OUTING_LABEL_IN_USE` avec leur nombre (R8) | `OutingLabel.delete`, `OutingLabelPreconditionService.ensureLabelUnused` |
| INV-009 | Vingt étiquettes vivantes au plus par couple, `OUTING_LABEL_LIMIT_REACHED` (R7) ; une seule Restaurant vivante | `ensureLabelRoomLeft`, index `outing_label_couple_id_restaurant_key` |
| INV-011 | Une photo de date ou de souvenir a un identifiant neuf à chaque changement et un type d'image détecté sur ses octets ; sa clé commence par le `coupleId` (décision 0027) | `newOutingPhoto`, `OutingPhotoContent`, `outingPhotoFileKey` |
| INV-012 | Une position a sa latitude (au plus `OUTING_LATITUDE_MAX_DEGREES`) et sa longitude (au plus `OUTING_LONGITUDE_MAX_DEGREES`), ou aucune, `OUTING_POSITION_INVALID` | `OutingPosition.create` |
| INV-013 | Un date qui a une adresse sans position demande sa position une fois avant d'être enregistré ; la même adresse garde sa position, une nouvelle adresse renvoyée avec l'ancienne position la perd et la redemande ; un échec de Photon n'empêche jamais l'enregistrement (R15) | `OutingPositionLookupService`, `keptOutingPlace`, `locatedOutingDetails` |
| INV-010 | Un événement ne porte du contenu d'un date que son nom (`title`) et sa visibilité après le geste (`OutingFactData`), pour la notification de l'autre partenaire ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)) ; jamais l'adresse, un détail, le mot d'un souvenir, une photo ni le nom d'une étiquette (`core.md` règle 33) | événements de `domain/events/` |
