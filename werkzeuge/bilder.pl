#!/usr/bin/perl
# Lädt die Gegenstands-Bilder (Icons) von den Dateiseiten des Core-Keeper-Wikis (Fandom)
# nach assets/icons/<Schlüssel>.png und schreibt data/bilder.js (welche Bilder es gibt).
# Aufruf (im Projektordner, Git Bash): perl werkzeuge/bilder.pl
# Braucht curl. Bereits vorhandene Bilder werden nicht neu geladen.
use strict; use warnings;
use JSON::PP;
my $api = 'https://core-keeper.fandom.com/api.php';
my $dir = 'assets/icons';
mkdir 'assets'; mkdir $dir;

local $/;
open my $fh, '<:raw', 'data/items.js' or die "data/items.js: $!";
my $s = <$fh>; close $fh;
$s =~ s/^.*?window\.CK_DATA = //s; $s =~ s/;\s*$//;
my $d = JSON::PP->new->utf8->decode($s);

my %name; # Schlüssel -> englischer Name
for my $grp (qw(waffen ausruestung zutaten begleiter)) { $name{$_->{k}} = $_->{n} for @{$d->{$grp} || []}; }
my @keys = sort keys %name;

sub uri { my $x = shift; utf8::encode($x) if utf8::is_utf8($x); $x =~ s/([^A-Za-z0-9\-._~])/sprintf('%%%02X', ord $1)/ge; return $x; }

my %url;
for (my $i = 0; $i < @keys; $i += 50) {
  my @b = @keys[$i .. ($i + 49 < $#keys ? $i + 49 : $#keys)];
  my %titel = map { ("File:$name{$_}.png" => $_) } @b;
  my $q = join '|', map { "File:$name{$_}.png" } @b;
  my $res = `curl -s --max-time 60 "$api?action=query&prop=imageinfo&iiprop=url&format=json&formatversion=2&redirects=1&titles=@{[uri($q)]}"`;
  my $j = eval { decode_json($res) } or do { warn "Antwort nicht lesbar (Block $i)\n"; next; };
  my %norm; $norm{$_->{to}} = $_->{from} for @{$j->{query}{normalized} || []};
  my %redir; $redir{$_->{to}} = $_->{from} for @{$j->{query}{redirects} || []};
  for my $p (@{$j->{query}{pages} || []}) {
    next unless $p->{imageinfo};
    my $t = $p->{title};
    $t = $redir{$t} if $redir{$t};
    $t = $norm{$t} if $norm{$t};
    my $k = $titel{$t}; next unless $k;
    $url{$k} = $p->{imageinfo}[0]{url};
  }
}

my $cfg = '';
for my $k (sort keys %url) {
  next if -s "$dir/$k.png";
  $cfg .= "url = \"$url{$k}&format=original\"\noutput = \"$dir/$k.png\"\n";
}
printf "Bild-Adressen gefunden: %d\n", scalar(keys %url);
if ($cfg) {
  open my $c, '>', "$dir/.curl.cfg" or die; print $c $cfg; close $c;
  system('curl', '-s', '-A', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36', '-e', 'https://core-keeper.fandom.com/', '-H', 'Accept: image/png,image/*;q=0.8', '--parallel', '--parallel-max', '8', '--max-time', '60', '-K', "$dir/.curl.cfg");
  unlink "$dir/.curl.cfg";
}
my %da;
for my $k (@keys) {
  my $f = "$dir/$k.png";
  next unless -s $f;
  open my $p, '<:raw', $f or next; read $p, my $sig, 8; close $p;
  if ($sig eq "\x89PNG\r\n\x1a\n") { $da{$k} = 1; } else { unlink $f; }
}
my @fehlt = grep { !$da{$_} } @keys;
open my $o, '>:utf8', 'data/bilder.js' or die;
print $o "// Welche Gegenstands-Bilder in assets/icons/ liegen (Quelle: Dateiseiten des Core-Keeper-Wikis auf Fandom).\n";
print $o "// Die Bilder gehören dem Spielentwickler (Pugstorm / Fireshine Games). Erzeugt mit werkzeuge/bilder.pl.\n";
print $o 'window.CK_BILDER = ' . JSON::PP->new->canonical->encode({ quelle => 'Core Keeper Wiki (Fandom), Dateiseiten „File:<Name>.png“', da => \%da }) . ";\n";
close $o;
printf "Bilder: %d von %d\n", scalar(keys %da), scalar(@keys);
binmode STDOUT, ':utf8';
print "Ohne Bild: ", join(', ', map { $name{$_} } @fehlt), "\n";
