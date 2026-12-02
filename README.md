# Core Keeper Schadensrechner

**Starten:** Doppelklick auf `index.html`. Es braucht weder Internet noch Installation.

Oben rechts schaltest du die Sprache um (DE/EN). Der Browser merkt sich die Wahl.

## Was die Seite kann
- **Vergleich**: Links stellst du deine Ausrüstung zusammen (Waffe, Helm, Brust, Hose, Halskette, 2 Ringe, Nebenhand, Tasche, Laterne). Ein Klick auf einen Platz öffnet ein Auswahlfenster mit Bildern, Suche und dem Schalter „Nur Lategame“ / „Alle Gegenstände“. Dort lässt sich auch danach sortieren, wie viel DPS ein Teil bringt. Rechts steht die Ausrüstung, die in der gewählten Kategorie (Nahkampf, Fernkampf, Magie, Beschwörung) rechnerisch den meisten Schaden pro Sekunde macht, zusammen mit den passenden Talenten, Gerichten, Seelen und dem besten Begleiter.
- **Dein Charakter**: Hier hakst du deine Seelen an, trägst deine Fähigkeitsstufen ein und verteilst Talentpunkte. Außerdem wählst du bis zu 3 Gerichte und deinen Begleiter (mit Stufe und Talenten). Das alles zählt im DPS mit.
- **Gegenüberstellung**: Beide Varianten Wert für Wert, mit dem Unterschied in Prozent. Der Schaden des Begleiters steht in einer eigenen Zeile.
- **Alle Gegenstände**: Liste aller 91 Waffen und 421 Rüstungs- und Accessoire-Teile mit Bild, Suche und Filtern.
- **Ziel**: Oben wählst du, ob die Empfehlung den meisten Schaden (je Kategorie) oder die höchste Bewegungsgeschwindigkeit sucht. Beim Tempo werden alle Boni addiert (Ausrüstung, Sets, Fähigkeit Laufen, Talente, Essen, Begleiter); eine Obergrenze ist nicht bekannt.
- **Begleiter**: Eigener Platz in beiden Spalten. Die Auswahl zeigt bei jedem Begleiter die Boni für dich, seinen eigenen Schaden und DPS, die Stufe und alle Talente mit Werten; die Talente kreuzt du danach an. In „Alle Gegenstände“ stehen alle Begleiter in einer eigenen Tabelle.
- **So wird gerechnet**: Erklärt die Formeln, die Annahmen und die Quellen.

Deine Eingaben merkt sich der Browser (lokal auf diesem Rechner).

## Spielstand laden
Mit „Spielstand laden“ (oder indem du die Datei auf die Seite ziehst) liest die Seite deine Charakterdatei ein:
`%USERPROFILE%\AppData\LocalLow\Pugstorm\Core Keeper\Steam\<id>\saves\<n>.json` (der Ordner AppData ist versteckt).
Am einfachsten: „Pfad kopieren“, dann „Spielstand laden“, den Pfad im Windows-Dialog ins Feld „Dateiname“ einfügen und Enter drücken (der Dialog löst %USERPROFILE% selbst auf), dann Steam-ID-Ordner › saves › 0.json. Eine Bildanleitung lässt sich aufklappen.
Die Datei wird nur im Browser gelesen, nichts wird hochgeladen; der Inhalt wird nicht gespeichert.

In Chrome und Edge (File System Access API) merkt sich der Browser nur den Verweis auf die gewählte Datei in IndexedDB, nie ihren Inhalt. Beim nächsten Besuch liest „Spielstand neu laden“ die Datei mit einem Klick neu (der Browser fragt einmal nach der Erlaubnis); „vergessen“ löscht den Verweis. Der Dialog öffnet sich beim nächsten Mal im selben Ordner. Mit „Ordner mit mehreren Charakteren wählen“ kannst du den Ordner „saves“, den Steam-ID-Ordner oder „Steam“ wählen; die Seite listet dann alle Charaktere mit ihrem Namen aus dem Spielstand. In Firefox und Safari gibt es das nicht, dort bleiben Dateiauswahl und Ziehen.

Übernommen werden: angelegte Ausrüstung mit Aufwertungsstufe (Set 1 bis 3 umschaltbar), die stärkste Waffe aus der Schnellleiste, Fähigkeitsstufen, Talentpunkte, gesammelte Seelen (ohne abgeschaltete), der Begleiter mit Stufe und aktive Essens-Effekte, soweit ein passendes Gericht im Inventar liegt. Begleiter-Talente lassen sich nicht zuordnen. Mit „Empfehlung nur aus meinem Inventar“ empfiehlt der Rechner nur Teile, Begleiter und Gerichte, die du schon hast; solche Teile tragen die Markierung „im Besitz“.

Test: `werkzeuge/test/test.html` mit dem erfundenen Beispiel `werkzeuge/test/beispiel-spielstand.json` (Startbefehl steht in der Datei).

## Dateien
- `index.html`, `style.css`, `app.js`: die Webseite
- `data/items.js`: alle Spieldaten (Gegenstände, Fähigkeiten, Talente, Zutaten, Begleiter, Seelen, deutsche Namen)
- `data/spielstand.js`: Zuordnungstabellen für den Spielstand-Import (erzeugt von `werkzeuge/spielstand-ids.pl`)
- `data/bilder.js` und `assets/icons/`: Bilder der Gegenstände. Sie stammen von den Dateiseiten des Core-Keeper-Wikis (Fandom) und gehören dem Spielentwickler (Pugstorm / Fireshine Games).
- `werkzeuge/`: Skripte, die die Daten nach einem Spiel-Patch neu erzeugen
- `screenshot.png`: Bildschirmfoto der Seite (Schaden), `screenshot-tempo.png`: Ziel Bewegungsgeschwindigkeit

## Daten aktualisieren (nach einem Patch)
1. „Git Bash“ öffnen (bringt Perl und curl mit) und in diesen Ordner wechseln.
2. `sh werkzeuge/aktualisieren.sh` ausführen. Das dauert ein paar Minuten. Liegt das Spiel woanders als unter `D:/SteamLibrary/steamapps/common/Core Keeper`, stattdessen so starten: `SPIEL="E:/…/Core Keeper" sh werkzeuge/aktualisieren.sh`. Die Spieldateien werden dabei nur gelesen, nie verändert oder kopiert.
3. In `werkzeuge/gen.pl` die Spielversion und das Datum anpassen und den Befehl noch einmal ausführen.

Die Werte stammen aus den Datenmodulen des Core-Keeper-Wikis auf Fandom (`Module:ObjectInfo/data`, `Module:SkillInfo/data`, `Module:PetInfo/data` und weitere). Die deutschen Namen kommen aus der offiziellen Übersetzung in deinen Spieldateien.

Fan-Projekt, nicht offiziell.
