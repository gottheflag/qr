/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ErrorCorrectionLevel, MaskPattern, Mode } from "./types.js";

/**
 * Options for {@link encode}.
 */
export interface EncodeOptions {
	/**
	 * Error correction level.
	 *
	 * @default "M"
	 */
	ecl?: ErrorCorrectionLevel;
	/**
	 * Force a specific version (`1`–`40`). When set, `minVersion`/`maxVersion`
	 * are ignored.
	 */
	version?: number;
	/**
	 * Smallest version to consider during automatic selection.
	 *
	 * @default 1
	 */
	minVersion?: number;
	/**
	 * Largest version to consider during automatic selection.
	 *
	 * @default 40
	 */
	maxVersion?: number;
	/**
	 * Force a mask pattern. When omitted, the mask with the lowest penalty
	 * score (ISO/IEC 18004 §7.8.3) is chosen.
	 */
	mask?: MaskPattern;
	/**
	 * Raise the error correction level as long as the data still fits in the
	 * selected version (never increases the version).
	 *
	 * @default false
	 */
	boostEcl?: boolean;
	/**
	 * Emit an ECI designator (`26`, UTF-8) in front of the data when it
	 * contains byte-mode segments. Most readers assume UTF-8 without it, so it
	 * is off by default for maximum compatibility.
	 *
	 * @default false
	 */
	eci?: boolean;
	/**
	 * Restrict the encoder to a single mode instead of automatic optimal
	 * mixed-mode segmentation. The data must be valid for the mode.
	 */
	mode?: Exclude<Mode, "eci">;
}
