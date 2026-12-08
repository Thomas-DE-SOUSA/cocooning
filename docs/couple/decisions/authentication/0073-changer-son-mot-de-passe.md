---
nature: produit
status: acceptée
date: 2026-12-08
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-08
validated-on: 2026-12-08
supersedes:
superseded-by:
premortem:
---

# 0073: Changer son mot de passe depuis « Nous »

## Contexte

Aucun partenaire ne peut changer son mot de passe (écart [authentication 003](../../gaps/authentication.md)) : le 2026-12-07, celui de Pauline a été changé à la main en base, à sa demande, et collé dans une conversation. Le propriétaire demande le 2026-12-08 « Changer mon mot de passe ». Maquette `Nous-reglages` de la planche (feuille « Mot de passe » ouverte depuis la carte « Ce téléphone »), validée le même jour : « je valide ».

## Décision

- **Où** : un bouton « Changer mon mot de passe » dans la carte « Ce téléphone » de « Nous », au-dessus de « Se déconnecter ». Il ouvre une feuille : « Mot de passe actuel », « Nouveau mot de passe », « Confirmer le nouveau mot de passe », puis « Changer le mot de passe ».
- **Le mot de passe actuel est demandé** : un téléphone resté ouvert ne suffit pas à changer le mot de passe. Un mot de passe actuel faux est refusé sans dire autre chose (R3), et compte dans les cinq essais en quinze minutes de l'adresse du compte (R7).
- **Le nouveau suit R2** (12 à 128 caractères, haché en Argon2id) ; il doit différer de l'actuel ; la confirmation est vérifiée sur le téléphone.
- **Les autres téléphones sont déconnectés** : la version de session du compte augmente, comme à la déconnexion (R5). Le téléphone qui a fait le changement reçoit une nouvelle session dans la même réponse et reste connecté. Les sessions de l'autre partenaire ne changent pas.
- **Côté serveur** : une route `PUT /authentication/password` de la session courante, un use case `ChangePasswordUseCase` du contexte `authentication`, `Account.changePassword` (nouveau hachage, version de session + 1), sans événement d'outbox ni notification.
- **Réinitialiser un mot de passe oublié** reste hors de ce changement : aucun e-mail n'est envoyé (glossaire, « Adresse e-mail ») ; en cas d'oubli, le propriétaire change le hachage sur la VM, comme le 2026-12-07.

## Alternatives écartées

- **Sans le mot de passe actuel** : n'importe qui tenant le téléphone déverrouillé prendrait le compte.
- **Déconnecter aussi ce téléphone** : il faudrait se reconnecter aussitôt avec le mot de passe qu'on vient de taper.
- **Un lien de réinitialisation par e-mail** : l'app n'envoie aucun e-mail.

## Conséquences

- Règle R8 dans [les règles des comptes](../../business-rules/authentication/rules.md) ; l'écart authentication 003 ne garde que la réinitialisation.
- Lots : serveur, client, écran, release.

## Risques

- Un partenaire qui oublie son nouveau mot de passe dépend toujours du propriétaire et de la VM.
