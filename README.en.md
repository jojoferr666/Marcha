# Marcha

Editor for railway networks, timetables and train graphs. The same editor in the browser, on the computer and on Android, and the same project file (`.fpl`), which also opens in FPLedit.

**[Open the editor](https://jojoferr666.github.io/Marcha/editor/index.html?idioma=en)** · [Site](https://jojoferr666.github.io/Marcha/en/) · [Manual](https://jojoferr666.github.io/Marcha/en/documentacao.html) · [Tutorials](https://jojoferr666.github.io/Marcha/en/tutoriais.html) · [Examples](https://jojoferr666.github.io/Marcha/en/exemplos.html) · [Download](https://github.com/jojoferr666/Marcha/releases) · [Manual as PDF](docs/manuais/marcha-manual-en.pdf)

[Ler em português](README.md)

![A train graph on the left and the network with moving trains on the right](docs/en/imagens/espaco.webp)

## What it does

| | |
| --- | --- |
| **Network** | Write or paste several stations in a row. Map and diagram, like a metro map. Tracks with a name, platform, length and direction. |
| **Trains** | Services with a frequency and a return trip, rebuilt when you change the frequency. Drag on the graph, type in the timetable, paste from Excel. |
| **Board** | The tracks one by one, with moving trains. Divert a train for that day only or for good. |
| **Rolling stock** | Locomotives, multiple units, coaches, trainsets and rosters. Each trainset can have a different roster each day; if it ends far away, there are proposals to bring it back. |
| **Staff** | Shifts for drivers, conductors and catering, each with their own rules for driving, breaks and rest. |
| **Conflicts** | Single track, stations, block sections, margins, rolling stock, shifts and connections. Solve them one by one or all at once. |
| **Delays** | Who waits for whom, where trains overtake and which connections are missed. |
| **Times and capacity** | Times calculated from forces, gradients and curves. Capacity with the UIC Code 406 method. Planning figures, not certified ones. |
| **Calendar** | Days of the week, holidays, exceptions and variants for works. |
| **Documents** | Station timetable, graph, working timetable, line timetable, trainset timetable, shift sheets, diversions and running time report. |
| **Data** | Reads `.fpl`, CSV, Excel, GTFS, OpenStreetMap and timetables exported from NIMBY Rails. Writes `.fpl`, CSV, Excel, GTFS, PDF, HTML, SVG and PNG. |
| **Two devices** | The same file in a shared folder, with changes from both sides merged. |

What is missing is under [What it does not do](https://jojoferr666.github.io/Marcha/en/documentacao.html#falta).

## Running it

| I want | I need | I do |
| --- | --- | --- |
| To use it in the browser | nothing | open the address above; after the first time it opens without the internet |
| The site on this computer | Node.js 22.12 | `npm run site` and open the address it shows |
| The computer app | Node.js 22.12 | `npm install` (first time only) and `npm start` |
| The computer installer | the same | `npm run instalador`; it goes to `instaladores/` |
| The Android app | Android Studio | open the `android/` folder and press **Run** |

In Windows PowerShell write `npm.cmd` instead of `npm` if you see “running scripts is disabled”.

## The code

There is no build step and there are no libraries: plain JavaScript files, loaded in order by `docs/editor/index.html`. Names and comments are in Portuguese; `idioma.js` translates the screen. The [Portuguese README](README.md) lists what each file holds and how to release a version.

## Tests

```
npm install --no-save playwright
npx playwright install chromium
npm test
```

They open the editor in Chrome. They do not cover a real Android phone, macOS, Firefox or Safari.

## Privacy

Projects stay on your device. Marcha has no accounts and no server. It uses the internet only for the map and the OpenStreetMap search, when you ask for them, and to ask GitHub which version is the latest. In the apps you can turn that off under Settings › Look.

## Credits

- Barlow typeface, SIL OFL 1.1 licence (`docs/editor/letras/`).
- Lucide icons, ISC licence.
- Maps © OpenStreetMap contributors, ODbL licence.
- `.fpl` format from FPLedit and JTrainGraph. Marcha does not use their code and is not part of either.

The stations in some examples are real. The timetables are made up.
