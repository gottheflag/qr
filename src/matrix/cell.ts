/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Cell flag: the module is dark.
 *
 * @internal
 */
export const DARK = 1;

/**
 * Cell flag: the module belongs to a function pattern or format/version area
 * and must not receive data or be masked.
 *
 * @internal
 */
export const FUNCTION = 2;

/** @internal */
export function isDark(cell: number): boolean {
	return (cell & DARK) !== 0;
}

/**
 * QR functions checker.
 *
 * @see {@link FUNCTION}
 *
 * @internal
 */
export function isFunction(cell: number): boolean {
	return (cell & FUNCTION) !== 0;
}
