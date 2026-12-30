"""Paints the five planets of the space garden (our own pictures, nothing downloaded). Run: python tools/build_planets.py"""
from pathlib import Path
import numpy as np
from PIL import Image
OUT = Path(__file__).resolve().parent.parent / "06_Application/frontend/games/space_garden/assets/planets"
N = 512; KINDS = [("sea", ["#0d3b8c", "#1c7ed6", "#4caf50", "#e8d48a"]), ("sand", ["#8a3b12", "#d9772b", "#f2b25c", "#ffe3a8"]), ("stripes", ["#6b3fa0", "#c77dff", "#ffd6f5", "#8e5bd0"]), ("ice", ["#2c7da0", "#8fd3e8", "#e8fbff", "#b7e4f2"]), ("lava", ["#3a0d12", "#8a1c1c", "#ff6b1a", "#ffd166"])]
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
y, x = np.mgrid[0:N, 0:N]; u = (x - N / 2 + .5) / (N * .47); v = (y - N / 2 + .5) / (N * .47); r = np.hypot(u, v); z = np.sqrt(np.clip(1 - r * r, 0, 1))
for i, (kind, colors) in enumerate(KINDS):
    rng = np.random.default_rng(40 + i); f = np.zeros((N, N)); px, py, pz = u, v * (4 if kind == "stripes" else 1), z
    for o in range(7):   # smooth noise on the ball itself, so shapes bend at the edge
        k = rng.normal(size=(9, 3)) * 1.7 ** o * 1.5; p = rng.uniform(0, 6.3, 9)
        f += sum(np.sin(a[0] * px + a[1] * py + a[2] * pz + b + f) for a, b in zip(k, p)) / 1.75 ** o / 5
    f = np.clip((f - f.min()) / (np.ptp(f) + 1e-9) * 1.5 - .25, 0, .999) * 3; lo = f.astype(int); t = f - lo; t = (t * t * (3 - 2 * t))[..., None]; c = np.array([hexa(h) for h in colors])
    img = c[lo] * (1 - t) + c[lo + 1] * t; light = np.clip(-.55 * u - .6 * v + .6 * z, 0, 1); img = img * (.28 + .9 * light)[..., None] + 255 * (np.clip(light, 0, 1) ** 26 * .5)[..., None]; img += (np.clip(1 - z, 0, 1) ** 3 * 70)[..., None]
    a = np.clip((1 - r) * N * .47, 0, 1) * 255; Image.fromarray(np.dstack([np.clip(img, 0, 255), a]).astype("uint8")).save(OUT / f"own{i + 1}.png", optimize=True)
