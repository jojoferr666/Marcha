# Marcha

Editor for railway networks, timetables and train graphs. The same editor in the browser, on the computer and on Android, and the same project file (`.fpl`), which also opens in FPLedit.

**[Open the editor](https://jojoferr666.github.io/Marcha/editor/index.html?idioma=en)** · [Site](https://jojoferr666.github.io/Marcha/en/) · [Manual](https://jojoferr666.github.io/Marcha/en/documentacao.html) · [Tutorials](https://jojoferr666.github.io/Marcha/en/tutoriais.html) · [Examples](https://jojoferr666.github.io/Marcha/en/exemplos.html) · [Extensions](https://jojoferr666.github.io/Marcha/en/extensoes.html) · [Download](https://github.com/jojoferr666/Marcha/releases) · [Manual as PDF](docs/manuais/marcha-manual-en.pdf)

[Ler em português](README.md)

![The graph, the network and the Board docked, and the timetable in a floating window](docs/en/imagens/janelas.webp)

## What it does

| | |
| --- | --- |
| **Network** | Write or paste several stations in a row. Map and diagram, like a metro map. Tracks with a name, platform, length and direction. |
| **Trains** | Services with a frequency and a return trip, rebuilt when you change the frequency. Drag on the graph, type in the timetable, paste from Excel. |
| **Requests** | You say from where to where, how often and which connections you want. Marcha picks the minutes and shows three timetables to compare. For getting started, on simple networks. |
| **Challenges** | The same network and the same requests for you and for Marcha. Your timetable is measured against its own and gets points. |
| **Board** | The whole network track by track, with trains moving along the strokes and each line always on the same side. Change tracks, platforms and crossovers, and divert trains. Shows signals, reserved paths and standing stock. Large networks come in strips. |
| **Rolling stock** | Locomotives, multiple units, coaches, trainsets and rosters. Each trainset can have a different roster each day; if it ends far away, there are proposals to bring it back. |
| **Yard and shunting** | Rolling stock is always on some track: it leaves from where it arrived, shunts, and sleeps in the yard, the workshop or a bottomless depot. |
| **Staff** | Shifts for drivers, conductors and catering, each with their own rules for driving, breaks and rest. |
| **Conflicts** | Single track, stations, switches, block sections, margins, rolling stock, shifts and connections. Compare several solutions and what each one causes next: waiting, another track, route or day, or a bus. As a last resort, cancel a train. Each pair of trains has a single line, and anything that depends on estimated times is a minor warning. |
| **Delays** | Who waits for whom, where trains overtake and which connections are missed. Five rules for who goes first. How many arrive on time over hundreds of simulated days, and where to put slack. Run a day: the clock runs, you decide who goes, turns back, goes another way or is cancelled, and at the end you get a score. |
| **Times and capacity** | Times calculated from forces, gradients and curves. Capacity with the UIC Code 406 method. Planning figures, not certified ones. |
| **Minutes at nodes** | The network with the minutes of each service at each node, and the waits when changing. |
| **Calendar** | One week at a time in timetables with dates. Days of the week, holidays, exceptions and variants for works, with their own times, routes, days and buses. |
| **Compare** | Two timetables, or two weeks of the same one, side by side: punctuality, conflicts, speed, trainsets and journey times. |
| **Documents** | Station timetable, graph, working timetable, line timetable, trainset timetable, shift sheets, diversions, running time report, arrivals, pocket timetable, works notice, line map, yard sheet and trainset sheet. |
| **Extensions** | `.marcha` files with data only, in seven folders: print templates, rolling stock, staff, graph look, networks, scenarios and defaults. 58 are included, and there are more on the site. |
| **Data** | Reads `.fpl`, CSV, Excel, GTFS (of any size, with tracks, line shapes and more than one in the same project; when a new one comes out, it brings only what changed), OpenStreetMap, the European line register (RINF) and NIMBY Rails. Writes `.fpl`, CSV, Excel, GTFS (with tracks, access and line shapes), GeoJSON, PDF, HTML, SVG and PNG. |
| **NIMBY Rails** | Brings the timetable, the map, the saved game, the results (`.tsv`) and train mods. Writes a copy of the game with your times, shifts, platforms, names and tags. Shows what happened each day, says which trains are full and how many are missing, and lets you try another frequency before you change anything. From a GTFS, it draws tracks and stations as blueprints and then creates the lines, timetables and shifts. It only writes to version 1.20.5 of the game. |
| **Windows** | As many as you like: they dock to the edges and to each other, or float. Full or one-line tool strip, and panels that change sides. Save your own layouts with a name. |
| **Commands** | A panel where you write `moveTrain(13101, -4)` instead of clicking, with `\help`, examples and a log of everything you did, with the times. |
| **Learning** | 74 tutorials, 71 of them guided inside the editor, with the percentage you have done, 12 short videos and [two narrated videos](https://jojoferr666.github.io/Marcha/en/videos.html) in chapters (voice in Portuguese). The examples have English names too. |
| **Several projects** | Opens on the projects page. Each project has its own window, and closes without closing Marcha. |
| **Two devices** | The same file in a shared folder, with changes from both sides merged. |

What is missing is under [What it does not do](https://jojoferr666.github.io/Marcha/en/documentacao.html#falta).

## Installing

Download the `.exe` (Windows 10 or 11, 64-bit) or the `.apk` (Android 8 or later) from [Releases](https://github.com/jojoferr666/Marcha/releases). From then on, both apps look for new versions when they open and install them when you say so.

## Running it from the code

| I want | I need | I do |
| --- | --- | --- |
| To use it in the browser | nothing | open the address above; after the first time it opens without the internet |
| The site on this computer | Node.js 22.12 | `npm run site` and open the address it shows |
| The computer app | Node.js 22.12 | `npm install` (first time only) and `npm start` |
| The Windows installer | the same, on a Windows computer | `npm run instalador`; it goes to `instaladores/` |
| The Android app | Android Studio | open the `android/` folder and press **Run** |

In Windows PowerShell write `npm.cmd` instead of `npm` if you see “running scripts is disabled”.

## The code

There is no build step and there are no libraries: plain JavaScript files, loaded in order by `docs/editor/index.html`. Names and comments are in Portuguese; `idioma.js` translates the screen. The [Portuguese README](README.md) lists what each file holds and how to release a version.

## The Marcha folder

On a computer, projects live in `Documents/Marcha/Projetos/<name>/`, each with its backups in `Cópias`, and extensions in `Documents/Marcha/Extensões/`, one file per title: the included ones in `Do Marcha` and yours in `Minhas`. They are not in the program folder because the installer wipes it at every update. You can move it under Settings › Files. On Android you choose a folder on the phone in the same place, and it looks the same.

## Sharing an extension

Press the share button in the editor, or add a `.marcha` file to `docs/extensoes/` in a pull request. A test checks the file, and a person reads it before it is accepted.

## Tests

```
npm install --no-save playwright
npx playwright install chromium
npm test
```

They open the editor in Chrome. They do not cover a real Android phone, the Windows installer, Firefox or Safari.

## Privacy

Projects stay on your device. Marcha has no accounts and no server. It uses the internet only for the map, the OpenStreetMap search and tracks, the European line register and the extensions on the site, when you ask for them, and to ask GitHub which version is the latest. In the apps you can turn that off under Settings › Look. A new version is only downloaded when you press “Install now”.

## Licence

The code is free under the [MIT licence](LICENSE): you may use it, change it and distribute it, as long as you keep the copyright notice. The fonts, icons and maps have their own licences.

## Credits

The full text of the code licences is in [LICENCAS.txt](docs/editor/LICENCAS.txt). In the app, the same list is under Settings › About › See the credits.

**Other people’s code and typeface, inside Marcha**

- [fzstd](https://github.com/101arrowz/fzstd), by Arjun Barrett, MIT licence: opens saved games (`docs/editor/fzstd.js`).
- [@maplibre/mlt](https://github.com/maplibre/maplibre-tile-spec) 1.2.1, by MapLibre, MIT and Apache-2.0 licences: reads the game’s map (`docs/editor/mlt.js`).
- [Lucide](https://lucide.dev) icons, ISC licence.
- [Barlow](https://github.com/jpt/barlow) typeface, by Jeremy Tribby, SIL OFL 1.1 licence (`docs/editor/letras/`).

**Data**

- Maps and tracks © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL licence. The game’s map is organised like [OpenMapTiles](https://openmaptiles.org).
- Marcha’s map is made in [Marcha-mapas](https://github.com/jojoferr666/Marcha-mapas), from the copies by country of [Geofabrik](https://download.geofabrik.de) and, for demolished lines, from [OpenHistoricalMap](https://www.openhistoricalmap.org).
- Tracks, gradients, curves and speeds: [RINF](https://rinf.data.era.europa.eu), by the European Union Agency for Railways and the network managers.

**Formats and ideas, without using their code**

- [FPLedit](https://fahrplan.manuelhu.de) and [JTrainGraph](https://sourceforge.net/projects/jtraingraph/): the `.fpl` file and the train graph.
- [Rail Graph](https://railgraph.app): typing stations quickly. [StellwerkSim](https://www.stellwerksim.de): the Board with the whole network.
- [NIMBY Timetable Toolkit](https://github.com/adaihappyjan/NIMBY-Timetable-Toolkit), by adaihappyjan, MIT licence: used to study the format of the saved game.
- [Turnout](https://github.com/SuperManifolds/Turnout), by Alex Sørlie, MIT licence: building game tracks from the map, and the blueprint format.
- NIMBY Timetable Planner: part of the results and advice, with its author’s permission to be used as inspiration.
- [Tools by mheinzerling](https://mheinzerling.de/nimby): comparing how long passengers wait with the timetable.

**Voice of the videos**: M02, an invented European Portuguese voice from [tiny-voca PT-PT](https://github.com/joseruimemory/tiny-voca-pt-pt) by José Rui, under the Apache-2.0 licence. It is built on [tiny-voca](https://github.com/n4ze3m/tiny-voca) by Muhammed Nazeem. The model is not part of Marcha.

Marcha does not belong to any of these projects, nor to NIMBY Rails, Weird and Wry or Steam, and is not endorsed by them. Mods belong to their authors.

The stations in some examples are real. The timetables are made up.
