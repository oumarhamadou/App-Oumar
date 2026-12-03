# Montage vidéo — « Money is freedom »

Montage Remotion du discours (1452×1080, 30 i/s, 17,2 s : même format et même durée que la vidéo d'origine).
Le style typographique et les animations reprennent la vidéo de référence :

- mots qui apparaissent au rythme de la voix (calés mot à mot sur une transcription) ;
- petits mots fins (Inter Light) avant ou après un mot clé en gros (Inter Black, Archivo condensé ou étendu) ;
- sorties franches au cut, accent doré `#E2C044`.

Effets :

- **Différence** (comme le mode de fusion de Premiere Pro) : `POWER`, `ADAPT`, `advantage`, `CRUSHED.`
  et un flash inversé de 2 images sur l'impact final.
- **Texte derrière la personne** : `MONEY`, `CHANGE`, `PROSPER`, `CAN / NOT`. Le mur vert est détouré à chaque image
  (`public/cutout/`), puis la personne est replacée par-dessus le texte.
- **Caméra virtuelle** : zooms (punch-ins) sur le rythme des phrases, travelling avant lent sur la fin,
  secousse sur « crushed », suivi du visage pour rester cadré sur l'orateur, bande noire du haut masquée.
- Son d'origine uniquement, sans musique.

## Fichiers

- `src/Montage.tsx` : la timeline (chaque mot avec son image d'apparition et sa position).
- `src/camera.ts` : zooms, recadrage et secousse.
- `src/Word.tsx` : animations des mots (fondu + flou, pop, montée, largeur variable, interlettrage).
- `scripts/prepare_assets.py` : prépare `public/source.mp4`, les détourages et `src/data/face.ts`.
- `scripts/transcribe.py` : transcription mot à mot (faster-whisper) qui a servi à caler les mots.

La vidéo source et les détourages ne sont pas versionnés. Pour les regénérer :

```bash
pip install numpy opencv-python-headless
python3 scripts/prepare_assets.py /chemin/vers/la/video.mov
```

## Commandes

```bash
npm i
npm run dev        # Remotion Studio
npx remotion render Montage out/montage.mp4 --codec=h264 --crf=15 --image-format=png \
  --audio-bitrate=320k --color-space=bt709
```
