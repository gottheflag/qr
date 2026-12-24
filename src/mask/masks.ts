/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { MaskPattern } from "../types.js";
import { DARK, isFunction } from "../matrix/cell.js";
import { Matrix } from "../matrix/matrix.js";

/**
 * Mask conditions (ISO/IEC 18004 Table 10), with `x` = column, `y` = row.
 * A data module is inverted where the condition is true.
 */
export const MASKS: readonly ((x: number, y: number) => boolean)[] = [
	(x, y) => (x + y) % 2 === 0,
	(_, y) => y % 2 === 0,
	(x)    => x % 3 === 0,
	(x, y) => (x + y) % 3 === 0,
	(x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
	(x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
	(x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
	(x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
];

/**
 * XOR a mask pattern over all non-function modules (self-inverse).
 *
 * @internal
 */
export function applyMask(matrix: Matrix, mask: MaskPattern): void {
	const condition = MASKS[ mask ];
	const { size, data } = matrix;

	for (let y = 0, i = 0; y < size; y++) {
		for (let x = 0; x < size; x++, i++) {
			if (!isFunction(data[ i ]) && condition(x, y)) {
				data[ i ] ^= DARK;
			}
		}
	}
}
