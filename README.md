# Camelot set builder

Outil web pour construire un set DJ avec les règles de la roue Camelot.
Une seule page (`index.html`, HTML + CSS + JS sans dépendance), installable en PWA et utilisable hors ligne.

## Utilisation

1. Importer une playlist : `.m3u`/`.m3u8`, export `.txt` de Rekordbox (UTF-8 ou UTF-16) ou texte collé, un titre par ligne.
2. Choisir le premier titre, puis enchaîner avec les titres compatibles proposés.
3. Toucher un titre (dans le set ou dans les suggestions) montre ce qui peut le suivre ; « Retour à la fin » revient au dernier titre du set.
   - Titre du set : « + » insère après lui.
   - Titre pas encore dans le set : « + » ajoute ce titre puis celui choisi.
4. Glisser un titre du set par sa poignée ⋮⋮ pour changer l'ordre.
5. « Modifier » permet de renommer la playlist et de corriger titre, clé, BPM et durée, d'ajouter ou de supprimer des titres.
6. Les playlists et les sets sont enregistrés dans le navigateur ; « Sauvegarder » crée un fichier JSON à garder en lieu sûr.

## Installer

- iPhone : ouvrir la page dans Safari, puis Partager → Sur l'écran d'accueil.
- Mac : ouvrir la page dans Safari, puis Fichier → Ajouter au Dock.

## Développement

- Tests : `node test.js`
- Ajouter une règle : une ligne dans le tableau `RULES` de `index.html`.
- Seuil d'alerte BPM : `BPM_TOLERANCE` dans `index.html`.
- Après une modification, changer le nom du cache dans `sw.js` (`camelot-v3` → `camelot-v4`) pour que les appareils installés se mettent à jour.
