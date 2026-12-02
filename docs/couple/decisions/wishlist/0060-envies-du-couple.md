---
nature: produit
status: acceptée
date: 2026-12-02
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-02
validated-on: 2026-12-02
supersedes:
superseded-by:
premortem:
---

# 0060: Les envies, des fiches que l'autre peut offrir en secret

## Contexte

La [décision 0058](../notes/0058-listes-sur-les-notes.md) ouvre l'onglet Listes avec trois sections et renvoie les envies à un second lot : chacun a sa liste, vue par l'autre, qui peut dire « Je m'en occupe » sans que le propriétaire le voie. Ce secret empêche d'en faire une note partagée. La [décision 0015](../0015-enrichissement-des-envies.md) pose que les envies sont celles du couple, complétées ensuite. Le propriétaire a précisé le besoin le 2026-12-02 : des fiches avec photo plutôt que du texte, une priorité, une vue de ce qu'on compte offrir, et la possibilité de mettre une envie de côté quand on compte se l'acheter. Les maquettes `Envies` et `Envies-de-cote` ont été validées : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP.

## Décision

- **Où** : la section « Envies » de l'onglet Listes, avec trois vues : « Mes envies », « Ses envies », « À offrir ».
- **Une envie est une fiche** : photo, titre, prix, étiquette, niveau d'envie, en grille de deux colonnes. La toucher ouvre son détail : taille, pointure, couleur, note, lien « Voir sur le site ». Seul le titre est obligatoire.
- **Nouvelle envie** : une feuille avec photo, lien, titre, prix, taille, pointure, niveau, étiquette et note. Le bouton « Remplir » lit la page du lien (titre, image, prix quand la page les donne), gratuitement, sans IA.
- **Niveau d'envie**, en cœurs : « Coup de cœur » (♥♥♥), « Très envie » (♥♥), « Petite envie » (♥). Les grilles trient par niveau, puis la plus récente d'abord.
- **Étiquettes** (« Vêtements », « Déco », « Sport ») communes au couple, une couleur parmi les huit de l'agenda, pour filtrer sa liste ou celle de l'autre.
- **« Je m'en occupe »** : sur une envie de l'autre, je la prends pour la lui offrir. L'autre ne le voit jamais, ni sur sa liste ni ailleurs.
- **« À offrir »** : les envies de l'autre que j'ai prises, avec ce qui reste à acheter, le total, le lien du site, et une case « Acheté » que l'autre ne voit pas non plus.
- **Mettre de côté** : par un appui long sur mon envie, je la mets de côté parce que je compte me l'acheter. L'autre la voit grisée et ne peut plus la prendre. S'il l'avait prise, elle reste grisée dans son « À offrir » et il reçoit « Ton âme sœur a mis de côté un cadeau que tu comptais offrir ». Moi, je ne sais pas qu'il l'avait prise.
- **Remettre dans mes envies** : si je ne me l'achète pas, un appui long la rend disponible, sans rien recréer. S'il l'avait prise, il la retrouve normale dans « À offrir » et reçoit « Un cadeau que tu comptais offrir est de nouveau disponible ».
- **Seul l'auteur** modifie, met de côté, remet ou supprime son envie. Une envie offerte reste jusqu'à ce que son auteur la retire.

Réponse du propriétaire après les maquettes, le 2026-12-02 : « go on peut produire ça c'est parfait j'ai tout ce que j'ai besoin ».

Choix proposés par Claude et retenus avec ce « go » : la section dans l'onglet Listes plutôt qu'un sixième onglet ; une étiquette ou aucune par envie, comme un événement d'agenda ; la case « Acheté » ; la notification au retour d'une envie mise de côté ; supprimer une envie que l'autre a prise et pas encore achetée le prévient (« Ton âme sœur a retiré un cadeau que tu comptais offrir »), sinon elle disparaît sans bruit.

## Alternatives écartées

- **Une note partagée** : le « Je m'en occupe » y serait visible des deux.
- **Supprimer l'envie qu'on compte s'acheter** : l'autre perd sa trace et il faut la recréer si on change d'avis.
- **Barrer et proposer de retirer une envie mise de côté dans « À offrir »** : le propriétaire veut qu'elle y reste, grisée, en attendant.
- **Un sixième onglet** : la barre devient trop serrée sur le Samsung.

## Conséquences

- Un nouveau contexte `wishlist` ; règles R1 à R12 dans [les règles des envies](../../business-rules/wishlist/rules.md), [glossaire des envies](../../business-rules/wishlist/glossary.md), glossaire transverse et carte des contextes mis à jour.
- Lots : serveur (avec sa décision technique : modèle du secret, photo, lecture du lien), client, écran, release.

## Risques

- La lecture d'un lien dépend de la page de la boutique : certaines ne donnent ni image ni prix, et la fiche se remplit alors à la main.
- Le secret tient au serveur : une erreur de filtre montrerait « Je m'en occupe » au propriétaire. Chaque route est testée depuis les deux partenaires.
