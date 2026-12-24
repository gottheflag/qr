/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Side length in modules: `17 + 4 * version`.
 */
export function symbolSize(version: number): number {
	return 17 + 4 * version;
}
