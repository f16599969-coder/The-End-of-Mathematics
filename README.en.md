# The End of Mathematics II · The Other Side

[**Enter the gallery**](https://f16599969-coder.github.io/The-End-of-Mathematics/en.html)　·　[中文展馆](https://f16599969-coder.github.io/The-End-of-Mathematics/)　·　[中文说明](README.md)　·　[Downloads](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/tag/v1.0.0)　·　[Commercial licensing](https://github.com/f16599969-coder/The-End-of-Mathematics/issues/new?template=commercial.md)

A white lighthouse hangs upside down above a red sailboat. If you keep sailing straight ahead, can you reach the sky above you?

[![A red sailboat beneath an upside-down sea](media/previews/01.webp)](https://f16599969-coder.github.io/The-End-of-Mathematics/en.html)

Put on headphones and press **N** for a five-minute, 36-second journey. Your browser draws all six worlds in real time. Press **Space**, then **Enter** to take the camera off its path. Press **Esc** to return to the screening where you left it.

**Free for noncommercial use. For commercial screenings, advertising, monetized videos, product integration or any other commercial use, [contact the author](https://github.com/f16599969-coder/The-End-of-Mathematics/issues/new?template=commercial.md) for written permission first.** Requests are public. Leave out personal details, prices and confidential information. [License](LICENSE) · [Credits](CREDITS.md)

## Explore the rooms

| 07　Tides Above | 08　Resonance | 09　Living Islands |
| --- | --- | --- |
| [![Tides Above](media/previews/01.webp)](prints/01.jpg) | [![Resonance](media/previews/06.webp)](prints/06.jpg) | [![Living Islands](media/previews/08.webp)](prints/08.jpg) |
| **00:00**　Tap the water below the falls to reverse the current. | **00:40**　Play two notes and watch the dunes rearrange themselves. | **01:25**　Swim out of the forest and turn around to see what it grows on. |

| 10　Paper Metropolis | 11　Sun Foundry | 12　The Other Side |
| --- | --- | --- |
| [![Paper Metropolis](media/previews/10.webp)](prints/10.jpg) | [![Sun Foundry](media/previews/15.webp)](prints/15.jpg) | [![The Other Side](media/previews/17.webp)](prints/17.jpg) |
| **02:20**　Fold the riverbanks together and watch the train cross the gap. | **03:15**　Reverse the flywheels, then ignite a star at the core. | **04:20**　Follow the gold line to the white lighthouse. Look up. |

Press **1–6** to enter rooms 07–12. **G** takes you to the waterfront. **I** opens the field notes. **C** captures a view and **B** opens your collection. After the screening, press **U** for a two-minute tour of the final stretch. Press **K** along the way to jump to any of 14 landmarks.

[18 landscape prints in 4K](prints/)　·　[English route map](prints/route-en.jpg)　·　[中文航线图](prints/route-zh.jpg)

<details>
<summary>After the film · Why is the lighthouse in the sky?</summary>

Take a strip of paper, give one end a half turn and tape the ends together. Follow the centerline all the way around. You return to the same spot facing the other side of the paper. It takes a second lap to return to your original orientation. This shape is called a Möbius strip.

Imagine laying an ocean along that strip. From the boat, you look up and see a lighthouse. When you reach the lighthouse and look up, you see your own red sail above you. Each is in the other’s sky.

</details>

## Offline gallery and 4K film

- **Live screening**　Download the [English](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-en.html) or [Chinese](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-zh-CN.html) standalone HTML file. Open it in desktop Edge or Chrome with graphics acceleration enabled. The screening, interactive rooms and audio work offline. The film and full-size prints are separate downloads.
- **Film**　3840 × 2160 at 60 fps, H.264 with AAC stereo, 6.56 GB. The closing lines appear in English and Chinese. Download all eight parts below into one folder and keep the original filenames. Individual parts cannot play on their own.

[001](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.001) · [002](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.002) · [003](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.003) · [004](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.004) · [005](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.005) · [006](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.006) · [007](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.007) · [008](https://github.com/f16599969-coder/The-End-of-Mathematics/releases/download/v1.0.0/The-Other-Side-4K60.mp4.008)

Choose **Film → Open local MP4** in the gallery and select all eight files together. Return to **Film** to save a single MP4. Your files stay on your device.

Alternatively, put [join-film.py](tools/join-film.py) in the same folder and run `python join-film.py` with Python 3. It checks SHA-256 before and after assembly, keeps the eight parts and writes `The-Other-Side-4K60.mp4`. Allow about 6.6 GB of extra space.

Film SHA-256　`a8279e13d69ecc43e1f089748e422e08d401b31ee293ab716834c445850cf0fc`

## Build the gallery

Run `node tools/build.cjs` from the root with Node.js 18 or newer. It writes the bilingual website to `site/` and the offline files to `dist/`. No packages are required. To preview the site locally, run `python -m http.server 8080 --directory site --bind 127.0.0.1`. The build creates the gallery. The film was rendered separately and is available in the release.

This repository covers Volume II. Look for landmarks from the first volume in the final room.
