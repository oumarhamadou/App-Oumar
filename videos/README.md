# Vidéos promo FR / RU (Remotion)

Deux vidéos 1920×1080 à 30 i/s inspirées de la vidéo de référence (typographie qui se « décode », barres en dégradé qui se courbent en anneau, révélation liquide, grille « workflow », orbite d'outils) :

| Fichier | Langue | Durée | Contenu |
| --- | --- | --- | --- |
| `renders/promo-fr.mp4` | Français | 7,6 s | Version fidèle au rythme de la référence, musique et bruitages originaux, sans voix |
| `renders/promo-ru-yandex.mp4` | Russe | 18,3 s | Concept Яндекс 360 avec voix off qui lit les textes à l'écran |
| `renders/promo-ru-yandex-sans-voix.mp4` | Russe | 18,3 s | Même vidéo, musique et bruitages seuls (sans voix off) |

La note de concept (storyboard, textes, voix off, diffusion sur Yandex) est dans [`CONCEPT-YANDEX.md`](./CONCEPT-YANDEX.md).

## Prévisualiser et rendre

```bash
cd videos
npm install
npm run dev          # Remotion Studio : compositions PromoFR et PromoRU
npm run render:fr    # → renders/promo-fr.mp4
npm run render:ru    # → renders/promo-ru-yandex.mp4
npm run render:ru-novo  # → renders/promo-ru-yandex-sans-voix.mp4
```

Les textes, couleurs, pastilles et le minutage de chaque langue se règlent dans `src/config.ts`.

## Son

La bande-son (`public/audio/<langue>/mix.wav`) est générée par `scripts/make_audio.py` : rythme synthétisé (kick, clap, charleston, basse, nappe, arpèges), bruitages calés sur l'animation (glitch, whoosh, montée, impact, « pop » des pastilles) et, pour le russe, la voix off avec la musique atténuée dessous. Tout est synthétisé : aucun extrait de la vidéo de référence n'est réutilisé.

```bash
pip install numpy scipy pyloudnorm   # + ffmpeg
python scripts/make_audio.py fr ru ru-novo
```

La voix off russe vient de [Piper](https://github.com/OHF-Voice/piper1-gpl), voix `ru_RU-denis-medium` (jeu de données CC0). Pour la régénérer : `scripts/make_voice.sh` (instructions en tête du fichier). Si les durées changent, reporter les nouveaux repères dans `src/config.ts` et `scripts/make_audio.py`.

## Arborescence

- `src/scenes/` : `DarkIntro` (titre + anneau), `BlobReveal` (transition liquide), `GridScene`, `OrbitScene`, `EndCard` (carte Яндекс 360)
- `src/components/` : texte qui se décode, trait en dégradé à courbure variable, pictogrammes génériques
- `public/fonts/` : police Onest (SIL Open Font License), latin + cyrillique
- `scripts/stills.mjs` : planche d'images fixes pour vérifier une composition (`node scripts/stills.mjs PromoRU /tmp/stills 0,60,120`)

## Licences

- Remotion est gratuit pour les particuliers et les petites structures ; certaines entreprises ont besoin d'une [licence société](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- Les pictogrammes des pastilles sont des dessins génériques, pas les logos officiels des services cités.
