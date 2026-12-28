---
nature: technique
status: acceptée
date: 2026-12-28
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-28 (« oui » à la réduction des photos)
validated-on: 2026-12-28
supersedes:
superseded-by:
premortem:
---

# 0024: Les photos sont réduites à l'enregistrement

## Contexte

Le 2026-12-28, le propriétaire trouve l'onglet Listes « super long ». Les journaux des temps de réponse ([décision plateforme 0023](0023-temps-de-reponse-dans-les-journaux.md)) montrent que le serveur prépare la page en 0,06 s, mais qu'elle arrive au téléphone 14 secondes plus tard : juste avant, l'onglet Dates a demandé les photos de onze dates, et la dernière a mis 32 secondes à descendre. Les photos sont gardées telles qu'elles arrivent ([décision 0027](../../couple/decisions/0027-stockage-des-photos.md)) : sur la VM, 39 photos (29 JPEG, 8 PNG, 2 WebP), jusqu'à 8 Mo chacune, servies sans cache. Une visite de Dates télécharge 20 à 30 Mo, et tout ce qui suit attend derrière.

Claude a proposé de réduire les photos à l'enregistrement, et de réduire une fois celles déjà gardées ; le propriétaire a répondu « oui ».

## Décision

- **Toute photo est réduite avant d'être écrite** : au plus 1 280 pixels sur son grand côté (jamais agrandie), tournée selon son orientation, en JPEG de qualité 80, fond blanc sous une transparence. Les métadonnées (EXIF, dont la position GPS) ne sont pas gardées.
- **Un décorateur du port `FileStorage`** dans `server-infrastructure` le fait pour tous les contextes (messages, envies, idées de cadeau, dates, souvenirs) : `StorageModule` l'enroule autour de `LocalDiskFileStorage`. Le type de contenu écrit dans les métadonnées du fichier devient `image/jpeg`. Les contextes ne changent qu'en un point : le type d'une photo servie est lu sur ses octets gardés (`detectInstantPhotoContentType`), et non plus sur sa ligne, pour qu'une photo envoyée en PNG reparte en `image/jpeg`.
- **Bibliothèque** : `sharp` (libvips), dans le catalogue de `pnpm-workspace.yaml`, binaire précompilé pour Linux ARM (image `bookworm-slim` de l'API).
- **Une photo que `sharp` ne sait pas lire** est gardée telle quelle, avec un avertissement dans le journal (la clé, jamais le contenu).
- **Les photos déjà gardées** sont réduites une fois par une commande de l'API, `shrink-photos`, lancée sur la VM après la release, après une copie du dossier des fichiers ; elle dit combien de fichiers elle a réduits et le poids gagné.

## Alternatives écartées

- **Une vignette en plus de la photo réduite** : les grilles iraient encore plus vite, mais chaque contexte, chaque route de l'API et du web devrait demander une taille. À reprendre si les grilles restent lentes après la réduction.
- **Réduire sur le téléphone avant l'envoi** : chaque écran d'envoi à changer, et les photos tirées d'un lien (« Remplir ») ne passent pas par le téléphone.
- **Réduire à la lecture** : le processeur de la VM, seul, recalculerait chaque photo à chaque visite.
- **WebP ou AVIF** : plus légers, mais le JPEG s'affiche partout et se partage sans surprise.

## Conséquences

- Une photo de 8 Mo pèse environ 200 à 400 Ko : une visite de Dates passe d'environ 25 Mo à 3 Mo.
- Les photos gardent leur clé : aucune migration de la base.
- `docs/platform/runbooks/` décrit la commande et la copie du dossier avant.

## Risques

- `sharp` apporte un binaire natif : vérifié dans l'image ARM de l'API avant la release.
- La réduction prend un peu de processeur à chaque envoi de photo, sur une VM à un seul processeur : quelques centaines de millisecondes par photo.
