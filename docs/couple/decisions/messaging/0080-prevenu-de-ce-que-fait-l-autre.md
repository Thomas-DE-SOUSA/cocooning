---
nature: produit
status: acceptée
date: 2026-12-10
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-10
validated-on: 2026-12-10
supersedes:
superseded-by:
premortem:
---

# 0080: Prévenu de tout ce que mon âme sœur fait en commun

## Contexte

Aujourd'hui, peu de gestes de l'autre partenaire envoient une notification ([R10 des messages](../../business-rules/messaging/rules.md), [décision 0051](0051-relais-des-notifications.md)) :

- un mot ou une photo ;
- un événement ajouté à l'agenda ;
- une note partagée ;
- une envie mise de côté, remise ou retirée.

Le propriétaire a demandé le 2026-12-10 : « Je veux full notif quand mon âme sœur ajoute ou modifie un truc qui est en commun » (une envie ajoutée à la wishlist de l'autre ne prévient pas). Ses réponses aux questions de Claude, le même jour :

- le détail dans la notification ;
- les courses regroupées (« course a été modifiée ») ;
- le choix des catégories dans la gestion du compte ;
- les suppressions aussi.

Il a validé la maquette `Notifications-communes` de la planche (« ça me va ») : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Notifications-communes. Réponse à cette décision, le même jour : « allez go ».

## Décision

- **Tout geste de l'autre sur ce qui est commun me prévient** : ajouter, modifier, supprimer, cocher, « On l'a fait ». Le tableau R12 des [règles des notifications](../../business-rules/messaging/notifications.md) dit, catégorie par catégorie, quels gestes préviennent.
- **Avec le détail.** La notification nomme la chose : « Ton âme sœur a ajouté « Sac en cuir » à sa wishlist ». Le titre passe dans la notification chiffrée de bout en bout du Web Push, jamais dans les journaux. Mots flash et photos restent discrets, comme aujourd'hui.
- **Regroupé là où les gestes s'enchaînent** :
  - les courses de « Chez nous » font une seule notification quand l'autre a fini, après 2 minutes sans geste : « Chez nous a été modifiée », avec le nombre et les premiers produits ;
  - l'écriture dans une note ou une liste commune fait au plus une notification par heure et par note, quand l'autre a fini d'écrire ;
  - les autres gestes font une notification chacun.
- **Jamais ce qui est secret** :
  - les idées de cadeau ;
  - ce que l'autre met de côté pour moi ;
  - les dates, listes, notes, événements et tâches privés ;
  - son « Chez moi ».
- **Jamais mes propres gestes**, même faits depuis mon autre téléphone.
- **Six catégories, coupables une à une dans « Nous »** : Messages et photos, Agenda, Wishlist, Dates, Courses, Listes et notes. Le réglage vaut pour mon compte, donc pour tous mes téléphones. Tout est allumé au départ. L'invitation photo du jour et le rappel d'une tâche ne sont pas des gestes de l'autre : ils ne dépendent pas de ces réglages.
- **Toucher une notification ouvre l'écran de la chose** : l'envie, le date, le jour de l'agenda, la liste, « Chez nous ».

## Alternatives écartées

- **Une notification par geste, même pour les courses et l'écriture** : quinze notifications pour un passage au magasin.
- **Rester discret, sans le titre** : moins utile, et le propriétaire a choisi le détail.
- **Le réglage sur chaque téléphone** : le propriétaire veut un réglage du compte.
- **Ne pas prévenir des suppressions** : le propriétaire les veut aussi.

## Conséquences

- [Règles des notifications](../../business-rules/messaging/notifications.md) R12 à R18. R10 des messages change : seuls les mots et les photos restent sans contenu.
- Une décision technique suit : quels contextes publient quels événements, le regroupement dans le relais, le réglage stocké pour le compte, et la charge portant le titre.

## Risques

- Une notification avec le titre s'affiche sur l'écran verrouillé. Le téléphone peut masquer le contenu des notifications dans ses réglages.
- Le regroupement retarde les courses de 2 minutes, et l'écriture jusqu'à la fin de la frappe.
