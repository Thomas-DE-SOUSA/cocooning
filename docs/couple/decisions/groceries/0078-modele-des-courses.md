---
nature: technique
status: acceptée
date: 2026-12-09
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-09
validated-on: 2026-12-09
supersedes:
superseded-by:
premortem:
---

# 0078: Les courses, un contexte `groceries` en tables et un signal en direct par SSE

## Contexte

La [décision 0077](../0077-onglet-listes-courses-par-rayon.md) fait des courses « Chez nous » et « Chez moi » des listes de produits du couple rangés par rayon, chacun « il manque » ou « on l'a ». Elle demande aussi le direct : les gestes de l'autre arrivent tout de suite, et l'app montre quand l'autre est là ([règles des courses](../../business-rules/groceries/rules.md) R10).

Aujourd'hui, seules les notes sont en direct, par le canal Hocuspocus de l'API ([décision 0040](../notes/0040-edition-a-deux-par-hocuspocus-dans-l-api.md)). Un document Yjs ne laisse presque rien vérifier au serveur. Or les courses ont des règles de serveur : un nom unique au couple, un rayon non vide qu'on ne supprime pas, « Chez moi » invisible pour l'autre, des bornes. Le propriétaire a choisi le 2026-12-09 « A » : des tables, plus un signal « ça a changé ». Réponse à cette décision, le même jour : « goo ».

## Décision

- **Un contexte `groceries`**, rangé comme `outings` dans `server-business-logic`, `client-business-logic`, `client-infrastructure`, `contract`, l'API et un module web `groceries`.
- **Deux agrégats communs au couple** :
  - `GroceryAisle` (table `grocery_aisle`) : nom et place dans l'ordre du magasin ;
  - `GroceryProduct` (table `grocery_product`) : nom, nom réduit sans majuscules ni accents, et rayon. Le nom réduit est unique par couple dans la base, la clé étrangère vers le rayon est en `RESTRICT`.
- **« Il manque » est une ligne, « on l'a » son absence.** La table `grocery_missing_product` porte le couple, la liste (`HOME` ou `MINE`), le partenaire pour `MINE` (`NULL` pour `HOME`), le produit, qui l'a marqué et quand. Sa clé est unique.
  - Marquer « il manque » écrit la ligne si elle n'existe pas, et « on l'a » la retire. Les deux gestes sont idempotents : le dernier geste l'emporte, sans verrou.
  - Les trois listes n'ont pas de table : elles sont fixes (R1).
  - Un produit tout neuf ne crée aucune ligne : les produits de départ démarrent « on l'a ».
- **Routes**, toutes isolées par couple. Un `MINE` ne lit et n'écrit que les lignes de qui appelle : l'autre n'y a aucune route.
  - Lire : `GET /grocery-lists/:kind` donne les rayons dans l'ordre, leurs produits et ce qui manque. `GET /grocery-lists` donne les deux nombres de l'accueil.
  - Cocher : `PUT /grocery-lists/:kind/missing/:productId` et `DELETE /grocery-lists/:kind/missing/:productId`.
  - Produits : `POST /grocery-products` (nom, rayon, et la liste où il manque tout de suite, ou `null`), `PUT /grocery-products/:productId`, `DELETE /grocery-products/:productId`. Supprimer un produit retire ses lignes « il manque » dans la même transaction.
  - Rayons : `POST /grocery-aisles`, `PUT /grocery-aisles/:aisleId`, `PUT /grocery-aisles/order`, `DELETE /grocery-aisles/:aisleId` (refusé avec le nombre de produits restants).
  - Codes : `GROCERY_*`. Bornes dans `@cocooning/couple-shared-kernel/limits` : 40 signes, 30 rayons, 500 produits.
- **Rayons et produits de départ** : `STARTER_GROCERY_AISLES` du shared kernel du couple, la liste du tableau de R9. Comme pour les étiquettes des dates ([décision 0069](../outings/0069-modele-des-dates.md)) :
  - la migration les crée pour les couples déjà formés ;
  - `POST /grocery-aisles/starter`, idempotent, les crée pour un couple qui n'en a aucun, appelé par la page serveur de l'onglet ;
  - aucun mécanisme entre contextes.
- **Le signal en direct par SSE** (Server-Sent Events) :
  - `GET /grocery-lists/:kind/live` est un flux `text/event-stream` NestJS (`@Sse`) derrière le garde de session.
  - Après chaque écriture validée, le use case appelle le port `GroceryLiveNotifier` avec le couple, la liste touchée, le produit et qui a fait le geste. Toucher un rayon ou un produit commun prévient toutes les listes.
  - Son adaptateur garde en mémoire les flux ouverts. Il n'envoie un `MINE` qu'à son partenaire et un `HOME` aux deux.
  - Le flux envoie aussi la présence : qui d'autre regarde la même liste.
  - Un commentaire de maintien part toutes les 25 secondes.
  - Le signal ne porte que des identifiants, jamais un nom de produit (`core.md` règle 33). Le téléphone relit la liste à chaque signal.
- **Dans la PWA** :
  - le navigateur ouvre le flux par une route de l'app, `/api/grocery-lists/:kind/live`, qui transmet le cookie de session à l'API et relaie le flux, comme les photos ;
  - l'API reste derrière la PWA : `serve.json` ne change pas, et aucun CORS n'est nécessaire en local ;
  - `EventSource` se reconnecte seul, et le téléphone relit la liste à chaque reconnexion.
- **« Nos listes »** reste dans le contexte `notes`. La page `/lists/:noteId` ouvre l'éditeur des notes, et le lot de l'écran retire la page de liste de la [décision 0059](../frontend/0059-ecran-des-listes.md) et ses sections. L'onglet `/lists` compose les deux modules web à la route ([décision 0011](../frontend/0011-pwa-rangee-par-fonctionnalite.md)).
- **Lots** : serveur, client, écran, puis la release. À la release, la liste « Noël » commune est créée en base pour le couple du propriétaire, sur la VM, hors du dépôt.

## Alternatives écartées

- **Un document Yjs par liste, sur le canal des notes** : le direct est gratuit, mais l'unicité des noms, le rayon non vide et la portée de « Chez moi » ne se vérifieraient plus qu'au téléphone. Les trois listes partagent aussi les mêmes produits.
- **Un WebSocket propre aux courses** : un deuxième pont `ws` et un chemin de plus dans `serve.json`, pour un flux qui ne va que du serveur au téléphone.
- **Relire la liste toutes les quelques secondes** : ce n'est pas le direct demandé, et ça use la batterie.
- **Un abonné de `InProcessEventPublisher`** : il ne fait que journaliser (décision 0051). Un port du contexte dit mieux ce qu'il prévient.
- **Une ligne par produit et par liste, avec un booléen** : il faudrait trois lignes par produit dès sa création, et la base démarrerait avec 250 lignes pour rien dire.

## Conséquences

- Migration `groceries_groceries` : les trois tables, les index qui commencent par `couple_id`, et les rayons de départ des couples formés.
- Nouveau dossier `docs/couple/architecture/groceries/` (agrégats, tables, signal en direct). `CLAUDE.md` du contexte dans chaque couche, nouvelles portées `groceries` de commitlint, et `scripts/check-event-names.mjs` si un événement de domaine arrive.
- Aucune variable d'environnement nouvelle : le maintien de 25 secondes est une constante de l'adaptateur.

## Risques

- Les flux ouverts vivent dans la mémoire de l'API : un redémarrage les coupe, et `EventSource` les rouvre. Une seule instance de l'API, comme le planificateur des tâches.
- Un flux SSE derrière `tailscale serve` puis la route de la PWA ne doit pas être mis en tampon. La route renvoie `Cache-Control: no-cache` et `X-Accel-Buffering: no`. À vérifier en production au premier essai, avec deux téléphones sur « Chez nous ».
- iOS coupe le flux quand la PWA passe en arrière-plan. Au retour, la reconnexion relit la liste.
