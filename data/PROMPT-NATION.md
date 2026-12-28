# Task: one national team, late-2026 squad, for a personal PES 2013 (PSP) roster update
Work from `C:\Users\Rahib\Desktop\PES-2026`. Your nation number is N.
1. Read `data/nin/N.md` (latest call-ups from Wikipedia) and `data/ref.md` (the real PES 2013 stat scale and the order of the 26 stats).
2. Run `node tools/find-nat.mjs N`: it lists the players of this nationality who already exist in the finished club files, as `ref | name | pos | dob | overall`.
3. Pick exactly 23 players, 3 of them GK: the strongest realistic squad from the latest call-up, plus regulars who only missed it through injury (section "Recent call-ups"). About 7-8 defenders, 7-8 midfielders, 4-6 forwards. For every chosen player who is in the list from step 2 use his ref. NEVER retype such a player's stats (compare names carefully, spelling can differ).
4. Players not in the list (clubs outside the game) need full data. Height, weight, position, foot: a few web searches (load WebSearch with ToolSearch "select:WebSearch"); wsrc "search" only if you found the number, otherwise "est" (BMI 22-24). Do not use ea.com, sofifa or copies of EA ratings. Never invent a player. If the squad facts cannot be found, say so in "doubt".
   Stats on the ref.md scale, individually, as he plays now: world's best in an attribute 93-98; top-5-league star 84-92; solid top-5-league starter 74-83; good player of a smaller league 68-76; weak area 45-65; outfield goalkeeping always 50; GK attack 30, shooting stats 44-60.
5. Write `data/nations/N.json` with the Write tool:
```
{"players":[
 {"ref":"80:L. YAMAL","no":19,"xi":true},
 {"short":"BELTRAN","name":"Santiago Beltrán","nat":"ARG","no":27,"xi":false,"pos":"GK","alt":[],"foot":"R","h":189,"w":82,"wsrc":"est","dob":"2004-10-04","s":[26 ints]}
]}
```
   exactly 11 with xi:true (one GK), fitting the position pattern in the input as well as reality allows. no: unique 1-99. short: max 15 chars, A-Z space . ' - only. pos/alt from GK CB SB WB DMF CMF SMF AMF WF SS CF.
   nat must be the code printed by step 2.
6. Run `node tools/validate-nation.mjs N` until OK. Touch no other file.
Final answer: N, ok, number of new (non-ref) players, estimated weights, doubt.
