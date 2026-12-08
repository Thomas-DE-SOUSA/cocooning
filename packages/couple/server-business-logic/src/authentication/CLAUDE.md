# Authentication

Les deux comptes du couple : un partenaire se connecte avec son adresse e-mail et son mot de passe, recoit une session de 90 jours, peut fermer toutes ses sessions et changer son mot de passe.

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/authentication/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/authentication/rules.md

Architecture :
@../../../../../docs/couple/architecture/authentication/aggregate.md

## Consignes de code

- Les use cases d'avant toute identite (`CreateAccountUseCase`, `SignInUseCase`, `ResolveSessionUseCase`) ont la signature `execute(command)` ; `SignOutUseCase` recoit `PartnerContext`, `ChangePasswordUseCase` `execute(context, command)` (decision 0033).
- Mot de passe, hachage et jeton sont des secrets : jamais dans une exception, un log ou une vue autre que `SessionView`.
- Un refus de connexion repond toujours `AUTHENTICATION_CREDENTIALS_INVALID`, apres une verification de mot de passe, meme pour une adresse inconnue (R3) ; le sixieme essai d'une adresse en quinze minutes repond `AUTHENTICATION_TOO_MANY_ATTEMPTS` sans verifier le mot de passe (R7).
- Changer son mot de passe verifie l'actuel par `loadAccountByPassword`, le chemin de la connexion (R3, R7) ; les controles du nouveau (R2, `ensureChanged`) passent avant, sans compter d'essai (R8).
- Tout refus d'une session repond `AUTHENTICATION_SESSION_INVALID`, quelle que soit la cause.

## Tests

- `givenAccount(emailAddress)` (`__tests__/fixtures/authentication-test.context.ts`) pose un compte dont le mot de passe est `PASSWORD` ; `givenSessionOf(emailAddress)` ouvre une session par `SignInUseCase` et rend son jeton.
- `FakePasswordHasher.checkedHashes` prouve qu'une adresse inconnue fait verifier un hachage `null` (R3).
- `FakeSignInAttemptLimiter.block(emailAddress)` refuse une adresse (R7) ; `admittedEmailAddresses` et `forgottenEmailAddresses` prouvent la cle normalisee et l'oubli apres une connexion reussie.
- `FakeSessionTokenSigner` nomme ses jetons `session-token-1`, `session-token-2`... et refuse un jeton qu'il n'a pas signe ou dont l'echeance est passee.
