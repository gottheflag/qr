/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { Matrix } from "../matrix/matrix.js";

/**
 * Draw the single always-dark module at (8, 4·version + 9).
 *
 * @internal
 */
export function drawDarkModule(matrix: Matrix): void {
	matrix.setFunction(8, matrix.size - 8, true);
}
