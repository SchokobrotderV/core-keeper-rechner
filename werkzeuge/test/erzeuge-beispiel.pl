#!/usr/bin/perl
# Erzeugt einen ERFUNDENEN Test-Spielstand (werkzeuge/test/beispiel-spielstand.json).
# Er enthält nur die Felder, die der Import liest, mit ausgedachten Werten – keine Daten aus einem echten Spielstand.
use strict; use warnings;
my $out = $ARGV[0] || 'werkzeuge/test/beispiel-spielstand.json';
my @inv = map { [0, 0, 0, ''] } 0 .. 129; # [objectID, amount, variation, name]
my %setze = (
  0  => [8908, 900, 18, 'GalaxiteSword'],
  2  => [9132, 500, 20, 'SolariteCrossbow'],
  3  => [9550, 12, 9712 + 7901 * 65536, 'CookedSoupRare'],   # Gericht aus Schimmelhai + Fleisch, selten
  4  => [99999, 1, 0, 'FakeShovel'],                           # unbekannter Gegenstand -> wird ignoriert
  12 => [8974, 400, 16, 'HydraBoneSword'],
  13 => [18850, 1, 17, 'AtlantianWormRing'],
  20 => [1645, 7, 0, 'LarvaMeat'],                             # Zutat (kein Gericht)
  51 => [8557, 180, 20, 'AlienTechHelm'],
  52 => [8841, 1, 19, 'AtlantianWormNecklace'],
  53 => [8652, 200, 20, ''],                                   # ohne Namen -> Zuordnung über die Objekt-ID
  54 => [8738, 190, 18, 'AlienTechPantsArmor'],
  55 => [18850, 1, 20, 'AtlantianWormRing'],
  56 => [8892, 1, 15, 'BlackRing'],
  57 => [8364, 1, 16, 'HydraBoneShield'],
  58 => [8407, 1, 16, 'ScholarBag'],
  69 => [8566, 170, 17, 'ArcaneMonkHelm'],
  70 => [99998, 1, 5, 'FakeNecklace'],                         # angelegt, aber unbekannt
  71 => [8661, 170, 17, 'ArcaneMonkBreastArmor'],
  72 => [8747, 170, 17, 'ArcaneMonkPantsArmor'],
  75 => [8362, 1, 16, 'CoreEye'],
  83 => [1222, 6200, 0, 'PetDog'],                             # 6200 Erfahrung -> Stufe 6
  84 => [8300, 1, 0, 'Lantern'],
  86 => [8463, 1, 0, 'MediumPotionPouch'],
  87 => [9121, 750, 14, 'GalaxiteChakram'],                    # im Beutel
);
$inv[$_] = $setze{$_} for keys %setze;
my $items = join(",", map { sprintf('{"amount":%d,"objectID":%d,"variation":%d,"variationUpdateCount":0}', $_->[1], $_->[0], $_->[2]) } @inv);
my $names = join(",", map { qq("$_->[3]") } @inv);
open my $o, '>:raw', $out or die "$out: $!";
print $o <<"JSON";
{"version":18,
"inventory":[$items],
"inventoryObjectNames":[$names],
"skills":[{"skillID":2,"value":20001},{"skillID":0,"value":60000},{"skillID":5,"value":3000},{"skillID":3,"value":50000},{"skillID":42,"value":10}],
"skillTalentTreeDatas":[{"points":[5,5,5,0,5,0,5,0],"skillTreeID":2},{"points":[3],"skillTreeID":5}],
"collectedSouls":[1,2,3,6],
"disabledSoulPowers":[2],
"conditionsList":[{"Duration":600,"Id":10,"Timer":412.5,"Value":386},{"Duration":600,"Id":150,"Timer":400,"Value":133},{"Duration":600,"Id":12,"Timer":380,"Value":14},{"Duration":Infinity,"Id":199,"Timer":-5,"Value":25},{"Duration":-1,"Id":43,"Timer":-0.1,"Value":100}],
"maxHealth":500}
JSON
close $o;
print "ok $out\n";
