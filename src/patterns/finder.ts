/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { Matrix } from "../matrix/matrix.js";

/**
 * Draw a 7×7 finder pattern with its top-left corner at (`x`, `y`), together
 * with its one-module light separator (clipped to the symbol).
 *
 * @internal
 */
export function drawFinder(matrix: Matrix, x: number, y: number): void {
	for (let dy = -1; dy <= 7; dy++) {
		for (let dx = -1; dx <= 7; dx++) {
			if (!matrix.contains(x + dx, y + dy)) {
				continue;
			}

			// Chebyshev distance from the centre: 0–1 dark core, 2 light ring,
			// 3 dark ring, 4 separator.
			const ring = Math.max(
				Math.abs(dx - 3),
				Math.abs(dy - 3)
			);

			matrix.setFunction(
				x + dx,
				y + dy,
				ring !== 2 && ring !== 4
			);
		}
	}
}

/**
 * Draw the three finder patterns.
 *
 *
 * ```
 *  +----+         +----+
 *  |    |         |    |
 *  +----+         +----+
 *
 *
 *
 *  +----+
 *  |    |
 *  +----+
 * ```
 *
 * @internal
 */
export function drawFinders(matrix: Matrix): void {
	drawFinder(matrix, 0, 0);
	drawFinder(matrix, matrix.size - 7, 0);
	drawFinder(matrix, 0, matrix.size - 7);
}
