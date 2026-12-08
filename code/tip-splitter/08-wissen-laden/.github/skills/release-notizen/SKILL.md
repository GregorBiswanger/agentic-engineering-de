---
name: release-notizen
description: Fasst Änderungen seit dem letzten Tag zusammen. Für Release-Notes.
---

# Release-Notizen für den Tip Splitter

Dieser Skill ändert keine Datei und führt keine schreibenden
Git-Befehle aus. Das Ergebnis steht nur im Chat.

1. Ermittle den letzten Tag mit `git describe --tags --abbrev=0`.
   Gibt es keinen, frage nach dem Ausgangsstand.
2. Lies die Commits seit diesem Tag mit
   `git log --oneline <tag>..HEAD`.
3. Ordne jeden Commit genau einer Gruppe zu: Neu, Geändert,
   Behoben oder Intern (nur Tests, Konfiguration, Werkzeuge).
4. Schreibe je Eintrag einen Satz aus Sicht der Nutzer, ohne
   Commit-Kennung. Fasse „Intern“ in einer Zeile zusammen.
