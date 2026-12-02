#!/usr/bin/perl
# Builds data/items.js from the fandom game-data modules (converted to JSON) and
# cross-checks base weapon damage against the Bloxodes list (raw.json).
# usage: perl gen.pl <fdDir> <raw.json> <out items.js>
use strict; use warnings; use utf8;
use JSON::PP;
binmode STDOUT, ':utf8';
my ($fd, $rawf, $out) = @ARGV;
sub rj { my $f = shift; local $/; open my $h, '<:raw', $f or die "$f: $!"; return decode_json(<$h>); }
my $obj  = rj("$fd/obj.json");
my $cond = rj("$fd/cond.json");
my $sb   = rj("$fd/setbonus.json")->{setBonuses};
my $sets = rj("$fd/sets.json");
my $raw  = ($rawf && -e $rawf) ? rj($rawf) : [];
# optional 4th argument: localization table (term TAB english TAB german) from werkzeuge/lokalisierung.pl
my $locf = $ARGV[3];
my %LOC;
if ($locf && -e $locf) {
  open my $lh, '<:raw', $locf or die "$locf: $!";
  while (my $l = <$lh>) { chomp $l; utf8::decode($l); my ($t, $en, $de) = split /\t/, $l, 3; $LOC{$t} = [$en // '', $de // ''] if defined $t; }
  close $lh;
}
sub loc { my $t = shift; my $e = $LOC{$t} or return undef; my $d = $e->[1]; return (defined $d && $d =~ /\S/) ? $d : undef; }

my %slotOf = (Helm => 'head', BreastArmor => 'chest', PantsArmor => 'legs', Necklace => 'necklace',
  Ring => 'ring', Offhand => 'offhand', Bag => 'bag', Pouch => 'bag', Lantern => 'lantern');

my %usedCond;
my $dec = sub { my $id = shift; my $c = $cond->{$id} or return 0; return $c->{showDecimal} ? 1 : 0; };

# level map {lvl: v} -> [base, [v_base..v_max]] ; scalar -> scalar
sub lvarr {
  my ($m, $div) = @_;
  return undef unless defined $m;
  if (!ref $m) { return $div ? $m / 10 : $m; }
  if (ref $m eq 'ARRAY') { return [map { $div ? $_ / 10 : $_ } @$m]; } # range values: keep as list
  my @ks = sort { $a <=> $b } grep { /^\d+$/ } keys %$m;
  return undef unless @ks;
  my @v;
  my $last;
  for my $l ($ks[0] .. $ks[-1]) {
    my $x = exists $m->{$l} ? $m->{$l} : $last;
    $x = $x / 10 if $div && defined $x && !ref $x;
    push @v, $x; $last = $m->{$l} if exists $m->{$l};
  }
  return { b => $ks[0], v => \@v };
}

# set membership: piece key -> set bonus key ; names from sets.json
my %setOfPiece; my %setName;
for my $name (keys %$sets) { my $p = $sets->{$name}; next unless ref $p eq 'ARRAY'; $setName{join ',', sort @$p} = $name; }
my %setsOut;
for my $sk (sort keys %$sb) {
  my $s = $sb->{$sk};
  my @pieces = @{$s->{availablePieces} || []};
  my $nm = $setName{join ',', sort @pieces};
  if (!$nm) { # try any sets.json entry sharing a piece
    for my $name (keys %$sets) { my %h = map { $_ => 1 } @{$sets->{$name}}; if (grep { $h{$_} } @pieces) { $nm = $name; last; } }
  }
  my @bon;
  for my $b (@{$s->{bonuses} || []}) {
    my $cid = $b->{condition}{id}; $usedCond{$cid} = 1;
    push @bon, { n => $b->{requiredPieces}, id => $cid, v => lvarr($b->{condition}{value}, $dec->($cid)) };
  }
  if (!$nm) { # readable fallback from the internal key, e.g. LarvaRingAndNecklace -> "Larva Ring and Necklace" (set)
    ($nm = $sk) =~ s/([a-z])([A-Z])/$1 $2/g; $nm =~ s/\bAnd\b/and/g; $nm =~ s/ Set$//; $nm .= ' (Set)';
  }
  $setsOut{$sk} = { name => ($nm // $sk), pieces => \@pieces, bonuses => \@bon };
  push @{$setOfPiece{$_}}, $sk for @pieces;
}

# Bloxodes lookup by lowercased name
my %blox; for my $r (@$raw) { $blox{lc $r->{name}} = $r; }

my (@weapons, @gear);
my %stats = (weapons => 0, weaponsFull => 0, gear => 0, gearFull => 0, bxSame => 0, bxDiff => 0, bxNone => 0);
my @diffs; my @missing;
for my $key (sort keys %$obj) {
  my $o = $obj->{$key}{0};
  next unless ref $o eq 'HASH';
  my @cats = @{$o->{categories} || []};
  next unless grep { $_ eq 'Equipment' } @cats;
  my $t = $o->{type} // '';
  my %it = (k => $key, n => $o->{name}, r => $o->{rarity}, l => $o->{level});
  $it{d} = $o->{description} if defined $o->{description} && !ref $o->{description};
  my $tags = join ',', @{$o->{tags} || []};
  $it{up} = ($tags =~ /CanBeUpgraded/) ? JSON::PP::true : JSON::PP::false;
  my @st;
  for my $c (@{($o->{equipped} || {})->{conditions} || []}) {
    my $cid = $c->{id}; $usedCond{$cid} = 1;
    push @st, [$cid, lvarr($c->{value}, $dec->($cid))];
  }
  $it{st} = \@st if @st;
  $it{set} = $setOfPiece{$key} if $setOfPiece{$key};

  my $isWeapon = (grep { /^(MeleeWeapon|RangeWeapon|MagicWeapon)$/ } @cats) && $t =~ /Weapon$/;
  if ($isWeapon) {
    my $cat = (grep { $_ eq 'MagicWeapon' } @cats) ? 'magic' : (grep { $_ eq 'RangeWeapon' } @cats) ? 'range' : 'melee';
    $cat = 'summon' if $t eq 'SummoningWeapon';
    $it{c} = $cat;
    $it{wt} = $t;
    my ($dt, $dm);
    if ($o->{meleeDamage}) { ($dt, $dm) = ('melee', $o->{meleeDamage}); }
    elsif ($o->{rangeDamage}) { ($dt, $dm) = ('range', $o->{rangeDamage}); }
    elsif ($o->{magicDamage}) { ($dt, $dm) = ('magic', $o->{magicDamage}); }
    if ($o->{minion}) { $dt = 'minion'; $dm = $o->{minion}{damage}; $it{mt} = $o->{minion}{type}; }
    $it{dt} = $dt if $dt;
    $it{dmg} = lvarr($dm, 0) if $dm;
    $it{cd} = $o->{cooldown} if defined $o->{cooldown};
    $it{mana} = lvarr($o->{mana}, 0) if $o->{mana};
    $it{sec} = $o->{secondaryUse} if $o->{secondaryUse};
    my @miss;
    push @miss, 'Schaden' unless $it{dmg};
    push @miss, 'Angriffstempo' unless defined $it{cd} || $cat eq 'summon';
    $it{miss} = \@miss if @miss;
    if ($key eq 'BlizzardStaff') { $it{hinweis} = 'Schaden fehlt in den Spieldaten-Modulen. Laut wikiwiki.jp: 461–563 Magieschaden über 8 Sekunden (Stufe 14) bzw. 663–809 (Stufe 20). Weil das Schaden über Zeit ist, wird dieser Stab nicht in den DPS-Vergleich einbezogen.'; }
    $stats{weapons}++; $stats{weaponsFull}++ unless @miss;
    push @missing, "$o->{name}: " . join('/', @miss) if @miss;
    # cross-check base damage with Bloxodes
    my $b = $blox{lc $o->{name}};
    if ($b && $it{dmg} && $b->{facts}{Damage} && $b->{facts}{Damage} =~ /(\d+)\s*-\s*(\d+)/) {
      my ($bmin, $bmax) = ($1, $2);
      my $v = $it{dmg}{v}[0];
      my $lo = $v - (int(abs($v) * 0.1) || 1); my $hi = $v + (int(abs($v) * 0.1) || 1);
      if (abs($lo - $bmin) <= 1 && abs($hi - $bmax) <= 1) { $it{bx} = 1; $stats{bxSame}++; }
      else { $it{bx} = 0; $stats{bxDiff}++; push @diffs, "$o->{name}: fandom $lo-$hi vs bloxodes $bmin-$bmax"; }
    } else { $stats{bxNone}++; }
    push @weapons, \%it;
  } elsif (my $slot = $slotOf{$t}) {
    $it{s} = $slot;
    $it{bait} = JSON::PP::true if grep { $_ eq 'Bait' } @cats;
    $stats{gear}++;
    if (@st || $it{set}) { $stats{gearFull}++; } else { $it{ks} = JSON::PP::true; $stats{gearNoCombat}++; }
    push @gear, \%it;
  }
}

# ---------------- v2: Fähigkeiten/Talente, Begleiter, Zutaten, Seelen ----------------
my $skillData = -e "$fd/skill.json" ? rj("$fd/skill.json") : { skills => {}, talents => {} };
my $petData   = -e "$fd/pet.json"   ? rj("$fd/pet.json")   : { talents => {}, petTypes => {} };
my $sc = sub { my ($id, $v) = @_; return undef unless defined $v && !ref $v; $usedCond{$id} = 1; return $dec->($id) ? $v / 10 : $v; };

my @skillsOut;
for my $sk (sort { $skillData->{skills}{$a}{id} <=> $skillData->{skills}{$b}{id} } keys %{$skillData->{skills}}) {
  my $s = $skillData->{skills}{$sk};
  my @tal;
  for my $i (sort { $a <=> $b } keys %{$s->{talents}}) {
    my $tk = $s->{talents}{$i}; my $t = $skillData->{talents}{$tk} or next;
    push @tal, { k => $tk, n => $t->{displayName}, de => loc("SkillTalents/$tk"), i => 0 + $i, tier => $t->{tier},
      c => $t->{condition}, pp => $sc->($t->{condition}, $t->{conditionValuePerPoint}) };
  }
  push @skillsOut, { k => $sk, n => $s->{displayName}, de => loc("Skills/$sk"), c => $s->{condition},
    pl => $sc->($s->{condition}, $s->{conditionValuePerLevel}), max => $s->{maxLevel}, t => \@tal };
}

my %petTalOut;
for my $tk (sort keys %{$petData->{talents}}) {
  my $t = $petData->{talents}{$tk};
  my %n = ref $t->{displayName} eq 'HASH' ? %{$t->{displayName}} : ();
  my %nde;
  for my $ty (qw(melee range buff)) { my $d = loc("PetTalents/$tk" . ucfirst $ty); $nde{$ty} = $d if $d; }
  $petTalOut{$tk} = { c => $t->{condition}, v => $sc->($t->{condition}, $t->{value}), bv => $sc->($t->{condition}, $t->{buffValue}),
    n => \%n, de => \%nde, ov => $t->{multiplierOverrides} };
}
my %crossMult = (PetMomo => 10, PetDave => 5);
my @petsOut;
for my $key (sort keys %$obj) {
  my $o = $obj->{$key}{0};
  next unless ref $o eq 'HASH' && $o->{pet} && grep { $_ eq 'Pet' } @{$o->{categories} || []};
  my $ty = $o->{pet}{type};
  my @c = map { [$_->{id}, $sc->($_->{id}, $_->{value})] } @{$o->{conditions} || []};
  my $mult = $crossMult{$key} // ($petData->{petTypes}{$ty} ? $petData->{petTypes}{$ty}{damageMultiplier} : undef);
  push @petsOut, { k => $key, n => $o->{name}, de => loc("Items/$key"), typ => $ty, st => \@c, tal => $o->{pet}{talents} || [],
    mult => $mult, cattiva => ($key eq 'PetMeleeCat' ? JSON::PP::true : JSON::PP::false) };
}

my @zutOut;
for my $key (sort keys %$obj) {
  my $o = $obj->{$key}{0};
  next unless ref $o eq 'HASH' && $o->{consumed} && $o->{consumed}{cookedConditions};
  my @cc;
  for my $c (@{$o->{consumed}{cookedConditions}}) {
    next if $c->{id} eq 'HungerAddition';
    my $d = $c->{duration};
    my $perm = (!defined $d || $d eq 'Infinity' || $d == 0) ? 1 : 0;
    push @cc, [$c->{id}, $sc->($c->{id}, $c->{value}), ($perm ? 0 : 0 + $d)];
  }
  push @zutOut, { k => $key, n => $o->{name}, de => loc("Items/$key"), gold => ($o->{consumed}{rareIngredient} ? JSON::PP::true : JSON::PP::false),
    fisch => (($o->{ingredient} && ($o->{ingredient}{type} // '') eq 'Fish') ? JSON::PP::true : JSON::PP::false), cc => \@cc };
}
$usedCond{$_} = 1 for qw(WellFedDamageIncrease ChanceToDealTripleDamage);

my @seelenOut = (
  { k => 'azeos',   nr => 1, n => 'Soul of Azeos',   de => loc('Souls/SoulTitle1'), wirkung => '+10% chance to spawn a thunder beam on melee critical hits' },
  { k => 'omoroth', nr => 2, n => 'Soul of Omoroth', de => loc('Souls/SoulTitle2'), wirkung => '+3% chance on a non-explosive ranged hit (incl. magic projectiles) to spawn a soul tornado' },
  { k => 'raakar',  nr => 3, n => 'Soul of Ra-Akar', de => loc('Souls/SoulTitle3'), wirkung => '+5% chance on a non-explosive melee or ranged hit to spawn an ancient projectile' },
  { k => 'druidra', nr => 4, n => 'Soul of Druidra', de => loc('Souls/SoulTitle4'), wirkung => '+10% health' },
  { k => 'crydra',  nr => 5, n => 'Soul of Crydra',  de => loc('Souls/SoulTitle5'), wirkung => '+10% armor' },
  { k => 'pyrdra',  nr => 6, n => 'Soul of Pyrdra',  de => loc('Souls/SoulTitle6'), wirkung => '+10% damage' },
);

# German names for gear/weapons
for my $it (@weapons, @gear) { my $d = loc("Items/$it->{k}"); $it->{de} = $d if $d; }
my %locStat;
for my $grp (['waffen', \@weapons], ['ausruestung', \@gear], ['zutaten', \@zutOut], ['begleiter', \@petsOut]) {
  for my $it (@{$grp->[1]}) { $locStat{$grp->[0]}{ges}++; $locStat{$grp->[0]}{de}++ if $it->{de}; push @{$locStat{$grp->[0]}{ohne}}, $it->{n} unless $it->{de}; }
}
for my $s (@skillsOut) { $locStat{skills}{ges}++; $locStat{skills}{de}++ if $s->{de}; for my $t (@{$s->{t}}) { $locStat{talente}{ges}++; $locStat{talente}{de}++ if $t->{de}; push @{$locStat{talente}{ohne}}, $t->{n} unless $t->{de}; } }
for my $s (@seelenOut) { $locStat{seelen}{ges}++; $locStat{seelen}{de}++ if $s->{de}; }
for my $t (values %petTalOut) { $locStat{begleiterTalente}{ges}++; $locStat{begleiterTalente}{de}++ if %{$t->{de}}; }
$stats{lokalisierung} = { map { $_ => { ges => $locStat{$_}{ges} // 0, de => $locStat{$_}{de} // 0 } } keys %locStat };

my %condOut;
for my $id (sort keys %usedCond) {
  my $c = $cond->{$id};
  $condOut{$id} = $c ? { t => $c->{description}, p => ($c->{descriptionIsAPercentage} ? 1 : 0), ($c->{showDecimal} ? (d => 1) : ()) } : { t => $id, p => 0 };
  my $l = $LOC{"Conditions/$id"} || $LOC{"ConditionEffect/$id"};
  if ($l && $l->[1]) { (my $d = $l->[1]) =~ s/\{0\}/%s/g; $condOut{$id}{td} = $d; }
}

my $data = {
  meta => {
    spielversion => '1.3.1.1',
    erzeugt => '2026-12-02',
    quellen => [
      { id => 'F', name => 'Core Keeper Wiki (Fandom) – Datenmodule aus den Spieldateien (Module:ObjectInfo/data, Module:SetBonusInfo/data, Module:ConditionInfo/data)',
        url => 'https://core-keeper.fandom.com/wiki/Module:ObjectInfo/data', stand => 'Modul zuletzt bearbeitet 2026-12-01, enthält Inhalte bis Spielversion 1.3.1.1' },
      { id => 'B', name => 'Bloxodes – Core Keeper Waffenliste (Gegenprüfung des Grundschadens)', url => 'https://bloxodes.com/wiki/core-keeper/weapons', stand => 'aktualisiert 2026-11-18' },
      { id => 'W', name => 'Core Keeper 日本語 Wiki (wikiwiki.jp) – Werte je Aufwertungsstufe (Stichproben-Gegenprüfung)', url => 'https://wikiwiki.jp/core_keeper/アイテムレベル', stand => 'Daten bis Version 1.3.1.1 (2026-11-30)' },
      { id => 'R', name => 'Core Keeper Wiki (Fandom) – Seiten „Critical hit“, „Damage“, „Summon weapons“ (Rechenregeln)', url => 'https://core-keeper.fandom.com/wiki/Critical_hit', stand => 'Spielversion 1.3.0.6' },
      { id => 'K', name => 'KosGames – „Core Keeper: Damage Calculation Guide“ (Verrechnung der %-Boni)', url => 'https://kosgames.com/core-keeper-damage-calculation-guide-46434/', stand => 'Spielversion 0.7.0.4 (älter!)' },
      { id => "S", name => "Core Keeper (Spieldateien des Besitzers, nur gelesen) – offizielle Lokalisierung (deutsche/englische Namen) und StreamingAssets/Conf/Talents (Talentwerte)", url => "", stand => "Spielversion 1.3.1.0-bf08 (Steam-Build 26597140)" },
      { id => "T", name => "Core Keeper Wiki (Fandom) – Module:SkillInfo/data, Module:PetInfo/data und Seiten „Souls“, „Cooking“, „Pets“, „Skills“", url => "https://core-keeper.fandom.com/wiki/Module:SkillInfo/data", stand => "abgerufen 2026-12-02" },
    ],
    statistik => \%stats,
  },
  bedingungen => \%condOut,
  sets => \%setsOut,
  waffen => \@weapons,
  ausruestung => \@gear,
  faehigkeiten => \@skillsOut,
  seelen => \@seelenOut,
  zutaten => \@zutOut,
  begleiter => \@petsOut,
  begleiterTalente => \%petTalOut,
};
my $json = JSON::PP->new->utf8(0)->canonical->encode($data);
open my $oh, '>:utf8', $out or die;
print $oh "// Core Keeper Schadensrechner – Spieldaten\n";
print $oh "// Automatisch erzeugt am 2026-12-02 aus den Datenmodulen des Core-Keeper-Wikis (Fandom), Spielversion 1.3.1.1.\n";
print $oh "// Aufbau: waffen[] / ausruestung[] mit Werten je Stufe: {b: Grundstufe, v: [Wert bei Stufe b, b+1, ... ]}.\n";
print $oh "// Prozentwerte sind bereits in % angegeben (z. B. 4.8 = +4,8 %). Fehlende Felder werden als „unbekannt“ angezeigt.\n";
print $oh "window.CK_DATA = $json;\n";
close $oh;
print JSON::PP->new->canonical->encode(\%stats), "\n";
print "DIFFS:\n", join("\n", @diffs), "\n";
print "MISSING (", scalar(@missing), "):\n", join("\n", @missing), "\n";
