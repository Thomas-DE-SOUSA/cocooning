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

# 0020: Les images de production se construisent sur GitHub, la VM les télécharge

## Contexte

Depuis la [décision plateforme 0015](0015-production-sur-la-vm-oracle.md), la VM construit elle-même les images (`docker compose up -d --build`). Un déploiement dure 12 à 15 minutes, pendant lesquelles le build occupe la mémoire et les processeurs que Cadence et Cocooning partagent, et remplit le disque d'étapes intermédiaires. Le propriétaire veut des déploiements plus courts (2026-12-04).

## Décision

- Le workflow `.github/workflows/release-images.yaml` construit les images `migrate`, `api` et `web` à chaque push sur `main` (et à la main, `workflow_dispatch`), sur un runner ARM de GitHub (`ubuntu-24.04-arm`, gratuit pour un dépôt public), avec le cache de build de GitHub Actions.
- Elles vont dans un seul paquet public du GitHub Container Registry, `ghcr.io/thomas-de-sousa/cocooning`, sous les tags `<image>-<branche>` (`api-main`) et `<image>-<sha>`.
- Le compose de production nomme ces images (`image:`) et garde son `build:` : une mise à jour est `pull` puis `up -d` ; `up -d --build` reste le secours sur la VM.
- Le paquet est public : le code l'est déjà, et la VM le télécharge sans jeton. Les images ne portent aucun secret, tout arrive à l'exécution par `infrastructure/compose/.env`.

## Alternatives écartées

- **Garder le build sur la VM avec un meilleur cache** : le premier gain est faible tant que `pnpm install` et les builds Next.js et Nest tournent sur la petite VM ARM.
- **Paquet privé et jeton de lecture sur la VM** : un secret de plus à créer, ranger et renouveler, pour cacher des images dont le code source est public.
- **Déploiement automatique par GitHub Actions (SSH vers la VM)** : il faudrait ouvrir la VM à GitHub ou mettre une clé Tailscale dans les secrets du dépôt ; le déploiement reste lancé à la main, après le « go » du propriétaire.
- **Runner `amd64` avec émulation ARM (QEMU)** : plusieurs fois plus lent que le runner ARM.

## Conséquences

- Sur la VM, une mise à jour ne fait plus que télécharger et redémarrer : une à deux minutes, après les 5 à 10 minutes du workflow, qui ne pèsent plus sur la VM.
- Le [runbook de mise en production](../runbooks/deployment/production.md) attend le workflow, puis `pull` et `up -d`.
- `.github/CLAUDE.md` porte les consignes du workflow (actions épinglées par SHA, aucun secret dans une image, runner ARM).
- Le premier paquet poussé par GitHub est privé : le propriétaire le rend public une fois (Package settings, Change visibility).

## Risques

- Une panne de GitHub Actions ou du registre bloque le déploiement rapide : `up -d --build` sur la VM reste possible.
- Un secret ajouté un jour en `ARG` ou `ENV` de build serait publié dans le paquet : `.github/CLAUDE.md` l'interdit.
- Le tag `<image>-main` est remplacé à chaque release ; revenir en arrière passe par le tag `<image>-<sha>` de la release précédente.
