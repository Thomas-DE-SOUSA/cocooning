---
nature: technique
status: acceptée
date: 2026-12-04
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-04
validated-on: 2026-12-04
supersedes: 0043
superseded-by:
premortem:
---

# 0064: Cinq essais de connexion par adresse en quinze minutes

## Contexte

La [décision 0043](0043-le-tailnet-borne-les-essais-de-connexion.md) ne limitait pas les essais de connexion : seuls les appareils du tailnet atteignaient la PWA. Le propriétaire veut ouvrir l'app sans Tailscale sur les téléphones (2026-12-03) : l'adresse de production deviendra publique, et l'écran de connexion sera la seule porte. Un robot pourrait alors essayer des mots de passe sans fin. Cette limite vient avant l'ouverture.

L'API ne voit pas le navigateur : la connexion passe par une server action de la PWA, donc toutes les requêtes arrivent de la même adresse IP, celle du conteneur web. La clé de la limite ne peut pas être l'appareil.

## Décision

- **La clé est l'adresse e-mail saisie**, normalisée comme à la connexion (`EmailAddress.normalize`), qu'un compte la porte ou non.
- **Cinq essais en quinze minutes glissantes** par adresse (`SIGN_IN_ATTEMPT_LIMIT`, `SIGN_IN_ATTEMPT_WINDOW_MINUTES` de `@cocooning/couple-shared-kernel/limits`). Le sixième est refusé par `429` `AUTHENTICATION_TOO_MANY_ATTEMPTS`, **avant toute vérification du mot de passe**, même juste.
- **L'essai compte dès son arrivée**, avant le calcul Argon2 : des essais envoyés en même temps ne passent pas tous avant le premier refus.
- **Une connexion réussie efface les essais** de son adresse : quatre fautes de frappe suivies d'un bon mot de passe ne pèsent pas sur la suivante.
- Le port `SignInAttemptLimiter` (`admit`, `forget`) est servi par `InMemorySignInAttemptLimiter` dans l'API : une seule instance tourne, un redémarrage remet les compteurs à zéro.
- La PWA ne transmet toujours ni l'adresse IP ni le User-Agent (règle 13 de `core-frontend.md`).

## Alternatives écartées

- **Limiter par adresse IP** : l'API ne voit que le conteneur web ; il faudrait transmettre l'IP du navigateur depuis la server action et faire confiance à `x-forwarded-for`, que le client peut forger.
- **`@nestjs/throttler`** : il compte par IP, la même pour tous ici.
- **Verrouiller le compte en base jusqu'à un déblocage** : une colonne et une commande de déblocage pour deux comptes ; quinze minutes suffisent à rendre l'essai de mots de passe inutile.
- **Compter les essais dans Postgres** : survivrait à un redémarrage, mais une table et un nettoyage pour une seule instance de l'API.

## Conséquences

- La règle R7 entre dans [les règles du contexte](../../business-rules/authentication/rules.md) ; l'écart authentication 002 est clos par cette décision.
- L'écran de connexion affiche « Trop d'essais. Réessayez dans quinze minutes. »
- L'étape suivante, ouvrir l'adresse sans Tailscale (Funnel), part d'une décision de plateforme à part.

## Risques

- Quelqu'un qui connaît l'adresse d'un partenaire peut l'empêcher de se connecter quinze minutes de suite. Une session dure 90 jours (R4) : on se reconnecte rarement.
- Des essais sur des adresses toujours différentes ne sont pas bornés : chacun coûte un calcul Argon2 et peut ralentir l'API sans ouvrir de compte.
- La mémoire des essais grandit avec les adresses essayées pendant quinze minutes ; les adresses dont les essais sont tous passés sont oubliées à l'essai suivant.
