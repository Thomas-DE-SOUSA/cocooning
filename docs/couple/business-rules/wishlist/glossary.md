# Glossaire des envies

Les termes propres aux envies, avec leur nom dans le code. Les termes communs (couple, partenaire, propriétaire, envie) sont dans le [glossaire transverse](../../../architecture/glossary.md).

| Terme | Nom dans le code | Définition |
|---|---|---|
| **Auteur** | `ownerId` | Le partenaire à qui appartient l'envie, celui qui l'a créée |
| **Mes envies / Ses envies** | `ownerId` de la requête ou de l'autre | Ma liste, ou celle de mon âme sœur, vue en lecture |
| **Titre** | `WishTitle` | Le nom de l'envie, obligatoire |
| **Prix** | `WishPrice` | Un montant en euros, facultatif |
| **Taille, pointure, couleur** | `size`, `shoeSize`, `color` | Des précisions libres et facultatives |
| **Lien** | `WishLink` | L'adresse de la page où l'acheter, facultative |
| **Note** | `WishNote` | Un texte simple et facultatif sur la fiche |
| **Photo** | `WishPhoto` | L'image de la fiche, prise sur le téléphone ou lue sur la page du lien |
| **Remplir** | `WishLinkPreview` | Lire titre, image et prix sur la page du lien pour préremplir la fiche |
| **Niveau d'envie** | `WishDesireLevelEnum` (`HIGH`, `MEDIUM`, `LOW`) | Affiché « Coup de cœur », « Très envie », « Petite envie », en trois, deux ou un cœur |
| **Étiquette d'envie** | `WishLabel` | Un nom et une couleur communs au couple, posés sur une envie pour la filtrer |
| **Je m'en occupe** | `WishClaim` | Le partenaire qui n'est pas l'auteur prend l'envie pour l'offrir ; l'auteur ne le voit jamais |
| **À offrir** | `WishClaim` du partenaire | La liste des envies de l'autre que j'ai prises |
| **Acheté** | `WishClaim.purchased` | La case que je coche dans « À offrir » quand le cadeau est acheté ; l'auteur ne la voit pas |
| **Mettre de côté / remettre dans mes envies** | `Wish.setAside()` / `Wish.restore()`, `WishStatusEnum` (`AVAILABLE`, `SET_ASIDE`) | L'auteur compte se l'acheter : l'envie est grisée et ne se prend plus ; il peut la rendre disponible |
| **Mes idées** | `GiftIdea` | Une idée de cadeau qu'un partenaire garde pour l'autre, que l'autre ne voit jamais (décision 0066) |
| **Je vais l'offrir** | `GiftIdea.plan()` / `unplan()`, `planned` | Faire passer une idée dans « À offrir », ou l'en retirer |
