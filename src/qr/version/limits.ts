/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** Smallest QR version. */
export const MIN_VERSION = 1;

/** Largest QR version. */
export const MAX_VERSION = 40;

/**
 * Throw unless `version` is an integer in `1`–`40`.
 *
 * @internal
 */
export function assertVersion(version: number, name = "version"): void {
	if (!Number.isInteger(version)
		|| version < MIN_VERSION
		|| version > MAX_VERSION) {
		throw new RangeError(`${name} must be an integer between 1 and 40 (got ${version}).`);
	}
}
