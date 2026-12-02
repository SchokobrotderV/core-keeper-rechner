# Core Keeper Schadensrechner

**Starten:** Doppelklick auf `index.html`. Es braucht weder Internet noch Installation.

Oben rechts schaltest du die Sprache um (DE/EN). Der Browser merkt sich die Wahl.

## Was die Seite kann
- **Vergleich**: Links stellst du deine Ausrüstung zusammen (Waffe, Helm, Brust, Hose, Halskette, 2 Ringe, Nebenhand, Tasche, Laterne). Ein Klick auf einen Platz öffnet ein Auswahlfenster mit Bildern, Suche und dem Schalter „Nur Lategame“ / „Alle Gegenstände“. Dort lässt sich auch danach sortieren, wie viel DPS ein Teil bringt. Rechts steht die Ausrüstung, die in der gewählten Kategorie (Nahkampf, Fernkampf, Magie, Beschwörung) rechnerisch den meisten Schaden pro Sekunde macht, zusammen mit den passenden Talenten, Gerichten, Seelen und dem besten Begleiter.
- **Dein Charakter**: Hier hakst du deine Seelen an, trägst deine Fähigkeitsstufen ein und verteilst Talentpunkte. Außerdem wählst du bis zu 3 Gerichte und deinen Begleiter (mit Stufe und Talenten). Das alles zählt im DPS mit.
- **Gegenüberstellung**: Beide Varianten Wert für Wert, mit dem Unterschied in Prozent. Der Schaden des Begleiters steht in einer eigenen Zeile.
- **Alle Gegenstände**: Liste aller 91 Waffen und 421 Rüstungs- und Accessoire-Teile mit Bild, Suche und Filtern.
- **So wird gerechnet**: Erklärt die Formeln, die Annahmen und die Quellen.

Deine Eingaben merkt sich der Browser (lokal auf diesem Rechner).

## Dateien
- `index.html`, `style.css`, `app.js`: die Webseite
- `data/items.js`: alle Spieldaten (Gegenstände, Fähigkeiten, Talente, Zutaten, Begleiter, Seelen, deutsche Namen)
- `data/bilder.js` und `assets/icons/`: Bilder der Gegenstände. Sie stammen von den Dateiseiten des Core-Keeper-Wikis (Fandom) und gehören dem Spielentwickler (Pugstorm / Fireshine Games).
- `werkzeuge/`: Skripte, die die Daten nach einem Spiel-Patch neu erzeugen
- `screenshot.png`: Bildschirmfoto der Seite

## Daten aktualisieren (nach einem Patch)
1. „Git Bash“ öffnen (bringt Perl und curl mit) und in diesen Ordner wechseln.
2. `sh werkzeuge/aktualisieren.sh` ausführen. Das dauert ein paar Minuten. Liegt das Spiel woanders als unter `D:/SteamLibrary/steamapps/common/Core Keeper`, stattdessen so starten: `SPIEL="E:/…/Core Keeper" sh werkzeuge/aktualisieren.sh`. Die Spieldateien werden dabei nur gelesen, nie verändert oder kopiert.
3. In `werkzeuge/gen.pl` die Spielversion und das Datum anpassen und den Befehl noch einmal ausführen.

Die Werte stammen aus den Datenmodulen des Core-Keeper-Wikis auf Fandom (`Module:ObjectInfo/data`, `Module:SkillInfo/data`, `Module:PetInfo/data` und weitere). Die deutschen Namen kommen aus der offiziellen Übersetzung in deinen Spieldateien.

Fan-Projekt, nicht offiziell.
