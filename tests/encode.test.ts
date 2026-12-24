/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
	byteSegment,
	eciSegment,
	encode,
	encodeSegments,
	formatBits,
	numericSegment,
	optimalSegments,
	versionBits,
	type MaskPattern,
	type QRCode,
} from "../src/index.js";
import { penalty } from "../src/mask/penalty.js";
import { Matrix } from "../src/matrix/matrix.js";

/** Read the two format-information copies back from a symbol. */
function readFormat(qr: QRCode): [ number, number ] {
	const n = qr.size;
	const bit = (x: number, y: number) => (qr.get(x, y) ? 1 : 0);
	let a = 0, b = 0;
	const first: [ number, number ][] = [ [ 8, 0 ], [ 8, 1 ], [ 8, 2 ], [ 8, 3 ], [ 8, 4 ], [ 8, 5 ], [ 8, 7 ], [ 8, 8 ], [ 7, 8 ], [ 5, 8 ], [ 4, 8 ], [ 3, 8 ], [ 2, 8 ], [ 1, 8 ], [ 0, 8 ] ];
	first.forEach(([ x, y ], i) => (a |= bit(x, y) << i));
	for (let i = 0; i < 8; i++) b |= bit(n - 1 - i, 8) << i;
	for (let i = 8; i < 15; i++) b |= bit(8, n - 15 + i) << i;
	return [ a, b ];
}

test("segmentation picks the most compact modes", () => {
	assert.deepEqual(optimalSegments("0123456789", 1).map(s => s.mode), [ "numeric" ]);
	assert.deepEqual(optimalSegments("HELLO WORLD", 1).map(s => s.mode), [ "alphanumeric" ]);
	assert.deepEqual(optimalSegments("hello world", 1).map(s => s.mode), [ "byte" ]);
	// A long digit run inside text is worth its own segment, a short one is not.
	assert.deepEqual(optimalSegments("abc12345678901234567890xyz", 1).map(s => s.mode), [ "byte", "numeric", "byte" ]);
	assert.deepEqual(optimalSegments("abc12xyz", 1).map(s => s.mode), [ "byte" ]);
	assert.deepEqual(optimalSegments("", 1), []);
});

test("byte mode counts UTF-8 bytes", () => {
	assert.equal(byteSegment("مرحبا").count, 10);
	assert.equal(byteSegment("🚀").count, 4);
	assert.equal(byteSegment(new Uint8Array([ 0, 255, 128 ])).count, 3);
	assert.equal(byteSegment("\uD800").count, 3); // lone surrogate -> U+FFFD
});

test("segment constructors validate their input", () => {
	assert.throws(() => numericSegment("12a"), TypeError);
	assert.throws(() => encode("hello", { mode: "alphanumeric" }), TypeError);
	assert.throws(() => eciSegment(1_000_000), RangeError);
	assert.equal(eciSegment(26).bits.length, 8);
	assert.equal(eciSegment(1000).bits.length, 16);
	assert.equal(eciSegment(100000).bits.length, 24);
});

test("automatic version selection and ECL boosting", () => {
	const plain = encode("HELLO WORLD", { ecl: "L" }); // boosting is off by default
	assert.equal(plain.version, 1);
	assert.equal(plain.ecl, "L");

	const boosted = encode("HELLO WORLD", { ecl: "L", boostEcl: true });
	assert.equal(boosted.version, 1);
	assert.equal(boosted.ecl, "Q"); // 11 alphanumeric chars fit 1-Q but not 1-H

	assert.equal(encode("x".repeat(100), { ecl: "H" }).version, 10); // 9-H holds 98 bytes, 10-H holds 119
	assert.equal(encode("x", { minVersion: 5 }).version, 5);
	assert.equal(encode("x", { version: 12 }).version, 12);
});

test("options are validated", () => {
	assert.throws(() => encode("x", { version: 0 }), RangeError);
	assert.throws(() => encode("x", { version: 41 }), RangeError);
	assert.throws(() => encode("x", { version: 2.5 }), RangeError);
	assert.throws(() => encode("x", { minVersion: 10, maxVersion: 5 }), RangeError);
	assert.throws(() => encode("x", { mask: 8 as MaskPattern }), RangeError);
	assert.throws(() => encode("x", { ecl: "X" as "L" }), RangeError);
	assert.throws(() => encode(42 as unknown as string), TypeError);
	assert.throws(() => encode(new Uint8Array(3), { mode: "numeric" }), TypeError);
});

test("data that does not fit throws a descriptive RangeError", () => {
	assert.throws(() => encode("x".repeat(3000), { ecl: "L" }), /Data too long: needs \d+ bits, but versions 1–40 at level L hold at most 23648 bits/);
	assert.throws(() => encode("x".repeat(20), { version: 1, ecl: "H" }), /version 1 at level H/);
});

test("format and version information are written correctly", () => {
	for (const ecl of [ "L", "M", "Q", "H" ] as const) {
		for (let mask = 0; mask < 8; mask++) {
			const qr = encode("GTF", { ecl, mask: mask as MaskPattern, boostEcl: false });
			const expected = formatBits(ecl, mask as MaskPattern);
			assert.equal(qr.mask, mask);
			assert.deepEqual(readFormat(qr), [ expected, expected ]);
		}
	}

	const qr = encode("version info", { version: 7 });
	let bottomLeft = 0, topRight = 0;
	for (let i = 0; i < 18; i++) {
		const a = qr.size - 11 + (i % 3), b = Math.floor(i / 3);
		bottomLeft |= (qr.get(b, a) ? 1 : 0) << i;
		topRight |= (qr.get(a, b) ? 1 : 0) << i;
	}
	assert.equal(bottomLeft, versionBits(7));
	assert.equal(topRight, versionBits(7));
});

test("function patterns", () => {
	const qr = encode("function patterns", { version: 7 });
	const n = qr.size;

	// Finder corners and centres.
	for (const [ x, y ] of [ [ 0, 0 ], [ n - 7, 0 ], [ 0, n - 7 ] ]) {
		assert.ok(qr.get(x, y) && qr.get(x + 6, y + 6) && qr.get(x + 3, y + 3));
		assert.ok(!qr.get(x + 1, y + 1));
		assert.ok(qr.isFinder(x + 3, y + 3) && qr.isFunction(x + 3, y + 3));
	}

	// Separators, timing, dark module, alignment centre at (22, 22).
	assert.ok(!qr.get(7, 0) && !qr.get(0, 7));
	for (let i = 8; i < n - 8; i++) {
		assert.equal(qr.get(i, 6), i % 2 === 0);
		assert.equal(qr.get(6, i), i % 2 === 0);
	}
	assert.ok(qr.get(8, n - 8));
	assert.ok(qr.get(22, 22) && !qr.get(21, 22) && qr.get(20, 22));
	assert.ok(!qr.isFinder(22, 22) && qr.isFunction(22, 22));
	assert.equal(qr.get(-1, 0), false);
	assert.equal(qr.isFinder(-1, -1), false);
});

test("automatic mask has the lowest penalty", () => {
	for (const text of [ "HELLO WORLD", "https://gottheflag.sa", "1234567890".repeat(20) ]) {
		const chosen = encode(text, { boostEcl: false });
		const score = (mask: MaskPattern) => {
			const qr = encode(text, { boostEcl: false, mask });
			const m = new Matrix(qr.size);
			qr.toArray().forEach((row, y) => row.forEach((dark, x) => m.set(x, y, dark ? 1 : 0)));
			return penalty(m);
		};
		const scores = ([ 0, 1, 2, 3, 4, 5, 6, 7 ] as MaskPattern[]).map(score);
		assert.equal(scores[ chosen.mask ], Math.min(...scores));
	}
});

test("ECI and segments API", () => {
	const withEci = encode("مرحبا", { eci: true });
	assert.deepEqual(withEci.segments.map(s => s.mode), [ "eci", "byte" ]);
	assert.deepEqual(encode("HELLO", { eci: true }).segments.map(s => s.mode), [ "alphanumeric" ]);

	const custom = encodeSegments([ eciSegment(26), byteSegment("GTF"), numericSegment("2026") ], { ecl: "Q" });
	assert.deepEqual(custom.segments.map(s => s.mode), [ "eci", "byte", "numeric" ]);
});

test("encoding is deterministic", () => {
	const a = encode("deterministic ✓", { ecl: "H" }).toArray();
	const b = encode("deterministic ✓", { ecl: "H" }).toArray();
	assert.deepEqual(a, b);
});

test("binary input is encoded as raw bytes", () => {
	const qr = encode(new Uint8Array([ 0, 1, 2, 250, 255 ]));
	assert.deepEqual(qr.segments.map(s => [ s.mode, s.count ]), [ [ "byte", 5 ] ]);
});
