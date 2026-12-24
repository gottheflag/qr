/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { encodeAlphanumeric } from "../alphanumeric.js";
import { BitBuffer } from "../bit-buffer.js";
import { isAlphanumeric } from "../detect.js";
import type { Segment } from "../../types.js";

/**
 * Create an alphanumeric-mode segment.
 *
 * @throws {TypeError} If `text` contains characters outside `0-9A-Z $%*+-./:`.
 */
export function alphanumericSegment(text: string): Segment {
	if (!isAlphanumeric(text)) {
		throw new TypeError("Alphanumeric mode only accepts 0-9, A-Z, space and $%*+-./:");
	}

	const buffer = new BitBuffer();

	encodeAlphanumeric(buffer, text);

	return {
		mode: "alphanumeric",
		count: text.length,
		bits: buffer.toBits()
	};
}
