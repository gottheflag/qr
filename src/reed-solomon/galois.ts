/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Exponent table of GF(2^8) with primitive polynomial `0x11D` (x^8 + x^4 + x^3
 * + x^2 + 1). Doubled to skip a modulo in {@link multiply}.
 *
 * @internal
 */
export const EXP: Uint8Array = new Uint8Array(512);

/**
 * Logarithm table of GF(2^8) (`LOG[0]` is undefined and left as 0).
 *
 * @internal
 */
export const LOG: Uint8Array = new Uint8Array(256);

// notice something
// don't get the code below out of the scope,
// it's just a way in JS to make a private scope,
// because we're not in a need to expose `x`
// or the other parts, we just want to make `EXP`
// and `LOG` ready and useable, got it?

{ // < this
	let x = 1;

	for (let i = 0; i < 255; i++) {
		EXP[ i ] = x;
		LOG[ x ] = i;

		x <<= 1;

		if (x & 0x100) {
			x ^= 0x11D;
		}
	}

	for (let i = 255; i < 512; i++) {
		EXP[ i ] = EXP[ i - 255 ];
	}
} // < and this
