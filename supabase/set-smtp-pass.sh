#!/bin/bash
# Stores the Google app password for info@custorian.org as the SMTP_PASS secret of the
# standard-download function. Asks for it in a hidden macOS dialog: the password is never
# typed on the command line, shown on screen or written to a file.
set -euo pipefail
cd "$(dirname "$0")/.."
PASS=$(osascript -e 'text returned of (display dialog "Paste the info@custorian.org app password (16 letters)" default answer "" with hidden answer with title "CDSW download codes")' | tr -d ' ')
if [ ${#PASS} -ne 16 ]; then
  echo "That was ${#PASS} characters, not 16. Nothing was stored. Copy the app password again and rerun." >&2
  exit 1
fi
supabase secrets set SMTP_PASS="$PASS" --project-ref trvbspdqonajtsiivxwl
unset PASS
echo "Stored. Now redeploy and test."
