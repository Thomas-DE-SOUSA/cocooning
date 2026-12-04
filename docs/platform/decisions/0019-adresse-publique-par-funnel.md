---
nature: technique
status: acceptée
date: 2026-12-04
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-04
validated-on: 2026-12-04
supersedes:
superseded-by:
premortem:
---

# 0019: L'adresse de Cocooning s'ouvre à internet par Tailscale Funnel

## Contexte

Depuis la [décision plateforme 0015](0015-production-sur-la-vm-oracle.md), seuls les appareils du tailnet atteignent `https://cocooning.<tailnet>.ts.net`. Le propriétaire trouve trop pénible d'activer Tailscale sur les téléphones avant d'ouvrir l'app (2026-12-03) et veut s'en passer. Le HTTPS reste exigé par la PWA : installation, service worker, Web Push, appareil photo.

L'écran de connexion devient la seule porte : la [décision 0064](../../couple/decisions/authentication/0064-cinq-essais-par-adresse.md) limite d'abord les essais de connexion à cinq par adresse en quinze minutes.

## Décision

- `tailscale serve` garde la même configuration (`infrastructure/compose/tailscale/serve.json`) et l'ouvre à internet par Funnel (`AllowFunnel` sur le port 443). L'adresse ne change pas.
- La politique d'accès du tailnet donne l'attribut `funnel` au nœud `cocooning` ; le propriétaire l'ajoute dans la console Tailscale.
- Rien d'autre ne s'ouvre : aucun port sur la VM, l'API reste joignable seulement par le web et par `/collab`, qui demande le cookie de session. `ssh cadence` reste dans le tailnet.
- Les messages d'erreur de la PWA ne demandent plus de vérifier Tailscale.

## Alternatives écartées

- **Un nom de domaine à soi, Caddy et Let's Encrypt** : un domaine payant, les ports 80 et 443 ouverts sur Oracle, et une nouvelle adresse : la PWA à réinstaller et les notifications à réactiver sur les deux téléphones.
- **Cloudflare Tunnel** : demande aussi un domaine géré par Cloudflare, et Cloudflare lirait tout le trafic en clair.
- **Garder Tailscale sur les téléphones** : le plus fermé, mais le couple ne veut plus l'activer.

## Conséquences

- Les téléphones n'ont plus besoin de l'app Tailscale ; la PWA installée, ses cookies et ses abonnements aux notifications restent valables, puisque l'adresse ne change pas.
- Le [runbook de mise en production](../runbooks/deployment/production.md) ajoute l'attribut `funnel` et vérifie l'adresse depuis un appareil hors du tailnet.
- La [décision 0019 du couple](../../couple/decisions/0019-authentification-locale.md) comptait sur Tailscale pour limiter qui peut utiliser une session volée : ce n'est plus vrai, la déconnexion (R5) reste le seul recours.

## Risques

- Des robots trouveront l'adresse : les noms `ts.net` à certificat public sont visibles dans les journaux de certificats. Ils ne voient que l'écran de connexion ; la limite d'essais les arrête.
- Une faille de Next.js ou de l'API devient exploitable depuis internet : tenir les dépendances à jour compte davantage.
- Funnel a des limites de débit fixées par Tailscale ; elles suffisent à deux personnes, photos de 10 Mo comprises.
