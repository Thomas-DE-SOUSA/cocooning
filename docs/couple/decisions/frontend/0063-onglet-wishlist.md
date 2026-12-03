---
nature: produit
status: acceptée
date: 2026-12-03
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-03
validated-on: 2026-12-03
supersedes:
superseded-by:
premortem:
---

# 0063: L'onglet Wishlist remplace l'onglet Listes, les listes sont cachées sans être supprimées

## Contexte

La [décision 0062](0062-ecran-des-envies.md) a mis les envies dans la troisième section de l'onglet Listes (Courses / Tâches / Envies). Après l'essai sur son Samsung, le propriétaire a demandé le 2026-12-03 : « pour le moment tu enlèves listes et tu remplaces par une nouvelle icône en bas Wishlist avec emoji cadeau comme ça on enlève déjà courses tâches et envies ». Sur le même écran, les trois vues « Mes envies », « Ses envies », « À offrir » défilaient de côté et le filtre par étiquette leur ressemblait ; le bouton d'ajout de la feuille était trop petit. Maquette validée : `Wishlist-onglet` de la planche.

## Décision

1. **Un onglet « Wishlist »** à la place de « Listes » dans la barre d'onglets, icône `Gift` de `lucide-react`, actif sur `/wishlist` et sur la page d'une envie. Le titre de l'écran est « Wishlist ».
2. **Les routes** : `/wishlist?view=` (`WebRouterEnum.WISHLIST`, `MINE` par défaut, `PARTNER`, `GIFTS`) et `/wishlist/:wishId` (`WebRouterEnum.WISH`) ; la photo garde `/api/wishes/:wishId/photo`. Les notifications des envies (`WISH_SET_ASIDE`, `WISH_AVAILABLE_AGAIN`, `WISH_WITHDRAWN`) ouvrent `/wishlist`.
3. **Courses et Tâches sont cachées, pas supprimées** : `/lists` et `/lists/:noteId` renvoient vers `/wishlist` (`redirect()` dans leur page). Le code des listes du module web `notes` (presenters, containers, vues, hooks, gateways, actions et leurs tests), celui du client et de l'API, les routes `NOTE_LISTS` et `NOTE_LIST` et les listes en base restent. Rouvrir l'onglet, c'est reprendre de git les deux pages d'avant cette décision et l'entrée de `TABS`.
4. **Les vues en un seul contrôle segmenté** de trois colonnes égales qui tient dans la largeur (segment de 40 px, choisi en couleur d'accent), comme les sections de l'ancien onglet Listes. **Le filtre en étiquettes** de 32 px (`rounded-sm`, 13 px), en pointillés quand elles ne sont pas choisies, pleines en couleur du texte quand elles le sont, sur une ligne qui défile sans barre ; leur zone de toucher atteint 44 px sans changer leur allure.
5. **Le bouton d'enregistrement de la feuille** (« Ajouter à mes envies », « Enregistrer ») pleine largeur, 56 px, dans un pied séparé par une bordure, hors de la zone qui défile.

Réponse du propriétaire à la PR #59, le 2026-12-03 : « go ».

## Alternatives écartées

- **Supprimer le code des listes** : le propriétaire dit « pour le moment » ; les listes et leurs données restent prêtes à revenir.
- **Garder `/lists/:noteId` ouvert** : la page d'une liste n'est plus atteinte que par son adresse et son retour mène à un onglet caché ; elle suit l'onglet.
- **Garder les envies sous `/lists`** : l'adresse dirait un onglet qui n'existe plus.
- **Faire suivre la feuille au clavier par `visualViewport`** : la feuille garde le réglage du `Drawer` du design system (poignée seule, pas de repositionnement) ; le pied est essayé d'abord sur le téléphone.

## Conséquences

- [Front de la PWA](../../architecture/frontend/index.md), [règles des envies](../../business-rules/wishlist/rules.md), [règles des listes](../../business-rules/notes/rules/lists.md), `apps/couple/web/CLAUDE.md`, `apps/couple/web/src/modules/wishlist/CLAUDE.md`, `apps/couple/web/src/modules/notes/CLAUDE.md`, `packages/couple/shared-kernel/CLAUDE.md`.
- La [décision 0062](0062-ecran-des-envies.md) garde le module `wishlist` ; seuls sa route et son onglet changent.

## Risques

- Sur l'iPhone, avec le clavier ouvert, le pied peut rester sous le clavier (Safari ne redimensionne pas la page) : à essayer ; sinon, une décision sur `visualViewport`.
- Une notification affichée avant la mise en production garde l'adresse `/lists` et ouvre l'accueil.
