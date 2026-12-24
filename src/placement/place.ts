/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { DARK, isFunction } from "../matrix/cell.js";
import { Matrix } from "../matrix/matrix.js";

/**
 * Place codewords in the two-module-wide zigzag columns, right to left,
 * alternating upward/downward and skipping the vertical timing column and all
 * function modules (ISO/IEC 18004 §7.7.3). Remainder modules stay light.
 *
 * @internal
 */
export function placeData(matrix: Matrix, codewords: Uint8Array): void {
	const size = matrix.size;
	const totalBits = codewords.length * 8;
	let index = 0;

	for (let right = size - 1; right >= 1; right -= 2) {
		if (right === 6) {
			right = 5;
		}

		const upward = ((right + 1) & 2) === 0;

		for (let step = 0; step < size; step++) {
			const y = upward ? size - 1 - step : step;

			for (let dx = 0; dx < 2; dx++) {
				const x = right - dx;

				if (isFunction(matrix.get(x, y))) {
					continue;
				}

				let dark = false;

				if (index < totalBits) {
					dark = ((codewords[ index >>> 3 ] >>> (7 - (index & 7))) & 1) === 1;
					index++;
				}

				matrix.set(x, y, dark ? DARK : 0);
			}
		}
	}
}
