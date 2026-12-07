# Lecture d'un lien

Cette page décrit comment l'API lit une adresse donnée par le couple : la page de « Remplir » et l'image gardée pour la photo d'une envie. À lire avant de modifier `apps/couple/api/src/modules/wishlist/secondary/providers/` (`FetchWishLinkReader`), le dossier commun `apps/couple/api/src/web-reading/` (`GuardedFetch`, `PublicAddressGuard`, partagés avec les dates, [décision 0069](../../decisions/outings/0069-modele-des-dates.md)) ou le port `WishLinkReader`.

## Rôle et limites

Les pages lues par les dossiers IA viennent de SearXNG ([décision 0054](../../decisions/notes/0054-recherche-des-fiches-searxng-et-gemini.md)) ; ici l'adresse vient du couple, qui pourrait viser la VM, son réseau, le tailnet ou le réseau interne du compose. La [décision 0061](../../decisions/wishlist/0061-modele-des-envies.md) impose donc une garde à chaque redirection, une lecture bornée en taille et en temps, et aucune adresse dans les logs. La lecture se fait sans IA : seulement les données que la page déclare.

## Comment c'est construit

| Élément                       | Rôle                                                                                                                                                                                                                                                                             | Chemin                                                                                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WishLinkReader`              | Port : `preview(url)` (« Remplir », R3) et `readImage(url)` (l'image gardée)                                                                                                                                                                                                     | `packages/couple/server-business-logic/src/wishlist/domain/ports/wish-link-reader.ts`                                                                    |
| `FetchWishLinkReader`         | Adaptateur : page HTML lue au plus `WISH_LINK_PAGE_MAX_BYTES` (2 Mo, coupée au-delà : l'en-tête suffit), image au plus `INSTANT_PHOTO_MAX_BYTES` (refusée au-delà) ; une erreur réseau devient `WISH_LINK_UNREADABLE`, journalisée par l'opération et le type d'erreur seulement | `fetch-wish-link.reader.ts`                                                                                                                              |
| `fetchWishLinkReaderProvider` | Construit l'adaptateur avec `WEB_SEARCH_TIMEOUT_MS`, le délai des pages de la décision 0054, et `WISH_LINK_FAILURES`, les refus dans les codes des envies                                                                                                                        | `fetch-wish-link-reader.provider.ts`                                                                                                                     |
| `GuardedFetch`                | `fetch` avec `redirect: 'manual'` : chaque saut est vérifié par la garde, au plus `MAX_REDIRECTS` (5) redirections, un seul délai pour toute la lecture, corps lu morceau par morceau (`readBoundedBody`)                                                                        | `web-reading/guarded-fetch.ts`, `web-reading/bounded-body.ts`                                                                                            |
| `PublicAddressGuard`          | Refuse ce qui n'est pas `http:` ou `https:`, résout l'hôte (`dns.lookup`, toutes les adresses) et refuse si une seule est bloquée (`forbidden` de `WebReadingFailures`, `WISH_LINK_FORBIDDEN` ici) ; un hôte inconnu répond `unreadable` (`WISH_LINK_UNREADABLE`)                | `web-reading/public-address.guard.ts`                                                                                                                    |
| `isBlockedAddress`            | `BlockList` de `node:net` des plages interdites                                                                                                                                                                                                                                  | `web-reading/blocked-address-ranges.ts`                                                                                                                  |
| `readWishLinkPage`            | Le `Product` JSON-LD de la page (`name`, `image`, `offers.price` ou `lowPrice` ou `priceSpecification`, en euros seulement), puis `og:title`, `og:image`, `product:price:amount` avec `product:price:currency`, puis `<title>` ; l'image est résolue contre l'adresse finale     | `wish-link-page.ts`, `page-product.ts`, `page-price.ts` ; `web-reading/page-json-ld.ts`, `web-reading/page-meta-tags.ts`, `web-reading/html-entities.ts` |

Les chemins sans préfixe partent de `apps/couple/api/src/modules/wishlist/secondary/providers/`, ceux en `web-reading/` de `apps/couple/api/src/`. Le dossier commun ne connaît aucun contexte : chaque lecteur lui passe ses refus (`WebReadingFailures` : `forbidden`, `unreadable`, `tooLarge`).

## Plages refusées

| Plage                                                                                                                                                       | Pourquoi                                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `0.0.0.0/8`, `127.0.0.0/8`, `::/96` (dont `::` et `::1`)                                                                                                    | Cette machine                                                                                                                   |
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`                                                                                                             | Réseaux privés : celui de la VM, et les réseaux du compose (ses pools par défaut sont dans `172.16.0.0/12` et `192.168.0.0/16`) |
| `100.64.0.0/10`, `fc00::/7`                                                                                                                                 | Le tailnet (CGNAT de Tailscale et ses adresses IPv6 `fd7a:115c:a1e0::/48`), et les adresses uniques locales                     |
| `169.254.0.0/16`, `fe80::/10`, `fec0::/10`                                                                                                                  | Lien local, dont l'adresse des métadonnées d'un cloud                                                                           |
| `192.0.0.0/24`, `192.0.2.0/24`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`, `224.0.0.0/4`, `240.0.0.0/4`, `ff00::/8`, `100::/64`, `2001:db8::/32` | Réservées, de test, de multidiffusion, de diffusion                                                                             |
| `64:ff9b::/96`, `64:ff9b:1::/48`, `2002::/16`, `2001::/32`                                                                                                  | NAT64, 6to4 et Teredo cachent une adresse IPv4 : refusés en bloc                                                                |

Une adresse IPv4 dans IPv6 (`::ffff:a.b.c.d`) est vérifiée par `BlockList` contre les plages IPv4 : `::ffff:127.0.0.1` est refusée, l'adresse publique sous cette forme passe. `new URL` ramène déjà `http://0x7f.1/` à `127.0.0.1`.

## Points d'attention

- **Rebinding DNS.** La garde résout l'hôte, puis `fetch` le résout une seconde fois : un DNS qui change de réponse entre les deux passerait. Risque accepté pour deux utilisateurs (décision P1) ; le corriger demanderait de fixer l'adresse résolue dans la connexion (un `Agent` d'undici).
- **L'adresse publique de la VM** n'est pas dans les plages : une page qui y mène serait lue comme une autre page publique. L'API n'écoute que sur le réseau du compose et Tailscale, pas sur l'adresse publique.
- **Une boutique qui refuse les robots** ou ne déclare ni JSON-LD ni Open Graph : « Remplir » répond `null` pour ce qu'il n'a pas trouvé, la fiche se remplit à la main.
- **Aucune spec ne sort sur le réseau.** Les tests unitaires passent un `fetch` et un résolveur écrits à la main ; les E2E remplacent `WishLinkReader` par `FakeWishLinkReader` (`apps/couple/api/test/wishlist/`).

## Décisions liées

- [Décision 0061](../../decisions/wishlist/0061-modele-des-envies.md) : le modèle des envies, la photo et « Remplir »
- [Décision 0054](../../decisions/notes/0054-recherche-des-fiches-searxng-et-gemini.md) : la lecture des pages des dossiers IA, dont le délai est repris
- [Décision 0027](../../decisions/0027-stockage-des-photos.md) : le stockage des photos
