# Glossaire des dates

Les termes propres à l'onglet Dates, avec leur nom dans le code. Les termes communs (couple, partenaire, propriétaire, date) sont dans le [glossaire transverse](../../../architecture/glossary.md). Les noms de code sont une première proposition, confirmée par la [décision 0069](../../decisions/outings/0069-modele-des-dates.md).

| Terme | Nom dans le code | Définition |
|---|---|---|
| **Date** | `Outing` | Une idée de sortie à deux : un restaurant, un bar, une expo, un voyage. Le mot reste en français dans l'app |
| **Nos dates / Mes dates** | `visibility`, `OutingVisibilityEnum` (`SHARED`, `PRIVATE`) | La liste commune, que les deux modifient ; mes dates, que l'autre ne voit jamais |
| **Auteur** | `ownerId` | Le partenaire qui a ajouté le date ; lui seul rend privé un date commun |
| **Nom** | `OutingName` | Le nom du lieu ou de la sortie, obligatoire |
| **Étiquettes de départ** | `STARTER_OUTING_LABELS` | Restaurant, Bar, Expo, Voyage et Balade, avec lesquelles le couple démarre |
| **Étiquette de date** | `OutingLabel`, `OutingLabelKindEnum` (`RESTAURANT`, `CUSTOM`) | Un nom et une couleur communs au couple, obligatoire sur chaque date ; l'étiquette Restaurant ouvre la cuisine et ne se supprime pas |
| **Adresse** | `OutingAddress` | L'adresse du lieu, facultative ; elle donne la zone et « Y aller » |
| **Où** | `OutingArea`, `OutingAreaKindEnum` (`PARIS_DISTRICT`, `AROUND_PARIS`, `FRANCE`, `WORLD`) | La zone tirée de l'adresse : un arrondissement de Paris (avec son numéro), Autour de Paris, France ou Monde |
| **Pays** | `countryCode` | Le code ISO à deux lettres du pays d'un lieu trouvé ; sans lui, la France est supposée |
| **Fourchette de prix** | `OutingPriceRangeEnum` (`LOW`, `MEDIUM`, `HIGH`) | Affichée €, €€, €€€ ; sert aux filtres |
| **Prix fixe** | `OutingFixedPrice` | Un montant en euros par personne, facultatif, à côté de la fourchette |
| **Cuisine** | `cuisine` | La cuisine d'un restaurant, texte libre et facultatif |
| **Photo** | `OutingPhoto`, `OutingPhotoContent` | La photo d'un date ou d'un souvenir, prise sur le téléphone ou trouvée par « Remplir » |
| **Position** | `OutingPosition`, `PlaceLocation` | La latitude et la longitude d'un date, d'un lieu trouvé ou cherchée par l'app depuis son adresse ; elle place le date sur la carte et sert « Autour de moi » (décision 0071) |
| **Remplir** | `OutingLinkPreview` | Lire nom, photo, adresse et fourchette sur la page du lien |
| **Lieu trouvé** | `PlaceSuggestion`, port `PlaceSearch` | Un lieu proposé par la recherche (Photon, sur les données d'OpenStreetMap, décision 0069), pour remplir un nouveau date |
| **Y aller** | lien de plans | Ouvrir l'adresse dans les plans du téléphone |
| **À faire / fait** | `OutingStatusEnum` (`PLANNED`, `DONE`) | Un date de la liste, ou rangé dans « Souvenirs » |
| **On l'a fait / Souvenir** | `Outing.markDone()`, `OutingMemory` | Le jour où on l'a fait, un mot et une photo facultatifs ; le date passe dans « Souvenirs » |
| **Jour / Mot d'un souvenir** | `OutingMemory` `day`, `note` | Le jour du souvenir (aujourd'hui à Paris par défaut) et son mot facultatif |
| **On y retourne** | `Outing.revisit()` | Remettre un date fait dans la liste, en gardant ses souvenirs |
| **Carte** | vue `MAP` de la liste | Nos dates ou mes dates montrés en points sur une carte (décision 0071) |
| **Autour de moi** | tri par distance | La liste triée du plus proche au plus loin de ma position, qui reste sur mon téléphone (R17) |
