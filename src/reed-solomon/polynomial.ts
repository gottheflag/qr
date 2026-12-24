/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { EXP } from "./galois.js";
import { multiply } from "./math.js";

/**
 * Multiply two polynomials over GF(2^8) (coefficients highest degree first).
 *
 * @internal
 */
export function multiplyPolynomials(
	left: Uint8Array,
	right: Uint8Array
): Uint8Array {
	const result = new Uint8Array(left.length + right.length - 1);

	for (let i = 0; i < left.length; i++) {
		for (let j = 0; j < right.length; j++) {
			result[ i + j ] ^= multiply(left[ i ], right[ j ]);
		}
	}

	return result;
}

const generators = new Map<number, Uint8Array>();

/**
 * Reed–Solomon generator polynomial `(x - α^0)(x - α^1)…(x - α^(degree-1))`,
 * highest degree first (leading coefficient 1). Results are memoized.
 *
 * @internal
 */
export function createGenerator(degree: number): Uint8Array {
	let polynomial = generators.get(degree);

	if (!polynomial) {
		polynomial = new Uint8Array([ 1 ]);

		for (let i = 0; i < degree; i++) {
			polynomial = multiplyPolynomials(
				polynomial,
				new Uint8Array([ 1, EXP[ i ] ])
			);
		}

		generators.set(degree, polynomial);
	}

	return polynomial;
}
