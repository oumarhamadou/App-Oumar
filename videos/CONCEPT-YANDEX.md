# Concept vidéo « Все сервисы — на связи » · Яндекс 360 (version russe)

Vidéo : [`renders/promo-ru-yandex.mp4`](./renders/promo-ru-yandex.mp4) · 18,3 s · 1920×1080 · 30 i/s · voix off russe

Variante sans voix off (musique et bruitages seuls) : [`renders/promo-ru-yandex-sans-voix.mp4`](./renders/promo-ru-yandex-sans-voix.mp4)

## L'idée

On garde la grammaire visuelle de la vidéo de référence (titre qui se décode, barres en dégradé qui se referment en anneau, révélation liquide vers un univers clair, grille « workflow », orbite d'outils) et on l'applique à l'écosystème de travail **Яндекс 360**. Le message tient en une phrase : *tous vos outils de travail Yandex sont connectés, au même endroit*.

Trois choix adaptent la référence à Yandex :

1. **Palette chaude** : l'arc-en-ciel de la référence devient un dégradé rouge → orange → jaune (#FC3F1D → #FFDD00), proche des couleurs de Yandex. Le flash des pastilles passe du cyan au jaune.
2. **Les outils deviennent les services Yandex** : Алиса, Диск, Телемост, Документы, Мессенджер, Почта.
3. **Une voix off qui illustre chaque texte** : chaque plan est lu, et chaque pastille apparaît à l'instant où la voix prononce son nom. Une carte finale « Яндекс 360 » reprend le décodage du titre et les barres de l'intro pour boucler la vidéo.

Cible : équipes et PME russophones qui travaillent avec plusieurs outils dispersés. Objectif : notoriété et considération de Яндекс 360.

## Storyboard

| # | Temps | À l'écran (RU) | Traduction FR | Voix off | Son |
| --- | --- | --- | --- | --- | --- |
| 1 | 0:00 – 0:01,4 | Fond noir. **« Создайте »** se décode (glitch rouge-orangé), **« своё »** tombe d'en haut | « Créez votre » | « Создайте своё — | Glitchs numériques, nappe d'intro |
| 2 | 0:01,4 – 0:01,8 | Recul : le titre rétrécit d'un coup | | | Le rythme démarre |
| 3 | 0:01,8 – 0:03,5 | **« следующее / большое дело »** ; deux barres en dégradé glissent depuis les bords, se courbent et tournent en anneau | « prochain grand projet » | …следующее большое дело. » | Whoosh, montée |
| 4 | 0:03,5 – 0:04,0 | Une tache blanche aux bords ondulés envahit l'écran : passage au clair | | | Impact |
| 5 | 0:04,0 – 0:07,1 | Grille de panneaux gris clair ; **« Ваш рабочий процесс »** s'écrit lettre par lettre, puis **« проще и быстрее »** | « Votre façon de travailler — plus simple et plus rapide » | « Ваш рабочий процесс — проще и быстрее. » | Rythme, voix au premier plan |
| 6 | 0:07,1 – 0:12,9 | **« Все сервисы — на связи »** au centre, cercles concentriques ; six pastilles surgissent une à une (flash jaune) | « Tous les services — connectés » | « Все сервисы — на связи. Алиса, Диск, Телемост, Документы, Мессенджер, Почта. » | Un « pop » par pastille |
| 7 | 0:12,9 – 0:18,3 | Les pastilles convergent vers le centre ; carte finale **« Яндекс 360 »** (« 360 » en dégradé qui tombe), barres latérales, slogan **« Всё для работы — в одном месте »** mot à mot | « Yandex 360. Tout pour le travail, au même endroit » | « Яндекс 360. Всё для работы — в одном месте. » | Impact, accord final, fondu |

## Script voix off

Les accents toniques (´) sont ceux donnés au moteur de synthèse pour forcer la prononciation.

| Réplique | Texte russe | Traduction |
| --- | --- | --- |
| 1 | Созда́йте своё — сле́дующее большо́е де́ло. | Créez votre prochain grand projet. |
| 2 | Ваш рабо́чий проце́сс — про́ще и быстре́е. | Votre façon de travailler : plus simple et plus rapide. |
| 3 | Все сервисы — на свя́зи. Алиса, Диск, Телемо́ст, Докуме́нты, Мессенджер, Почта. | Tous les services sont connectés. Alice, Disque, Télémost, Documents, Messagerie, Mail. |
| 4 | Я́ндекс три́ста шестьдеся́т. Всё для рабо́ты — в одно́м ме́сте. | Yandex 360. Tout pour le travail, au même endroit. |

Voix actuelle : synthèse neuronale hors ligne (Piper, voix `denis`, jeu de données CC0). Une transcription automatique de la vidéo finale (Whisper) retrouve toutes les phrases ; seuls les noms de services sont parfois translittérés en latin. Pour la version diffusée, enregistrer un comédien ou utiliser une voix Yandex SpeechKit : le minutage est dans `src/config.ts` et `scripts/make_audio.py`.

## Son

Musique originale synthétisée par script, environ 120 BPM : kick, clap, charleston, basse, nappe, arpèges. La musique baisse automatiquement d'environ 8 dB sous la voix. Bruitages calés à l'image : glitchs du titre, whoosh, montée vers la transition, impact, « pop » accordés pour chaque pastille, accord final. Mixage à −14 LUFS, le niveau courant des plateformes vidéo.

## Identité visuelle

- Police : Onest (grotesque géométrique avec cyrillique, licence libre). Pour une production officielle, remplacer par la typographie de la marque.
- Couleurs : noir #000 → fonds clairs #FAFAFA / #EEEDF2, texte #121214, dégradé #FC3F1D → #FF6A13 → #FFB000 → #FFDD00.
- Pictogrammes : dessins génériques qui évoquent chaque service, pas les logos officiels.

## Diffusion sur Yandex : pistes

- **Yandex Direct** (campagnes avec vidéo, diffusion sur le réseau publicitaire de Yandex) : la version 16:9 est prête. Prévoir aussi un **9:16** pour le mobile et Дзен, et un **1:1**. Le projet Remotion permet d'ajouter ces formats en changeant la taille de composition et quelques positions.
- **Version courte 6 s** pour la répétition : plans 1 → 3 accélérés, puis l'orbite, puis la carte finale (« Яндекс 360. Всё для работы — в одном месте »).
- **Sous-titres** : le texte à l'écran reprend déjà la voix, donc la vidéo reste lisible sans le son.
- Vérifier avant export les spécifications en vigueur dans l'aide Yandex Direct (durées, poids, débit).
- **Marquage publicitaire** : en Russie, une publicité en ligne doit porter la mention « Реклама », l'identité de l'annonceur et un identifiant erid (marquage via un opérateur ОРД). À intégrer en surimpression lors de la mise en diffusion.

## Points d'attention

- « Яндекс », « Яндекс 360 », « Алиса » et les noms des services sont des marques de Yandex. Cette vidéo est une **maquette de concept** : sa diffusion comme publicité suppose l'accord de Yandex (ou une commande de sa part) et, dans ce cas, l'utilisation des logos, polices et chartes officiels.
- La voix de synthèse est utilisable commercialement (jeu de données CC0). Si la voix est remplacée, refaire le calage des pastilles sur les nouveaux mots.

## Version française (pour mémoire)

[`renders/promo-fr.mp4`](./renders/promo-fr.mp4) · 7,6 s, même rythme que la référence, sans voix : « Créez votre » → « prochain grand projet » → « Votre workflow » → « Tous vos outils, connectés » avec Gemini, OpenAI, Lovable, Slack, Claude et Cursor en orbite. On peut lui ajouter une voix off française de la même manière (voix Piper française disponible).
