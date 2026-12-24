/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { countBits } from "../count-bits.js";
import type { Segment } from "../../types.js";

/**
 * Total number of bits needed to encode `segments` at `version` (mode
 * indicators + count indicators + data), or `Infinity` if a segment's character
 * count overflows its count indicator.
 */
export function segmentsBitLength(
	segments: readonly Segment[],
	version: number
): number {
	let total = 0;

	for (const segment of segments) {
		const width = countBits(segment.mode, version);

		if (segment.count >= 2 ** width && segment.mode !== "eci") {
			return Infinity;
		}

		total += 4 + width + segment.bits.length;
	}

	return total;
}
