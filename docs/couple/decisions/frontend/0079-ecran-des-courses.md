---
nature: technique
status: acceptée
date: 2026-12-09
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-09
validated-on: 2026-12-09
supersedes: 0059
superseded-by:
premortem:
---

# 0079: L'écran des courses, un module web `groceries` et l'onglet Listes à cinq onglets

## Contexte

La [décision 0077](../0077-onglet-listes-courses-par-rayon.md) fait revenir l'onglet Listes : deux listes de courses rangées par rayon, puis « Nos listes », des notes à cases. La [décision 0078](../groceries/0078-modele-des-courses.md) a livré le serveur et le client des courses, dont un signal en direct par SSE que le navigateur doit ouvrir par une route de la PWA. Reste l'écran : où vivent les pages, comment le direct arrive sans recharger la page, où se gardent les rayons repliés, comment on range les rayons sans bibliothèque de glisser-déposer, et ce que devient la page de liste de la [décision 0059](0059-ecran-des-listes.md). La maquette `Listes-courses` de la planche fixe l'allure.

## Décision

- **Cinq onglets** : Agenda, Listes (`ListChecks`), Dates, Wishlist, Messages, libellés en 11 px. « Listes » reste actif sur toute adresse sous `/lists/`.
- **Un module web `groceries`**, rangé comme `outings`. La route `/lists` compose ses deux cartes (« Chez nous », « Chez moi », « N à acheter ») puis « Nos listes » du module `notes` ([décision 0011](0011-pwa-rangee-par-fonctionnalite.md)).
- **Des adresses par la valeur de l'enum** : `/lists/groceries/HOME` et `/lists/groceries/MINE` (`WebRouterEnum.GROCERY_LIST`), comme `/spaces/SHARED` pour les notes. Aucune table de correspondance, et le contrat (`GroceryListKindSchema`) relit le paramètre.
- **« Rayons » sous la liste d'où on l'ouvre** : `/lists/groceries/:kind/aisles` (`WebRouterEnum.GROCERY_AISLES`). L'API n'a pas de lecture des seuls rayons ; une liste porte tous les rayons et tous les produits du couple (R5). Le retour et « OK » retrouvent la liste ouverte.
- **Le direct relayé par la PWA** : le route handler `/api/grocery-lists/:kind/live` (`WebRouterEnum.GROCERY_LIVE_RELAY`, `dynamic = 'force-dynamic'`) envoie le cookie de session à l'API et rend le corps du flux tel qu'il arrive, `text/event-stream`, `Cache-Control: no-cache, no-transform`, `X-Accel-Buffering: no`. Le `signal` de la requête ferme le flux de l'API quand le téléphone part. Le service worker laisse cette route au réseau.
- **Relire sans recharger** : l'adaptateur `EventSource` du module lit chaque message par `parseGroceryLiveEvent`. À chaque `CHANGED`, à chaque reconnexion et au retour au premier plan, une server action relit la liste ; l'écran la remplace sans `router.refresh()`. Une coche est optimiste : elle s'affiche tout de suite, reste au-dessus des relectures jusqu'à sa réponse, et revient avec un toast sur un refus.
- **Le téléphone apprend qui il est** : aucune route ne donne au partenaire son propre `userId`. Le signal de son premier geste le lui apprend (le produit qu'il vient de toucher, ou une commande en cours), puis `groceryHighlightOf` sépare ses gestes de ceux de l'autre. La ligne changée par l'autre est surlignée trois secondes.
- **Les rayons repliés dans `localStorage`**, une carte par liste, relue par `GroceryAisleFoldsSchema`, chaque accès dans un `try/catch`, gardée en mémoire si le stockage refuse. Le rendu serveur montre les replis par défaut.
- **Glisser un rayon sans bibliothèque** : des événements pointer sur la poignée, capturés, les rangées mesurées au départ ; l'ordre suit le doigt, puis l'ordre entier part au lâcher. Les flèches du clavier déplacent aussi d'une place.
- **Ajouter un produit** : la feuille reste ouverte après « Il manque », le champ vidé, pour enchaîner. « Nouveau produit » s'ouvre à sa place dans la même feuille ; un nouveau rayon s'y tape sur place. Un nom déjà pris propose le produit existant.
- **« Nos listes » dans l'éditeur des notes** : `/lists/:noteId` garde l'en-tête de la liste (emoji, « Commune » ou « Rien que pour moi », présence de l'autre, « ⋯ ») et pose dessous l'éditeur Tiptap des notes. La page de liste de la décision 0059, ses sections Courses et Tâches et les cases « Moi » / « Toi » sont retirées du web et du client. L'éditeur garde les attributs `checkedBy` et `lineId` des documents déjà écrits. Une nouvelle liste est toujours de genre `TASKS` ; l'API garde le champ.

## Alternatives écartées

- **Des adresses lisibles** (`/lists/chez-nous`) : une table de plus à tenir à jour, pour une adresse que personne ne tape.
- **« Rayons » à une adresse commune** (`/lists/aisles`) : il faudrait une lecture des rayons que l'API n'a pas, ou choisir une liste arbitraire, et le retour ne saurait plus d'où l'on vient.
- **`router.refresh()` à chaque signal** : la page entière repasse par le serveur, la feuille ouverte et le défilement en souffrent.
- **Une bibliothèque de glisser-déposer** : une dépendance pour une liste d'une dizaine de rayons.
- **Des flèches seules pour ranger** : la maquette montre une poignée, et les événements pointer suffisent.
- **Garder la page de liste de la décision 0059** : la décision 0077 la remplace par l'éditeur.

## Conséquences

- Nouveau module `apps/couple/web/src/modules/groceries/` et son `CLAUDE.md` ; namespace `groceries/lists`.
- `SheetTopBar`, `SheetDeletion` et `useDrawerTarget` passent dans `src/shared/` ; `runServerAction` garde le type d'un refus plus riche qu'un `ApiError`.
- [Règles des courses](../../business-rules/groceries/rules.md) R1 à R10 et [règles des listes](../../business-rules/notes/rules/lists.md) R26 à R31 : lignes « Dans le code » de l'écran. [Courses](../../architecture/groceries/index.md), section « Côté PWA », et [front de la PWA](../../architecture/frontend/index.md).
- À son acceptation, la décision 0059 passe à « remplacée ».

## Risques

- Le flux derrière `tailscale serve` puis la route de la PWA ne doit pas être mis en tampon : à vérifier en production avec deux téléphones sur « Chez nous ».
- Cinq onglets sur le Samsung, et la barre « Ajouter un produit » au-dessus de la barre d'onglets avec le clavier de l'iPhone : à essayer sur les deux téléphones.
- Tant que le téléphone n'a fait aucun geste, un signal de son autre appareil passe pour celui de l'autre partenaire et se surligne.
