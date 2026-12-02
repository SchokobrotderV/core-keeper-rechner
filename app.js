/* Core Keeper Schadensrechner – Programmlogik (ohne Build-Schritt, läuft direkt per Doppelklick) */
(function () {
  "use strict";
  var D = window.CK_DATA;
  var BILDER = (window.CK_BILDER && window.CK_BILDER.da) || {};
  if (!D) { document.body.innerHTML = "<p style='padding:20px'>Die Datei data/items.js konnte nicht geladen werden. / data/items.js could not be loaded.</p>"; return; }

  // =====================================================================
  // Sprache
  // =====================================================================
  var sprache = "de";
  try { var gespSprache = localStorage.getItem("ck-sprache"); if (gespSprache === "en" || gespSprache === "de") sprache = gespSprache; } catch (e) { /* kein Speicher */ }

  // Alle Oberflächentexte: Schlüssel -> [Deutsch, Englisch]
  var L = {
    titel: ["Core Keeper Schadensrechner", "Core Keeper Damage Calculator"],
    untertitel: ["Vergleiche deine Ausrüstung mit der Ausrüstung, die rechnerisch den meisten Schaden pro Sekunde (DPS) macht. Spielversion", "Compare your equipment with the equipment that deals the most damage per second (DPS) on paper. Game version"],
    tabVergleich: ["Vergleich", "Comparison"], tabListe: ["Alle Gegenstände", "All items"], tabRechnung: ["So wird gerechnet", "How it is calculated"],
    lblKategorie: ["Schadenskategorie", "Damage category"],
    kat_melee: ["Nahkampf", "Melee"], kat_range: ["Fernkampf", "Range"], kat_magic: ["Magie", "Magic"], kat_summon: ["Beschwörung", "Summoning"],
    lblStufe: ["Ausrüstungsstufe", "Equipment level"],
    stufe20: ["Stufe 20 (voll aufgewertet)", "Level 20 (fully upgraded)"], stufe0: ["Grundstufe (wie gefunden/hergestellt)", "Base level (as found/crafted)"],
    stufe15: ["Stufe 15", "Level 15"], stufe10: ["Stufe 10", "Level 10"],
    sitLegend: ["Situation (zählt nur, wenn angehakt)", "Situation (only counts when ticked)"],
    sit_boss: ["Gegner ist ein Boss", "Enemy is a boss"], sit_vollesLeben: ["Du hast volle Gesundheit", "You are at full health"],
    sit_nichtGetroffen: ["Seit 5 Sek. nicht getroffen", "Not hit for 5 s"], sit_zielBrennt: ["Gegner brennt", "Enemy is burning"],
    sit_stillstehen: ["Du stehst still (Fernkampf-Boni)", "You stand still (range bonuses)"], sit_selbstBrennt: ["Du brennst selbst", "You are burning yourself"],
    sit_satt: ["Du bist wohlgenährt (Hunger-Leiste voll genug)", "You are well fed (hunger bar full enough)"],
    sit_tornado: ["Ziel bleibt im Tornado (Omoroth-Seele)", "Target stays in the tornado (Omoroth soul)"],
    lblDauer: ["Kampfdauer", "Fight duration"], dauer1: ["1 Sekunde", "1 second"], dauer5: ["5 Sekunden", "5 seconds"], dauer10: ["10 Sekunden", "10 seconds"], dauer30: ["30 Sekunden", "30 seconds"],
    dauerHinweis: ["Gerechnet wird der Durchschnitt über diese Zeit: Stapel-Talente bauen sich auf, Titanen-Atem lädt auf, Mana kann ausgehen, Tornados und Brennen brauchen Zeit.", "The average over this time is used: stacking talents build up, Titan Breath charges, mana can run out, tornados and burning need time."],
    sit_gruppe: ["Gegnergruppe – Anzahl Gegner:", "Group of enemies – number of enemies:"],
    gruppeHinweis: ["Zählt Treffer auf mehrere Gegner (Durchdringen, Abprallen, Flächen, Schlagbogen, Tornado). DPS = Schaden an allen Gegnern zusammen.", "Counts hits on several enemies (piercing, bouncing, areas, swing arcs, tornado). DPS = damage to all enemies together."],
    sit_manaFrei: ["Mana unbegrenzt (Tränke, Mana-Orb)", "Unlimited mana (potions, mana orb)"],
    z_apsEff: ["Angriffe pro Sekunde (Ø mit Mana)", "Attacks per second (avg. with mana)"],
    z_ziele: ["Getroffene Gegner pro Angriff", "Enemies hit per attack"], zieleText: ["{0} von {1}", "{0} of {1}"], annahme: ["Annahme", "assumption"],
    z_zeit: ["Zeit-Effekte (Ø über {0} Sek.)", "Time effects (avg. over {0} s)"],
    zt_rampe: ["Titanen-Atem-Aufbau Ø +{0} % (voll nach {1} Sek.)", "Titan Breath build-up avg. +{0} % (full after {1} s)"],
    zt_ff: ["Fuchtelschwung aktiv {0} der Zeit (+50 % Tempo)", "Fast and furious active {0} of the time (+50 % speed)"],
    zt_wd: ["Schwachpunkt-Erkennung aktiv {0} der Zeit (+50 % Krit-Chance)", "Weakness detection active {0} of the time (+50 % crit chance)"],
    zt_ar: ["Arkaner Rausch aktiv {0} der Zeit (Ø +{1} % Magieschaden)", "Arcane frenzy active {0} of the time (avg. +{1} % magic damage)"],
    zt_gift: ["Ziel vergiftet {0} der Zeit (Ø +{1} % Schaden)", "Target poisoned {0} of the time (avg. +{1} % damage)"],
    zt_wut: ["Steigende Wut Ø +{0} %", "Building anger avg. +{0} %"], zt_art: ["Artillerist Ø +{0} %", "Keeping momentum avg. +{0} %"],
    zt_stur: ["Hartnäckig Ø +{0} %", "Stubborn fighter avg. +{0} %"],
    zt_brennt: ["eigener Brand: „Gegner brennt“-Boni zählen", "own burn: “target burning” bonuses count"],
    z_dot: ["Schaden über Zeit (Brennen, Strahlung)", "Damage over time (burning, radiation)"],
    z_proZiel: ["DPS pro Gegner", "DPS per enemy"],
    manaLeer: ["– leer nach {0} Sek., danach nur so oft, wie Mana nachkommt ({1} % der Angriffe)", "– empty after {0} s, then only as often as mana regenerates ({1} % of attacks)"],
    manaFreiAn: ["Mana unbegrenzt angehakt", "unlimited mana ticked"],
    z_mana: ["Mana reicht bei Dauerangriff", "Mana lasts when attacking non-stop"],
    manaSek: ["ca. {0} Sek.", "about {0} s"], manaDauerhaft: ["dauerhaft", "indefinitely"],
    manaInfo: ["{0} Mana je Angriff, {1} Mana, {2} Mana/Sek. Erholung beim Zaubern; ohne Tränke und Mana-Orb", "{0} mana per attack, {1} mana, {2} mana/s regen while casting; no potions or mana orb"],
    sit_ohneNachteile: ["Keine Teile mit Nachteilen empfehlen (z. B. mehr erlittener Schaden, weniger Gesundheit)", "Don't recommend pieces with drawbacks (e.g. more damage taken, less health)"],
    empfLegend: ["Empfehlung rechnet mit …", "Recommendation uses …"],
    lblEmpfSeelen: ["Seelen", "Souls"], optSeelenAlle: ["allen Seelen", "all souls"], optSeelenEigene: ["nur deinen angehakten Seelen", "only your ticked souls"],
    lblEmpfStufen: ["Fähigkeitsstufen", "Skill levels"], optStufenEigene: ["deinen Stufen", "your levels"], optStufenMax: ["allen Fähigkeiten auf Stufe 100", "all skills at level 100"],
    lblEmpfQual: ["Essensqualität", "Food quality"], q_Common: ["Gewöhnlich", "Common"], q_Rare: ["Selten", "Rare"], q_Epic: ["Episch", "Epic"],
    eigeneTitel: ["Deine Ausrüstung", "Your equipment"], btnLeeren: ["Ausrüstung leeren", "Clear equipment"],
    empfTitel: ["Empfohlen", "Recommended"], btnUebernehmen: ["Alles in „Deine Ausrüstung“ übernehmen", "Copy everything to “Your equipment”"],
    charTitel: ["Dein Charakter: Seelen, Fähigkeiten, Essen, Begleiter", "Your character: souls, skills, food, pet"],
    charHinweis: ["Diese Angaben zählen für „Deine Ausrüstung“. Die Empfehlung sucht ihre eigenen Talente, Gerichte und Begleiter (sie stehen oben rechts).", "These settings count for “Your equipment”. The recommendation picks its own talents, dishes and pet (shown top right)."],
    seelenTitel: ["Seelen", "Souls"], essenTitel: ["Essen (Gerichte)", "Food (dishes)"], begleiterTitel: ["Begleiter (Haustier)", "Pet"],
    skillsTitel: ["Fähigkeiten & Talente", "Skills & talents"], btnSkills100: ["Alle Fähigkeiten auf 100", "All skills to 100"], btnTalLeeren: ["Talente zurücksetzen", "Reset talents"],
    gegenTitel: ["Gegenüberstellung", "Side by side"],
    gegenHinweis: ["Grün = Empfehlung ist besser, Rot = deine Ausrüstung ist besser. Bedingte Effekte (z. B. Brennschaden, Gift, Betäuben) sind nicht im DPS enthalten – sie stehen aber bei den Gegenständen.", "Green = recommendation is better, red = yours is better. Conditional effects (e.g. burning, poison, stun) are not in the DPS – they are listed on the items."],
    lblSuche: ["Suche", "Search"], suchePh: ["Name oder Eigenschaft, z. B. „Galaxit“ oder „Krit“", "Name or property, e.g. “Galaxite” or “critical”"],
    lblArt: ["Art", "Type"], alle: ["Alle", "All"], grpWaffen: ["Waffen", "Weapons"], alleWaffen: ["Alle Waffen", "All weapons"],
    grpRuestung: ["Rüstung", "Armor"], grpAcc: ["Accessoires", "Accessories"],
    slot_weapon: ["Waffe", "Weapon"], slot_head: ["Helm", "Helmet"], slot_chest: ["Brustrüstung", "Chest"], slot_legs: ["Hose", "Pants"],
    slot_necklace: ["Halskette", "Necklace"], slot_ring: ["Ring", "Ring"], slot_ring1: ["Ring 1", "Ring 1"], slot_ring2: ["Ring 2", "Ring 2"],
    slot_offhand: ["Nebenhand", "Off-hand"], slot_bag: ["Tasche/Beutel", "Bag/pouch"], slot_lantern: ["Laterne", "Lantern"],
    lblSelten: ["Seltenheit", "Rarity"], lblWerteBei: ["Werte bei", "Values at"], grundstufe: ["Grundstufe", "Base level"], stufe20kurz: ["Stufe 20", "Level 20"],
    nurKampf: ["Nur Teile mit Kampfwerten", "Only items with combat stats"], nurLate: ["Nur Lategame", "Late game only"],
    fuss: ["Fan-Projekt, nicht offiziell. Daten: Core Keeper Wiki (Fandom), Bloxodes, wikiwiki.jp und die Spieldateien (Namen, Talente). Bilder: Core Keeper Wiki (Fandom); alle Bilder gehören dem Spielentwickler (Pugstorm / Fireshine Games).", "Fan project, not official. Data: Core Keeper Wiki (Fandom), Bloxodes, wikiwiki.jp and the game files (names, talents). Images: Core Keeper Wiki (Fandom); all images belong to the game's developer (Pugstorm / Fireshine Games)."],
    // Seltenheit
    r_Poor: ["Schlecht", "Poor"], r_Common: ["Gewöhnlich", "Common"], r_Uncommon: ["Ungewöhnlich", "Uncommon"], r_Rare: ["Selten", "Rare"], r_Epic: ["Episch", "Epic"], r_Legendary: ["Legendär", "Legendary"],
    // allgemein
    keine: ["– keine –", "– none –"], stufeX: ["Stufe {0}", "Level {0}"], stK: ["St. {0}", "Lv. {0}"], unbekannt: ["unbekannt", "unknown"],
    werteUnvollst: ["Werte unvollständig", "stats incomplete"], keineKampf: ["keine Kampfwerte", "no combat stats"],
    keineKampfLang: ["keine Kampfwerte (z. B. Kosmetik oder Inventarplatz)", "no combat stats (e.g. cosmetic or inventory space)"],
    schaden: ["Schaden", "Damage"], diener: ["Diener", "minion"], angrSek: ["{0} Angriffe/Sek.", "{0} attacks/s"], setX: ["Set: {0}", "Set: {0}"],
    schadenUnbek: ["Schaden unbekannt", "Damage unknown"], nichtAufwertbar: ["(nicht aufwertbar)", "(not upgradable)"], koeder: ["(Köder)", "(bait)"],
    waffeKat: ["Waffe – {0}", "Weapon – {0}"], manaX: ["Mana: {0}", "Mana: {0}"], setBonusListe: ["Set „{0}“: {1}", "Set “{0}”: {1}"], teileX: ["{0} Teile", "{0} pieces"],
    frei: ["– frei (kein Teil erhöht den DPS) –", "– empty (no piece raises DPS) –"],
    freiTempo: ["– frei (kein Teil erhöht das Tempo) –", "– empty (no piece raises speed) –"],
    empfFuer: ["für {0}, {1}", "for {0}, {1}"],
    empfHinweisSummon: ["Beschwörung: Die Empfehlung maximiert einen Vergleichswert (DPS-Index), weil die Schlagfrequenz der Diener nicht in den Daten steht.", "Summoning: the recommendation maximizes a comparison value (DPS index) because minion attack rates are not in the data."],
    empfHinweis: ["Die Empfehlung berücksichtigt nur die oben angehakten Situationen. Tränke zählen nicht mit.", "The recommendation only considers the situations ticked above. Potions are not included."],
    berechne: ["Berechne die Empfehlung …", "Calculating the recommendation …"],
    gleichaufTitel: ["Gleichauf", "Tied"],
    gleichauf: ["fast gleichauf mit {0} ({1} %) – schon kleine Änderungen an den Einstellungen können die Empfehlung umdrehen. Bei exaktem Gleichstand gewinnt immer dieselbe Waffe.", "nearly tied with {0} ({1} %) – small changes to the settings can flip the recommendation. On an exact tie the same weapon always wins."],
    keineWaffeKat: ["Für diese Kategorie gibt es keine Waffe mit vollständigen Werten.", "No weapon with complete stats in this category."],
    // Vergleich
    dpsName: ["DPS", "DPS"], dpsIndexName: ["DPS-Index (Diener)", "DPS index (minions)"],
    dpsDeine: ["{0} – deine Ausrüstung", "{0} – your equipment"], dpsEmpf: ["{0} – empfohlen", "{0} – recommended"],
    waehleWaffe: ["Wähle links mindestens eine Waffe.", "Pick at least a weapon on the left."],
    falscheKat: ["Achtung: Deine Waffe ist {0}, nicht {1}.", "Note: your weapon is {0}, not {1}."],
    unterschied: ["Unterschied", "Difference"], mehrEmpf: ["So viel mehr Schaden bringt die Empfehlung.", "This much more damage comes from the recommendation."],
    deineStaerker: ["Deine Ausrüstung ist (unter diesen Annahmen) stärker.", "Your equipment is stronger (under these assumptions)."], gleich: ["Praktisch gleich stark.", "Practically equal."],
    gleichKurz: ["gleich", "same"], pkt: [" %-Pkt.", " pp"],
    th_wert: ["Wert", "Value"], th_deine: ["Deine", "Yours"], th_empf: ["Empfohlen", "Recommended"], th_diff: ["Unterschied", "Difference"],
    z_waffe: ["Waffe", "Weapon"], z_grund: ["Grundschaden der Waffe", "Weapon base damage"], z_treffer: ["Ø Schaden pro Treffer (mit Boni, ohne Krit)", "Avg. damage per hit (with bonuses, no crit)"],
    z_aps: ["Angriffe pro Sekunde", "Attacks per second"], z_anzahl: ["Anzahl Diener", "Minion count"], z_tempo: ["Angriffstempo-Bonus", "Attack speed bonus"],
    z_critC: ["Krit-Chance", "Crit chance"], z_critM: ["Krit-Schaden (Multiplikator)", "Crit damage (multiplier)"], z_kat: ["Kategorie-Schadensbonus ({0})", "Category damage bonus ({0})"],
    z_all: ["Allgemeiner Schadensbonus (inkl. Aura und wohlgenährt)", "General damage bonus (incl. aura and well fed)"], z_aura: ["davon stärkste Aura", "of which strongest aura"],
    z_satt: ["davon wohlgenährt", "of which well fed"], z_boss: ["Bonus gegen Bosse", "Boss damage bonus"], z_brenn: ["Bonus gegen brennende Ziele", "Bonus vs. burning targets"],
    z_tri: ["Chance auf dreifachen Schaden", "Chance for triple damage"], z_seelen: ["Seelen: Zusatz-DPS", "Souls: extra DPS"],
    z_seelenListe: ["Aktive Seelen", "Active souls"], z_talente: ["Talente (eingerechnete Punkte)", "Talents (points counted)"], z_essen: ["Essen", "Food"],
    z_pet: ["Begleiter", "Pet"], z_petDmg: ["Begleiter: Ø Schaden pro Angriff", "Pet: avg. damage per attack"],
    z_sets: ["Aktive Set-Boni", "Active set bonuses"],
    tornadoAus: ["Omoroth-Tornado nicht gezählt (Haken „Ziel bleibt im Tornado“ fehlt)", "Omoroth tornado not counted (tick “Target stays in the tornado”)"],
    // Seelen
    seele_azeos: ["Nahkampf: Bei kritischem Treffer 10 % Chance auf einen Donnerstrahl.", "Melee: 10 % chance on a critical hit to call a thunder beam."],
    seele_omoroth: ["Fernkampf/Magie-Geschosse: 3 % Chance pro Treffer auf einen Seelen-Tornado.", "Range/magic projectiles: 3 % chance per hit for a soul tornado."],
    seele_raakar: ["Nah-/Fernkampf/Magie: 5 % Chance pro Treffer auf ein uraltes Geschoss (doppelter Schaden).", "Melee/range/magic: 5 % chance per hit for an ancient projectile (double damage)."],
    seele_druidra: ["+10 % Gesundheit (kein DPS, außer über „Herzgebundene Horde“).", "+10 % health (no DPS, except via “Heartbound horde”)."],
    seele_crydra: ["+10 % Rüstung (kein DPS).", "+10 % armor (no DPS)."], seele_pyrdra: ["+10 % Schaden.", "+10 % damage."],
    alleSeelen: ["Alle an", "All on"], keineSeelen: ["Alle aus", "All off"],
    // Fähigkeiten
    stufeKurz: ["Stufe", "Level"], punkteXY: ["{0} / {1} Punkte", "{0} / {1} points"], proPunkt: ["pro Punkt", "per point"],
    gesperrt: ["gesperrt – zählt nicht", "locked – not counted"], nichtGerechnet: ["nicht im DPS", "not in DPS"], imDps: ["im DPS", "in DPS"],
    zuVielePunkte: ["Mehr Punkte verteilt als verfügbar ({0} / {1}).", "More points spent than available ({0} / {1})."],
    ebene: ["Ebene {0}", "Tier {0}"],
    // Essen
    gerichtX: ["Gericht {0}", "Dish {0}"], zutatA: ["Zutat 1", "Ingredient 1"], zutatB: ["Zutat 2", "Ingredient 2"], qualitaet: ["Qualität", "Quality"],
    keineDps: ["keine schadensrelevanten Effekte", "no damage-relevant effects"], goldMarke: ["★ golden", "★ golden"],
    keineTempo: ["keine Tempo-Effekte", "no speed effects"],
    essenRegel: ["Gleiche Effekte aus mehreren Gerichten zählen nur einmal (der höchste Wert).", "The same effect from several dishes only counts once (highest value)."],
    qualMind: ["mind. Selten (goldene Zutat)", "at least Rare (golden ingredient)"],
    // Begleiter
    petWahl: ["Begleiter", "Pet"], petStufe: ["Stufe", "Level"], petTalent: ["Talent {0}", "Talent {0}"],
    petTyp_Buff: ["Unterstützend (Boni für dich)", "Supporting (bonuses for you)"], petTyp_Melee: ["Angreifend – Nahkampf", "Attacking – melee"], petTyp_Range: ["Angreifend – Fernkampf", "Attacking – range"],
    petBuffHinweis: ["Gibt dir:", "Gives you:"], petEigen: ["Eigene Werte:", "Own stats:"],
    petSchaden: ["Schaden pro Angriff: {0} (Grundwert {1}), Ø mit Krit/Dreifach: {2}", "Damage per attack: {0} (base {1}), avg. with crit/triple: {2}"],
    petCattiva: ["Cattiva greift mit 5 Treffern an (je ≈ {0}).", "Cattiva attacks with 5 hits (≈ {0} each)."],
    petDpsZeile: ["Begleiter-DPS: {0} ({1} Angriffe/Sek.; Annahme: 1 Angriff alle 2 Sek.{2})", "Pet DPS: {0} ({1} attacks/s; assumption: 1 attack every 2 s{2})"],
    petTempoPlus: [", +{0} % Angriffstempo durch Talente", ", +{0} % attack speed from talents"],
    z_petDps: ["Begleiter-DPS (Annahme: 1 Angriff alle 2 Sek.)", "Pet DPS (assumption: 1 attack every 2 s)"],
    z_eigenDps: ["DPS (nur du)", "DPS (you only)"], z_gesamt: ["DPS gesamt (du + Begleiter)", "Total DPS (you + pet)"],
    z_petNichtIndex: ["zählt nicht zum Diener-Index", "not part of the minion index"],
    // Empfehlung Extras
    ex_seelen: ["Seelen", "Souls"], ex_talente: ["Talente", "Talents"], ex_essen: ["Essen", "Food"], ex_pet: ["Begleiter", "Pet"],
    keineTalente: ["keine (keine Fähigkeitsstufen gesetzt – unten bei „Fähigkeiten & Talente“ eintragen oder oben „allen Fähigkeiten auf Stufe 100“ wählen)", "none (no skill levels set – enter them under “Skills & talents” or choose “all skills at level 100” above)"],
    keinEssen: ["kein Gericht erhöht den DPS", "no dish raises the DPS"], keinPet: ["–", "–"], keineSeele: ["keine", "none"],
    restPunkte: ["{0} Punkte frei (bringen keinen DPS)", "{0} points left (no DPS gain)"],
    beliebig: ["beliebig", "any"],
    // Auswahlfenster
    pickTitel: ["{0} wählen", "Choose {0}"], schliessen: ["Schließen", "Close"], suchen: ["Suchen …", "Search …"],
    nurLateKnopf: ["Nur Lategame", "Late game only"], alleKnopf: ["Alle Gegenstände", "All items"],
    sortStufe: ["Nach Stufe", "By level"], sortDps: ["Nach DPS-Gewinn", "By DPS gain"], sortName: ["Nach Name", "By name"],
    katGewaehlt: ["Nur {0}", "Only {0}"], katAlle: ["Alle Kategorien", "All categories"],
    lateRegel: ["Lategame = Grundstufe 14 oder höher (ab der Stufe von {0} aufwärts). Niedrigere Teile siehst du mit „Alle Gegenstände“.", "Late game = base level 14 or higher (from the level of {0} upwards). Lower pieces are shown with “All items”."],
    keineTreffer: ["Nichts gefunden.", "Nothing found."], aktuell: ["angelegt", "equipped"], dpsX: ["DPS {0}", "DPS {0}"],
    gruppeStufe: ["Grundstufe {0}", "Base level {0}"],
    // Liste
    listeAnzahl: ["{0} Gegenstände", "{0} items"], listeStufe20: [" – Werte bei Stufe 20 (bzw. höchster möglicher Stufe)", " – values at level 20 (or highest possible level)"],
    listeGrund: [" – Werte bei Grundstufe", " – values at base level"], listeLate: [" – nur Lategame", " – late game only"],
    th_name: ["Name", "Name"], th_art: ["Art", "Type"], th_selten: ["Seltenheit", "Rarity"], th_grundstufe: ["Grundstufe", "Base level"],
    th_schaden: ["Schaden", "Damage"], th_aps: ["Angriffe/Sek.", "Attacks/s"], th_werte: ["Werte", "Stats"],
    // Spielstand-Import
    btnImport: ["Spielstand laden", "Load save"],
    impDatenschutz: ["Die Datei wird nur hier im Browser gelesen. Nichts wird hochgeladen, und nach dem Neuladen der Seite ist alles wieder weg.", "The file is only read here in your browser. Nothing is uploaded, and it is gone once you reload the page."],
    impDatenschutzGriff: ["Die Datei wird nur hier im Browser gelesen, nichts wird hochgeladen. Der Browser merkt sich nur, welche Datei du gewählt hast (nicht ihren Inhalt), damit du sie mit einem Klick neu laden kannst.", "The file is only read here in your browser, nothing is uploaded. The browser only remembers which file you picked (not its content), so you can reload it with one click."],
    impSchritt1: ["Pfad kopieren:", "Copy the path:"], btnPfad: ["Pfad kopieren", "Copy path"],
    impKopiert: ["kopiert ✓", "copied ✓"], impNichtKopiert: ["Kopieren ging nicht – bitte den Pfad markieren und mit Strg+C kopieren.", "Copying failed – please select the path and press Ctrl+C."],
    impSchritt2: ["Auf „Spielstand laden“ klicken, den Pfad unten im Feld „Dateiname“ einfügen (Strg+V) und Enter drücken.", "Click “Load save”, paste the path into the “File name” box at the bottom (Ctrl+V) and press Enter."],
    impSchritt3: ["Den Ordner mit deiner Steam-ID öffnen, dann „saves“ und dort 0.json wählen (die Zahl ist der Charakter-Platz: 0 = erster Charakter).", "Open the folder named after your Steam ID, then “saves”, and pick 0.json (the number is the character slot: 0 = first character)."],
    impZiehenHinweis: ["Du kannst die Datei auch einfach auf die Seite ziehen.", "You can also just drag the file onto the page."],
    impBildTitel: ["Bildanleitung anzeigen", "Show picture guide"],
    anlOeffnen: ["Öffnen", "Open"], anlDateiname: ["Dateiname:", "File name:"], anlSteamId: ["7656119… (deine Steam-ID)", "7656119… (your Steam ID)"],
    anlChar1: ["1. Charakter", "1st character"], anlChar2: ["2. Charakter", "2nd character"], anlBackup: ["*.pugbackup = Sicherungskopie, nicht nötig", "*.pugbackup = backup copy, not needed"],
    anlBild1: ["Schritt 2: Pfad ins Feld „Dateiname“ einfügen, Enter.", "Step 2: paste the path into “File name”, press Enter."],
    anlBild2: ["Schritt 3: Steam-ID-Ordner › saves › 0.json.", "Step 3: Steam ID folder › saves › 0.json."],
    btnNeuLaden: ["Spielstand neu laden ({0})", "Reload save ({0})"], impVergessen: ["vergessen", "forget"],
    btnOrdner: ["Ordner mit mehreren Charakteren wählen", "Pick folder with several characters"],
    impSuche: ["Suche Charaktere …", "Looking for characters …"],
    impCharWahl: ["{0} Charaktere gefunden – welchen laden?", "{0} characters found – which one?"], impCharOhneName: ["Charakter {0}", "Character {0}"],
    impKeineChars: ["In diesem Ordner gibt es keine Charakterdateien (0.json, 1.json …). Wähle den Ordner „saves“, den Ordner mit deiner Steam-ID oder „Steam“.", "No character files (0.json, 1.json …) in this folder. Pick the “saves” folder, the folder named after your Steam ID, or “Steam”."],
    impOrdnerFehler: ["Der Ordner konnte nicht gelesen werden.", "The folder could not be read."],
    impKeineErlaubnis: ["Ohne deine Erlaubnis kann der Browser die Datei nicht neu lesen. Klicke nochmal und erlaube den Zugriff – oder wähle die Datei über „Spielstand laden“.", "Without your permission the browser can't read the file again. Click again and allow access – or pick the file via “Load save”."],
    impNichtMehrDa: ["Die gemerkte Datei gibt es nicht mehr:", "The remembered file no longer exists:"],
    impZiehen: ["Spielstand hier loslassen", "Drop your save here"],
    impKeinJson: ["Das ist keine Core-Keeper-Charakterdatei (kein lesbares JSON). Nimm die Datei …\saves\<Nummer>.json – nicht die Welt (…\worlds\…).", "This is not a Core Keeper character file (no readable JSON). Use …\saves\<number>.json – not the world (…\worlds\…)."],
    impKeinChar: ["Die Datei ist lesbar, aber kein Core-Keeper-Charakter: Inventar und Fähigkeiten fehlen. Nimm die Datei …\saves\<Nummer>.json.", "The file is readable but not a Core Keeper character: inventory and skills are missing. Use …\saves\<number>.json."],
    impKeineTabelle: ["Die Datei data/spielstand.js fehlt, deshalb kann der Spielstand nicht zugeordnet werden.", "data/spielstand.js is missing, so the save can't be mapped."],
    impLeer: ["Der Spielstand enthält weder Gegenstände noch Fähigkeiten (leerer oder sehr alter Charakter?).", "The save contains neither items nor skills (empty or very old character?)."],
    impZuGross: ["Die Datei ist zu groß für eine Charakterdatei (über 20 MB).", "The file is too large for a character file (over 20 MB)."],
    impLesefehler: ["Die Datei konnte nicht gelesen werden.", "The file could not be read."],
    impGeladen: ["Spielstand geladen: {0}", "Save loaded: {0}"], impEntfernen: ["Spielstand entfernen", "Remove save"],
    impAlt: ["Älterer Spielstand (Version {0}, getestet mit Version {1}). Einige Angaben können fehlen oder falsch zugeordnet sein.", "Older save (version {0}, tested with version {1}). Some data may be missing or mapped wrongly."],
    impNeu: ["Neuerer Spielstand (Version {0}, getestet mit Version {1}). Bitte das Ergebnis prüfen.", "Newer save (version {0}, tested with version {1}). Please check the result."],
    impOhneVersion: ["Der Spielstand hat keine Versionsnummer (getestet mit Version {0}). Bitte das Ergebnis prüfen.", "The save has no version number (tested with version {0}). Please check the result."],
    impKurzesInventar: ["Das Inventar ist kürzer als erwartet – die Ausrüstungsplätze fehlen vermutlich (alter Spielstand).", "The inventory is shorter than expected – the equipment slots are probably missing (old save)."],
    impAusr: ["Ausrüstung", "Equipment"], impSatz: ["Set {0}", "Set {0}"],
    impSatzHinweis: ["Set 1 = angelegt, 2 und 3 = gespeicherte Ausrüstungs-Sets. Das Spiel speichert nicht, welches du gerade trägst – stimmt es nicht, wechsle hier.", "Set 1 = equipped, 2 and 3 = saved equipment sets. The game doesn't store which one you are wearing – switch here if it's wrong."],
    impWaffeSchnell: ["Waffe: die stärkste passende aus deiner Schnellleiste (welche du in der Hand hast, steht nicht im Spielstand).", "Weapon: the strongest fitting one from your hotbar (which one you hold is not in the save)."],
    impWaffeInv: ["Waffe: keine in der Schnellleiste, deshalb die stärkste aus dem Inventar.", "Weapon: none on the hotbar, so the strongest from the inventory."],
    impKatGewechselt: ["Schadenskategorie auf {0} umgestellt, passend zur Waffe.", "Damage category switched to {0} to match the weapon."],
    impKeineWaffe: ["Keine bekannte Waffe gefunden.", "No known weapon found."],
    impSkills: ["Fähigkeiten ({0})", "Skills ({0})"], impTalente: ["Talentpunkte ({0} Bäume)", "Talent points ({0} trees)"],
    impSeelen: ["Seelen ({0} von {1} aktiv)", "Souls ({0} of {1} active)"], impSeelenAus: ["abgeschaltet: {0}", "switched off: {0}"],
    impEssen: ["Essen", "Food"],
    impKeinEssen: ["kein aktiver Essens-Effekt im Spielstand", "no active food effect in the save"],
    impEssenNichtGefunden: ["aktive Essens-Effekte gefunden, aber kein passendes Gericht im Inventar", "active food effects found, but no matching dish in the inventory"],
    impPet: ["Begleiter", "Pet"], impKeinPet: ["kein Begleiter angelegt", "no pet equipped"],
    impPetTalente: ["– Talente bitte unten selbst wählen", "– please pick its talents below"],
    impInventar: ["Inventar", "Inventory"],
    impInventarText: ["{0} verschiedene Waffen/Ausrüstungsteile/Begleiter des Rechners, {1} verschiedene Gerichte; {2} weitere Gegenstände (Blöcke, Material, Werkzeuge …) spielen für den Schaden keine Rolle.", "{0} different weapons/equipment/pets known to the calculator, {1} different dishes; {2} other items (blocks, materials, tools …) don't matter for damage."],
    impNichtZugeordnet: ["Nicht übernommen", "Not imported"],
    impTeilUnbek: ["angelegt, aber nicht in den Daten: {0}", "equipped but not in the data: {0}"],
    impPetUnbek: ["unbekannter Begleiter: {0}", "unknown pet: {0}"],
    impSkillUnbek: ["unbekannte Fähigkeit Nr. {0}", "unknown skill no. {0}"], impBaumUnbek: ["unbekannter Talentbaum Nr. {0}", "unknown talent tree no. {0}"],
    impSeeleUnbek: ["unbekannte Seele Nr. {0}", "unknown soul no. {0}"],
    impEssenOffen: ["aktive Essens-Effekte ohne passendes Gericht im Inventar: {0}", "active food effects without a matching dish in the inventory: {0}"],
    impPetTalenteFehlt: ["Begleiter-Talente (das Spiel speichert sie nur als interne Kennungen)", "pet talents (the game only stores them as internal IDs)"],
    impNichtGespeichert: ["Solange ein Spielstand geladen ist, speichert die Seite Ausrüstung und Charakter nicht. Nach dem Neuladen oder mit „Spielstand entfernen“ ist dein vorheriger Stand wieder da.", "While a save is loaded, the page doesn't store equipment or character. After a reload or “Remove save”, your previous setup is back."],
    imBesitz: ["im Besitz", "owned"], imBesitzTip: ["{0}× im Spielstand, höchste Stufe {1}", "{0}× in the save, highest level {1}"],
    ausSpielstand: ["Stufe aus dem Spielstand", "level from your save"], nurBesitz: ["Nur im Besitz", "Owned only"],
    z_besitz: ["Im Besitz", "Owned"], besitzZeile: ["{0} von {1} empfohlenen Teilen hast du schon", "you already own {0} of {1} recommended pieces"],
    besitzFehlt: ["fehlt noch: {0}", "still missing: {0}"],
    lblEmpfInv: ["Empfehlung nur aus meinem Inventar", "Recommend only from my inventory"],
    empfInvAn: ["Nur Waffen, Ausrüstung, Begleiter und Gerichte aus dem Spielstand – jeweils mit ihrer Stufe dort.", "Only weapons, equipment, pets and dishes from the save – each at its level there."],
    empfInvOhne: ["Wirkt erst, wenn ein Spielstand geladen ist.", "Only takes effect once a save is loaded."],
    keineWaffeInv: ["In deinem Inventar gibt es keine Waffe dieser Kategorie.", "There is no weapon of this category in your inventory."],
    // Begleiter (Anzeige)
    slot_pet: ["Begleiter", "Pet"], petFrei: ["– kein Begleiter bringt etwas –", "– no pet helps –"],
    petFuerBegleiter: ["für den Begleiter", "for the pet"], petImDps: ["im Begleiter-DPS", "in pet DPS"], imTempo: ["im Tempo", "in speed"],
    petTalGewaehlt: ["Talente ({0} / {1}):", "Talents ({0} / {1}):"], petTalMoeglich: ["Mögliche Talente:", "Possible talents:"],
    petTalWahl: ["Talente ankreuzen: {0} von {1} (1 Talent je 2 Stufen).", "Tick talents: {0} of {1} (1 talent per 2 levels)."],
    petTalImport: ["Die Talente stehen nicht lesbar im Spielstand – bitte die deines Begleiters hier ankreuzen.", "Talents aren't readable from the save – please tick your pet's talents here."],
    petTalLink: ["Talente wählen ↓", "Pick talents ↓"],
    petPickerHinweis: ["Werte gelten für die angezeigte Stufe ohne Talente; Begleiter-DPS mit der Annahme 1 Angriff alle 2 Sek. Die Talente wählst du danach unten bei „Begleiter“.", "Values are for the shown level without talents; pet DPS assumes 1 attack every 2 s. Pick the talents afterwards under “Pet” below."],
    petUnterst: ["unterstützend – kein eigener Schaden", "supporting – no own damage"],
    petListeTitel: ["Begleiter ({0})", "Pets ({0})"],
    petListeHinweis: ["Schaden und DPS bei Stufe 10 ohne Talente (Annahme: 1 Angriff alle 2 Sek.). Werte der Talente: unterstützende Begleiter geben sie dir, angreifende bekommen sie selbst.", "Damage and DPS at level 10 without talents (assumption: 1 attack every 2 s). Talent values: supporting pets give them to you, attacking pets get them themselves."],
    th_petSchaden: ["Ø Schaden/Angriff", "Avg. damage/attack"], th_petDps: ["DPS", "DPS"], grpBegleiter: ["Begleiter", "Pets"],
    // Ziel Bewegungsgeschwindigkeit
    lblZiel: ["Ziel", "Goal"], ziel_schaden: ["Schaden (Kategorie)", "Damage (category)"], ziel_tempo: ["Höchste Bewegungsgeschwindigkeit", "Highest movement speed"],
    sit_dauerlauf: ["Du läufst schon eine Weile am Stück (Talent „Bruder, muss los“)", "You have been running for a while (talent “Gotta go fast!”)"],
    sit_nachAusweichen: ["Kurz nach dem Ausweichen (Talent „Ausweichsprinter“)", "Shortly after a dodge (talent “On your toes”)"],
    sit_nachAbbau: ["Kurz nach dem Abbauen einer Wand (Talent „Nimm, was du kriegen kannst“, Bergmann-Set)", "Shortly after mining a wall (talent “Pick and run!”, Miner set)"],
    sortTempo: ["Nach Tempo-Gewinn", "By speed gain"],
    empfFuerTempo: ["für Bewegungsgeschwindigkeit, {0}", "for movement speed, {0}"],
    empfHinweisTempo: ["Alle Tempo-Boni werden addiert; bedingte zählen nur mit der angehakten Situation. Eine Obergrenze ist nicht bekannt. Keine Waffe erhöht das Tempo, deshalb bleibt der Platz frei.", "All speed bonuses are added; conditional ones only count with the ticked situation. No upper cap is known. No weapon raises speed, so the slot stays empty."],
    tempoDeine: ["Bewegungsgeschwindigkeit – deine Ausrüstung", "Movement speed – your equipment"], tempoEmpf: ["Bewegungsgeschwindigkeit – empfohlen", "Movement speed – recommended"],
    tempoMal: ["= {0} normales Tempo", "= {0} normal speed"],
    tempoMehrEmpf: ["So viel schneller bist du mit der Empfehlung.", "This much faster with the recommendation."], tempoDeineStaerker: ["Deine Ausrüstung ist (unter diesen Annahmen) schneller.", "Your equipment is faster (under these assumptions)."],
    tz_gesamt: ["Bewegungsgeschwindigkeit gesamt", "Total movement speed"], tz_mult: ["Tempo-Faktor (mind. 0,1×, Obergrenze unbekannt)", "Speed factor (min. 0.1×, cap unknown)"],
    tz_ausr: ["davon Ausrüstung", "of which equipment"], tz_sets: ["davon Set-Boni", "of which set bonuses"], tz_skill: ["davon Fähigkeit Laufen (0,1 % je Stufe)", "of which Running skill (0.1 % per level)"],
    tz_talente: ["davon Talente", "of which talents"], tz_essen: ["davon Essen", "of which food"], tz_pet: ["davon Begleiter", "of which pet"],
    tz_teile: ["Teile mit Tempo", "Pieces with speed"], tempoBedingtAus: ["zählt nur mit der passenden Situation", "only counts with the matching situation"],
    tempoSeelen: ["keine Seele verändert das Tempo", "no soul changes movement speed"],
    tz_grenze: ["Obergrenze", "Cap"], tempoGrenze: ["unbekannt – weder in den Spieldaten noch im Wiki; Untergrenze 0,1× (Wiki „Movement speed“)", "unknown – neither in the game data nor the wiki; lower limit 0.1× (wiki “Movement speed”)"],
    locInfo: ["Deutsche Namen gefunden: {0} von {1}; ohne offiziellen deutschen Namen (englisch angezeigt): {2}.", "German names found: {0} of {1}; without an official German name (shown in English): {2}."]
  };
  function t(k) {
    var e = L[k];
    var s = e ? (sprache === "en" ? e[1] : e[0]) : k;
    for (var i = 1; i < arguments.length; i++) s = s.split("{" + (i - 1) + "}").join(arguments[i]);
    return s;
  }
  function locale() { return sprache === "en" ? "en-US" : "de-DE"; }

  // =====================================================================
  // Grundlagen
  // =====================================================================
  var SLOTS = [
    { id: "weapon" }, { id: "head" }, { id: "chest" }, { id: "legs" }, { id: "necklace" },
    { id: "ring1", art: "ring" }, { id: "ring2", art: "ring" }, { id: "offhand" }, { id: "bag" }, { id: "lantern" }
  ];
  var GEAR_SLOTS = SLOTS.slice(1);
  var KATS = ["melee", "range", "magic", "summon"];
  var SELTEN_ORDER = ["Poor", "Common", "Uncommon", "Rare", "Epic", "Legendary"];
  var LATE_STUFE = 14;
  var PET_APS = 0.5; // Annahme des Besitzers: angreifende Begleiter greifen alle 2 Sekunden an

  // Deutsche Ersatz-Bezeichnungen, falls das Spiel für einen Wert keinen deutschen Text hat
  var LABEL = {
    IncreasedMaxHealth: "max. Gesundheit", ArmorIncrease: "Rüstung", CritChance: "% Krit-Chance",
    CriticalDamagePercentageIncrease: "% Krit-Schaden", AllDamageIncrease: "% Schaden",
    PhysicalMeleeDamageIncrease: "% physischer Nahkampfschaden", PhysicalRangeDamageIncrease: "% physischer Fernkampfschaden",
    IncreasedMagicDamagePercentage: "% Magieschaden", IncreasedMinionDamagePercentage: "% Dienerschaden",
    MeleeAttackSpeedIncrease: "% Nahkampf-Angriffstempo", RangeAttackSpeedIncrease: "% Fernkampf-Angriffstempo"
  };
  // Werte, die als "schadensrelevant" gelten (Hervorhebung und Vorauswahl der Empfehlung)
  var KAMPF_IDS = {};
  ["CritChance", "CriticalDamagePercentageIncrease", "CriticalDamagePercentageIncreaseFromRange", "CriticalHitChanceFromShot",
   "AllDamageIncrease", "PhysicalMeleeDamageIncrease", "MeleeDamageIncrease", "PhysicalRangeDamageIncrease", "RangeDamageIncrease",
   "IncreasedMagicDamagePercentage", "IncreasedMinionDamagePercentage", "AttackSpeed", "MeleeAttackSpeedIncrease",
   "RangeAttackSpeedIncrease", "IncreasedMinionAttackSpeed", "IncreasedMaxMinions", "IncreasedMinionCritChance",
   "IncreasedMinionCritDamagePercentage", "IncreasedMinionBossDamagePercentage",
   "IncreasedDamageAgainstBosses", "DamageIncreaseAgainstBurning", "GainDamageIncreaseAtMaxHealth",
   "GainMeleeDamageAsLongAsNotTakenDamage", "DamageIncreaseIfBurning", "AuraApplyDamageIncrease",
   "IncreasedMagicDamageToMinionDamage", "GainCriticalHitChanceFromStandingStill", "GainRangeDamageIncreaseFromStandingStill",
   "CritDamageIncreaseAgainstBurning", "ChanceToDealTripleDamage", "StrongerWellFedBuffs",
   "AdditionalChanceOnCritToSpawnThunderBeam", "AdditionalChanceOnHitToSpawnScarabBossProjectile", "AdditionalChanceOnRangeHitToSpawnOctopusBossProjectile",
   "ChanceOnHitToGainMeleeAttackSpeed", "ChanceOnShotToGainCriticalHitChance", "GainMagicDamagePercentageBoostAfterCrit",
   "ChanceToApplyPoisoned", "DamageIncreaseAgainstPoisoned", "ApplyBurning", "ApplyBurningIfBurning", "AuraApplyBurning",
   "AuraApplyRadioactiveDamageOverTime", "IncreasedBurningDamagePercentage", "PiercingProjectiles"
  ].forEach(function (k) { KAMPF_IDS[k] = true; });
  // Für Magie zählt zusätzlich alles rund um Mana (die Kampfdauer kann das Mana aufbrauchen)
  var KAMPF_MAGIE = {};
  Object.keys(KAMPF_IDS).concat(["IncreasedMaxMana", "IncreasedManaRegen", "IncreasedManaRegenPercentageWhileCasting", "GainManaCostOnCrit"]).forEach(function (k) { KAMPF_MAGIE[k] = true; });
  // Talent-Effekte, die in die Rechnung eingehen
  var RECHNET_TAL = {};
  ["MeleeAttackSpeedIncrease", "GainMeleeDamageFromHitting", "GainMeleeDamageIncreaseFromHittingSameTarget", "IncreasedDamageAgainstBosses",
   "RangeAttackSpeedIncrease", "GainRangeDamageFromShooting", "GainRangeDamageIncreaseFromStandingStill", "CriticalDamagePercentageIncreaseFromRange",
   "CritChance", "IncreasedMinionAttackSpeed", "IncreasedMinionCritChance", "IncreasedMagicDamageToMinionDamage",
   "IncreasedMinionAttackSpeedPerOwnerHealth", "GainDamageIncreaseAtMaxHealth", "GainMeleeAttackSpeedFromCookedFood",
   "AuraApplyDamageIncrease", "StrongerWellFedBuffs", "CriticalDamagePercentageIncreaseFromGardening", "GainIncreasedBossDamageFromEatingFish",
   "ChanceOnHitToGainMeleeAttackSpeed", "ChanceOnShotToGainCriticalHitChance", "GainMagicDamagePercentageBoostAfterCrit", "ChanceToApplyPoisoned",
   "DamageIncreaseAgainstPoisoned", "IncreasedBurningDamagePercentage", "GainManaCostOnCrit", "IncreasedManaRegenPercentageWhileCasting"
  ].forEach(function (k) { RECHNET_TAL[k] = true; });
  // Essens-Effekte, die schadensrelevant sind
  var ESSEN_REL = {};
  ["AllDamageIncrease", "PhysicalMeleeDamageIncrease", "PhysicalRangeDamageIncrease", "IncreasedMagicDamagePercentage", "IncreasedMinionDamagePercentage",
   "AttackSpeed", "MeleeAttackSpeedIncrease", "RangeAttackSpeedIncrease", "IncreasedMinionAttackSpeed", "CritChance", "CriticalDamagePercentageIncrease",
   "IncreasedMinionCritChance", "IncreasedDamageAgainstBosses", "AuraApplyDamageIncrease", "IncreasedMaxHealth", "ApplyPetDamageIncrease"
  ].forEach(function (k) { ESSEN_REL[k] = true; });
  var ESSEN_IGNOR = { HealOverTime: true };
  var Q_FAKTOR = { Common: 1, Rare: 1.25, Epic: 1.5 };

  var alleWaffen = D.waffen;
  var alleTeile = D.ausruestung;
  var nachKey = {};
  alleWaffen.concat(alleTeile).forEach(function (it) { nachKey[it.k] = it; });
  var zutatNachKey = {}; (D.zutaten || []).forEach(function (z) { zutatNachKey[z.k] = z; });
  var petNachKey = {}; (D.begleiter || []).forEach(function (p) { petNachKey[p.k] = p; });
  var skillNachKey = {}; (D.faehigkeiten || []).forEach(function (s) { skillNachKey[s.k] = s; });
  var SEELEN = D.seelen || [];

  // =====================================================================
  // Hilfsfunktionen
  // =====================================================================
  function fmt(n, stellen) {
    if (n === null || n === undefined || isNaN(n)) return "–";
    return n.toLocaleString(locale(), { minimumFractionDigits: stellen || 0, maximumFractionDigits: stellen || 0 });
  }
  function fmtWert(n) { return n.toLocaleString(locale(), { maximumFractionDigits: 1 }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function name(it) { if (!it) return ""; return (sprache === "de" && it.de) ? it.de : it.n; }
  function seltenName(r) { return L["r_" + r] ? t("r_" + r) : r; }
  function rundeGerade(x) { // "auf die gerade Zahl runden" wie im Spiel
    var f = Math.floor(x), d = x - f;
    if (Math.abs(d - 0.5) < 1e-7) return (f % 2 === 0) ? f : f + 1;
    return Math.round(x);
  }
  function icon(k, klasse) {
    if (k && BILDER[k]) return '<img class="icon ' + (klasse || "") + '" src="assets/icons/' + encodeURIComponent(k) + '.png" alt="" loading="lazy" width="32" height="32">';
    return '<span class="icon leer ' + (klasse || "") + '"></span>';
  }

  function stufeFuer(lv, wunsch) {
    if (!lv || typeof lv !== "object" || Array.isArray(lv)) return null;
    var max = lv.b + lv.v.length - 1;
    if (!wunsch) return lv.b;
    return Math.max(lv.b, Math.min(wunsch, max));
  }
  function wertBei(lv, wunsch) {
    if (lv === null || lv === undefined) return null;
    if (typeof lv === "number") return lv;
    if (Array.isArray(lv)) return null;
    var s = stufeFuer(lv, wunsch);
    var x = lv.v[s - lv.b];
    return typeof x === "number" ? x : null;
  }
  function itemStufe(it, wunsch) {
    var ref = it.dmg || (it.st && it.st.length && typeof it.st[0][1] === "object" ? it.st[0][1] : null);
    if (ref && !Array.isArray(ref)) return stufeFuer(ref, wunsch);
    return it.l;
  }
  function statText(id, wert) {
    var c = D.bedingungen[id] || { t: id, p: 0 };
    var vorz = wert > 0 ? "+" : "";
    var tpl = null;
    if (sprache === "de") tpl = c.td || null;
    if (!tpl && sprache === "de" && LABEL[id]) return vorz + fmtWert(wert) + " " + LABEL[id];
    if (!tpl) tpl = c.t;
    tpl = tpl.replace(/%%/g, "%").replace(/<[^>]+>/g, "");
    var pos = tpl.indexOf("%s");
    if (pos > 0) return tpl.replace("%s", fmtWert(Math.abs(wert)));
    if (pos === 0) return tpl.replace("%s", vorz + fmtWert(wert));
    return tpl;
  }
  function itemWerteListe(it, wunsch) {
    var out = [];
    (it.st || []).forEach(function (s) {
      var w = wertBei(s[1], wunsch);
      if (w === null) { out.push({ id: s[0], text: statText(s[0], 0).replace(/^\+?0 ?/, "? ") + " (" + t("unbekannt") + ")", kampf: !!KAMPF_IDS[s[0]] }); return; }
      out.push({ id: s[0], text: statText(s[0], w), kampf: !!KAMPF_IDS[s[0]] });
    });
    return out;
  }
  function seltenHtml(r) { return '<span class="selten-' + esc(r) + '">' + esc(seltenName(r)) + "</span>"; }
  function istLate(it) { return (it.l || 0) >= LATE_STUFE; }

  // =====================================================================
  // Talente: Freischalt-Regel - ein Talent ist frei, sobald IRGENDEIN verbundenes Talent darueber 5 Punkte hat
  // (Verbindungen und "irgendein" per Spiel-Screenshot bestaetigt: werkzeuge/talentbaum-nahkampf.png; die Schwelle 5 bleibt Annahme)
  // Index 0 = Ebene 1; 1,2 = Ebene 2 (links, rechts); 3,4,5 = Ebene 3 (links, Mitte, rechts); 6,7 = Ebene 4 (links, rechts)
  // =====================================================================
  var REQ = [[], [0], [0], [1], [1, 2], [2], [3, 4], [4, 5]];
  var EBENEN = [[0], [1, 2], [3, 4, 5], [6, 7]];
  function talentPunkteVerfuegbar(lv) { lv = lv || 0; return Math.floor(lv / 5) + (lv >= 100 ? 5 : 0); }
  function frei(i, pts) { return REQ[i].length === 0 || REQ[i].some(function (j) { return (pts[j] || 0) >= 5; }); }
  // Punkte, die tatsächlich zählen: gesperrte Talente zählen nicht (wiederholt, bis stabil)
  function gueltigePunkte(arr) {
    var p = []; for (var i = 0; i < 8; i++) p[i] = Math.max(0, Math.min(5, (arr && arr[i]) || 0));
    for (var runde = 0; runde < 4; runde++) {
      var geaendert = false;
      for (var j = 0; j < 8; j++) if (p[j] > 0 && !frei(j, p)) { p[j] = 0; geaendert = true; }
      if (!geaendert) break;
    }
    return p;
  }
  var GESCHLOSSEN = []; // alle gültigen Mengen "voller" Talente (je 5 Punkte)
  (function () {
    for (var m = 0; m < 256; m++) {
      var ok = true, n = 0;
      for (var i = 0; i < 8; i++) {
        if (!(m & (1 << i))) continue;
        n++;
        if (REQ[i].length && !REQ[i].some(function (j) { return m & (1 << j); })) { ok = false; break; }
      }
      if (ok) GESCHLOSSEN.push({ m: m, n: n });
    }
  })();

  // =====================================================================
  // Essen
  // =====================================================================
  function gerichtWirkung(g) {
    if (!g) return null;
    var za = zutatNachKey[g.a], zb = zutatNachKey[g.b];
    var z = [za, zb].filter(Boolean);
    if (!z.length) return null;
    var q = g.q || "Common";
    var gold = z.filter(function (x) { return x.gold; }).length;
    if (gold && q === "Common") q = "Rare";
    var f = Q_FAKTOR[q] * ((za && zb && za.gold && zb.gold) ? 1.15 : 1);
    var eff = {};
    z.forEach(function (x) {
      x.cc.forEach(function (c) {
        if (c[1] === null || c[1] === undefined || !c[2] || ESSEN_IGNOR[c[0]]) return; // nur zeitlich begrenzte Effekte
        var d = (D.bedingungen[c[0]] && D.bedingungen[c[0]].d) ? 10 : 1;
        var v = rundeGerade(Math.round(c[1] * d) * f) / d;
        if (eff[c[0]] === undefined || v > eff[c[0]]) eff[c[0]] = v;
      });
    });
    return { q: q, eff: eff, fisch: z.some(function (x) { return x.fisch; }) };
  }
  function essenWirkung(gerichte) {
    var sum = {}, fisch = false, aktiv = false, liste = [];
    (gerichte || []).forEach(function (g) {
      var w = gerichtWirkung(g); if (!w) return;
      aktiv = true; if (w.fisch) fisch = true;
      liste.push({ g: g, w: w });
      Object.keys(w.eff).forEach(function (id) { if (sum[id] === undefined || w.eff[id] > sum[id]) sum[id] = w.eff[id]; });
    });
    return { sum: sum, fisch: fisch, aktiv: aktiv, liste: liste };
  }

  // =====================================================================
  // Begleiter
  // =====================================================================
  function petTalente(pe) {
    var pet = pe && petNachKey[pe.k]; if (!pet) return [];
    var n = Math.floor((pe.lv || 1) / 2);
    return (pe.tal || []).slice(0, n).filter(function (k) { return k && pet.tal.indexOf(k) >= 0 && D.begleiterTalente[k]; });
  }
  function petTalentName(k, typ) {
    var pt = D.begleiterTalente[k]; if (!pt) return k;
    var ty = (typ || "buff").toLowerCase();
    var de = pt.de && (pt.de[ty] || pt.de.buff || pt.de.melee || pt.de.range);
    var en = pt.n && (pt.n[ty] || pt.n.buff || pt.n.melee || pt.n.range);
    return (sprache === "de" && de) ? de : (en || k);
  }
  function petTalentWert(k, typ) {
    var pt = D.begleiterTalente[k]; if (!pt) return null;
    return typ === "Buff" ? pt.bv : pt.v;
  }
  function begleiterSchaden(pe, P, sit) {
    var pet = pe && petNachKey[pe.k];
    if (!pet || pet.typ === "Buff" || !pet.mult) return null;
    var lv = pe.lv || 10;
    var grund = Math.floor(rundeGerade(Math.pow(lv, 1.7) * pet.mult));
    var s = {};
    function add(id, v) { if (v === null || v === undefined) return; s[id] = (s[id] || 0) + v; }
    pet.st.forEach(function (x) { add(x[0], x[1]); });
    petTalente(pe).forEach(function (k) { var pt = D.begleiterTalente[k]; if (pt) add(pt.c, pt.v); });
    var dmgPct = (pet.typ === "Melee" ? s.PhysicalMeleeDamageIncrease : s.PhysicalRangeDamageIncrease) || 0;
    var boss = sit.boss ? (s.IncreasedDamageAgainstBosses || 0) : 0;
    var critC = Math.min(100, s.CritChance || 0);
    var critM = 1.5 + (s.CriticalDamagePercentageIncrease || 0) / 100;
    var tri = Math.min(100, s.ChanceToDealTripleDamage || 0);
    var petEssen = P ? P.petEssen : 0;
    var treffer = grund * (1 + dmgPct / 100) * (1 + petEssen / 100) * (1 + boss / 100);
    var schnitt = treffer * (1 + critC / 100 * (critM - 1)) * (1 + 2 * tri / 100);
    // Angriffstempo: Annahme des Besitzers 1 Angriff alle 2 Sek.; Begleiter-Talente "Angriffstempo" erhöhen es
    var tempo = (pet.typ === "Melee" ? s.MeleeAttackSpeedIncrease : s.RangeAttackSpeedIncrease) || 0;
    var aps = PET_APS * (1 + tempo / 100);
    return { grund: grund, treffer: treffer, schnitt: schnitt, critC: critC, critM: critM, tri: tri, cattiva: !!pet.cattiva, lv: lv, tempo: tempo, aps: aps, dps: schnitt * aps };
  }

  // =====================================================================
  // Berechnung
  // =====================================================================
  // Summe aller Werte der Ausrüstung inkl. Set-Boni
  // Stufe eines Teils: aus dem Spielstand (lo._lv je Platz), bei „nur aus meinem Inventar“ die Stufe im Besitz, sonst die gewählte Ausrüstungsstufe
  function slotStufe(lo, sid, k, wunsch) {
    if (lo && lo._lv && lo._lv[sid]) return lo._lv[sid];
    if (lo && lo._inv && importiert && importiert.besitz[k]) return importiert.besitz[k].lv;
    return wunsch;
  }
  function gearSumme(lo, wunsch) {
    var sum = {}, teile = [];
    SLOTS.forEach(function (s) { var k = lo[s.id]; if (k && nachKey[k]) teile.push({ it: nachKey[k], lv: slotStufe(lo, s.id, k, wunsch) }); });
    teile.forEach(function (x) {
      (x.it.st || []).forEach(function (s) { var v = wertBei(s[1], x.lv); if (v !== null) sum[s[0]] = (sum[s[0]] || 0) + v; });
    });
    var setZaehler = {}, setStufe = {}, gesehen = {};
    teile.forEach(function (x) {
      var it = x.it;
      if (gesehen[it.k]) return; gesehen[it.k] = true;
      (it.set || []).forEach(function (sk) {
        setZaehler[sk] = (setZaehler[sk] || 0) + 1;
        setStufe[sk] = setStufe[sk] === undefined ? x.lv : Math.min(setStufe[sk], x.lv); // Set-Bonus nach dem niedrigsten Teil
      });
    });
    var sets = [], aura = 0;
    Object.keys(setZaehler).forEach(function (sk) {
      var set = D.sets[sk]; if (!set) return;
      set.bonuses.forEach(function (b) {
        if (setZaehler[sk] < b.n) return;
        var v = typeof b.v === "number" ? b.v : wertBei(b.v, setStufe[sk]);
        sets.push({ sk: sk, n: b.n, id: b.id, v: v });
        if (v === null) return;
        if (b.id === "AuraApplyDamageIncrease") aura = Math.max(aura, v);
        else sum[b.id] = (sum[b.id] || 0) + v;
      });
    });
    return { waffe: lo.weapon ? nachKey[lo.weapon] : null, wStufe: lo.weapon ? slotStufe(lo, "weapon", lo.weapon, wunsch) : wunsch, sum: sum, sets: sets, aura: aura };
  }

  // Extras (Seelen, Fähigkeiten, Talente, Essen, Begleiter) zu Boni zusammenfassen
  function vorbereiten(ex) {
    ex = ex || {};
    var P = { sum: {}, auraTal: 0, auraEssen: 0, stapelNah: 0, stapelFern: 0, stur: 0, fastFood: 0, omega: 0, herz: 0,
      lebenPct: 0, dreifach: 0, petEssen: 0, essenAktiv: false, fisch: false, seelen: ex.seelen || {}, talPunkte: 0 };
    function add(id, v) { if (v === null || v === undefined) return; P.sum[id] = (P.sum[id] || 0) + v; }
    (D.faehigkeiten || []).forEach(function (s) {
      var lv = (ex.skills && ex.skills[s.k]) || 0;
      if (lv && s.pl) add(s.c, lv * s.pl);
      var pts = gueltigePunkte(ex.talente && ex.talente[s.k]);
      s.t.forEach(function (tl) {
        var p = pts[tl.i];
        if (!p || tl.pp === null || tl.pp === undefined) return;
        if (RECHNET_TAL[tl.c]) P.talPunkte += p;
        var v = tl.pp * p;
        switch (tl.c) {
          case "GainMeleeDamageFromHitting": P.stapelNah += v * 2; break; // 2 Stapel je Punkt
          case "GainRangeDamageFromShooting": P.stapelFern += v * 2; break;
          case "GainMeleeDamageIncreaseFromHittingSameTarget": P.stur += v; break;
          case "GainMeleeAttackSpeedFromCookedFood": P.fastFood += v; break;
          case "GainIncreasedBossDamageFromEatingFish": P.omega += v; break;
          case "AuraApplyDamageIncrease": P.auraTal = Math.max(P.auraTal, v); break;
          case "IncreasedMinionAttackSpeedPerOwnerHealth": P.herz += v; break;
          case "CriticalDamagePercentageIncreaseFromGardening": add("CriticalDamagePercentageIncrease", v); break;
          default: add(tl.c, v);
        }
      });
    });
    var es = essenWirkung(ex.essen);
    P.essenAktiv = es.aktiv; P.fisch = es.fisch;
    Object.keys(es.sum).forEach(function (id) {
      var v = es.sum[id];
      if (id === "AuraApplyDamageIncrease") P.auraEssen = Math.max(P.auraEssen, v);
      else if (id === "ApplyPetDamageIncrease") P.petEssen = v;
      else add(id, v);
    });
    var pet = ex.pet && petNachKey[ex.pet.k];
    if (pet && pet.typ === "Buff") {
      pet.st.forEach(function (x) { if (x[0] === "ChanceToDealTripleDamage") P.dreifach += x[1] || 0; else add(x[0], x[1]); });
      petTalente(ex.pet).forEach(function (k) {
        var pt = D.begleiterTalente[k]; if (!pt || !pt.bv) return;
        if (pt.c === "ChanceToDealTripleDamage") P.dreifach += pt.bv; else add(pt.c, pt.bv);
      });
    }
    if (P.seelen.pyrdra) add("AllDamageIncrease", 10);
    if (P.seelen.druidra) P.lebenPct += 10;
    return P;
  }

  function kern(G, P, kat, wunsch, sit) {
    function g(id) { return (G.sum[id] || 0) + (P.sum[id] || 0); }
    var w = G.waffe;
    var r = { waffe: w, sets: G.sets, kat: kat, unbekannt: [], P: P };
    var aura = Math.max(G.aura, P.auraTal, P.auraEssen);
    var staerker = g("StrongerWellFedBuffs");
    var satt = sit.satt ? rundeGerade(5 * (1 + staerker / 100) * 10) / 10 : 0;
    var sattLeben = sit.satt ? rundeGerade(5 * (1 + staerker / 100)) : 0;
    r.aura = aura; r.satt = satt;
    r.dreifach = Math.min(100, g("ChanceToDealTripleDamage") + P.dreifach);
    r.seelenDps = 0; r.procs = {};
    if (!w) { r.dps = 0; r.leer = true; return r; }
    var wl = G.wStufe !== undefined ? G.wStufe : wunsch;
    var base = wertBei(w.dmg, wl);
    r.stufe = itemStufe(w, wl);
    r.grund = base;
    if (base !== null) { var dev = Math.max(1, Math.floor(Math.abs(base) * 0.1)); r.grundMin = Math.max(1, base - dev); r.grundMax = base + dev; }
    r.falscheKat = w.c !== kat;
    kat = w.c; // gerechnet wird immer mit der Kategorie der gewählten Waffe

    var katPct = 0, allPct, tempoPct = 0, critC, critD, anzahl = 1;
    var brandX = g("ApplyBurning") + (sit.selbstBrennt ? g("ApplyBurningIfBurning") : 0), brandAura = g("AuraApplyBurning");
    var zielBrennt = !!sit.zielBrennt || brandX > 0 || brandAura > 0;   // eigener Brand: Gegner brennt ab dem ersten Treffer
    r.eigenBrand = !sit.zielBrennt && zielBrennt;
    allPct = g("AllDamageIncrease") + aura + satt;
    if (sit.vollesLeben) allPct += g("GainDamageIncreaseAtMaxHealth");
    if (sit.selbstBrennt) allPct += g("DamageIncreaseIfBurning");
    var bossPct = sit.boss ? g("IncreasedDamageAgainstBosses") + (P.fisch ? P.omega : 0) : 0;
    var brennPct = zielBrennt ? g("DamageIncreaseAgainstBurning") : 0;
    critC = g("CritChance") + (sit.stillstehen ? g("GainCriticalHitChanceFromStandingStill") : 0);
    critD = g("CriticalDamagePercentageIncrease") + (zielBrennt ? g("CritDamageIncreaseAgainstBurning") : 0);
    var meleeTempo = g("MeleeAttackSpeedIncrease") + g("AttackSpeed") + (P.essenAktiv ? P.fastFood : 0);
    var rangeTempo = g("RangeAttackSpeedIncrease") + g("AttackSpeed");
    if (kat === "melee") {
      katPct = g("PhysicalMeleeDamageIncrease") + g("MeleeDamageIncrease") + (sit.nichtGetroffen ? g("GainMeleeDamageAsLongAsNotTakenDamage") : 0);
      tempoPct = meleeTempo;
    } else if (kat === "range") {
      katPct = g("PhysicalRangeDamageIncrease") + g("RangeDamageIncrease") + (sit.stillstehen ? g("GainRangeDamageIncreaseFromStandingStill") : 0);
      tempoPct = rangeTempo;
      critC += g("CriticalHitChanceFromShot");
      critD += g("CriticalDamagePercentageIncreaseFromRange");
    } else if (kat === "magic") {
      katPct = g("IncreasedMagicDamagePercentage");
      tempoPct = (w.wt === "RangeWeapon") ? rangeTempo : meleeTempo;
    } else if (kat === "summon") {
      katPct = g("IncreasedMinionDamagePercentage") + g("IncreasedMagicDamageToMinionDamage") / 100 * g("IncreasedMagicDamagePercentage");
      allPct = 0; aura = 0; // allgemeiner Schadensbonus zählt für Diener hier nicht (unbestätigt)
      var maxLeben = (100 + g("IncreasedMaxHealth")) * (1 + P.lebenPct / 100) * (1 + sattLeben / 100);
      r.maxLeben = maxLeben;
      tempoPct = g("IncreasedMinionAttackSpeed") + P.herz * Math.floor(maxLeben / 10);
      critC = g("IncreasedMinionCritChance");
      critD = g("IncreasedMinionCritDamagePercentage");
      anzahl = 1 + g("IncreasedMaxMinions");
      bossPct = sit.boss ? g("IncreasedMinionBossDamagePercentage") : 0;
      brennPct = 0;
      r.dreifach = 0;
    }
    critC = Math.min(100, Math.max(0, critC));
    var critMult = 1.5 + critD / 100;
    var critFaktor = 1 + critC / 100 * (critMult - 1);
    var triFaktor = 1 + 2 * r.dreifach / 100;
    r.katPct = katPct; r.allPct = allPct; r.bossPct = bossPct; r.brennPct = brennPct;
    r.tempoPct = tempoPct; r.critC = critC; r.critMult = critMult; r.critFaktor = critFaktor; r.anzahl = anzahl;
    if (base === null) { r.unbekannt.push("Schaden"); r.dps = null; return r; }
    var treffer = base * (1 + katPct / 100) * (1 + allPct / 100) * (1 + bossPct / 100) * (1 + brennPct / 100);
    r.treffer = treffer;
    if (kat === "summon") {
      r.aps = null;
      r.dps = treffer * critFaktor * (1 + tempoPct / 100) * anzahl;
      r.istIndex = true;
      return r;
    }
    if (!w.cd) { r.unbekannt.push("Angriffstempo"); r.dps = null; return r; }
    var T = kampfSek(sit), N = gegnerZahl(sit);
    r.T = T; r.N = N;
    var istStrahl = w.wt === "BeamWeapon", istGeschoss = w.wt === "RangeWeapon";
    var nahAngriff = kat === "melee" || w.wt === "MeleeWeapon";        // Nahkampf-Talente (auch Szimitar, Nahkampf-Strahlen)
    var fernTreffer = kat === "range" || (kat === "magic" && w.wt !== "MeleeWeapon"); // Fernkampf-/Magie-Treffer
    var ziel = zieleProAngriff(w, N, istGeschoss ? g("PiercingProjectiles") : 0);
    var k = ziel.k;
    r.ziele = ziel;
    r.apsGrund = 1 / w.cd;
    var aps0 = r.apsGrund * (1 + tempoPct / 100);
    var zeit = r.zeit = [];
    // „Fuchtelschwung“ / Runenlied: Chance je Nahkampf-Angriff auf +50 % Nahkampf-Angriffstempo für 2 Sek., erst nach Ablauf erneut.
    var pFF = nahAngriff ? Math.min(100, g("ChanceOnHitToGainMeleeAttackSpeed")) / 100 : 0;
    if (pFF > 0) {
      var lFF = aps0 * pFF, uFF = lFF * 2 / (1 + lFF * 2) * Math.max(0, 1 - 1 / (lFF * T));
      tempoPct += 50 * uFF; r.tempoPct = tempoPct;
      zeit.push(["ff", uFF]);
    }
    var aps = r.apsGrund * (1 + tempoPct / 100);
    r.aps = aps;
    // „Schwachpunkt-Erkennung“: Chance je Fernkampf-/Magie-Treffer auf +50 % Krit-Chance für 3 Sek. (Strahlen: 2 Würfe je Treffer)
    var pWD = fernTreffer ? g("ChanceOnShotToGainCriticalHitChance") / 100 : 0;
    if (pWD > 0) {
      var uWD = laufzeitAnteil(aps * k * pWD * (istStrahl ? 2 : 1), 3, T);
      critC = (1 - uWD) * critC + uWD * Math.min(100, critC + 50);
      critFaktor = 1 + critC / 100 * (critMult - 1);
      r.critC = critC; r.critFaktor = critFaktor;
      zeit.push(["wd", uWD]);
    }
    // „Arkaner Rausch“ (+ Schwebe-Set): kritischer Treffer gibt +x % Magieschaden für 6 Sek. (nur für Magiewaffen wirksam)
    var vAR = kat === "magic" ? g("GainMagicDamagePercentageBoostAfterCrit") : 0;
    var extraKat = 0;
    if (vAR > 0) {
      var uAR = laufzeitAnteil(aps * k * critC / 100, 6, T);
      extraKat += vAR * uAR;
      zeit.push(["ar", uAR, vAR * uAR]);
    }
    // Gift: Ziel bleibt 15 Sek. vergiftet; „Potentes Gift“ / Hydra-Ring geben dann mehr Schaden
    var pGift = Math.min(100, g("ChanceToApplyPoisoned")) / 100, vGift = g("DamageIncreaseAgainstPoisoned"), giftFaktor = 1;
    if (pGift > 0 && vGift > 0) {
      var uGift = laufzeitAnteil(aps * pGift, 15, T);
      giftFaktor = 1 + vGift * uGift / 100;
      zeit.push(["gift", uGift, vGift * uGift]);
    }
    // Zeitlicher Ablauf: Mana, Titanen-Atem-Aufbau, Stapel-Talente (Durchschnitt über die Kampfdauer)
    var rampV = kat === "magic" ? g("IncreaseManaCostAndMagicDamagePercentagePerSecond") : 0;
    var kosten = kat === "magic" ? wertBei(w.mana, wl) : 0;
    var maxM = 100 + g("IncreasedMaxMana");
    var regen = (10 + g("IncreasedManaRegen")) * 0.5 * (1 + g("IncreasedManaRegenPercentageWhileCasting") / 100);
    var rueck = Math.min(1, critC / 100 * g("GainManaCostOnCrit") / 100);
    var nahMax = kat === "melee" ? Math.round(P.stapelNah / 2) : 0;          // „Steigende Wut“: 1 Stapel je Angriff, je Stapel +2 %
    var fernMax = kat === "range" ? Math.round(P.stapelFern / 2) : 0;        // „Artillerist“: 1 Stapel je Treffer (Strahl: 2), je Stapel +2 %
    var sturV = kat === "melee" ? P.stur : 0;                                 // „Hartnäckig“: ab dem 4. Angriff in Folge
    var sim = zeitSim({ aps: aps, T: T, kosten: sit.manaFrei ? 0 : (kosten || 0), rampV: rampV, maxM: maxM, regen: regen, rueck: rueck,
      nahMax: nahMax, fernMax: fernMax, fernJe: istStrahl ? 2 : 1, sturV: sturV });
    r.sim = sim;
    if (kat === "magic") { r.mana = manaDauer(w, wl, aps, rampV, g, critC); if (r.mana) r.mana.frei = !!sit.manaFrei; }
    if (rampV > 0) r.rampe = { v: rampV, avg: sim.rampe, sek: T, vollNach: Math.ceil(400 / rampV) / aps };
    if (nahMax) zeit.push(["wut", sim.nah / (2 * nahMax), sim.nah]);
    if (fernMax) zeit.push(["art", sim.fern / (2 * fernMax), sim.fern]);
    if (sturV) zeit.push(["stur", sim.stur / sturV, sim.stur]);
    extraKat += sim.rampe + sim.nah + sim.fern + sim.stur;
    treffer = treffer * (1 + (katPct + extraKat) / 100) / (1 + katPct / 100);
    var trefferGrund = treffer;          // Schadenswert des Angriffs für Seelen-Effekte (ohne Gift-Bonus)
    treffer = treffer * giftFaktor;
    r.treffer = treffer; r.katPct = katPct + extraKat;
    var apsEff = sim.angriffe / T;     // tatsächliche Angriffe pro Sekunde (weniger, wenn das Mana ausgeht)
    r.apsEff = apsEff;
    var basis = treffer * critFaktor * triFaktor * apsEff * k;
    r.direktDps = basis;
    // Seelen: Ra-Akar (Urzeit-Geschoss, 2× Schaden, kann sich selbst und Omoroth auslösen), Azeos (Donnerstrahl), Omoroth (Tornado)
    var S = P.seelen, pr = r.procs;
    var trefferRate = apsEff * k;                                   // Treffer pro Sekunde (jeder Strahl-Tick zählt)
    var cRA = S.raakar ? Math.min(100, 5 + g("AdditionalChanceOnHitToSpawnScarabBossProjectile")) / 100 : 0;
    var cOM = S.omoroth ? Math.min(100, 3 + g("AdditionalChanceOnRangeHitToSpawnOctopusBossProjectile")) / 100 : 0;
    var omHits = sit.tornado ? tornadoTreffer(T) * N : 0;           // Treffer je Tornado in der Kampfdauer (zieht Gegner in 3 Feldern an)
    var omDirekt = cOM && (kat === "range" || (kat === "magic" && istGeschoss)) ? trefferRate * cOM : 0;
    var raRate = 0, omRate = omDirekt, raDmg = 0, omDmg = 0;
    for (var it = 0; it < 12 && (cRA || cOM); it++) {               // gegenseitiges Auslösen bis zur Ruhe rechnen
      var tornadoHitRate = omRate * omHits;
      raRate = (trefferRate + tornadoHitRate) * cRA / Math.max(0.05, 1 - cRA);
      omRate = omDirekt + raRate * cOM;
    }
    if (cRA) { pr.raakar = (trefferRate * cRA * 2 * trefferGrund + omRate * omHits * cRA * 2 * trefferGrund) / Math.max(0.05, 1 - 2 * cRA); pr.raakarRate = raRate; }
    if (cOM) {
      if (sit.tornado) { pr.omoroth = (omDirekt * omHits * trefferGrund) + (raRate * cOM * omHits * 2 * trefferGrund); pr.omorothTreffer = omHits; }
      else if (omDirekt || cRA) pr.omorothOffen = true;
    }
    if (S.azeos && kat === "melee") {
      var cAZ = Math.min(100, 10 + g("AdditionalChanceOnCritToSpawnThunderBeam")) / 100;
      var azRate = Math.min(10, trefferRate * critC / 100 * cAZ);   // 0,1 Sek. Abklingzeit
      pr.azeos = azRate * 0.5 * trefferGrund * Math.min(N, 2);
    }
    r.seelenDps = (pr.raakar || 0) + (pr.azeos || 0) + (pr.omoroth || 0);
    // Schaden über Zeit: Brennen (ein Brand je Ziel, erster Tick nach 1 Sek., dann alle 2 Sek.), Brand-Aura, Strahlungs-Aura
    var dot = r.dot = {};
    var brandPct = 1 + g("IncreasedBurningDamagePercentage") / 100;
    var bTicks = T >= 1 ? Math.floor((T - 1) / 2) + 1 : 0;
    if (brandX > 0 || brandAura > 0) {
      var zBrand = brandAura > 0 ? N : k;
      dot.brand = (Math.max(brandX, brandAura) * Math.min(k, zBrand) + brandAura * Math.max(0, zBrand - k)) * brandPct * bTicks / T;
    }
    var strahl = g("AuraApplyRadioactiveDamageOverTime");
    if (strahl > 0) dot.strahlung = strahl * N * Math.floor(T / 2) / T;
    r.dotDps = (dot.brand || 0) + (dot.strahlung || 0);
    r.dps = basis + r.seelenDps + r.dotDps;
    r.proZiel = N > 1 ? r.dps / N : null;
    return r;
  }

  // Kampfdauer (Einstellung: 1, 5, 10 oder 30 Sek.; Standard 10)
  function kampfSek(sit) { var k = +(sit && sit.dauer); return k > 0 ? Math.min(60, k) : 10; }
  // Gegnergruppe: Anzahl Gegner (sonst 1)
  function gegnerZahl(sit) { if (!sit || !sit.gruppe) return 1; var n = Math.round(+sit.gegner); return n >= 2 ? Math.min(20, n) : 3; }
  // Wie viele Gegner ein Angriff trifft, wenn N Gegner nah beieinander stehen. q: "wiki" = Spieldaten/Wiki, "annahme" = geschätzt.
  // Wurfdolche: normaler Wurf bleibt am ersten Gegner hängen; nur der 1 Sek. aufgeladene Zweitangriff „Abprallschuss“ prallt bis zu 10-mal ab (Wiki).
  var ZIELE_FEST = { GalaxiteChakram: [5, "wiki"], Burnzooka: [99, "wiki"], LightningGun: [4, "wiki"] };
  function zieleProAngriff(w, N, pierce) {
    if (N <= 1) return { k: 1, q: "", z: 1 };
    var f = ZIELE_FEST[w.k], z, q, flaeche = false;
    if (f) { z = f[0]; q = f[1]; }
    else if (/Mortar|zooka|MeteorStaff|SunStaff|VoidOrbGun/.test(w.k)) { z = 3; q = "annahme"; flaeche = true; }
    else if (w.wt === "MeleeWeapon") { z = /Spear|Dagger|Whip/.test(w.k) ? 2 : 3; q = "annahme"; }
    else if (w.wt === "BeamWeapon") { z = 3; q = "annahme"; }
    else { z = 1; q = "wiki"; }
    if (w.wt === "RangeWeapon" && pierce > 0 && !flaeche && !f) { z += pierce; q = q === "wiki" ? "wiki" : q; }
    return { k: Math.min(N, z), q: q, z: z };
  }
  // Anteil der Kampfdauer, in dem ein auffrischbarer Effekt (Dauer d) aktiv ist, bei Auslöse-Rate lam pro Sek. (Start ohne Effekt)
  function laufzeitAnteil(lam, d, T) {
    if (!(lam > 0) || !(T > 0)) return 0;
    var e = function (x) { return (1 - Math.exp(-lam * x)) / lam; };
    if (T <= d) return 1 - e(T) / T;
    return (d - e(d) + (T - d) * (1 - Math.exp(-lam * d))) / T;
  }
  // Treffer eines Omoroth-Tornados, die noch in die Kampfdauer fallen (10 Sek., alle 0,5 Sek.; Entstehung gleichmäßig verteilt)
  function tornadoTreffer(T) { return T <= 10 ? T : (100 + 20 * (T - 10)) / T; }
  // Angriff für Angriff über die Kampfdauer: Mana (beim Zaubern halbe Erholung, nach 1 Sek. Pause volle), Titanen-Atem-Aufbau
  // (+v % je Angriff bis 400 %, nach 2,5 Sek. Pause weg), Stapel-Talente (8 Sek.). Jeder Angriff zählt anteilig, bis die Zeit um ist.
  function zeitSim(o) {
    var t = 0, m = o.maxM, letzte = -99, serie = 0, stapel = 0, folge = 0, dt = 1 / o.aps;
    var w = 0, sR = 0, sN = 0, sF = 0, sS = 0, leer = null, schritte = 0;
    var einfach = !o.kosten && !o.rampV && !o.nahMax && !o.fernMax && !o.sturV;
    if (einfach) return { angriffe: o.T * o.aps, rampe: 0, nah: 0, fern: 0, stur: 0, leer: null };
    while (t < o.T && schritte++ < 5000) {
      var ramp = Math.min(400, o.rampV * serie);
      var c = o.kosten ? Math.round(o.kosten * (1 + ramp / 100)) * (1 - o.rueck) : 0;
      if (c > m + 1e-9) {
        if (leer === null) leer = t;
        var halb = o.regen, voll = o.regen * 2, rest1 = Math.max(0, 1 - (t - letzte)), need = c - m, wz;
        if (!(halb > 0)) break;
        wz = need <= rest1 * halb ? need / halb : rest1 + (need - rest1 * halb) / voll;
        t += wz; m = c;
        if (t - letzte > 2.5) serie = 0;
        if (t - letzte > 8) stapel = 0;
        continue;
      }
      var gew = Math.min(1, (o.T - t) / dt);
      w += gew;
      sR += gew * ramp;
      sN += gew * Math.min(o.nahMax, stapel) * 2;
      sF += gew * Math.min(o.fernMax, stapel * o.fernJe) * 2;
      sS += gew * (folge >= 3 ? o.sturV : 0);
      serie++; stapel++; folge++;
      m -= c; letzte = t; t += dt; m = Math.min(o.maxM, m + o.regen * dt);
    }
    var d = w || 1;
    return { angriffe: w, rampe: sR / d, nah: sN / d, fern: sF / d, stur: sS / d, leer: leer };
  }
  // Wie lange reicht das Mana bei Dauerangriff? Grundwerte laut Wiki „Mana“: 100 Mana, 10 Mana/Sek., beim Zaubern halbe Erholung.
  // Ohne Tränke, ohne Mana-Orb des Titanen-Atems, ohne Mana-Barriere. Ergebnis in Sek. (Infinity = reicht dauerhaft, ab 60 Sek.).
  function manaDauer(w, wl, aps, rampV, g, critC) {
    var kosten = wertBei(w.mana, wl);
    if (!kosten || !aps) return null;
    var maxM = 100 + g("IncreasedMaxMana");
    var regen = (10 + g("IncreasedManaRegen")) * 0.5 * (1 + g("IncreasedManaRegenPercentageWhileCasting") / 100);
    var rueck = Math.min(1, critC / 100 * g("GainManaCostOnCrit") / 100);
    var m = maxM, tt = 0, n = 0, dt = 1 / aps;
    while (tt < 60) {
      var c = Math.round(kosten * (1 + Math.min(400, rampV * n) / 100)) * (1 - rueck);
      if (m < c) return { sek: tt, max: maxM, regen: regen, kosten: kosten };
      m -= c; n++; m = Math.min(maxM, m + regen * dt); tt += dt;
    }
    return { sek: Infinity, max: maxM, regen: regen, kosten: kosten };
  }

  function berechne(lo, kat, wunsch, sit, ex) {
    var P = vorbereiten(ex);
    var r = kern(gearSumme(lo, wunsch), P, kat, wunsch, sit);
    r.pet = begleiterSchaden(ex && ex.pet, P, sit);
    r.petDps = r.pet ? r.pet.dps : 0;
    r.gesamt = kat === "summon" ? null : (r.dps === null ? null : (r.dps || 0) + r.petDps);
    return r;
  }

  function hatNachteil(it, wunsch) {
    return (it.st || []).some(function (s) {
      var v = wertBei(s[1], wunsch);
      if (v === null) return false;
      if (s[0] === "IncreasedDamageTakenPercentage" && v > 0) return true;
      if (/Decrease/.test(s[0]) && !/Reduc/.test(s[0])) return false;
      return v < 0 && /^(IncreasedMaxHealth|ArmorIncrease|MovementSpeedIncrease|IncreasedMaxMana|MagicBarrier|DodgeChance)$/.test(s[0]);
    });
  }

  // =====================================================================
  // Empfehlung
  // =====================================================================
  // =====================================================================
  // Bewegungsgeschwindigkeit: alle Boni addieren, Abzüge abziehen; Tempo = max(0,1; 1 + Summe/100) × normal (Wiki „Movement speed“).
  // Eine Obergrenze ist nicht bekannt. Bedingte Boni zählen nur mit der passenden Situation.
  // =====================================================================
  var TEMPO_IDS = { MovementSpeedIncrease: 1, MovementSpeedDecrease: 1, GainMovementSpeedFromRunningConsistently: 1, MovementSpeedBoostAfterDodge: 1, MovementSpeedBoostAfterMining: 1 };
  function tempoBedingt(id, sit) {
    if (id === "GainMovementSpeedFromRunningConsistently") return !!sit.dauerlauf;
    if (id === "MovementSpeedBoostAfterDodge") return !!sit.nachAusweichen;
    if (id === "MovementSpeedBoostAfterMining") return !!sit.nachAbbau;
    return id === "MovementSpeedIncrease" || id === "MovementSpeedDecrease";
  }
  function tempoAus(sum, sit) { var x = 0; Object.keys(TEMPO_IDS).forEach(function (id) { if (sum[id] && tempoBedingt(id, sit)) x += sum[id]; }); return x; }
  function tempoSumme(G, P, sit) { return tempoAus(G.sum, sit) + tempoAus(P.sum, sit); }
  function tempoTeile(G, ex, sit) {
    var P = vorbereiten(ex);
    var r = { gesamt: tempoSumme(G, P, sit) };
    r.mult = Math.max(0.1, 1 + r.gesamt / 100);
    r.sets = 0;
    (G.sets || []).forEach(function (s) { if (s.v !== null && TEMPO_IDS[s.id] && tempoBedingt(s.id, sit)) r.sets += s.v; });
    r.ausr = tempoAus(G.sum, sit) - r.sets;
    var lauf = skillNachKey.Running;
    r.skill = lauf && lauf.pl ? ((ex.skills && ex.skills.Running) || 0) * lauf.pl : 0;
    r.essen = tempoAus(essenWirkung(ex.essen).sum, sit);
    r.pet = 0;
    var pet = ex.pet && petNachKey[ex.pet.k];
    if (pet && pet.typ === "Buff") {
      pet.st.forEach(function (x) { if (TEMPO_IDS[x[0]] && tempoBedingt(x[0], sit)) r.pet += x[1] || 0; });
      petTalente(ex.pet).forEach(function (k) { var pt = D.begleiterTalente[k]; if (pt && TEMPO_IDS[pt.c] && tempoBedingt(pt.c, sit)) r.pet += pt.bv || 0; });
    }
    r.talente = tempoAus(P.sum, sit) - r.skill - r.essen - r.pet;
    return r;
  }

  var letzteAlternative = null;
  var PRUEF = { vollSuche: false };   // nur für Tests: alle Waffen statt der 6 besten durchsuchen
  function empfehleGear(kat, wunsch, sit, P, inv, ziel) {
    // inv: nur Gegenstände aus dem geladenen Spielstand, jeweils mit ihrer Stufe im Besitz
    var B = inv && importiert ? importiert.besitz : null;
    var tempo = ziel === "tempo", REL = tempo ? TEMPO_IDS : (kat === "magic" ? KAMPF_MAGIE : KAMPF_IDS);
    function stufeVon(it) { return B ? B[it.k].lv : wunsch; }
    var waffen = tempo ? [] : alleWaffen.filter(function (w) { return w.c === kat && w.dmg && (w.cd || kat === "summon") && !w.hinweis && (!B || B[w.k]) && !(sit.ohneNachteile && hatNachteil(w, stufeVon(w))); });
    if (!waffen.length && !tempo) return null;
    var kand = {};
    GEAR_SLOTS.forEach(function (s) {
      var art = s.art || s.id;
      kand[s.id] = [null].concat(alleTeile.filter(function (it) {
        if (it.s !== art) return false;
        if (B && !B[it.k]) return false;
        if (sit.ohneNachteile && hatNachteil(it, stufeVon(it))) return false;
        var kampf = (it.st || []).some(function (x) { return REL[x[0]]; });
        if (tempo) return kampf || (it.set || []).some(function (sk) { return D.sets[sk] && D.sets[sk].bonuses.some(function (b) { return REL[b.id]; }); });
        return kampf || (it.set && it.set.length);
      }).map(function (it) { return it.k; }));
    });
    function dps(lo) { return tempo ? tempoSumme(gearSumme(lo, wunsch), P, sit) : (kern(gearSumme(lo, wunsch), P, kat, wunsch, sit).dps || 0); }
    function verbessere(lo) {
      var best = dps(lo);
      for (var runde = 0; runde < 8; runde++) {
        var besser = false;
        for (var i = 0; i < GEAR_SLOTS.length; i++) {
          var sid = GEAR_SLOTS[i].id, bestK = lo[sid], liste = kand[sid];
          for (var j = 0; j < liste.length; j++) {
            if (B && liste[j] && GEAR_SLOTS[i].art === "ring" && liste[j] === lo[sid === "ring1" ? "ring2" : "ring1"] && B[liste[j]].n < 2) continue; // nur ein Exemplar im Besitz
            lo[sid] = liste[j];
            var d = dps(lo);
            if (d > best + 1e-9) { best = d; bestK = liste[j]; besser = true; }
          }
          lo[sid] = bestK;
        }
        if (!besser) break;
      }
      return best;
    }
    function startLo(k) { var lo = k ? { weapon: k } : {}; if (B) lo._inv = true; return lo; }
    var vor = tempo ? [{ w: null }] : waffen.map(function (w) { return { w: w, d: dps(startLo(w.k)) }; })
      .sort(function (a, b) { return b.d - a.d || (a.w.k < b.w.k ? -1 : 1); }).slice(0, PRUEF.vollSuche ? 999 : 6);
    var setStarts = Object.keys(D.sets).filter(function (sk) { return D.sets[sk].bonuses.some(function (b) { return REL[b.id]; }); });
    var bestLo = null, bestD = -1, proWaffe = {};
    // Gleichstand (bis 1e-9 relativ): fest nach Waffen-Kennung entscheiden, damit das Ergebnis nicht von der Reihenfolge abhängt
    function besserAls(d, wk) {
      var tol = 1e-9 * Math.max(1, bestD);
      if (d > bestD + tol) return true;
      return Math.abs(d - bestD) <= tol && bestLo && wk && bestLo.weapon && wk < bestLo.weapon;
    }
    vor.forEach(function (v) {
      var wk = v.w ? v.w.k : null;
      var starts = [startLo(wk)];
      setStarts.forEach(function (sk) {
        var lo = startLo(wk), ok = true;
        D.sets[sk].pieces.forEach(function (pk) {
          var p = nachKey[pk]; if (!p || !p.s) return;
          if (B && !B[pk]) { ok = false; return; }
          var slot = p.s === "ring" ? (lo.ring1 ? "ring2" : "ring1") : p.s;
          if (lo[slot]) ok = false; else lo[slot] = pk;
        });
        if (ok) starts.push(lo);
      });
      starts.forEach(function (lo) {
        var d = verbessere(lo);
        if (wk && !(proWaffe[wk] >= d)) proWaffe[wk] = d;
        if (besserAls(d, wk)) { bestD = d; bestLo = JSON.parse(JSON.stringify(lo)); }
      });
    });
    GEAR_SLOTS.forEach(function (s) {
      if (!bestLo[s.id]) return;
      var ohne = JSON.parse(JSON.stringify(bestLo)); ohne[s.id] = null;
      if (dps(ohne) >= bestD - 1e-9) bestLo[s.id] = null;
    });
    // Zweitbeste Waffe (jeweils mit ihrer besten Ausrüstung) für den Hinweis „fast gleichauf“
    letzteAlternative = null;
    Object.keys(proWaffe).forEach(function (k) {
      if (k === bestLo.weapon) return;
      if (!letzteAlternative || proWaffe[k] > letzteAlternative.d) letzteAlternative = { k: k, d: proWaffe[k], best: bestD };
    });
    return bestLo;
  }

  function kopie(x) { return JSON.parse(JSON.stringify(x)); }

  function optTalente(G, ex, kat, wunsch, sit, ziel) {
    ex = kopie(ex); ex.talente = ex.talente || {};
    var tempo = ziel === "tempo", REL = tempo ? TEMPO_IDS : RECHNET_TAL;
    var skills = (D.faehigkeiten || []).filter(function (s) { return s.t.some(function (tl) { return REL[tl.c]; }); });
    function bewerte() { return tempo ? tempoSumme(G, vorbereiten(ex), sit) : (kern(G, vorbereiten(ex), kat, wunsch, sit).dps || 0); }
    for (var runde = 0; runde < 3; runde++) {
      var besser = false;
      skills.forEach(function (s) {
        var budget = talentPunkteVerfuegbar(ex.skills && ex.skills[s.k]);
        if (!budget) { ex.talente[s.k] = [0, 0, 0, 0, 0, 0, 0, 0]; return; }
        var alt = ex.talente[s.k] || [0, 0, 0, 0, 0, 0, 0, 0];
        var best = alt, bestD = -1, bestPts = 99;
        GESCHLOSSEN.forEach(function (gs) {
          if (gs.n * 5 > budget) return;
          var arr = [0, 0, 0, 0, 0, 0, 0, 0];
          for (var i = 0; i < 8; i++) if (gs.m & (1 << i)) arr[i] = 5;
          var opts = [arr];
          var rest = budget - gs.n * 5;
          if (rest > 0) for (var j = 0; j < 8; j++) {
            if (gs.m & (1 << j)) continue;
            if (!frei(j, arr)) continue;
            var a2 = arr.slice(); a2[j] = Math.min(4, rest); opts.push(a2);
          }
          opts.forEach(function (a) {
            ex.talente[s.k] = a;
            var d = bewerte();
            var pts = a.reduce(function (x, y) { return x + y; }, 0);
            if (d > bestD + 1e-9 || (Math.abs(d - bestD) <= 1e-9 && pts < bestPts)) { bestD = d; best = a; bestPts = pts; }
          });
        });
        ex.talente[s.k] = best;
        if (JSON.stringify(best) !== JSON.stringify(alt)) besser = true;
      });
      if (!besser) break;
    }
    return ex.talente;
  }

  function gesamtWert(G, ex, kat, wunsch, sit) {
    var P = vorbereiten(ex);
    var d = kern(G, P, kat, wunsch, sit).dps || 0;
    if (kat === "summon") return d;
    var ps = begleiterSchaden(ex.pet, P, sit);
    return d + (ps ? ps.dps : 0);
  }
  function optEssen(G, ex, kat, wunsch, sit, qual, eigeneGerichte, ziel) {
    ex = kopie(ex);
    var tempo = ziel === "tempo";
    var kand = (D.zutaten || []).filter(function (z) {
      if (/\(old\)/i.test(z.n)) return false;
      return z.gold || z.cc.some(function (c) { return c[2] && (tempo ? TEMPO_IDS[c[0]] : ESSEN_REL[c[0]]); });
    });
    function bewerte() { return tempo ? tempoSumme(G, vorbereiten(ex), sit) : gesamtWert(G, ex, kat, wunsch, sit); }
    ex.essen = [];
    var aktuell = bewerte();
    if (eigeneGerichte) { // nur Gerichte, die im Spielstand liegen (fertig gekocht, mit ihrer Qualität)
      for (var m = 0; m < 3; m++) {
        var bg = null, bd = aktuell;
        eigeneGerichte.forEach(function (g) {
          ex.essen.push(g); var d = bewerte(); ex.essen.pop();
          if (d > bd + 1e-9) { bd = d; bg = g; }
        });
        if (!bg) break;
        ex.essen.push({ a: bg.a, b: bg.b, q: bg.q }); aktuell = bd;
      }
      return ex.essen;
    }
    for (var n = 0; n < 3; n++) {
      var bestG = null, bestD = aktuell;
      for (var i = 0; i < kand.length; i++) for (var j = i; j < kand.length; j++) {
        var g = { a: kand[i].k, b: kand[j].k, q: qual };
        ex.essen.push(g);
        var d = bewerte();
        ex.essen.pop();
        if (d > bestD + 1e-9) { bestD = d; bestG = g; }
      }
      if (!bestG) break;
      ex.essen.push(bestG); aktuell = bestD;
    }
    return ex.essen;
  }

  function optPet(G, ex, kat, wunsch, sit, besitz, ziel) {
    ex = kopie(ex);
    function wert(pe) {
      ex.pet = pe;
      var P = vorbereiten(ex);
      if (ziel === "tempo") return { d: tempoSumme(G, P, sit), p: 0 };
      var d = kern(G, P, kat, wunsch, sit).dps || 0;
      var ps = begleiterSchaden(pe, P, sit);
      var pd = ps ? ps.dps : 0;
      return kat === "summon" ? { d: d, p: pd } : { d: d + pd, p: pd };
    }
    function besser(a, b) { return a.d > b.d + 1e-9 || (Math.abs(a.d - b.d) <= 1e-9 && a.p > b.p + 1e-9); }
    var best = null, bestW = { d: -1, p: -1 };
    (D.begleiter || []).forEach(function (pet) {
      if (besitz && !besitz[pet.k]) return;
      var plv = besitz ? besitz[pet.k].lv : 10;
      var pe = { k: pet.k, lv: plv, tal: [] };
      var w = wert(pe);
      for (var n = 0; n < 5; n++) {
        var bt = null, bw = w;
        pet.tal.forEach(function (tk) {
          if (pe.tal.indexOf(tk) >= 0 || !D.begleiterTalente[tk]) return;
          var pe2 = { k: pet.k, lv: plv, tal: pe.tal.concat([tk]) };
          var w2 = wert(pe2);
          if (besser(w2, bw)) { bw = w2; bt = tk; }
        });
        if (!bt) break;
        pe.tal.push(bt); w = bw;
      }
      if (besser(w, bestW)) { bestW = w; best = pe; }
    });
    return best;
  }

  function empfehleAlles(kat, wunsch, sit, opt) {
    var ex = { seelen: opt.seelen, skills: opt.skills, talente: {}, essen: [], pet: null };
    var inv = !!(opt.inv && importiert);
    var lo = null, alt = null;
    for (var runde = 0; runde < 2; runde++) {
      lo = empfehleGear(kat, wunsch, sit, vorbereiten(ex), inv, opt.ziel);
      alt = letzteAlternative;
      if (!lo) return null;
      var G = gearSumme(lo, wunsch);
      ex.talente = optTalente(G, ex, kat, wunsch, sit, opt.ziel);
      ex.essen = optEssen(G, ex, kat, wunsch, sit, opt.qual, inv ? importiert.gerichte : null, opt.ziel);
      ex.pet = optPet(G, ex, kat, wunsch, sit, inv ? importiert.besitz : null, opt.ziel);
    }
    return { lo: lo, ex: ex, alt: alt };
  }

  // =====================================================================
  // Zustand
  // =====================================================================
  function leereExtras() {
    return { seelen: {}, skills: {}, talente: {}, essen: [{ q: "Common" }, { q: "Common" }, { q: "Common" }], pet: { k: "", lv: 10, tal: [] } };
  }
  var zustand = { ziel: "schaden", kat: "melee", stufe: 20, sit: { satt: true }, eigene: {}, ex: leereExtras(), opt: { seelen: "alle", stufen: "eigene", qual: "Rare", nurInv: false }, nurLate: true, empf: null };
  try {
    var gesp = JSON.parse(localStorage.getItem("ck-rechner") || "null");
    if (gesp) {
      zustand.ziel = gesp.ziel === "tempo" ? "tempo" : "schaden";
      zustand.kat = gesp.kat || zustand.kat;
      zustand.stufe = gesp.stufe !== undefined ? gesp.stufe : 20;
      zustand.sit = gesp.sit || {};
      if (zustand.sit.dauerkampf) { if (!zustand.sit.dauer) zustand.sit.dauer = 30; } delete zustand.sit.dauerkampf; delete zustand.sit.kanal;
      if (zustand.sit.satt === undefined) zustand.sit.satt = true;
      zustand.eigene = gesp.eigene || {}; delete zustand.eigene._lv; delete zustand.eigene._inv;
      if (gesp.ex) {
        var lx = leereExtras();
        zustand.ex = { seelen: gesp.ex.seelen || {}, skills: gesp.ex.skills || {}, talente: gesp.ex.talente || {},
          essen: (gesp.ex.essen && gesp.ex.essen.length === 3) ? gesp.ex.essen : lx.essen, pet: gesp.ex.pet || lx.pet };
      }
      if (gesp.opt) zustand.opt = { seelen: gesp.opt.seelen || "alle", stufen: gesp.opt.stufen || "eigene", qual: gesp.opt.qual || "Rare", nurInv: !!gesp.opt.nurInv };
      if (gesp.nurLate !== undefined) zustand.nurLate = !!gesp.nurLate;
    }
  } catch (e) { /* kein Speicher verfügbar */ }
  // Geladener Spielstand: lebt nur im Arbeitsspeicher dieser Seite (kein localStorage, kein Upload)
  var importiert = null, vorImport = null, importZaehler = 0;
  function speichern() {
    try {
      // Solange ein Spielstand geladen ist, bleiben Ausrüstung und Charakter von vorher gespeichert: Inhalte des Spielstands landen nie im Browser-Speicher.
      var basis = vorImport || zustand;
      localStorage.setItem("ck-rechner", JSON.stringify({ ziel: zustand.ziel, kat: zustand.kat, stufe: zustand.stufe, sit: zustand.sit, eigene: basis.eigene, ex: basis.ex, opt: zustand.opt, nurLate: zustand.nurLate }));
    } catch (e) { }
  }
  function empfOptionen() {
    var seelen = {};
    SEELEN.forEach(function (s) { seelen[s.k] = zustand.opt.seelen === "alle" ? true : !!zustand.ex.seelen[s.k]; });
    var skills = {};
    (D.faehigkeiten || []).forEach(function (s) { skills[s.k] = zustand.opt.stufen === "max" ? 100 : (zustand.ex.skills[s.k] || 0); });
    return { seelen: seelen, skills: skills, qual: zustand.opt.qual, inv: zustand.opt.nurInv && importiert ? importiert.nr : 0, ziel: zustand.ziel };
  }

  // =====================================================================
  // Oberfläche
  // =====================================================================
  var $ = function (id) { return document.getElementById(id); };
  function alle(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function statischeTexte() {
    document.documentElement.lang = sprache;
    document.title = "SchokobrotderV's " + t("titel");
    alle("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    alle("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    alle("[data-i18n-label]").forEach(function (el) { el.setAttribute("label", t(el.getAttribute("data-i18n-label"))); });
    alle(".sprach-knopf").forEach(function (b) { var an = b.getAttribute("data-sprache") === sprache; b.classList.toggle("aktiv", an); b.setAttribute("aria-pressed", an ? "true" : "false"); });
    var lateTip = t("lateRegel", nachKey.GalaxiteSword ? name(nachKey.GalaxiteSword) : "Galaxite");
    alle(".late-tip").forEach(function (el) { el.title = lateTip; });
  }

  function aktuelleExtras() { return zustand.ex; }
  function eigeneRechnung() { return berechne(zustand.eigene, zustand.kat, zustand.stufe, zustand.sit, aktuelleExtras()); }

  // ---------- Ausrüstungs-Plätze (mit Auswahlfenster) ----------
  function slotName(sid) { return t("slot_" + sid); }
  function kurzWerte(it, wunsch, max) {
    var teile = [];
    if (it.dmg) {
      var b = wertBei(it.dmg, wunsch);
      if (b !== null) { var dev = Math.max(1, Math.floor(Math.abs(b) * 0.1)); teile.push(t("schaden") + " " + fmt(Math.max(1, b - dev)) + "–" + fmt(b + dev)); }
    }
    if (it.cd) teile.push(t("angrSek", fmt(1 / it.cd, 1)));
    itemWerteListe(it, wunsch).filter(function (x) { return x.kampf; }).forEach(function (x) { teile.push(x.text); });
    return teile.slice(0, max || 3).join(" · ");
  }
  function detailsText(k, wunsch) {
    var it = nachKey[k]; if (!it) return "";
    var teile = [];
    if (it.dmg) {
      var b = wertBei(it.dmg, wunsch), dev = Math.max(1, Math.floor(Math.abs(b) * 0.1));
      teile.push(t("schaden") + " " + fmt(Math.max(1, b - dev)) + "–" + fmt(b + dev) + (it.dt === "minion" ? " (" + t("diener") + ")" : ""));
    } else if (it.c) teile.push('<span class="unbekannt">' + t("schadenUnbek") + "</span>");
    if (it.cd) teile.push(t("angrSek", fmt(1 / it.cd, 1)));
    teile = teile.concat(itemWerteListe(it, wunsch).map(function (x) { return x.kampf ? "<b>" + esc(x.text) + "</b>" : esc(x.text); }));
    if (it.set) teile.push(t("setX", it.set.map(function (s) { return esc(D.sets[s] ? D.sets[s].name : s); }).join(", ")));
    if (it.ks) teile.push(t("keineKampf"));
    if (it.hinweis) teile.push('<span class="unbekannt">' + esc(it.hinweis) + "</span>");
    return t("stufeX", itemStufe(it, wunsch)) + " · " + teile.join(" · ");
  }
  function besitzt(k) { return !!(importiert && k && importiert.besitz[k]); }
  function besitzBadge(k) { return besitzt(k) ? ' <span class="besitz-badge" title="' + esc(t("imBesitzTip", importiert.besitz[k].n, importiert.besitz[k].lv)) + '">' + t("imBesitz") + "</span>" : ""; }
  function pickKnopfHtml(k, mitBesitz) {
    var it = k ? nachKey[k] : null;
    if (!it) return '<span class="icon leer"></span><span class="pk-text"><span class="pk-name klein">' + t("keine") + "</span></span>";
    return icon(it.k) + '<span class="pk-text"><span class="pk-name selten-' + esc(it.r) + '">' + esc(name(it)) + "</span>" + (mitBesitz ? besitzBadge(k) : "") + '<span class="pk-info">' +
      t("gruppeStufe", it.l) + " · " + esc(seltenName(it.r)) + (it.c ? " · " + t("kat_" + it.c) : "") + "</span></span>";
  }
  function baueEigeneSlots() {
    var box = $("eigeneSlots");
    box.innerHTML = "";
    SLOTS.forEach(function (s) {
      var div = document.createElement("div");
      div.className = "slot";
      div.innerHTML = '<div class="slot-name">' + slotName(s.id) + '</div><button type="button" class="pick-knopf" id="pick-' + s.id + '"></button><div class="slot-details" id="det-' + s.id + '"></div>';
      box.appendChild(div);
      div.querySelector("button").addEventListener("click", function () { oeffnePicker(s); });
    });
    var pdiv = document.createElement("div");
    pdiv.className = "slot";
    pdiv.innerHTML = '<div class="slot-name">' + t("slot_pet") + '</div><button type="button" class="pick-knopf" id="pick-pet"></button><div class="slot-details" id="det-pet"></div>';
    box.appendChild(pdiv);
    pdiv.querySelector("button").addEventListener("click", function () { oeffnePicker({ id: "pet" }); });
    zeigeEigeneSlots();
  }
  function zeigeEigeneSlots() {
    SLOTS.forEach(function (s) {
      var k = zustand.eigene[s.id];
      $("pick-" + s.id).innerHTML = pickKnopfHtml(k);
      $("det-" + s.id).innerHTML = !k ? "" : detailsText(k, slotStufe(zustand.eigene, s.id, k, zustand.stufe)) + (zustand.eigene._lv && zustand.eigene._lv[s.id] ? ' <span class="besitz-badge">' + t("ausSpielstand") + "</span>" : "");
    });
    if ($("pick-pet")) {
      $("pick-pet").innerHTML = petKnopfHtml(zustand.ex.pet, true);
      $("det-pet").innerHTML = petNachKey[zustand.ex.pet.k] ? petBeschreibung(zustand.ex.pet, vorbereiten(zustand.ex), zustand.sit) + ' <a href="#begleiterBox" class="klein">' + t("petTalLink") + "</a>" : "";
    }
  }

  // ---------- Auswahlfenster ----------
  var picker = { slot: null, sort: "stufe", katAlle: false, nurBesitz: false };
  // Beim Wählen eines Teils: liegt es im Spielstand, zählt seine Stufe von dort, sonst die gewählte Ausrüstungsstufe
  function setzeBesitzStufe(lo, sid, k) {
    if (lo._lv) delete lo._lv[sid];
    if (k && besitzt(k)) { lo._lv = lo._lv || {}; lo._lv[sid] = importiert.besitz[k].lv; }
  }
  function bauePickerDom() {
    var d = document.createElement("div");
    d.id = "picker"; d.className = "picker-hinter"; d.hidden = true;
    d.innerHTML = '<div class="picker" role="dialog" aria-modal="true" aria-labelledby="pickerTitel">' +
      '<div class="picker-kopf"><h3 id="pickerTitel"></h3><button type="button" class="knopf leise" id="pickerZu"></button></div>' +
      '<div class="picker-filter"><input type="search" id="pickerSuche">' +
      '<div class="umschalter late-tip" id="pickerLate"><button type="button" data-late="1"></button><button type="button" data-late="0"></button></div>' +
      '<div class="umschalter" id="pickerKat"><button type="button" data-kat="0"></button><button type="button" data-kat="1"></button></div>' +
      '<select id="pickerSort"><option value="stufe"></option><option value="dps"></option><option value="name"></option></select>' +
      '<label class="picker-besitz" id="pickerBesitzLbl"><input type="checkbox" id="pickerBesitz"> <span></span></label></div>' +
      '<div class="picker-liste" id="pickerListe"></div></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d) schliessePicker(); });
    $("pickerZu").addEventListener("click", schliessePicker);
    $("pickerSuche").addEventListener("input", zeigePickerListe);
    $("pickerSort").addEventListener("change", function () { picker.sort = this.value; zeigePickerListe(); });
    $("pickerBesitz").addEventListener("change", function () { picker.nurBesitz = this.checked; zeigePickerListe(); });
    alle("#pickerLate button").forEach(function (b) { b.addEventListener("click", function () { zustand.nurLate = b.getAttribute("data-late") === "1"; speichern(); zeigePickerListe(); syncListeLate(); }); });
    alle("#pickerKat button").forEach(function (b) { b.addEventListener("click", function () { picker.katAlle = b.getAttribute("data-kat") === "1"; zeigePickerListe(); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("picker").hidden) schliessePicker(); });
    $("pickerListe").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".item-karte") : null;
      if (!b || !picker.slot) return;
      if (picker.slot.id === "pet") {
        setzePet(b.getAttribute("data-k") || "");
        speichern(); schliessePicker(); baueBegleiter(); zeigeEigeneSlots(); aktualisiere(false);
        return;
      }
      var neuK = b.getAttribute("data-k") || null;
      zustand.eigene[picker.slot.id] = neuK;
      setzeBesitzStufe(zustand.eigene, picker.slot.id, neuK);
      speichern(); schliessePicker(); zeigeEigeneSlots(); aktualisiere(false);
    });
  }
  var pickerFokusVorher = null;
  function oeffnePicker(s) {
    picker.slot = s;
    pickerFokusVorher = document.activeElement;
    $("pickerSuche").value = "";
    $("picker").hidden = false;
    document.body.classList.add("modal-offen");
    zeigePickerListe();
    $("pickerSuche").focus();
  }
  function schliessePicker() {
    $("picker").hidden = true; document.body.classList.remove("modal-offen");
    if (pickerFokusVorher && pickerFokusVorher.focus) pickerFokusVorher.focus();
  }
  function zeigePickerListe() {
    var s = picker.slot; if (!s) return;
    var istWaffe = s.id === "weapon";
    $("pickerTitel").textContent = t("pickTitel", s.id === "pet" ? t("slot_pet") : slotName(s.id));
    $("pickerZu").textContent = t("schliessen");
    $("pickerSuche").placeholder = t("suchen");
    var lb = alle("#pickerLate button");
    lb[0].textContent = t("nurLateKnopf"); lb[1].textContent = t("alleKnopf");
    lb[0].classList.toggle("aktiv", zustand.nurLate); lb[1].classList.toggle("aktiv", !zustand.nurLate);
    $("pickerLate").title = t("lateRegel", nachKey.GalaxiteSword ? name(nachKey.GalaxiteSword) : "Galaxite");
    var kb = alle("#pickerKat button");
    $("pickerKat").style.display = istWaffe ? "" : "none";
    var istPet = s.id === "pet";
    $("pickerLate").style.display = istPet ? "none" : "";
    $("pickerSort").style.display = istPet ? "none" : "";
    kb[0].textContent = t("katGewaehlt", t("kat_" + zustand.kat)); kb[1].textContent = t("katAlle");
    kb[0].classList.toggle("aktiv", !picker.katAlle); kb[1].classList.toggle("aktiv", picker.katAlle);
    var so = $("pickerSort").options;
    so[0].textContent = t("sortStufe"); so[1].textContent = t(zustand.ziel === "tempo" ? "sortTempo" : "sortDps"); so[2].textContent = t("sortName");
    $("pickerSort").value = picker.sort;
    $("pickerBesitzLbl").hidden = !importiert;
    $("pickerBesitzLbl").querySelector("span").textContent = t("nurBesitz");
    $("pickerBesitz").checked = !!picker.nurBesitz;
    var nurBesitz = !!(importiert && picker.nurBesitz);
    if (istPet) { zeigePetPicker(); return; }

    var art = s.art || s.id;
    var aktuellK = zustand.eigene[s.id] || null;
    var q = $("pickerSuche").value.trim().toLowerCase();
    var liste = (istWaffe ? alleWaffen : alleTeile.filter(function (it) { return it.s === art; })).filter(function (it) {
      if (it.k === aktuellK) return true;
      if (nurBesitz && !besitzt(it.k)) return false;
      if (zustand.nurLate && !istLate(it) && !nurBesitz) return false;
      if (istWaffe && !picker.katAlle && it.c !== zustand.kat) return false;
      if (q) {
        var txt = (it.n + " " + (it.de || "") + " " + kurzWerte(it, zustand.stufe, 9)).toLowerCase();
        if (txt.indexOf(q) < 0) return false;
      }
      return true;
    });
    // DPS-Gewinn gegenüber dem aktuell angelegten Teil
    var ex = aktuelleExtras();
    var P = vorbereiten(ex);
    var basisLo = kopie(zustand.eigene);
    var istTempo = zustand.ziel === "tempo";
    function wertLo(lo) { return istTempo ? tempoSumme(gearSumme(lo, zustand.stufe), P, zustand.sit) : kern(gearSumme(lo, zustand.stufe), P, zustand.kat, zustand.stufe, zustand.sit).dps; }
    var basisDps = wertLo(basisLo) || 0;
    var gewinn = {};
    liste.forEach(function (it) {
      var lo = kopie(zustand.eigene); lo[s.id] = it.k; if (it.k !== aktuellK) setzeBesitzStufe(lo, s.id, it.k);
      var d = wertLo(lo);
      gewinn[it.k] = { d: d, rel: istTempo ? d - basisDps : (basisDps > 0 && d !== null) ? (d - basisDps) / basisDps * 100 : null };
    });
    liste.sort(function (a, b) {
      if (picker.sort === "dps") {
        var x = gewinn[a.k].d || 0, y = gewinn[b.k].d || 0;
        if (y !== x) return y - x;
      } else if (picker.sort === "name") {
        return name(a).localeCompare(name(b), locale());
      }
      return (b.l - a.l) || (SELTEN_ORDER.indexOf(b.r) - SELTEN_ORDER.indexOf(a.r)) || name(a).localeCompare(name(b), locale());
    });
    var h = '<button type="button" class="item-karte" data-k=""><span class="icon leer"></span><span class="ik-text"><span class="ik-name">' + t("keine") + "</span></span></button>";
    var letzteStufe = null;
    liste.forEach(function (it) {
      if (picker.sort === "stufe" && it.l !== letzteStufe) { h += '<div class="picker-gruppe">' + t("gruppeStufe", it.l) + "</div>"; letzteStufe = it.l; }
      var gw = gewinn[it.k], badge = "";
      if (it.k === aktuellK) badge = '<span class="ik-dps klein">' + t("aktuell") + "</span>";
      else if (gw.rel !== null && Math.abs(gw.rel) >= 0.05) badge = '<span class="ik-dps ' + (gw.rel > 0 ? "gut" : "schlecht") + '">' + (gw.rel > 0 ? "+" : "") + fmt(gw.rel, 1) + (istTempo ? t("pkt") : " %") + "</span>";
      else if (istWaffe && gw.d && !istTempo) badge = '<span class="ik-dps klein">' + t("dpsX", fmt(gw.d)) + "</span>";
      h += '<button type="button" class="item-karte' + (it.k === aktuellK ? " gewaehlt" : "") + '" data-k="' + esc(it.k) + '">' + icon(it.k) +
        '<span class="ik-text"><span class="ik-name selten-' + esc(it.r) + '">' + esc(name(it)) + "</span>" + besitzBadge(it.k) + '<span class="ik-info">' +
        t("gruppeStufe", it.l) + " · " + esc(seltenName(it.r)) + (it.c ? " · " + t("kat_" + it.c) : "") + (it.miss ? " · " + t("werteUnvollst") : "") + (it.ks ? " · " + t("keineKampf") : "") +
        '</span><span class="ik-werte">' + esc(kurzWerte(it, zustand.stufe, 3)) + "</span></span>" + badge + "</button>";
    });
    if (!liste.length) h += '<p class="klein">' + t("keineTreffer") + "</p>";
    $("pickerListe").innerHTML = h;
  }

  // ---------- Seelen ----------
  function baueSeelen() {
    var h = "";
    SEELEN.forEach(function (s) {
      h += '<label class="seele"><input type="checkbox" data-seele="' + s.k + '"' + (zustand.ex.seelen[s.k] ? " checked" : "") + '> <span><b>' + esc(name(s)) + '</b><br><span class="klein">' + t("seele_" + s.k) + "</span></span></label>";
    });
    h += '<div class="knopf-reihe"><button type="button" class="knopf leise" id="seelenAlle">' + t("alleSeelen") + '</button><button type="button" class="knopf leise" id="seelenKeine">' + t("keineSeelen") + "</button></div>";
    $("seelenBox").innerHTML = h;
    alle("[data-seele]").forEach(function (cb) {
      cb.addEventListener("change", function () { zustand.ex.seelen[cb.getAttribute("data-seele")] = cb.checked; speichern(); aktualisiere(zustand.opt.seelen === "eigene"); });
    });
    $("seelenAlle").addEventListener("click", function () { SEELEN.forEach(function (s) { zustand.ex.seelen[s.k] = true; }); speichern(); baueSeelen(); aktualisiere(zustand.opt.seelen === "eigene"); });
    $("seelenKeine").addEventListener("click", function () { zustand.ex.seelen = {}; speichern(); baueSeelen(); aktualisiere(zustand.opt.seelen === "eigene"); });
  }

  // ---------- Fähigkeiten & Talente ----------
  var offeneSkills = {};
  function skillBlockHtml(s) {
    var lv = zustand.ex.skills[s.k] || 0;
    var budget = talentPunkteVerfuegbar(lv);
    var roh = zustand.ex.talente[s.k] || [];
    var gp = gueltigePunkte(roh);
    var summe = 0; for (var i = 0; i < 8; i++) summe += Math.max(0, Math.min(5, roh[i] || 0));
    var rechnet = s.t.some(function (tl) { return RECHNET_TAL[tl.c]; });
    var h = '<summary><span class="skill-name">' + esc(name(s)) + (rechnet ? "" : ' <span class="klein">(' + t("nichtGerechnet") + ")</span>") + '</span>' +
      '<span class="skill-zahl">' + t("punkteXY", summe, budget) + "</span></summary>";
    h += '<div class="skill-innen"><label class="zeile-label">' + t("stufeKurz") + ' <input type="number" min="0" max="100" step="1" class="zahl-eingabe" data-skill-lv="' + s.k + '" value="' + lv + '"></label>';
    if (s.pl) h += ' <span class="klein">' + esc(statText(s.c, lv * s.pl)) + "</span>";
    if (summe > budget) h += '<p class="warnung">' + t("zuVielePunkte", summe, budget) + "</p>";
    EBENEN.forEach(function (eb, ei) {
      h += '<div class="talent-ebene"><span class="ebene-name">' + t("ebene", ei + 1) + "</span>";
      eb.forEach(function (idx) {
        var tl = s.t.filter(function (x) { return x.i === idx; })[0]; if (!tl) return;
        var p = Math.max(0, Math.min(5, roh[idx] || 0));
        var gesperrt = p > 0 && gp[idx] === 0;
        var status = gesperrt ? '<span class="warnung">' + t("gesperrt") + "</span>" : RECHNET_TAL[tl.c] ? '<span class="gut">' + t("imDps") + "</span>" : '<span class="klein">' + t("nichtGerechnet") + "</span>";
        h += '<label class="talent"><span class="talent-name">' + esc(name(tl)) + '</span><span class="klein">' + (tl.pp !== null && tl.pp !== undefined ? esc(statText(tl.c, tl.pp)) + " " + t("proPunkt") : "") + "</span>" + status +
          '<input type="number" min="0" max="5" step="1" class="zahl-eingabe" data-tal="' + s.k + ":" + idx + '" value="' + p + '"></label>';
      });
      h += "</div>";
    });
    h += "</div>";
    return h;
  }
  function baueSkills() {
    var box = $("skillsBox");
    var h = "";
    (D.faehigkeiten || []).forEach(function (s) {
      h += '<details class="skill" data-skill="' + s.k + '"' + (offeneSkills[s.k] ? " open" : "") + ">" + skillBlockHtml(s) + "</details>";
    });
    box.innerHTML = h;
    alle("details.skill").forEach(function (d) {
      d.addEventListener("toggle", function () { offeneSkills[d.getAttribute("data-skill")] = d.open; });
    });
  }
  function skillsEvents() {
    $("skillsBox").addEventListener("change", function (e) {
      var el = e.target;
      var k = el.getAttribute("data-skill-lv");
      var tk = el.getAttribute("data-tal");
      var skill;
      if (k) {
        zustand.ex.skills[k] = Math.max(0, Math.min(100, Math.round(+el.value || 0)));
        skill = k;
      } else if (tk) {
        var p = tk.split(":"); skill = p[0];
        var arr = (zustand.ex.talente[skill] || [0, 0, 0, 0, 0, 0, 0, 0]).slice();
        arr[+p[1]] = Math.max(0, Math.min(5, Math.round(+el.value || 0)));
        zustand.ex.talente[skill] = arr;
      } else return;
      speichern();
      var det = document.querySelector('details.skill[data-skill="' + skill + '"]');
      if (det) det.innerHTML = skillBlockHtml(skillNachKey[skill]);
      aktualisiere(!!k && zustand.opt.stufen === "eigene");
    });
  }

  // ---------- Essen ----------
  function zutatOptionen(gewaehlt) {
    var liste = (D.zutaten || []).filter(function (z) { return !/\(old\)/i.test(z.n); }).slice()
      .sort(function (a, b) { return name(a).localeCompare(name(b), locale()); });
    var h = '<option value="">' + t("keine") + "</option>";
    liste.forEach(function (z) {
      var rel = z.cc.some(function (c) { return c[2] && ESSEN_REL[c[0]]; });
      h += '<option value="' + esc(z.k) + '"' + (z.k === gewaehlt ? " selected" : "") + ">" + esc(name(z)) + (z.gold ? " ★" : "") + (rel ? "" : " ·") + "</option>";
    });
    return h;
  }
  function wirkungText(eff, nurRel) {
    var tempo = zustand.ziel === "tempo";
    var ids = Object.keys(eff).filter(function (id) { return !nurRel || (tempo ? TEMPO_IDS[id] : ESSEN_REL[id]); });
    if (!ids.length) return t(tempo && nurRel ? "keineTempo" : "keineDps");
    return ids.map(function (id) { return esc(statText(id, eff[id])); }).join(" · ");
  }
  function baueEssen() {
    var h = "";
    zustand.ex.essen.forEach(function (g, i) {
      h += '<div class="gericht"><div class="gericht-kopf">' + t("gerichtX", i + 1) + "</div>" +
        '<label class="zeile-label">' + t("zutatA") + ' <select data-essen="' + i + ':a">' + zutatOptionen(g.a) + "</select></label>" +
        '<label class="zeile-label">' + t("zutatB") + ' <select data-essen="' + i + ':b">' + zutatOptionen(g.b) + "</select></label>" +
        '<label class="zeile-label">' + t("qualitaet") + ' <select data-essen="' + i + ':q">' + ["Common", "Rare", "Epic"].map(function (q) { return '<option value="' + q + '"' + ((g.q || "Common") === q ? " selected" : "") + ">" + t("q_" + q) + "</option>"; }).join("") + "</select></label>" +
        '<div class="klein" id="essenWirkung' + i + '"></div></div>';
    });
    h += '<p class="hinweis">' + t("essenRegel") + "</p>";
    $("essenBox").innerHTML = h;
    zeigeEssenWirkung();
  }
  function zeigeEssenWirkung() {
    zustand.ex.essen.forEach(function (g, i) {
      var w = gerichtWirkung(g);
      var el = $("essenWirkung" + i); if (!el) return;
      if (!w) { el.innerHTML = ""; return; }
      el.innerHTML = (w.q !== (g.q || "Common") ? "<i>" + t("qualMind") + "</i> · " : "") + wirkungText(w.eff, false);
    });
  }
  function essenEvents() {
    $("essenBox").addEventListener("change", function (e) {
      var a = e.target.getAttribute("data-essen"); if (!a) return;
      var p = a.split(":");
      zustand.ex.essen[+p[0]][p[1]] = e.target.value || null;
      speichern(); zeigeEssenWirkung(); aktualisiere(false);
    });
  }

  // ---------- Begleiter ----------
  // Talente, die der Rechner berücksichtigt: bei unterstützenden Begleitern für deinen DPS bzw. dein Tempo,
  // bei angreifenden für den Schaden des Begleiters selbst.
  var PET_DPS_IDS = { PhysicalMeleeDamageIncrease: 1, PhysicalRangeDamageIncrease: 1, CritChance: 1, CriticalDamagePercentageIncrease: 1,
    ChanceToDealTripleDamage: 1, IncreasedDamageAgainstBosses: 1, MeleeAttackSpeedIncrease: 1, RangeAttackSpeedIncrease: 1 };
  function petTalentZaehlt(k, pet) {
    var pt = D.begleiterTalente[k]; if (!pt || !pet) return "";
    if (pet.typ === "Buff") {
      if (pt.c === "MovementSpeedIncrease") return "tempo";
      return (KAMPF_IDS[pt.c] || pt.c === "ChanceToDealTripleDamage") ? "dps" : "";
    }
    return PET_DPS_IDS[pt.c] ? "petdps" : "";
  }
  function petTalentText(k, pet, mitMarke) {
    var pt = D.begleiterTalente[k]; if (!pt) return esc(k);
    var v = petTalentWert(k, pet.typ);
    var h = "<b>" + esc(petTalentName(k, pet.typ)) + "</b>" + (v ? ": " + esc(statText(pt.c, v)) : "");
    if (pet.typ !== "Buff" && v) h += ' <span class="klein">(' + t("petFuerBegleiter") + ")</span>";
    if (mitMarke) {
      var z = petTalentZaehlt(k, pet);
      h += " " + (z === "dps" ? '<span class="gut klein-marke">' + t("imDps") + "</span>" : z === "petdps" ? '<span class="gut klein-marke">' + t("petImDps") + "</span>" :
        z === "tempo" ? '<span class="gut klein-marke">' + t("imTempo") + "</span>" : '<span class="klein">' + t("nichtGerechnet") + "</span>");
    }
    return h;
  }
  function petMaxTalente(pe) { return Math.floor(((pe && pe.lv) || 10) / 2); }
  // Alle Angaben zu einem Begleiter: Art, Stufe, Boni für dich bzw. eigene Werte, Schaden und DPS, Talente
  function petBeschreibung(pe, P, sit, alleTalente) {
    var pet = pe && petNachKey[pe.k]; if (!pet) return "";
    var teile = [];
    teile.push(esc(t("petTyp_" + pet.typ)) + " · " + t("stK", pe.lv || 10));
    var st = pet.st.filter(function (x) { return x[1] !== null && x[1] !== undefined; }).map(function (x) { return esc(statText(x[0], x[1])); });
    if (pet.typ === "Buff") teile.push("<b>" + t("petBuffHinweis") + "</b> " + (st.join(" · ") || "–"));
    else {
      teile.push("<b>" + t("petEigen") + "</b> " + (st.join(" · ") || "–"));
      var ps = begleiterSchaden(pe, P, sit);
      if (ps) {
        teile.push(t("petSchaden", fmt(ps.treffer), fmt(ps.grund), fmt(ps.schnitt)));
        if (ps.cattiva) teile.push(t("petCattiva", fmt(Math.ceil(ps.treffer / 5))));
        teile.push(t("petDpsZeile", fmt(ps.dps), fmt(ps.aps, 2), ps.tempo ? t("petTempoPlus", fmt(ps.tempo)) : ""));
      }
    }
    var gew = petTalente(pe);
    teile.push("<b>" + t("petTalGewaehlt", gew.length, petMaxTalente(pe)) + "</b> " + (gew.length ? gew.map(function (k) { return petTalentText(k, pet); }).join(" · ") : t("keine")));
    if (alleTalente) teile.push("<b>" + t("petTalMoeglich") + "</b> " + pet.tal.map(function (k) { return petTalentText(k, pet); }).join(" · "));
    return teile.join("<br>");
  }
  function petKnopfHtml(pe, mitBesitz) {
    var pet = pe && petNachKey[pe.k];
    if (!pet) return '<span class="icon leer"></span><span class="pk-text"><span class="pk-name klein">' + t("keine") + "</span></span>";
    return icon(pet.k) + '<span class="pk-text"><span class="pk-name">' + esc(name(pet)) + "</span>" + (mitBesitz ? besitzBadge(pet.k) : "") +
      '<span class="pk-info">' + t("stK", pe.lv || 10) + " · " + esc(t("petTyp_" + pet.typ)) + "</span></span>";
  }
  function baueBegleiter() {
    var pe = zustand.ex.pet;
    pe.tal = (pe.tal || []).filter(Boolean);
    var pet = petNachKey[pe.k];
    var h = '<button type="button" class="pick-knopf" id="petPickKachel">' + petKnopfHtml(pe, true) + "</button>";
    if (pet) {
      h += '<div class="pet-kopf"><label class="zeile-label">' + t("petStufe") + ' <select id="petStufe">';
      for (var lv = 1; lv <= 10; lv++) h += '<option value="' + lv + '"' + (lv === (pe.lv || 10) ? " selected" : "") + ">" + lv + "</option>";
      h += "</select></label></div>";
      var n = petMaxTalente(pe), gew = pe.tal.slice(0, n);
      h += '<div class="pet-talente"><div class="klein">' + t("petTalWahl", gew.length, n) + (importiert && importiert.pet && importiert.pet.k === pe.k && !gew.length ? " " + t("petTalImport") : "") + "</div>";
      pet.tal.forEach(function (tk) {
        var an = gew.indexOf(tk) >= 0;
        h += '<label class="pet-tal"><input type="checkbox" data-pet-tal-k="' + esc(tk) + '"' + (an ? " checked" : "") + (!an && gew.length >= n ? " disabled" : "") + "> <span>" + petTalentText(tk, pet, true) + "</span></label>";
      });
      h += "</div>";
      h += '<div class="klein pet-info" id="petInfo"></div>';
    }
    $("begleiterBox").innerHTML = h;
    $("petPickKachel").addEventListener("click", function () { oeffnePicker({ id: "pet" }); });
    zeigePetInfo();
  }
  function zeigePetInfo() {
    var el = $("petInfo"); if (!el) return;
    el.innerHTML = petBeschreibung(zustand.ex.pet, vorbereiten(zustand.ex), zustand.sit);
  }
  function setzePet(k) {
    var pe = zustand.ex.pet;
    var lv = besitzt(k) ? importiert.besitz[k].lv : (pe.lv || 10);
    zustand.ex.pet = { k: k || "", lv: lv, tal: [] };
  }
  function begleiterEvents() {
    $("begleiterBox").addEventListener("change", function (e) {
      var el = e.target, pe = zustand.ex.pet;
      if (el.id === "petStufe") { pe.lv = +el.value; pe.tal = (pe.tal || []).filter(Boolean).slice(0, petMaxTalente(pe)); }
      else if (el.hasAttribute("data-pet-tal-k")) {
        var k = el.getAttribute("data-pet-tal-k");
        pe.tal = (pe.tal || []).filter(function (x) { return x && x !== k; });
        if (el.checked && pe.tal.length < petMaxTalente(pe)) pe.tal.push(k);
      } else return;
      speichern(); baueBegleiter(); zeigeEigeneSlots(); aktualisiere(false);
    });
  }
  // Auswahlfenster für Begleiter (Karten mit allen Werten und Talenten)
  function zeigePetPicker() {
    var q = $("pickerSuche").value.trim().toLowerCase();
    var nurBesitz = !!(importiert && picker.nurBesitz);
    var aktuell = zustand.ex.pet;
    var G = gearSumme(zustand.eigene, zustand.stufe);
    function wertMit(pe) {
      var ex = kopie(zustand.ex); ex.pet = pe;
      if (zustand.ziel === "tempo") return tempoTeile(G, ex, zustand.sit).gesamt;
      return gesamtWert(G, ex, zustand.kat, zustand.stufe, zustand.sit);
    }
    var basis = wertMit(aktuell);
    var liste = (D.begleiter || []).filter(function (p) {
      if (p.k === aktuell.k) return true;
      if (nurBesitz && !besitzt(p.k)) return false;
      if (q) {
        var txt = (p.n + " " + (p.de || "") + " " + p.st.map(function (x) { return statText(x[0], x[1]); }).join(" ") + " " + p.tal.map(function (k) { return petTalentName(k, p.typ); }).join(" ")).toLowerCase();
        if (txt.indexOf(q) < 0) return false;
      }
      return true;
    });
    var P = vorbereiten(zustand.ex);
    var h = '<button type="button" class="item-karte" data-k=""><span class="icon leer"></span><span class="ik-text"><span class="ik-name">' + t("keine") + "</span></span></button>";
    ["Buff", "Melee", "Range"].forEach(function (ty) {
      var gruppe = liste.filter(function (p) { return p.typ === ty; }).sort(function (a, b) { return name(a).localeCompare(name(b), locale()); });
      if (!gruppe.length) return;
      h += '<div class="picker-gruppe">' + esc(t("petTyp_" + ty)) + "</div>";
      gruppe.forEach(function (p) {
        var istAkt = p.k === aktuell.k;
        var pe = istAkt ? aktuell : { k: p.k, lv: besitzt(p.k) ? importiert.besitz[p.k].lv : (aktuell.lv || 10), tal: [] };
        var badge = "";
        if (istAkt) badge = '<span class="ik-dps klein">' + t("aktuell") + "</span>";
        else {
          var w = wertMit(pe);
          if (zustand.ziel === "tempo") { var d = w - basis; if (Math.abs(d) >= 0.05) badge = '<span class="ik-dps ' + (d > 0 ? "gut" : "schlecht") + '">' + (d > 0 ? "+" : "") + fmt(d, 1) + t("pkt") + "</span>"; }
          else if (basis > 0) { var rel = (w - basis) / basis * 100; if (Math.abs(rel) >= 0.05) badge = '<span class="ik-dps ' + (rel > 0 ? "gut" : "schlecht") + '">' + (rel > 0 ? "+" : "") + fmt(rel, 1) + " %</span>"; }
        }
        h += '<button type="button" class="item-karte pet-karte' + (istAkt ? " gewaehlt" : "") + '" data-k="' + esc(p.k) + '">' + icon(p.k) +
          '<span class="ik-text"><span class="ik-name">' + esc(name(p)) + "</span>" + besitzBadge(p.k) +
          '<span class="ik-werte">' + petBeschreibung(pe, P, zustand.sit, true) + "</span></span>" + badge + "</button>";
      });
    });
    if (!liste.length) h += '<p class="klein">' + t("keineTreffer") + "</p>";
    h += '<p class="klein picker-fuss">' + t("petPickerHinweis") + "</p>";
    $("pickerListe").innerHTML = h;
  }

  // ---------- Empfehlung anzeigen ----------
  function talentZusammenfassung(talente, skills, nurRechnet) {
    var zeilen = [];
    (D.faehigkeiten || []).forEach(function (s) {
      var gp = gueltigePunkte(talente && talente[s.k]);
      var teile = [], summe = 0;
      s.t.forEach(function (tl) { var p = gp[tl.i]; if (p) { summe += p; if (!nurRechnet || RECHNET_TAL[tl.c]) teile.push(esc(name(tl)) + " " + p); } });
      if (!summe) return;
      var budget = talentPunkteVerfuegbar(skills && skills[s.k]);
      zeilen.push("<b>" + esc(name(s)) + "</b> (" + t("punkteXY", summe, budget) + "): " + (teile.join(" · ") || "–"));
    });
    return zeilen;
  }
  function essenZusammenfassung(gerichte) {
    return (gerichte || []).map(function (g) {
      var w = gerichtWirkung(g); if (!w) return null;
      var za = zutatNachKey[g.a], zb = zutatNachKey[g.b];
      return [za, zb].filter(Boolean).map(function (z) { return icon(z.k, "klein-icon") + esc(name(z)); }).join(" + ") + " <span class='klein'>(" + t("q_" + w.q) + "): " + wirkungText(w.eff, true) + "</span>";
    }).filter(Boolean);
  }
  function seelenZusammenfassung(seelen) {
    var n = SEELEN.filter(function (s) { return seelen && seelen[s.k]; }).map(function (s) { return esc(name(s)); });
    return n.length ? n.join(", ") : t("keineSeele");
  }
  function petZusammenfassung(pe, P, sit) {
    var pet = pe && petNachKey[pe.k]; if (!pet) return t("keinPet");
    var tal = petTalente(pe).map(function (k) { return esc(petTalentName(k, pet.typ)); });
    var ps = begleiterSchaden(pe, P, sit);
    return icon(pet.k, "klein-icon") + "<b>" + esc(name(pet)) + "</b> (" + t("stK", pe.lv || 10) + ")" + besitzBadge(pet.k) + (tal.length ? ": " + tal.join(" · ") : "") +
      "<br><span class='klein'>" + petBeschreibung(pe, P, sit) + "</span>";
  }

  function zeigeEmpf() {
    var box = $("empfSlots");
    box.innerHTML = "";
    var E = zustand.empf;
    var lo = (E && E.lo) || {};
    SLOTS.forEach(function (s) {
      var k = lo[s.id], it = k ? nachKey[k] : null;
      var div = document.createElement("div");
      div.className = "slot";
      div.innerHTML = '<div class="slot-name">' + slotName(s.id) + '</div><div class="slot-wert">' +
        (it ? '<span class="pick-anzeige">' + pickKnopfHtml(k, true) + "</span>" : '<span class="klein">' + t(zustand.ziel === "tempo" ? "freiTempo" : "frei") + "</span>") + "</div>" +
        (it ? '<div class="slot-details">' + detailsText(k, slotStufe(lo, s.id, k, zustand.stufe)) + "</div>" : "");
      box.appendChild(div);
    });
    var h = "";
    if (E && E.alt && E.lo && E.lo.weapon && E.alt.best > 0 && E.alt.d >= E.alt.best * 0.99 && nachKey[E.alt.k]) {
      var proz = (1 - E.alt.d / E.alt.best) * 100;
      h += '<div class="extra-zeile gleichauf"><div class="slot-name">' + t("gleichaufTitel") + "</div><div>" +
        t("gleichauf", esc(name(nachKey[E.alt.k])), proz < 0.05 ? "±0" : "−" + fmt(proz, 1)) + "</div></div>";
    }
    if (E && E.ex) {
      var opt = empfOptionen();
      var P = vorbereiten(E.ex);
      var tz = talentZusammenfassung(E.ex.talente, opt.skills, false);
      var ez = essenZusammenfassung(E.ex.essen);
      h += '<div class="extra-zeile"><div class="slot-name">' + t("ex_seelen") + "</div><div>" + seelenZusammenfassung(E.ex.seelen) + "</div></div>";
      h += '<div class="extra-zeile"><div class="slot-name">' + t("ex_talente") + "</div><div>" + (tz.length ? tz.join("<br>") : '<span class="klein">' + t("keineTalente") + "</span>") + "</div></div>";
      h += '<div class="extra-zeile"><div class="slot-name">' + t("ex_essen") + "</div><div>" + (ez.length ? ez.join("<br>") : '<span class="klein">' + t("keinEssen") + "</span>") + "</div></div>";
    }
    // Begleiter als eigener Platz mit allen Werten
    var pdiv = document.createElement("div");
    pdiv.className = "slot";
    var epe = E && E.ex ? E.ex.pet : null;
    pdiv.innerHTML = '<div class="slot-name">' + t("slot_pet") + '</div><div class="slot-wert">' +
      (epe && petNachKey[epe.k] ? '<span class="pick-anzeige">' + petKnopfHtml(epe, true) + "</span>" : '<span class="klein">' + t(E ? "petFrei" : "keinPet") + "</span>") + "</div>" +
      (epe && petNachKey[epe.k] ? '<div class="slot-details">' + petBeschreibung(epe, vorbereiten(E.ex), zustand.sit) + "</div>" : "");
    box.appendChild(pdiv);
    $("empfExtras").innerHTML = h;
  }

  // ---------- Gegenüberstellung ----------
  function diffHtml(a, b, hoeherBesser, einheit, stellen) {
    if (a === null || b === null || a === undefined || b === undefined || isNaN(a) || isNaN(b)) return '<span class="unbekannt">–</span>';
    var d = b - a;
    if (Math.abs(d) < 1e-9) return '<span class="klein">' + t("gleichKurz") + "</span>";
    var gut = hoeherBesser ? d > 0 : d < 0;
    var txt;
    if (einheit === "rel") txt = a === 0 ? (d > 0 ? "+" : "") + fmt(d, stellen || 0) : (d > 0 ? "+" : "") + fmt(d / a * 100, 0) + " %";
    else txt = (d > 0 ? "+" : "") + fmt(d, stellen || 0) + (einheit || "");
    return '<span class="' + (gut ? "gut" : "schlecht") + '">' + txt + "</span>";
  }
  function zeigeVergleich() {
    if (zustand.ziel === "tempo") { zeigeTempoVergleich(); return; }
    var a = eigeneRechnung();
    var E = zustand.empf;
    var b = E ? berechne(E.lo, zustand.kat, zustand.stufe, zustand.sit, E.ex) : null;
    var istIndex = zustand.kat === "summon";
    var dpsName = istIndex ? t("dpsIndexName") : t("z_gesamt");
    function hw(r) { return r ? (istIndex ? r.dps : r.gesamt) : null; }
    var av = hw(a), bv = hw(b);
    var banner = '<div class="dps-box"><div class="titel">' + t("dpsDeine", dpsName) + '</div><div class="wert">' + (a.leer ? "–" : av === null ? '<span class="unbekannt">' + t("unbekannt") + "</span>" : fmt(av)) + "</div>" +
      (a.leer ? '<div class="klein">' + t("waehleWaffe") + "</div>" : a.falscheKat ? '<div class="klein">' + t("falscheKat", t("kat_" + a.waffe.c), t("kat_" + zustand.kat)) + "</div>" : "") + "</div>";
    banner += '<div class="dps-box"><div class="titel">' + t("dpsEmpf", dpsName) + '</div><div class="wert">' + (b && bv !== null ? fmt(bv) : "–") + "</div></div>";
    if (b && !a.leer && av && bv !== null) {
      var rel = (bv - av) / av * 100;
      var cls = rel > 0.05 ? "gut" : rel < -0.05 ? "schlecht" : "";
      banner += '<div class="dps-box diff ' + cls + '"><div class="titel">' + t("unterschied") + '</div><div class="wert">' + (rel > 0 ? "+" : "") + fmt(rel, 0) + " %</div><div class=\"klein\">" +
        (rel > 0.05 ? t("mehrEmpf") : rel < -0.05 ? t("deineStaerker") : t("gleich")) + "</div></div>";
    }
    $("dpsBanner").innerHTML = banner;

    function zeile(nm, fa, fb, va, vb, hoeherBesser, einheit, stellen) {
      return "<tr><td>" + nm + '</td><td class="zahl">' + fa + '</td><td class="zahl">' + fb + '</td><td class="zahl">' + diffHtml(va, vb, hoeherBesser, einheit, stellen) + "</td></tr>";
    }
    function textZeile(nm, fa, fb) { return "<tr><td>" + nm + '</td><td class="klein">' + fa + '</td><td class="klein">' + fb + "</td><td></td></tr>"; }
    function pct(x) { return x === undefined || x === null ? "–" : (x > 0 ? "+" : "") + fmt(x, 1) + " %"; }
    var pk = t("pkt");
    var A = a.leer ? { P: a.P, procs: {} } : a, B = b || { procs: {} };
    var rows = "<thead><tr><th>" + t("th_wert") + '</th><th class="zahl">' + t("th_deine") + '</th><th class="zahl">' + t("th_empf") + '</th><th class="zahl">' + t("th_diff") + "</th></tr></thead><tbody>";
    if (!istIndex) rows += zeile("<b>" + t("z_gesamt") + "</b>", A.gesamt === undefined || a.leer ? "–" : A.gesamt === null ? '<span class="unbekannt">' + t("unbekannt") + "</span>" : fmt(A.gesamt), B.gesamt !== undefined && B.gesamt !== null ? fmt(B.gesamt) : "–", a.leer ? null : A.gesamt, B.gesamt, true, "rel");
    rows += zeile(istIndex ? "<b>" + dpsName + "</b>" : t("z_eigenDps"), A.dps === undefined ? "–" : A.dps === null ? '<span class="unbekannt">' + t("unbekannt") + "</span>" : fmt(A.dps), B.dps !== undefined && B.dps !== null ? fmt(B.dps) : "–", A.dps, B.dps, true, "rel");
    rows += zeile(t("z_waffe"), A.waffe ? esc(name(A.waffe)) + " (" + t("stK", A.stufe) + ")" : "–", B.waffe ? esc(name(B.waffe)) + " (" + t("stK", B.stufe) + ")" + besitzBadge(B.waffe.k) : "–", null, null, true);
    if (importiert && E) {
      var fehltEmpf = SLOTS.filter(function (s) { return E.lo[s.id] && !besitzt(E.lo[s.id]); }).map(function (s) { return esc(name(nachKey[E.lo[s.id]])); });
      var hatEmpf = SLOTS.filter(function (s) { return E.lo[s.id] && besitzt(E.lo[s.id]); }).length;
      rows += textZeile(t("z_besitz"), "", t("besitzZeile", hatEmpf, SLOTS.filter(function (s) { return E.lo[s.id]; }).length) + (fehltEmpf.length ? "<br>" + t("besitzFehlt", fehltEmpf.join(", ")) : ""));
    }
    rows += zeile(t("z_grund"), A.grund !== undefined ? (A.grund === null ? '<span class="unbekannt">' + t("unbekannt") + "</span>" : fmt(A.grundMin) + "–" + fmt(A.grundMax)) : "–",
      B.grund !== undefined && B.grund !== null ? fmt(B.grundMin) + "–" + fmt(B.grundMax) : "–", A.grund, B.grund, true, "rel");
    rows += zeile(t("z_treffer"), fmt(A.treffer), fmt(B.treffer), A.treffer, B.treffer, true, "rel");
    if (!istIndex) rows += zeile(t("z_aps"), A.aps ? fmt(A.aps, 2) : (A.waffe ? '<span class="unbekannt">' + t("unbekannt") + "</span>" : "–"), B.aps ? fmt(B.aps, 2) : "–", A.aps, B.aps, true, "", 2);
    else rows += zeile(t("z_anzahl"), fmt(A.anzahl), fmt(B.anzahl), A.anzahl, B.anzahl, true, "");
    rows += zeile(t("z_tempo"), pct(A.tempoPct), pct(B.tempoPct), A.tempoPct, B.tempoPct, true, pk, 1);
    if (A.apsEff !== undefined && (Math.abs(A.apsEff - A.aps) > 1e-6 || (B.apsEff !== undefined && Math.abs(B.apsEff - B.aps) > 1e-6)))
      rows += zeile(t("z_apsEff"), fmt(A.apsEff, 2), B.apsEff !== undefined ? fmt(B.apsEff, 2) : "–", A.apsEff, B.apsEff, true, "", 2);
    function zieleText(x) { return x.ziele ? t("zieleText", x.ziele.k, x.N) + (x.ziele.q === "annahme" ? ' <span class="klein">(' + t("annahme") + ")</span>" : "") : "–"; }
    if ((A.N || 1) > 1) rows += textZeile(t("z_ziele"), zieleText(A), zieleText(B));
    function zeitText(x) {
      var z = [];
      if (x.rampe) z.push(t("zt_rampe", fmt(x.rampe.avg, 0), fmt(x.rampe.vollNach, 1)));
      (x.zeit || []).forEach(function (e) {
        var u = fmt(e[1] * 100, 0) + " %";
        if (e[0] === "ff") z.push(t("zt_ff", u));
        else if (e[0] === "wd") z.push(t("zt_wd", u));
        else if (e[0] === "ar") z.push(t("zt_ar", u, fmt(e[2], 1)));
        else if (e[0] === "gift") z.push(t("zt_gift", u, fmt(e[2], 1)));
        else if (e[0] === "wut") z.push(t("zt_wut", fmt(e[2], 1)));
        else if (e[0] === "art") z.push(t("zt_art", fmt(e[2], 1)));
        else if (e[0] === "stur") z.push(t("zt_stur", fmt(e[2], 1)));
      });
      if (x.eigenBrand) z.push(t("zt_brennt"));
      return z.join("<br>") || "–";
    }
    if ((A.zeit && (A.zeit.length || A.rampe)) || (B.zeit && (B.zeit.length || B.rampe)) || A.eigenBrand || B.eigenBrand)
      rows += textZeile(t("z_zeit", fmt(kampfSek(zustand.sit), 0)), zeitText(A), zeitText(B));
    if (A.dotDps || B.dotDps) rows += zeile(t("z_dot"), fmt(A.dotDps || 0), fmt(B.dotDps || 0), A.dotDps || 0, B.dotDps || 0, true, "rel");
    function manaText(x) {
      if (!x.mana) return "–";
      var s = x.mana.sek === Infinity ? t("manaDauerhaft") : t("manaSek", fmt(x.mana.sek, 1));
      if (x.mana.frei) s += ' <span class="klein">(' + t("manaFreiAn") + ")</span>";
      else if (x.sim && x.sim.leer !== null) s += ' <span class="warnung-text">' + t("manaLeer", fmt(x.sim.leer, 1), fmt(x.apsEff / x.aps * 100, 0)) + "</span>";
      return s + '<br><span class="klein">' + t("manaInfo", fmt(x.mana.kosten), fmt(x.mana.max), fmt(x.mana.regen, 1)) + "</span>";
    }
    if (A.mana || B.mana) rows += textZeile(t("z_mana"), manaText(A), manaText(B));
    rows += zeile(t("z_critC"), A.critC !== undefined ? fmt(A.critC, 1) + " %" : "–", B.critC !== undefined ? fmt(B.critC, 1) + " %" : "–", A.critC, B.critC, true, pk, 1);
    rows += zeile(t("z_critM"), A.critMult ? fmt(A.critMult, 2) + "×" : "–", B.critMult ? fmt(B.critMult, 2) + "×" : "–", A.critMult, B.critMult, true, "", 2);
    rows += zeile(t("z_kat", t("kat_" + zustand.kat)), pct(A.katPct), pct(B.katPct), A.katPct, B.katPct, true, pk, 1);
    if (!istIndex) {
      rows += zeile(t("z_all"), pct(A.allPct), pct(B.allPct), A.allPct, B.allPct, true, pk, 1);
      rows += zeile("&nbsp;&nbsp;" + t("z_aura"), pct(A.aura), pct(B.aura), A.aura, B.aura, true, pk, 1);
      if (zustand.sit.satt) rows += zeile("&nbsp;&nbsp;" + t("z_satt"), pct(A.satt), pct(B.satt), A.satt, B.satt, true, pk, 1);
      rows += zeile(t("z_tri"), pct(A.dreifach), pct(B.dreifach), A.dreifach, B.dreifach, true, pk, 1);
    }
    if (zustand.sit.boss) rows += zeile(t("z_boss"), pct(A.bossPct), pct(B.bossPct), A.bossPct, B.bossPct, true, pk, 1);
    if (zustand.sit.zielBrennt && !istIndex) rows += zeile(t("z_brenn"), pct(A.brennPct), pct(B.brennPct), A.brennPct, B.brennPct, true, pk, 1);
    if (!istIndex) {
      var omoA = A.procs && A.procs.omorothOffen ? "<br><span class='klein'>" + t("tornadoAus") + "</span>" : "";
      var omoB = B.procs && B.procs.omorothOffen ? "<br><span class='klein'>" + t("tornadoAus") + "</span>" : "";
      rows += zeile(t("z_seelen"), fmt(A.seelenDps) + omoA, fmt(B.seelenDps) + omoB, A.seelenDps, B.seelenDps, true, "rel");
      if ((A.N || 1) > 1) rows += zeile(t("z_proZiel"), A.proZiel ? fmt(A.proZiel) : "–", B.proZiel ? fmt(B.proZiel) : "–", A.proZiel, B.proZiel, true, "rel");
    }
    rows += textZeile(t("z_seelenListe"), seelenZusammenfassung(zustand.ex.seelen), E ? seelenZusammenfassung(E.ex.seelen) : "–");
    var opt = empfOptionen();
    var ta = talentZusammenfassung(zustand.ex.talente, zustand.ex.skills, true), tb = E ? talentZusammenfassung(E.ex.talente, opt.skills, true) : [];
    rows += textZeile(t("z_talente"), ta.join("<br>") || "–", tb.join("<br>") || "–");
    var ea = essenZusammenfassung(zustand.ex.essen), eb = E ? essenZusammenfassung(E.ex.essen) : [];
    rows += textZeile(t("z_essen"), ea.join("<br>") || "–", eb.join("<br>") || "–");
    var pa = petNachKey[zustand.ex.pet.k], pb = E && E.ex.pet ? petNachKey[E.ex.pet.k] : null;
    function petZelle(pe, ex) { var p = pe && petNachKey[pe.k]; if (!p) return "–"; return esc(name(p)) + " (" + t("stK", pe.lv || 10) + ")" + "<br>" + petBeschreibung(pe, vorbereiten(ex), zustand.sit).split("<br>").slice(1).join("<br>"); }
    rows += textZeile(t("z_pet"), petZelle(zustand.ex.pet, zustand.ex), E ? petZelle(E.ex.pet, E.ex) : "–");
    var psa = a.pet, psb = b ? b.pet : null;
    function petOhne(p) { return p && p.typ === "Buff" ? "<span class=\"klein\">" + t("petUnterst") + "</span>" : "–"; }
    rows += zeile(t("z_petDmg"), psa ? fmt(psa.schnitt) : petOhne(pa), psb ? fmt(psb.schnitt) : petOhne(pb), psa ? psa.schnitt : null, psb ? psb.schnitt : null, true, "rel");
    rows += zeile(t("z_petDps") + (istIndex ? " <span class='klein'>(" + t("z_petNichtIndex") + ")</span>" : ""), psa ? fmt(psa.dps) : petOhne(pa), psb ? fmt(psb.dps) : petOhne(pb), psa ? psa.dps : null, psb ? psb.dps : null, true, "rel");
    function setListe(r) {
      return r && r.sets && r.sets.length ? r.sets.map(function (s) { var set = D.sets[s.sk]; return esc(set ? set.name : s.sk) + " (" + t("teileX", s.n) + "): " + esc(s.v === null ? s.id : statText(s.id, s.v)); }).join("<br>") : "–";
    }
    rows += textZeile(t("z_sets"), setListe(a), setListe(b));
    rows += "</tbody>";
    $("vergleichTabelle").innerHTML = rows;
  }

  // ---------- Spielstand-Import ----------
  // Die Datei wird nur hier im Browser gelesen (FileReader). Nichts wird hochgeladen, nichts davon in den Browser-Speicher geschrieben.
  // Aufbau der Charakterdatei (…\Core Keeper\Steam\<id>\saves\<n>.json, Version 18):
  //   inventory[i] = { objectID, amount, variation }, inventoryObjectNames[i] = interner Name (= Schlüssel in items.js)
  //   Plätze 0–9 Schnellleiste, 10–49 Inventar, 50–85 Ausrüstung, ab 86 Beutel mit ihrem Inhalt.
  //   Ausrüstung: 51–57 angelegt (Helm, Halskette, Brust, Hose, Ring, Ring, Nebenhand), 58 Tasche, 69–75 und 76–82 die zwei
  //   gespeicherten Ausrüstungs-Sets, 83 Begleiter, 84 Laterne. Welches Set getragen wird, steht nicht in der Datei.
  //   variation = Aufwertungsstufe (bei Gerichten: zwei Zutaten-IDs), amount bei Begleitern = Erfahrung.
  var SP = window.CK_SPIELSTAND || null;
  var SPV_GETESTET = 18;
  var IMP_SAETZE = [[50, 58], [69, 75], [76, 82]];
  var IMP_AUSR = [50, 85];
  var IMP_SCHNELL = [0, 9];
  var IMP_MAX_BYTES = 20 * 1024 * 1024;

  function bereinigeJson(text) {
    // Das Spiel schreibt Infinity/NaN (kein gültiges JSON) – für den Import reicht null
    return String(text).replace(/^﻿/, "").replace(/([:\[,]\s*)-?(?:Infinity|NaN)(?=\s*[,\]}])/g, "$1null");
  }
  function stufeAusVariation(it, v) {
    var ref = it.dmg || null;
    if (!ref) (it.st || []).some(function (s) { if (s[1] && typeof s[1] === "object" && !Array.isArray(s[1])) { ref = s[1]; return true; } return false; });
    if (!ref || !ref.v) return it.l || 0;
    var min = ref.b, max = ref.b + ref.v.length - 1;
    if (typeof v !== "number" || !isFinite(v) || v <= 0) return min;
    return Math.max(min, Math.min(max, Math.round(v)));
  }
  // Stufe aus gesammelter Erfahrung (Kurve aus den Wiki-Daten, je Stufe abgerundet)
  function stufeAusEp(ep, grund, faktor, max) {
    var summe = 0, lv = 0;
    for (var n = 0; n < max; n++) { summe += Math.floor(grund * Math.pow(faktor, n)); if (ep >= summe) lv++; else break; }
    return lv;
  }
  function petStufeAusEp(ep) {
    var k = (SP && SP.begleiterStufen) || [200, 1.993, 10];
    return 1 + stufeAusEp(+ep || 0, k[0], k[1], k[2] - 1);
  }
  function gerichtAusVariation(nm, v) {
    if (!SP || typeof v !== "number" || v <= 0) return null;
    var a = SP.objekte[v & 0xFFFF], b = SP.objekte[(v >>> 16) & 0xFFFF];
    if (!zutatNachKey[a] && !zutatNachKey[b]) return null;
    return { a: zutatNachKey[a] ? a : null, b: zutatNachKey[b] ? b : null, q: /Epic$/.test(nm) ? "Epic" : /Rare$/.test(nm) ? "Rare" : "Common" };
  }

  // Liest den Text einer Charakterdatei. Ergebnis: { fehler: Textschlüssel } oder die Daten für den Rechner.
  function leseSpielstand(text) {
    var d;
    try { d = JSON.parse(bereinigeJson(text)); } catch (e) { return { fehler: "impKeinJson" }; }
    if (!d || typeof d !== "object" || Array.isArray(d)) return { fehler: "impKeinChar" };
    var inv = Array.isArray(d.inventory) ? d.inventory : null;
    if (!inv && !Array.isArray(d.skills)) return { fehler: "impKeinChar" };
    if (!SP) return { fehler: "impKeineTabelle" };
    inv = inv || [];
    var namen = Array.isArray(d.inventoryObjectNames) ? d.inventoryObjectNames : [];
    var R = { version: typeof d.version === "number" ? d.version : null, besitz: {}, saetze: [{}, {}, {}], saetzeFremd: [[], [], []], gemeinsam: {},
      schnell: [], alleWaffen: [], pet: null, skills: {}, talente: {}, seelen: {}, seelenAus: [], seelenAnzahl: 0, essen: [], essenOffen: [], aktivEssen: 0,
      gerichte: [], fehlt: [], anzahl: 0, ignoriert: 0, invLaenge: inv.length };
    function schluessel(i, e) {
      var n = typeof namen[i] === "string" ? namen[i] : "";
      if (n && (nachKey[n] || petNachKey[n] || zutatNachKey[n])) return n;
      var k = SP.objekte[e.objectID]; if (k) return k;
      if (SP.gekocht[e.objectID]) return SP.gekocht[e.objectID];
      return n || "#" + e.objectID;
    }
    function lesbar(k) { return String(k).replace(/([a-z])([A-Z])/g, "$1 $2"); }
    var eintraege = [], gerichtGesehen = {};
    inv.forEach(function (e, i) {
      if (!e || typeof e !== "object" || !e.objectID) return;
      var k = schluessel(i, e), it = nachKey[k];
      var ent = { i: i, k: k };
      eintraege.push(ent);
      R.anzahl++;
      if (it) {
        ent.lv = stufeAusVariation(it, e.variation);
        var b = R.besitz[k] || (R.besitz[k] = { n: 0, lv: 0 });
        b.n++; b.lv = Math.max(b.lv, ent.lv);
        if (it.c) R.alleWaffen.push({ k: k, lv: ent.lv, i: i });
      } else if (petNachKey[k]) {
        ent.lv = petStufeAusEp(e.amount);
        var bp = R.besitz[k] || (R.besitz[k] = { n: 0, lv: 0 });
        bp.n++; bp.lv = Math.max(bp.lv, ent.lv);
      } else if (/^Cooked/.test(k)) {
        var g = gerichtAusVariation(k, e.variation);
        if (g) { var gk = g.a + "|" + g.b + "|" + g.q; if (!gerichtGesehen[gk]) { gerichtGesehen[gk] = true; R.gerichte.push(g); } }
      } else R.ignoriert++;
    });
    function imBereich(ent, ber) { return ent.i >= ber[0] && ent.i <= ber[1]; }
    // Ausrüstungs-Sets: Teile nach ihrer Art auf die Plätze verteilen
    IMP_SAETZE.forEach(function (ber, si) {
      var satz = R.saetze[si];
      eintraege.forEach(function (ent) {
        if (!imBereich(ent, ber)) return;
        var it = nachKey[ent.k];
        if (!it) { if (!petNachKey[ent.k]) R.saetzeFremd[si].push(lesbar(ent.k)); return; }
        if (!it.s || it.s === "bag" || it.s === "lantern") return;
        var slot = it.s === "ring" ? (satz.ring1 ? "ring2" : "ring1") : it.s;
        if (!satz[slot]) satz[slot] = { k: ent.k, lv: ent.lv };
      });
    });
    eintraege.forEach(function (ent) {
      if (!imBereich(ent, IMP_AUSR)) return;
      var it = nachKey[ent.k];
      if (it && (it.s === "bag" || it.s === "lantern") && !R.gemeinsam[it.s]) R.gemeinsam[it.s] = { k: ent.k, lv: ent.lv };
      else if (petNachKey[ent.k] && !R.pet) R.pet = { k: ent.k, lv: ent.lv };
      else if (!it && !petNachKey[ent.k] && /^Pet/.test(ent.k) && !R.pet) R.fehlt.push(["impPetUnbek", lesbar(ent.k)]);
    });
    R.schnell = R.alleWaffen.filter(function (w) { return imBereich(w, IMP_SCHNELL); });
    // Fähigkeiten und Talente
    (Array.isArray(d.skills) ? d.skills : []).forEach(function (s) {
      var def = s && SP.skills[s.skillID];
      if (!def || !skillNachKey[def[0]]) { R.fehlt.push(["impSkillUnbek", s ? s.skillID : "?"]); return; }
      R.skills[def[0]] = stufeAusEp(+s.value || 0, def[1], def[2], def[3]);
    });
    (Array.isArray(d.skillTalentTreeDatas) ? d.skillTalentTreeDatas : []).forEach(function (tr) {
      var def = tr && SP.skills[tr.skillTreeID];
      if (!def || !skillNachKey[def[0]] || !Array.isArray(tr.points)) { R.fehlt.push(["impBaumUnbek", tr ? tr.skillTreeID : "?"]); return; }
      var arr = [0, 0, 0, 0, 0, 0, 0, 0];
      tr.points.forEach(function (p, i) { if (i < 8) arr[i] = Math.max(0, Math.min(5, Math.round(+p || 0))); });
      R.talente[def[0]] = arr;
    });
    // Seelen (abgeschaltete Seelenkräfte zählen nicht)
    var aus = {};
    (Array.isArray(d.disabledSoulPowers) ? d.disabledSoulPowers : []).forEach(function (n) { aus[n] = true; });
    (Array.isArray(d.collectedSouls) ? d.collectedSouls : []).forEach(function (n) {
      var s = SEELEN.filter(function (x) { return x.nr === n; })[0];
      if (!s) { R.fehlt.push(["impSeeleUnbek", n]); return; }
      R.seelenAnzahl++;
      if (aus[n]) R.seelenAus.push(s.k); else R.seelen[s.k] = true;
    });
    // Aktive Essens-Effekte: zeitlich begrenzte Effekte in conditionsList, die ein Gericht geben kann.
    // Welches Gericht sie gab, steht nicht in der Datei – wir suchen passende Gerichte im Inventar.
    var essensEffekt = {};
    (D.zutaten || []).forEach(function (z) { z.cc.forEach(function (c) { if (c[2]) essensEffekt[c[0]] = true; }); });
    var offen = {};
    (Array.isArray(d.conditionsList) ? d.conditionsList : []).forEach(function (c) {
      var nm = c && SP.bedingungen[c.Id];
      if (!nm || !essensEffekt[nm]) return;
      if (!(typeof c.Duration === "number" && c.Duration > 0)) return; // 0/-1 = dauerhaft, kein Essen
      offen[nm] = true; R.aktivEssen++;
    });
    for (var r = 0; r < 3 && Object.keys(offen).length; r++) {
      var best = null, bestN = 0;
      R.gerichte.forEach(function (g) {
        var w = gerichtWirkung(g); if (!w) return;
        var n = Object.keys(w.eff).filter(function (id) { return offen[id]; }).length;
        if (n > bestN) { bestN = n; best = g; }
      });
      if (!best) break;
      R.essen.push({ a: best.a, b: best.b, q: best.q });
      Object.keys(gerichtWirkung(best).eff).forEach(function (id) { delete offen[id]; });
    }
    R.essenOffen = Object.keys(offen);
    if (!R.anzahl && !Object.keys(R.skills).length) return { fehler: "impLeer" };
    return R;
  }

  // Beste Waffe aus der Schnellleiste (das Spiel speichert nicht, welche gerade in der Hand ist)
  function waehleImportWaffe(R, lo) {
    var liste = R.schnell.length ? R.schnell : R.alleWaffen;
    if (!liste.length) return null;
    var P = vorbereiten(zustand.ex);
    function dps(w) { var l = kopie(lo); l.weapon = w.k; l._lv = l._lv || {}; l._lv.weapon = w.lv; return kern(gearSumme(l, zustand.stufe), P, nachKey[w.k].c, zustand.stufe, zustand.sit).dps || 0; }
    var passend = liste.filter(function (w) { return nachKey[w.k].c === zustand.kat; });
    var aus = passend.length ? passend : liste;
    var best = null, bestD = -1;
    aus.forEach(function (w) { var d = dps(w); if (d > bestD) { bestD = d; best = w; } });
    return best;
  }

  function wendeSatzAn(si) {
    var R = importiert; if (!R) return;
    R.satzNr = si;
    var lo = { _lv: {} };
    var satz = R.saetze[si] || {};
    GEAR_SLOTS.forEach(function (s) {
      var e = (s.id === "bag" || s.id === "lantern") ? R.gemeinsam[s.id] : satz[s.id];
      if (e) { lo[s.id] = e.k; lo._lv[s.id] = e.lv; }
    });
    var w = waehleImportWaffe(R, lo);
    R.waffeKatGewechselt = false;
    if (w) {
      lo.weapon = w.k; lo._lv.weapon = w.lv;
      var c = nachKey[w.k].c;
      if (c && c !== zustand.kat) { zustand.kat = c; $("kategorie").value = c; R.waffeKatGewechselt = true; }
    }
    R.waffe = w;
    zustand.eigene = lo;
  }

  function wendeImportAn(R, dateiName) {
    if (!importiert) vorImport = { eigene: kopie(zustand.eigene), ex: kopie(zustand.ex) };
    importZaehler++;
    R.nr = importZaehler;
    R.datei = dateiName || "";
    importiert = R;
    var ex = leereExtras();
    (D.faehigkeiten || []).forEach(function (s) { ex.skills[s.k] = R.skills[s.k] || 0; });
    ex.talente = R.talente;
    ex.seelen = R.seelen;
    var es = R.essen.slice(0, 3); while (es.length < 3) es.push({ q: "Common" });
    ex.essen = es;
    ex.pet = R.pet ? { k: R.pet.k, lv: R.pet.lv, tal: [] } : { k: "", lv: 10, tal: [] };
    zustand.ex = ex;
    var satzNr = 0;
    if (!Object.keys(R.saetze[0]).length) { for (var i = 1; i < R.saetze.length; i++) if (Object.keys(R.saetze[i]).length) { satzNr = i; break; } }
    wendeSatzAn(satzNr);
    empfCache = {};
    renderAlles();
    aktualisiere(true);
  }

  function entferneImport() {
    if (!importiert) return;
    if (vorImport) { zustand.eigene = vorImport.eigene; zustand.ex = vorImport.ex; }
    importiert = null; vorImport = null; empfCache = {};
    picker.nurBesitz = false;
    $("importMeldung").innerHTML = "";
    renderAlles();
    aktualisiere(true);
  }

  function effektName(id) {
    var c = D.bedingungen[id]; if (!c) return id;
    var txt = (sprache === "de" && c.td) ? c.td : c.t;
    return String(txt || id).replace(/%s\s*%%|%s\s*%|%s/g, "").replace(/\s+/g, " ").trim() || id;
  }
  function zeigeImportFehler(schl, extra) {
    $("importMeldung").innerHTML = '<div class="import-fehler" role="alert">' + esc(t(schl)) + (extra ? " " + esc(extra) : "") + "</div>";
  }

  function ladeDatei(datei) {
    if (!datei) return;
    if (datei.size > IMP_MAX_BYTES) { zeigeImportFehler("impZuGross"); return; }
    var fr = new FileReader();
    fr.onerror = function () { zeigeImportFehler("impLesefehler"); };
    fr.onload = function () {
      var R;
      try { R = leseSpielstand(fr.result); } catch (e) { R = { fehler: "impKeinChar" }; }
      if (R.fehler) { zeigeImportFehler(R.fehler); return; }
      wendeImportAn(R, datei.name);
    };
    fr.readAsText(datei);
  }


  // ---------- Spielstand merken (Chrome/Edge: File System Access API) ----------
  // Gespeichert wird nur der Datei- bzw. Ordner-Verweis (FileSystemHandle) in IndexedDB, nie der Inhalt des Spielstands.
  // Firefox/Safari haben die API nicht: dort bleibt es bei Dateiauswahl und Ziehen.
  var PFAD_STEAM = "%USERPROFILE%\\AppData\\LocalLow\\Pugstorm\\Core Keeper\\Steam";
  var PICKER_ID = "ck-spielstand";
  var IDB_NAME = "ck-rechner-griffe", IDB_STORE = "griffe", IDB_KEY = "spielstand";
  var gemerkt = null; // { handle, art: "datei" | "ordner", datei }
  function hatDateiApi() { return typeof window.showOpenFilePicker === "function"; }
  function hatOrdnerApi() { return typeof window.showDirectoryPicker === "function"; }
  function idbOeffnen() {
    return new Promise(function (ok, nein) {
      try {
        var rq = window.indexedDB.open(IDB_NAME, 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore(IDB_STORE); };
        rq.onsuccess = function () { ok(rq.result); };
        rq.onerror = function () { nein(rq.error); };
      } catch (e) { nein(e); }
    });
  }
  function idbTun(modus, fn) {
    return idbOeffnen().then(function (db) {
      return new Promise(function (ok, nein) {
        try {
          var tx = db.transaction(IDB_STORE, modus), st = tx.objectStore(IDB_STORE), rq = fn(st);
          tx.oncomplete = function () { db.close(); ok(rq && rq.result); };
          tx.onerror = tx.onabort = function () { db.close(); nein(tx.error); };
        } catch (e) { db.close(); nein(e); }
      });
    }).catch(function () { return null; });
  }
  function idbHole() { return idbTun("readonly", function (st) { return st.get(IDB_KEY); }); }
  function idbSetze(wert) { return idbTun("readwrite", function (st) { return st.put(wert, IDB_KEY); }); }
  function idbLoesche() { return idbTun("readwrite", function (st) { return st.delete(IDB_KEY); }); }

  function merke(handle, art, datei) {
    gemerkt = { handle: handle, art: art, datei: datei };
    try { idbSetze({ handle: handle, art: art, datei: datei }); } catch (e) { /* nur für diese Sitzung */ }
    zeigeGemerkt();
  }
  function vergiss() {
    gemerkt = null;
    try { idbLoesche(); } catch (e) { }
    zeigeGemerkt();
  }
  function zeigeGemerkt() {
    var box = $("importGemerkt"); if (!box) return;
    box.hidden = !gemerkt;
    if (gemerkt) $("importNeu").textContent = t("btnNeuLaden", gemerkt.datei || "");
    $("ordnerKnopf").hidden = !hatOrdnerApi();
    $("impDatenschutzText").textContent = t(hatDateiApi() ? "impDatenschutzGriff" : "impDatenschutz");
  }
  function istAbbruch(e) { return e && (e.name === "AbortError"); }
  function dateiAusHandle(h) {
    return h.getFile().then(function (f) { ladeDatei(f); return f; });
  }
  function erlaubnis(h) {
    // Nach dem Neuladen der Seite fragt der Browser einmal nach (Klick ist eine Nutzeraktion, das reicht)
    if (!h.queryPermission) return Promise.resolve(true);
    return h.queryPermission({ mode: "read" }).then(function (p) {
      if (p === "granted") return true;
      return h.requestPermission({ mode: "read" }).then(function (q) { return q === "granted"; });
    });
  }
  function neuLaden() {
    if (!gemerkt) return;
    var g = gemerkt;
    erlaubnis(g.handle).then(function (ok) {
      if (!ok) { zeigeImportFehler("impKeineErlaubnis"); return null; }
      if (g.art === "ordner") return g.handle.getFileHandle(g.datei).then(dateiAusHandle);
      return dateiAusHandle(g.handle);
    }).catch(function (e) {
      if (istAbbruch(e)) return;
      zeigeImportFehler(e && e.name === "NotFoundError" ? "impNichtMehrDa" : "impLesefehler", g.datei || "");
    });
  }
  function dateiWaehlen() {
    if (!hatDateiApi()) { $("importDatei").click(); return; }
    var opts = { id: PICKER_ID, multiple: false, types: [{ description: "Core Keeper", accept: { "application/json": [".json"], "application/octet-stream": [".pugbackup"] } }] };
    var p;
    try { p = window.showOpenFilePicker(opts); } catch (e) { $("importDatei").click(); return; }
    p.then(function (hs) {
      var h = hs && hs[0]; if (!h) return;
      return h.getFile().then(function (f) { merke(h, "datei", f.name); ladeDatei(f); });
    }).catch(function (e) {
      if (istAbbruch(e)) return;
      $("importDatei").click(); // z. B. Sicherheitsfehler: normale Dateiauswahl
    });
  }

  // Name des Charakters (Unity FixedString32Bytes: utf8LengthInBytes + bytes.offset0000.byte0000… und bytes.byte0016…)
  function charName(j) {
    function ausFeld(n) {
      if (!n || typeof n !== "object" || !n.bytes) return "";
      var len = +n.utf8LengthInBytes || 0; if (len <= 0) return "";
      var b = [];
      (function sammle(o) {
        Object.keys(o).forEach(function (k) {
          var v = o[k];
          if (v && typeof v === "object") sammle(v);
          else { var m = /^byte(\d+)$/.exec(k); if (m) b[+m[1]] = (+v) & 255; }
        });
      })(n.bytes);
      var arr = new Uint8Array(len);
      for (var i = 0; i < len; i++) arr[i] = b[i] || 0;
      try { return new TextDecoder("utf-8").decode(arr).replace(/[\u0000-\u001f]/g, "").trim(); }
      catch (e) { return String.fromCharCode.apply(null, Array.prototype.slice.call(arr)); }
    }
    return ausFeld(j && j.characterCustomizationNew && j.characterCustomizationNew.name) ||
      ausFeld(j && j.characterCustomization && j.characterCustomization.name) || "";
  }
  function charKurzinfo(text) {
    var j; try { j = JSON.parse(bereinigeJson(text)); } catch (e) { return null; }
    if (!j || typeof j !== "object" || !Array.isArray(j.inventory)) return null;
    return { name: charName(j) };
  }
  // Im gewählten Ordner die Charakterdateien finden: saves selbst, der Steam-ID-Ordner oder der Steam-Ordner
  function istCharDatei(n) { return /^\d+\.json$/i.test(n); }
  function eintraege(dir) {
    var liste = [];
    var it = dir.values();
    function weiter() {
      return it.next().then(function (r) { if (r.done) return liste; liste.push(r.value); return weiter(); });
    }
    return weiter();
  }
  function findeSaves(dir, tiefe) {
    return eintraege(dir).then(function (es) {
      if (es.some(function (e) { return e.kind === "file" && istCharDatei(e.name); })) return { dir: dir, dateien: es.filter(function (e) { return e.kind === "file" && istCharDatei(e.name); }) };
      var saves = es.filter(function (e) { return e.kind === "directory" && e.name.toLowerCase() === "saves"; })[0];
      if (saves) return findeSaves(saves, tiefe + 1);
      if (tiefe > 0) return null;
      var unter = es.filter(function (e) { return e.kind === "directory"; });
      return unter.reduce(function (p, u) {
        return p.then(function (gef) { return gef || findeSaves(u, tiefe + 1); });
      }, Promise.resolve(null));
    });
  }
  function ordnerWaehlen() {
    if (!hatOrdnerApi()) return;
    var p;
    try { p = window.showDirectoryPicker({ id: PICKER_ID, mode: "read" }); } catch (e) { return; }
    p.then(function (dir) {
      $("charWahl").innerHTML = '<p class="klein">' + t("impSuche") + "</p>";
      return findeSaves(dir, 0).then(function (gef) {
        if (!gef || !gef.dateien.length) { $("charWahl").innerHTML = ""; zeigeImportFehler("impKeineChars"); return; }
        gef.dateien.sort(function (a, b) { return parseInt(a.name, 10) - parseInt(b.name, 10); });
        return Promise.all(gef.dateien.map(function (h) {
          return h.getFile().then(function (f) {
            if (f.size > IMP_MAX_BYTES) return { h: h, f: f, info: null };
            return f.text().then(function (txt) { return { h: h, f: f, info: charKurzinfo(txt) }; });
          }).catch(function () { return { h: h, f: null, info: null }; });
        })).then(function (chars) {
          chars = chars.filter(function (c) { return c.f && c.info; });
          if (!chars.length) { $("charWahl").innerHTML = ""; zeigeImportFehler("impKeineChars"); return; }
          if (chars.length === 1) { $("charWahl").innerHTML = ""; merke(gef.dir, "ordner", chars[0].h.name); ladeDatei(chars[0].f); return; }
          zeigeCharWahl(gef.dir, chars);
        });
      });
    }).catch(function (e) {
      if (istAbbruch(e)) return;
      $("charWahl").innerHTML = "";
      zeigeImportFehler("impOrdnerFehler");
    });
  }
  function zeigeCharWahl(dir, chars) {
    var h = '<div class="char-wahl"><b>' + t("impCharWahl", chars.length) + "</b><div class='char-liste'>";
    chars.forEach(function (c, i) {
      var nr = parseInt(c.h.name, 10);
      h += '<button type="button" class="knopf leise" data-char="' + i + '">' + esc(c.info.name || t("impCharOhneName", nr + 1)) +
        ' <span class="klein">(' + esc(c.h.name) + ")</span></button>";
    });
    h += "</div></div>";
    $("charWahl").innerHTML = h;
    alle("[data-char]").forEach(function (b) {
      b.addEventListener("click", function () {
        var c = chars[+b.getAttribute("data-char")];
        merke(dir, "ordner", c.h.name);
        alle("[data-char]").forEach(function (x) { x.classList.toggle("aktiv", x === b); });
        ladeDatei(c.f);
      });
    });
  }
  function pfadKopieren() {
    var meld = $("pfadMeldung");
    function gut() { meld.textContent = t("impKopiert"); setTimeout(function () { meld.textContent = ""; }, 4000); }
    function alt() {
      try {
        var ta = document.createElement("textarea");
        ta.value = PFAD_STEAM; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand("copy"); document.body.removeChild(ta);
        if (ok) gut(); else meld.textContent = t("impNichtKopiert");
      } catch (e) { meld.textContent = t("impNichtKopiert"); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PFAD_STEAM).then(gut, alt);
      else alt();
    } catch (e) { alt(); }
  }
  function gemerktEvents() {
    $("pfadText").textContent = PFAD_STEAM;
    $("pfadKopieren").addEventListener("click", pfadKopieren);
    $("importNeu").addEventListener("click", neuLaden);
    $("importVergessen").addEventListener("click", vergiss);
    $("ordnerKnopf").addEventListener("click", ordnerWaehlen);
    zeigeGemerkt();
    if (hatDateiApi()) idbHole().then(function (r) { if (r && r.handle && !gemerkt) { gemerkt = r; zeigeGemerkt(); } });
  }

  function importZusammenfassung() {
    var R = importiert, box = $("importMeldung");
    if (!box) return;
    if (!R) { if (!box.querySelector(".import-fehler")) box.innerHTML = ""; return; }
    var h = '<div class="import-box">';
    h += '<div class="import-kopf"><b>' + t("impGeladen", esc(R.datei)) + "</b>" +
      '<button type="button" class="knopf leise" id="importWeg">' + t("impEntfernen") + "</button></div>";
    if (R.version !== null && R.version !== SPV_GETESTET) h += '<p class="warnung">' + t(R.version < SPV_GETESTET ? "impAlt" : "impNeu", R.version, SPV_GETESTET) + "</p>";
    if (R.version === null) h += '<p class="warnung">' + t("impOhneVersion", SPV_GETESTET) + "</p>";
    if (R.invLaenge && R.invLaenge <= IMP_AUSR[1]) h += '<p class="warnung">' + t("impKurzesInventar") + "</p>";
    var z = [];
    // Ausrüstung
    var teile = SLOTS.filter(function (s) { return zustand.eigene[s.id]; }).map(function (s) {
      var k = zustand.eigene[s.id]; return esc(name(nachKey[k])) + " (" + t("stK", (zustand.eigene._lv && zustand.eigene._lv[s.id]) || itemStufe(nachKey[k], zustand.stufe)) + ")";
    });
    var satzKnoepfe = R.saetze.map(function (s, i) {
      var leer = !Object.keys(s).length;
      return '<button type="button" class="' + (i === R.satzNr ? "aktiv" : "") + '" data-imp-satz="' + i + '"' + (leer ? " disabled" : "") + ">" + t("impSatz", i + 1) + "</button>";
    }).join("");
    z.push("<li><b>" + t("impAusr") + ":</b> " + (teile.join(", ") || "–") +
      '<div class="import-saetze"><span class="umschalter">' + satzKnoepfe + '</span> <span class="klein">' + t("impSatzHinweis") + "</span></div>" +
      (R.waffe ? '<span class="klein">' + t(R.schnell.length ? "impWaffeSchnell" : "impWaffeInv") + (R.waffeKatGewechselt ? " " + t("impKatGewechselt", t("kat_" + zustand.kat)) : "") + "</span>" : '<span class="klein">' + t("impKeineWaffe") + "</span>") + "</li>");
    // Fähigkeiten und Talente
    var sk = (D.faehigkeiten || []).filter(function (s) { return R.skills[s.k] !== undefined; });
    z.push("<li><b>" + t("impSkills", sk.length) + ":</b> " + sk.map(function (s) { return esc(name(s)) + " " + R.skills[s.k]; }).join(", ") + "</li>");
    var tb = (D.faehigkeiten || []).filter(function (s) { return R.talente[s.k]; }).map(function (s) {
      return esc(name(s)) + " " + R.talente[s.k].reduce(function (a, b) { return a + b; }, 0);
    });
    z.push("<li><b>" + t("impTalente", tb.length) + ":</b> " + (tb.join(", ") || "–") + "</li>");
    // Seelen
    var sAn = SEELEN.filter(function (s) { return R.seelen[s.k]; }).map(function (s) { return esc(name(s)); });
    z.push("<li><b>" + t("impSeelen", sAn.length, SEELEN.length) + ":</b> " + (sAn.join(", ") || t("keineSeele")) +
      (R.seelenAus.length ? ' <span class="klein">' + t("impSeelenAus", R.seelenAus.map(function (k) { return esc(name(SEELEN.filter(function (s) { return s.k === k; })[0])); }).join(", ")) + "</span>" : "") + "</li>");
    // Essen
    var ez = essenZusammenfassung(R.essen);
    z.push("<li><b>" + t("impEssen") + ":</b> " + (ez.length ? ez.join("; ") : '<span class="klein">' + t(R.aktivEssen ? "impEssenNichtGefunden" : "impKeinEssen") + "</span>") + "</li>");
    // Begleiter
    var pet = R.pet && petNachKey[R.pet.k];
    z.push("<li><b>" + t("impPet") + ":</b> " + (pet ? esc(name(pet)) + " (" + t("stK", R.pet.lv) + ') <span class="klein">' + t("impPetTalente") + "</span>" : '<span class="klein">' + t("impKeinPet") + "</span>") + "</li>");
    // Inventar
    var nBesitz = Object.keys(R.besitz).filter(function (k) { return nachKey[k]; }).length;
    z.push("<li><b>" + t("impInventar") + ":</b> " + t("impInventarText", nBesitz, R.gerichte.length, R.ignoriert) + "</li>");
    h += "<ul class='import-liste'>" + z.join("") + "</ul>";
    // Nicht zugeordnet
    var fehlt = R.fehlt.map(function (f) { return esc(t.apply(null, f)); });
    (R.saetzeFremd[R.satzNr] || []).forEach(function (n) { fehlt.push(esc(t("impTeilUnbek", n))); });
    if (R.essenOffen.length) fehlt.push(esc(t("impEssenOffen", R.essenOffen.map(effektName).join(", "))));
    fehlt.push(esc(t("impPetTalenteFehlt")));
    h += '<p class="klein"><b>' + t("impNichtZugeordnet") + ":</b> " + fehlt.join(" · ") + "</p>";
    h += '<p class="klein">' + t("impNichtGespeichert") + "</p>";
    h += "</div>";
    box.innerHTML = h;
    $("importWeg").addEventListener("click", entferneImport);
    alle("[data-imp-satz]").forEach(function (b) {
      b.addEventListener("click", function () { wendeSatzAn(+b.getAttribute("data-imp-satz")); renderAlles(); aktualisiere(false); });
    });
  }

  function importEvents() {
    $("importKnopf").addEventListener("click", dateiWaehlen);
    gemerktEvents();
    $("importDatei").addEventListener("change", function () { ladeDatei(this.files && this.files[0]); this.value = ""; });
    var tiefe = 0;
    function istDatei(e) { var ty = e.dataTransfer && e.dataTransfer.types; return ty && Array.prototype.indexOf.call(ty, "Files") >= 0; }
    document.addEventListener("dragenter", function (e) { if (!istDatei(e)) return; e.preventDefault(); tiefe++; document.body.classList.add("ziehen"); });
    document.addEventListener("dragover", function (e) { if (!istDatei(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; });
    document.addEventListener("dragleave", function (e) { if (!istDatei(e)) return; tiefe = Math.max(0, tiefe - 1); if (!tiefe) document.body.classList.remove("ziehen"); });
    document.addEventListener("drop", function (e) {
      if (!istDatei(e)) return;
      e.preventDefault(); tiefe = 0; document.body.classList.remove("ziehen");
      var f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) ladeDatei(f);
    });
    $("empfInv").checked = !!zustand.opt.nurInv;
    $("empfInv").addEventListener("change", function () { zustand.opt.nurInv = this.checked; speichern(); zeigeInvHinweis(); aktualisiere(true); });
  }
  function zeigeInvHinweis() {
    var el = $("empfInvHinweis"); if (!el) return;
    el.textContent = zustand.opt.nurInv ? (importiert ? t("empfInvAn") : t("empfInvOhne")) : "";
  }

  // ---------- Gegenüberstellung: Bewegungsgeschwindigkeit ----------
  function zeigeTempoVergleich() {
    var E = zustand.empf;
    var Ga = gearSumme(zustand.eigene, zustand.stufe), Gb = E ? gearSumme(E.lo, zustand.stufe) : null;
    var a = tempoTeile(Ga, zustand.ex, zustand.sit), b = E ? tempoTeile(Gb, E.ex, zustand.sit) : null;
    function pct(x) { return x === undefined || x === null ? "–" : (x > 0 ? "+" : "") + fmt(x, 1) + " %"; }
    function mal(r) { return r ? fmt(r.mult, 3) + "×" : "–"; }
    var banner = '<div class="dps-box"><div class="titel">' + t("tempoDeine") + '</div><div class="wert">' + pct(a.gesamt) + '</div><div class="klein">' + t("tempoMal", mal(a)) + "</div></div>";
    banner += '<div class="dps-box"><div class="titel">' + t("tempoEmpf") + '</div><div class="wert">' + (b ? pct(b.gesamt) : "–") + '</div><div class="klein">' + (b ? t("tempoMal", mal(b)) : "") + "</div></div>";
    if (b) {
      var d = b.gesamt - a.gesamt, cls = d > 0.05 ? "gut" : d < -0.05 ? "schlecht" : "";
      banner += '<div class="dps-box diff ' + cls + '"><div class="titel">' + t("unterschied") + '</div><div class="wert">' + (d > 0 ? "+" : "") + fmt(d, 1) + t("pkt") + '</div><div class="klein">' +
        (d > 0.05 ? t("tempoMehrEmpf") : d < -0.05 ? t("tempoDeineStaerker") : t("gleich")) + "</div></div>";
    }
    $("dpsBanner").innerHTML = banner;
    var pk = t("pkt");
    function zeile(nm, va, vb, einheit) {
      return "<tr><td>" + nm + '</td><td class="zahl">' + (einheit === "x" ? mal(va) : pct(va)) + '</td><td class="zahl">' + (vb === null ? "–" : einheit === "x" ? mal(vb) : pct(vb)) + '</td><td class="zahl">' +
        (vb === null ? "" : diffHtml(einheit === "x" ? va.mult : va, einheit === "x" ? vb.mult : vb, true, einheit === "x" ? "" : pk, einheit === "x" ? 3 : 1)) + "</td></tr>";
    }
    function textZeile(nm, fa, fb) { return "<tr><td>" + nm + '</td><td class="klein">' + fa + '</td><td class="klein">' + fb + "</td><td></td></tr>"; }
    function teil(k) { return b ? b[k] : null; }
    var rows = "<thead><tr><th>" + t("th_wert") + '</th><th class="zahl">' + t("th_deine") + '</th><th class="zahl">' + t("th_empf") + '</th><th class="zahl">' + t("th_diff") + "</th></tr></thead><tbody>";
    rows += zeile("<b>" + t("tz_gesamt") + "</b>", a.gesamt, teil("gesamt"));
    rows += zeile(t("tz_mult"), a, b, "x");
    rows += zeile(t("tz_ausr"), a.ausr, teil("ausr"));
    rows += zeile(t("tz_sets"), a.sets, teil("sets"));
    rows += zeile(t("tz_skill"), a.skill, teil("skill"));
    rows += zeile(t("tz_talente"), a.talente, teil("talente"));
    rows += zeile(t("tz_essen"), a.essen, teil("essen"));
    rows += zeile(t("tz_pet"), a.pet, teil("pet"));
    function teileListe(lo) {
      var z = [];
      SLOTS.forEach(function (s) {
        var k = lo && lo[s.id]; if (!k || !nachKey[k]) return;
        var it = nachKey[k], lv = slotStufe(lo, s.id, k, zustand.stufe), v = 0;
        (it.st || []).forEach(function (x) { if (TEMPO_IDS[x[0]] && tempoBedingt(x[0], zustand.sit)) v += wertBei(x[1], lv) || 0; });
        if (v) z.push(esc(name(it)) + " " + pct(v) + besitzBadge(k));
      });
      return z.join("<br>") || "–";
    }
    rows += textZeile(t("tz_teile"), teileListe(zustand.eigene), E ? teileListe(E.lo) : "–");
    function setListe(G) {
      var z = (G.sets || []).filter(function (s) { return TEMPO_IDS[s.id]; }).map(function (s) {
        var set = D.sets[s.sk]; return esc(set ? set.name : s.sk) + " (" + t("teileX", s.n) + "): " + esc(statText(s.id, s.v)) + (tempoBedingt(s.id, zustand.sit) ? "" : " <i>(" + t("tempoBedingtAus") + ")</i>");
      });
      return z.join("<br>") || "–";
    }
    rows += textZeile(t("z_sets"), setListe(Ga), Gb ? setListe(Gb) : "–");
    var opt = empfOptionen();
    var ta = talentZusammenfassung(zustand.ex.talente, zustand.ex.skills, false), tb = E ? talentZusammenfassung(E.ex.talente, opt.skills, false) : [];
    rows += textZeile(t("z_talente"), ta.join("<br>") || "–", tb.join("<br>") || "–");
    var ea = essenZusammenfassung(zustand.ex.essen), eb = E ? essenZusammenfassung(E.ex.essen) : [];
    rows += textZeile(t("z_essen"), ea.join("<br>") || "–", eb.join("<br>") || "–");
    function petZelle(pe, ex) { var p = pe && petNachKey[pe.k]; if (!p) return "–"; return esc(name(p)) + " (" + t("stK", pe.lv || 10) + ")<br>" + petBeschreibung(pe, vorbereiten(ex), zustand.sit).split("<br>").slice(1).join("<br>"); }
    rows += textZeile(t("z_pet"), petZelle(zustand.ex.pet, zustand.ex), E ? petZelle(E.ex.pet, E.ex) : "–");
    rows += textZeile(t("z_seelenListe"), t("tempoSeelen"), t("tempoSeelen"));
    rows += textZeile(t("tz_grenze"), t("tempoGrenze"), "");
    rows += "</tbody>";
    $("vergleichTabelle").innerHTML = rows;
  }

  // ---------- Aktualisieren ----------
  var empfCache = {};
  var rechnetGerade = false, nochmal = false;
  function empfSchluessel() {
    var o = empfOptionen();
    return [zustand.kat, zustand.stufe, JSON.stringify(zustand.sit), JSON.stringify(o)].join("|");
  }
  function zeigeAlles() {
    document.body.classList.toggle("ziel-tempo", zustand.ziel === "tempo");
    $("empfKat").textContent = zustand.ziel === "tempo" ? t("empfFuerTempo", zustand.stufe ? t("stufeX", zustand.stufe) : t("grundstufe")) : t("empfFuer", t("kat_" + zustand.kat), zustand.stufe ? t("stufeX", zustand.stufe) : t("grundstufe"));
    $("empfHinweis").textContent = zustand.ziel === "tempo" ? t("empfHinweisTempo") : zustand.kat === "summon" ? t("empfHinweisSummon") : t("empfHinweis");
    zeigeEmpf();
    zeigeEigeneSlots();
    zeigePetInfo();
    zeigeVergleich();
  }
  function aktualisiere(neuEmpfehlen) {
    var sk = empfSchluessel();
    if (empfCache[sk]) { zustand.empf = empfCache[sk]; $("empfStatus").textContent = ""; zeigeAlles(); return; }
    if (!neuEmpfehlen && zustand.empf) { zeigeAlles(); return; }
    if (rechnetGerade) { nochmal = true; return; }
    rechnetGerade = true;
    $("empfStatus").textContent = t("berechne");
    document.body.classList.add("rechnet");
    zeigeAlles();
    setTimeout(function () {
      try {
        var o = empfOptionen(), skJetzt = empfSchluessel();
        empfCache[skJetzt] = empfehleAlles(zustand.kat, zustand.stufe, kopie(zustand.sit), o);
        zustand.empf = empfCache[skJetzt];
        $("empfStatus").textContent = zustand.empf ? "" : t(o.inv ? "keineWaffeInv" : "keineWaffeKat");
      } finally {
        rechnetGerade = false;
        document.body.classList.remove("rechnet");
      }
      zeigeAlles();
      if (nochmal || !(empfSchluessel() in empfCache)) { nochmal = false; aktualisiere(true); }
    }, 30);
  }

  // ---------- Liste ----------
  var listeSort = { feld: "l", auf: false };
  function syncListeLate() { if ($("listeLate")) $("listeLate").checked = zustand.nurLate; if ($("tab-liste").classList.contains("aktiv")) baueListe(); }
  function baueListe() {
    var q = $("suche").value.trim().toLowerCase();
    var typ = $("filterTyp").value;
    var selten = $("filterSelten").value;
    var wunsch = +$("listeStufe").value;
    var nurKampf = $("nurKampf").checked;
    var nurLate = zustand.nurLate;
    var items = alleWaffen.concat(alleTeile).filter(function (it) {
      if (typ) {
        var p = typ.split(":");
        if (p[0] === "w") { if (!it.c || (p[1] !== "all" && it.c !== p[1])) return false; }
        else if (it.s !== p[1]) return false;
      }
      if (selten && it.r !== selten) return false;
      if (nurKampf && it.ks) return false;
      if (nurLate && !istLate(it)) return false;
      if (q) {
        var txt = (it.n + " " + (it.de || "") + " " + itemWerteListe(it, wunsch).map(function (x) { return x.text; }).join(" ") + " " + (it.set || []).map(function (s) { return D.sets[s] ? D.sets[s].name : s; }).join(" ")).toLowerCase();
        if (txt.indexOf(q) < 0) return false;
      }
      return true;
    });
    function sortWert(it) {
      switch (listeSort.feld) {
        case "n": return name(it).toLowerCase();
        case "art": return it.c ? "0" + it.c : "1" + it.s;
        case "r": return SELTEN_ORDER.indexOf(it.r);
        case "dmg": return it.dmg ? wertBei(it.dmg, wunsch) : -1;
        case "aps": return it.cd ? 1 / it.cd : -1;
        default: return it.l;
      }
    }
    items.sort(function (a, b) {
      var x = sortWert(a), y = sortWert(b);
      var c = x < y ? -1 : x > y ? 1 : 0;
      return listeSort.auf ? c : -c;
    });
    $("listeAnzahl").textContent = t("listeAnzahl", items.length) + (wunsch ? t("listeStufe20") : t("listeGrund")) + (nurLate ? t("listeLate") : "");
    var h = "<thead><tr>" +
      '<th data-sort="n">' + t("th_name") + '</th><th data-sort="art">' + t("th_art") + '</th><th data-sort="r">' + t("th_selten") + '</th><th data-sort="l" class="zahl">' + t("th_grundstufe") + "</th>" +
      '<th data-sort="dmg" class="zahl">' + t("th_schaden") + '</th><th data-sort="aps" class="zahl">' + t("th_aps") + "</th><th>" + t("th_werte") + "</th></tr></thead><tbody>";
    items.forEach(function (it) {
      var art = it.c ? t("waffeKat", t("kat_" + it.c)) : t("slot_" + it.s) + (it.bait ? " " + t("koeder") : "");
      var dmg = "";
      if (it.c) {
        if (it.dmg) { var b = wertBei(it.dmg, wunsch), dev = Math.max(1, Math.floor(Math.abs(b) * 0.1)); dmg = fmt(Math.max(1, b - dev)) + "–" + fmt(b + dev) + (it.dt === "minion" ? " <span class='klein'>(" + t("diener") + ")</span>" : ""); }
        else dmg = '<span class="unbekannt">' + t("unbekannt") + "</span>";
      }
      var aps = it.c ? (it.cd ? fmt(1 / it.cd, 1) : (it.c === "summon" ? '<span class="klein">–</span>' : '<span class="unbekannt">' + t("unbekannt") + "</span>")) : "";
      var werte = itemWerteListe(it, wunsch).map(function (x) { return x.kampf ? "<b>" + esc(x.text) + "</b>" : esc(x.text); });
      if (it.mana) werte.push(t("manaX", fmt(wertBei(it.mana, wunsch))));
      if (it.set) it.set.forEach(function (sk) {
        var s = D.sets[sk]; if (!s) return;
        werte.push(t("setBonusListe", esc(s.name), s.bonuses.map(function (bb) { var v = typeof bb.v === "number" ? bb.v : wertBei(bb.v, wunsch); return t("teileX", bb.n) + " → " + esc(v === null ? bb.id : statText(bb.id, v)); }).join("; ")));
      });
      if (it.ks) werte.push('<span class="klein">' + t("keineKampfLang") + "</span>");
      if (it.hinweis) werte.push('<span class="unbekannt">' + esc(it.hinweis) + "</span>");
      var zweitname = (sprache === "de" && it.de && it.de !== it.n) ? '<br><span class="klein">' + esc(it.n) + "</span>" : "";
      h += '<tr><td class="name"><span class="name-zelle">' + icon(it.k) + '<span><span class="selten-' + esc(it.r) + '">' + esc(name(it)) + "</span>" + besitzBadge(it.k) + (it.up === false ? ' <span class="klein">' + t("nichtAufwertbar") + "</span>" : "") + zweitname + "</span></span></td><td>" + art + "</td><td>" + seltenHtml(it.r) +
        '</td><td class="zahl">' + it.l + '</td><td class="zahl">' + dmg + '</td><td class="zahl">' + aps + '</td><td class="werte">' + (werte.join("<br>") || "–") + "</td></tr>";
    });
    h += "</tbody>";
    $("listeTabelle").innerHTML = h;
    if (typ === "p:all") { $("listeTabelle").innerHTML = ""; $("listeAnzahl").textContent = ""; }
    // Begleiter: eigene Tabelle (sie haben keine Seltenheit und keine Aufwertungsstufe wie Gegenstände)
    var pets = (typ === "" || typ === "p:all") && !selten ? (D.begleiter || []).filter(function (p) {
      if (!q) return true;
      var txt = (p.n + " " + (p.de || "") + " " + t("petTyp_" + p.typ) + " " + p.st.map(function (x) { return statText(x[0], x[1]); }).join(" ") + " " +
        p.tal.map(function (k) { var pt = D.begleiterTalente[k]; return petTalentName(k, p.typ) + " " + (pt ? statText(pt.c, petTalentWert(k, p.typ) || 0) : ""); }).join(" ")).toLowerCase();
      return txt.indexOf(q) >= 0;
    }).sort(function (a, b) { return ["Buff", "Melee", "Range"].indexOf(a.typ) - ["Buff", "Melee", "Range"].indexOf(b.typ) || name(a).localeCompare(name(b), locale()); }) : [];
    $("petListeTitel").textContent = pets.length ? t("petListeTitel", pets.length) : "";
    $("petListeHinweis").textContent = pets.length ? t("petListeHinweis") : "";
    var ph = "";
    if (pets.length) {
      var P0 = vorbereiten({});
      ph = "<thead><tr><th>" + t("th_name") + "</th><th>" + t("th_art") + '</th><th class="zahl">' + t("th_petSchaden") + '</th><th class="zahl">' + t("th_petDps") + "</th><th>" + t("th_werte") + "</th></tr></thead><tbody>";
      pets.forEach(function (p) {
        var ps = begleiterSchaden({ k: p.k, lv: 10, tal: [] }, P0, {});
        var st = p.st.filter(function (x) { return x[1] !== null && x[1] !== undefined; }).map(function (x) { return esc(statText(x[0], x[1])); });
        var werte = [(p.typ === "Buff" ? "<b>" + t("petBuffHinweis") + "</b> " : "<b>" + t("petEigen") + "</b> ") + (st.join(" · ") || "–")];
        werte.push("<b>" + t("petTalMoeglich") + "</b><br>" + p.tal.map(function (k) { return petTalentText(k, p, true); }).join("<br>"));
        var zweitname = (sprache === "de" && p.de && p.de !== p.n) ? '<br><span class="klein">' + esc(p.n) + "</span>" : "";
        ph += '<tr><td class="name"><span class="name-zelle">' + icon(p.k) + "<span>" + esc(name(p)) + besitzBadge(p.k) + zweitname + "</span></span></td><td>" + esc(t("petTyp_" + p.typ)) +
          '</td><td class="zahl">' + (ps ? fmt(ps.schnitt) : '<span class="klein">–</span>') + '</td><td class="zahl">' + (ps ? fmt(ps.dps) : '<span class="klein">–</span>') +
          '</td><td class="werte">' + werte.join("<br>") + "</td></tr>";
      });
      ph += "</tbody>";
    }
    $("petTabelle").innerHTML = ph;
    alle("#listeTabelle th[data-sort]").forEach(function (th) {
      th.addEventListener("click", function () {
        var f = th.getAttribute("data-sort");
        if (listeSort.feld === f) listeSort.auf = !listeSort.auf; else { listeSort.feld = f; listeSort.auf = f === "n" || f === "art"; }
        baueListe();
      });
    });
  }

  // ---------- Rechnungs-Seite ----------
  function zeigeRechnungInfos() {
    var st = D.meta.statistik || {};
    alle(".checkZahl").forEach(function (el) { el.textContent = (st.bxSame || 0) + (sprache === "en" ? " of " : " von ") + ((st.bxSame || 0) + (st.bxDiff || 0)); });
    var lk = st.lokalisierung || {}, ges = 0, de = 0;
    Object.keys(lk).forEach(function (k) { ges += lk[k].ges; de += lk[k].de; });
    alle(".locInfo").forEach(function (el) { el.textContent = t("locInfo", de, ges, ges - de); });
    var qh = D.meta.quellen.map(function (q) {
      return "<li>" + (q.url ? '<a href="' + esc(q.url) + '" target="_blank" rel="noopener">' + esc(q.name) + "</a>" : esc(q.name)) + " – " + esc(q.stand) + "</li>";
    }).join("");
    if (window.CK_BILDER) qh += "<li>" + esc(window.CK_BILDER.quelle) + (sprache === "en" ? " – item images; they belong to the game's developer (Pugstorm / Fireshine Games)" : " – Gegenstands-Bilder; sie gehören dem Spielentwickler (Pugstorm / Fireshine Games)") + "</li>";
    alle(".quellenListe").forEach(function (el) { el.innerHTML = qh; });
  }

  // ---------- Sprache umschalten ----------
  function setzeSprache(sp) {
    sprache = sp;
    try { localStorage.setItem("ck-sprache", sp); } catch (e) { }
    renderAlles();
    zeigeGemerkt();
  }
  function fuelleSeltenFilter() {
    var sel = $("filterSelten"), alt = sel.value;
    sel.innerHTML = '<option value="">' + t("alle") + "</option>";
    SELTEN_ORDER.forEach(function (r) {
      if (alleWaffen.concat(alleTeile).some(function (it) { return it.r === r; })) sel.insertAdjacentHTML("beforeend", '<option value="' + r + '">' + seltenName(r) + "</option>");
    });
    sel.value = alt;
  }
  function renderAlles() {
    statischeTexte();
    fuelleSeltenFilter();
    zeigeRechnungInfos();
    baueEigeneSlots();
    baueSeelen();
    baueSkills();
    baueEssen();
    baueBegleiter();
    importZusammenfassung();
    zeigeInvHinweis();
    if (!$("picker").hidden) zeigePickerListe();
    if ($("tab-liste").classList.contains("aktiv")) baueListe();
    zeigeAlles();
  }

  // =====================================================================
  // Start
  // =====================================================================
  function start() {
    $("spielversion").textContent = D.meta.spielversion;
    bauePickerDom();
    alle(".sprach-knopf").forEach(function (b) { b.addEventListener("click", function () { setzeSprache(b.getAttribute("data-sprache")); }); });
    alle(".tab").forEach(function (b) {
      b.addEventListener("click", function () {
        alle(".tab").forEach(function (x) { x.classList.toggle("aktiv", x === b); });
        alle(".tabseite").forEach(function (s) { s.classList.toggle("aktiv", s.id === "tab-" + b.getAttribute("data-tab")); });
        if (b.getAttribute("data-tab") === "liste") baueListe();
      });
    });
    $("ziel").value = zustand.ziel;
    $("ziel").addEventListener("change", function () { zustand.ziel = this.value; speichern(); if ($("picker").hidden === false) zeigePickerListe(); aktualisiere(true); });
    $("kategorie").value = zustand.kat;
    $("stufe").value = String(zustand.stufe);
    $("kategorie").addEventListener("change", function () { zustand.kat = this.value; speichern(); aktualisiere(true); });
    $("stufe").addEventListener("change", function () { zustand.stufe = +this.value; speichern(); aktualisiere(true); });
    alle("[data-sit]").forEach(function (cb) {
      var k = cb.getAttribute("data-sit");
      cb.checked = !!zustand.sit[k];
      cb.addEventListener("change", function () { zustand.sit[k] = cb.checked; speichern(); aktualisiere(true); });
    });
    $("kampfdauer").value = String(kampfSek(zustand.sit));
    $("kampfdauer").addEventListener("change", function () { zustand.sit.dauer = +this.value; speichern(); aktualisiere(true); });
    $("gegnerAnzahl").value = String(zustand.sit.gegner >= 2 ? zustand.sit.gegner : 3);
    $("gegnerAnzahl").addEventListener("change", function () {
      var v = Math.round(+this.value); if (!(v >= 2)) v = 3; v = Math.min(20, v); this.value = String(v);
      zustand.sit.gegner = v; if (!zustand.sit.gruppe) { zustand.sit.gruppe = true; var cb = document.querySelector('[data-sit="gruppe"]'); if (cb) cb.checked = true; }
      speichern(); aktualisiere(true);
    });
    $("empfSeelen").value = zustand.opt.seelen; $("empfStufen").value = zustand.opt.stufen; $("empfQual").value = zustand.opt.qual;
    $("empfSeelen").addEventListener("change", function () { zustand.opt.seelen = this.value; speichern(); aktualisiere(true); });
    $("empfStufen").addEventListener("change", function () { zustand.opt.stufen = this.value; speichern(); aktualisiere(true); });
    $("empfQual").addEventListener("change", function () { zustand.opt.qual = this.value; speichern(); aktualisiere(true); });
    $("uebernehmen").addEventListener("click", function () {
      var E = zustand.empf; if (!E) return;
      var altWaffe = zustand.eigene.weapon, altWaffeLv = zustand.eigene._lv ? zustand.eigene._lv.weapon : undefined;
      SLOTS.forEach(function (s) { zustand.eigene[s.id] = E.lo[s.id] || null; });
      if (zustand.ziel === "tempo" && !E.lo.weapon) zustand.eigene.weapon = altWaffe || null; // Tempo-Empfehlung hat keine Waffe: deine bleibt
      delete zustand.eigene._lv;
      SLOTS.forEach(function (s) { if (E.lo[s.id]) setzeBesitzStufe(zustand.eigene, s.id, E.lo[s.id]); });
      if (zustand.ziel === "tempo" && !E.lo.weapon && altWaffe && altWaffeLv) { zustand.eigene._lv = zustand.eigene._lv || {}; zustand.eigene._lv.weapon = altWaffeLv; }
      var ex = kopie(E.ex);
      zustand.ex.seelen = ex.seelen;
      zustand.ex.talente = ex.talente;
      if (zustand.opt.stufen === "max") (D.faehigkeiten || []).forEach(function (s) { zustand.ex.skills[s.k] = 100; });
      var es = (ex.essen || []).slice(0, 3); while (es.length < 3) es.push({ q: "Common" });
      zustand.ex.essen = es;
      zustand.ex.pet = ex.pet ? { k: ex.pet.k, lv: ex.pet.lv, tal: ex.pet.tal.slice() } : { k: "", lv: 10, tal: [] };
      speichern(); renderAlles();
    });
    $("eigeneLeeren").addEventListener("click", function () { zustand.eigene = {}; speichern(); zeigeEigeneSlots(); aktualisiere(false); });
    $("skills100").addEventListener("click", function () { (D.faehigkeiten || []).forEach(function (s) { zustand.ex.skills[s.k] = 100; }); speichern(); baueSkills(); aktualisiere(zustand.opt.stufen === "eigene"); });
    $("talLeeren").addEventListener("click", function () { zustand.ex.talente = {}; speichern(); baueSkills(); aktualisiere(false); });
    skillsEvents(); essenEvents(); begleiterEvents(); importEvents();
    ["suche", "filterTyp", "filterSelten", "listeStufe", "nurKampf"].forEach(function (id) { $(id).addEventListener(id === "suche" ? "input" : "change", baueListe); });
    $("listeLate").checked = zustand.nurLate;
    $("listeLate").addEventListener("change", function () { zustand.nurLate = this.checked; speichern(); baueListe(); });
    renderAlles();
    aktualisiere(true);
  }

  // Für Tests von außen erreichbar
  window.CK_RECHNER = { pruef: PRUEF, berechne: berechne, empfehleAlles: empfehleAlles, gerichtWirkung: gerichtWirkung, vorbereiten: vorbereiten, kern: kern, gearSumme: gearSumme, begleiterSchaden: begleiterSchaden, zustand: zustand, setzeSprache: setzeSprache,
    leseSpielstand: leseSpielstand, importiereText: function (text, nm) { var R = leseSpielstand(text); if (R.fehler) zeigeImportFehler(R.fehler); else wendeImportAn(R, nm); return R; },
    importiert: function () { return importiert; }, entferneImport: entferneImport,
    charName: charName, gemerkt: function () { return gemerkt; }, idbHole: idbHole, idbSetze: idbSetze, idbLoesche: idbLoesche, PFAD_STEAM: PFAD_STEAM };
  start();
})();
