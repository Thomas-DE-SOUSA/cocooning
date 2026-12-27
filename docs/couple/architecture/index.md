# Architecture du couple

Ce dossier décrit comment chaque bounded context du domaine `couple` est construit aujourd'hui : agrégats, invariants, flux et tables. Les principes communs à tout le dépôt sont dans [l'architecture transverse](../../architecture/index.md).

- [Comptes et connexion](authentication/index.md) : contexte `authentication`, les deux comptes et leurs sessions
- [Mise en couple](pairing/index.md) : contexte `pairing`, le couple et son code d'invitation
- [Notes](notes/index.md) : contexte `notes`, les notes du couple
- [Agenda](agenda/index.md) : contexte `agenda`, les événements d'agenda du couple
- [Messages](messaging/index.md) : contexte `messaging`, le fil des mots flash et des photos instantanées
- [Envies](wishlist/index.md) : contexte `wishlist`, les envies de chacun et « Je m'en occupe » secret
- [Dates](outings/index.md) : contexte `outings`, nos idées de sorties, « Mes dates » secrets et nos souvenirs
- [Courses](groceries/index.md) : contexte `groceries`, « Chez moi » et « Chez mon âme sœur », rayons et produits du couple, et leur signal en direct
- [Front](frontend/index.md) : packages de la PWA et chemin d'un appel à l'API
