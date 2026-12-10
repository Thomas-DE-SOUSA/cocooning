---
nature: technique
status: acceptée
date: 2026-12-10
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-10
validated-on: 2026-12-10
supersedes:
superseded-by:
premortem:
---

# 0083: L'urgence, un envoi direct sans outbox, une limite en mémoire et une vibration du service worker

## Contexte

La [décision 0082](0082-bouton-urgence.md) et R19, R20 des [règles des notifications](../../business-rules/messaging/notifications.md) demandent :

- un envoi immédiat à tous les téléphones de l'autre ;
- le nombre de téléphones atteints, rendu à celui qui appuie ;
- dix secondes entre deux appuis d'un partenaire ;
- une vibration forte sur Android.

Le relais de l'outbox ([décision 0051](0051-relais-des-notifications.md)) tourne toutes les 5 secondes, et ne rend rien à l'auteur de l'événement.

## Décision

- **Un use case `SendUrgentAlertUseCase`** dans le contexte `messaging`, route `POST /urgent-alerts` (sans corps), réponse `{ deliveredCount }` :
  1. il vérifie que le couple est formé (R4 des messages) ;
  2. il demande la permission au port `UrgentAlertLimiter` (`admit(partnerId)`), sinon `URGENT_ALERT_TOO_SOON` (429) avec le nombre de secondes restantes ;
  3. il lit les abonnements de l'autre partenaire (`PushSubscriptionRepository`), sans lire ses réglages (R20) ;
  4. il envoie par `PushNotificationService`, qui gagne un envoi direct rendant le nombre d'envois réussis, et oublie les abonnements `GONE` (`PushSubscriptionRepository.forget`) comme pour le relais.
- **Pas d'outbox.** L'urgence n'est pas un fait à garder : rien ne s'écrit en base, et un envoi raté n'est pas rejoué. L'appelant voit le résultat tout de suite.
- **La limite** : `InMemoryUrgentAlertLimiter` dans l'API, comme le limiteur de la connexion ([décision 0064](../authentication/0064-cinq-essais-par-adresse.md)). Une seule instance tourne ; un redémarrage remet les compteurs à zéro. Le délai, `URGENT_ALERT_MIN_INTERVAL_MS` (10 secondes), est une constante du domaine.
- **La charge** : `{ kind: 'URGENT_ALERT', title: null, detail: null, path: '/messages' }`, genre ajouté à `PushNotificationKindEnum`, sans catégorie.
- **Le service worker** compose « Urgence », précédé d'une alarme, et « Votre âme sœur a besoin de vous. » (`push.json`), avec, pour ce genre seul :
  - `vibrate` : une suite longue (Android ; iOS l'ignore) ;
  - `requireInteraction: true` ;
  - `renotify: true` et un `tag` propre, pour que deux urgences vibrent deux fois.
- **Côté PWA**, module web `messaging` :
  - la carte « Notifications » réunit `PushNotificationsContainer`, `NotificationPreferencesContainer` et le bouton (`UrgentAlertContainer`) ;
  - le bouton appelle une server action, puis affiche le toast et le décompte de dix secondes ; un `URGENT_ALERT_TOO_SOON` reprend le décompte des secondes que l'API donne.
- **Lots** : serveur, client, écran (avec le service worker), release.

## Alternatives écartées

- **Passer par l'outbox** : jusqu'à 5 secondes de retard, et pas de nombre de téléphones à rendre.
- **Une table pour la limite** : une ligne écrite à chaque appui pour dix secondes de mémoire ; la mémoire suffit pour deux personnes.
- **La limite seulement dans l'écran** : mes deux téléphones pourraient appuyer chacun ; le serveur doit la tenir (core.md règle 28).

## Conséquences

- Aucune migration, aucune variable d'environnement.
- `MessagingExceptionCodeEnum` (contrat `messaging`) gagne `URGENT_ALERT_TOO_SOON`, avec son statut dans la table du filtre HTTP.
- Le contrat `messaging` gagne `UrgentAlertResponseSchema`, le routeur de l'API `URGENT_ALERT_SEND`.

## Risques

- Un envoi refusé par le service de push du téléphone donne `deliveredCount` 0 ; l'écran dit alors qu'aucun téléphone n'a été atteint.
