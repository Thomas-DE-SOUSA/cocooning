---
nature: produit
status: acceptée
date: 2026-12-04
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-04
validated-on: 2026-12-04
supersedes:
superseded-by:
premortem:
---

# 0065: Notes cachées, « Nous » ouvert par un cœur en haut de chaque onglet

## Contexte

La barre d'onglets porte cinq entrées : Notes, Agenda, Wishlist, Messages, Nous ([décisions 0044](0044-navigation-par-onglets.md) et [0063](0063-onglet-wishlist.md)). L'onglet Dates arrive (D54) et la barre est pleine. Le propriétaire, le 2026-12-04 : « pour gagner de la place je voudrais voir où mettre Nous pour le décaler car ça m'agace, et Notes aussi pour le moment le cacher car je l'utilise pas ». Maquette `Navigation-allegee` de la planche, option A, acceptée le même jour (« Ça me va ») ; « go » à la PR #68.

## Décision

1. **La barre d'onglets garde Agenda, Wishlist et Messages.** Dates s'y ajoutera.
2. **« Nous » s'ouvre par un cœur rond en haut à droite** de chaque onglet (`CoupleShortcut`, `src/shared/ui/`), à côté du titre (`TabHeader`) ; dans l'agenda, après « Aujourd'hui ». La page `/couple` garde son contenu, sans onglet actif, avec un retour (`BackButton` : la page d'avant, ou l'agenda si elle a été ouverte en premier).
3. **L'app s'ouvre sur l'agenda** : `/` renvoie vers `/agenda` après les renvois du couple (connexion, couple à former).
4. **Les notes sont cachées, pas supprimées** : `/spaces/:space` et `/notes/:noteId` renvoient vers `/agenda`. Le code des notes (module web, client, API, édition à deux) et les notes en base restent. Une notification `NOTE_SHARED` ouvre `/`, donc l'agenda. Rouvrir les notes, c'est reprendre de git les trois pages d'avant cette décision (avec leurs `loading.tsx`) et l'entrée « Notes » de `TABS`.

## Alternatives écartées

- **Une carte « jours ensemble » en tête de l'agenda (option B de la maquette)** : « Nous » ne s'ouvrirait que depuis l'agenda, et la carte prend de la place au-dessus du calendrier.
- **Supprimer le code des notes** : le propriétaire dit « pour le moment », comme pour les listes.
- **Garder la page d'une note ouverte** : elle ne serait atteinte que par son adresse et son retour mènerait à un onglet caché.

## Conséquences

- [Front de la PWA](../../architecture/frontend/index.md), `apps/couple/web/CLAUDE.md`, `apps/couple/web/src/modules/notes/CLAUDE.md`.
- Les listes (décision 0063) et les dossiers IA, qui vivent dans les notes, restent cachés avec elles.
