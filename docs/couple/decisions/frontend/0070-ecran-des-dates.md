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

# 0070: L'écran des dates, un module web `outings` et un quatrième onglet

## Contexte

La [décision 0068](../outings/0068-dates-du-couple.md) pose l'onglet Dates et la [décision 0069](../outings/0069-modele-des-dates.md) son modèle ; le serveur (lots A et B) et le client sont mergés. La maquette `Dates` de la planche a été validée le 2026-12-07 (« go ») : « Nos dates », « Mes dates », « Souvenirs », une seule recherche, un seul bouton Filtres, la feuille « Nouveau date », la page d'un date. La barre d'onglets compte trois onglets depuis la [décision 0065](0065-navigation-allegee.md), qui reste valable : « Nous » s'ouvre par le cœur en haut de chaque onglet.

## Décision

1. **Un module web `outings`**, sur le Feature Module Pattern comme `wishlist` ([décision 0062](0062-ecran-des-envies.md)) : `actions/`, `gateways/`, `presenters/`, `view-models/`, `services/`, `hooks/`, `ui/`. Il n'importe aucun autre module ; ses messages sont dans le namespace `outings/dates`.
2. **Les routes** : `/dates?view=OURS|MINE|MEMORIES` (`WebRouterEnum.OUTINGS`, « Nos dates » par défaut) et la page d'un date `/dates/:outingId` (`WebRouterEnum.OUTING`), sous la barre d'onglets, « Dates » active. La page de l'onglet lit à chaque vue les dates à faire, les souvenirs et les étiquettes : « Nos dates » et « Mes dates » sont les dates à faire communes ou privées, et le refus de supprimer une étiquette encore portée compte les dates de toutes les listes (R8).
3. **La barre passe à quatre onglets** : Agenda, Dates, Wishlist, Messages. L'onglet Dates a l'icône `MapPin` de `lucide-react` ; les libellés passent de 12 à 11 px, comme la maquette, pour tenir sur les 360 px du Samsung.
4. **Les étiquettes de départ** : quand la lecture des étiquettes rend une liste vide, la page appelle une fois `CreateStarterOutingLabelsUseCase` (`POST /outing-labels/starter`, idempotent) et montre ce qu'il rend. L'appel se fait dans le chargement serveur de la page, jamais dans le navigateur.
5. **La recherche** : les dates de la vue sont cherchées sur le téléphone à chaque lettre (`searchOutings`) ; les lieux d'OpenStreetMap sont demandés par une server action après `PLACE_SEARCH_DEBOUNCE_MS` (400 ms) sans frappe, et une réponse d'une recherche plus ancienne est jetée. Photon en panne (503) cache la section des lieux ; « Rien ne correspond ? Remplir à la main » reste et ouvre la feuille avec le nom tapé. Un lieu choisi ouvre « Nouveau date » rempli par `toPlaceFormFields`. Un date créé depuis « Mes dates » part « Rien que pour moi ».
6. **Les filtres** restent dans l'état du navigateur, comme le filtre par étiquette des envies : ils ne survivent pas à un changement de vue ni à un rechargement. La feuille Filtres se calcule sur les dates de la vue (`presentOutingFilterGroups`) ; « Autres… » montre les arrondissements moins présents.
7. **Les étiquettes se gèrent depuis la feuille Filtres** : « Modifier les étiquettes » ouvre la liste des étiquettes du couple, chacune avec le nombre de dates qui la portent ; un toucher ouvre, dans une feuille imbriquée, son nom, sa couleur et « Supprimer l'étiquette ». Restaurant n'offre pas la suppression ; le refus `OUTING_LABEL_IN_USE` dit le nombre de dates compté par la PWA. « + Nouvelle » dans la feuille d'un date crée une étiquette dans une feuille imbriquée ([décision 0057](0057-ecran-pour-qui-et-etiquettes.md)).
8. **Les photos** d'un date et d'un souvenir passent par deux route handlers, `/api/outings/:outingId/photo` et `/api/outings/:outingId/memories/:outingMemoryId/photo`, avec la réponse des photos du couple (`toPhotoFileResponse`) et le réseau seul dans le service worker (`isCouplePhotoRequest`, même tête `/api/outings/`). La photo d'un date se choisit dans sa feuille, comme une envie ; celle d'un souvenir dans la feuille « On l'a fait ». « Remplir » garde l'image trouvée sans l'afficher et l'API la télécharge après l'enregistrement.
9. **« Pour qui »** se change dans la feuille de modification : « Enregistrer » envoie les détails, puis `share` ou `makePrivate` si le choix a changé, puis la photo. « Rien que pour moi » est grisé sur un date commun de l'autre et sur un date fait (R2, R13).
10. **« Y aller »** est un simple lien : Plans d'Apple sur un iPhone, Google Maps ailleurs, choisi par l'agent du navigateur après l'hydratation (le serveur rend Google Maps).
11. **« On l'a fait »** ouvre une feuille : le jour (aujourd'hui à Paris, calculé par la page serveur), un mot et une photo facultatifs. La server action rend l'identifiant du souvenir ajouté, pour sa photo.

Réponse du propriétaire à la PR #86, le 2026-12-07 : « go ».

## Alternatives écartées

- **Les filtres dans l'adresse** : le précédent des envies les garde dans le navigateur, et l'adresse deviendrait longue pour quatre groupes à choix multiples.
- **Les étiquettes de départ créées par le navigateur** : un appel de plus après l'affichage, et un écran vide entre les deux.
- **Une carte « Étiquettes des dates » dans « Nous »** comme l'agenda : un détour, alors que la feuille Filtres montre déjà les étiquettes.
- **Une icône par étiquette** comme la maquette (fourchette, verre, cadre) : une étiquette n'a qu'un nom et une couleur ; Restaurant prend une fourchette, les autres une épingle.

## Conséquences

- [Front de la PWA](../../architecture/frontend/index.md), [règles des dates](../../business-rules/outings/rules.md) (lignes « Côté PWA »), `apps/couple/web/src/modules/outings/CLAUDE.md`, `apps/couple/web/CLAUDE.md`.
- Écarts à la maquette : « ajouté par toi » ou « ajouté par ton âme sœur » à la place du prénom (l'API ne connaît pas les prénoms) ; le jour des souvenirs toujours écrit en entier (« samedi 22 novembre 2026 ») ; la feuille « Nouveau date » ajoute la photo et la note, absentes de la maquette ; corriger un souvenir n'a pas encore d'écran.

## Risques

- La feuille « Nouveau date » est longue : le clavier de l'iPhone et le bouton du pied sont à essayer sur le téléphone.
- Trois feuilles peuvent s'empiler (date, puis étiquette) : à essayer sur les deux téléphones, comme pour l'agenda.
- Le choix entre Plans et Google Maps lit l'agent du navigateur : un iPad en mode ordinateur s'annonce comme un Mac et ouvre Google Maps.
