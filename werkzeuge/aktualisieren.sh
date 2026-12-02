#!/bin/sh
# Lädt die aktuellen Spieldaten-Module aus dem Core-Keeper-Wiki (Fandom) und erzeugt data/items.js neu.
# Ausführen in "Git Bash" (enthält Perl und curl):  sh werkzeuge/aktualisieren.sh
# Danach in werkzeuge/gen.pl die Zeile "spielversion" und das Datum anpassen.
set -e
cd "$(dirname "$0")"
mkdir -p tmp
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0"
holen() { # $1 = Modulname, $2 = Zieldatei
  curl -s -m 180 -A "$UA" "https://core-keeper.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=$1&format=json" \
   | perl -MJSON::PP -0777 -ne 'my $j=decode_json($_); binmode STDOUT,":utf8"; for my $p (values %{$j->{query}{pages}}) { print $p->{revisions}[0]{slots}{main}{"*"} }' > "$2"
}
holen "Module:ObjectInfo/data"      tmp/obj.lua
holen "Module:SetBonusInfo/data"    tmp/setbonus.lua
holen "Module:ConditionInfo/data"   tmp/cond.lua
holen "Module:SetInfo/data"         tmp/sets.lua
holen "Module:SkillInfo/data"       tmp/skill.lua
holen "Module:PetInfo/data"         tmp/pet.lua
echo "Umwandeln (dauert einige Minuten) ..."
perl lua2json.pl tmp/obj.lua tmp/obj.json
perl lua2json.pl tmp/setbonus.lua tmp/setbonus.json
perl lua2json.pl tmp/cond.lua tmp/cond.json
perl lua2json.pl tmp/sets.lua tmp/sets.json 'local sets\s*=\s*\{'
perl lua2json.pl tmp/skill.lua tmp/skill.json
perl lua2json.pl tmp/pet.lua tmp/pet.json
# Offizielle deutsche/englische Namen aus dem eigenen Spiel (wird nur gelesen; nichts wird kopiert oder verändert)
SPIEL="${SPIEL:-D:/SteamLibrary/steamapps/common/Core Keeper}"
if [ -f "$SPIEL/CoreKeeper_Data/resources.assets" ]; then
  perl lokalisierung.pl "$SPIEL/CoreKeeper_Data/resources.assets" tmp/lokalisierung.tsv
else
  echo "Spiel nicht gefunden unter $SPIEL – deutsche Namen fehlen diesmal (Pfad mit SPIEL=... angeben)."
fi
perl gen.pl tmp bloxodes_raw.json ../data/items.js tmp/lokalisierung.tsv
# Zuordnungstabellen für den Spielstand-Import (Objekt-, Fähigkeits- und Effekt-IDs)
perl spielstand-ids.pl tmp ../data/items.js ../data/spielstand.js
# Bilder (nur fehlende werden geladen)
(cd .. && perl werkzeuge/bilder.pl)
echo "Fertig: data/items.js wurde neu erzeugt."
