# Courses

Les courses de l'onglet Listes : « Chez nous », commune au couple, et un « Chez moi » par partenaire, que l'autre ne voit jamais, faites des rayons (`GroceryAisle`) et des produits (`GroceryProduct`) du couple ; chaque produit y est « il manque » (une ligne) ou « on l'a » (pas de ligne) (decisions 0077 et 0078).

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/groceries/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/groceries/rules.md

Architecture :
@../../../../../docs/couple/architecture/groceries/index.md

## Consignes de code

- Le secret de « Chez moi » (R1) tient a `GroceryList.of(kind, context)` : `MINE` est toujours la liste de qui appelle (`partnerId = context.userId`), `HOME` a `partnerId = null`. Aucune route ne nomme le partenaire : le « Chez moi » de l'autre n'a aucun chemin, il n'y a donc ni 404 ni 403 a rendre.
- « Il manque » n'est pas un etat de l'agregat : c'est une ligne de `GroceryMissingProductRepository` (`mark`, idempotent, la premiere marque gardee ; `unmark`, idempotent). Les trois listes ne sont pas stockees.
- Rayons et produits sont supprimes pour de bon, jamais doucement (ecart a `core-backend.md` regle 13, voulu par la decision 0078 : la cle etrangere `RESTRICT` du produit vers son rayon et l'unicite du nom reduit vivent dans la base). Pas de `deletedAt`.
- Le nom reduit (`normalizeGroceryName`, `GroceryProductName.normalized`) : sans majuscules, sans accents, coupe, espaces interieurs reduits a un. La migration ecrit les noms reduits des produits de depart a la main : `normalize-grocery-name.spec.ts` verifie qu'ils sont tous differents ; un changement de la fonction change aussi la migration.
- Evenements (decision 0081) : les gestes communs vont dans l'outbox `grocery_event`, ecrits par les repositories dans la transaction de l'ecriture : `GroceryAisle.add`, `rename`, `delete`, `GroceryProduct.add` (`missingAtHome`), `edit`, `delete`, `markMissingIn`, `unmarkMissingIn` (rien pour `MINE`, R1) et `groceryAislesReorderedEventOf` (agregat : le couple). `mark` et `unmark` n'ecrivent leurs evenements que si une ligne change : un geste qui ne change rien ne previent personne. `create` (jeu de depart) n'enregistre rien et `saveAll` n'ecrit aucun evenement. Le nom (`title`) n'entre que dans l'evenement, jamais dans un log. Pas de publication en processus : le relais de `messaging` livre.
- Apres chaque ecriture validee (apres le `unitOfWork.run`), le use case appelle `GroceryLiveNotifier.notify([...])` avec `changeOfList` (cocher, decocher : la liste touchee) ou `changeOfEveryList` (rayon ou produit commun : toutes les listes). Le signal ne porte que des identifiants.
- Les rayons et produits de depart (`STARTER_GROCERY_AISLES`, `domain/models/starter-grocery-aisles.ts`, la table de R9) viennent de la migration pour les couples deja formes et de `CreateStarterGroceryAislesUseCase` (idempotent : rien si le couple a un rayon, et personne n'est prevenu) pour les autres. La constante vit ici, comme `STARTER_OUTING_LABELS`, et non dans le shared kernel, qui ne porte ni donnees ni logique.
- Creer un produit (et sa ligne « il manque ») et supprimer un produit (et ses lignes) passent par `UnitOfWork.run`, une transaction.

## Tests

- `givenAisleOf(context, name, position)`, `givenProductOf(context, aisle, name)` et `givenMissing(context, kind, product)` posent l'etat (`__tests__/fixtures/groceries-test.fakes.ts`) ; `ctx.liveNotifier.changes` dit ce que les telephones ont recu ; `ctx.unitOfWork.runCount` prouve la transaction.
- `ctx.outbox.persistedEvents` (`GroceryOutboxInMemory`) garde ce que les trois repositories en memoire ecrivent dans `grocery_event` ; les evenements de chaque geste sont dans `grocery-events.use-case.spec.ts`.
- `VersionedSnapshots` (`__tests__/secondary/adapters/`) imite la version optimiste des deux tables ; `GroceryProductInMemoryRepository` refuse un nom reduit deja pris.
