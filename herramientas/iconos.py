"""Dibuja los íconos de la app (un disco de 25 kg de frente) sin depender de nada externo."""
import zlib, struct, math, os
AZUL, ROJO, OSC, CLARO, TINTA = (27,79,196), (214,38,58), (166,22,40), (238,243,250), (20,32,58)
def color(x, y, k):                      # x,y en -1..1
    r = math.hypot(x, y) / k
    if r > .80: return AZUL
    if r > .72: return OSC
    if r > .42: return CLARO if .55 < r < .60 else ROJO
    if r > .36: return OSC
    if r > .14: return CLARO
    return TINTA
def png(ruta, n, k):
    s, filas = 3, []
    for j in range(n):
        f = bytearray([0])
        for i in range(n):
            t = [color(((i + (a+.5)/s)/n)*2-1, ((j + (b+.5)/s)/n)*2-1, k) for a in range(s) for b in range(s)]
            f += bytes(sum(c[q] for c in t)//len(t) for q in range(3))
        filas.append(bytes(f))
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    open(ruta, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(b''.join(filas), 9)) + ch(b'IEND', b''))
d = os.path.join(os.path.dirname(__file__), '..', 'iconos')
for nombre, n, k in (('180', 180, 1.08), ('192', 192, 1.08), ('512', 512, 1.08), ('mascara-512', 512, .88)): png(os.path.join(d, nombre + '.png'), n, k)
