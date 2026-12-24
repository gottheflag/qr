/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ErrorCorrectionLevel, MaskPattern } from "../types.js";
import { Matrix } from "../matrix/matrix.js";
import { ECL_BITS } from "../qr/tables.js";

/**
 * 15-bit format information: 2 level bits + 3 mask bits, BCH(15,5) protected
 * with generator `0x537` and XOR-masked with `0x5412` (ISO/IEC 18004 §7.9.1).
 */
export function formatBits(
	ecl: ErrorCorrectionLevel,
	mask: MaskPattern
): number {
	const data = (ECL_BITS[ ecl ] << 3) | mask;
	let rem = data;

	for (let i = 0; i < 10; i++) {
		rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
	}

	return ((data << 10) | rem) ^ 0x5412;
}

/**
 * Draw both copies of the format information (also used to reserve the area
 * before data placement). Bit 0 is the least significant bit.
 *
 * @internal
 */
export function drawFormatInformation(
	matrix: Matrix,
	ecl: ErrorCorrectionLevel,
	mask: MaskPattern
): void {
	const bits = formatBits(ecl, mask);
	const bit = (i: number) => ((bits >>> i) & 1) === 1;
	const size = matrix.size;

	// Copy 1, around the top-left finder.
	for (let i = 0; i <= 5; i++) {
		matrix.setFunction(8, i, bit(i));
	}

	matrix.setFunction(8, 7, bit(6));
	matrix.setFunction(8, 8, bit(7));
	matrix.setFunction(7, 8, bit(8));

	for (let i = 9; i < 15; i++) {
		matrix.setFunction(14 - i, 8, bit(i));
	}

	// Copy 2, split between the top-right and bottom-left finders.
	for (let i = 0; i < 8; i++) {
		matrix.setFunction(size - 1 - i, 8, bit(i));
	}

	for (let i = 8; i < 15; i++) {
		matrix.setFunction(8, size - 15 + i, bit(i));
	}

	// dark module
	matrix.setFunction(8, size - 8, true);
}
