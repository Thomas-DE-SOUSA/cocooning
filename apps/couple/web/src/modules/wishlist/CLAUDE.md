# Wishlist

Le partenaire voit la photo d'une envie, la sienne ou celle de son ame soeur, servie par la PWA sans jamais passer par un cache (decisions 0060, 0061).

## A lire avant de commencer

Glossaire :
@../../../../../../docs/couple/business-rules/wishlist/glossary.md

Regles metier :
@../../../../../../docs/couple/business-rules/wishlist/rules.md

Architecture front (chemin d'une lecture, session, erreurs) :
@../../../../../../docs/couple/architecture/frontend/index.md

## Consignes de code

- Photo (R2) : le route handler `src/app/api/wishes/[wishId]/photo/route.ts` (`WebRouterEnum.WISH_PHOTO_FILE`) lit `loadWishPhotoFile` (`services/load-wish-photo-file.service.ts`, `readWishPhotoFile` revalide l'identifiant par `WishParamsRequestSchema`) et repond par `toPhotoFileResponse` de `src/shared/application/photo-file/` : `Cache-Control: private, no-store`, 404 sur tout refus, 401 sur une session refusee. Le service worker la laisse au reseau (`isCouplePhotoRequest`).
- `wishlistModule()` (`services/wishlist-module.factory.ts`) construit le module a chaque appel avec `getSessionToken`, jamais a l'import.
