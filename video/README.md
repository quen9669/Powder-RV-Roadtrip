# « La Ligne blanche » : le film des cinq itinéraires

Documentaire de 10 minutes (1080p, 24 i/s, narration française) qui compare les cinq
itinéraires du site : avantages, inconvénients, descentes mythiques, paysages et faune.

La vidéo (plusieurs centaines de Mo) n'est pas versionnée ; ce dossier contient de quoi la refaire.

| Fichier | Rôle |
|---|---|
| `narration.py` | (`work/script.py` pour les outils) Texte de la voix off, phrase par phrase |
| `film.srt` | Sous-titres français |
| `tools/edl.py` | Montage : chaque plan, durée, titre et musique |
| `tools/comp.py`, `tools/build.py` | Habillage, étalonnage, ralentis, rendu des séquences |
| `tools/terra.py`, `tools/shots.py` | Survols 3D (relief et images satellite réels) |
| `tools/rmap.py`, `tools/mapshot.py` | Cartes animées des itinéraires |
| `tools/tts.py`, `tools/asr.py` | Voix de synthèse et contrôle par transcription |
| `tools/mix.py` | Mixage voix / musique / ambiances |
| `tools/qa.py` | Contrôle : images noires, figées, planches-contact |

## Chiffres du tableau final

Marge = 3 900 km − distance de l'itinéraire. Le reste vient de `src/data/`.

## Sources et licences

- **Images animées** : National Park Service (Yellowstone, Grand Teton, domaine public) ; Coverr (licence libre).
  Les animaux ont été filmés à Yellowstone, sauf les wapitis du National Elk Refuge.
  Les plans Coverr (route, skieur vu du ciel, montagnes) sont des plans d'illustration, pas les stations citées.
- **Relief et cartes** : Copernicus Sentinel-2 et DEM GLO-30, USGS 3DEP, OpenSkiMap et OpenStreetMap (ODbL), Natural Earth.
- **Musique** : Scott Buckley, CC BY 4.0, www.scottbuckley.com.au.
- **Loups** : enregistrement du National Park Service.
- **Voix** : synthèse (Qwen3-TTS).
- **Photos** : `photo-credits.json` donne auteur et licence des vues identifiées sur Wikimedia Commons.
  Les autres viennent de `public/images/` sans auteur connu : à retrouver avant toute diffusion publique.

Film indépendant, sans lien avec les stations, les parcs ou une chaîne de télévision.
