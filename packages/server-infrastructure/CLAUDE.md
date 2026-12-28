# @cocooning/server-infrastructure

Plomberie NestJS et adaptateurs des ports du shared-kernel, sans aucun domaine. Sous-chemins :

- `nest` : `HttpExceptionFilter` (table code -> statut, decision 0020), `ZodValidationPipe`, `ZodException` (422), `ZodResponse(schema)` / `ZodResponseInterceptor`, `RequestIdMiddleware` et `getRequestId()`, `RequestTimingMiddleware` (une ligne `info` « Request finished » par requete : methode, motif de la route, statut, duree, decision plateforme 0023), `@Public()` / `IS_PUBLIC_KEY`.
- `logging` : `LoggerModule.forRoot({ level, pretty })` ou `forRootAsync({ inject, useFactory })` (l'API lit les options par `ConfigService`), `PinoLoggerAdapter` (port `Logger`, `requestId` ajoute a chaque ligne).
- `date-time` : `ClockModule` (port `DateTimeProvider`). `identifier` : `IdentifierModule`, `UuidV7GeneratorProvider` (port `UuidGenerator`). `crypto` : `CryptoModule`, `NodeSecureRandomGenerator` (port `SecureRandomGenerator`).
- `storage` : `StorageModule.forRootAsync({ inject, useFactory })` (global, port `FileStorage`, dossier racine passe par l'API, `Logger` du `LoggerModule` global), `LocalDiskFileStorage` (decision 0027) enroule dans `PhotoShrinkingFileStorage` (decision plateforme 0024 : chaque `image/*` passe par `shrinkPhoto`, 1 280 px au plus, JPEG qualite 80, orientation EXIF appliquee, blanc sous la transparence, sans metadonnees, type `image/jpeg` ; une photo illisible est gardee telle quelle avec un `warn` qui ne porte que la cle), `isShrunkPhoto`, `shrinkStoredPhotos(rootDirectory)` (photos deja gardees, pour la commande `shrink-photos` de l'API ; rend `StoredPhotosShrinkReport`), `FileStorageException`.
- `messaging` : `MessagingModule` (global, port `EventPublisher`), `InProcessEventPublisher` : publication apres commit dans le processus. Aucun abonne : il journalise chaque evenement par ses identifiants (jamais ses donnees), le relais de l'outbox du contexte `messaging` livre (decisions 0021 et 0051) ; un abonne qui notifierait doublerait chaque notification.

## A lire avant de commencer

Regles des adaptateurs :
@../../_knowledge/backend/adapters.md

Ports et primitives implementes ici :
@../../_knowledge/backend/shared-kernel.md

## Consignes de code

- Aucun import d'un domaine (`@cocooning/couple-*`) ni de Prisma : ESLint `boundaries` le bloque. Ce qui depend du schema va dans `@cocooning/couple-prisma`.
- Un adaptateur `extends` son port ; un module global (`@Global()`) fournit le port, jamais l'adaptateur (`provide: Port`).
- Le filtre ne connait aucun code : l'API lui passe sa table (`ExceptionStatusTable`) par `useFactory`. Un code absent de la table repond 500 et se logge en erreur avec son code.
- La reponse d'un controleur passe par `@UseInterceptors(ZodResponse(Schema))` : la valeur renvoyee est celle parsee par Zod, les champs non declares sont retires. Pas de `class-transformer` ni de `MapperHttpInterceptor` comme chez Malta : le schema Zod du contrat est la seule liste blanche.
- Pas de decorateur de pagination : un controleur valide sa query avec `@Query(new ZodValidationPipe(OffsetPaginationQuerySchema))`, le schema venant de `@cocooning/couple-contract/shared` (decision 0025).
- Aucune configuration lue ici : l'API passe les valeurs (niveau de log, dossier de stockage) depuis son `env.ts`.
- Modeles a copier : `src/storage/local-disk-file-storage.ts` (adaptateur), `src/date-time/clock.module.ts` (module global).

## Tests

- Une spec `*.spec.ts` a cote du fichier, style BDD. Les fakes viennent de `@cocooning/shared-kernel/testing` (mappe vers `src` dans `jest.config.mjs`).
- Le stockage disque se teste dans un dossier temporaire (`mkdtemp`), supprime apres chaque test.
- La reduction des photos se teste sur de vraies images creees par `sharp({ create })` (PNG avec transparence, JPEG avec orientation EXIF), un fichier qui n'est pas une photo et des octets illisibles.

## Pieges

- NestJS reste en 11 et `uuid` en 11 : les versions suivantes sont en ESM pur (decision plateforme 0011).
- `sharp` (catalogue `images`) charge un binaire precompile (`@img/sharp-*`, glibc) sans script d'installation : `allowBuilds` le garde a `false`, l'image `bookworm-slim` de l'API le lit. Une image Alpine (musl) demanderait `@img/sharp-linuxmusl-*`.
- Le type de la photo servie par l'API est lu sur les octets gardes (`detectInstantPhotoContentType`, dans les mappers `to*PhotoFileView` des contextes), jamais sur le `.meta.json` : une photo envoyee en PNG puis reduite repart en `image/jpeg`.
- Sous Jest, une erreur systeme Node (`ENOENT`) vient d'un autre realm : `instanceof Error` est faux, tester `code` sur l'objet.
- `instanceof BaseException` donne un `BaseException<any>` refuse par le lint type : utiliser `isBaseException()`.
- `Logger` est fourni en `Scope.TRANSIENT` : chaque classe a son adaptateur et son `setContext`. Ne pas le passer en singleton.
- `RequestTimingMiddleware` ecoute `close` (pas `finish`, qui manque une requete coupee par le telephone) dans `AsyncResource.bind`, sinon la ligne perd le `requestId` ; il n'ecrit que `request.route.path` (motif pose par Express), jamais l'adresse ni la query. Sous E2E, `DeterministicDateTimeProvider` donne `durationMs: 0`.
- Reportes : `tracing/` et `telemetry/` (D21, phase 6). Pas d'abonne en processus de `InProcessEventPublisher` : le relais de l'outbox lit les tables (decision 0051). La sante vit dans l'API (`apps/couple/api/src/health/`) : elle interroge Prisma, interdit ici.

## Commandes

- `pnpm --filter @cocooning/server-infrastructure test`
- `pnpm --filter @cocooning/server-infrastructure check-types`
- `pnpm --filter @cocooning/server-infrastructure lint`
- `pnpm --filter @cocooning/server-infrastructure build`

## Documentation a tenir a jour

- Tout changement : relire chaque page qui cite le fichier ou la classe modifies, trouvee avec `rg -l '<NomDeClasse>|<chemin/du/fichier>' docs/ _knowledge/ CLAUDE.md`.
- Filtre et table de statuts : `docs/couple/decisions/0020-statut-http-des-exceptions.md`, `docs/architecture/conventions.md` (section « Erreurs et HTTP »).
- Pagination : `docs/couple/decisions/0025-pagination.md`.
- Stockage : `docs/couple/decisions/0027-stockage-des-photos.md`, `docs/platform/decisions/0024-photos-reduites-a-l-enregistrement.md`, `docs/platform/runbooks/storage/photo-shrinking.md`.
- Adaptateur ajoute ou renomme : `_knowledge/backend/shared-kernel.md` (tables des ports) et ce fichier.
