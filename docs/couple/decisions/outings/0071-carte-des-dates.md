---
nature: technique
status: acceptée
date: 2026-12-07
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-07
validated-on: 2026-12-07
supersedes:
superseded-by:
premortem:
---

# 0071: La carte des dates et « Autour de moi », la position reste sur le téléphone

## Contexte

La [décision 0068](0068-dates-du-couple.md) annonce un lot 2 pour l'onglet Dates : une carte et « Autour de moi ». Le serveur garde déjà la position d'un date trouvé par Photon ([décision 0069](0069-modele-des-dates.md)) ; un date tapé à la main n'en a pas. La maquette `Dates-carte` de la planche (carte de nos dates, « Autour de moi », explication avant la demande de position, clair et sombre) a été montrée au propriétaire le 2026-12-07 avec les choix ci-dessous : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Dates-carte.

## Décision

- **Liste ou carte** : un bouton à deux positions à côté de la recherche, dans « Nos dates » et « Mes dates ». La carte montre les dates de la vue avec les filtres choisis, chacun par un point de la couleur de son étiquette. Toucher un point ouvre en bas une petite fiche (nom, étiquette, zone, prix, distance, « Y aller ») qui mène à la page du date.
- **Autour de moi** : un bouton de la carte. La première fois, une feuille explique pourquoi avant que le téléphone ne demande la position. Une fois la position donnée, une puce « Autour de moi » trie la liste du plus proche au plus loin, avec la distance à vol d'oiseau (« à 450 m », « à 1,2 km ») ; les dates sans position viennent à la fin, sous « Sans adresse précise ». Retirer la puce rend l'ordre habituel.
- **La position du partenaire ne quitte jamais son téléphone** : elle est lue par l'API de géolocalisation du navigateur, le calcul des distances est une fonction pure de `client-business-logic`, et rien n'est envoyé à l'API, journalisé ni gardé. Un refus du téléphone laisse la liste et la carte telles quelles, avec un mot pour dire comment l'autoriser dans les réglages.
- **Fond de carte** : MapLibre GL JS avec les styles vectoriels gratuits d'OpenFreeMap (données OpenStreetMap, sans clé ni compte), un style clair et un style sombre selon le thème du téléphone ; l'attribution OpenStreetMap reste visible. Les adresses des styles viennent de la configuration de l'app web. La carte est un composant client ; si MapLibre ne supporte pas le rendu serveur, elle est chargée côté client seulement par `next/dynamic` avec `ssr: false`, seule exception admise à la règle des imports statiques (`core.md` règle 23), écrite dans le `CLAUDE.md` du module.
- **Position des dates tapées à la main** : à l'enregistrement d'un date qui a une adresse sans position, l'API demande à Photon (`PlaceSearch`, même adaptateur) la position de cette adresse et garde le premier résultat. Un échec de Photon n'empêche jamais l'enregistrement : le date reste sans position. Une commande d'exploitation, comme `record-together-periods`, cherche une fois la position des dates déjà créés.
- **Aucune nouvelle donnée personnelle sur le serveur** ; aucune notification.

Réponse du propriétaire à la maquette et à ces choix, le 2026-12-07 : « J'adore ».

## Alternatives écartées

- **Leaflet et les tuiles raster d'OpenStreetMap** : plus léger, mais la politique d'usage des tuiles d'OpenStreetMap déconseille les apps, et le style ne suit pas le thème sombre.
- **Google Maps ou Mapbox** : clé, compte, quota et facturation.
- **Envoyer la position au serveur pour trier** : une donnée sensible de plus pour un calcul que le téléphone fait seul.
- **Un temps à pied** : demande un calcul d'itinéraire ; la distance à vol d'oiseau suffit pour choisir.

## Conséquences

- Règles R15 à R17 dans [les règles des dates](../../business-rules/outings/rules.md).
- Une dépendance `maplibre-gl` au catalogue de `pnpm-workspace.yaml` (entrée CommonJS vérifiée, D31) et deux variables de l'app web pour les styles, avec `.env.example` et le schéma Zod.
- Lots : serveur (position cherchée à l'enregistrement, commande), client (distance, tri, carte vue comme des points), écran, release.

## Risques

- OpenFreeMap est un service gratuit sans garantie : en panne, la carte reste vide et la liste marche ; l'adresse du style se change par la configuration.
- Le poids de MapLibre (quelques centaines de ko) ne se charge qu'à l'ouverture de la carte, jamais avec la liste.
- Une adresse vague donne une position approximative (le centre d'une ville) : le date peut sembler plus proche ou plus loin qu'il n'est.
