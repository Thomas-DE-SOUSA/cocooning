# Theme

Le partenaire choisit le theme de son telephone, « Auto », « Clair » ou « Sombre », dans la carte « Theme » de « Nous ». Module purement front : pas de contexte backend, l'API ne connait pas le choix.

## A lire avant de commencer

Decision du theme choisi sur le telephone :
@../../../../../../docs/couple/decisions/frontend/0072-theme-choisi-sur-le-telephone.md

Les deux facons d'entrer dans le sombre :
@../../../../../../docs/design/tokens.md

## Consignes de code

- Le module ne porte que la carte et l'ecriture du choix : `ThemeChoiceContainer` (monte par la page « Nous » avec le choix lu par `getThemePreference()`), `ThemeChoiceView` (`radiogroup` de trois options de 44 px, icones `Monitor`, `Sun`, `Moon`), `useThemeChoice` (gateway et callbacks injectes), trio `gateways/{ports,server-action,fake}/`.
- La lecture du choix et le theme effectif vivent dans `src/shared/application/theme/`, pas ici : le layout racine et la carte des dates (module `outings`) en ont besoin. `ThemePreferenceEnum`, le nom et la duree du cookie, `themePreferenceSchema` ne se recopient jamais.
- L'action `actions/theme-preference-choose.action.ts` ne fait que passer `cookies()` a `services/theme-preference-choice.service.ts` (`chooseThemePreference`), qui revalide la valeur par Zod et pose le cookie (`HttpOnly`, `SameSite=Lax`, `path=/`, un an).
- Apres un choix reussi, le container appelle `router.refresh()` : le layout racine relit le cookie et change `data-theme` et `themeColor` sans recharger l'app.

## Tests

- `FakeThemePreferenceGateway` (`gateways/fake/`) pour le hook ; le service se teste avec un pot de cookies ecrit a la main.
