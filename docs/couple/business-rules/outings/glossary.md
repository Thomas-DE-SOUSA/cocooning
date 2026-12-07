# Glossaire des dates

Les termes propres à l'onglet Dates, avec leur nom dans le code. Les termes communs (couple, partenaire, propriétaire, date) sont dans le [glossaire transverse](../../../architecture/glossary.md). Les noms de code sont une première proposition, confirmée par la [décision 0069](../../decisions/outings/0069-modele-des-dates.md).

| Terme | Nom dans le code | Définition |
|---|---|---|
| **Date** | `Outing` | Une idée de sortie à deux : un restaurant, un bar, une expo, un voyage. Le mot reste en français dans l'app |
| **Nos dates / Mes dates** | `visibility` `SHARED` / `PRIVATE` | La liste commune, que les deux modifient ; mes dates, que l'autre ne voit jamais |
| **Auteur** | `ownerId` | Le partenaire qui a ajouté le date ; lui seul rend privé un date commun |
| **Nom** | `OutingName` | Le nom du lieu ou de la sortie, obligatoire |
| **Étiquette de date** | `OutingLabel`, `OutingLabelKindEnum` (`RESTAURANT`, `CUSTOM`) | Un nom et une couleur communs au couple, obligatoire sur chaque date ; l'étiquette Restaurant ouvre la cuisine et ne se supprime pas |
| **Adresse** | `OutingAddress` | L'adresse du lieu, facultative ; elle donne la zone et « Y aller » |
| **Où** | `OutingArea` | La zone tirée de l'adresse : un arrondissement de Paris, Autour de Paris, France ou Monde |
| **Fourchette de prix** | `OutingPriceRangeEnum` (`LOW`, `MEDIUM`, `HIGH`) | Affichée €, €€, €€€ ; sert aux filtres |
| **Prix fixe** | `OutingFixedPrice` | Un montant en euros par personne, facultatif, à côté de la fourchette |
| **Cuisine** | `cuisine` | La cuisine d'un restaurant, texte libre et facultatif |
| **Remplir** | `OutingLinkPreview` | Lire nom, photo, adresse et fourchette sur la page du lien |
| **Lieu trouvé** | `PlaceSuggestion`, port `PlaceSearch` | Un lieu proposé par la recherche (Photon, sur les données d'OpenStreetMap, décision 0069), pour remplir un nouveau date |
| **Y aller** | lien de plans | Ouvrir l'adresse dans les plans du téléphone |
| **À faire / fait** | `OutingStatusEnum` (`PLANNED`, `DONE`) | Un date de la liste, ou rangé dans « Souvenirs » |
| **On l'a fait / Souvenir** | `OutingMemory` | Le jour où on l'a fait, un mot et une photo facultatifs ; le date passe dans « Souvenirs » |
| **On y retourne** | `Outing.revisit()` | Remettre un date fait dans la liste, en gardant ses souvenirs |
