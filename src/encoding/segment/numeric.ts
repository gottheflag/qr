/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { BitBuffer } from "../bit-buffer.js";
import { isNumeric } from "../detect.js";
import { encodeNumeric } from "../numeric.js";
import type { Segment } from "../../types.js";

/**
 * Create a numeric-mode segment.
 *
 * @throws {TypeError} If `digits` contains anything other than `0-9`.
 */
export function numericSegment(digits: string): Segment {
	if (!isNumeric(digits)) {
		throw new TypeError("Numeric mode only accepts the digits 0-9.");
	}

	const buffer = new BitBuffer();

	encodeNumeric(buffer, digits);

	return {
		mode: "numeric",
		count: digits.length,
		bits: buffer.toBits()
	};
}
