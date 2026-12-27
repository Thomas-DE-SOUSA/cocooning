# Carte des contextes

Cette page donne les bounded contexts du domaine `couple`, ce que chacun possède et comment ils dépendent les uns des autres. À lire avant de créer un contexte ou de faire parler deux contextes entre eux. `pairing` est le premier contexte codé (phase 2) ; la carte décrit la cible du lot 1, décidée par le propriétaire (P4, D1, D3).

## Le pivot : le couple

Toute donnée appartient à un couple (D3). Il n'y a pas de multi-tenant (D7) : le `coupleId` joue le rôle d'isolation que tient le `tenantId` d'un produit multi-tenant. Il est le premier paramètre de chaque méthode de port et la première colonne de chaque index. Chaque donnée porte aussi un `ownerId`, le partenaire qui l'a créée. Une donnée privée d'un partenaire répond 404, jamais 403, à l'autre partenaire.

Il n'y a pas de contexte composite (D3) : chaque contexte est un module autonome.

## Contextes du lot 1

| Contexte | Ce qu'il possède | Ce qu'il fournit aux autres |
|---|---|---|
| `authentication` | Les deux comptes (`Account`), hors du couple ([décision 0033](../couple/decisions/authentication/0033-authentication-hors-du-couple.md)), les mots de passe (Argon2id), la session révocable en cookie JWT ([décision 0034](../couple/decisions/0034-session-revocable.md)) | L'identité du partenaire connecté (`userId`) |
| `pairing` | Le couple (`Couple`), ses deux partenaires et le code d'invitation ([décision 0022](../couple/decisions/0022-mise-en-couple-par-code-d-invitation.md)) | Le `coupleId` du partenaire connecté, lu par la couche API ([décision 0029](../couple/decisions/pairing/0029-pairing-avant-le-couple.md)) |
| `notes` | Les notes riches, perso ou partagées, éditées à deux en temps réel (Tiptap et Yjs, P5) ; les listes de courses et de tâches sont des notes à cocher (décision 0058) | Ses événements « note créée » et « note partagée », lus par le relais des notifications de `messaging` |
| `agenda` | Les événements du calendrier du couple, partagés ou rien que pour leur auteur, l'auteur visible ([décision 0046](../couple/decisions/agenda/0046-regles-de-l-agenda.md)) | Ses événements « événement créé » et « événement partagé », lus par le relais des notifications de `messaging` |
| `wishlist` | Les envies de chaque partenaire, leurs étiquettes communes, et le « Je m'en occupe » secret de l'autre ([décision 0060](../couple/decisions/wishlist/0060-envies-du-couple.md)) | Ses événements « envie mise de côté », « remise » et « retirée », lus par le relais des notifications de `messaging` pour prévenir celui qui comptait l'offrir |
| `outings` | Nos idées de sorties à deux, les « dates » : la liste commune et les dates privés de chacun, leurs étiquettes communes et nos souvenirs ([décision 0068](../couple/decisions/outings/0068-dates-du-couple.md)) ; serveurs des lots A et B construits ([décision 0069](../couple/decisions/outings/0069-modele-des-dates.md)) ; il lit les lieux d'OpenStreetMap par Photon et les pages des liens par la lecture gardée commune avec `wishlist` | Rien : aucune notification, son outbox `outing_event` n'est lue par aucun relais |
| `groceries` | Les courses de l'onglet Listes : une liste par maison, « Chez moi » et « Chez mon âme sœur », que les deux partenaires voient et changent ([décision 0087](../couple/decisions/groceries/0087-modele-des-deux-maisons.md)), les rayons et produits communs du couple et leurs lignes « il manque » ([décisions 0077](../couple/decisions/0077-onglet-listes-courses-par-rayon.md) et [0078](../couple/decisions/groceries/0078-modele-des-courses.md)) ; serveur construit | Rien : ni événement ni outbox ; son signal en direct va aux seuls téléphones du couple |
| `messaging` | Les photos instantanées (spontanées ou sur invitation à heure aléatoire, P2), les messages flash, les abonnements aux notifications des téléphones et le relais de l'outbox | Les notifications Web Push de tout le couple |

## Relations

```
authentication ──(userId)──> pairing ──(coupleId)──> notes, agenda, wishlist, outings, groceries, messaging
notes, agenda, wishlist, messaging ──(événements via outbox)──> relais de messaging, dans l'API ──> Web Push
```

- Les contextes métier ne lisent ni les tables d'`authentication` ni celles de `pairing` : ils reçoivent `userId` et `coupleId` du contexte d'exécution, posé par la couche API.
- Les événements de domaine sont écrits dans l'outbox PostgreSQL dans la même transaction que l'agrégat. Le relais du contexte `messaging`, qui tourne dans le processus de l'API, les lit et envoie les notifications Web Push (D6, [décision 0051](../couple/decisions/messaging/0051-relais-des-notifications.md)). Il n'y a ni file de messages ni worker séparé. Les événements de `notes` et d'`agenda` sont leur langage publié : `messaging` lit leurs classes pour leur `EVENT_NAME` et leurs données (visibilité), jamais leurs tables d'agrégats.
- L'édition en temps réel des notes passe par un serveur Hocuspocus dans le processus de l'API (P5, [décision 0040](../couple/decisions/notes/0040-edition-a-deux-par-hocuspocus-dans-l-api.md)) : persistance du document Yjs dans la note, contrôle d'accès à la connexion.
- Le `coupleId` d'une requête vient de `pairing` : le couple formé du partenaire ([décision 0041](../couple/decisions/0041-couple-de-la-requete.md)).
- Aucun contexte ne réagit encore à l'événement d'un autre : le relais de `messaging` ne sert que les notifications et ne lit pas `pairing_event`. Les étiquettes de départ des dates, que la décision 0069 voulait créer par une réaction à `CouplePairedEvent`, sont écrites par la migration et par une route idempotente ([les dates](../couple/architecture/outings/index.md)) ; les rayons et produits de départ des courses de même ([les courses](../couple/architecture/groceries/index.md)).
- Le direct des courses est un flux SSE dans le processus de l'API, à part du canal des notes ([le signal en direct](../couple/architecture/groceries/live.md)).

## Points ouverts

- Le lot 2 (activités, liste de visionnage, questions IA, fiches lieux, enrichissement par TMDB, une API de lieux et l'IA, P3) ajoutera des contextes ; leurs noms ne sont pas décidés.

## Voir aussi

- [Glossaire](glossary.md)
- [Pourquoi cette architecture](why.md)
