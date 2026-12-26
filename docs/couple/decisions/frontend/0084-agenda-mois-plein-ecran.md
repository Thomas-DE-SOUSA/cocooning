---
nature: technique
status: acceptée
date: 2026-12-26
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-26
validated-on: 2026-12-26
supersedes: 0048
superseded-by:
premortem:
---

# 0084: L'agenda montre le mois en plein écran, qu'on change en glissant

## Contexte

Le propriétaire, le 2026-12-26 : la partie agenda « n'est pas pratique » ; au lieu de choisir le mois dans une liste, il veut « slide gauche droite », avec « un truc plus gros qui prend la page entière un peu comme google ». La grille de la [décision 0048](0048-calendrier-react-day-picker.md) est petite, dans une carte, avec des listes de mois et d'années et des points sous chaque jour ; les événements du jour choisi sont listés dessous.

Claude a proposé cinq maquettes sur la planche (Storybook est exclu par la [décision plateforme 0012](../../../platform/decisions/0012-pas-de-storybook.md)). Le propriétaire a choisi la première, « Mois plein écran » (« je suis fan du 1 »), puis a vu un jour à huit événements (« +5 ») et confirmé que glisser change de mois. Il a validé le 2026-12-26 : « Je valide ». Maquette : https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Agenda-grand-1-mois.

## Décision

- **Le mois prend l'écran.** Entre l'en-tête et la barre d'onglets : la ligne des jours de la semaine (lundi en premier), puis les semaines du mois, de même hauteur, qui se partagent la place. Chaque jour montre son numéro (aujourd'hui dans un rond plein à l'accent, le jour choisi sur un fond doux avec un anneau à l'accent), un petit anneau quand une tâche tombe ce jour-là (R16), puis ses événements en lignes colorées à la couleur de leur étiquette (R13), le titre seul. Un événement « rien que pour moi » a un contour au lieu d'un fond (R7). Les jours des mois voisins sont pâlis.
- **Un événement de plusieurs jours est une seule barre** sur ses jours de la semaine ; elle reprend au lundi suivant. Les lignes d'une semaine se rangent ainsi : le premier jour d'abord, le plus long ensuite, puis l'ordre du jour (toute la journée, l'heure de début, le titre).
- **Un jour trop chargé finit par « +N ».** Le nombre de lignes dépend de la hauteur d'une semaine sur le téléphone. Quand tout ne tient pas, la dernière ligne du jour devient « +N », le nombre d'événements cachés ce jour-là ; la feuille du jour les montre tous.
- **Glisser change de mois** : vers la gauche le suivant, vers la droite le précédent. La grille suit le doigt et laisse voir le mois voisin déjà rempli ; un glissement trop court la remet en place. Arrivé sur un mois, le jour choisi est aujourd'hui pour le mois en cours, sinon le 1er. Au premier et au dernier mois permis (années 2015 à aujourd'hui + 10), la grille résiste.
- **Toucher le titre « Décembre 2026 ⌄ »** ouvre une feuille des douze mois, avec l'année à changer par ‹ ›. Elle remplace les listes de mois et d'années. Le bouton d'aujourd'hui, un petit calendrier au numéro du jour, revient au jour d'aujourd'hui, en glissant quand c'est le mois voisin.
- **Le jour choisi est résumé en bas**, au-dessus de la barre d'onglets : son nom, « Aujourd'hui », le nombre d'événements et de choses à faire, et « + » pour ajouter un événement ce jour-là. Toucher un jour de la grille, ou ce résumé, ouvre la feuille du jour : ses événements, qu'on glisse pour supprimer ([décision 0049](0049-suppression-par-glissement.md)), et « À faire ». La suppression par glissement reste dans la feuille, jamais sur la grille, pour que les deux gestes ne se gênent pas.
- **Le mois passe toujours par l'adresse et le serveur, le jour reste dans le navigateur** (`/agenda?day=YYYY-MM-DD&month=YYYY-MM`, comme le prévoyait la décision 0048). La page lit les événements du mois affiché et ceux des deux mois voisins, pour que le glissement montre le mois d'à côté rempli. L'API limite une lecture à `CALENDAR_EVENT_RANGE_MAX_DAYS` (62 jours) : la page fait trois lectures en parallèle, une par grille, et fusionne les listes (un événement à cheval sur deux grilles n'y est qu'une fois). Un glissement anime la grille jusqu'au voisin, puis navigue ; le mois arrive du serveur derrière une grille déjà en place.
- **La page clé l'écran par le mois lu**, plus par le jour : une relecture du même mois (après un enregistrement, au retour au premier plan) garde le jour choisi et la feuille du jour ouverte.
- **La grille est écrite dans le module web `agenda`**, sans bibliothèque : react-day-picker dessine un calendrier pour choisir une date, pas des barres d'événements sur plusieurs jours. Le `Calendar` du design system, qui n'a plus d'utilisateur, en sort avec la dépendance `react-day-picker`.

## Alternatives écartées

- **Garder react-day-picker en plein écran** : ses jours sont des boutons d'une table ; une barre sur plusieurs jours y serait coupée à chaque case, et le glissement serait à écrire quand même.
- **Une bibliothèque d'agenda** (FullCalendar, react-big-calendar) : lourde, pensée pour la souris, avec son thème à contourner ; elle ne glisse pas au doigt d'un mois à l'autre.
- **Lire seulement le mois affiché** : pendant le glissement, le mois voisin arriverait vide, puis se remplirait d'un coup.
- **Relever la limite de l'API à 126 jours** : un changement du domaine et des tests de bout en bout pour un écran ; trois lectures en parallèle prennent le même temps.
- **Les autres maquettes** (mois qui se replie en semaine, planning, semaine, jour heure par heure) : non retenues par le propriétaire.

## Conséquences

- Le chemin de lecture de l'agenda est décrit dans [le front de la PWA](../../architecture/frontend/index.md) ; le module web `agenda` et son `CLAUDE.md` changent avec l'écran.
- `react-day-picker` sort du catalogue `calendar` de `pnpm-workspace.yaml`, du design system et de l'app.
- La feuille d'un événement ou d'une tâche s'ouvre par-dessus la feuille du jour.

## Risques

- La hauteur d'une semaine se mesure dans le navigateur : au premier affichage, le serveur dessine un nombre de lignes par défaut, que le téléphone corrige aussitôt.
- Sur Android, le geste « retour » part des bords de l'écran : un glissement qui commence au bord peut revenir en arrière au lieu de changer de mois. À essayer sur le Samsung.
- Trois lectures par mois au lieu d'une : sans effet visible pour deux personnes, à revoir si l'agenda devenait lent.
