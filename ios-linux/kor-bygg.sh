#!/usr/bin/env bash
# Startar hembygget med logg, för jobb.mjs kor (inga citat/omdirigeringar i Start-Process-argumenten).
#   wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/seat-sort-bus-jam-puzzle/ios-linux/kor-bygg.sh 1.1 [--bygge 3 …]
cd /mnt/d/GamesProjects/seat-sort-bus-jam-puzzle
bash ios-linux/bygg.sh seatsort "${1:?version}" "${@:2}" 2>&1 | tee "bygg-${1}.log"
exit ${PIPESTATUS[0]}
