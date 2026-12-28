# PES 2013 (PSP): 2026/27 squad update

Node.js tools and data that update the squads in your own copy of *Pro Evolution Soccer 2013* for PSP to the 2026/27 season. Gameplay and graphics stay the same. Player data, squads and club names change.

> **Status: work in progress, not playable yet.** The full build passes every file-level check, but in PPSSPP the game stops at a black screen after the language selection. The cause is being investigated. An earlier test build that changed one player ran correctly.

This repository contains no game image and no ready-made patch. You need your own legally obtained copy of the game.

## What changes

| | Coverage |
|---|---|
| Clubs | 126 club slots: Premier League, La Liga, Serie A, Ligue 1, the Dutch league and other European clubs |
| Champions League | All 36 clubs of the 2026/27 season |
| National teams | 60 teams, 23 players each |
| Players | 3,904 records: name, 26 abilities, height, weight, age, preferred foot, positions, nationality and shirt number |
| Club names | Names of the replaced clubs, in the game's menus |

Ligue 1 has 18 clubs but the game has 20 places, so Reims and Saint-Étienne fill the other two.

**What stays the same**

- Club crests and kits. New clubs take over slots with similar kit colours where possible.
- Commentary, which does not say the new names.
- Faces. Players who are new to the game get a generic face.
- The fictional and classic teams.

## Requirements

- [Node.js](https://nodejs.org). Developed with version 26; there are no npm dependencies.
- The European PSP release, disc ID `ULES01575`, as an ISO file.
- About 3 GB of free disk space.
- [PPSSPP](https://www.ppsspp.org) to run the result.

The tools use fixed offsets, so other releases will not work. Your ISO should match:

```
Size     1221951488 bytes
SHA-256  7c5ff6ecd638b0840d5f3d132725b280cd859e347b7368acd78bc0d44111868b
```

## Build

Run everything from the repository root.

1. Create the folders that are not in the repository:

   ```
   mkdir -p original build work data/cache
   ```

   In Windows PowerShell: `mkdir original, build, work, data/cache`

2. Copy your ISO to `original/pes2013.iso`.

3. Do a dry run. It prepares all changes and writes no ISO:

   ```
   node tools/build.mjs build/pes2026.iso --dry
   ```

4. Build, then read the result back and compare it with the data:

   ```
   node tools/build.mjs build/pes2026.iso
   node tools/verify-iso.mjs build/pes2026.iso
   ```

`build.mjs` only reads the original ISO and refuses to overwrite an existing output file. After writing, it compares the whole image with the original and fails if anything changed outside the intended files.

Old save files can contain old squads. Test a new build without loading an existing PES save.

## Edit the squads

Each club is one file, `data/clubs/<slot>.json`. Slot numbers are listed in `data/slots.txt`. A player looks like this:

```json
{"short":"LAMINE YAMAL","name":"Lamine Yamal","nat":"ESP","no":10,"pos":"WF","alt":["SS","AMF"],"foot":"L","h":178,"w":76,"wsrc":"search","dob":"2007-07-13","s":[92,40,76,80,87,92,85,94,96,93,90,85,91,84,88,82,89,80,95,58,70,79,96,91,82,50]}
```

| Field | Meaning |
|---|---|
| `short` | Name shown in the game: up to 15 characters, `A-Z`, space, `.`, `'`, `-` |
| `nat` | Three-letter nationality code, listed in `tools/schema.mjs` |
| `no` | Shirt number, unique within the club |
| `pos`, `alt` | Main position and other playable positions |
| `foot` | `L` or `R` |
| `h`, `w` | Height in cm and weight in kg |
| `wsrc` | Origin of the weight: `source`, `search` or `est` (estimated) |
| `s` | 26 abilities, in the order given in `data/ref.md` |

The file also holds the club name (`team`) and the starting eleven (`xi`). National teams are in `data/nations/<n>.json`. A `ref` such as `"80:RODRI"` points to a player in a club file.

Check a file after editing it:

```
node tools/validate-club.mjs 80
node tools/validate-nation.mjs 26
```

## Repository layout

| Path | Contents |
|---|---|
| `data/clubs`, `data/nations` | Final squads used by the build |
| `data/in`, `data/nin`, `data/squads.json` | Source squads collected from Wikipedia |
| `data/ref.md` | Ability scale taken from the original game |
| `data/PROMPT*.md` | Instructions given to the AI agents that prepared the squads |
| `tools/` | Build, validation, data collection and research scripts |
| `notes/` | Script output and research notes, partly in Azerbaijani |

Main scripts:

| Script | Purpose |
|---|---|
| `build.mjs` | Builds the ISO |
| `verify-iso.mjs` | Reads an ISO back and compares it with `data/` |
| `validate-club.mjs`, `validate-nation.mjs` | Check one squad file |
| `audit.mjs`, `qa-clubs.mjs` | Look for duplicates and suspicious values |
| `kitmap.mjs` | Maps clubs to game slots by kit colour |
| `cpk.mjs`, `layla.mjs` | Read CPK archives; compress CRILAYLA data |
| `sections.mjs` | Extracts the player database to `work/`, which some research scripts need |
| `fetch-squads.mjs`, `fetch-nations.mjs` | Collect squads from Wikipedia, with rate limiting |
| `logo-*.mjs` | Texture research; kit textures are only partly decoded |

## Data sources and accuracy

- **Squads, heights and birth dates** come mainly from Wikipedia, as of December 2026.
- **Weights** come mostly from web searches. Some are estimates. Suspicious heights and weights were compared with Wikipedia, FC 27 or FC 26, and eFootball; the changes are listed in `notes/qa-fixes.txt`.
- **Abilities are not official ratings.** AI agents estimated them on the PES 2013 scale.
- **Preferred feet, some shirt numbers and some starting elevens** may be wrong, especially for smaller national teams.
- Tanzania and Mauritania have no nationality code in the game, so the nearest available code is used.

## File format notes

These were worked out by comparing the data with known players. Fields not listed here are unknown or uncertain.

**Archives.** `USRDIR/0TEXT.cpk` starts at sector 129328. Its files 46 and 47 both hold the main database, and the build patches both. `USRDIR/OVER.cpk` starts at sector 56560 and holds the team names in files 4 to 18, except 8, 10 and 14.

**Database.** Each file has seven zlib-compressed sections:

| Section | Contents |
|---|---|
| 0 | 4,941 player records of 124 bytes |
| 1 | 75 national squads of 23 players (`u16` player index) |
| 2 | 139 club squads of 32 players (`u16` player index, 0 = empty) |
| 3 | National shirt numbers, minus 1 |
| 4 | Club shirt numbers, minus 1 (`0xff` = empty) |
| 5, 6 | Unknown |

The first 11 players of a squad are the starting eleven.

**Player record**

| Byte | Meaning |
|---|---|
| 0–31 | Name, UTF-16LE |
| 32–47 | Name, Latin |
| 48–51 | Player ID |
| 52, bit 0 | 1 = left-footed |
| 53, bits 4–7 | Main position: 0 GK, 3 CB, 4 SB, 5 DMF, 6 WB, 7 CMF, 8 SMF, 9 AMF, 10 WF, 11 SS, 12 CF |
| 54–79, low 7 bits | The 26 abilities |
| 54, 56–65, bit 7 | Playable positions: GK, CB, SB, DMF, WB, CMF, SMF, AMF, WF, SS, CF |
| 88, low 6 bits | Height minus 148 cm |
| 89, low 7 bits | Weight in kg |
| 99–102 | Special face and hair |
| 112 | Nationality |
| 113, bits 1–5 | Age minus 15 |

## Known issues and next steps

- [ ] Fix the black screen after the language selection
- [ ] Test squads, abilities and shirt numbers in the game
- [ ] Add current crests and kits, possibly through PPSSPP texture replacement

## Legal

This is an unofficial fan project for personal use. It is not affiliated with or endorsed by Konami, or by any club, league or federation. *Pro Evolution Soccer* and all club names are trademarks of their owners.

Do not upload game images, built ISOs or extracted game files here, and do not share them in issues.
