#!/usr/bin/env bash
# Deterministic tileable PBR texture set for E10 (ADR-004).
# Pure ImageMagick + bash arithmetic: no network, no PIL, no numpy.
# Every output is reproducible from this script, so e10/textures/ can always be
# regenerated and byte-compared.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
out="${here}/../textures"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"

# Deterministic little PRNG (same LCG family as the generators).
seed=20261203
rnd() { # lo hi -> integer in [lo, hi)
  seed=$(( (1103515245 * seed + 12345) & 0x7fffffff ))
  echo $(( $1 + (seed >> 8) % ($2 - $1) ))
}

# Height field -> tangent-space normal map, computed from real gradients.
# Height field -> tangent-space normal map, via the stdlib-only python tool.
normalmap() { # in out strength
  convert "$1" -colorspace gray -depth 8 "$tmp/nm_in.pgm"
  python3 "${here}/normalmap.py" "$tmp/nm_in.pgm" "$2" "${3:-2.0}"
}

finish() { convert "$1" -depth 8 -strip -quality "${3:-88}" "$2"; }

# =========================================================== limestone =======
# Coursed rubble fieldstone: 11 rows, stones 70..210 px, mortar joints, then a
# fine grain pass. Stones wrapping the right edge are redrawn on the left, so
# the result tiles in both directions.
convert -size 1024x1024 xc:'#6b6459' "$tmp/stone.png"
rowh=95
y=0
while [ $y -lt 1024 ]; do
  x=$(( -$(rnd 0 120) ))
  while [ $x -lt 1024 ]; do
    w=$(rnd 78 208)
    h=$(( rowh - $(rnd 6 10) ))
    dy=$(( $(rnd 0 4) - 2 ))
    tone=$(( 118 + $(rnd 0 46) ))
    r=$tone; g=$(( tone - $(rnd 4 11) )); b=$(( tone - $(rnd 14 26) ))
    x2=$(( x + w )); y2=$(( y + dy + h ))
    convert "$tmp/stone.png" -fill "rgb($r,$g,$b)" \
      -draw "roundrectangle $x,$(( y + dy )) $x2,$y2 9,9" \
      -fill "rgba(255,250,240,0.10)" \
      -draw "roundrectangle $(( x + 4 )),$(( y + dy + 3 )) $(( x2 - 6 )),$(( y2 - 10 )) 7,7" \
      -fill "rgba(0,0,0,0.13)" \
      -draw "roundrectangle $(( x + 2 )),$(( y2 - 8 )) $(( x2 - 4 )),$y2 6,6" \
      "$tmp/stone.png"
    if [ $x2 -gt 1024 ]; then
      convert "$tmp/stone.png" -fill "rgb($r,$g,$b)" \
        -draw "roundrectangle $(( x - 1024 )),$(( y + dy )) $(( x2 - 1024 )),$y2 9,9" \
        "$tmp/stone.png"
    fi
    x=$(( x2 + $(rnd 5 12) ))
  done
  y=$(( y + rowh ))
done
convert -seed 7 -size 1024x1024 plasma:fractal -colorspace gray -blur 0x0.8 \
  -evaluate multiply 0.30 +level 46%,54% "$tmp/grit.png"
convert "$tmp/stone.png" "$tmp/grit.png" -compose overlay -composite \
  -modulate 104,58,100 -blur 0x0.4 -level 12%,96% "$tmp/limestone_color.png"

# ============================================================== walnut =======
# Vertical grain over a warm dark brown, 0.5 m tile.
convert -size 1024x1024 xc:'#4d3220' "$tmp/walnut.png"
for i in $(seq 1 260); do
  x=$(rnd 0 1024)
  w=$(rnd 1 4)
  a=$(rnd 4 16)
  if [ $(( i % 3 )) -eq 0 ]; then col="rgba(20,11,5,0.$a)"; else col="rgba(122,82,48,0.$a)"; fi
  convert "$tmp/walnut.png" -fill "$col" -stroke none \
    -draw "rectangle $x,0 $(( x + w )),1023" "$tmp/walnut.png"
done
for i in $(seq 1 22); do
  x=$(rnd 0 1024); yy=$(rnd 60 964); w=$(rnd 90 240); h=$(rnd 26 70)
  convert "$tmp/walnut.png" -fill 'rgba(28,16,8,0.22)' -stroke 'rgba(28,16,8,0.30)' \
    -draw "path 'M $x,$yy C $(( x + w / 3 )),$(( yy - h )) $(( x + 2 * w / 3 )),$(( yy + h )) $(( x + w )),$yy'" \
    -strokewidth 2 "$tmp/walnut.png"
done
convert "$tmp/walnut.png" -blur 0x0.5 -modulate 104,104,100 "$tmp/walnut_color.png"

# ============================================================= plaster =======
# Limewash render: near-flat cream with soft mottling.
convert -seed 31 -size 1024x1024 plasma:fractal -colorspace gray -blur 0x3 \
  -auto-level "$tmp/mottle.png"
convert -size 1024x1024 xc:'#efe5d4' \
  \( "$tmp/mottle.png" -evaluate multiply 0.07 -evaluate add 48% \) \
  -compose softlight -composite -modulate 101,97,100 "$tmp/plaster_color.png"

# =============================================================== floor =======
# 8 wide dark planks per 2.24 m tile, each board its own tone and grain.
convert -size 1024x1024 xc:'#3a2718' "$tmp/floor.png"
bh=128
for i in $(seq 0 7); do
  y=$(( i * bh ))
  tone=$(( 48 + $(rnd 0 26) ))
  r=$tone; g=$(( tone - 8 + $(rnd 0 6) )); b=$(( tone - 18 ))
  convert "$tmp/floor.png" -fill "rgb($r,$g,$b)" \
    -draw "rectangle 0,$y 1023,$(( y + bh - 3 ))" "$tmp/floor.png"
  for k in $(seq 1 26); do
    yy=$(( y + $(rnd 2 $(( bh - 4 ))) ))
    convert "$tmp/floor.png" -fill "rgba(18,10,5,0.16)" -stroke none \
      -draw "rectangle 0,$yy 1023,$(( yy + $(rnd 1 2) ))" "$tmp/floor.png"
  done
  jx=$(rnd 120 900)
  convert "$tmp/floor.png" -fill 'rgba(10,6,3,0.75)' \
    -draw "rectangle 0,$y 1023,$(( y + 2 ))" \
    -draw "rectangle $jx,$y $(( jx + 2 )),$(( y + bh - 3 ))" "$tmp/floor.png"
  kx=$(rnd 60 940); ky=$(( y + bh / 2 + $(rnd -20 20) ))
  convert "$tmp/floor.png" -fill 'rgba(16,9,4,0.45)' -stroke 'rgba(16,9,4,0.30)' \
    -draw "ellipse $kx,$ky 11,5 0,360" "$tmp/floor.png"
done
convert "$tmp/floor.png" -blur 0x0.45 -modulate 106,96,100 "$tmp/floor_color.png"

# =============================================================== cloth =======
# Red tartan with cream overcheck, 0.4 m tile.
convert -size 512x512 xc:'#6f2422' \
  -fill '#7d2b28' -draw "rectangle 0,0 511,60" \
  -fill '#8c322e' -draw "rectangle 170,0 300,511" \
  -fill 'rgba(232,206,176,0.55)' -draw "rectangle 0,246 511,256" \
  -fill 'rgba(232,206,176,0.55)' -draw "rectangle 96,0 104,511" \
  -fill 'rgba(30,40,30,0.45)' -draw "rectangle 0,120 511,126" \
  -fill 'rgba(30,40,30,0.45)' -draw "rectangle 380,0 386,511" \
  -blur 0x0.5 "$tmp/plaid.png"
convert -seed 61 -size 512x512 plasma:fractal -colorspace gray -blur 0x0.7 \
  -evaluate multiply 0.28 +level 46%,54% "$tmp/weave.png"
convert "$tmp/plaid.png" "$tmp/weave.png" -compose overlay -composite \
  -modulate 100,92,100 "$tmp/cloth_plaid.png"

# Cream knitted throw / stocking knit, 0.3 m tile.
convert -size 256x256 xc:'#e8dcc6' "$tmp/knit.png"
for yy in $(seq 0 16 255); do
  convert "$tmp/knit.png" -stroke 'rgba(150,132,104,0.35)' -strokewidth 1 \
    -draw "path 'M 0,$yy Q 32,$(( yy + 14 )) 64,$yy Q 96,$(( yy - 14 )) 128,$yy Q 160,$(( yy + 14 )) 192,$yy Q 224,$(( yy - 14 )) 256,$yy'" \
    "$tmp/knit.png"
done
for xx in $(seq 0 8 255); do
  convert "$tmp/knit.png" -stroke 'rgba(255,250,240,0.22)' -strokewidth 1 \
    -draw "line $xx,0 $xx,255" "$tmp/knit.png"
done
convert "$tmp/knit.png" -blur 0x0.3 "$tmp/knit_tile.png"

# Cream shaggy rug.
convert -seed 67 -size 512x512 plasma:fractal -colorspace gray -blur 0x0.5 \
  -evaluate multiply 0.5 +level 40%,60% "$tmp/fibre.png"
convert -size 512x512 xc:'#d8c4a8' "$tmp/fibre.png" -compose softlight -composite \
  -modulate 100,16,100 "$tmp/rug_shag.png"

# ======================================================= decoration atlas =====
# 4 x 4 cells of 128 px. Cells: knit, fair-isle, star, snowflake,
# plate, copper, bread, pine, bow, striped wrap, dotted wrap, wicker,
# book spines, ash, embers, frost.
convert -size 512x512 xc:'#d9cbb4' \
  `# 0,0 knit`  -fill '#e8dcc6' -draw "rectangle 0,0 127,127" \
                -stroke 'rgba(150,132,104,0.55)' \
                -draw "path 'M 0,20 Q 32,34 64,20 Q 96,6 128,20'" \
                -draw "path 'M 0,52 Q 32,66 64,52 Q 96,38 128,52'" \
                -draw "path 'M 0,84 Q 32,98 64,84 Q 96,70 128,84'" \
                -draw "path 'M 0,116 Q 32,130 64,116 Q 96,102 128,116'" \
  `# 1,0 fair-isle` -fill '#b8342f' -draw "rectangle 128,0 255,127" \
                -stroke '#efdcc4' -strokewidth 2 -fill none \
                -draw "path 'M 128,26 L 140,16 L 152,26 L 164,16 L 176,26 L 188,16 L 200,26 L 212,16 L 224,26 L 236,16 L 248,26'" \
                -draw "path 'M 128,96 L 140,106 L 152,96 L 164,106 L 176,96 L 188,106 L 200,96 L 212,106 L 224,96 L 236,106 L 248,96'" \
                -fill '#efdcc4' -stroke none -draw "rectangle 128,58 255,66" \
  `# 2,0 star`      -fill '#f7d47a' -draw "polygon 288,12 300,44 334,44 306,64 316,96 288,76 260,96 270,64 242,44 276,44" \
  `# 3,0 snowflake` -stroke '#eef4fb' -strokewidth 3 -fill none \
                -draw "line 448,10 448,118" -draw "line 400,34 496,94" -draw "line 496,34 400,94" \
                -draw "line 428,22 448,38" -draw "line 468,22 448,38" \
  `# 0,1 plate`     -fill '#eef2f4' -stroke '#3f5f8a' -strokewidth 3 \
                -draw "circle 64,192 64,146" -stroke none -fill '#dfe6ea' -draw "circle 64,192 64,154" \
  `# 1,1 copper`    -fill '#a8562f' -draw "circle 192,192 192,140" \
                -fill '#c47a4a' -draw "circle 184,180 184,152" \
                -fill '#8c4324' -draw "rectangle 250,186 255,198" \
  `# 2,1 bread`     -fill '#c99552' -draw "ellipse 320,196 52,30 0,360" \
                -fill '#dcb279' -draw "ellipse 312,184 40,16 0,360" \
                -stroke '#8a5c28' -strokewidth 2 -fill none \
                -draw "path 'M 288,196 L 300,180'" -draw "path 'M 316,200 L 328,184'" -draw "path 'M 344,196 L 356,180'" \
  `# 3,1 pine`      -stroke '#2e5741' -strokewidth 3 -fill none \
                -draw "line 448,10 448,118" \
                -draw "path 'M 448,26 L 414,52 M 448,26 L 482,52 M 448,52 L 410,82 M 448,52 L 486,82 M 448,78 L 404,112 M 448,78 L 492,112'" \
  `# 0,2 bow`       -fill '#b0302c' -draw "polygon 30,268 64,285 98,268 88,300 40,300" \
                -fill '#c8403a' -draw "circle 64,290 64,268" \
  `# 1,2 stripe wrap` -fill '#8f2c2e' -draw "rectangle 128,256 255,383" \
                -fill '#e8dcc0' -draw "rectangle 128,276 255,286" -draw "rectangle 128,306 255,316" \
                -draw "rectangle 128,336 255,346" -draw "rectangle 128,366 255,376" \
  `# 2,2 dot wrap`  -fill '#2f5647' -draw "rectangle 256,256 383,383" \
                -fill '#e8dcc0' -draw "circle 288,288 288,276" -draw "circle 336,300 336,288" \
                -draw "circle 300,340 300,328" -draw "circle 356,352 356,340" \
  `# 3,2 wicker`    -fill '#b98d55' -draw "rectangle 384,256 511,383" \
                -stroke '#8d6531' -strokewidth 2 -fill none \
                -draw "line 384,268 511,268" -draw "line 384,288 511,288" -draw "line 384,308 511,308" \
                -draw "line 384,328 511,328" -draw "line 384,348 511,348" -draw "line 384,368 511,368" \
  `# 0,3 books`     -fill '#8e2b26' -draw "rectangle 16,392 34,504" \
                -fill '#2c3f5c' -draw "rectangle 40,400 58,504" \
                -fill '#2e5741' -draw "rectangle 64,388 82,504" \
                -fill '#8a6a3c' -draw "rectangle 88,404 106,504" \
                -fill '#6f3d52' -draw "rectangle 112,396 127,504" \
  `# 1,3 ash`       -fill '#8d8b86' -draw "rectangle 128,384 255,511" \
                -fill '#a5a29b' -draw "circle 160,430 160,414" -draw "circle 208,470 208,452" \
  `# 2,3 embers`    -fill '#3a2420' -draw "rectangle 256,384 383,511" \
                -fill '#ff7a2e' -draw "circle 290,464 290,442" -draw "circle 340,470 340,450" \
                -fill '#ffc25e' -draw "circle 316,438 316,424" \
  `# 3,3 frost`     -fill '#cfe2f0' -draw "rectangle 384,384 511,511" \
                -stroke '#eef7ff' -strokewidth 2 -fill none \
                -draw "path 'M 390,500 Q 420,450 450,470 Q 480,490 508,420'" \
                -draw "path 'M 390,420 Q 430,400 460,430 Q 490,460 508,440'" \
  "$tmp/atlas.png"
convert "$tmp/atlas.png" -blur 0x0.3 "$tmp/atlas_soft.png"

# ------------------------------------------------------------ window night ---
# What the room's windows look out on: deep blue sky, stars, firs, snow bank.
# It is a backdrop card for Room 1's windows, not the courtyard or the exterior.
convert -size 512x512 xc:'#0b1730' \
  -fill '#16304f' -draw "rectangle 0,0 511,300" \
  -fill '#1d3d63' -draw "rectangle 0,0 511,150" \
  -fill '#dfe9f3' -draw "polygon 0,352 60,330 140,346 220,322 300,342 380,326 460,344 512,330 512,512 0,512" \
  -fill '#c9d9e8' -draw "polygon 0,392 90,372 180,392 280,368 380,390 470,374 512,384 512,512 0,512" \
  -fill '#0a1a24' \
  -draw "polygon 40,352 70,236 100,352" \
  -draw "polygon 96,356 132,210 168,356" \
  -draw "polygon 330,350 372,190 414,350" \
  -draw "polygon 404,354 440,232 476,354" \
  "$tmp/night_raw.png"
for i in $(seq 1 130); do
  x=$(rnd 4 508); y=$(rnd 4 300); r=$(rnd 1 2)
  convert "$tmp/night_raw.png" -fill "rgba(255,255,255,0.$(( $(rnd 3 9) )))" \
    -draw "circle $x,$y $(( x + r )),$y" "$tmp/night_raw.png"
done
# a few warm window lights in the distance
for i in $(seq 1 9); do
  x=$(rnd 20 492); y=$(rnd 300 360)
  convert "$tmp/night_raw.png" -fill 'rgba(255,196,112,0.85)' \
    -draw "rectangle $x,$y $(( x + 3 )),$(( y + 4 ))" "$tmp/night_raw.png"
done
convert "$tmp/night_raw.png" -blur 0x0.3 "$tmp/night_window.png"

# ------------------------------------------------------------- normal maps ---
normalmap "$tmp/stone.png"  "$tmp/limestone_normal.png" 2.6
normalmap "$tmp/plaster_color.png" "$tmp/plaster_normal.png" 1.1
normalmap "$tmp/floor.png"  "$tmp/floor_normal.png" 1.6
normalmap "$tmp/walnut.png" "$tmp/walnut_normal.png" 1.2

# ------------------------------------------------------------------ output ---
finish "$tmp/walnut_color.png"     "$out/walnut-color.jpg"     90
finish "$tmp/limestone_color.png"  "$out/limestone-color.jpg"  90
finish "$tmp/plaster_color.png"    "$out/plaster-color.jpg"    90
finish "$tmp/floor_color.png"      "$out/floor-color.jpg"      90
finish "$tmp/cloth_plaid.png"      "$out/cloth-plaid.jpg"      90
finish "$tmp/knit_tile.png"        "$out/knit-cream.jpg"       92
finish "$tmp/rug_shag.png"         "$out/rug-shag.jpg"         90
finish "$tmp/night_window.png"     "$out/night-window.jpg"     90
finish "$tmp/atlas_soft.png"       "$out/atlas.png"            92
finish "$tmp/limestone_normal.png" "$out/limestone-normal.jpg" 92
finish "$tmp/plaster_normal.png"   "$out/plaster-normal.jpg"   92
finish "$tmp/floor_normal.png"     "$out/floor-normal.jpg"     92
finish "$tmp/walnut_normal.png"    "$out/walnut-normal.jpg"    92

printf '%-24s %10s  %s\n' texture bytes dimensions
for f in "$out"/*.jpg "$out"/atlas.png; do
  printf '%-24s %10s  %s\n' "$(basename "$f")" "$(stat -c %s "$f")" "$(identify -format '%wx%h' "$f")"
done
