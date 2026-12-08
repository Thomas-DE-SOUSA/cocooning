# Module authentication de l'API

Adaptateurs du contexte `authentication` : trois controleurs (`primary/controllers/`, `POST` et `DELETE ApiRouterEnum.ACCOUNT_SESSION_*`, `PUT ApiRouterEnum.ACCOUNT_PASSWORD_CHANGE`), le mapper `toSignInResponse` (`primary/mappers/`, qui rend aussi la nouvelle session du changement de mot de passe), `AccountPrismaRepository` (`secondary/repositories/`, verrou optimiste, index `account_email_address_key` traduit en `AUTHENTICATION_ACCOUNT_ALREADY_EXISTS`), `Argon2PasswordHasher`, `JwtSessionTokenSigner` et `InMemorySignInAttemptLimiter` (`secondary/providers/`, R7, decision 0064), le fragment `env.ts` (`AUTH_JWT_SECRET`, `AUTH_SESSION_TTL_DAYS`). Les use cases sont construits par `authenticationUseCase()` (`authentication-use-case.factory.ts`), exporte par le barrel pour la commande `create-account` (`src/commands/`), seul fournisseur de `CreateAccountUseCase`. `SessionGuard` (global, `APP_GUARD` de `AppModule`) lit le cookie et appelle `ResolveSessionUseCase` (decision 0034) ; `@CurrentPartner()` donne le `PartnerContext` au controleur.

Contexte metier :
@../../../../../../packages/couple/server-business-logic/src/authentication/CLAUDE.md

Pieges propres au module :

- `jsonwebtoken` lit `Date.now()` : `JwtSessionTokenSigner` signe avec `noTimestamp` et verifie avec `clockTimestamp` tire de `DateTimeProvider`. Il accepte un jeton sans `exp` comme eternel : `SessionTokenPayloadSchema` exige `sub`, `ver` et `exp`.
- `Argon2PasswordHasher.matches(password, null)` verifie contre un faux hachage au meme cout (R3) : ne jamais court-circuiter ce cas.
- `InMemorySignInAttemptLimiter` garde les essais dans la memoire du processus : un E2E qui epuise les essais d'une adresse demarre sa propre app (`test/authentication/sign-in-attempt-limit.e2e-spec.ts`, essais de connexion et mots de passe actuels faux du changement, R8).
- `argon2` s'installe sans script de build (binaires precompiles, `allowBuilds: false`).
- `AuthenticationModule` exporte `AuthenticationServiceModule` : sans lui, `AppModule` ne peut pas construire `SessionGuard`.

Modeles a copier : `test/authentication/` (E2E : `AuthenticationTestApp`, garde, adaptateur par `app.get(AccountRepository)` sur des lignes posees par `createTestAccount`).
