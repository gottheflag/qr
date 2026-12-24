/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { BitBuffer } from "./bit-buffer.js";
import { ALPHANUMERIC_CHARSET } from "./charset.js";

/**
 * Encode text in alphanumeric mode: pairs use 11 bits (`45 * first + second`),
 * a trailing character uses 6 bits.
 *
 * @internal
 */
export function encodeAlphanumeric(buffer: BitBuffer, text: string): void {
	let i = 0;

	/*  ^
		keep the `i` out,
		to access it outside the forloop scope.
	*/

	for (/* i */; i + 1 < text.length; i += 2) {
		const value =
			ALPHANUMERIC_CHARSET.indexOf(text[ i ]) * 45 +
			ALPHANUMERIC_CHARSET.indexOf(text[ i + 1 ]);

		buffer.append(value, 11);
	}

	if (i < text.length) {
		buffer.append(ALPHANUMERIC_CHARSET.indexOf(text[ i ]), 6);
	}
}
