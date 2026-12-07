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

# 0069: Les dates, un contexte `outings` et la recherche de lieux par Photon

## Contexte

La [décision 0068](0068-dates-du-couple.md) ouvre l'onglet Dates et ses règles R1 à R14. Il reste à choisir le modèle, la place du secret de « Mes dates », le calcul de la zone « Où », la source des lieux de la recherche, et ce qui se reprend des envies ([décision 0061](../wishlist/0061-modele-des-envies.md)). La recherche de lieux propose des résultats pendant la frappe : la politique d'usage de Nominatim, déjà appelé par les dossiers IA ([décision 0055](../notes/0055-fiches-completees-par-openstreetmap.md)), l'interdit. Photon, service gratuit bâti sur les données d'OpenStreetMap, l'accepte ; essayé depuis la VM le 2026-12-07, il trouve « Da Mimmo » à Paris avec son code postal, son pays et sa position en une demi-seconde.

## Décision

- **Un nouveau contexte `outings`**, construit comme `wishlist` : domaine et application dans `packages/couple/server-business-logic/src/outings/`, module de l'API, tables `outing_*`, contrat Zod, client et module web `outings`. La barre de la PWA passe à quatre onglets.
- **Deux agrégats** :
  - `Outing` : nom, étiquette, adresse, zone, position (latitude et longitude, facultatives, pour la carte du lot 2), fourchette `OutingPriceRangeEnum`, prix fixe en centimes d'euro, cuisine, lien, note, photo, `visibility` `SHARED` / `PRIVATE`, statut `OutingStatusEnum` `PLANNED` / `DONE`. Ses souvenirs (`OutingMemory` : jour, mot, photo) sont des entités de l'agrégat : « On l'a fait » en ajoute un et passe le date à `DONE` (et à `SHARED`, R13), « On y retourne » le rend `PLANNED` (R14).
  - `OutingLabel` : comme `WishLabel` (nom de 1 à 30 signes, couleur `LabelColorEnum`, 20 au plus), avec un type `OutingLabelKindEnum` `RESTAURANT` / `CUSTOM`. L'étiquette `RESTAURANT` ne se supprime pas et seule elle accepte une cuisine (R5, R8). Supprimer une étiquette portée par des dates est refusé avec leur nombre (R8).
- **Les étiquettes de départ** (Restaurant, Bar, Expo, Voyage, Balade) sont créées par une réaction à `CouplePairedEvent`, dans la transaction de l'outbox, et par la migration pour les couples déjà formés.
- **Le secret tient à la lecture** : toute lecture d'un date filtre `visibility = SHARED` ou `ownerId` égal à celui qui demande ; un date privé de l'autre répond `OUTING_NOT_FOUND` (404), jamais 403. Seul l'auteur rend privé un date commun (R2). Les tests E2E de chaque route sont joués depuis les deux partenaires.
- **La zone est calculée par le serveur** à chaque écriture de l'adresse, par un service de domaine pur, à partir du code postal et du pays : 75001 à 75020 et 75116 donnent l'arrondissement ; 77, 78, 91, 92, 93, 94, 95 donnent `AROUND_PARIS` ; le reste de la France `FRANCE` ; un autre pays `WORLD`. Une adresse tapée à la main est lue pour son code postal (cinq chiffres, France supposée) ; sans code postal, pas de zone (R10). La zone est une colonne, jamais recalculée à la lecture.
- **Listes entières, filtres sur le téléphone** : à deux, les listes sont courtes. Elles se lisent sans pagination, et la recherche dans nos dates, les filtres et les comptes par étiquette se font dans `client-business-logic`, sans appel au serveur (R9, R11).
- **Lieux par Photon** : un port `PlaceSearch`, un adaptateur `fetch` vers l'API publique de Photon et son faux. L'écran attend une courte pause dans la frappe avant d'appeler une route `GET` de l'API ; l'adresse de Photon, le délai, le nombre de résultats et le `User-Agent` viennent de la configuration. La réponse donne nom, adresse, code postal, pays, position et type de lieu, sans IA. Si Photon devient lent ou refuse, l'adaptateur peut être remplacé sans toucher au reste.
- **« Remplir »** reprend la lecture sûre des envies : refus de ce qui n'est pas `http(s)` et de toute adresse qui résout vers le réseau local, la VM ou le compose, à chaque redirection, lecture bornée en taille et en temps. `guarded-fetch` et `PublicAddressGuard` quittent le module `wishlist` de l'API pour un dossier commun. Un port `OutingLinkReader` lit en plus le JSON-LD des lieux (`Restaurant`, `LocalBusiness`, `TouristAttraction`) : nom, image, adresse, `priceRange`.
- **Photos** des dates et des souvenirs : comme les envies, par le port `FileStorage`, 10 Mo au plus, servies par une route qui vérifie le couple et la visibilité.
- **« Y aller »** est un lien construit par l'écran : Plans sur iPhone, Google Maps ailleurs. Rien côté serveur.
- **Aucune notification** au premier lot.
- **Lots** : serveur A (dates, étiquettes, souvenirs, zone, secret), serveur B (Photon, « Remplir », photos), client, écran, release.

Réponse du propriétaire au résumé de cette décision, le 2026-12-07 : « on test photon et au pire on change plus tard ».

## Alternatives écartées

- **Nominatim** : interdit la recherche pendant la frappe ; il faudrait un bouton « Rechercher ».
- **Google Places** : payant au-delà d'un quota, clé à tenir, données sous licence restrictive.
- **Les souvenirs en agrégat à part** : ils n'existent pas sans leur date et suivent sa visibilité.
- **Filtres côté serveur** : des requêtes pour quelques dizaines de dates, et une attente à chaque puce.

## Conséquences

- Variables d'environnement de Photon au lot serveur B, avec `.env.example` et le schéma Zod de l'API.
- La carte des contextes, le glossaire transverse et les lignes « Dans le code » des règles se mettent à jour avec chaque lot.

## Risques

- Photon public n'a pas de garantie de service : en panne, la recherche ne propose que nos dates et « Remplir à la main ». Plan B : Nominatim avec un bouton, ou une instance Photon sur la VM.
- Un code postal mal tapé range un date dans la mauvaise zone : il se corrige en modifiant l'adresse.
