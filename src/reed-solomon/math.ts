/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { EXP, LOG } from "./galois.js";

/**
 * Multiply two elements of GF(2^8).
 *
 * @internal
 */
export function multiply(a: number, b: number): number {
	if (a === 0 || b === 0) {
		return 0;
	}

	return EXP[ LOG[ a ] + LOG[ b ] ];
}
