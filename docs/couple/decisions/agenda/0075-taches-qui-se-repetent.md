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

# 0075: Des tâches qui se répètent tous les N jours dans l'agenda

## Contexte

Le 2026-12-08, le propriétaire demande de créer des tâches dans l'agenda, comme dans son agenda Gmail : un soin à donner un jour sur deux, un médicament un jour sur trois, pour ne pas oublier, avec qui doit les faire. Ses réponses aux questions du même jour : on coche une tâche faite, elle se répète tous les N jours, une notification rappelle à l'heure choisie, et elle est pour moi, toi ou nous deux. Maquette `Agenda-taches` de la planche, refaite trois fois puis validée (« ca me va ») : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Agenda-taches

## Décision

- **Créer** : le « + » de l'agenda ouvre la feuille habituelle avec en haut « Événement » ou « Tâche ». Une tâche a un titre, « Qui la fait » (Moi, Toi, Nous deux), « Rien que pour moi » (seulement avec « Moi »), « Se répète tous les N jours », « À partir du », « Jusqu'au » (facultatif, « Sans fin » par défaut) et « Me le rappeler » à une heure (facultatif). La feuille dit les trois prochaines fois.
- **Voir** : sous les événements du jour, une section « À faire » avec « N sur M » ; chaque tâche a un rond à cocher, son titre, qui la fait et « Tous les N jours · heure ». Dans le calendrier du mois, un petit rond vide marque les jours d'une tâche, à côté des points pleins des événements.
- **Cocher** : un toucher coche la tâche du jour (« Fait par toi à 8:12 »), un autre la décoche.
- **Une tâche pas cochée** reste dans « À faire » avec « Prévue hier » (ou le jour prévu) jusqu'à la prochaine fois prévue, puis laisse la place. La cocher demande « faite quand ? » : le jour prévu (un oubli de cocher, rien ne bouge) ou aujourd'hui (un vrai oubli : les fois suivantes repartent d'aujourd'hui, à N jours d'écart).
- **Modifier une tâche** s'applique à toutes les prochaines fois ; changer « À partir du » décale tout le reste. Les jours déjà cochés restent.
- **Le rappel** prévient à l'heure choisie, si la tâche du jour n'est pas cochée, la personne qui doit la faire (les deux pour « Nous deux »), avec le titre de la tâche.

## Alternatives écartées

- **Une grosse carte « Pas cochée hier » avec deux boutons** : jugée trop lourde par le propriétaire ; la question n'apparaît qu'au moment de cocher.
- **Reporter automatiquement une tâche oubliée** : une case oubliée ne veut pas dire une tâche oubliée.
- **Des répétitions par jours de la semaine** : écartées pour l'instant, « tous les N jours » couvre le besoin.
- **Pas de points dans le calendrier** : le propriétaire veut voir les jours de tâche.

## Conséquences

- Règles R15 à R21 de l'agenda ; décision technique 0076.
- Lots : serveur (tâches et coches), serveur (rappel), client, écran, release.

## Risques

- Le rappel affiche le titre sur l'écran verrouillé, alors que les autres notifications de l'app ne disent pas le contenu : c'est le but d'un rappel, et l'auteur choisit le titre.
