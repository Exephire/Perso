# Les murs expliqués — série de reels

Reels verticaux (1080×1920, 30 i/s), dans le style des reels pédagogiques de @maison.expliquee :
fond sombre avec lueur orange et bokeh, une coupe franche toutes les 2-3 s, des étiquettes en
MAJUSCULES qui « poppent », des sous-titres karaoké mot à mot (mot actif en jaune), une mascotte
(un gecko, création originale) et un appel à l'action à la fin.

| Épisode | Sujet | État |
|---|---|---|
| 1 | Comment on construit une maison | `ep1/reel-ep1.mp4` (45 s) |
| 2 | Béton, brique, parpaing | à faire |
| 3 | Le placo | à faire |
| 4 | Reconnaître son mur | à faire |
| 5 | Quelle cheville choisir | à faire |

## Vidéo « Quel mur, quelle cheville ? »
`fixations/video-fixations.mp4` : 2 min 30 en vertical, même style. Elle explique comment
reconnaître son mur (toc-toc, couleur de la poussière), puis quoi utiliser dans le béton, la
brique pleine, la brique creuse et le parpaing, et le placo (crochet X, autoforeuse, Molly,
bascule, montants), avec les bons réflexes (prises, trous de locataire) et un résumé.
Animation : `fixations.html` (fonctions communes dans `lib.js`).
Construction : `./build.sh fixations dossier_modeles fixations.html`.

## Fabrication
- `epN/script.json` : le texte (`show` = sous-titres, `say` = prononciation si différente).
- `tts.py` : voix Kokoro (`ff_siwis`), phrase par phrase, et timeline mot à mot.
- `reel.html` : toute l'animation (canvas), pilotée par la timeline. Ouvre `reel.html?ep=ep1` pour l'aperçu.
- `render.js` : capture image par image avec Playwright.
- `sound.py` : musique, ducking sous la voix et bruitages calés sur les événements de l'animation.
- `build.sh epN dossier_modeles` : tout d'un coup.
