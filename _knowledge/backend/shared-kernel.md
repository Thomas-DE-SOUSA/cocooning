# Shared Kernels: `@cocooning/shared-kernel` and `@cocooning/couple-shared-kernel`

Two shared kernels. `@cocooning/shared-kernel` (`packages/shared-kernel`) holds the domain-agnostic primitives, ports and exceptions, isomorphic (API and PWA). `@cocooning/couple-shared-kernel` (`packages/couple/shared-kernel`) holds what the couple server and PWA share: business enums and routes. Before creating any primitive, port, enum or base class: **check both first** (core.md rule 16).

No root export: import from a subpath. `@cocooning/shared-kernel/<domain|ports|exceptions|application|utils>`, test fakes from `@cocooning/shared-kernel/testing`. `@cocooning/couple-shared-kernel/<enums|routers|exceptions|limits>`.

---

## Domain primitives (`@cocooning/shared-kernel/domain`)

| Class | Purpose |
|---|---|
| `AggregateRoot` | Event buffer: protected `addDomainEvent()`, `getDomainEvents()` (frozen copy), `clearDomainEvents()`, `hasUncommittedEvents()`. No id, no props, no `apply()`: there is no event sourcing |
| `Entity` | Empty marker for child entities of an aggregate |
| `ValueObject<T>` | Frozen `props`, deep `equals()` (null-safe). Subclass recipe: `private` constructor, `super(props); Object.freeze(this);`, a validating factory (`create()`), a trusted rehydration factory (`from()` / `fromSnapshot()`), getters return defensive copies of `Date` |
| `Uuid` | Abstract base of identity VOs, UUID v7 (decision 0024). `Uuid.configure(generator)` once per process, `Uuid.isConfigured()`, `Uuid.resetForTests()`. Subclasses expose `generate()` (calls `Uuid.generateValue()`) and `from(value)` |
| `EventId` | Identity of a domain event, also the row id of its outbox entry |
| `DomainEventBase<TData>` | Base of every domain event: `eventId`, `eventName` (literal on the class, decision 0004), `aggregateId`, `context`, `data`, `occurredAt`. `occurredAt` is a constructor parameter, never `new Date()` (decision 0024) |
| `EntityMetadata` | Used by aggregates and child entities alike: `createdAt`, `updatedAt`, `deletedAt`; `recordUpdate(now)`, `recordDeletion(now)` return a new instance, the aggregate replaces its metadata (soft delete, `core-backend.md` rule 13) |
| `ExecutionContext` | `{ coupleId, userId }`, the first argument of every `execute()` (decision 0023) |
| `PartnerContext` | `{ userId }`, the first argument of the `pairing` use cases only, which run before a couple exists (decision 0029). Their events still carry a full `ExecutionContext` |
| `OffsetPaginationParams`, `CursorPaginationParams` | Offset page (`page` from `DEFAULT_PAGE` = 1, `pageSize` `DEFAULT_PAGE_SIZE` = 25, at most `MAX_PAGE_SIZE` = 100) and cursor (`cursor` or `null`, `limit`) (decision 0025) |
| `OffsetPage<T>`, `CursorPage<T>` | A page of results: `items` and `total`, or `items` and `nextCursor` |

`parseEnum(raw, Enum, label)` (`@cocooning/shared-kernel/utils`) turns a raw string read from the database into an `as const` enum value, or throws.

`isCalendarDay(value)` (`@cocooning/shared-kernel/utils`) tells a real day of the calendar written `YYYY-MM-DD` (`2021-02-29` is refused); `pairing` and `agenda` validate their days with it. `addDays(day, count)` and `daysBetween(from, to)` count days at midnight UTC, where a day always lasts 24 hours: the occurrences of an agenda task, on the API and on the phone (R15 of agenda), are computed with them.

`Result<TValue, TError>` with `ok(value)` and `fail(error)` (`@cocooning/shared-kernel/utils`) carries an outcome without throwing. The frontend packages return it from every gateway and use case; it lives here once so that `client-infrastructure`, which may not import a domain package, shares the same type as `couple/client-business-logic`.

---

## Ports (`@cocooning/shared-kernel/ports`)

One abstract class per folder under `src/ports/` (core.md rule 18).

| Port | Folder | Purpose |
|---|---|---|
| `DateTimeProvider` | `date-time` | Current instant. The only clock of business code |
| `UuidGenerator` | `uuid` | `generate()` and `isValid()`, behind `Uuid` |
| `SecureRandomGenerator` | `random` | Tokens, invitation codes, random photo prompt time (core.md rule 19) |
| `Logger` | `logging` | Structured logging, `setContext(name)` (core.md rules 32, 33) |
| `EventPublisher` | `messaging` | In-process publication of domain events after commit |
| `UnitOfWork` | `unit-of-work` | `run(work)`: one transaction around several writes |
| `FileStorage` | `storage` | Store, read, delete a file by key; keys start with the `coupleId` (decision 0027) |

Adapters live in `@cocooning/server-infrastructure`: `SystemDateTimeProvider` (`ClockModule`), `UuidV7GeneratorProvider` (`IdentifierModule`), `NodeSecureRandomGenerator` (`CryptoModule`), `PinoLoggerAdapter` (`LoggerModule`), `LocalDiskFileStorage` wrapped in `PhotoShrinkingFileStorage` (`StorageModule`, root directory passed by the API; every photo shrunk before it is written, platform decision 0024), `InProcessEventPublisher` (`MessagingModule`: no in-process subscriber, it logs each event by its ids; the outbox relay of `messaging` delivers, never a subscriber, which would notify twice, decision 0051). The `UnitOfWork` adapter is `PrismaUnitOfWork` (`@cocooning/couple-prisma/nest`).

**If a port exists here, use it.** Never recreate `DateTimeProvider` or `Logger` in a bounded context.

Not here, decided against (decisions 0021, 0026): `MessageQueue`, `AuditDispatcher`, an `IdGenerator` port, a permission model, `ActiveTenantGuard`.

---

## Application services (`@cocooning/shared-kernel/application`)

`EventPublishingService.publishAndClear(aggregates)` publishes the events of the given aggregates in process, after the transaction commits, then clears them. It **never marks an event published**: only the outbox relay does, after delivery (decision 0021, `core-backend.md` rule 21). A publication failure is logged, never thrown back to the caller.

---

## Exceptions (`@cocooning/shared-kernel/exceptions`)

`BaseException<TCode>` carries `code`, `message` and an optional `context` (bounds such as `min`, `max`), the same shape as the contract's error response. It carries **no HTTP status**: the status comes from the code → status table of the HTTP exception filter (decision 0020). Each bounded context extends it with its own exception and its own code enum (core.md rule 24). `isBaseException(error)` narrows an unknown error (prefer it to `instanceof`, which types the code as `any`). The kernel's own errors are `SharedKernelException` with `SharedKernelExceptionCodeEnum`.

---

## Test fakes (`@cocooning/shared-kernel/testing`)

Excluded from the build. Each one `extends` its port (decision 0001): `DeterministicDateTimeProvider`, `FakeUuidV7GeneratorProvider` (`00000000-0000-7000-8000-<12-digit counter>`), `FakeSecureRandomGenerator` (`willReturnIntegers()`), `FakeLoggerAdapter`, `FakeEventPublisherAdapter`, `InMemoryUnitOfWork`, `InMemoryFileStorage`.

---

## Couple shared kernel (`@cocooning/couple-shared-kernel`)

| Subpath | Contains |
|---|---|
| `enums` | Business enums shared by server and PWA, one file per enum, `as const` (decision 0002): `CouplePairingStatusEnum` (`PENDING`, `PAIRED`), `NoteVisibilityEnum` (`PRIVATE`, `SHARED`), `NoteSpaceEnum` (`SHARED`, `PRIVATE`), `FolderKindEnum` (`CLASSIC`, `SMART`), `NoteCardStatusEnum` (`PENDING`, `CHOOSING`, `FILLED`, `FAILED`, `LIMIT_REACHED`), `NoteListKindEnum` (`GROCERIES`, `TASKS`, the section of the Lists tab, R26 of notes), `CalendarEventVisibilityEnum` (`PRIVATE`, `SHARED`), `CalendarEventAudienceEnum` (`OWNER`, `PARTNER`, `BOTH`, relative to the author, R11 of agenda), `LabelColorEnum` (`SAGE`, `ROSE`, `TERRACOTTA`, `OCHRE`, `SLATE`, `PLUM`, `MINT`, `PEBBLE`, R12 of agenda and R6 of wishlist, decision 0061), `InstantPhotoContentTypeEnum` (`image/jpeg`, `image/png`, `image/webp`, `image/heic`, also the formats of a wish photo and of a date photo, decisions 0061 and 0069) with its reader `detectInstantPhotoContentType(bytes)` (the format from the first bytes, shared by `messaging`, `wishlist` and `outings`), `MessageFeedItemTypeEnum` (`FLASH_MESSAGE`, `INSTANT_PHOTO`), `WishDesireLevelEnum` (`HIGH`, `MEDIUM`, `LOW`, R4 of wishlist), `WishStatusEnum` (`AVAILABLE`, `SET_ASIDE`, R9 of wishlist), `OutingVisibilityEnum` (`SHARED`, `PRIVATE`), `OutingStatusEnum` (`PLANNED`, `DONE`), `OutingPriceRangeEnum` (`LOW`, `MEDIUM`, `HIGH`), `OutingLabelKindEnum` (`RESTAURANT`, `CUSTOM`), `OutingAreaKindEnum` (`PARIS_DISTRICT`, `AROUND_PARIS`, `FRANCE`, `WORLD`) (R1, R4, R5, R10, R12 of outings, decision 0069), `GroceryListKindEnum` (`MINE`, `PARTNER`, the home of who asks or of the other partner, R1 of groceries, decisions 0078 and 0087), `PushNotificationKindEnum` (`MESSAGE_RECEIVED`, `PHOTO_PROMPT_ISSUED`, `CALENDAR_EVENT_ADDED`, `CALENDAR_EVENT_EDITED`, `CALENDAR_EVENT_DELETED`, `CALENDAR_TASK_ADDED`, `CALENDAR_TASK_EDITED`, `CALENDAR_TASK_DELETED`, `CALENDAR_TASK_CHECKED`, `CALENDAR_TASK_REMINDER`, `NOTE_SHARED`, `NOTE_DELETED`, `NOTE_WRITTEN`, `WISH_ADDED`, `WISH_EDITED`, `WISH_DELETED`, `WISH_SET_ASIDE`, `WISH_AVAILABLE_AGAIN`, `WISH_WITHDRAWN`, `OUTING_ADDED`, `OUTING_EDITED`, `OUTING_DELETED`, `OUTING_DONE`, `OUTING_REVISITED`, `OUTING_MEMORY_EDITED`, `OUTING_PHOTO_ADDED`, `GROCERIES_HOME_CHANGED`, `GROCERIES_CATALOG_CHANGED`: the kind of a Web Push notification, one per common gesture or digest, first field of its payload `{ kind, title, detail, path }`, decisions 0075 and 0081), `NotificationCategoryEnum` (`MESSAGES`, `AGENDA`, `WISHLIST`, `OUTINGS`, `GROCERIES`, `NOTES`: the category of a notification, switched off per partner, R12 and R18 of messaging, decision 0081) |
| `limits` | Bounds that are both a domain invariant and a contract or form bound (`contracts.md` rule 11): `EMAIL_ADDRESS_MAX_LENGTH`, `PASSWORD_MIN_LENGTH`, `PASSWORD_MAX_LENGTH` (decision 0032), `INVITATION_CODE_ENTRY_MAX_LENGTH` (the typed invitation code, spaces included), `NOTE_TITLE_MAX_LENGTH` (decision 0039), `FOLDER_NAME_MAX_LENGTH` (decision 0052), `FOLDER_SUBJECT_MAX_LENGTH`, `CARD_TEMPLATE_MAX_FIELDS`, `CARD_FIELD_NAME_MAX_LENGTH`, `CARD_CANDIDATE_MAX_COUNT`, `NOTE_CARD_QUERY_MAX_LENGTH`, `NOTE_CARD_SOURCE_MAX_COUNT`, `CARD_FIELD_VALUE_MAX_LENGTH` (R17 to R22 of notes, decision 0054), `NOTE_LIST_EMOJI_MAX_LENGTH` (the emoji of a list in code points, R26 of notes, decision 0058), `CALENDAR_EVENT_TITLE_MAX_LENGTH`, `CALENDAR_EVENT_DESCRIPTION_MAX_LENGTH` (decision 0046), `CALENDAR_EVENT_RANGE_MAX_DAYS` (the widest day range of one agenda list), `CALENDAR_LABEL_NAME_MAX_LENGTH`, `CALENDAR_LABEL_MAX_COUNT` (R12 of agenda, decision 0056), `CALENDAR_TASK_INTERVAL_MIN_DAYS`, `CALENDAR_TASK_INTERVAL_MAX_DAYS`, `CALENDAR_TASK_COMPLETION_WINDOW_DAYS` (R15 of agenda, decision 0076), `FLASH_MESSAGE_TEXT_MAX_LENGTH`, `INSTANT_PHOTO_MAX_BYTES` (decision 0050), `PUSH_SUBSCRIPTION_ENDPOINT_MAX_LENGTH`, `PUSH_SUBSCRIPTION_KEY_MAX_LENGTH` (R11 of messaging), `URGENT_ALERT_MIN_INTERVAL_MS` (the wait between two urgent alerts, held by the API and counted down by the button, R20 of messaging, decision 0083), `WISH_TITLE_MAX_LENGTH`, `WISH_DETAIL_MAX_LENGTH`, `WISH_LINK_MAX_LENGTH`, `WISH_NOTE_MAX_LENGTH`, `WISH_PRICE_MAX_CENTS`, `WISH_LABEL_NAME_MAX_LENGTH`, `WISH_LABEL_MAX_COUNT` (R2 and R6 of wishlist, decision 0061), `OUTING_NAME_MAX_LENGTH`, `OUTING_ADDRESS_MAX_LENGTH`, `OUTING_CUISINE_MAX_LENGTH`, `OUTING_LINK_MAX_LENGTH`, `OUTING_NOTE_MAX_LENGTH`, `OUTING_FIXED_PRICE_MAX_CENTS`, `OUTING_MEMORY_NOTE_MAX_LENGTH`, `OUTING_LABEL_NAME_MAX_LENGTH`, `OUTING_LABEL_MAX_COUNT` (R3, R4, R7, R12 of outings, decision 0069), `OUTING_PLACE_QUERY_MIN_LENGTH`, `OUTING_PLACE_QUERY_MAX_LENGTH` (R9 of outings), `OUTING_LATITUDE_MAX_DEGREES`, `OUTING_LONGITUDE_MAX_DEGREES` (the position of a date, decision 0069), `GROCERY_AISLE_NAME_MAX_LENGTH`, `GROCERY_PRODUCT_NAME_MAX_LENGTH`, `GROCERY_AISLE_MAX_COUNT`, `GROCERY_PRODUCT_MAX_COUNT` (R6, R8 of groceries, decision 0078) |
| `routers` | `ApiRouterEnum` and `WebRouterEnum`, one route file per context (plus `HealthRouteEnum`, the public API health route; `AuthenticationRouteEnum` for `authentication`; `PairingRouteEnum` for `pairing`; `NotesRouteEnum` for `notes`; `AgendaRouteEnum` for `agenda`; `MessagingRouteEnum` for `messaging`; `WishlistRouteEnum` for `wishlist`; `OutingsRouteEnum` for `outings`; `GroceriesRouteEnum` for `groceries`; web: `AuthenticationRouteEnum` for the sign-in screen, `HomeRouteEnum`, `NotesRouteEnum` for the page of a note and a space of the notes (`/spaces/:space`, optional query `folderId`), `OfflineRouteEnum` for the offline fallback page of the service worker, `PairingRouteEnum` for the pairing screen and the "Nous" tab, `AgendaRouteEnum` for the agenda screen, `MessagingRouteEnum` for the messages screen and the photo file route of the PWA, `WishlistRouteEnum` for the Wishlist tab, `OutingsRouteEnum` for the Dates tab, the page of a date and the photo file routes of a date and of a memory, `GroceriesRouteEnum` for a grocery list, its aisles page and the live relay route of the PWA) spread into the enum and listed in `API_ROUTE_GROUPS` / `WEB_ROUTE_GROUPS`; a spec fails on a key declared by two groups or a group missing from the list. Never hardcode a route string |
| `exceptions` | `MissingExecutionContextException(missing)`, code `EXECUTION_CONTEXT_MISSING`: thrown by a guard service's `ensureRequiredContextPresent` when a field of `ExecutionContext` is missing |

---

## Rules

1. **Search before creating.** A VO, enum, port or service that belongs to a shared kernel is already there.
2. **Only truly shared concepts go here.** An enum used by one bounded context stays in its `domain/enums/`; it moves here when two contexts, or server and PWA, need it.
3. **No business logic.** Primitives and ports only. Rules, domain services and use cases stay in their bounded context.
4. **No runtime dependency.** `@cocooning/shared-kernel` depends on no package and no framework (core.md rule 17). The real UUID v7 generator (`UuidV7GeneratorProvider`) lives in `@cocooning/server-infrastructure/identifier`, the only package that depends on `uuid`.
5. **Add, don't modify.** A shared type is used everywhere: a breaking change updates every consumer in the same change.
