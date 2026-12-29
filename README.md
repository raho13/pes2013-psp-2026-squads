# PES 2013 (PSP) → 2026/27 update

Updated squads, club names, kits and crests for your own copy of *Pro Evolution Soccer 2013* (PSP, `ULES01575`), brought to the 2026/27 season. Gameplay and graphics stay the same.

> For personal use only. The built ISO and game files are not shared.

## Google Drive

[Download / view the project files on Google Drive](https://drive.google.com/file/d/1DrRIwVjPWsAukPZYRQIKWQuxBzPN_gSQ/view?usp=sharing)

## Ready-made files

| File | What it is |
|---|---|
| `patch/pes2026-v7.ppf` | The mod as a patch (0.9 MB, PPF 3.0). Apply it to your own original ISO |
| `build/pes2026-final-v7.iso` | The patched game image (1.2 GB). Not in the repository; you create it in step 2. SHA-256: `a24c3ff5bef77062be4c9572968d583f9f2b409996710d2b2196610b0ec55f4d` |
| `build/TEXTURES/ULES01575/` | Kit and crest pack (PPSSPP texture replacement). It is separate from the ISO; without it kits and crests look like the original game |
| `original/pes2013.iso` | The original game. Not in the repository, use your own copy. Never modified; new ISOs are built from it |

## Installation

### 1. Install the emulator

Install [PPSSPP](https://www.ppsspp.org): from the Play Store on Android, from the official site on Windows. Open and close it once so that it creates its folders.

### 2. Patch your ISO and add it

You need your own copy of the European release (`ULES01575`), exactly 1221951488 bytes, SHA-256 `7c5ff6ecd638b0840d5f3d132725b280cd859e347b7368acd78bc0d44111868b`. The patch does not work with other releases or with CSO files.

With [Node.js](https://nodejs.org), put your ISO at `original/pes2013.iso`, create the `build` folder if it does not exist, and run this from the project folder:

```
node tools/patch.mjs apply original/pes2013.iso patch/pes2026-v7.ppf build/pes2026-final-v7.iso
```

The script checks your ISO first, leaves it unchanged and writes a new file. The SHA-256 it prints at the end must match the one in the table above.

Without Node.js, use any patcher that supports PPF 3.0. Such tools may change the ISO in place, so work on a copy, and check the SHA-256 of both the original and the result yourself.

Then copy `build/pes2026-final-v7.iso` to the device.

- **Android:** any folder, for example the `PSP` folder. In this project the phone copy is `/sdcard/Psp/PES 2026 v7.iso`.
- **Windows:** any folder.

In PPSSPP, open that folder under **Games** and the game appears in the list.

### 3. Add the kit and crest pack

Copy the whole `build/TEXTURES/ULES01575/` folder to PPSSPP's memory stick folder:

```
PSP/TEXTURES/ULES01575/
├── textures.ini
├── kits/     kits
└── logos/    crests
```

- **Android:** `PSP/TEXTURES/ULES01575/` (on this phone: `/sdcard/Psp/TEXTURES/ULES01575/`).
- **Windows:** `memstick/PSP/TEXTURES/ULES01575/`.

### 4. Turn on texture replacement

In PPSSPP, enable **Settings → Tools → Developer tools → Replace textures**. Leave **Save new textures** off.

### 5. Start the game

- On first start, choose a language and dismiss the "Option File Not found" messages. The game asks you once to create a player card; this does not affect the squads.
- An old PES save file can load old squads. Test a new version without an existing save.
- On the Strip Selection screen, the right button switches between the 1st and 2nd strip.

## What the mod contains

| | Coverage |
|---|---|
| Clubs | 126 clubs: the English, Spanish, Italian, French and Dutch leagues and other European clubs |
| Added clubs | Sabah FK, Al Nassr (Ronaldo), Inter Miami (Messi) |
| National teams | 60 teams, 23 players each |
| Players | 3,900 records: name, 26 abilities, height, weight, age, foot, positions, nationality, shirt number, appearance |
| Kits | Home and away kits for 10 clubs: Arsenal, Chelsea, Liverpool, Manchester City, Manchester United, PSG, Barcelona, Real Madrid, Bayern, Sabah |
| Crests | Menu crests for 51 clubs: the 10 above, Al Nassr, Inter Miami and the 39 renamed clubs |

Al Nassr takes the place of Viking FK ("Other leagues A"), and Inter Miami the place of Slovan Bratislava ("Other leagues B").

### Known limitations

- Kits are painted from colours and patterns. Brand marks are approximations and sponsor names use a plain font. Chelsea and Sabah have no sponsor.
- Goalkeeper kits and the preview on the Strip Selection screen are unchanged.
- Al Nassr, Inter Miami and the other new clubs play in the kit of the slot they replaced.
- The small crest of the renamed clubs (the in-match scoreboard) is still the old one.
- Unlicensed clubs (Aston Villa, Everton and others) keep the game's fictional crests.
- Commentary does not say the new players' names.
- Abilities are not official ratings; they are estimates on the PES 2013 scale. Some weights are estimates.

## Rebuilding the ISO

Requirements: [Node.js](https://nodejs.org) (developed with version 26, no npm packages), the original ISO as `original/pes2013.iso` (1221951488 bytes, SHA-256 `7c5ff6ecd638b0840d5f3d132725b280cd859e347b7368acd78bc0d44111868b`), and about 3 GB of free space.

Run everything from the project folder:

```
node tools/build.mjs build/name.iso --dry
node tools/build.mjs build/name.iso
node tools/verify-iso.mjs build/name.iso
```

- `--dry` prepares everything and writes no ISO.
- `build.mjs` only reads the original, refuses to overwrite an existing file, and compares the whole image with the original at the end.
- `verify-iso.mjs` reads the ISO back and compares it with `data/`.

### Rebuilding the kit and crest pack

```
cd work/tex
node ../../tools/kit-paint.mjs
node mkrep.mjs
```

The result is in `work/tex/rep/`; copy it to `build/TEXTURES/ULES01575/` and to the device. Details are in `DAVAM.md`.

## Editing the squads

Each club is one file, `data/clubs/<slot>.json`. Slot numbers are listed in `data/slots.txt`. A player looks like this:

```json
{"short":"LAMINE YAMAL","name":"Lamine Yamal","nat":"ESP","no":10,"pos":"WF","alt":["SS","AMF"],"foot":"L","h":178,"w":76,"wsrc":"search","dob":"2007-07-13","s":[92,40,76,80,87,92,85,94,96,93,90,85,91,84,88,82,89,80,95,58,70,79,96,91,82,50]}
```

| Field | Meaning |
|---|---|
| `short` | Name shown in the game: up to 15 characters, `A-Z`, space, `.`, `'`, `-` |
| `nat` | Three-letter nationality code (`tools/schema.mjs`) |
| `no` | Shirt number, unique within the club |
| `pos`, `alt` | Main position and other playable positions |
| `foot` | `L` or `R` |
| `h`, `w` | Height in cm and weight in kg |
| `wsrc` | Origin of the weight: `source`, `search` or `est` (estimated) |
| `s` | 26 abilities, in the order given in `data/ref.md` |

The file also holds the club name (`team`) and the starting eleven (`xi`). National teams are in `data/nations/<n>.json`; `"ref":"80:RODRI"` points to a player in a club file. Appearance data is in `data/looks/`.

Check a file after editing it:

```
node tools/validate-club.mjs 80
node tools/validate-nation.mjs 26
```

## Folders

| Path | Contents |
|---|---|
| `patch/` | The mod as a PPF patch |
| `build/` | The current ISO and the texture pack |
| `original/` | The original ISO |
| `data/clubs`, `data/nations` | Squads used by the build |
| `data/looks` | Player appearance data |
| `data/kits` | Kit colours and patterns |
| `data/in`, `data/nin` | Source squads collected from Wikipedia |
| `data/clubs-backup` | Old files of the replaced clubs |
| `tools/` | Build, validation and research scripts |
| `work/tex`, `work/logos` | Kit and crest work (dumps, painting, the pack) |
| `emu/` | PPSSPP for testing on the PC |
| `notes/` | Research notes |
| `DAVAM.md` | Progress log and technical notes, in Azerbaijani; read it first in a new session |

## Data sources

- **Squads, heights, birth dates:** mainly Wikipedia, as of December 2026.
- **Weights:** from web searches; some are estimates.
- **Abilities:** not official ratings; rated on the PES 2013 scale. EA and sofifa data is not used.
- **Crests:** Wikipedia and Wikimedia Commons. They are the clubs' trademarks, used for personal use only.
- **Kits:** colours follow 2026/27 kit news; hex values are approximate.

## File format (short)

- `USRDIR/0TEXT.cpk` starts at sector 129328; files 46 and 47 both hold the main database, and the build patches both.
- `USRDIR/OVER.cpk` starts at sector 56560; team names are in files 4 to 18 (except 8, 10 and 14).
- The database has seven zlib sections: 0 players (124 bytes each), 1 national squads, 2 club squads, 3 and 4 shirt numbers.
- Player record fields, appearance bytes and the points to watch when building an ISO are described in `DAVAM.md`.

## Legal

This is an unofficial fan project for personal use. It is not affiliated with Konami or with any club, league or federation. *Pro Evolution Soccer* and all club names are trademarks of their owners. Game files, built ISOs and extracted files are not shared.
