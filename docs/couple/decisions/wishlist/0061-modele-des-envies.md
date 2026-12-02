---
nature: technique
status: acceptée
date: 2026-12-02
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-02
validated-on: 2026-12-02
supersedes:
superseded-by:
premortem:
---

# 0061: Les envies, un contexte `wishlist` où « Je m'en occupe » est un agrégat à part

## Contexte

La [décision 0060](0060-envies-du-couple.md) et les règles R1 à R12 des envies demandent trois choses que le reste de l'app ne fait pas encore. Le partenaire qui offre doit marquer l'envie de l'autre sans que l'auteur le voie jamais (R7, R8). Celui qui comptait l'offrir doit être prévenu quand l'auteur met l'envie de côté, la remet ou la supprime (R10 à R12), sans que l'auteur sache qu'il y avait quelqu'un. Et « Remplir » doit lire une page web dont l'adresse vient du couple (R3), alors que les pages lues jusqu'ici venaient de SearXNG ([décision 0054](../notes/0054-recherche-des-fiches-searxng-et-gemini.md)).

## Décision

- **Un nouveau contexte `wishlist`**, construit comme `agenda` : domaine et application dans `packages/couple/server-business-logic/src/wishlist/`, module de l'API, tables `wishlist_*`, contrat Zod, client et module web `wishlist`. La section « Envies » de l'onglet Listes est une route de ce module.
- **Trois agrégats** :
  - `Wish` : l'envie de son auteur (titre, prix en centimes d'euro, taille, pointure, couleur, lien, note, niveau `WishDesireLevelEnum`, étiquette, photo, statut `WishStatusEnum` `AVAILABLE` / `SET_ASIDE`). Seul son auteur l'écrit (R5).
  - `WishClaim` : le « Je m'en occupe ». Son `ownerId` est celui qui offre, il porte `wishId` et `purchased`. Un seul par envie (contrainte unique), jamais sur sa propre envie ni sur une envie mise de côté (R7, R9).
  - `WishLabel` : comme `CalendarLabel` (nom de 1 à 30 signes, 20 au plus, suppression qui vide l'étiquette des envies dans la même transaction).
- **Le secret tient au modèle** : aucune lecture des envies ne joint les `WishClaim`. Le seul endroit qui les lit pour une envie est la liste de l'autre, filtrée par `ownerId` du claim égal au partenaire qui demande : elle dit `claimedByMe`, jamais « prise par quelqu'un ». « À offrir » lit les claims de celui qui demande. Les tests E2E de chaque route sont joués depuis les deux partenaires et vérifient que la réponse de l'auteur est la même avec ou sans claim.
- **La notification passe par l'outbox** : mettre de côté, remettre ou supprimer charge le claim de l'envie dans le use case et publie `WishSetAsideEvent`, `WishRestoredEvent` ou `WishWithdrawnEvent` avec `claimerId` (ou `null`, et pour le retrait, `null` aussi si le claim est acheté). Le relais de `messaging` en fait `WISH_SET_ASIDE`, `WISH_AVAILABLE_AGAIN` ou `WISH_WITHDRAWN` pour `claimerId` seulement, sans titre ([décision 0051](../messaging/0051-relais-des-notifications.md)). L'outbox ne sort jamais du serveur. Supprimer une envie supprime son claim dans la même transaction.
- **La couleur d'étiquette devient commune** : `CalendarLabelColorEnum` du shared kernel du couple est renommé `LabelColorEnum` et sert l'agenda et les envies. La colonne est déjà un texte : pas de migration pour l'agenda.
- **La photo** : envoyée du téléphone en `multipart`, mêmes formats et même plafond que la photo instantanée (10 Mo, type lu dans les octets), rangée par le port `FileStorage` déjà utilisé par `messaging`, servie par une route de l'API qui vérifie le couple. Une photo trouvée par « Remplir » est téléchargée par l'API à l'enregistrement de la fiche et rangée de la même façon : la fiche ne dépend plus de la boutique.
- **« Remplir »** : une route `POST` reçoit l'adresse et répond titre, image et prix, lus dans les balises Open Graph et le JSON-LD `Product` de la page, sans IA. Le port `WishLinkReader` a son adaptateur `fetch` et son faux. Comme l'adresse vient du couple, l'adaptateur refuse ce qui n'est pas `http(s)` et toute adresse qui résout vers le réseau local, la VM ou le réseau interne du compose, à chaque redirection ; la lecture est bornée en taille et en temps, comme celle de la décision 0054. Il ne journalise jamais l'adresse (`core.md` règle 33).
- **Les listes** sont courtes (deux personnes) : elles se lisent entières, triées en base par niveau puis date, sans pagination.

Réponse du propriétaire à la PR #53, le 2026-12-02 : « go ».

## Alternatives écartées

- **Un champ « pris par » sur `Wish`** : une seule jointure oubliée, ou un champ en trop dans un DTO, le montrerait à l'auteur.
- **Les envies dans le contexte `notes`** : elles n'ont ni document Yjs, ni espace, ni dossier, et `note.aggregate.ts` dépasse déjà sa taille (D26).
- **Afficher l'image de la boutique par son adresse** : la fiche casse quand la boutique change sa page, et chaque affichage dit à la boutique qui regarde.
- **Une étiquette `WishLabelColorEnum` à part** : deux listes des mêmes huit couleurs (`core.md` règle 20).

## Conséquences

- Nouvelles tables `wishlist_wish`, `wishlist_wish_claim`, `wishlist_wish_label`, avec `coupleId` en tête de chaque index ; trois genres de notification de plus.
- Lots, une PR chacun : serveur (domaine, application, API, migrations, E2E), client (ports, use cases, formulaires), écran, puis release.
- Pas de nouvelle variable d'environnement attendue : la lecture d'une page reprend le délai de la décision 0054.

## Risques

- Une boutique qui refuse les robots ou ne donne ni Open Graph ni JSON-LD : « Remplir » ne trouve rien, la fiche se remplit à la main.
- Deux « Je m'en occupe » au même instant : la contrainte unique en refuse un (`409`).
