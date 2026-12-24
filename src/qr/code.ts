/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ErrorCorrectionLevel, MaskPattern, Segment } from "../types.js";
import type { SVGOptions, TextOptions } from "../render/options.js";
import { renderSVG, toDataURL } from "../render/svg.js";
import { renderText } from "../render/text.js";

/**
 * An encoded, immutable QR Code symbol.
 *
 * Coordinates are `(x, y)` = (column, row) with `(0, 0)` at the top-left
 * module, excluding the quiet zone.
 */
export class QRCode {
	readonly #dark: Uint8Array;
	readonly #function: Uint8Array;

	/**
	 * @internal Use {@link encode} or {@link encodeSegments} instead.
	 */
	constructor(
		/** Symbol version (`1`–`40`). */
		readonly version: number,
		/** Error correction level actually used (may be boosted). */
		readonly ecl: ErrorCorrectionLevel,
		/** Mask pattern applied. */
		readonly mask: MaskPattern,
		/** Segments encoded in the symbol. */
		readonly segments: readonly Segment[],
		dark: Uint8Array,
		functionModules: Uint8Array
	) {
		this.#dark = dark;
		this.#function = functionModules;
	}

	/** Side length in modules (`17 + 4 · version`). */
	get size(): number {
		return 17 + 4 * this.version;
	}

	/**
	 * Whether the module at (`x`, `y`) is dark. Coordinates outside the symbol
	 * (e.g. the quiet zone) are light.
	 */
	get(x: number, y: number): boolean {
		const size = this.size;

		if (x < 0 || y < 0 || x >= size || y >= size) {
			return false;
		}

		return this.#dark[ y * size + x ] === 1;
	}

	/**
	 * Whether the module at (`x`, `y`) is part of a function pattern (finder,
	 * separator, timing, alignment, format or version information). Useful for
	 * custom renderers that style data modules differently.
	 */
	isFunction(x: number, y: number): boolean {
		const size = this.size;

		if (x < 0 || y < 0 || x >= size || y >= size) {
			return false;
		}

		return this.#function[ y * size + x ] === 1;
	}

	/**
	 * Whether (`x`, `y`) lies inside one of the three 7×7 finder patterns.
	 */
	isFinder(x: number, y: number): boolean {
		const size = this.size;

		if (x < 0 || y < 0 || x >= size || y >= size) {
			return false;
		}

		const far = size - 7;

		return (x < 7 && y < 7) || (x >= far && y < 7) || (x < 7 && y >= far);
	}

	/** Rows of booleans (`true` = dark), top to bottom. */
	toArray(): boolean[][] {
		const size = this.size;
		const rows: boolean[][] = [];

		for (let y = 0; y < size; y++) {
			const row: boolean[] = new Array(size);

			for (let x = 0; x < size; x++) {
				row[ x ] = this.#dark[ y * size + x ] === 1;
			}

			rows.push(row);
		}

		return rows;
	}

	/** Render as an SVG document string. See {@link renderSVG}. */
	toSVG(options?: SVGOptions): string {
		return renderSVG(this, options);
	}

	/** Render as an `data:image/svg+xml` URL. See {@link toDataURL}. */
	toDataURL(options?: SVGOptions): string {
		return toDataURL(this, options);
	}

	/** Render as text (terminal friendly). See {@link renderText}. */
	toText(options?: TextOptions): string {
		return renderText(this, options);
	}

	/** Same as {@link toText} with default options. */
	toString(): string {
		return renderText(this);
	}
}
