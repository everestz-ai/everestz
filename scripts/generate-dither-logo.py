"""Bake the hero's live DitherShader result into static images in public/.

Mirrors src/components/dither-shader.tsx + the hero usage in
src/components/hero.tsx exactly:
  - 8x8 Bayer matrix (gridSize > 4)
  - custom 6-step grayscale palette
  - brightness=-0.24, contrast=1.12, threshold=0.5 (hero/default values)
  - each grid cell samples the source pixel at the cell's top-left

Outputs:
  public/everest-dither.png  full frame, 1920px wide (hero / OG image)
  public/logo.png            square crop centred on the peak, 1024x1024
  public/apple-icon.png      same square logo at 180x180
  src/app/favicon.ico        same logo as 16/32/48/64px ICO

Usage: python scripts/generate-dither-logo.py
Requires Pillow only:  pip install Pillow
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
SOURCE = PUBLIC / "everest-bg.jpg"

# Hero settings (src/components/hero.tsx)
PALETTE_HEX = ["#000000", "#141414", "#2B2B2B", "#4D4D4D", "#7A7A7A", "#A8A8A8"]
BRIGHTNESS = -0.24
CONTRAST = 1.12
THRESHOLD = 0.5

# 8x8 Bayer matrix (src/components/dither-shader.tsx)
BAYER_8X8 = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21],
]


def parse_hex(color: str) -> tuple[int, int, int]:
    h = color.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


PALETTE = [parse_hex(c) for c in PALETTE_HEX]


def clamp(value: float, lo: float = 0.0, hi: float = 255.0) -> float:
    return max(lo, min(hi, value))


def dither(
    source: Image.Image,
    grid: int,
    brightness: float = BRIGHTNESS,
    contrast: float = CONTRAST,
) -> Image.Image:
    """Apply the shader's ordered dithering to an already-sized RGB image."""
    src = source.convert("RGB")
    width, height = src.size
    pixels = src.load()
    out = Image.new("RGB", (width, height), (0, 0, 0))
    out_px = out.load()

    for y in range(0, height, grid):
        matrix_y = (y // grid) % 8
        for x in range(0, width, grid):
            matrix_x = (x // grid) % 8
            r, g, b = pixels[x, y]

            # Brightness + contrast, per channel (shader code)
            r = clamp((r - 128) * contrast + 128 + brightness * 255)
            g = clamp((g - 128) * contrast + 128 + brightness * 255)
            b = clamp((b - 128) * contrast + 128 + brightness * 255)

            luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255

            # Bayer threshold, then the shader's threshold bias
            dither_threshold = BAYER_8X8[matrix_y][matrix_x] / 64
            dither_threshold = dither_threshold * (1 - THRESHOLD) + THRESHOLD * 0.5

            # Custom palette (>2 entries): quantise adjusted luminance
            adjusted = clamp(luminance + (dither_threshold - 0.5) * 0.5, 0, 1)
            index = int(adjusted * (len(PALETTE) - 1))  # floor for positive values
            color = PALETTE[index]

            for dy in range(y, min(y + grid, height)):
                for dx in range(x, min(x + grid, width)):
                    out_px[dx, dy] = color
    return out


def main() -> None:
    original = Image.open(SOURCE).convert("RGB")
    print(f"source: {original.size[0]}x{original.size[1]}")

    # Full-frame dithered image (the hero, baked). Same aspect as source,
    # 1920px wide so it stays crisp as a fullscreen background / OG image.
    full_w = 1920
    full_h = round(original.height * full_w / original.width)
    full = original.resize((full_w, full_h), Image.LANCZOS)
    dither(full, grid=5).save(PUBLIC / "everest-dither.png", optimize=True)
    print(f"wrote public/everest-dither.png ({full_w}x{full_h}, grid 5)")

    # Square logo: tight crop centred on the snowy peak (apex ~485,150;
    # pyramid spans roughly x 340-680, y 150-400 in the source), then
    # dither with larger cells and slightly lifted brightness so the
    # silhouette still reads at small (favicon/nav) sizes. The hero's
    # darker grade would swallow the peak at icon size.
    side = 480
    cx, cy = 490, 320
    left = max(0, min(original.width - side, cx - side // 2))
    top = max(0, min(original.height - side, cy - side // 2))
    square = original.crop((left, top, left + side, top + side))
    logo_1024 = square.resize((1024, 1024), Image.LANCZOS)
    logo = dither(logo_1024, grid=6, brightness=-0.08, contrast=1.08)
    logo.save(PUBLIC / "logo.png", optimize=True)
    print(f"wrote public/logo.png (1024x1024, grid 6, crop x{left} y{top} {side}px)")

    # Downscale the finished logo rather than re-dithering at 180px,
    # which would dissolve the peak entirely.
    logo.resize((180, 180), Image.LANCZOS).save(
        PUBLIC / "apple-icon.png", optimize=True
    )
    print("wrote public/apple-icon.png (180x180, downscaled from logo.png)")

    # Browser-tab favicon (Next serves src/app/favicon.ico automatically).
    # ICO entries must be RGBA; RGB makes Turbopack fail to decode the icon.
    logo.convert("RGBA").save(
        ROOT / "src" / "app" / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64)],
    )
    print("wrote src/app/favicon.ico (16/32/48/64)")


if __name__ == "__main__":
    main()
