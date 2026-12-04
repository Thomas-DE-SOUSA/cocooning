# .github

Automatisation GitHub de Cocooning. `workflows/release-images.yaml` construit les images de production (`migrate`, `api`, `web`) pour ARM a chaque push sur `main`, ou a la main (`workflow_dispatch`), et les pousse dans le paquet public `ghcr.io/thomas-de-sousa/cocooning`, sous les tags `<image>-<branche>` et `<image>-<sha>` (decision plateforme 0020). Pas encore de CI de PR : les controles tournent en local avant chaque commit.

## Consignes de code

- Chaque action est epinglee par son SHA, avec sa version en commentaire.
- Les images ne portent aucun secret : tout arrive a l'execution par `infrastructure/compose/.env`. Un `ARG` ou un `ENV` de build qui porterait un secret serait public dans le paquet.
- Le runner est `ubuntu-24.04-arm` : la VM Oracle est en `aarch64`, une image `amd64` n'y demarre pas.
- Une nouvelle image du compose prend sa ligne dans la matrice et son `image:` dans `infrastructure/compose/docker-compose.prod.yml`, dans le meme commit.

## Documentation a tenir a jour

- Relire toute page qui cite le fichier modifie : `rg -l 'release-images|ghcr.io' docs/ _knowledge/`.
- `docs/platform/runbooks/deployment/production.md` (deploiement).
- `docs/platform/decisions/0020-images-construites-sur-github.md`.
