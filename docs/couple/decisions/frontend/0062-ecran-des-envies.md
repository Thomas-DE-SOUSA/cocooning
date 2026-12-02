---
nature: technique
status: acceptée
date: 2026-12-02
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-02
validated-on: 2026-12-02
supersedes:
superseded-by:
premortem:
---

# 0062: L'écran des envies, un module web `wishlist` monté par la route de l'onglet Listes

## Contexte

Les [décisions 0060](../wishlist/0060-envies-du-couple.md) et [0061](../wishlist/0061-modele-des-envies.md) posent les envies et leur modèle ; le serveur et le client sont mergés. Les maquettes `Envies` et `Envies-de-cote` ont été validées le 2026-12-02. L'écran doit vivre dans la troisième section de l'onglet Listes, que le module web `notes` affiche aujourd'hui ([décision 0059](0059-ecran-des-listes.md), point 8), sans qu'un module importe l'intérieur d'un autre ([décision 0011](0011-pwa-rangee-par-fonctionnalite.md)). Il demande aussi un appui long, que le module `messaging` avait écarté comme peu fiable dans une PWA iOS.

## Décision

1. **Un module web `wishlist`**, sur le Feature Module Pattern comme `agenda`. La route `src/app/(tabs)/lists/page.tsx` lit `?section=` : pour Courses et Tâches elle monte le module `notes` ; pour Envies elle pose `ListSectionTabs` (exporté par `notes`) au-dessus de `WishlistContainer` (exporté par `wishlist`). Seule la route connaît les deux modules. Le module `notes` ne garde rien des envies (plus d'étape « Envies »).
2. **Les routes** : `/lists?section=WISHES&view=` (`MINE` par défaut, `PARTNER`, `GIFTS`), et la page d'une envie `/lists/wishes/:wishId` (`WebRouterEnum.WISH`), sous la barre d'onglets, « Listes » active. Le segment fixe `wishes` passe avant `/lists/:noteId`. La page lit à chaque vue la liste montrée, les claims (pour « À offrir · N ») et les étiquettes ; le filtre par étiquette reste dans le navigateur (R6).
3. **La photo** passe par le route handler `/api/wishes/:wishId/photo` (`WebRouterEnum.WISH_PHOTO_FILE`), comme la photo instantanée : même réponse (`toPhotoFileResponse`, `src/shared/application/photo-file/`, désormais partagée par les deux), `Cache-Control: private, no-store`, réseau seul dans le service worker (`isCouplePhotoRequest`). L'adresse porte `?v=<photoId>` : une nouvelle photo a une nouvelle adresse. L'envoi passe par une server action en `FormData`, sous la limite de 11 Mo déjà posée dans `next.config.ts`.
4. **« Remplir »** préremplit titre et prix ; l'image trouvée n'est pas affichée dans la feuille (le navigateur la demanderait à la boutique) : la feuille dit « Photo trouvée sur la page » et l'API la télécharge après l'enregistrement de la fiche (R3). Un refus de l'image laisse la fiche enregistrée, avec le toast « Envie enregistrée, photo introuvable ».
5. **Appui long** sur une de mes cartes : `useLongPress` (500 ms immobile, abandonné au-delà de 10 px de mouvement, `pointercancel` ou sortie du doigt ; le clic qui suit est avalé ; `contextmenu`, sélection et aperçu de lien de l'iPhone coupés par `select-none` et `-webkit-touch-callout: none`). Il ouvre la feuille « Mettre de côté » / « Remettre dans mes envies », « Modifier », « Supprimer ». Le même choix est visible sur la page de l'envie, pour le clavier, un lecteur d'écran, ou si l'appui long échoue sur un téléphone.
6. **Étiquettes** : créées depuis la feuille d'une envie, dans une feuille imbriquée (`DrawerNested`, [décision 0057](0057-ecran-pour-qui-et-etiquettes.md)). Les renommer ou les supprimer attend une carte dans « Nous », comme celles de l'agenda : pas dans ce lot.

Réponse du propriétaire à la PR #57, le 2026-12-02 : « go ».

## Alternatives écartées

- **Le module `notes` qui importe le module `wishlist`** : interdit par la décision 0011 ; la route est le seul endroit qui compose deux modules.
- **Les envies dans le module `notes`** : une envie n'est pas une note (décision 0061).
- **La vue en état client plutôt qu'en `?view=`** : l'adresse ne dirait pas la liste ouverte et le retour depuis une envie perdrait « Ses envies ».
- **Seulement un bouton « ⋯ » sur chaque carte** : la maquette validée demande l'appui long ; la page de l'envie suffit comme chemin visible.
- **Afficher l'image trouvée par son adresse** : la boutique verrait qui regarde (décision 0061).

## Conséquences

- [Front de la PWA](../../architecture/frontend/index.md), [règles des envies](../../business-rules/wishlist/rules.md) (lignes « Dans le code » de la PWA), `apps/couple/web/src/modules/wishlist/CLAUDE.md`.
- Le champ « Couleur » de la fiche, absent de la maquette de la feuille mais présent dans son détail, est ajouté sous Prix, Taille, Pointure.

## Risques

- L'appui long n'est vu qu'en jsdom : à essayer sur l'iPhone (aperçu de lien, sélection) et le Samsung (menu du navigateur).
- Le clavier de l'iPhone dans la feuille longue d'une envie et dans la feuille imbriquée d'une étiquette : à essayer.
