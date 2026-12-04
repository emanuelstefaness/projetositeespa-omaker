"""Prepares the supplied head illustration for the site: removes the ear and saves a PNG.

Usage: python -I prepare_head_image.py <input.webp> <output.png> [preview.png]

The ear sits entirely inside the silhouette, so it is replaced by a smooth fill built from
the surrounding skin (normalized Gaussian blur that ignores the ear itself), feathered in.
"""
import sys

import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
preview = sys.argv[3] if len(sys.argv) > 3 else None

rgba = np.array(Image.open(src).convert('RGBA')).astype(np.float32)
rgb, alpha = rgba[..., :3], rgba[..., 3:4] / 255.0
h, w = alpha.shape[:2]

# Ear region (pixels of the supplied 1086x1448 image).
hole = np.zeros((h, w), np.uint8)
cv2.ellipse(hole, (510, 604), (94, 138), -8, 0, 360, 255, -1)
hole_f = hole.astype(np.float32) / 255.0

# Fill = weighted blur of the skin around the ear, ignoring the ear and the transparent outside.
weight = (1.0 - hole_f) * alpha[..., 0]
sigma = 38
num = cv2.GaussianBlur(rgb * weight[..., None], (0, 0), sigma)
den = cv2.GaussianBlur(weight, (0, 0), sigma)[..., None]
fill = num / np.maximum(den, 1e-4)
# A touch of fine grain so the patch does not look flatter than the rest of the skin.
rng = np.random.default_rng(7)
fill += rng.normal(0, .6, fill.shape).astype(np.float32)

# Feathered blend.
blend = cv2.GaussianBlur(hole_f, (0, 0), 9)[..., None]
blend = np.clip(blend * 1.15, 0, 1)
rgb = rgb * (1 - blend) + fill * blend

result = np.concatenate([np.clip(rgb, 0, 255), alpha * 255], axis=-1).astype(np.uint8)
Image.fromarray(result, 'RGBA').save(out, optimize=True)

if preview:
    img = Image.fromarray(result, 'RGBA')
    bg = Image.new('RGBA', img.size, (6, 58, 112, 255))
    bg.alpha_composite(img)
    bg.convert('RGB').save(preview)
