# Authentication

La connexion, la deconnexion et le changement de mot de passe d'un partenaire depuis la PWA (decision 0073) : les formulaires, le port de la gateway et les use cases appeles par les server actions.

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/authentication/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/authentication/rules.md

Architecture front :
@../../../../../docs/couple/architecture/frontend/index.md

## Consignes de code

- `createSignInFormSchema(t)` reprend les bornes brutes de `SignInRequestSchema` (`@cocooning/couple-shared-kernel/limits`) : ni forme d'adresse, ni longueur minimale du mot de passe (R2, R3). Cles `form.<champ>.errors.<type>` (decision 0031).
- `AuthenticationGateway.signIn(request)` ne prend que la requete du contrat : ni adresse IP ni User-Agent du navigateur (decision 0064, `core-frontend.md` regle 13).
- `SignOutUseCase` : l'API ferme les sessions de tous les appareils (decision 0034) ; un refus `UNAUTHORIZED` compte comme une session deja fermee (`ok(null)`), tout autre echec remonte.
- `SignInUseCase` rend la `SignInResponse` du contrat, jeton compris : seule la server action la lit, pour poser le cookie (decision 0034). Jamais de jeton dans un view model, un log ou un composant client.
- `createChangePasswordFormSchema(t)` (R8) : mot de passe actuel aux bornes brutes de la connexion (`form.currentPassword.errors.{required,tooLong}`, R3), nouveau de `PASSWORD_MIN_LENGTH` a `PASSWORD_MAX_LENGTH` (`form.newPassword.errors.{tooShort,tooLong}`, R2) et different de l'actuel (`form.newPassword.errors.unchanged`), confirmation egale au nouveau (`form.newPasswordConfirmation.errors.mismatch`). L'API reverifie tout (`AUTHENTICATION_PASSWORD_TOO_WEAK`, `AUTHENTICATION_PASSWORD_UNCHANGED`).
- `AuthenticationGateway.changePassword(request)` agit pour le partenaire connecte (decision 0036). `ChangePasswordUseCase` n'envoie que `currentPassword` et `newPassword`, jamais la confirmation, et rend la `ChangePasswordResponse` du contrat : la nouvelle session de ce telephone, jeton compris, que seule la server action lit pour reposer le cookie ; les autres sessions sont fermees par l'API.

## Tests

- `FakeAuthenticationGateway` (sous-chemin `@cocooning/couple-client-business-logic/testing`, aussi pour les specs de la PWA) : journal `calls`, `givenRefusal(error)` (connexion), `givenSignOutRefusal(error)`, `givenPasswordChangeRefusal(error)`, `givenSession(session)` (aussi rendue par `changePassword`), session `A_SESSION` par defaut.
