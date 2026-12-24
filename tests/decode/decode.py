# Copyright (c) Got The Flag (GTF)
# SPDX-License-Identifier: Apache-2.0
"""
Round-trip check: decode every symbol produced by generate.ts with OpenCV and
compare against the exact input text.

Usage: python3 tests/decode/decode.py [outDir]   (default: $TMPDIR/gtf-qr-decode)
Requires: opencv-python (cv2) and numpy.
"""

import json
import os
import sys
import tempfile

import cv2
import numpy as np

out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), "gtf-qr-decode")
manifest = json.load(open(os.path.join(out_dir, "manifest.json"), encoding="utf-8"))

detectors = [("QRCodeDetector", cv2.QRCodeDetector())]

if hasattr(cv2, "QRCodeDetectorAruco"):
    detectors.append(("QRCodeDetectorAruco", cv2.QRCodeDetectorAruco()))


def raster(rows, scale, margin=4):
    """Module matrix -> grayscale image with a quiet zone."""
    size = len(rows)
    grid = np.array([[c == "1" for c in row] for row in rows], dtype=bool)
    full = np.zeros((size + 2 * margin, size + 2 * margin), dtype=bool)

    full[margin:margin + size, margin:margin + size] = grid

    img = np.where(full, 0, 255).astype(np.uint8)

    return cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_NEAREST)


def normalize(text):
    # OpenCV returns byte segments decoded as UTF-8; on some builds the bytes come
    # back as Latin-1 code points, so recover the original UTF-8 in that case.

    try:
        return text.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return text


def decode(img):
    results = {}

    for name, det in detectors:
        try:
            text, _, _ = det.detectAndDecode(img)
        except cv2.error:
            text = ""
        
        results[name] = normalize(text) if text else ""
    
    return results


failures = []
stats = {name: 0 for name, _ in detectors}
checked = 0

for item in manifest:
    sources = []

    if item["rows"] is not None:
        # Try a few module sizes: OpenCV's detector is sensitive to scale on large symbols.
        sources.append(("matrix", [raster(item["rows"], s) for s in (4, 6, 8, 3)]))
    
    png = os.path.join(out_dir, "svg", item["id"] + ".png")

    if os.path.exists(png):
        img = cv2.imread(png, cv2.IMREAD_GRAYSCALE)

        sources.append(("svg", [img]))

    for kind, images in sources:
        checked += 1

        ok = False
        hits = set()

        for img in images:
            results = decode(img)

            for name, text in results.items():
                if text == item["text"]:
                    hits.add(name)
            
            if hits:
                ok = True

                break
        
        for name in hits:
            stats[name] += 1
        
        if not ok:
            failures.append((item["id"], kind, item["version"], item["ecl"], item["mask"], results))


print(f"checked {checked} images from {len(manifest)} symbols")

for name, count in stats.items():
    print(f"  {name}: {count}/{checked} exact")

print(f"  failures (no detector exact): {len(failures)}")

for f in failures[:40]:
    fid, kind, version, ecl, mask, results = f
    shown = {k: (v[:40] + "…" if len(v) > 40 else v) for k, v in results.items()}
    
    print(f"    {fid} [{kind}] v{version}-{ecl} mask {mask}: {shown}")


sys.exit(1 if failures else 0)
