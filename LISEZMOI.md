# WIHA Terrain : installation et utilisation

Application iPhone (web app) pour saisir sur le terrain les étapes des tableaux d'itinéraire (5.2, 5.3, 5.4…) et générer le rapport Word d'étude d'accès complet.

## 1. Mettre l'application en ligne (une seule fois)

L'application doit être servie à une adresse **https** pour que le GPS, l'appareil photo et le mode hors ligne fonctionnent. Il faut mettre en ligne **le contenu du dossier `wiha-terrain`** (le fichier `index.html` doit être à la racine). Trois possibilités gratuites :

**A. GitHub Pages (recommandé, durable)**
1. Créez un compte sur github.com, puis un nouveau dépôt nommé `wiha-terrain`.
2. Dans le dépôt : *Add file → Upload files*, glissez **tout le contenu** du dossier `wiha-terrain` (pas le dossier lui-même), puis *Commit changes*.
3. *Settings → Pages* : Source « Deploy from a branch », branche `main`, dossier `/ (root)`, *Save*.
4. Au bout d'une minute, l'adresse est `https://VOTRE-COMPTE.github.io/wiha-terrain/`.

Remarque : avec un compte gratuit, le dépôt est public, donc les modèles Word sont téléchargeables par quiconque connaît l'adresse. Vos données de terrain, elles, ne quittent jamais le téléphone.

**B. Netlify** : créez un compte gratuit sur netlify.com, puis glissez le dossier `wiha-terrain` sur la page *Sites → Add new site → Deploy manually*. Vous obtenez une adresse en `https://….netlify.app`.

**C. Hébergement du site de l'entreprise** : copiez le dossier dans un sous-dossier du site (par exemple `https://www.votre-site.fr/terrain/`), à condition que le site soit en https.

## 2. Installer sur l'iPhone

1. Ouvrez l'adresse dans **Safari** (pas dans Chrome).
2. Bouton *Partager* → **« Sur l'écran d'accueil »** → *Ajouter*.
3. Lancez l'application depuis l'icône **WIHA Terrain**. Autorisez la localisation et l'appareil photo à la première demande.

Après ce premier lancement avec du réseau, l'application et les six modèles Word sont stockés sur le téléphone : la saisie, les photos, le GPS et la génération du Word fonctionnent **sans réseau**. Seul le fond de carte demande du réseau (les zones déjà affichées restent consultables hors ligne).

## 3. Utilisation

Sur la page d'accueil, l'icône **corbeille** à droite d'un projet le supprime, après confirmation. Les photos sont supprimées avec le projet : exportez une sauvegarde avant si besoin.

**Nouveau projet**, en trois écrans :
1. **Type de rapport** : Éolien ou Général.
2. **Langue du rapport** : Français, English ou Deutsch. En dessous, choisissez la **langue de saisie** (Français par défaut).
3. **Nom du projet**, client (facultatif) et **titre du tableau 5.2**. Le titre est toujours demandé. Des suggestions sont proposées en un appui (« Itinéraire détaillé », « Itinéraire détaillé des pales… »), mais vous pouvez écrire le vôtre.

**Tableaux 5.2, 5.3, 5.4…** : les onglets en haut de l'écran du projet correspondent aux tableaux.
- **+ Tableau** crée le tableau suivant (5.3, puis 5.4…) et demande son titre.
- Le menu **⋯** à droite du titre d'un tableau permet de le renommer, de trier ses étapes par numéro, de le déplacer avant ou après un autre (les numéros 5.x suivent), ou de le supprimer.
- Dans le Word, chaque tableau a son propre sous-titre numéroté. À l'ouverture, Word propose de **mettre à jour le sommaire** avec les nouveaux titres : répondez *Oui*.
- Le tableau récapitulatif 6.1 regroupe les étapes de tous les tableaux, avec une ligne d'intertitre par tableau (« 5.3 – … »).

**+ Étape** (ajoutée dans le tableau affiché) :
- **Tableau** (s'il y en a plusieurs) : permet de déplacer l'étape vers un autre tableau.
- **Numéro** : libre (7, 7bis, 12…), propre à chaque tableau. Le numéro suivant est proposé automatiquement. Il apparaît tel quel dans les tableaux 5.2 et 6.1, ce qui permet d'insérer plus tard une étape « 7bis » dans un Word déjà créé.
- **Criticité** : donne la couleur du numéro dans le Word.
- **Commentaire** : remplace « XX ».
- **À aménager / enlever** et **À aménager / poser** : chaque ligne devient une puce.
- **Coordonnées** :
  - **Carte** : vue satellite ou plan. Touchez la carte pour poser le marqueur, faites-le glisser pour l'ajuster, puis *Valider*.
  - **Ma position actuelle** : enregistre directement la position GPS.
  - **Saisir / coller** : accepte « 48.57341, 7.81235 » ou un lien Google Maps.
- **Photo** : ouvre l'appareil photo, une photo par appui, 3 au maximum. Chaque photo est enregistrée en paysage **1600 × 1200**. Une photo dans un autre format est recadrée au centre.
- **Valider l'étape** : enregistre l'étape et revient à la liste. Si le numéro existe déjà, l'application le signale.

**Simulation de giration 2D** : dans le formulaire d'une étape, activez l'interrupteur **Simulation de giration 2D**, à côté du numéro.
- Il ne reste alors que le numéro et la criticité à choisir. Sur une nouvelle étape, la criticité de l'étape précédente est reprise si vous n'en avez pas choisi.
- Le commentaire est fixe : « Simulation de giration 2D », traduit selon la langue du rapport.
- Dans le Word, la ligne contient ce titre et un grand cadre en pointillés sur la largeur des colonnes texte et photos. Collez-y l'image de la simulation en modifiant le rapport, comme pour les cartes.
- Ces étapes n'apparaissent pas dans le tableau récapitulatif 6.1.
- En désactivant l'interrupteur, une simulation redevient une étape normale.

**Liste des étapes** :
- Appuyer sur une étape pour la **modifier**.
- **Dupliquer** : la copie prend le numéro suivant libre, modifiable.
- **Supprimer**.
- Flèches pour **réordonner**, ou menu **⋯ → Trier les étapes par numéro**.

**Rapport Word** : choisissez la langue du rapport à chaque export (celle du projet est proposée par défaut).
- Même langue que la saisie : le Word est créé directement.
- Langue différente : vos textes et les titres des tableaux sont **traduits automatiquement**, puis un écran de **relecture** affiche chaque texte d'origine et sa traduction, modifiable. Vos corrections sont gardées pour les exports suivants, tant que le texte d'origine ne change pas. Appuyez ensuite sur *Créer le Word*.
- Le Word est ensuite proposé en *Partager / Enregistrer dans Fichiers* (Mail, OneDrive, Teams…).

Ce que l'application remplit dans le Word (modèle de la langue choisie) :
- page de garde et en-tête : nom du projet et client ;
- tableaux 5.2, 5.3… : un sous-titre par tableau, une ligne par étape, numéro coloré selon la criticité, photos l'une sous l'autre (avec 3 photos, une étape tient sur une page), coordonnées cliquables vers Google Maps ;
- tableau 6.1 : récapitulatif de toutes les étapes (aménagements, latitude, longitude, complexité colorée), regroupées par tableau.

Les autres zones du modèle (cartes, dimensions, conclusion…) restent à compléter dans Word comme avant.

### Traduction

- La traduction demande du réseau au moment de l'export. Tout le reste fonctionne sans réseau.
- Par défaut, elle passe par **MyMemory** : gratuit, sans compte, 5 000 caractères par jour (environ 30 à 50 étapes). Écran d'accueil → **⋯ → Réglages de traduction** : avec votre e-mail, la limite passe à 50 000 caractères par jour.
- Pour une meilleure qualité, vous pouvez renseigner une **clé Google Cloud Translation** dans les mêmes réglages. Elle remplace alors MyMemory. Ce service est payant au-delà de son quota gratuit mensuel.
- Si la traduction échoue (pas de réseau, quota atteint), l'écran de relecture le signale : vous pouvez traduire à la main ou appuyer sur *Réessayer*.
- Relisez toujours les termes techniques (codes de panneaux, mobilier urbain) : la traduction automatique peut se tromper.

## 4. Sauvegarde

Les données sont enregistrées uniquement sur le téléphone. Si l'application est supprimée de l'écran d'accueil, elles sont perdues. Menu **⋯ → Exporter une sauvegarde (.zip)** produit un fichier contenant le projet et ses photos ; il se réimporte depuis l'écran d'accueil de l'application (**⋯ → Importer une sauvegarde**), y compris sur un autre iPhone.

Si l'iPhone recharge l'application pendant une prise de photo, la saisie en cours est conservée et rouverte automatiquement.

## 5. Mettre à jour l'application

Après avoir modifié un fichier (par exemple un modèle Word dans `templates/`), changez le numéro de version en haut de `sw.js` (par exemple `wiha-terrain-v3` → `wiha-terrain-v4`) et remettez les fichiers en ligne. Les téléphones récupèrent la nouvelle version au lancement suivant avec du réseau.

Les modèles doivent garder la même structure (titre « Titre 2 » suivi du tableau 5.2 à trois colonnes avec photo, tableau 6.1 à cinq colonnes). Le texte autour peut être modifié librement.
