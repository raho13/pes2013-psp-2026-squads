#!/bin/bash
# istifadə: boot-edit.sh [iso] — saxlanmış fayl OLMAYAN profildə açılışdan Edit > Edit Player > Europe A > Austria siyahısına qədər gedir.
# memstick/PSP/SAVEDATA/ULES0157500008000 varsa oyun bazanı ISO-dan yox, ORADAN yükləyir (dil də oradan gəlir) və ardıcıllıq fərqlidir: əvvəlcə onu kənara çək.
cd /c/Users/Rahib/Desktop/PES-2026/emu
[ -d memstick/PSP/SAVEDATA/ULES0157500008000 ] && { echo "SAVEDATA/ULES0157500008000 var: baza ISO-dan yox, oradan yüklənəcək. Əvvəlcə kənara çək."; exit 1; }
taskkill //IM PPSSPPWindows64.exe //F >/dev/null 2>&1; sleep 3; rm -f log.txt
./PPSSPPWindows64.exe "$(cygpath -w "${1:-/c/Users/Rahib/Desktop/PES-2026/original/pes2013.iso}")" --log="C:\\Users\\Rahib\\Desktop\\PES-2026\\emu\\log.txt" >/dev/null 2>&1 &
sleep 8
# dil (English) -> saxlama təklifi (yox) -> bildirişlər -> giriş videosu -> başlıq -> səviyyə -> dost kartı -> əsas menyu -> Edit -> Edit Player -> Europe A -> Austria
node probe.mjs "wait:10;cross;wait:5;circle;wait:4;circle;wait:4;circle;wait:5;circle;wait:6;cross;wait:6;cross;wait:6;cross;wait:5;circle;wait:4;circle;wait:4;circle;wait:4;cross;wait:6;circle;wait:4;circle;wait:6;cross;cross;cross;cross;cross;cross;start;wait:5;cross;wait:5;cross;wait:5;cross;wait:5;down*480;wait:9;cross;wait:6;cross;wait:10;right;right;right;right;right;right;right;right;right;right;wait:1;cross;wait:6;cross;wait:4;cross;wait:4;cross;wait:3${2}"
