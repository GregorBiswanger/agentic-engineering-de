# Übergabe: Beträge formatieren
Ziel:           Beträge in ganzen Cent als Text mit Komma und
                zwei Nachkommastellen ausgeben.
Entscheidungen: Beträge bleiben intern ganze Cent; kein
                Währungszeichen; negative Beträge in Klammern
                ohne Minuszeichen, -5 → „(0,05)“.
Erledigt:       3667 → „36,67“, 0 → „0,00“, je ein Test
Offen:          Ausgabe negativer Beträge
Prüfstand:      npm test, npm run lint, npm run typecheck
                fehlerfrei
Dateien:        src/<Formatierungsmodul>.ts,
                test/<Testdatei>.test.ts
