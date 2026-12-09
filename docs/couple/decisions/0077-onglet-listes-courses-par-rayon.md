---
nature: produit
status: acceptée
date: 2026-12-09
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-09
validated-on: 2026-12-09
supersedes:
superseded-by:
premortem:
---

# 0077: L'onglet Listes revient, avec des courses rangées par rayon

## Contexte

L'onglet Listes de la [décision 0058](notes/0058-listes-sur-les-notes.md) faisait des courses et des tâches des notes à cocher. Il est caché depuis la [décision 0063](frontend/0063-onglet-wishlist.md), et aucune liste n'existe en production (vérifié le 2026-12-09). Le propriétaire a redemandé le 2026-12-09 un onglet pour les courses et les tâches :

- une liste commune et une liste à chacun (« moi pour chez moi et nous le chez nous ») ;
- des catégories de vrais rayons (conserves, féculents, viandes…) remplies de produits de tous les jours, qui rangent la liste ;
- un produit qui ne disparaît pas quand on le coche : « on barre tout, ça veut dire qu'on a tout ; demain il manque du déo, je décoche déo » ;
- des listes comme « Noël », communes ou à soi, écrites comme une note du début du projet (texte et cases) ;
- le direct, « indispensable ».

La maquette `Listes-courses` de la planche a été validée le même jour (« j'adore », « c'est parfait ») : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Listes-courses. Le propriétaire y a ajouté qu'un rayon se replie en le touchant, et qu'il veut une liste « Noël » et des courses déjà remplies dès l'arrivée de l'onglet.

## Décision

- **Un onglet Listes**, en deuxième place : Agenda, Listes, Dates, Wishlist, Messages. Il réunit deux cartes de courses, puis « Nos listes ».
- **Deux listes de courses, fixes** :
  - « Chez nous », commune au couple ;
  - « Chez moi », une par partenaire, que l'autre ne voit jamais.

  Elles existent dès que le couple est formé : on ne les crée ni ne les supprime.
- **Les courses ne sont plus des notes.** Un produit est rangé dans un rayon, et les rayons et les produits sont communs au couple. Chaque liste dit seulement, pour chaque produit, s'il manque ou si on l'a.
- **Barré, c'est « on l'a » ; décoché, c'est « il manque ».** Un produit ne quitte jamais la liste.
- **La liste est rangée par rayon**, dans l'ordre choisi pour le magasin.
  - Un rayon dit combien de produits il faut y acheter, ou « tout est là ».
  - Toucher son titre le replie ou le déplie.
  - Un segment « Tout / À acheter » ne garde que ce qui manque.
- **Ajouter un produit** :
  - en tapant, l'app propose les produits du couple ;
  - un produit qu'on a repasse en « Il manque » ;
  - un nouveau produit demande son nom et son rayon, et arrive en « Il manque ».
- **Des rayons et des produits de départ** : dix rayons et leurs produits de tous les jours, que le propriétaire corrige sur la PR des règles. Tous démarrent « on l'a » dans chaque liste.
- **Nos listes sont des notes** :
  - chaque liste est une note à cases, commune ou rien que pour moi, avec un titre et un emoji ;
  - elle s'ouvre dans l'éditeur des notes : du texte, des titres et des cases qui se barrent sur place ;
  - elle remplace la page de liste de la [décision 0059](frontend/0059-ecran-des-listes.md) et ses sections Courses et Tâches.
- **En direct** : sur « Chez nous » et dans une liste commune, les changements de l'autre arrivent tout de suite et l'app montre quand il est là.
- **Une liste « Noël » commune** est créée pour le couple du propriétaire à la mise en production. C'est une donnée, pas du code.

Choix proposés par Claude et retenus par le « go » du propriétaire sur cette décision, le 2026-12-09 :

- les produits sont communs au couple : un produit ajouté depuis « Chez moi » sera aussi proposé à l'autre (son nom seulement, jamais s'il me manque) ;
- un rayon où tout est là est replié à l'ouverture, et le choix de replier un rayon reste sur ce téléphone ;
- un rayon qui contient encore des produits ne se supprime pas ;
- supprimer un produit le retire des trois listes, après une confirmation ;
- deux produits du couple ne portent pas le même nom, sans compter majuscules et accents ;
- aucune notification au premier lot.

## Alternatives écartées

- **Les courses en notes à cocher** (décision 0058) : pas de rayons, pas de produits connus à proposer, et une ligne cochée descend au lieu de rester barrée à sa place.
- **Une seule liste de courses avec « pour moi » ou « pour nous » sur chaque produit** : on fait les courses pour un endroit à la fois.
- **Un catalogue de plusieurs centaines de produits** : personne ne le fait défiler. Dix rayons de base et les produits ajoutés par le couple suffisent.
- **Des rayons propres à chaque partenaire** : le propriétaire veut les mêmes rayons partout.
- **Garder la page de liste de la décision 0059 pour « Noël »** : elle n'écrit pas de texte, et le propriétaire veut une note.

## Conséquences

- Remplace le point 3 de la décision 0063 : l'onglet Listes revient.
- Remplace, pour les listes de notes, les sections Courses et Tâches de la décision 0058 et la page de liste de la décision 0059.
- Nouveau contexte des courses. Son nom, son modèle et la façon de faire le direct sont fixés par une décision technique à venir.
- [Règles des courses](../business-rules/groceries/rules.md) R1 à R10 et [glossaire des courses](../business-rules/groceries/glossary.md). Dans les [règles des listes](../business-rules/notes/rules/lists.md), R26, R27 et R28 sont modifiées ; R29, R30 et R31 sont remplacées.
- Le glossaire transverse et la règle du `CLAUDE.md` racine sur les listes changent : une liste de courses n'est plus une note.

## Risques

- Le direct des courses ne passe pas par le canal des notes : son coût est à mesurer dans la décision technique.
- Cinq onglets sur le Samsung : à essayer sur les deux téléphones.
