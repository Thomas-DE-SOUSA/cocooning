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

# 0082: Une seule carte « Notifications » et un bouton Urgence qui fait vibrer le téléphone de l'autre

## Contexte

Depuis les releases #129 et #131, « Nous » a deux cartes : « Notifications sur ce téléphone » ([R11 des messages](../../business-rules/messaging/rules.md)) et « Me prévenir quand ton âme sœur… » ([R18](../../business-rules/messaging/notifications.md)). Le propriétaire, le 2026-12-10 : « deux en un tu ne penses pas ? », et « j'aimerais ajouter un bouton urgent pour tester qui fait vibrer le téléphone de mon âme sœur ».

Ses réponses aux questions de Claude, le même jour :

- le bouton s'appelle « Urgence » ;
- la notification dit « Votre âme sœur a besoin de vous » et fait vibrer le téléphone ;
- dix secondes entre deux appuis (« on n'est pas des enfants ») ;
- le reste des propositions de Claude lui convient (« assez d'accord »).

Il a validé la maquette `Notifications-urgence` de la planche (« c'est good je valide ») : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Notifications-urgence.

## Décision

- **Une seule carte « Notifications » dans « Nous »**, en trois parties :
  - « Sur ce téléphone » : l'interrupteur de R11 ;
  - « Me prévenir quand ton âme sœur… » : les six catégories de R18, sans leur phrase d'aide ;
  - le bouton « 🚨 Urgence », en bas, avec une phrase qui dit ce qu'il fait.
- **Le bouton Urgence** envoie tout de suite une notification à tous les téléphones de l'autre : « 🚨 Urgence : Votre âme sœur a besoin de vous. »
  - Il passe même si l'autre a coupé toutes ses catégories : c'est un appel, pas un geste sur le commun.
  - Pas de confirmation : un seul toucher.
  - Celui qui appuie voit « Urgence envoyée, partie vers N téléphones de ton âme sœur », ou qu'aucun téléphone de l'autre n'est abonné. Le bouton sert donc aussi de test.
  - Après un appui, le bouton attend dix secondes, avec le décompte, sur tous mes téléphones.
  - Toucher la notification ouvre l'onglet Messages.
  - L'urgence ne s'écrit pas dans le fil des messages.
- **La vibration** :
  - Android : une vibration longue et répétée, et la notification reste affichée jusqu'au toucher ;
  - iPhone : une app web ne peut pas forcer la vibration ; la notification vibre comme les autres, et rien ne passe en silencieux ou en mode Concentration. Le propriétaire le sait.

## Alternatives écartées

- **Une confirmation avant l'envoi** : elle ralentit l'appel, et le bouton est en bas de « Nous ».
- **Une minute entre deux appuis** : trop long pour le propriétaire.
- **Respecter les catégories coupées** : le bouton perdrait son sens.
- **Une app native pour passer le silencieux de l'iPhone** : écartée (P1, D10).

## Conséquences

- [Règles des notifications](../../business-rules/messaging/notifications.md) : R18 parle de la carte « Notifications », R19 et R20 décrivent l'urgence.
- Une décision technique suit : envoi direct sans l'outbox, limite de dix secondes, vibration du service worker.

## Risques

- Sur iPhone en silencieux, l'urgence passe inaperçue jusqu'à ce que l'écran s'allume.
- Un appui par erreur prévient l'autre pour rien ; il n'y a pas de retrait.
