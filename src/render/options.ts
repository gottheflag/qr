/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Options for {@link renderSVG}.
 */
export interface SVGOptions {
	/**
	 * Quiet zone width in modules. The specification requires 4.
	 *
	 * @default 4
	 */
	margin?: number;
	/**
	 * Size of one module in output units; sets the `width`/`height` attributes.
	 * The `viewBox` is always in modules.
	 *
	 * @default 8
	 */
	scale?: number;
	/**
	 * Colour of dark modules.
	 *
	 * @default "#000"
	 */
	color?: string;
	/**
	 * Background colour. Pass `null` for a transparent background.
	 *
	 * @default "#fff"
	 */
	background?: string | null;
	/**
	 * Module shape. `"dot"` draws data modules as circles while keeping
	 * function patterns (finders, timing, alignment) square for reliable
	 * scanning.
	 *
	 * @default "square"
	 */
	shape?: "square" | "dot";
	/** Accessible title (`<title>` element). */
	title?: string;
}

/**
 * Options for {@link renderText}.
 */
export interface TextOptions {
	/**
	 * Quiet zone width in modules.
	 *
	 * @default 4
	 */
	margin?: number;
	/**
	 * Pack two rows per line with half-block characters (`▀ ▄ █`), giving
	 * roughly square modules in most terminals. When `false`, each module is
	 * two characters wide.
	 *
	 * @default true
	 */
	dense?: boolean;
	/**
	 * Swap dark and light. Use on terminals with a dark background, where the
	 * background itself must act as the dark modules.
	 *
	 * @default false
	 */
	invert?: boolean;
}
