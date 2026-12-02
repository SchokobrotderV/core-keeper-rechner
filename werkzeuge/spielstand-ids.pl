#!/usr/bin/perl
# Erzeugt data/spielstand.js: Zuordnungstabellen für den Spielstand-Import.
# Der Spielstand speichert Gegenstände, Fähigkeiten und Effekte als Zahlen-IDs; diese Datei
# übersetzt sie in die Schlüssel aus data/items.js. Quelle sind dieselben Wiki-Datenmodule wie für items.js.
# usage: perl spielstand-ids.pl <tmp-Ordner mit obj.json, cond.json, skill.json, pet.json> <data/items.js> <data/spielstand.js>
use strict; use warnings;
use JSON::PP;
my ($dir, $itemsf, $out) = @ARGV;
die "usage: perl spielstand-ids.pl <tmp> <items.js> <out.js>\n" unless $out;
sub rj { my $f = shift; local $/; open my $h, '<:raw', $f or die "$f: $!"; return decode_json(<$h>); }
my $obj   = rj("$dir/obj.json");
my $cond  = rj("$dir/cond.json");
my $skill = rj("$dir/skill.json");
my $pet   = rj("$dir/pet.json");

# Schlüssel, die der Rechner kennt (Waffen, Ausrüstung, Begleiter, Zutaten)
my $items = do { local $/; open my $h, '<:raw', $itemsf or die "$itemsf: $!"; my $s = <$h>; $s =~ s/^.*?window\.CK_DATA\s*=\s*//s; $s =~ s/;\s*$//s; decode_json($s) };
my %bekannt;
$bekannt{$_->{k}} = 1 for @{$items->{waffen}}, @{$items->{ausruestung}}, @{$items->{begleiter}}, @{$items->{zutaten}};

my (%objekte, %gekocht);
for my $k (sort keys %$obj) {
  my $e = $obj->{$k}; next unless ref $e eq 'HASH';
  my $o = $e->{0}; next unless ref $o eq 'HASH' && defined $o->{id};
  my $istGekocht = grep { $_ eq 'CookedFood' } @{$o->{categories} || []};
  if ($istGekocht) { $gekocht{$o->{id}} = $k; next; }
  $objekte{$o->{id}} = $k if $bekannt{$k};
}

my %skills;
my $sk = $skill->{skills} || {};
for my $k (keys %$sk) {
  my $s = $sk->{$k}; next unless ref $s eq 'HASH' && defined $s->{id};
  $skills{$s->{id}} = [$k, $s->{baseFactor} + 0, $s->{mulFactor} + 0, ($s->{maxLevel} || 100) + 0];
}

my %bed;
for my $k (keys %$cond) { my $c = $cond->{$k}; $bed{$c->{id}} = $k if ref $c eq 'HASH' && defined $c->{id}; }

my %res = (
  hinweis => "Automatisch erzeugt von werkzeuge/spielstand-ids.pl aus den Wiki-Datenmodulen. Nicht von Hand bearbeiten.",
  objekte => \%objekte,          # Objekt-ID -> Schlüssel in items.js
  gekocht => \%gekocht,          # Objekt-ID gekochter Gerichte -> interner Name
  skills  => \%skills,           # Fähigkeits-ID -> [Schlüssel, Grund-EP, Faktor, max. Stufe]
  begleiterStufen => [($pet->{baseFactor} // 200) + 0, ($pet->{mulFactor} // 1.993) + 0, ($pet->{maxLevel} // 10) + 0],
  bedingungen => \%bed,          # Effekt-ID -> Effekt-Name
);
open my $oh, '>:raw', $out or die "$out: $!";
print $oh "// Core Keeper Schadensrechner – Zuordnungstabellen für den Spielstand-Import (automatisch erzeugt)\n";
print $oh "window.CK_SPIELSTAND = ", JSON::PP->new->canonical->encode(\%res), ";\n";
close $oh;
printf "ok %s: %d Objekte, %d Gerichte, %d Fähigkeiten, %d Effekte\n", $out, scalar(keys %objekte), scalar(keys %gekocht), scalar(keys %skills), scalar(keys %bed);
