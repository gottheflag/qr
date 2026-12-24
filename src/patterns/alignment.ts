/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { Matrix } from "../matrix/matrix.js";
import { alignmentPositions } from "../qr/version/index.js";

/**
 * Draw all 5×5 alignment patterns, skipping the three positions that overlap
 * finder patterns.
 *
 * @internal
 */
export function drawAlignmentPatterns(matrix: Matrix, version: number): void {
	const positions = alignmentPositions(version);
	const last = positions.length - 1;

	for (let i = 0; i <= last; i++) {
		for (let j = 0; j <= last; j++) {
			if (
				(i === 0 && j === 0) ||
				(i === 0 && j === last) ||
				(i === last && j === 0)
			) {
				continue;
			}

			const cx = positions[ i ];
			const cy = positions[ j ];

			for (let dy = -2; dy <= 2; dy++) {
				for (let dx = -2; dx <= 2; dx++) {
					matrix.setFunction(
						cx + dx,
						cy + dy,
						Math.max(Math.abs(dx),
						Math.abs(dy)) !== 1
					);
				}
			}
		}
	}
}
