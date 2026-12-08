---
nature: produit
status: acceptée
date: 2026-12-08
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-08
validated-on: 2026-12-08
supersedes:
superseded-by:
premortem:
---

# 0072: Le thème clair ou sombre se choisit sur chaque téléphone

## Contexte

Depuis la [décision plateforme 0017](../../../platform/decisions/0017-direction-artistique-lin-et-terre-cuite.md), la PWA est claire ou sombre selon le réglage du téléphone (`prefers-color-scheme`), sans choix dans l'app. Le propriétaire demande le 2026-12-08 de pouvoir changer le thème. Maquette `Nous-reglages` de la planche, avec une carte « Thème » compacte dans « Nous » (le propriétaire a écarté le nom « Apparence » et l'interrupteur « Mode sombre »), validée le même jour : « je valide ». https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Nous-reglages

## Décision

- **Une carte « Thème »** dans « Nous », après « Notre couple » : trois choix en un segment, « Auto », « Clair », « Sombre ». « Auto » suit le téléphone, comme aujourd'hui, et reste le choix par défaut.
- **Le choix vaut pour ce téléphone seulement** : il ne touche ni le compte ni l'autre partenaire, et l'API n'en sait rien. Il est gardé dans un cookie de la PWA (`SYSTEM`, `LIGHT` ou `DARK`, un an), posé par une server action, lu par le layout racine à chaque page.
- **Sans clignotement** : le layout racine pose `data-theme="light"` ou `data-theme="dark"` sur `<html>` quand le choix n'est pas « Auto ». Les tokens sombres de `packages/design-system/src/styles/globals.css` s'appliquent sous `:root[data-theme="dark"]` et, en « Auto », sous `@media (prefers-color-scheme: dark)` pour `:root:not([data-theme="light"])`. Les couleurs ne changent pas.
- **Tout suit le choix** : la couleur de la barre du téléphone (`themeColor` lu par `generateViewport`), la carte des dates (style clair ou sombre d'OpenFreeMap, [décision 0071](../outings/0071-carte-des-dates.md)) et tout ce qui lisait `prefers-color-scheme` dans le code.
- **Après un choix**, la page se relit (`router.refresh()`) : le nouveau thème s'applique tout de suite, sans recharger l'app.

## Alternatives écartées

- **Une carte « Apparence » avec une phrase d'aide** : refusée par le propriétaire.
- **Un interrupteur « Mode sombre »** ou **un bouton soleil et lune** : proposés, non retenus.
- **Le thème gardé dans le compte** : le même partenaire peut vouloir du sombre sur un téléphone et du clair sur un autre, et l'API n'a pas à le connaître.
- **`localStorage` seulement** : le serveur ne le lit pas, la page s'ouvrirait dans le mauvais thème avant de changer.

## Conséquences

- `docs/design/tokens.md` décrit les deux façons d'entrer dans le sombre.
- Les tests des vues ne dépendent pas du thème ; le choix et sa lecture se testent par leur presenter et leur service.

## Risques

- Un composant qui lirait encore `prefers-color-scheme` lui-même ignorerait le choix : chaque lecture passe par la même fonction du thème effectif.
