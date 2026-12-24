/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Generates the round-trip corpus for `decode.py`: a JSON manifest with each
 * symbol's module matrix and the exact expected text, plus (when `sharp` is
 * importable) PNG rasterizations of a subset of rendered SVGs to cover the
 * SVG renderer too.
 *
 * Usage: tsx tests/decode/generate.ts [outDir]   (default: $TMPDIR/gtf-qr-decode)
 * Set SHARP=/path/to/sharp to point at a sharp install outside node_modules.
 */

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { encode, type EncodeOptions, type ErrorCorrectionLevel, type MaskPattern } from "../../src/index.js";

const outDir = process.argv[2] ?? join(tmpdir(), "gtf-qr-decode");

mkdirSync(outDir, { recursive: true });
// Drop renders from earlier runs so stale PNGs are never checked against a new manifest.
rmSync(join(outDir, "svg"), { recursive: true, force: true });

interface Case {
	id: string;
	text: string;
	options: EncodeOptions;
	svg?: boolean;
}

const LEVELS: ErrorCorrectionLevel[] = ["L", "M", "Q", "H"];
const VERSIONS = [1, 2, 3, 5, 6, 7, 8, 10, 14, 20, 27, 33, 40];

const PAYLOADS: Record<string, string> = {
	single: "A",
	digit: "7",
	numeric: "01234567890123456789",
	alnum: "HELLO WORLD $%*+-./:",
	url: "https://gottheflag.sa/path?query=1&lang=ar#frag",
	lower: "the quick brown fox jumps over the lazy dog",
	arabic: "مرحبا — رمز الاستجابة السريعة",
	mixed: "Invoice 2026-11-16 TOTAL 1234567890 SAR ريال",
	emoji: "QR ✓ 🚀 日本語 テキスト",
	wifi: "WIFI:T:WPA;S:GTF Office;P:p@ss;w0rd!;;",
};

const cases: Case[] = [];

// 1) Every payload at every level, automatic version and mask.
for (const [name, text] of Object.entries(PAYLOADS)) {
	for (const ecl of LEVELS) {
		cases.push({
			id: `auto-${name}-${ecl}`,
			text,
			options: { ecl, boostEcl: false },
			svg: ecl === "M"
		});
	}
}

// 2) ECI designator in front of UTF-8 data.
for (const ecl of LEVELS) {
	cases.push({
		id: `eci-arabic-${ecl}`,
		text: PAYLOADS.arabic,
		options: { ecl, eci: true }
	});
}

// 3) Forced versions with a short payload (lots of padding).
for (const version of VERSIONS) {
	for (const ecl of LEVELS) {
		const options: EncodeOptions = { version, ecl, boostEcl: false };
		const text = fits(PAYLOADS.url, options) ? PAYLOADS.url : "GTF";

		cases.push({
			id: `pad-v${version}-${ecl}`,
			text,
			options
		});
	}
}

// 4) Every mask on a few versions.
for (const version of [1, 4, 7, 15, 25]) {
	for (let mask = 0; mask < 8; mask++) {
		cases.push({
			id: `mask-v${version}-m${mask}`,
			text: version === 1 ? "MASK TEST 123" : PAYLOADS.mixed,
			options: {
				version,
				mask: mask as MaskPattern,
				ecl: "L",
				boostEcl: false
			},
			svg: version === 4,
		});
	}
}

// 5) Maximum capacity: the longest payload that still fits, per mode/version/level.
const random = seeded(0x5eed);
const ALNUM = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
const BYTES = "abcdefghijklmnopqrstuvwxyz0123456789!@#&()[]{}<>,;'\"_=~^|";
const generators: Record<string, (n: number) => string> = {
	numeric: n => pick("0123456789", n),
	alnum: n => pick(ALNUM, n),
	byte: n => pick(BYTES, n),
	utf8: n => pick("ابتثجحخدذرزسشصضطظعغفقكلمنهوي", n),
};

for (const version of [1, 2, 7, 10, 20, 27, 40]) {
	for (const ecl of LEVELS) {
		for (const [mode, gen] of Object.entries(generators)) {
			if (version === 40 && ecl !== "L" && ecl !== "H" && mode !== "byte") continue; // keep the corpus fast

			const text = longestFitting(gen, { version, ecl, boostEcl: false });

			cases.push({
				id: `max-${mode}-v${version}-${ecl}`,
				text,
				options: {
					version,
					ecl,
					boostEcl: false
				},
				svg: version === 10 && mode === "byte"
			});
		}
	}
}

// 6) Every version × level at full byte capacity: exercises every block-table entry.
for (let version = 1; version <= 40; version++) {
	for (const ecl of LEVELS) {
		const options: EncodeOptions = {
			version,
			ecl,
			boostEcl: false
		};

		cases.push({
			id: `sweep-v${version}-${ecl}`,
			text: longestFitting(generators.byte, options),
			options
		});
	}
}

const manifest = [];
const svgs: { id: string; svg: string }[] = [];

for (const c of cases) {
	const qr = encode(c.text, c.options);

	manifest.push({
		id: c.id,
		text: c.text,
		version: qr.version,
		ecl: qr.ecl,
		mask: qr.mask,
		modes: qr.segments.map(s => s.mode),
		rows: qr.toArray().map(row => row.map(Number).join("")),
	});

	if (c.svg)
		svgs.push({ id: c.id, svg: qr.toSVG({ scale: 6 }) });
}

// Dot-shaped variants for the SVG renderer.
for (const name of ["url", "arabic"]) {
	const qr = encode(PAYLOADS[name], { ecl: "Q" });
	const id = `dot-${name}`;

	manifest.push({
		id,
		text: PAYLOADS[name],
		version: qr.version,
		ecl: qr.ecl,
		mask: qr.mask,
		modes: qr.segments.map(s => s.mode),
		rows: null
	});
	svgs.push({
		id,
		svg: qr.toSVG({
			scale: 8,
			shape: "dot",
			color: "#1b1b1b",
			background: "#fafafa"
		})
	});
}

writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest));

type SharpFactory = (input: Buffer, options?: { density?: number }) => { png(): { toFile(path: string): Promise<unknown> } };
// `SHARP` may point at a package directory, which ESM `import()` cannot load, so resolve it the CommonJS way.
const sharp = (() => {
	try {
		const m = createRequire(import.meta.url)(process.env.SHARP ?? "sharp");
		return (m.default ?? m) as SharpFactory;
	} catch {
		return null;
	}
})();

if (sharp) {
	mkdirSync(join(outDir, "svg"), { recursive: true });

	for (const { id, svg } of svgs)
		await sharp(Buffer.from(svg)).png().toFile(join(outDir, "svg", `${id}.png`));
} else {
	console.warn("sharp not found: skipping SVG rasterization (set SHARP=/path/to/sharp).");
}

console.log(`Wrote ${manifest.length} symbols (${sharp ? svgs.length : 0} SVG renders) to ${outDir}`);

function fits(text: string, options: EncodeOptions): boolean {
	try {
		encode(text, options);

		return true;
	} catch {
		return false;
	}
}

function longestFitting(gen: (n: number) => string, options: EncodeOptions): string {
	let lo = 1, hi = 8000, best = "";
	const base = gen(hi);

	while (lo <= hi) {
		const mid = (lo + hi) >> 1;
		const text = Array.from(base).slice(0, mid).join("");

		try {
			encode(text, options);

			best = text;
			lo = mid + 1;
		} catch {
			hi = mid - 1;
		}
	}

	return best;
}

function pick(alphabet: string, n: number): string {
	const chars = Array.from(alphabet);
	let out = "";

	for (let i = 0; i < n; i++)
		out += chars[Math.floor(random() * chars.length)];
	
	return out;
}

function seeded(seed: number): () => number {
	return () => {
		seed = (seed * 1664525 + 1013904223) >>> 0;
		return seed / 2 ** 32;
	};
}
