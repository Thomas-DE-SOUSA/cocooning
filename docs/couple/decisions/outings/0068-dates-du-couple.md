---
nature: produit
status: acceptée
date: 2026-12-07
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-07
validated-on: 2026-12-07
supersedes:
superseded-by:
premortem:
---

# 0068: Les dates, nos idées de sorties à deux

## Contexte

Le propriétaire a demandé un onglet Dates dans ses vocaux du 2026-11-25 (D54) : garder nos idées de sorties, les retrouver par la recherche et par des filtres précis, puis plus tard une carte et une journée proposée par l'IA. Il a précisé le besoin le 2026-12-07 : une liste commune et des dates privés, une étiquette obligatoire dans une liste commune et modifiable, une recherche qui ajoute un lieu d'un geste, un historique après « On l'a fait », des filtres par prix, arrondissement de Paris (ou autour de Paris, France, monde) et cuisine, et pour le prix une fourchette et un prix fixe facultatif, ensemble. La maquette `Dates` de la planche a été validée le même jour (« go ») : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP.

Un « date » est une sortie à deux. Le mot reste en français dans l'app ; le code dit `Outing` pour ne pas le confondre avec une date du calendrier.

## Décision

- **Un onglet Dates**, entre Agenda et Wishlist ; la barre passe à quatre onglets (Agenda, Dates, Wishlist, Messages). Trois vues en un segment : « Nos dates », « Mes dates », « Souvenirs ».
- **Nos dates** est la liste commune : les deux partenaires y ajoutent, modifient et suppriment. **Mes dates** est à moi seul : l'autre ne les voit jamais. Un date se crée « Pour nous deux » ou « Rien que pour moi ».
- **Un date** a une étiquette (obligatoire), un nom (obligatoire), une adresse, une fourchette de prix (€, €€, €€€), un prix fixe par personne, une cuisine, un lien, une note et une photo, tous facultatifs. Sa page montre l'adresse, « Y aller » (l'adresse ouverte dans les plans du téléphone), « On l'a fait », « Modifier » et « Supprimer ».
- **Étiquettes** communes au couple, chacune un nom et une couleur parmi les huit de l'agenda. Le couple démarre avec Restaurant, Bar, Expo, Voyage et Balade, et en ajoute d'autres (« + Nouvelle »).
- **Une seule recherche** (« Chercher ou ajouter un lieu… ») : d'abord « Déjà dans nos dates », puis « Ajouter un nouveau lieu » avec des lieux trouvés sur OpenStreetMap, puis « Rien ne correspond ? Remplir à la main ». Choisir un lieu ouvre la feuille « Nouveau date » remplie de son nom et de son adresse.
- **Un seul bouton Filtres** : une feuille avec Étiquette (avec le nombre de dates de chacune), Prix, Où (les arrondissements de Paris les plus présents, « Autres… », Autour de Paris, France, Monde) et Cuisine. Les filtres choisis restent en puces à retirer sous la recherche.
- **Remplir** lit la page du lien, comme pour les envies : nom, photo, adresse et fourchette de prix quand la page les donne.
- **On l'a fait** range le date dans « Souvenirs » avec le jour, un mot et une photo facultatifs. « Souvenirs » les montre du plus récent au plus ancien, avec leur nombre (« 12 souvenirs ensemble »).

Choix proposés par Claude et retenus par le « go » du propriétaire sur cette décision, le 2026-12-07 :

- l'étiquette Restaurant ne se supprime pas : c'est elle qui ouvre le champ Cuisine et le filtre Cuisine ; les autres se renomment, changent de couleur et se suppriment ;
- une étiquette encore posée sur un date ne se supprime pas, l'app dit combien de dates la portent ;
- vingt étiquettes au plus, comme l'agenda ;
- « On l'a fait » sur un date de « Mes dates » le fait passer dans « Nos dates » : on l'a fait à deux, il n'est plus secret ;
- un date fait quitte « Nos dates » ; sa page propose « On y retourne », qui le remet dans la liste et garde ses souvenirs ;
- seul l'auteur d'un date commun peut le rendre privé ;
- aucune notification au premier lot.

## Alternatives écartées

- **Les sorties dans l'agenda** : une idée de sortie n'a pas encore de jour ; l'agenda garde les sorties datées.
- **Une note de l'onglet Listes** : pas d'étiquette obligatoire, pas de filtre, pas d'adresse.
- **Toutes les étiquettes en rangée de puces** : illisible à dix étiquettes (retour du propriétaire) ; elles vont dans la feuille Filtres.
- **Un prix fixe qui remplace la fourchette** : le propriétaire veut les deux ensemble ; la fourchette sert aux filtres.

## Conséquences

- Un nouveau contexte `outings` ; règles R1 à R14 dans [les règles des dates](../../business-rules/outings/rules.md), [glossaire des dates](../../business-rules/outings/glossary.md), glossaire transverse mis à jour ; la carte des contextes avec le lot serveur.
- La [décision 0065](../frontend/0065-navigation-allegee.md) garde « Nous » dans le cœur en haut de chaque onglet ; la barre gagne l'onglet Dates.
- Lots : décision technique et serveur, client, écran, release. Lot 2 : la carte et « Autour de moi ». Lot 3 : une journée de dates proposée par l'IA.

## Risques

- La recherche de lieux dépend d'OpenStreetMap : un lieu absent ou mal nommé se remplit à la main.
- La zone « Où » se déduit de l'adresse (code postal et pays) : une adresse sans code postal tombe dans « Autres… » ou n'a pas de zone.
- Le secret de « Mes dates » tient au serveur : chaque route est testée depuis les deux partenaires.
