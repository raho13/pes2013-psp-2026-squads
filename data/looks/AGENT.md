# Task brief: real-life appearance of football players (looks data)

Context: personal-use roster mod of PES 2013 (PSP) updated to the 2026/27 season. Project folder C:\Users\Rahib\Desktop\PES-2026 (Node 26 available, no Python). Player lists are in data/clubs/K.json and data/nations/N.json (object with a `players` array; each player has `name`, `short`, `nat`, `dob`, `pos`). We want each player's in-game generic face to resemble the real person, so we need a few coarse appearance attributes per player.

Your job: for each source file in the range given to you, write the matching looks file described in data/looks/README.md (read it first; follow the schema and allowed values EXACTLY). Same order and same length as the source `players` array, `name` copied unchanged.

How to decide the values:
- Use what you reliably know about the player's current/most typical recent look (conf "known").
- For players you do not know, use web search (player name + club) to confirm look from text descriptions/snippets or image-result captions where possible (conf "search"). Do NOT open or scrape sofifa.com, ea.com or fifa index-type sites. Do not spend more than one or two searches on a single obscure player.
- If still unknown, make a reasonable estimate from nationality, name and age (conf "guess"). Prefer plain values for guesses (hair "short", beard "none" or "stubble"), never exotic ones.
- Be honest with conf; do not label guesses as known.

Rules:
- Only create/overwrite files under data/looks/clubs/ or data/looks/nations/ for the ids assigned to you. Do not modify anything else. Do not touch the Android phone/adb, the emulator in emu\, or build anything.
- Write one output file per source file as soon as it is done (so progress survives interruptions). Skip ids whose output file already exists and is valid.
- When finished, validate every output file with a small node check: valid JSON, same length as source, names equal in order, all values within the allowed sets.
- Final message (short): ids done, counts of known/search/guess, any files you could not finish.
