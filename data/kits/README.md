# Real forma məlumatı (2026/27) — data/kits/<clubId>.json

Yalnız populyar klublar + Sabah FK. clubId = data/clubs/<clubId>.json nömrəsi:
0 Arsenal, 1 Aston Villa, 2 Chelsea, 5 Liverpool, 6 Manchester City, 7 Manchester United, 8 Newcastle, 16 Tottenham,
78 Athletic Club, 79 Atletico Madrid, 80 Barcelona, 92 Real Madrid, 94 Sevilla,
47 Inter, 48 Juventus, 49 Lazio, 50 Milan, 51 Napoli, 55 Roma,
104 Bayern, 108 Dortmund, 117 RB Leipzig,
27 Lyon, 28 Marseille, 30 Monaco, 32 PSG,
61 Ajax, 69 PSV, 111 Benfica, 113 Porto, 114 Sporting CP, 119 Celtic, 120 Sabah FK, 121 Besiktas, 122 Fenerbahce, 123 Galatasaray

Fayl:
{ "club": "<ad>", "season": "2026/27 və ya əsas götürülən mövsüm", "conf": "known|search|guess", "source": "qısa qeyd",
  "home": KIT, "away": KIT }

KIT = {
  "pattern": "plain | vstripes | hoops | halves | quarters | sash | pinstripes | centre_stripe",
  "c1": "#rrggbb",          // əsas köynək rəngi
  "c2": "#rrggbb",          // naxışın ikinci rəngi (plain üçün c1 ilə eyni)
  "stripes": 0,             // vstripes/hoops/pinstripes üçün öndə görünən c2 zolaqlarının sayı (təxmini), əks halda 0
  "sleeves": "#rrggbb",     // qolların əsas rəngi
  "cuffs": "#rrggbb",       // qol ucu / haşiyə
  "collar": "#rrggbb",
  "shorts": "#rrggbb", "shortsTrim": "#rrggbb",
  "socks": "#rrggbb", "socksTrim": "#rrggbb",
  "number": "#rrggbb",      // arxadakı nömrə/ad rəngi
  "notes": "sözlə qısa təsvir"
}
- sash = çarpaz zolaq (c2), centre_stripe = ortada bir enli şaquli zolaq (c2), halves = sol/sağ yarı, quarters = dörd dama.
- Sponsor və istehsalçı loqoları yazılmır.
