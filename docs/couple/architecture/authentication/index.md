# Comptes et connexion

Cette page décrit comment le contexte `authentication` est construit : ses couches, ses ports et ses use cases. À lire avant de modifier le code de `packages/couple/server-business-logic/src/authentication/` ou de `apps/couple/api/src/modules/authentication/`.

## Rôle et limites

`authentication` garde les deux comptes du couple : adresse e-mail, mot de passe haché, version de session. Il crée un compte, ouvre une session, retrouve le partenaire d'un jeton, ferme les sessions d'un partenaire et change son mot de passe. Il ne connaît pas le couple : un compte existe avant lui ([décision 0033](../../decisions/authentication/0033-authentication-hors-du-couple.md)), et les autres contextes ne reçoivent que le `userId`.

L'API expose la connexion, la déconnexion et le changement de mot de passe, et son garde de session passe par `ResolveSessionUseCase` à chaque requête ([décision 0034](../../decisions/0034-session-revocable.md)). Aucun endpoint ne crée de compte (R6) : `CreateAccountUseCase` a pour seul adaptateur primaire la commande `create-account`, lancée par le propriétaire sur la VM ([décision plateforme 0016](../../../platform/decisions/0016-commandes-d-exploitation-dans-l-api.md), [runbook des comptes](../../infrastructure/runbooks/authentication/accounts.md)).

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `Account` | Agrégat : adresse, hachage, version de session (voir [l'agrégat](aggregate.md)) | `domain/models/account.aggregate.ts` |
| `AccountId`, `EmailAddress` | Value objects : identité UUID v7 (le `userId` du partenaire), adresse normalisée | `domain/value-objects/` |
| `SessionClaims` | Contenu d'un jeton : `userId`, `sessionVersion`, `expiresAt` | `domain/models/account.aggregate.type.ts` |
| `AuthenticationException` | Exception du contexte, codes de `AuthenticationExceptionCodeEnum` ; levée aussi par le garde de session de l'API | `domain/exceptions/`, `packages/couple/contract/src/authentication/exceptions/exception-codes.ts` |
| `AccountRepository` | Port : `save`, `findById`, `findByEmailAddress` | `domain/ports/account.repository.ts` |
| `PasswordHasher` | Port : `hash`, `matches` (Argon2id côté API) | `domain/ports/password-hasher.ts` |
| `SessionTokenSigner` | Port : `sign`, `verify` (JWT HS256 côté API) | `domain/ports/session-token-signer.ts` |
| `AuthenticationPreconditionService` | Domain service : adresse libre (R1), compte des identifiants (R3), compte d'un partenaire par son mot de passe actuel (`loadAccountByPassword`, R8), compte d'une session (R5), compte d'un partenaire | `domain/services/authentication-precondition.service.ts` |
| `PasswordPolicyValidator` | Contrôles statiques : longueur du mot de passe (R2), nouveau mot de passe différent de l'actuel (R8) | `domain/services/password-policy.validator.ts` |
| `CreateAccountUseCase`, `SignInUseCase`, `ResolveSessionUseCase` | Use cases `execute(command)`, sans contexte | `application/use-cases/` |
| `SignOutUseCase` | Use case `execute(context)`, avec le `PartnerContext` du partenaire connecté | `application/use-cases/sign-out.use-case.ts` |
| `ChangePasswordUseCase` | Use case `execute(context, command)` : mot de passe actuel et nouveau ; rend une `SessionView` comme la connexion (R8) | `application/use-cases/change-password.use-case.ts` |
| `SignInRequestSchema`, `SignInResponseSchema`, `ChangePasswordRequestSchema`, `ChangePasswordResponseSchema`, `SESSION_COOKIE_NAME` | Contrat HTTP de la connexion et du changement de mot de passe, partagé par l'API et la PWA : identifiants et mots de passe aux bornes brutes, jeton et échéance rendus au serveur Next (la réponse du changement est celle de la connexion), nom du cookie | `packages/couple/contract/src/authentication/` |
| Table `account` | Persistance de l'agrégat, sans `couple_id` ni outbox (voir [les tables](tables.md)) | `packages/couple/prisma/prisma/models/authentication-account.prisma` |
| `toAccountView`, `toSessionView` | Vues rendues : compte créé (`userId`, adresse) ; session ouverte (`userId`, jeton, échéance) | `application/mappers/` |
| `SignInController`, `SignOutController`, `ChangePasswordController` | `POST ApiRouterEnum.ACCOUNT_SESSION_OPEN` (public, `200`, `SignInResponseSchema`), `DELETE ApiRouterEnum.ACCOUNT_SESSION_CLOSE` (`204`) et `PUT ApiRouterEnum.ACCOUNT_PASSWORD_CHANGE` (`/authentication/password`, session requise, `200`, `ChangePasswordResponseSchema` : la nouvelle session, que le serveur Next pose dans le cookie comme à la connexion) | `apps/couple/api/src/modules/authentication/primary/controllers/` |
| Écrans de connexion et de déconnexion | Formulaire, server action qui pose le cookie de session, bouton « Se déconnecter » qui ferme les sessions puis retire le cookie, `proxy.ts` (voir [le front de la PWA](../frontend/index.md)) | `apps/couple/web/src/modules/authentication/`, `apps/couple/web/src/proxy.ts` |
| `SessionGuard` | Garde global de l'API : lit le cookie `cocooning_session`, appelle `ResolveSessionUseCase`, attache le `PartnerContext` | `apps/couple/api/src/modules/authentication/session.guard.ts` |
| `AccountPrismaRepository` | Adaptateur de `AccountRepository` : verrou optimiste sur `version`, index `account_email_address_key` traduit en `AUTHENTICATION_ACCOUNT_ALREADY_EXISTS` | `apps/couple/api/src/modules/authentication/secondary/repositories/` |
| `SignInAttemptLimiter` | Port : `admit`, `forget` (R7, décision 0064) | `domain/ports/sign-in-attempt-limiter.ts` |
| `Argon2PasswordHasher`, `JwtSessionTokenSigner`, `InMemorySignInAttemptLimiter` | Adaptateurs : Argon2id (faux hachage au même coût pour une adresse inconnue) ; JWT HS256 aux claims `sub`, `ver`, `exp`, vérifié à l'heure de `DateTimeProvider` ; essais de connexion gardés en mémoire, oubliés au redémarrage | `apps/couple/api/src/modules/authentication/secondary/providers/` |
| `CreateAccountCommandModule`, `runCreateAccountCommand` | Commande `create-account` : contexte Nest sans HTTP sur `AuthenticationSecondaryModule`, seul fournisseur de `CreateAccountUseCase` ; adresse en argument, mot de passe lu deux fois sans écho, codes de sortie `0`, `64`, `65`, `1` | `apps/couple/api/src/commands/create-account/` |
| `createSignInFormSchema`, `SignInUseCase`, `createChangePasswordFormSchema`, `ChangePasswordUseCase`, `ApiAuthenticationGateway`, `createAuthenticationModule` | Côté PWA : formulaire de connexion aux bornes brutes du contrat, use case appelé par la server action de connexion, gateway qui envoie `POST ApiRouterEnum.ACCOUNT_SESSION_OPEN` ; formulaire du changement de mot de passe (R8 : nouveau confirmé, R2, différent de l'actuel), use case qui n'envoie que l'actuel et le nouveau, `PUT ApiRouterEnum.ACCOUNT_PASSWORD_CHANGE` avec la session (voir [le front](../frontend/index.md)) | `packages/couple/client-business-logic/src/authentication/`, `packages/couple/client-infrastructure/src/shared/authentication/` |

Les chemins sans préfixe partent de `packages/couple/server-business-logic/src/authentication/`. La durée d'une session vient de `AUTH_SESSION_TTL_DAYS` (`90`), lue au démarrage par la fabrique des use cases.

## Flux principal

Se connecter (`SignInUseCase`) :

1. `loadAccountByCredentials` normalise l'adresse et la présente à `SignInAttemptLimiter.admit`, qui compte l'essai et refuse le sixième en quinze minutes par `AUTHENTICATION_TOO_MANY_ATTEMPTS` (R7) ; il cherche ensuite le compte, puis vérifie toujours un mot de passe, contre le hachage du compte ou contre `null` ; un échec répond `AUTHENTICATION_CREDENTIALS_INVALID` (R3), une réussite efface les essais de l'adresse (`forget`).
2. `Account.openSession(now, sessionLifetimeInDays)` donne le contenu du jeton, échéance comprise (R4).
3. `SessionTokenSigner.sign` signe le jeton ; `toSessionView` le rend avec son échéance.

Résoudre une session (`ResolveSessionUseCase`) : `SessionTokenSigner.verify` refuse un jeton faux ou expiré, puis `Account.acceptsSession` refuse un jeton d'un autre compte ou d'une version de session dépassée (R5) ; tout refus répond `AUTHENTICATION_SESSION_INVALID`.

Se déconnecter (`SignOutUseCase`) : `Account.revokeSessions` augmente la version de session, puis `AccountRepository.save` l'écrit.

Changer son mot de passe (`ChangePasswordUseCase`, R8) :

1. `PasswordPolicyValidator.ensureAcceptable` (R2) puis `ensureChanged` contrôlent le nouveau mot de passe, avant tout essai compté.
2. `loadAccountByPassword` charge le compte du partenaire connecté, puis passe son adresse et le mot de passe actuel à `loadAccountByCredentials` : même limite d'essais (R7), même refus `AUTHENTICATION_CREDENTIALS_INVALID` qu'une connexion (R3).
3. `PasswordHasher.hash`, puis `Account.changePassword` : nouveau hachage, version de session + 1 ; `AccountRepository.save` l'écrit.
4. `Account.openSession` et `SessionTokenSigner.sign` ouvrent une session à la nouvelle version, rendue comme à la connexion : ce téléphone reste connecté, les autres ne le sont plus.

## Points d'attention

- **Recherches sans `coupleId`.** `findById` et `findByEmailAddress` sont, avec les deux de `pairing`, les seules exceptions du dépôt à la règle 27 de `_knowledge/core.md` (décision 0033). Chacune répond au plus un compte : la clé primaire, et l'index unique sur l'adresse des comptes actifs.
- **Pas d'événement de domaine.** Aucun contexte ne réagit encore à un compte ou à une session : ni événement ni outbox (écart 001 du [registre](../../gaps/authentication.md)).
- **Secrets.** Ni le mot de passe, ni son hachage, ni le jeton ne vont dans un log ou une exception (`core.md` règles 30 et 33).
- Les tests de use case s'appuient sur `AccountInMemoryRepository` (version, adresse unique), `FakePasswordHasher` (qui garde la liste des hachages vérifiés) `FakeSessionTokenSigner` (qui refuse un jeton qu'il n'a pas signé ou dont l'échéance est passée) et `FakeSignInAttemptLimiter` (qui refuse les adresses bloquées par le test et garde les adresses admises et oubliées).

## Décisions liées

- [Décision 0019](../../decisions/0019-authentification-locale.md) : authentification locale, deux comptes
- [Décision 0032](../../decisions/authentication/0032-regles-du-compte-et-de-la-session.md) : règles du compte et de la session
- [Décision 0033](../../decisions/authentication/0033-authentication-hors-du-couple.md) : le contexte travaille hors du couple
- [Décision 0034](../../decisions/0034-session-revocable.md) : session révocable, cookie posé par la PWA
