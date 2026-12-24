/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { Matrix } from "../matrix/matrix.js";

/**
 * 18-bit version information: 6 version bits, BCH(18,6) protected with
 * generator `0x1F25` (ISO/IEC 18004 §7.10). Only used for version ≥ 7.
 */
export function versionBits(version: number): number {
	let rem = version;

	for (let i = 0; i < 12; i++) {
		rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
	}

	return (version << 12) | rem;
}

/**
 * Draw both 6×3 version information blocks (version ≥ 7 only).
 *
 * @internal
 */
export function drawVersionInformation(matrix: Matrix, version: number): void {
	if (version < 7) {
		return;
	}

	const bits = versionBits(version);

	for (let i = 0; i < 18; i++) {
		const dark = ((bits >>> i) & 1) === 1;
		const a = matrix.size - 11 + (i % 3);
		const b = Math.floor(i / 3);

		matrix.setFunction(a, b, dark);
		matrix.setFunction(b, a, dark);
	}
}
