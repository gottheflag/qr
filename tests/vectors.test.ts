/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
	alignmentPositions,
	alphanumericSegment,
	createErrorCorrection,
	dataCodewords,
	encode,
	formatBits,
	numericSegment,
	symbolSize,
	totalCodewords,
	versionBits,
	type EncodeOptions,
	type ErrorCorrectionLevel,
} from "../src/index.js";
import { createDataCodewords } from "../src/encoding/payload.js";

const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");

test("ISO/IEC 18004 Annex I: \"01234567\" at 1-M", () => {
	const data = createDataCodewords([ numericSegment("01234567") ], 1, "M");
	assert.equal(hex(data), "10200c566180ec11ec11ec11ec11ec11");
	assert.deepEqual(Array.from(createErrorCorrection(data, 10)), [ 165, 36, 212, 193, 237, 54, 199, 135, 44, 85 ]);

	const qr = encode("01234567", { ecl: "M", boostEcl: false });
	assert.equal(qr.version, 1);
	assert.equal(qr.ecl, "M");
	assert.deepEqual(qr.segments.map(s => s.mode), [ "numeric" ]);
});

test("Reed–Solomon: \"HELLO WORLD\" at 1-M", () => {
	const data = createDataCodewords([ alphanumericSegment("HELLO WORLD") ], 1, "M");
	assert.equal(hex(data), "205b0b78d172dc4d4340ec11ec11ec11");
	assert.deepEqual(Array.from(createErrorCorrection(data, 10)), [ 196, 35, 39, 119, 235, 215, 231, 226, 93, 23 ]);
});

test("format information bit strings", () => {
	const table: Record<ErrorCorrectionLevel, string[]> = {
		L: [ "111011111000100", "111001011110011", "111110110101010", "111100010011101", "110011000101111", "110001100011000", "110110001000001", "110100101110110" ],
		M: [ "101010000010010", "101000100100101", "101111001111100", "101101101001011", "100010111111001", "100000011001110", "100111110010111", "100101010100000" ],
		Q: [ "011010101011111", "011000001101000", "011111100110001", "011101000000110", "010010010110100", "010000110000011", "010111011011010", "010101111101101" ],
		H: [ "001011010001001", "001001110111110", "001110011100111", "001100111010000", "000011101100010", "000001001010101", "000110100001100", "000100000111011" ],
	};

	for (const [ ecl, rows ] of Object.entries(table) as [ ErrorCorrectionLevel, string[] ][]) {
		rows.forEach((expected, mask) => {
			assert.equal(formatBits(ecl, mask as 0).toString(2).padStart(15, "0"), expected, `${ecl}-${mask}`);
		});
	}
});

test("version information bit strings", () => {
	assert.equal(versionBits(7), 0x07C94);
	assert.equal(versionBits(8), 0x085BC);
	assert.equal(versionBits(9), 0x09A99);
	assert.equal(versionBits(10), 0x0A4D3);
	assert.equal(versionBits(21), 0x15683);
	assert.equal(versionBits(40), 0x28C69);
});

test("symbol geometry", () => {
	assert.equal(symbolSize(1), 21);
	assert.equal(symbolSize(40), 177);
	assert.deepEqual(alignmentPositions(1), []);
	assert.deepEqual(alignmentPositions(2), [ 6, 18 ]);
	assert.deepEqual(alignmentPositions(7), [ 6, 22, 38 ]);
	assert.deepEqual(alignmentPositions(22), [ 6, 26, 50, 74, 98 ]);
	assert.deepEqual(alignmentPositions(32), [ 6, 34, 60, 86, 112, 138 ]);
	assert.deepEqual(alignmentPositions(36), [ 6, 24, 50, 76, 102, 128, 154 ]);
	assert.deepEqual(alignmentPositions(40), [ 6, 30, 58, 86, 114, 142, 170 ]);
});

test("codeword capacities", () => {
	assert.equal(totalCodewords(1), 26);
	assert.equal(totalCodewords(40), 3706);
	assert.equal(dataCodewords(1, "L"), 19);
	assert.equal(dataCodewords(1, "H"), 9);
	assert.equal(dataCodewords(10, "Q"), 154);
	assert.equal(dataCodewords(40, "L"), 2956);
	assert.equal(dataCodewords(40, "H"), 1276);
});

test("character capacities (ISO/IEC 18004 Table 7 spot checks)", () => {
	const cases: [ number, ErrorCorrectionLevel, string, number ][] = [
		[ 1, "L", "numeric", 41 ], [ 1, "L", "alnum", 25 ], [ 1, "L", "byte", 17 ],
		[ 1, "H", "numeric", 17 ], [ 1, "H", "alnum", 10 ], [ 1, "H", "byte", 7 ],
		[ 10, "M", "byte", 213 ], [ 40, "H", "alnum", 1852 ],
		[ 40, "L", "numeric", 7089 ], [ 40, "L", "alnum", 4296 ], [ 40, "L", "byte", 2953 ],
		[ 40, "H", "numeric", 3057 ], [ 40, "H", "byte", 1273 ],
	];
	const char = { numeric: "9", alnum: "Z", byte: "z" } as Record<string, string>;

	for (const [ version, ecl, mode, max ] of cases) {
		const options: EncodeOptions = { version, ecl, boostEcl: false };
		assert.doesNotThrow(() => encode(char[ mode ].repeat(max), options), `${version}-${ecl} ${mode} ${max}`);
		assert.throws(() => encode(char[ mode ].repeat(max + 1), options), RangeError, `${version}-${ecl} ${mode} ${max + 1}`);
	}
});
