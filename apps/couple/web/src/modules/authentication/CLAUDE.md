# Authentication

Le partenaire se connecte avec son adresse e-mail et son mot de passe, change son mot de passe depuis "Nous" (R8) et se deconnecte de tous ses appareils ; la PWA garde sa session dans un cookie que le navigateur ne lit pas.

## A lire avant de commencer

Glossaire :
@../../../../../../docs/couple/business-rules/authentication/glossary.md

Regles metier :
@../../../../../../docs/couple/business-rules/authentication/rules.md

Architecture front (chemin d'un appel, session, erreurs) :
@../../../../../../docs/couple/architecture/frontend/index.md

## Consignes de code

- Module de reference de la PWA pour un formulaire (decision 0035) : `hooks/use-sign-in-form.ts` (react-hook-form, schema memoise sur `t`), `hooks/use-sign-in.ts` (gateway et callbacks injectes), trio `gateways/{ports,server-action,fake}/`, vue pure `ui/views/sign-in-form.view.tsx`.
- L'action `actions/authentication-sign-in.action.ts` ne fait que lire `headers()`, `cookies()` et la traduction du serveur : la logique va dans `services/sign-in-session.service.ts`, testable sans mock. Jamais de `redirect()` dans l'action (decision 0035).
- Deconnexion : `SignOutContainer` (exporte par le module, monte par les pages d'un partenaire connecte) ; `actions/authentication-sign-out.action.ts` delegue a `services/sign-out-session.service.ts` (`closeSignOutSession`) : `SignOutUseCase`, puis le cookie retire si l'API a ferme les sessions ou les refuse deja (`UNAUTHORIZED`). L'attribut `Secure` du cookie de connexion vient de `services/secure-cookie.service.ts` (`isSecureCookie(NODE_ENV)`). Un echec reseau garde la session et affiche un toast : les autres appareils resteraient connectes.
- Changement du mot de passe (R8, decision 0073) : `PasswordChangeContainer` (exporte par le module, monte dans la carte "Ce telephone" de "Nous" au-dessus de `SignOutContainer`) : bouton `PasswordChangeButtonView`, feuille `Drawer` remontee a vide a chaque ouverture (`key`), vue `PasswordChangeSheetView`, hook de composition `hooks/use-password-change-sheet.ts`. `actions/authentication-password-change.action.ts` delegue a `services/password-change-session.service.ts` (`renewPasswordChangeSession`) : `createChangePasswordFormSchema`, `ChangePasswordUseCase`, puis le cookie de la nouvelle session, sinon ce telephone serait deconnecte. Le cookie se construit par `toSessionCookie` de `services/session-cookie.service.ts`, commun a la connexion. `presenters/password-change-failure.presenter.ts` decide ou va un refus : sous le mot de passe actuel (`AUTHENTICATION_CREDENTIALS_INVALID`, un 401 qui n'est pas une session perdue), sous le nouveau (`AUTHENTICATION_PASSWORD_UNCHANGED`, `AUTHENTICATION_PASSWORD_TOO_WEAK`), vers la connexion (tout autre `UNAUTHORIZED`), sinon un toast.
- Le jeton de session ne quitte pas le serveur : l'action rend `Result<null, ApiError>`. `server-only` en tete de la fabrique et du service.
- Champs du formulaire : `autoComplete="username"` et `"current-password"` (`"new-password"` pour le nouveau mot de passe et sa confirmation), `inputMode="email"`, `autoCapitalize="none"`, sinon le trousseau du telephone ne remplit ni n'enregistre le mot de passe. `method="post"` sur le `<form>`.
- Un code d'erreur que la connexion peut recevoir a sa cle `apiErrors.<code>` dans `src/i18n/locales/fr/authentication/sign-in.json` ; celui du changement de mot de passe dans `password.json` (`PASSWORD_SCREEN_ERROR_CODES`).

## Tests

- `FakeAuthenticationCommandGateway` (`gateways/fake/`) pour les hooks ; `FakeAuthenticationGateway` de `@cocooning/couple-client-business-logic/testing` pour le service de session.
- La vue se teste par un harnais qui appelle `useSignInForm()` (ou `usePasswordChangeForm()`, dans un `Drawer open`) sous `WithI18n` (`src/testing/with-i18n.tsx`), avec `@testing-library/user-event`.
