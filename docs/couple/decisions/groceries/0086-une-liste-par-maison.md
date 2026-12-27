---
nature: produit
status: acceptée
date: 2026-12-27
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-27
validated-on: 2026-12-27
supersedes: 0077 (seulement les deux listes de courses fixes, « Chez nous » et « Chez moi » privé)
superseded-by:
premortem:
---

# 0086: Une liste de courses par maison, que les deux partenaires changent

## Contexte

La [décision 0077](../0077-onglet-listes-courses-par-rayon.md) a donné aux courses trois listes : « Chez nous », commune, et un « Chez moi » par partenaire, que l'autre ne voit jamais. Le propriétaire, le 2026-12-27 : il y a « chez moi et chez nous mais c'est plutôt chez moi, chez mon âme sœur (car on part du principe qu'on a deux listes car chez elle, chez moi) », avec « la possibilité pour elle de modifier chez moi et vice versa ».

Claude a posé quatre questions ; le propriétaire a choisi, le 2026-12-27, la réponse recommandée à chacune :

- « Chez nous » disparaît ;
- les produits qui y manquent passent dans les deux listes ;
- la liste de l'autre s'appelle « Chez mon âme sœur » ;
- une notification ne part que quand l'un touche la liste de l'autre.

## Décision

- **Une liste par maison.** Chaque partenaire a la liste de chez lui. Sur mon téléphone, l'onglet Listes montre « Chez moi » (la mienne), puis « Chez mon âme sœur » (la sienne), chacune avec ce qu'il y a à acheter. Il n'y a plus de cadenas : aucune liste de courses n'est secrète.
- **Les deux partenaires voient et changent les deux listes** : barrer ou décocher un produit, ajouter un produit qui y manque. Ce que je fais dans « Chez mon âme sœur », l'autre le voit dans son « Chez moi », et l'inverse.
- **« Chez nous » disparaît.** Au passage, chaque produit qui y manque devient « il manque » dans les deux listes ; un produit qui manquait déjà dans une liste n'y est qu'une fois. On décoche ensuite ce qui ne concerne pas une maison.
- **Rayons et produits restent communs** aux deux listes, et « Rayons » ne change pas. Supprimer un produit le retire des deux listes.
- **Le direct vaut pour les deux listes** : quand nous sommes tous les deux sur la même liste, « Ton âme sœur est là » s'affiche, et ce que l'autre change arrive tout de suite, surligné.
- **Une notification ne part que quand l'un touche la liste de l'autre** : si je marque « il manque » ou « on l'a » dans « Chez mon âme sœur », ou y crée un produit qui manque, elle est prévenue, regroupé deux minutes après mon dernier geste comme aujourd'hui (« Chez moi a été modifiée : Ton âme sœur a ajouté 3 produits à acheter : Lait, Déodorant, Lavettes microfibre. »). Ce que je fais dans ma propre liste ne prévient personne. Les notifications des rayons et des produits ajoutés, modifiés ou supprimés ne changent pas.

## Alternatives écartées

- **Garder « Chez nous » en plus des deux maisons** : trois listes pour deux maisons, et un produit à cocher deux fois.
- **Mettre ce qui manque dans « Chez nous » seulement chez le propriétaire, ou l'oublier** : la liste commune servait aux deux maisons ; la recopier dans les deux ne perd rien, et décocher prend un geste.
- **« Chez toi »** pour la liste de l'autre : plus court, mais il se lit à l'envers de « Chez moi » ; « âme sœur » est le mot de l'app pour l'autre (« Ton âme sœur est là »).
- **Prévenir pour tout changement des deux listes** : chacun serait dérangé quand l'autre fait ses propres courses.
- **Le prénom de l'autre** (« Chez Pauline ») : l'API ne connaît pas les prénoms.

## Conséquences

- Les [règles des courses](../../business-rules/groceries/rules.md) R1, R2, R5, R7, R10 et leurs cas changent ; R12, R13, R16 et R17 des [notifications](../../business-rules/messaging/notifications.md) aussi. Jusqu'au code, l'écart [groceries 002](../../gaps/groceries.md) les suit.
- Le serveur, avec une migration des lignes « il manque » de « Chez nous », le client et l'écran changent ; la forme technique (routes, stockage, flux en direct) est écrite avec le serveur.
- Ce qui est aujourd'hui dans un « Chez moi » devient visible de l'autre.

## Risques

- Un « Chez moi » contient peut-être aujourd'hui un produit que son partenaire ne voulait pas montrer : il le verra après la release. À dire au couple avant la release.
