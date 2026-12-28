---
last-verified: 2026-12-28
---

# Réduire les photos déjà gardées

Ce runbook réduit une fois, sur la VM, les photos gardées avant la [décision plateforme 0024](../../decisions/0024-photos-reduites-a-l-enregistrement.md) : au plus 1 280 pixels sur le grand côté, en JPEG de qualité 80, sans métadonnées. À lancer juste après la mise en production de la version qui réduit les photos à l'enregistrement.

Niveau de preuve : vérifié en E2E sur un dossier temporaire (`apps/couple/api/test/commands/shrink-photos.e2e-spec.ts`) et par les specs de `packages/server-infrastructure/src/storage/` ; pas encore lancé sur la VM.

## Quand l'utiliser

- Première mise en production de la version qui réduit les photos : les photos envoyées avant elle gardent leur poids d'origine (jusqu'à 8 Mo) et ralentissent l'onglet Dates et tout ce qui suit.
- Après la restauration d'une copie du dossier des fichiers faite avant cette version.

## Impact

Une photo lourde met des secondes à descendre sur le téléphone, et les autres requêtes attendent derrière elle. Rien d'autre ne change : chaque photo garde sa clé, la base n'est pas touchée.

## Diagnostic

Sur la VM, depuis `~/cocooning` :

1. `docker compose -f infrastructure/compose/docker-compose.prod.yml ps api` : le service est `healthy` et tourne sur la nouvelle version. Sinon, suivre d'abord le [runbook de mise en production](../deployment/production.md).
2. Mesurer le dossier des fichiers (volume `cocooning_files`) :

    ```sh
    docker compose -f infrastructure/compose/docker-compose.prod.yml exec api du -sh /data/files
    ```

## Résolution

1. Copier d'abord le dossier des fichiers, en gardant propriétaires et dates. La sauvegarde nocturne ne couvre que la base : cette copie est le seul retour arrière.

    ```sh
    mkdir -p ~/backups
    sudo cp -a "$(docker volume inspect -f '{{.Mountpoint}}' cocooning_files)" ~/backups/files-before-shrink-$(date +%F)
    ```

2. Lancer la commande `shrink-photos` ([décision plateforme 0016](../../decisions/0016-commandes-d-exploitation-dans-l-api.md)), sans argument, dans un conteneur jetable de l'image `api` :

    ```sh
    docker compose -f infrastructure/compose/docker-compose.prod.yml run --rm --no-deps \
      api node dist/commands/shrink-photos/main.js
    ```

    Elle parcourt `FILE_STORAGE_DIRECTORY`, lit le type de chaque fichier dans son `.meta.json`, et réduit sur place chaque photo (`image/*`) qui n'est pas déjà un JPEG dans les limites, une à la fois : la VM n'a qu'un processeur. Le fichier et son type (`image/jpeg`) sont réécrits sous la même clé.

3. Elle affiche `Photos shrunk: <n> shrunk, <n> already small, <n> unreadable; <octets> bytes before, <octets> bytes after` et rend `0`. Elle n'affiche jamais une clé ni un couple. `before` et `after` ne comptent que les photos réduites pendant ce passage.

Elle se relance sans risque : une photo déjà réduite est comptée `already small` et laissée telle quelle. Une photo `unreadable` est un fichier que `sharp` ne sait pas lire : elle reste telle qu'elle était, et s'affiche comme avant.

Codes de sortie (`echo $?` juste après) :

| Code | Sens                                                            | Message                                                 |
| ---- | --------------------------------------------------------------- | ------------------------------------------------------- |
| `0`  | Passage fait, même si des photos sont illisibles                | `Photos shrunk: …`                                      |
| `64` | Un argument a été donné                                         | `Usage: shrink-photos`                                  |
| `1`  | Panne : environnement invalide, disque plein, droits du dossier | `Unexpected failure: <classe>` ou `Invalid environment` |

## Vérification

- Relancer la commande : `0 shrunk`, le nombre `already small` du premier passage plus ses photos réduites.
- Relancer la mesure du diagnostic : le dossier a fondu (environ 55 Mo avant, quelques Mo attendus après).
- Dans la PWA, l'onglet Dates, une envie et le fil des messages montrent leurs photos, droites (l'orientation du téléphone est appliquée).

## Escalade

- Une photo s'affiche mal ou plus du tout : arrêter, puis remettre la copie de l'étape 1 à la place du volume (`sudo rsync -a --delete ~/backups/files-before-shrink-<date>/ "$(docker volume inspect -f '{{.Mountpoint}}' cocooning_files)/"`) et redémarrer `api`.
- `Unexpected failure` : lire `df -h` (disque plein) et les droits du volume (l'API écrit en utilisateur `node`). Les photos déjà réduites le restent ; relancer reprend les autres.
