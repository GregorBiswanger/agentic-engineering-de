# Agentic Engineering – Begleitcode zum Buch

Begleitcode zum Buch **„Agentic Engineering – Systematisch entwickeln mit Coding Agents“** von Gregor Biswanger (deutsche Ausgabe).

Hier liegt alles, was Du für die Übungen des Buches brauchst: Startzustände, Prüffälle, Akzeptanztests, Konfigurationen, Vorlagen und je Kapitel eine Anleitung mit allen Schritten und Befehlen. Das Buch erklärt, warum etwas so gemacht wird; die READMEs hier zeigen, wie Du es Schritt für Schritt ausführst.

## Aufbau

Die Pfade entsprechen den Angaben im Buch. Steht dort `code/tip-splitter/14-spec/README.md`, findest Du die Datei genau unter diesem Pfad in diesem Repository.

| Ordner | Inhalt | Kapitel |
|---|---|---|
| `code/tip-splitter/` | Der Tip Splitter, ein bewusst kleines Programm zum Aufteilen einer Rechnung samt Trinkgeld. Startzustand in `start/`, unabhängige Akzeptanztests in `akzeptanztests/`, je Praxiskapitel ein Ordner `NN-<thema>/` | 1 bis 24 |
| `code/spliit/` | Ergänzungen zur Open-Source-Anwendung [Spliit](https://github.com/spliit-app/spliit) auf einem festen Commit: Auszüge aus Specs, Plänen und Diffs der Fallstudie | 25 bis 28 |
| `quellen/` | Alle Quellen des Buches je Kapitel, mit anklickbaren Links. Die gedruckte Ausgabe verweist per QR-Code hierher; die Nummern entsprechen den Zahlen in eckigen Klammern im Text | 1 bis 30 |

## Voraussetzungen

- Node.js ab 22.18.0 (empfohlen: aktuelle LTS-Version) und npm
- Git
- Für die Übungen mit Agent: GitHub Copilot in Visual Studio Code oder Claude Code

## Loslegen

Jede Übung beginnt mit einer frischen Kopie des Startzustands:

```bash
git clone https://github.com/GregorBiswanger/agentic-engineering-de.git
cp -r agentic-engineering-de/code/tip-splitter/start ~/tip-splitter-lauf-1
cd ~/tip-splitter-lauf-1
npm ci
git init && git add -A && git commit -m "Startzustand"
```

Danach öffnest Du die README des Kapitels, etwa `code/tip-splitter/01-betriebsarten-einordnen/README.md`. Details zu Stack und Befehlen stehen in `code/tip-splitter/README.md`.

## Ergebnisse der Übungen

Coding Agents antworten nicht zweimal gleich. Die Übungen geben deshalb keine Ergebnisse vor, sondern Prüffälle und Prüflisten, mit denen Du Dein eigenes Ergebnis beurteilst. Wo dieses Repository Protokolle enthält, stammen sie aus Prüfläufen ohne Agent und zeigen, dass Befehle, Tests und Skripte wie beschrieben funktionieren.

## Lizenz

Der Code steht unter der MIT-Lizenz (`LICENSE`). Die Auszüge aus Spliit unter `code/spliit/` stammen aus einem Projekt unter der MIT-Lizenz, Copyright (c) 2023 Sebastien Castiel; Hinweise dazu in `code/spliit/README.md`.

## Englische Ausgabe

Die englische Ausgabe des Buches bekommt ein eigenes Repository mit übersetzten Prompts, Tests und Anleitungen.
