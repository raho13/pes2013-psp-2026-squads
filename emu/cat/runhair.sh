cd /c/Users/Rahib/Desktop/PES-2026/emu
for i in $(seq ${1:-0} ${2:-9}); do [ -f cat/hair$i.json ] && node cat.mjs HARNIK cat/hair$i.json cat/hair$i.png 2>&1 | tail -1; done
