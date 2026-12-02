#!/usr/bin/perl
# Liest die offizielle Lokalisierung (I2 Localization) aus der Spieldatei resources.assets
# und schreibt eine Tabelle: Begriff <TAB> Englisch <TAB> Deutsch
# Aufruf: perl lokalisierung.pl "D:/SteamLibrary/steamapps/common/Core Keeper/CoreKeeper_Data/resources.assets" lokalisierung.tsv
use strict; use warnings;
my ($in, $out) = @ARGV;
open my $fh, '<:raw', $in or die "$in: $!";
local $/; my $b = <$fh>; close $fh;
my $len = length $b;
sub rstr { # liest Unity-String an Position p: int32 Länge + Bytes + Auffüllen auf 4
  my ($p) = @_;
  return undef if $p + 4 > $len;
  my $l = unpack('V', substr($b, $p, 4));
  return undef if $l < 0 || $l > 4000 || $p + 4 + $l > $len;
  my $s = substr($b, $p + 4, $l);
  my $np = $p + 4 + $l; $np += (4 - $np % 4) % 4;
  return ($s, $np);
}
my %seen; my $n = 0;
open my $oh, '>:raw', $out or die;
while ($b =~ /([\x03-\x60])\x00\x00\x00([A-Za-z][A-Za-z0-9_]{1,30}\/[A-Za-z0-9_ .\/-]+)/g) {
  my $start = $-[0];
  my ($term, $p) = rstr($start);
  next unless defined $term && $term =~ /^[A-Za-z0-9_ .\/-]+$/;
  next if $p + 8 > $len;
  my ($type, $cnt) = unpack('VV', substr($b, $p, 8));
  next unless $type <= 10 && $cnt >= 2 && $cnt <= 40;
  $p += 8;
  my @lang;
  for (1 .. $cnt) { my ($s, $np) = rstr($p); last unless defined $s; push @lang, $s; $p = $np; }
  next unless @lang == $cnt;
  next if $seen{$term}++;
  my ($en, $de) = @lang[0, 1];
  for ($en, $de) { $_ //= ''; s/[\t\r\n]+/ /g; }
  print $oh "$term\t$en\t$de\n"; $n++;
  pos($b) = $p;
}
close $oh;
print "Begriffe: $n\n";
