# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Seat Sort har bara en variant.
#   . ios-linux/variant.sh [seatsort]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-seatsort}
case "$VARIANT" in
  seatsort) APPNAMN=SeatSort; BUNDLE=io.eightbitcat.seatsortbusjam; APPID=6850595503; NAMN="Seat Sort"; SCHEMA=seatsort ;;
  *) echo "okänd variant «$VARIANT» (seatsort)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
