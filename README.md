# Carnet de voyages

Un site statique : photos, programmes et cartes, en français et en anglais.

Les textes et les dates sont dans `contenu.bin`, chiffré en AES-256-GCM. La clé se trouve dans le lien envoyé aux amis, après le `#`, et n'est jamais transmise au serveur ni enregistrée ici. Sans elle, la page affiche seulement un champ pour coller le lien.

Mise à jour : `CLE=... node outils/construire.mjs <dossier de l'appli> <date>`.

Photos : voir [CREDITS.md](CREDITS.md).
