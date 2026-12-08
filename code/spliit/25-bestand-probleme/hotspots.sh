#!/usr/bin/env bash
# Hotspot-Analyse: Änderungshäufigkeit mal Zeilenzahl, absteigend sortiert.
# Aufruf im Wurzelverzeichnis des Checkouts:  bash hotspots.sh [Pfadpräfix] [Anzahl]
# Voraussetzungen: Bash (unter Windows Git Bash), git, grep, sort, uniq, wc, head. Kein Sprachmodell.
#
# 1. Änderungshäufigkeit: Wie oft taucht ein Dateipfad in der Historie des aktuellen Stands auf?
#    (git log --name-only listet je Commit die geänderten Pfade. Umbenennungen werden nicht
#    zusammengeführt: Eine umbenannte Datei zählt nur mit den Änderungen unter ihrem heutigen Pfad.)
# 2. Zeilenzahl: wc -l je Datei am ausgecheckten Stand (nur Dateien, die es heute noch gibt).
# 3. Hotspot-Wert = Änderungen * Zeilen, absteigend sortiert.
# Der Pfadfilter wirkt erst nach dem Zählen: Ein Pfad direkt im git-log-Aufruf würde die Zählung
# leicht verschieben (expense-form.tsx: 31 statt 32 Änderungen).
# Ausgeschlossen: Sperrdateien und die Übersetzungsdateien (messages/), weil dort keine Fachlogik
# steht; die Auswahl steht in der Variable AUSSCHLUSS und lässt sich anpassen. Datendateien wie
# currency-data.json bleiben bewusst in der Ausgabe stehen; Du erkennst sie am Dateinamen und
# ordnest sie selbst ein.
set -euo pipefail

PRAEFIX="${1:-src/}"      # untersuchter Bereich
ANZAHL="${2:-10}"         # Länge der Ausgabe
AUSSCHLUSS='(package-lock\.json|package\.json|\.md)$|^messages/'

echo "Commit: $(git rev-parse --short HEAD), Commits in der Historie: $(git rev-list --count HEAD)"
printf 'Wert\tÄnderungen\tZeilen\tDatei\n'

git log --format= --name-only \
  | grep -v '^$' \
  | grep "^$PRAEFIX" \
  | sort | uniq -c \
  | while read -r aenderungen datei; do
      [ -f "$datei" ] || continue                       # nur heute noch vorhandene Dateien
      printf '%s' "$datei" | grep -Eq "$AUSSCHLUSS" && continue
      zeilen=$(wc -l < "$datei")
      echo "$((aenderungen * zeilen))	$aenderungen	$zeilen	$datei"
    done \
  | sort -t$'\t' -k1,1nr | head -n "$ANZAHL"
