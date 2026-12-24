/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { BitBuffer } from "../bit-buffer.js";
import type { Segment } from "../../types.js";

/**
 * Create an ECI designator segment (e.g. `26` for UTF-8).
 *
 * @throws {RangeError} If `designator` is outside `0`–`999999`.
 */
export function eciSegment(designator: number): Segment {
	if (!Number.isInteger(designator)
		|| designator < 0
		|| designator > 999999) {
		throw new RangeError("ECI designator must be an integer between 0 and 999999.");
	}

	const buffer = new BitBuffer();

	if (designator < 1 << 7) {
		buffer.append(designator, 8);
	} else if (designator < 1 << 14) {
		buffer.append(0b10, 2);
		buffer.append(designator, 14);
	} else {
		buffer.append(0b110, 3);
		buffer.append(designator, 21);
	}

	return {
		mode: "eci",
		count: 0,
		bits: buffer.toBits()
	};
}
