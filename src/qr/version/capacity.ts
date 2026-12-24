/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { EC_BLOCKS, EC_CODEWORDS_PER_BLOCK } from "../tables.js";
import type { ErrorCorrectionLevel } from "../../types.js";

/**
 * Number of modules available for data and error correction (everything except
 * function patterns, format and version information).
 */
export function rawDataModules(version: number): number {
	let modules = (16 * version + 128) * version + 64;

	if (version >= 2) {
		const align = Math.floor(version / 7) + 2;

		modules -= (25 * align - 10) * align - 55;

		if (version >= 7) {
			modules -= 36;
		}
	}

	return modules;
}

/**
 * Total codewords (data + error correction) in a symbol.
 */
export function totalCodewords(version: number): number {
	return Math.floor(rawDataModules(version) / 8);
}

/**
 * Number of data codewords for a version and error correction level.
 */
export function dataCodewords(
	version: number,
	ecl: ErrorCorrectionLevel
): number {
	return totalCodewords(version) - EC_CODEWORDS_PER_BLOCK[ ecl ][ version ] * EC_BLOCKS[ ecl ][ version ];
}

/**
 * Number of data bits for a version and error correction level.
 */
export function dataCapacityBits(
	version: number,
	ecl: ErrorCorrectionLevel
): number {
	return dataCodewords(version, ecl) * 8;
}
