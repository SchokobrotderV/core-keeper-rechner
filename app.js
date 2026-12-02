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
    sit_dauerkampf: ["Dauerkampf (Stapel-Talente voll aufgeladen)", "Sustained combat (stacking talents fully charged)"],
    sit_tornado: ["Ziel bleibt im Tornado (Omoroth-Seele)", "Target stays in the tornado (Omoroth soul)"],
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
    empfFuer: ["für {0}, {1}", "for {0}, {1}"],
    empfHinweisSummon: ["Beschwörung: Die Empfehlung maximiert einen Vergleichswert (DPS-Index), weil die Schlagfrequenz der Diener nicht in den Daten steht.", "Summoning: the recommendation maximizes a comparison value (DPS index) because minion attack rates are not in the data."],
    empfHinweis: ["Die Empfehlung berücksichtigt nur die oben angehakten Situationen. Tränke zählen nicht mit.", "The recommendation only considers the situations ticked above. Potions are not included."],
    berechne: ["Berechne die Empfehlung …", "Calculating the recommendation …"],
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
    tornadoAus: ["Omoroth nicht gezählt (Haken „Ziel bleibt im Tornado“ fehlt)", "Omoroth not counted (tick “Target stays in the tornado”)"],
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
   "AdditionalChanceOnCritToSpawnThunderBeam", "AdditionalChanceOnHitToSpawnScarabBossProjectile", "AdditionalChanceOnRangeHitToSpawnOctopusBossProjectile"
  ].forEach(function (k) { KAMPF_IDS[k] = true; });
  // Talent-Effekte, die in die Rechnung eingehen
  var RECHNET_TAL = {};
  ["MeleeAttackSpeedIncrease", "GainMeleeDamageFromHitting", "GainMeleeDamageIncreaseFromHittingSameTarget", "IncreasedDamageAgainstBosses",
   "RangeAttackSpeedIncrease", "GainRangeDamageFromShooting", "GainRangeDamageIncreaseFromStandingStill", "CriticalDamagePercentageIncreaseFromRange",
   "CritChance", "IncreasedMinionAttackSpeed", "IncreasedMinionCritChance", "IncreasedMagicDamageToMinionDamage",
   "IncreasedMinionAttackSpeedPerOwnerHealth", "GainDamageIncreaseAtMaxHealth", "GainMeleeAttackSpeedFromCookedFood",
   "AuraApplyDamageIncrease", "StrongerWellFedBuffs", "CriticalDamagePercentageIncreaseFromGardening", "GainIncreasedBossDamageFromEatingFish"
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
  function gearSumme(lo, wunsch) {
    var sum = {}, teile = [];
    SLOTS.forEach(function (s) { var k = lo[s.id]; if (k && nachKey[k]) teile.push(nachKey[k]); });
    teile.forEach(function (it) {
      (it.st || []).forEach(function (s) { var v = wertBei(s[1], wunsch); if (v !== null) sum[s[0]] = (sum[s[0]] || 0) + v; });
    });
    var setZaehler = {}, gesehen = {};
    teile.forEach(function (it) {
      if (gesehen[it.k]) return; gesehen[it.k] = true;
      (it.set || []).forEach(function (sk) { setZaehler[sk] = (setZaehler[sk] || 0) + 1; });
    });
    var sets = [], aura = 0;
    Object.keys(setZaehler).forEach(function (sk) {
      var set = D.sets[sk]; if (!set) return;
      set.bonuses.forEach(function (b) {
        if (setZaehler[sk] < b.n) return;
        var v = typeof b.v === "number" ? b.v : wertBei(b.v, wunsch);
        sets.push({ sk: sk, n: b.n, id: b.id, v: v });
        if (v === null) return;
        if (b.id === "AuraApplyDamageIncrease") aura = Math.max(aura, v);
        else sum[b.id] = (sum[b.id] || 0) + v;
      });
    });
    return { waffe: lo.weapon ? nachKey[lo.weapon] : null, sum: sum, sets: sets, aura: aura };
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
    var base = wertBei(w.dmg, wunsch);
    r.stufe = itemStufe(w, wunsch);
    r.grund = base;
    if (base !== null) { var dev = Math.max(1, Math.floor(Math.abs(base) * 0.1)); r.grundMin = Math.max(1, base - dev); r.grundMax = base + dev; }
    r.falscheKat = w.c !== kat;
    kat = w.c; // gerechnet wird immer mit der Kategorie der gewählten Waffe

    var katPct = 0, allPct, tempoPct = 0, critC, critD, anzahl = 1;
    allPct = g("AllDamageIncrease") + aura + satt;
    if (sit.vollesLeben) allPct += g("GainDamageIncreaseAtMaxHealth");
    if (sit.selbstBrennt) allPct += g("DamageIncreaseIfBurning");
    var bossPct = sit.boss ? g("IncreasedDamageAgainstBosses") + (P.fisch ? P.omega : 0) : 0;
    var brennPct = sit.zielBrennt ? g("DamageIncreaseAgainstBurning") : 0;
    critC = g("CritChance") + (sit.stillstehen ? g("GainCriticalHitChanceFromStandingStill") : 0);
    critD = g("CriticalDamagePercentageIncrease") + (sit.zielBrennt ? g("CritDamageIncreaseAgainstBurning") : 0);
    var meleeTempo = g("MeleeAttackSpeedIncrease") + g("AttackSpeed") + (P.essenAktiv ? P.fastFood : 0);
    var rangeTempo = g("RangeAttackSpeedIncrease") + g("AttackSpeed");
    if (kat === "melee") {
      katPct = g("PhysicalMeleeDamageIncrease") + g("MeleeDamageIncrease") + (sit.nichtGetroffen ? g("GainMeleeDamageAsLongAsNotTakenDamage") : 0) +
        (sit.dauerkampf ? P.stapelNah + P.stur : 0);
      tempoPct = meleeTempo;
    } else if (kat === "range") {
      katPct = g("PhysicalRangeDamageIncrease") + g("RangeDamageIncrease") + (sit.stillstehen ? g("GainRangeDamageIncreaseFromStandingStill") : 0) +
        (sit.dauerkampf ? P.stapelFern : 0);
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
    r.apsGrund = 1 / w.cd;
    var aps = r.apsGrund * (1 + tempoPct / 100);
    r.aps = aps;
    var basis = treffer * critFaktor * triFaktor * aps;
    // Seelen-Zusatzschaden
    var S = P.seelen, pr = r.procs;
    if (S.raakar) pr.raakar = aps * Math.min(100, 5 + g("AdditionalChanceOnHitToSpawnScarabBossProjectile")) / 100 * 2 * treffer;
    if (S.azeos && kat === "melee") pr.azeos = aps * critC / 100 * Math.min(100, 10 + g("AdditionalChanceOnCritToSpawnThunderBeam")) / 100 * 0.5 * treffer;
    if (S.omoroth && (kat === "range" || (kat === "magic" && w.wt === "RangeWeapon"))) {
      if (sit.tornado) pr.omoroth = aps * Math.min(100, 3 + g("AdditionalChanceOnRangeHitToSpawnOctopusBossProjectile")) / 100 * 20 * treffer;
      else pr.omorothOffen = true;
    }
    r.seelenDps = (pr.raakar || 0) + (pr.azeos || 0) + (pr.omoroth || 0);
    r.dps = basis + r.seelenDps;
    return r;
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
  function empfehleGear(kat, wunsch, sit, P) {
    var waffen = alleWaffen.filter(function (w) { return w.c === kat && w.dmg && (w.cd || kat === "summon") && !w.hinweis && !(sit.ohneNachteile && hatNachteil(w, wunsch)); });
    if (!waffen.length) return null;
    var kand = {};
    GEAR_SLOTS.forEach(function (s) {
      var art = s.art || s.id;
      kand[s.id] = [null].concat(alleTeile.filter(function (it) {
        if (it.s !== art) return false;
        if (sit.ohneNachteile && hatNachteil(it, wunsch)) return false;
        var kampf = (it.st || []).some(function (x) { return KAMPF_IDS[x[0]]; });
        return kampf || (it.set && it.set.length);
      }).map(function (it) { return it.k; }));
    });
    function dps(lo) { return kern(gearSumme(lo, wunsch), P, kat, wunsch, sit).dps || 0; }
    function verbessere(lo) {
      var best = dps(lo);
      for (var runde = 0; runde < 8; runde++) {
        var besser = false;
        for (var i = 0; i < GEAR_SLOTS.length; i++) {
          var sid = GEAR_SLOTS[i].id, bestK = lo[sid], liste = kand[sid];
          for (var j = 0; j < liste.length; j++) {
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
    var vor = waffen.map(function (w) { return { w: w, d: dps({ weapon: w.k }) }; })
      .sort(function (a, b) { return b.d - a.d; }).slice(0, 6);
    var setStarts = Object.keys(D.sets).filter(function (sk) { return D.sets[sk].bonuses.some(function (b) { return KAMPF_IDS[b.id]; }); });
    var bestLo = null, bestD = -1;
    vor.forEach(function (v) {
      var starts = [{ weapon: v.w.k }];
      setStarts.forEach(function (sk) {
        var lo = { weapon: v.w.k }, ok = true;
        D.sets[sk].pieces.forEach(function (pk) {
          var p = nachKey[pk]; if (!p || !p.s) return;
          var slot = p.s === "ring" ? (lo.ring1 ? "ring2" : "ring1") : p.s;
          if (lo[slot]) ok = false; else lo[slot] = pk;
        });
        if (ok) starts.push(lo);
      });
      starts.forEach(function (lo) {
        var d = verbessere(lo);
        if (d > bestD) { bestD = d; bestLo = JSON.parse(JSON.stringify(lo)); }
      });
    });
    GEAR_SLOTS.forEach(function (s) {
      if (!bestLo[s.id]) return;
      var ohne = JSON.parse(JSON.stringify(bestLo)); ohne[s.id] = null;
      if (dps(ohne) >= bestD - 1e-9) bestLo[s.id] = null;
    });
    return bestLo;
  }

  function kopie(x) { return JSON.parse(JSON.stringify(x)); }

  function optTalente(G, ex, kat, wunsch, sit) {
    ex = kopie(ex); ex.talente = ex.talente || {};
    var skills = (D.faehigkeiten || []).filter(function (s) { return s.t.some(function (tl) { return RECHNET_TAL[tl.c]; }); });
    function bewerte() { return kern(G, vorbereiten(ex), kat, wunsch, sit).dps || 0; }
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
  function optEssen(G, ex, kat, wunsch, sit, qual) {
    ex = kopie(ex);
    var kand = (D.zutaten || []).filter(function (z) {
      if (/\(old\)/i.test(z.n)) return false;
      return z.gold || z.cc.some(function (c) { return c[2] && ESSEN_REL[c[0]]; });
    });
    function bewerte() { return gesamtWert(G, ex, kat, wunsch, sit); }
    ex.essen = [];
    var aktuell = bewerte();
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

  function optPet(G, ex, kat, wunsch, sit) {
    ex = kopie(ex);
    function wert(pe) {
      ex.pet = pe;
      var P = vorbereiten(ex);
      var d = kern(G, P, kat, wunsch, sit).dps || 0;
      var ps = begleiterSchaden(pe, P, sit);
      var pd = ps ? ps.dps : 0;
      return kat === "summon" ? { d: d, p: pd } : { d: d + pd, p: pd };
    }
    function besser(a, b) { return a.d > b.d + 1e-9 || (Math.abs(a.d - b.d) <= 1e-9 && a.p > b.p + 1e-9); }
    var best = null, bestW = { d: -1, p: -1 };
    (D.begleiter || []).forEach(function (pet) {
      var pe = { k: pet.k, lv: 10, tal: [] };
      var w = wert(pe);
      for (var n = 0; n < 5; n++) {
        var bt = null, bw = w;
        pet.tal.forEach(function (tk) {
          if (pe.tal.indexOf(tk) >= 0 || !D.begleiterTalente[tk]) return;
          var pe2 = { k: pet.k, lv: 10, tal: pe.tal.concat([tk]) };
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
    var lo = null;
    for (var runde = 0; runde < 2; runde++) {
      lo = empfehleGear(kat, wunsch, sit, vorbereiten(ex));
      if (!lo) return null;
      var G = gearSumme(lo, wunsch);
      ex.talente = optTalente(G, ex, kat, wunsch, sit);
      ex.essen = optEssen(G, ex, kat, wunsch, sit, opt.qual);
      ex.pet = optPet(G, ex, kat, wunsch, sit);
    }
    return { lo: lo, ex: ex };
  }

  // =====================================================================
  // Zustand
  // =====================================================================
  function leereExtras() {
    return { seelen: {}, skills: {}, talente: {}, essen: [{ q: "Common" }, { q: "Common" }, { q: "Common" }], pet: { k: "", lv: 10, tal: [] } };
  }
  var zustand = { kat: "melee", stufe: 20, sit: { satt: true }, eigene: {}, ex: leereExtras(), opt: { seelen: "alle", stufen: "eigene", qual: "Rare" }, nurLate: true, empf: null };
  try {
    var gesp = JSON.parse(localStorage.getItem("ck-rechner") || "null");
    if (gesp) {
      zustand.kat = gesp.kat || zustand.kat;
      zustand.stufe = gesp.stufe !== undefined ? gesp.stufe : 20;
      zustand.sit = gesp.sit || {};
      if (zustand.sit.satt === undefined) zustand.sit.satt = true;
      zustand.eigene = gesp.eigene || {};
      if (gesp.ex) {
        var lx = leereExtras();
        zustand.ex = { seelen: gesp.ex.seelen || {}, skills: gesp.ex.skills || {}, talente: gesp.ex.talente || {},
          essen: (gesp.ex.essen && gesp.ex.essen.length === 3) ? gesp.ex.essen : lx.essen, pet: gesp.ex.pet || lx.pet };
      }
      if (gesp.opt) zustand.opt = { seelen: gesp.opt.seelen || "alle", stufen: gesp.opt.stufen || "eigene", qual: gesp.opt.qual || "Rare" };
      if (gesp.nurLate !== undefined) zustand.nurLate = !!gesp.nurLate;
    }
  } catch (e) { /* kein Speicher verfügbar */ }
  function speichern() {
    try {
      localStorage.setItem("ck-rechner", JSON.stringify({ kat: zustand.kat, stufe: zustand.stufe, sit: zustand.sit, eigene: zustand.eigene, ex: zustand.ex, opt: zustand.opt, nurLate: zustand.nurLate }));
    } catch (e) { }
  }
  function empfOptionen() {
    var seelen = {};
    SEELEN.forEach(function (s) { seelen[s.k] = zustand.opt.seelen === "alle" ? true : !!zustand.ex.seelen[s.k]; });
    var skills = {};
    (D.faehigkeiten || []).forEach(function (s) { skills[s.k] = zustand.opt.stufen === "max" ? 100 : (zustand.ex.skills[s.k] || 0); });
    return { seelen: seelen, skills: skills, qual: zustand.opt.qual };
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
  function pickKnopfHtml(k) {
    var it = k ? nachKey[k] : null;
    if (!it) return '<span class="icon leer"></span><span class="pk-text"><span class="pk-name klein">' + t("keine") + "</span></span>";
    return icon(it.k) + '<span class="pk-text"><span class="pk-name selten-' + esc(it.r) + '">' + esc(name(it)) + '</span><span class="pk-info">' +
      t("stufeX", it.l) + " · " + esc(seltenName(it.r)) + (it.c ? " · " + t("kat_" + it.c) : "") + "</span></span>";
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
    zeigeEigeneSlots();
  }
  function zeigeEigeneSlots() {
    SLOTS.forEach(function (s) {
      var k = zustand.eigene[s.id];
      $("pick-" + s.id).innerHTML = pickKnopfHtml(k);
      $("det-" + s.id).innerHTML = k ? detailsText(k, zustand.stufe) : "";
    });
  }

  // ---------- Auswahlfenster ----------
  var picker = { slot: null, sort: "stufe", katAlle: false };
  function bauePickerDom() {
    var d = document.createElement("div");
    d.id = "picker"; d.className = "picker-hinter"; d.hidden = true;
    d.innerHTML = '<div class="picker" role="dialog" aria-modal="true" aria-labelledby="pickerTitel">' +
      '<div class="picker-kopf"><h3 id="pickerTitel"></h3><button type="button" class="knopf leise" id="pickerZu"></button></div>' +
      '<div class="picker-filter"><input type="search" id="pickerSuche">' +
      '<div class="umschalter late-tip" id="pickerLate"><button type="button" data-late="1"></button><button type="button" data-late="0"></button></div>' +
      '<div class="umschalter" id="pickerKat"><button type="button" data-kat="0"></button><button type="button" data-kat="1"></button></div>' +
      '<select id="pickerSort"><option value="stufe"></option><option value="dps"></option><option value="name"></option></select></div>' +
      '<div class="picker-liste" id="pickerListe"></div></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d) schliessePicker(); });
    $("pickerZu").addEventListener("click", schliessePicker);
    $("pickerSuche").addEventListener("input", zeigePickerListe);
    $("pickerSort").addEventListener("change", function () { picker.sort = this.value; zeigePickerListe(); });
    alle("#pickerLate button").forEach(function (b) { b.addEventListener("click", function () { zustand.nurLate = b.getAttribute("data-late") === "1"; speichern(); zeigePickerListe(); syncListeLate(); }); });
    alle("#pickerKat button").forEach(function (b) { b.addEventListener("click", function () { picker.katAlle = b.getAttribute("data-kat") === "1"; zeigePickerListe(); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("picker").hidden) schliessePicker(); });
    $("pickerListe").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".item-karte") : null;
      if (!b || !picker.slot) return;
      zustand.eigene[picker.slot.id] = b.getAttribute("data-k") || null;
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
    $("pickerTitel").textContent = t("pickTitel", slotName(s.id));
    $("pickerZu").textContent = t("schliessen");
    $("pickerSuche").placeholder = t("suchen");
    var lb = alle("#pickerLate button");
    lb[0].textContent = t("nurLateKnopf"); lb[1].textContent = t("alleKnopf");
    lb[0].classList.toggle("aktiv", zustand.nurLate); lb[1].classList.toggle("aktiv", !zustand.nurLate);
    $("pickerLate").title = t("lateRegel", nachKey.GalaxiteSword ? name(nachKey.GalaxiteSword) : "Galaxite");
    var kb = alle("#pickerKat button");
    $("pickerKat").style.display = istWaffe ? "" : "none";
    kb[0].textContent = t("katGewaehlt", t("kat_" + zustand.kat)); kb[1].textContent = t("katAlle");
    kb[0].classList.toggle("aktiv", !picker.katAlle); kb[1].classList.toggle("aktiv", picker.katAlle);
    var so = $("pickerSort").options;
    so[0].textContent = t("sortStufe"); so[1].textContent = t("sortDps"); so[2].textContent = t("sortName");
    $("pickerSort").value = picker.sort;

    var art = s.art || s.id;
    var aktuellK = zustand.eigene[s.id] || null;
    var q = $("pickerSuche").value.trim().toLowerCase();
    var liste = (istWaffe ? alleWaffen : alleTeile.filter(function (it) { return it.s === art; })).filter(function (it) {
      if (it.k === aktuellK) return true;
      if (zustand.nurLate && !istLate(it)) return false;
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
    var basisDps = kern(gearSumme(basisLo, zustand.stufe), P, zustand.kat, zustand.stufe, zustand.sit).dps || 0;
    var gewinn = {};
    liste.forEach(function (it) {
      var lo = kopie(zustand.eigene); lo[s.id] = it.k;
      var d = kern(gearSumme(lo, zustand.stufe), P, zustand.kat, zustand.stufe, zustand.sit).dps;
      gewinn[it.k] = { d: d, rel: (basisDps > 0 && d !== null) ? (d - basisDps) / basisDps * 100 : null };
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
      else if (gw.rel !== null && Math.abs(gw.rel) >= 0.05) badge = '<span class="ik-dps ' + (gw.rel > 0 ? "gut" : "schlecht") + '">' + (gw.rel > 0 ? "+" : "") + fmt(gw.rel, 1) + " %</span>";
      else if (istWaffe && gw.d) badge = '<span class="ik-dps klein">' + t("dpsX", fmt(gw.d)) + "</span>";
      h += '<button type="button" class="item-karte' + (it.k === aktuellK ? " gewaehlt" : "") + '" data-k="' + esc(it.k) + '">' + icon(it.k) +
        '<span class="ik-text"><span class="ik-name selten-' + esc(it.r) + '">' + esc(name(it)) + '</span><span class="ik-info">' +
        t("stufeX", it.l) + " · " + esc(seltenName(it.r)) + (it.c ? " · " + t("kat_" + it.c) : "") + (it.miss ? " · " + t("werteUnvollst") : "") + (it.ks ? " · " + t("keineKampf") : "") +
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
    var ids = Object.keys(eff).filter(function (id) { return !nurRel || ESSEN_REL[id]; });
    if (!ids.length) return t("keineDps");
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
  function baueBegleiter() {
    var pe = zustand.ex.pet;
    var pet = petNachKey[pe.k];
    var h = '<label class="zeile-label">' + t("petWahl") + ' <select id="petWahl"><option value="">' + t("keine") + "</option>";
    ["Buff", "Melee", "Range"].forEach(function (ty) {
      h += '<optgroup label="' + esc(t("petTyp_" + ty)) + '">';
      (D.begleiter || []).filter(function (p) { return p.typ === ty; }).sort(function (a, b) { return name(a).localeCompare(name(b), locale()); }).forEach(function (p) {
        h += '<option value="' + esc(p.k) + '"' + (p.k === pe.k ? " selected" : "") + ">" + esc(name(p)) + "</option>";
      });
      h += "</optgroup>";
    });
    h += "</select></label>";
    if (pet) {
      h += '<div class="pet-kopf">' + icon(pet.k, "gross") + '<label class="zeile-label">' + t("petStufe") + ' <select id="petStufe">';
      for (var lv = 1; lv <= 10; lv++) h += '<option value="' + lv + '"' + (lv === (pe.lv || 10) ? " selected" : "") + ">" + lv + "</option>";
      h += "</select></label></div>";
      var n = Math.floor((pe.lv || 10) / 2);
      for (var i = 0; i < n; i++) {
        h += '<label class="zeile-label">' + t("petTalent", i + 1) + ' <select data-pet-tal="' + i + '"><option value="">' + t("keine") + "</option>";
        pet.tal.forEach(function (tk) {
          var v = petTalentWert(tk, pet.typ), pt = D.begleiterTalente[tk];
          h += '<option value="' + esc(tk) + '"' + ((pe.tal || [])[i] === tk ? " selected" : "") + ">" + esc(petTalentName(tk, pet.typ)) + (pt && v ? " (" + esc(statText(pt.c, v)) + ")" : "") + "</option>";
        });
        h += "</select></label>";
      }
      h += '<div class="klein" id="petInfo"></div>';
    }
    $("begleiterBox").innerHTML = h;
    zeigePetInfo();
  }
  function petBeschreibung(pe, P, sit) {
    var pet = pe && petNachKey[pe.k]; if (!pet) return "";
    var teile = [];
    var st = pet.st.filter(function (x) { return x[1] !== null && x[1] !== undefined; }).map(function (x) { return esc(statText(x[0], x[1])); });
    var tal = petTalente(pe).map(function (k) { var v = petTalentWert(k, pet.typ); var pt = D.begleiterTalente[k]; return esc(petTalentName(k, pet.typ)) + (v ? " (" + esc(statText(pt.c, v)) + ")" : ""); });
    if (pet.typ === "Buff") {
      teile.push("<b>" + t("petBuffHinweis") + "</b> " + st.concat(tal).join(" · "));
    } else {
      teile.push("<b>" + t("petEigen") + "</b> " + st.concat(tal).join(" · "));
      var ps = begleiterSchaden(pe, P, sit);
      if (ps) {
        teile.push(t("petSchaden", fmt(ps.treffer), fmt(ps.grund), fmt(ps.schnitt)));
        if (ps.cattiva) teile.push(t("petCattiva", fmt(Math.ceil(ps.treffer / 5))));
        teile.push(t("petDpsZeile", fmt(ps.dps), fmt(ps.aps, 2), ps.tempo ? t("petTempoPlus", fmt(ps.tempo)) : ""));
      }
    }
    return teile.join("<br>");
  }
  function zeigePetInfo() {
    var el = $("petInfo"); if (!el) return;
    el.innerHTML = petBeschreibung(zustand.ex.pet, vorbereiten(zustand.ex), zustand.sit);
  }
  function begleiterEvents() {
    $("begleiterBox").addEventListener("change", function (e) {
      var el = e.target, pe = zustand.ex.pet;
      if (el.id === "petWahl") { pe.k = el.value; pe.tal = []; if (!pe.lv) pe.lv = 10; baueBegleiter(); }
      else if (el.id === "petStufe") { pe.lv = +el.value; baueBegleiter(); }
      else if (el.hasAttribute("data-pet-tal")) { pe.tal = pe.tal || []; pe.tal[+el.getAttribute("data-pet-tal")] = el.value || null; zeigePetInfo(); }
      else return;
      speichern(); aktualisiere(false);
    });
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
    return icon(pet.k, "klein-icon") + "<b>" + esc(name(pet)) + "</b> (" + t("stK", pe.lv || 10) + ")" + (tal.length ? ": " + tal.join(" · ") : "") +
      (ps ? "<br><span class='klein'>" + t("petSchaden", fmt(ps.treffer), fmt(ps.grund), fmt(ps.schnitt)) + "<br>" + t("petDpsZeile", fmt(ps.dps), fmt(ps.aps, 2), ps.tempo ? t("petTempoPlus", fmt(ps.tempo)) : "") + "</span>" : "");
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
        (it ? '<span class="pick-anzeige">' + pickKnopfHtml(k) + "</span>" : '<span class="klein">' + t("frei") + "</span>") + "</div>" +
        (it ? '<div class="slot-details">' + detailsText(k, zustand.stufe) + "</div>" : "");
      box.appendChild(div);
    });
    var h = "";
    if (E && E.ex) {
      var opt = empfOptionen();
      var P = vorbereiten(E.ex);
      var tz = talentZusammenfassung(E.ex.talente, opt.skills, false);
      var ez = essenZusammenfassung(E.ex.essen);
      h += '<div class="extra-zeile"><div class="slot-name">' + t("ex_seelen") + "</div><div>" + seelenZusammenfassung(E.ex.seelen) + "</div></div>";
      h += '<div class="extra-zeile"><div class="slot-name">' + t("ex_talente") + "</div><div>" + (tz.length ? tz.join("<br>") : '<span class="klein">' + t("keineTalente") + "</span>") + "</div></div>";
      h += '<div class="extra-zeile"><div class="slot-name">' + t("ex_essen") + "</div><div>" + (ez.length ? ez.join("<br>") : '<span class="klein">' + t("keinEssen") + "</span>") + "</div></div>";
      h += '<div class="extra-zeile"><div class="slot-name">' + t("ex_pet") + "</div><div>" + petZusammenfassung(E.ex.pet, P, zustand.sit) + "</div></div>";
    }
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
    rows += zeile(t("z_waffe"), A.waffe ? esc(name(A.waffe)) + " (" + t("stK", A.stufe) + ")" : "–", B.waffe ? esc(name(B.waffe)) + " (" + t("stK", B.stufe) + ")" : "–", null, null, true);
    rows += zeile(t("z_grund"), A.grund !== undefined ? (A.grund === null ? '<span class="unbekannt">' + t("unbekannt") + "</span>" : fmt(A.grundMin) + "–" + fmt(A.grundMax)) : "–",
      B.grund !== undefined && B.grund !== null ? fmt(B.grundMin) + "–" + fmt(B.grundMax) : "–", A.grund, B.grund, true, "rel");
    rows += zeile(t("z_treffer"), fmt(A.treffer), fmt(B.treffer), A.treffer, B.treffer, true, "rel");
    if (!istIndex) rows += zeile(t("z_aps"), A.aps ? fmt(A.aps, 2) : (A.waffe ? '<span class="unbekannt">' + t("unbekannt") + "</span>" : "–"), B.aps ? fmt(B.aps, 2) : "–", A.aps, B.aps, true, "", 2);
    else rows += zeile(t("z_anzahl"), fmt(A.anzahl), fmt(B.anzahl), A.anzahl, B.anzahl, true, "");
    rows += zeile(t("z_tempo"), pct(A.tempoPct), pct(B.tempoPct), A.tempoPct, B.tempoPct, true, pk, 1);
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
    }
    rows += textZeile(t("z_seelenListe"), seelenZusammenfassung(zustand.ex.seelen), E ? seelenZusammenfassung(E.ex.seelen) : "–");
    var opt = empfOptionen();
    var ta = talentZusammenfassung(zustand.ex.talente, zustand.ex.skills, true), tb = E ? talentZusammenfassung(E.ex.talente, opt.skills, true) : [];
    rows += textZeile(t("z_talente"), ta.join("<br>") || "–", tb.join("<br>") || "–");
    var ea = essenZusammenfassung(zustand.ex.essen), eb = E ? essenZusammenfassung(E.ex.essen) : [];
    rows += textZeile(t("z_essen"), ea.join("<br>") || "–", eb.join("<br>") || "–");
    var pa = petNachKey[zustand.ex.pet.k], pb = E && E.ex.pet ? petNachKey[E.ex.pet.k] : null;
    rows += textZeile(t("z_pet"), pa ? esc(name(pa)) + " (" + t("stK", zustand.ex.pet.lv || 10) + ")" : "–", pb ? esc(name(pb)) + " (" + t("stK", E.ex.pet.lv || 10) + ")" : "–");
    var psa = a.pet, psb = b ? b.pet : null;
    rows += zeile(t("z_petDmg"), psa ? fmt(psa.schnitt) : "–", psb ? fmt(psb.schnitt) : "–", psa ? psa.schnitt : null, psb ? psb.schnitt : null, true, "rel");
    rows += zeile(t("z_petDps") + (istIndex ? " <span class='klein'>(" + t("z_petNichtIndex") + ")</span>" : ""), psa ? fmt(psa.dps) : "–", psb ? fmt(psb.dps) : "–", psa ? psa.dps : null, psb ? psb.dps : null, true, "rel");
    function setListe(r) {
      return r && r.sets && r.sets.length ? r.sets.map(function (s) { var set = D.sets[s.sk]; return esc(set ? set.name : s.sk) + " (" + t("teileX", s.n) + "): " + esc(s.v === null ? s.id : statText(s.id, s.v)); }).join("<br>") : "–";
    }
    rows += textZeile(t("z_sets"), setListe(a), setListe(b));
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
    $("empfKat").textContent = t("empfFuer", t("kat_" + zustand.kat), zustand.stufe ? t("stufeX", zustand.stufe) : t("grundstufe"));
    $("empfHinweis").textContent = zustand.kat === "summon" ? t("empfHinweisSummon") : t("empfHinweis");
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
        var o = empfOptionen();
        empfCache[sk] = empfehleAlles(zustand.kat, zustand.stufe, zustand.sit, o);
        zustand.empf = empfCache[sk];
        $("empfStatus").textContent = zustand.empf ? "" : t("keineWaffeKat");
      } finally {
        rechnetGerade = false;
        document.body.classList.remove("rechnet");
      }
      zeigeAlles();
      if (nochmal) { nochmal = false; aktualisiere(true); }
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
      h += '<tr><td class="name"><span class="name-zelle">' + icon(it.k) + '<span><span class="selten-' + esc(it.r) + '">' + esc(name(it)) + "</span>" + (it.up === false ? ' <span class="klein">' + t("nichtAufwertbar") + "</span>" : "") + zweitname + "</span></span></td><td>" + art + "</td><td>" + seltenHtml(it.r) +
        '</td><td class="zahl">' + it.l + '</td><td class="zahl">' + dmg + '</td><td class="zahl">' + aps + '</td><td class="werte">' + (werte.join("<br>") || "–") + "</td></tr>";
    });
    h += "</tbody>";
    $("listeTabelle").innerHTML = h;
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
    $("kategorie").value = zustand.kat;
    $("stufe").value = String(zustand.stufe);
    $("kategorie").addEventListener("change", function () { zustand.kat = this.value; speichern(); aktualisiere(true); });
    $("stufe").addEventListener("change", function () { zustand.stufe = +this.value; speichern(); aktualisiere(true); });
    alle("[data-sit]").forEach(function (cb) {
      var k = cb.getAttribute("data-sit");
      cb.checked = !!zustand.sit[k];
      cb.addEventListener("change", function () { zustand.sit[k] = cb.checked; speichern(); aktualisiere(true); });
    });
    $("empfSeelen").value = zustand.opt.seelen; $("empfStufen").value = zustand.opt.stufen; $("empfQual").value = zustand.opt.qual;
    $("empfSeelen").addEventListener("change", function () { zustand.opt.seelen = this.value; speichern(); aktualisiere(true); });
    $("empfStufen").addEventListener("change", function () { zustand.opt.stufen = this.value; speichern(); aktualisiere(true); });
    $("empfQual").addEventListener("change", function () { zustand.opt.qual = this.value; speichern(); aktualisiere(true); });
    $("uebernehmen").addEventListener("click", function () {
      var E = zustand.empf; if (!E) return;
      SLOTS.forEach(function (s) { zustand.eigene[s.id] = E.lo[s.id] || null; });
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
    skillsEvents(); essenEvents(); begleiterEvents();
    ["suche", "filterTyp", "filterSelten", "listeStufe", "nurKampf"].forEach(function (id) { $(id).addEventListener(id === "suche" ? "input" : "change", baueListe); });
    $("listeLate").checked = zustand.nurLate;
    $("listeLate").addEventListener("change", function () { zustand.nurLate = this.checked; speichern(); baueListe(); });
    renderAlles();
    aktualisiere(true);
  }

  // Für Tests von außen erreichbar
  window.CK_RECHNER = { berechne: berechne, empfehleAlles: empfehleAlles, gerichtWirkung: gerichtWirkung, vorbereiten: vorbereiten, kern: kern, gearSumme: gearSumme, begleiterSchaden: begleiterSchaden, zustand: zustand, setzeSprache: setzeSprache };
  start();
})();
