/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { symbolSize } from "./size.js";

/**
 * Centre coordinates of the alignment patterns along one axis (ISO/IEC 18004
 * Annex E). Empty for version 1.
 */
export function alignmentPositions(version: number): number[] {
	if (version === 1) {
		return [];
	}

	const count = Math.floor(version / 7) + 2;
	const size = symbolSize(version);

	const step = Math.floor((version * 8
		+ count * 3
		+ 5) / (count * 4 - 4)) * 2;

	const positions = [ 6 ];

	for (let pos = size - 7; positions.length < count; pos -= step) {
		positions.splice(1, 0, pos);
	}

	return positions;
}
