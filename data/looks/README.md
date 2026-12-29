# Oyunçuların real görünüşü (looks)

Hər `data/clubs/K.json` üçün `data/looks/clubs/K.json`, hər `data/nations/N.json` üçün `data/looks/nations/N.json`.
Fayl: JSON massiv, mənbə faylındakı `players` ilə EYNİ sıra və EYNİ uzunluqda. Hər element:

{ "name": "<mənbədəki name, dəyişmədən>", "skin": 1-6, "hair": "...", "hcol": "...", "beard": "...", "conf": "known|search|guess" }

- skin: 1 çox açıq (Skandinaviya), 2 açıq (Avropa), 3 buğdayı/zeytuni (Aralıq dənizi, Latın, Şərqi Asiya), 4 açıq qəhvəyi (Şimali Afrika, qarışıq, Cənubi Asiya), 5 qəhvəyi, 6 tünd qəhvəyi
- hair: bald | shaved (maşınla qısa) | short | short_fade (yanlar qısa, üst bir az uzun) | medium | long | curly_short | afro | dreads (hörük/dred/braids) | bun (yığılmış) | mohawk
- hcol: black | dark_brown | brown | light_brown | blonde | red | grey | bleached (boyanmış sarı/ağ)
- beard: none | stubble | moustache | goatee | beard (tam saqqal)
- conf: known = oyunçunu dəqiq tanıyıram; search = vebdə axtarışla təsdiqləndi; guess = millət/ada görə təxmin
