/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ErrorCorrectionLevel } from "../types.js";
import { EC_BLOCKS, EC_CODEWORDS_PER_BLOCK } from "../qr/tables.js";
import { totalCodewords } from "../qr/version/index.js";
import { createErrorCorrection } from "./error-correction.js";

/**
 * Split data codewords into blocks, append Reed–Solomon codewords to each block
 * and interleave them into the final codeword sequence (ISO/IEC 18004
 * §7.5–7.6).
 *
 * @param data Data codewords (exactly `dataCodewords(version, ecl)` bytes).
 * @param version Symbol version.
 * @param ecl Error correction level.
 * @returns All codewords in placement order.
 *
 * @internal
 */
export function interleaveCodewords(
	data: Uint8Array,
	version: number,
	ecl: ErrorCorrectionLevel
): Uint8Array {
	const blockCount = EC_BLOCKS[ ecl ][ version ];
	const ecLength = EC_CODEWORDS_PER_BLOCK[ ecl ][ version ];
	const total = totalCodewords(version);
	const longBlocks = total % blockCount;
	const shortLength = Math.floor(total / blockCount) - ecLength;

	if (data.length !== total - blockCount * ecLength) {
		throw new RangeError("Data codeword count does not match the version/level capacity.");
	}

	const dataBlocks: Uint8Array[] = [];
	const ecBlocks: Uint8Array[] = [];

	for (let b = 0, offset = 0; b < blockCount; b++) {
		// Short blocks come first;
		// the last `longBlocks` blocks hold one extra codeword.

		const length = shortLength + (b >= blockCount - longBlocks ? 1 : 0);
		const block = data.subarray(offset, offset + length);

		dataBlocks.push(block);
		ecBlocks.push(createErrorCorrection(block, ecLength));
		offset += length;
	}

	const result = new Uint8Array(total);
	let k = 0;

	for (let i = 0; i <= shortLength; i++) {
		for (const block of dataBlocks) {
			if (i < block.length) {
				result[ k++ ] = block[ i ];
			}
		}
	}

	for (let i = 0; i < ecLength; i++) {
		for (const block of ecBlocks) {
			result[ k++ ] = block[ i ];
		}
	}

	return result;
}
