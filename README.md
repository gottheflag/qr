# @gottheflag/qr

Dependency-free QR Code generator for JavaScript and TypeScript. It implements the full
QR Code Model 2 specification (ISO/IEC 18004) and renders to SVG or text.

## Features

- All 40 versions, with automatic selection of the smallest version that fits.
- All four error correction levels (`L`, `M`, `Q`, `H`), with optional automatic boosting.
- Numeric, alphanumeric and byte (UTF-8) modes, with **optimal mixed-mode segmentation**.
- Optional ECI designator (UTF-8, `26`).
- All 8 mask patterns with full penalty scoring (N1–N4), or a fixed mask.
- SVG output as a single merged `<path>` (square or dot modules), data URLs, and text output for terminals.
- Runs anywhere: no DOM, no Node APIs, no dependencies. ESM and CommonJS builds.

## Installation

```sh
pnpm add @gottheflag/qr
```

## Usage

```ts
import { encode } from "@gottheflag/qr";

const qr = encode("https://gottheflag.sa", { ecl: "Q" });

qr.version; // 3
qr.size;    // 29 (modules per side)
qr.mask;    // the mask that was chosen

const svg = qr.toSVG({ scale: 8 });       // "<svg ...>...</svg>"
const src = qr.toDataURL();               // for <img src>
console.log(qr.toText());                 // terminal preview
```

The symbol uses exactly the level you ask for. Set `boostEcl: true` to let the encoder
raise it (up to `H`) whenever the data still fits the same version, so the symbol gets
stronger without getting larger:

```ts
encode("HELLO WORLD", { ecl: "L" }).ecl;                 // "L"
encode("HELLO WORLD", { ecl: "L", boostEcl: true }).ecl; // "Q"
```

Reading modules for a custom renderer:

```ts
for (let y = 0; y < qr.size; y++) {
	for (let x = 0; x < qr.size; x++) {
		if (qr.get(x, y)) {
			// draw a dark module at (x, y)
		}
	}
}

qr.toArray(); // boolean[][] (rows, true = dark)
```

Binary data and hand-made segments:

```ts
import { encode, encodeSegments, eciSegment, byteSegment, numericSegment } from "@gottheflag/qr";

encode(new Uint8Array([ 0x00, 0xff, 0x10 ]));

encodeSegments([ eciSegment(26), byteSegment("invoice"), numericSegment("20261122") ], { ecl: "M" });
```

## API

### `encode(data, options?)`

Encodes a `string` (optimal segmentation, byte segments as UTF-8) or a `Uint8Array` (raw bytes).
Returns a `QRCode`. Throws `RangeError` when the data does not fit or an option is invalid,
and `TypeError` when `options.mode` cannot represent the data.

| Option       | Type                                     | Default | Description |
|:-------------|:-----------------------------------------|:--------|:------------|
| `ecl`        | `"L" \| "M" \| "Q" \| "H"`               | `"M"`   | Error correction level. |
| `boostEcl`   | `boolean`                                | `false` | Raise the level while the data still fits the chosen version (never makes the symbol larger). |
| `version`    | `1`–`40`                                 | —       | Force a version (ignores `minVersion`/`maxVersion`). |
| `minVersion` | `1`–`40`                                 | `1`     | Lower bound for automatic selection. |
| `maxVersion` | `1`–`40`                                 | `40`    | Upper bound for automatic selection. |
| `mask`       | `0`–`7`                                  | auto    | Force a mask pattern instead of choosing the lowest penalty. |
| `mode`       | `"numeric" \| "alphanumeric" \| "byte"`  | auto    | Encode the whole input in one mode. |
| `eci`        | `boolean`                                | `false` | Prefix byte data with ECI `26` (UTF-8). Most readers assume UTF-8 without it. |

### `encodeSegments(segments, options?)`

Encodes segments built with `numericSegment(digits)`, `alphanumericSegment(text)`,
`byteSegment(textOrBytes)` and `eciSegment(designator)`. `optimalSegments(text, version)`
returns the segmentation `encode` would use, and `segmentsBitLength(segments, version)` its size.

### `QRCode`

| Member                   | Description |
|:-------------------------|:------------|
| `version`, `ecl`, `mask` | Parameters actually used. |
| `size`                   | Modules per side (`17 + 4 × version`). |
| `segments`               | Encoded segments (`mode`, `count`, `bits`). |
| `get(x, y)`              | `true` if the module is dark; outside the symbol is light. |
| `isFunction(x, y)`       | `true` for function patterns (finders, timing, alignment, format/version info). |
| `isFinder(x, y)`         | `true` inside one of the three 7×7 finder patterns. |
| `toArray()`              | `boolean[][]`, rows top to bottom. |
| `toSVG(options?)`        | Same as `renderSVG(qr, options)`. |
| `toDataURL(options?)`    | Same as `toDataURL(qr, options)`. |
| `toText(options?)`       | Same as `renderText(qr, options)`. |

### `renderSVG(qr, options?)` / `toDataURL(qr, options?)` / `pathData(qr, margin?, shape?)`

| Option       | Default    | Description |
|:-------------|:-----------|:------------|
| `margin`     | `4`        | Quiet zone in modules (the specification requires 4). |
| `scale`      | `8`        | Output units per module (`width`/`height`); the `viewBox` is in modules. |
| `color`      | `"#000"`   | Dark module colour. |
| `background` | `"#fff"`   | Background colour, or `null` for transparent. |
| `shape`      | `"square"` | `"dot"` draws data modules as circles and keeps function patterns square. |
| `title`      | —          | Accessible `<title>`. |

### `renderText(qr, options?)`

| Option   | Default | Description |
|:---------|:--------|:------------|
| `margin` | `4`     | Quiet zone in modules. |
| `dense`  | `true`  | Two rows per line using `▀ ▄ █`; `false` uses two characters per module. |
| `invert` | `false` | Swap dark and light (for dark terminal backgrounds). |

### Low-level helpers

`symbolSize`, `alignmentPositions`, `totalCodewords`, `dataCodewords`, `dataCapacityBits`,
`formatBits`, `versionBits`, `createErrorCorrection`, `MIN_VERSION`, `MAX_VERSION`.

## Limitations

- Kanji mode is not implemented (it needs a Shift JIS table); Japanese text is encoded in byte mode as UTF-8.
- Structured append and Micro QR are not supported.

## Development

```sh
pnpm test          # unit tests (node:test)
pnpm typecheck
pnpm build
pnpm playground    # live encoder in the browser (Vite)
pnpm test:decode   # round-trip decode check, see below
```

`pnpm test:decode` generates about 400 symbols (every version × level at full capacity, every mask,
all modes, UTF-8/Arabic, ECI) and decodes them with OpenCV. It needs Python 3 with
`opencv-python` and `numpy`; set `SHARP=/path/to/sharp` (or install `sharp`) to also rasterize and
check the SVG renderer.

## License

[Apache-2.0](./LICENSE) © Got The Flag (GTF)
