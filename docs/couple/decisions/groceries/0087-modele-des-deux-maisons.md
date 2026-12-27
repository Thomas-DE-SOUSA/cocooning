---
nature: technique
status: acceptée
date: 2026-12-27
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-27 (« go » sur la PR #146)
validated-on: 2026-12-27
supersedes: 0078 (seulement la ligne « il manque » de `HOME`, le `MINE` réservé à qui appelle et la portée du signal en direct)
superseded-by:
premortem:
---

# 0087: Les deux maisons, des lignes « il manque » rangées par partenaire

## Contexte

La [décision 0086](0086-une-liste-par-maison.md) remplace « Chez nous » et le « Chez moi » secret par une liste par maison, que les deux partenaires voient et changent. La [décision 0078](0078-modele-des-courses.md) rangeait les lignes « il manque » par liste (`HOME`, partenaire `NULL`, ou `MINE`, partenaire de qui appelle) et ne donnait aucune route vers le « Chez moi » de l'autre. Il faut nommer la liste de l'autre, recopier les lignes de « Chez nous » et revoir le direct et les notifications.

## Décision

- **Une liste est la maison d'un partenaire.** `GroceryList` ne porte plus que `partnerId`, celui dont c'est la maison ; deux listes sont égales quand elles ont le même partenaire. Les routes la nomment du point de vue de qui appelle : `GroceryListKindEnum` devient `MINE` (ma maison) et `PARTNER` (celle de mon âme sœur), `HOME` disparaît. `/grocery-lists/:kind`, son `/live` et les pages `/lists/groceries/:kind` gardent leur forme.
- **Le contexte des courses connaît l'autre partenaire.** `PairedCoupleProvider.findPairedCoupleOf(userId)` rend le couple formé et l'autre partenaire (table `couple_partner` de `pairing`, lecture seule, décision 0041) ; `GroceriesCoupleGuardService` en fait un `GroceriesExecutionContext` (`coupleId`, `userId`, `partnerId`), et `GroceryList.of(kind, context)` choisit la maison. Les use cases qui ne nomment pas de liste gardent `ExecutionContext`.
- **Stockage** : `grocery_missing_product` perd `list_kind` ; `partner_id` devient obligatoire et la clé unique `(couple_id, partner_id, product_id)`. Le couple mène toujours (`core.md` règle 27).
- **Migration** `20261227100000_groceries_two_homes`, dans une transaction : chaque ligne `HOME` est recopiée pour chacun des deux partenaires du couple (`ON CONFLICT DO NOTHING` : un produit qui manquait déjà dans une maison n'y est qu'une fois, sa première marque gardée), les lignes `HOME` sont effacées, puis la colonne et la clé changent.
- **Résumé de l'onglet** : `GET /grocery-lists` rend `MINE` puis `PARTNER`, avec leurs nombres.
- **Direct** : un téléphone regarde une maison ; un changement va à tous les téléphones du couple qui regardent cette maison, les deux partenaires compris, et la présence vaut pour qui regarde la même maison. Rayons et produits communs vont toujours à toutes les listes.
- **Événements et notifications** : `GroceryProduct.markMissingIn` et `unmarkMissingIn` n'écrivent leur événement que quand qui agit n'est pas le partenaire de la maison ; `missingAtHome` d'un produit créé dit qu'il manque dans la maison de l'autre. Les règles de `messaging` gardent leurs noms (`GROCERIES:HOME`, `GROCERIES_HOME_CHANGED`) : la « maison » est celle de qui est prévenu. Le chemin de la notification devient `/lists/groceries/MINE`, sa phrase « Chez moi a été modifiée ».

## Alternatives écartées

- **Garder `list_kind` avec la seule valeur `MINE`** : une colonne qui ne dit plus rien, et une clé `NULLS NOT DISTINCT` inutile.
- **Chercher l'autre partenaire dans chaque use case**, par un port appelé à la demande : une lecture de plus par geste, et le garde le lit déjà.
- **Renommer les clés des notifications** (`GROCERIES:PARTNER`) : des regroupements en attente dans `messaging_notification_digest` changeraient de clé, pour un nom seulement.
- **Une route qui nomme le partenaire** (`/grocery-lists/:partnerId`) : l'identifiant de l'autre partirait dans les adresses de la PWA, et il faudrait vérifier qu'il est bien du couple.

## Conséquences

- Le contrat, le client et l'écran passent de `HOME` à `PARTNER` dans la même PR : l'écran garde la mise en page de la [décision 0079](../frontend/0079-ecran-des-courses.md), avec les cartes « Chez moi » et « Chez mon âme sœur » sans cadenas et la présence sur les deux maisons.
- Les tests de bout en bout des courses, du relais et des regroupements changent. La migration est essayée avant la PR sur une base locale qui a des lignes `HOME`.

## Risques

- La migration recopie des lignes du couple en production : sauvegarde `pg_dump` juste avant, comme à chaque migration.
- Un téléphone resté ouvert sur `/lists/groceries/HOME` pendant la release reçoit une 422 à sa prochaine relecture, puis revient à l'onglet.
