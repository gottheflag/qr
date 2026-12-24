/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { DARK } from "../matrix/cell.js";
import { Matrix } from "../matrix/matrix.js";

/** Penalty weights N1–N4 (ISO/IEC 18004 §7.8.3.1). */
const N1 = 3;
const N2 = 3;
const N3 = 40;
const N4 = 10;

/**
 * 11-module windows (first module in the high bit) for the finder-like pattern
 * `1011101` with 4 light modules after (`10111010000`) or before
 * (`00001011101`) it.
 */
const FINDER_LIGHT_AFTER = 0b10111010000;
const FINDER_LIGHT_BEFORE = 0b00001011101;
const WINDOW = 0b11111111111;

/**
 * Penalty score of a fully drawn symbol; lower is better.
 *
 * - N1: runs of ≥ 5 same-colour modules in a row/column (3 + run − 5).
 * - N2: each 2×2 block of one colour (3).
 * - N3: each finder-like `1011101` pattern flanked by 4 light modules (40);
 *   the quiet zone counts as light.
 * - N4: 10 per full 5% that the dark ratio deviates from 50%.
 *
 * @internal
 */
export function penalty(matrix: Matrix): number {
	const size = matrix.size;
	const cells = matrix.data;
	const dark = new Uint8Array(size * size);
	let darkCount = 0;

	for (let i = 0; i < dark.length; i++) {
		dark[ i ] = cells[ i ] & DARK;
		darkCount += dark[ i ];
	}

	let score = 0;

	for (let a = 0; a < size; a++) {
		let rowRun = 0;
		let colRun = 0;
		let rowColor = -1;
		let colColor = -1;
		let rowWindow = 0;
		let colWindow = 0;

		for (let b = 0; b < size; b++) {
			const row = dark[ a * size + b ];
			const col = dark[ b * size + a ];

			// N1
			if (row === rowColor) {
				rowRun++;
			} else {
				if (rowRun >= 5) {
					score += N1 + rowRun - 5;
				}

				rowColor = row;
				rowRun = 1;
			}

			if (col === colColor) {
				colRun++;
			} else {
				if (colRun >= 5) {
					score += N1 + colRun - 5;
				}

				colColor = col;
				colRun = 1;
			}

			// N3
			rowWindow = ((rowWindow << 1) | row) & WINDOW;
			colWindow = ((colWindow << 1) | col) & WINDOW;

			if (rowWindow === FINDER_LIGHT_AFTER
				|| rowWindow === FINDER_LIGHT_BEFORE) {
				score += N3;
			}

			if (colWindow === FINDER_LIGHT_AFTER
				|| colWindow === FINDER_LIGHT_BEFORE) {
				score += N3;
			}

			// N2
			if (a + 1 < size && b + 1 < size) {
				const i = a * size + b;
				const c = dark[ i ];

				if (
					c === dark[ i + 1 ] &&
					c === dark[ i + size ] &&
					c === dark[ i + size + 1 ]
				) {
					score += N2;
				}
			}
		}

		if (rowRun >= 5) {
			score += N1 + rowRun - 5;
		}

		if (colRun >= 5) {
			score += N1 + colRun - 5;
		}

		// The quiet zone counts as light area for N3: shift in 4 light modules.
		for (let k = 0; k < 4; k++) {
			rowWindow = (rowWindow << 1) & WINDOW;
			colWindow = (colWindow << 1) & WINDOW;

			if (rowWindow === FINDER_LIGHT_AFTER) {
				score += N3;
			}

			if (colWindow === FINDER_LIGHT_AFTER) {
				score += N3;
			}
		}
	}

	// N4
	const total = size * size;

	score += Math.floor((Math.abs(darkCount * 2 - total) * 10) / total) * N4;

	return score;
}
