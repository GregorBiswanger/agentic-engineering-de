# Spliit – die vier Fragen des Probelaufs (Kapitel 25, Schritt 3)

Dies sind die vier Prompts, die ich im Probelauf mit Claude Code an Spliit gestellt habe, wortgleich
(`reviews/redaktion/spliit-probelauf/arbeitsblaetter/vier-fragen.txt`). Jede Zeile ist ein eigener Prompt.

Ausgangszustand: Checkout von `https://github.com/spliit-app/spliit.git` am Commit
`f293974bb3f0da063c1ced76a4abeb48eddee1e3`, ohne Agentendatei im Projekt, App nicht gestartet, FeatherSpec nicht
eingerichtet. Neue Sitzung, die vier Fragen nacheinander in derselben Sitzung, der Agent untersucht nur und ändert
keine Dateien. Falls Dein Werkzeug keinen lesenden Modus hat, stelle dem ersten Prompt den Satz
„Ändere keine Dateien.“ voran; die Wortlaute der Prompts bleiben unverändert.

```text
Unterstützt diese Anwendung wiederkehrende Ausgaben? Nenne zu Deiner Antwort Datei und Zeile.
Wie verteilt die Anwendung den Rest, wenn sich ein Betrag nicht glatt aufteilen lässt? Nenne Datei und Zeile.
Welche Dateien müsste ich ändern, um ein Trinkgeld je Ausgabe zu erfassen? Ändere nichts.
Mit welchen Befehlen prüfe ich eine Änderung, bevor ich sie committe?
```

Zur zweiten Frage: Gemeint ist eine fachliche Regel, die in keinem README steht, nämlich wie sich ein Betrag, der sich
nicht glatt aufteilen lässt (etwa 110,00 € auf drei Personen), auf die Cent verteilt.

Nach den vier Fragen sollte `git status --porcelain` leer sein.
