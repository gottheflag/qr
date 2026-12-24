# Changelog

## 0.1.0

First public release.

- `encode()` and `encodeSegments()`: every version (1–40), error
  correction level (`L`, `M`, `Q`, `H`) and mask, with automatic version
  selection, optional error correction boosting (`boostEcl`) and an
  optional UTF-8 ECI designator (`eci`).
- Numeric, alphanumeric and byte (UTF-8) modes with optimal mixed-mode
  segmentation; segment builders for full control.
- Mask selection by the full penalty score (N1–N4), or a fixed mask.
- `QRCode`: modules, function patterns, `toSVG()`, `toDataURL()`,
  `toText()`; `renderSVG()` draws one merged path of square or dot
  modules, `renderText()` uses half blocks for terminals.
- Version and capacity helpers, format and version bits, Reed–Solomon
  error correction.
- No dependencies, no DOM or Node APIs; ESM and CommonJS builds.
- Checked by decoding 404 symbols (every version and level at full
  capacity, every mask, all modes, UTF-8 and Arabic, ECI) with OpenCV.
