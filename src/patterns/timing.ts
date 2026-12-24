/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { Matrix } from "../matrix/matrix.js";

/**
 * Draw the horizontal (row 6) and vertical (column 6) timing patterns.
 *
 * @internal
 */
export function drawTiming(matrix: Matrix): void {
	for (let i = 8; i < matrix.size - 8; i++) {
		matrix.setFunction(i, 6, i % 2 === 0);
		matrix.setFunction(6, i, i % 2 === 0);
	}
}
