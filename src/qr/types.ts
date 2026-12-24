/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ErrorCorrectionLevel, MaskPattern } from "../types.js";

/** Encoding options with defaults filled in and checked. */
export interface ResolvedOptions {
	ecl: ErrorCorrectionLevel;
	minVersion: number;
	maxVersion: number;
	mask?: MaskPattern;
	boostEcl: boolean;
}
