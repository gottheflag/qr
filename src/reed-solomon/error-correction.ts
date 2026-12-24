/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { multiply } from "./math.js";
import { createGenerator } from "./polynomial.js";

/**
 * Compute `degree` Reed–Solomon error correction codewords for `data`
 * (remainder of `data(x) · x^degree` divided by the generator polynomial).
 */
export function createErrorCorrection(
	data: Uint8Array,
	degree: number
): Uint8Array {
	const generator = createGenerator(degree);
	const message = new Uint8Array(data.length + degree);

	message.set(data);

	for (let i = 0; i < data.length; i++) {
		const factor = message[ i ];

		if (factor === 0) {
			continue;
		}

		for (let j = 0; j < generator.length; j++) {
			message[ i + j ] ^= multiply(generator[ j ], factor);
		}
	}

	return message.slice(data.length);
}
