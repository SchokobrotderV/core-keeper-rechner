#!/usr/bin/perl
# Converts the first "return { ... }" Lua table literal in a file to JSON.
# usage: perl lua2json.pl in.lua out.json [startRegex]
use strict; use warnings; use utf8;
use JSON::PP;
my ($in, $out, $start) = @ARGV;
$start //= 'return\s*\{';
open my $fh, '<:utf8', $in or die "open $in: $!";
local $/; my $src = <$fh>; close $fh;
$src =~ /$start/g or die "start not found";
my $pos = pos($src) - 1;   # points at '{'
my $len = length $src;

sub ws {
  while ($pos < $len) {
    my $c = substr($src, $pos, 1);
    if ($c =~ /\s/) { $pos++; next; }
    if (substr($src, $pos, 2) eq '--') {
      if (substr($src, $pos, 4) eq '--[[') { my $e = index($src, ']]', $pos); $pos = $e + 2; next; }
      my $e = index($src, "\n", $pos); $pos = $e < 0 ? $len : $e + 1; next;
    }
    last;
  }
}
sub str {
  my $q = substr($src, $pos, 1); $pos++;
  my $s = '';
  while (1) {
    my $c = substr($src, $pos, 1); $pos++;
    last if $c eq $q;
    if ($c eq '\\') {
      my $n = substr($src, $pos, 1); $pos++;
      $s .= $n eq 'n' ? "\n" : $n eq 't' ? "\t" : $n;
    } else { $s .= $c; }
  }
  return $s;
}
sub value {
  ws();
  my $c = substr($src, $pos, 1);
  return table() if $c eq '{';
  return str() if $c eq '"' || $c eq "'";
  pos($src) = $pos;
  if ($src =~ /\G(-?(?:0x[0-9a-fA-F]+|\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+))/gc) {
    my $n = $1; $pos = pos($src); return 0 + ($n =~ /^-?0x/ ? hex($n) : $n);
  }
  pos($src) = $pos;
  if ($src =~ /\G(true|false|nil)\b/gc) {
    $pos = pos($src); return $1 eq 'true' ? JSON::PP::true : $1 eq 'false' ? JSON::PP::false : undef;
  }
  die "unexpected at $pos: " . substr($src, $pos, 60);
}
sub table {
  $pos++; # {
  my @arr; my %obj; my @order; my $hasKeys = 0;
  while (1) {
    ws();
    my $c = substr($src, $pos, 1);
    if ($c eq '}') { $pos++; last; }
    if ($c eq ',' || $c eq ';') { $pos++; next; }
    my $key;
    if ($c eq '[') {
      $pos++; my $k = value(); ws(); $pos++; # ]
      ws(); $pos++; # =
      $key = $k;
    } else {
      pos($src) = $pos;
      if ($src =~ /\G([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)/gc) { $key = $1; $pos = pos($src); }
    }
    my $v = value();
    if (defined $key) { $hasKeys = 1; push @order, "$key" unless exists $obj{"$key"}; $obj{"$key"} = $v; }
    else { push @arr, $v; }
  }
  return \@arr unless $hasKeys;
  for my $i (0 .. $#arr) { $obj{$i + 1} = $arr[$i]; }
  return \%obj;
}
my $data = table();
open my $oh, '>:raw', $out or die;
print $oh JSON::PP->new->utf8->canonical->encode($data);
close $oh;
print "ok $out\n";
