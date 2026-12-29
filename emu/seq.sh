#!/bin/bash
# istifadə: [SHOTS=1] [HN="right;"] [AN="down;down;"] seq.sh <iso> <ad> — açılışdan matçın başlanmasına qədər gedir
S() { [ -n "$SHOTS" ] && echo "shot:$1;" ; }
BOOT="wait:10;cross;wait:5;circle;wait:4;circle;wait:4;circle;wait:4;cross;wait:6;circle;wait:4;circle;wait:6;cross;cross;cross;cross;cross;cross;start;wait:5;cross;wait:5;cross;wait:5;cross;wait:5;down*480;wait:1;cross;wait:6;cross;wait:8;$(S $2-menu.png)"
TEAM="cross;wait:4;cross;wait:5;left;cross;wait:6;cross;wait:6;${HN}cross;wait:8;cross;wait:5;${AN-down;down;}cross;wait:8;status;shot:$2-teams.png;"
GO="cross;wait:8;status;shot:$2-m1.png;cross;wait:8;cross;wait:10;shot:$2-m3.png;cross;wait:12;cross;wait:15;status;shot:$2-end.png"
bash run.sh "$1" "$BOOT$TEAM$GO"
