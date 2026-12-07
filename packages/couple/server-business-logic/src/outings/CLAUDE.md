# Dates

Les idees de sorties du couple (`Outing`, un « date ») : la liste commune « Nos dates » et les dates prives « Mes dates », avec une etiquette commune obligatoire (`OutingLabel`, Restaurant, Bar, Expo, Voyage, Balade au depart), une adresse dont le serveur tire la zone « Ou » (`OutingArea`), une fourchette et un prix fixe, une cuisine pour un restaurant, et les souvenirs (`OutingMemory`) que « On l'a fait » ajoute (decisions 0068 et 0069).

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/outings/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/outings/rules.md

Architecture :
@../../../../../docs/couple/architecture/outings/index.md

## Consignes de code

- Le secret de « Mes dates » (R1) tient a la lecture : `OutingRepository` filtre chaque lecture, compte compris, par `visibility = SHARED` ou `ownerId` egal a celui qui lit, dans la requete. Le date prive de l'autre repond `OUTING_NOT_FOUND` (404) partout, jamais un 403 ; modifier, supprimer, « On l'a fait » ne verifient donc pas l'auteur. Seul rendre prive le verifie (`OUTING_RESERVED_TO_OWNER`, R2), et seulement pour un date a faire (R13).
- `OutingLabelPreconditionService.ensureLabelUnused` compte les dates que voit celui qui supprime : un date prive de l'autre n'est ni compte ni bloquant (ecart `docs/couple/gaps/outings.md` 001). L'etiquette Restaurant ne se supprime jamais (`OutingLabel.delete`, `OUTING_LABEL_UNDELETABLE`).
- La cuisine depend du type de l'etiquette (R5) : le use case charge l'etiquette du couple, puis `createOutingDetails(input, label.kind)` refuse `OUTING_CUISINE_NOT_ALLOWED`. La zone est calculee la, a chaque ecriture de l'adresse, par `resolveOutingArea` (pur), jamais a la lecture (R10).
- Les souvenirs sont des entites de `Outing`, tries du plus recent au plus ancien a chaque ecriture (`outing-memories.ts`) ; leur jour est le jour de Paris (`createOutingMemoryInput`). « Souvenirs » se trie par `byLatestMemory`, partage avec l'adaptateur.
- Les cinq etiquettes de depart (`STARTER_OUTING_LABELS`) viennent de la migration pour les couples deja formes et de `CreateStarterOutingLabelsUseCase` (idempotent) pour les autres : aucun relais ne livre encore `CouplePairedEvent` a un autre contexte. Une seule etiquette Restaurant vivante par couple (index unique partiel).
- Aucune notification : l'outbox `outing_event` n'est lue par personne. Le nom, l'adresse, la cuisine, le lien, la note, le mot d'un souvenir et le nom d'une etiquette appartiennent au couple : jamais dans un evenement ni dans un log (`core.md` regle 33).

## Tests

- `givenStarterLabelsOf(context)` pose les cinq etiquettes de depart (Restaurant en premier, `idOf(1)` a `idOf(9)`, chacune suivie de son evenement efface) ; `givenLabelOf(context, name, color)` une etiquette du couple ; `givenOutingOf(context, label, details, { visibility, done })` un date, `DA_MIMMO` par defaut, fait le jour `TODAY` si `done` (`__tests__/fixtures/outings-test.fakes.ts`). `FULL_DA_MIMMO` a tous ses details. `AS_A`, `AS_B` et `AS_STRANGER` comme ailleurs.
- Chaque route d'un date se joue aussi depuis l'autre partenaire sur un date prive (`OUTING_NOT_FOUND`) ; les bornes de la zone sont dans `domain/services/outing-area.resolver.spec.ts`.
