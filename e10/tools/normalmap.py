#!/usr/bin/env python3
"""Height map (PGM) -> tangent-space normal map (PNG via PPM), stdlib only.

Usage: normalmap.py in.pgm out.png strength
Writes a P6 PPM then converts with ImageMagick (convert), which is already a
build dependency of the texture script.
"""
import sys, subprocess, tempfile, os

def read_pgm(path):
    with open(path, 'rb') as f:
        data = f.read()
    # P5 <ws> width <ws> height <ws> maxval <single ws> pixels
    pos, fields = 0, []
    while len(fields) < 4:
        while data[pos:pos+1].isspace():
            pos += 1
        if data[pos:pos+1] == b'#':
            while data[pos:pos+1] not in (b'\n', b''):
                pos += 1
            continue
        start = pos
        while not data[pos:pos+1].isspace():
            pos += 1
        fields.append(data[start:pos])
    pos += 1
    magic, w, h, mx = fields[0], int(fields[1]), int(fields[2]), int(fields[3])
    assert magic == b'P5', magic
    assert mx == 255, mx
    return w, h, data[pos:pos + w * h]

def main():
    src, dst, strength = sys.argv[1], sys.argv[2], float(sys.argv[3])
    w, h, px = read_pgm(src)
    out = bytearray(w * h * 3)
    at = lambda x, y: px[(y % h) * w + (x % w)]
    for y in range(h):
        for x in range(w):
            # Sobel gradients
            gx = (at(x+1, y-1) + 2*at(x+1, y) + at(x+1, y+1)) - (at(x-1, y-1) + 2*at(x-1, y) + at(x-1, y+1))
            gy = (at(x-1, y+1) + 2*at(x, y+1) + at(x+1, y+1)) - (at(x-1, y-1) + 2*at(x, y-1) + at(x+1, y-1))
            nx = -gx / 255.0 * strength
            ny =  gy / 255.0 * strength
            nz = 1.0
            length = (nx*nx + ny*ny + nz*nz) ** 0.5
            i = (y * w + x) * 3
            out[i]   = int(max(0, min(255, (nx / length * 0.5 + 0.5) * 255)))
            out[i+1] = int(max(0, min(255, (ny / length * 0.5 + 0.5) * 255)))
            out[i+2] = int(max(0, min(255, (nz / length * 0.5 + 0.5) * 255)))
    with tempfile.NamedTemporaryFile(suffix='.ppm', delete=False) as f:
        f.write(b'P6\n%d %d\n255\n' % (w, h))
        f.write(bytes(out))
        tmp = f.name
    try:
        subprocess.run(['convert', tmp, '-depth', '8', dst], check=True)
    finally:
        os.unlink(tmp)

main()
