---
nature: technique
status: acceptée
date: 2026-12-26
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-26 (« oui » à la mesure avant toute correction)
validated-on: 2026-12-26
supersedes:
superseded-by:
premortem:
---

# 0023: Le temps de chaque requête est écrit dans les journaux

## Contexte

Le propriétaire trouve l'app lente de temps en temps (2026-12-26). Rien ne dit où passe le temps : les journaux de l'API n'ont pas la durée des requêtes, et le serveur de la PWA n'écrit rien. La VM n'a qu'un processeur, partagé entre l'API, la base, la PWA, SearXNG, Tailscale, les tâches de fond (relais des notifications toutes les 5 secondes, fiches des dossiers IA toutes les 10, rappels et invitation photo chaque minute) et Cadence. Chaque geste attend le serveur, puis `router.refresh()` reconstruit toute la page, qui relit l'API (six lectures pour l'agenda). La plateforme d'observabilité reste à choisir (D21) ; il faut d'abord savoir, avec deux ou trois jours d'usage, si le temps se perd dans l'API, dans le rendu de la PWA ou ailleurs.

## Décision

- **API** : `RequestTimingMiddleware` (`@cocooning/server-infrastructure/nest`), posé dans `AppModule` après `RequestIdMiddleware`, écrit à la fin de chaque requête une ligne `info` « Request finished » : `method`, `route` (le motif de la route, `/calendar-events/:calendarEventId`, `null` quand aucune route ne répond), `status`, `durationMs`, et le `requestId` de la requête. La durée compte les gardes, les pipes et le filtre. Elle se lit sur `DateTimeProvider`.
- **PWA** : `src/instrumentation.ts` appelle `watchRequestTimings` (`src/shared/application/request-timing/`), qui écoute les canaux `http.server.request.start` et `http.server.response.finish` que Node publie pour chaque requête de son serveur HTTP. Une ligne JSON par requête sur la sortie standard : `time`, `msg`, `kind` (`DOCUMENT`, `RSC` pour une navigation ou un `router.refresh()`, `PREFETCH`, `ACTION` pour une server action, `ROUTE_HANDLER`), `method`, `path`, `status`, `durationMs`. Les fichiers construits (`/_next/`, un nom avec extension) ne sont pas écrits.
- Aucun contenu du couple (`core.md` règles 30 et 33) : jamais l'adresse complète, ni la partie après `?` (une recherche tapée y passe), ni un en-tête ; un identifiant devient `:id` côté PWA, et l'API n'écrit que le motif de route.
- Les lignes restent dans les journaux de Docker sur la VM ; on les lit par la procédure [Temps de réponse](../runbooks/performance/response-times.md).

## Alternatives écartées

- **OpenTelemetry et une plateforme (Grafana, Loki, Tempo)** : c'est D21, à choisir plus tard ; ce serait installer et faire tourner de nouveaux services sur la VM qui manque déjà de processeur, pour une question qu'une ligne de journal suffit à trancher.
- **Mesurer dans chaque page et chaque server action de la PWA** : du code dans tous les modules, et le rendu de React ne serait pas compté ; les canaux de Node mesurent tout depuis un seul fichier.
- **Un intercepteur NestJS** : il ne voit ni le garde de session (une lecture de la base à chaque requête) ni une requête refusée par lui.
- **Mesurer dans le navigateur** (temps ressenti, réseau compris) : il faudrait une route qui reçoive les mesures ; à envisager seulement si les journaux du serveur ne montrent rien.

## Conséquences

- Une ligne par requête : l'API en écrit aussi pour son contrôle de santé (toutes les 30 secondes), une sonde régulière de la charge de la VM.
- Les journaux de Docker n'ont pas de rotation sur la VM et disparaissent quand un conteneur est recréé : une release pendant la mesure efface les lignes d'avant, à copier avant.
- La PWA écrit ses lignes par `console.info` : son serveur n'a pas de journal structuré, la ligne JSON en tient lieu.
- `packages/server-infrastructure/CLAUDE.md`, `apps/couple/api/CLAUDE.md`, `apps/couple/web/CLAUDE.md` et [le front de la PWA](../../couple/architecture/frontend/index.md) le décrivent.

## Risques

- La durée côté serveur ne dit rien du réseau (Tailscale Funnel) ni d'une app rechargée par l'iPhone au retour : si les journaux sont bons alors que l'app reste lente, la mesure dans le navigateur devient la suite.
- Un robot qui essaie des adresses au hasard sur l'adresse publique laisse ses chemins dans les journaux ; ils ne portent rien du couple.
