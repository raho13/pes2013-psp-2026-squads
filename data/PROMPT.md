# Task: convert ONE club to its real 2026/27 squad for a personal PES 2013 (PSP) roster update

Work from `C:\Users\Rahib\Desktop\PES-2026` (use this as cwd). Your slot number is K. Today is 2026-12-28.

1. If `data/in/K.md` does not exist yet, wait for it with one command: `for i in $(seq 1 22); do [ -f data/in/K.md ] && break; sleep 5; done; cat data/in/K.md` (repeat if needed). It is the current squad from Wikipedia with real height/dob. The user's priorities, in order: **technical stats, height, weight, and correct squads**.
2. Read `data/ref.md`: the real PES 2013 numbers. Your stats must sit on THAT scale.
3. Choose 22-28 players: everyone who matters for the first team (all regulars, 2-3 GKs). Drop only fringe/youth players. Exclude players who are out on loan or who have left; keep players on loan IN. Do one or two web searches for squad news (transfers up to Dec 2026, usual starting XI, form this season); trust them over your memory. Never invent a player.
4. Height: copy the given one. Weight: copy it if given (`wsrc":"source"`). For missing weights do a few searches at most (club or league site profile, `wsrc":"search"` only if you really found a number); otherwise estimate from height, build and position (`"wsrc":"est"`, typical BMI 22-24). Do not present an estimate as sourced. Missing dob/height: search. Do NOT use ea.com, sofifa or other copies of EA ratings (their terms forbid it).
5. Stats: 26 integers in the exact order listed in ref.md. Rate each player individually from how he really plays NOW (2026/27): pace, finishing, passing, aerial ability, stamina etc., with his age considered. Guides:
   - World's very best in an attribute 93-98; top-5-league star 84-92; solid top-5-league starter 74-83; squad player 68-75; weak area of a pro 45-65. Hardly anyone deserves 95+.
   - attack: CF 72-95, CB 48-62. defence: CB 72-93, CF 30-45, winger 38-55. Outfield goalkeeping is always 50.
   - GK: attack 30, defence 72-95, goalkeeping 70-95, response 75-96, dribbling/shooting 44-60 as in ref.md.
   - Differentiate: a squad of near-identical rows is wrong. balance goes with body strength, topSpeed/acceleration with real pace. Prefer typical rather than flattering values for lesser clubs/leagues (see the club-level means).
6. pos is the main current position, one of GK CB SB DMF CMF SMF AMF WF SS CF (SB full-back, WB wing-back, SMF wide midfielder, WF winger). alt = other positions he really plays ([] if none).
7. Write `data/clubs/K.json`:
```
{"team":{"name":"ARSENAL FC","abbr":"ARS"},
 "xi":["RAYA", ...11 shorts, GK first],
 "players":[{"short":"SAKA","name":"Bukayo Saka","nat":"ENG","no":7,"pos":"WF","alt":["SMF"],"foot":"L","h":178,"w":72,"wsrc":"source","dob":"2001-09-05","s":[26 ints]}]}
```
   - short: name printed on screen, max 15 chars, only A-Z space . ' - (strip accents: ØRIGI → ORIGI; ß→SS). Shirt-style surname; add an initial if two share it ("J. TIMBER").
   - team.name: official short name, upper case, max 23 bytes, no accents needed; abbr 2-3 letters.
   - nat: ISO-like 3-letter code, but use DEU NLD PRT CHE HRV DNK GRC BGR DZA ZAF CHL PRY URY CRI HND SAU ARE GIN GNB; ENG SCO WAL NIR IRL; KOS for Kosovo. no: unique; if unknown pick a free number. xi: likely strongest current eleven in a normal formation that roughly matches the position pattern given in the input.
   - Write the file with the Write tool (one player per line keeps it readable).
8. Run `node tools/validate-club.mjs K` and fix until it prints OK. Touch no other file.

Final answer: one line: K, OK/FAIL, number of players, number of estimated weights, anything doubtful. No player lists.
