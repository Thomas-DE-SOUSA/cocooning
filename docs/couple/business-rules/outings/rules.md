# Règles des dates

Ce que le couple veut que l'onglet Dates impose : la liste commune et les dates privés, la fiche d'un date, ses étiquettes, la recherche, les filtres et les souvenirs. À lire avant de toucher au contexte `outings`. Aucune règle n'est encore construite : chacune le sera par les lots de la [décision 0068](../../decisions/outings/0068-dates-du-couple.md), qui ajouteront leur ligne « Dans le code ».

## La liste

### R1. Nos dates sont à nous deux, mes dates à moi seul

Un date « Pour nous deux » est dans « Nos dates » : nous le voyons, le modifions et le supprimons tous les deux. Un date « Rien que pour moi » est dans « Mes dates » : mon âme sœur ne le voit jamais, nulle part.

- Source : décision 0068, [décision 0018](../../decisions/0018-portee-par-couple-et-proprietaire.md). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R2. Seul l'auteur d'un date commun peut le rendre privé

Je peux partager un de mes dates privés. Un date commun ne redevient privé que par celui qui l'a ajouté : personne ne fait disparaître une idée de l'autre.

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R3. Un date a une étiquette et un nom, le reste est facultatif

L'étiquette et le nom sont obligatoires. L'adresse, la fourchette de prix, le prix fixe, la cuisine, le lien, la note et la photo sont facultatifs.

- Source : décision 0068 ; retour du propriétaire du 2026-12-07 (« label obligatoire »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R4. Le prix a une fourchette et un prix fixe, ensemble ou séparés

La fourchette (€, €€ ou €€€) dit l'ordre de prix et sert aux filtres. Le prix fixe, en euros par personne, dit le prix d'une entrée ou d'une activité (« 12,50 € »). On peut remplir l'une, l'autre, les deux ou aucun. Le prix fixe ne range pas un date dans une fourchette.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« l'utilisateur peut faire un prix fixe + fourchette »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R5. La cuisine appartient aux restaurants

Le champ Cuisine ne s'offre que pour un date de l'étiquette Restaurant. Le filtre Cuisine ne montre que les cuisines déjà écrites sur nos dates.

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R6. « Remplir » lit la page du lien

Avec un lien, « Remplir » préremplit le nom, la photo, l'adresse et la fourchette de prix quand la page les donne. Ce qui manque se remplit à la main ; rien n'est écrasé sans que je le voie.

- Source : décision 0068 ; comme la règle R3 des [envies](../wishlist/rules.md). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

## Étiquettes

### R7. Les étiquettes de dates sont communes au couple

Une étiquette a un nom et une couleur parmi les huit de l'agenda. Le couple démarre avec Restaurant, Bar, Expo, Voyage et Balade. Chacun peut en ajouter, en renommer, en recolorer : vingt au plus.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« liste commune modifiable »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R8. Une étiquette portée par un date ne se supprime pas

Supprimer une étiquette encore posée sur un date est refusé, et l'app dit combien de dates la portent. L'étiquette Restaurant ne se supprime jamais : elle ouvre la cuisine (R5).

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

## Chercher et filtrer

### R9. Une seule recherche, nos dates d'abord

La recherche cherche d'abord dans les dates que je vois (nom, adresse, cuisine, étiquette), puis propose des lieux trouvés sur OpenStreetMap, puis « Remplir à la main ». Choisir un lieu ouvre « Nouveau date » avec son nom et son adresse.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« chercher aussi et si y'a pas proposer Rien ne correspond »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R10. Où se déduit de l'adresse

Une adresse à Paris donne son arrondissement (Paris 10e) ; ailleurs en Île-de-France, « Autour de Paris » ; ailleurs en France, « France » ; hors de France, « Monde ». Le filtre Où montre d'abord les arrondissements qui ont le plus de dates, les autres sous « Autres… ». Un date sans adresse n'a pas de zone.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« surtout Paris pour arrondissement sinon autour / France / monde »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R11. Les filtres se cumulent

Dans un même groupe, les choix s'additionnent (Paris 10e ou Paris 11e) ; d'un groupe à l'autre, ils se combinent (Restaurant et €€). Chaque filtre choisi reste en puce sous la recherche, et se retire d'un geste.

- Source : décision 0068, maquette `Dates`. Validée par : Thomas De Sousa, 2026-12-07 (« go »).

## Souvenirs

### R12. « On l'a fait » range le date dans les souvenirs

Le date quitte la liste et entre dans « Souvenirs » avec le jour (aujourd'hui par défaut), un mot et une photo facultatifs. « Souvenirs » va du plus récent au plus ancien et compte nos souvenirs.

- Source : décision 0068 ; propriétaire, 2026-12-07 (« de fou bonne idée l'historique »). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R13. Un date privé fait devient commun

« On l'a fait » sur un de mes dates le passe dans « Nos dates » : nous l'avons fait à deux, il n'est plus secret.

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

### R14. « On y retourne » remet un date dans la liste

Depuis sa page, un date fait revient dans la liste ; ses souvenirs restent, et un nouveau « On l'a fait » en ajoute un.

- Source : décision 0068 (choix proposé). Validée par : Thomas De Sousa, 2026-12-07 (« go »).

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| Date sans étiquette ou sans nom | Refusé (R3) |
| Mon âme sœur ouvre un de mes dates privés | Introuvable, comme s'il n'existait pas (R1) |
| L'autre rend privé un date commun que j'ai ajouté | Refusé (R2) |
| 21e étiquette | Refusée (R7) |
| Supprimer une étiquette portée, ou Restaurant | Refusé, avec le nombre de dates qui la portent (R8) |
| Adresse sans code postal | Pas de zone, hors du filtre Où (R10) |

## Voir aussi

- [Glossaire des dates](glossary.md)
- [Décision 0068](../../decisions/outings/0068-dates-du-couple.md)
