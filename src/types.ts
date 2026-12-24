/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Error correction level.
 *
 * | Level | Recoverable codewords |
 * |:------|:----------------------|
 * | `L`   | ~7%                   |
 * | `M`   | ~15%                  |
 * | `Q`   | ~25%                  |
 * | `H`   | ~30%                  |
 */
export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

/**
 * Data encoding mode of a segment.
 *
 * - `numeric`: digits `0-9` (≈3.33 bits per character).
 * - `alphanumeric`: `0-9`, `A-Z`, space and `$%*+-./:` (5.5 bits per
 *   character).
 * - `byte`: arbitrary bytes, text is encoded as UTF-8 (8 bits per byte).
 * - `eci`: Extended Channel Interpretation designator (no character data).
 */
export type Mode = "numeric" | "alphanumeric" | "byte" | "eci";

/**
 * Mask pattern index (`0`–`7`).
 */
export type MaskPattern = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * A run of data encoded in a single mode.
 */
export interface Segment {
	/** Encoding mode. */
	readonly mode: Mode;
	/**
	 * Number of characters (numeric/alphanumeric), bytes (byte), or `0` for ECI
	 * segments.
	 */
	readonly count: number;
	/** Encoded data bits (without mode indicator and character count). */
	readonly bits: readonly (0 | 1)[];
}
