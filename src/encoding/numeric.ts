/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { BitBuffer } from "./bit-buffer.js";

/**
 * Encode digits in numeric mode: groups of 3 digits use 10 bits, a trailing
 * pair uses 7 bits and a trailing digit 4 bits.
 *
 * @internal
 */
export function encodeNumeric(buffer: BitBuffer, text: string): void {
	for (let i = 0; i < text.length; i += 3) {
		const group = text.slice(i, i + 3);

		buffer.append(
			Number(group),
			group.length * 3 + 1
		);
	}
}
