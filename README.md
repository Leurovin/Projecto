# Projecto — accès hors ligne (GitHub Pages)

Version 1.20.0 · 06/12/2026

Application installable : elle s'ouvre sans réseau, garde une copie locale de vos projets et envoie vos modifications dès que la connexion revient. Les données restent dans votre Google Sheet.

## Mise en ligne (une seule fois)

1. **Apps Script** : remplacez `Code.gs` et `Setup.gs` par les versions 1.20.0, rechargez le Sheet, puis *Déployer > Gérer les déploiements > modifier > Nouvelle version*. Réglages du déploiement : *Exécuter en tant que : moi* et **Accès : tout le monde** (les mots de passe et PIN de Projecto protègent toujours les données).
2. **GitHub** : créez un dépôt (par exemple `projecto`), puis *Add file > Upload files* et glissez **tous les fichiers de ce dossier** (y compris `.nojekyll`), puis *Commit changes*.
3. **GitHub Pages** : *Settings > Pages > Build and deployment > Deploy from a branch > main / (root) > Save*. L'adresse est `https://<votre-compte>.github.io/projecto/`.
4. **Premier lancement** : ouvrez cette adresse, collez l'adresse du déploiement Apps Script (celle qui finit par `/exec`), puis connectez-vous comme d'habitude. Pour ne plus avoir à la coller, renseignez-la dans `config.js`.
5. **Installation** : Chrome / Edge : icône « Installer » dans la barre d'adresse. Android : menu ⋮ > *Installer l'application*. iPhone : Partager > *Sur l'écran d'accueil*.

## Utilisation hors ligne

- Ouvrez l'application une fois avec du réseau et connectez-vous : la copie locale se crée.
- Sans réseau, le bandeau « Hors ligne » apparaît ; vous continuez avec la copie. Les modifications s'envoient au retour du réseau (même mécanisme que l'application Google).
- Il faut du réseau pour : pièces jointes, administration, rappels, comptes et appareils.

## Mises à jour

Remplacez les fichiers du dépôt par ceux du nouveau zip (sauf `config.js` si vous l'avez rempli), *Commit changes*. Sur l'appareil, fermez complètement l'application puis rouvrez-la avec du réseau : la nouvelle version s'installe seule.

## Couper l'accès

Dans l'onglet `Parametres` du Sheet, mettez `GitHub_Actif` à `Non` : l'application GitHub n'obtient plus de réponse (la page Google habituelle continue de fonctionner).

## Fichiers

`index.html` (application), `transport.js` (liaison avec Apps Script), `sw.js` (copie hors ligne), `manifest.webmanifest` et icônes (installation), `config.js` (adresse du serveur).
