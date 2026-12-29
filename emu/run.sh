#!/bin/bash
# istifadə: run.sh <iso> "<dbg ardıcıllığı>"
cd /c/Users/Rahib/Desktop/PES-2026/emu
taskkill //IM PPSSPPWindows64.exe //F >/dev/null 2>&1; sleep 1; rm -f log.txt
./PPSSPPWindows64.exe "$(cygpath -w "$1")" --log="C:\\Users\\Rahib\\Desktop\\PES-2026\\emu\\log.txt" >/dev/null 2>&1 &
sleep 7; node dbg.mjs "$2" 2>&1 | cut -c1-420
grep -c "Bad memory access" log.txt; grep -m1 "SIGSEGV" log.txt | cut -c1-160
