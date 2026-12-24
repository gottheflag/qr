/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Mode } from "../types.js";

/**
 * Character count indicator widths for versions 1–9, 10–26 and 27–40 (ISO/IEC
 * 18004 Table 3).
 */
const COUNT_BITS: Record<Mode, readonly [ number, number, number ]> = {
	numeric: [ 10, 12, 14 ],
	alphanumeric: [ 9, 11, 13 ],
	byte: [ 8, 16, 16 ],
	eci: [ 0, 0, 0 ]
};

/**
 * Width in bits of the character count indicator.
 *
 * @param mode Segment mode.
 * @param version Symbol version (`1`–`40`).
 */
export function countBits(mode: Mode, version: number): number {
	return COUNT_BITS[ mode ][ versionClass(version) ];
}

/**
 * Version class used by the count indicator tables:
 * `0` for 1–9, `1` for 10–26, `2` for 27–40.
 */
export function versionClass(version: number): 0 | 1 | 2 {
	return version <= 9 ? 0 : version <= 26 ? 1 : 2;
}
