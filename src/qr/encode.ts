/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import {
	byteSegment,
	eciSegment,
	makeSegment,
	segmentCache
} from "../encoding/segment/index.js";
import { build } from "./build.js";
import type { QRCode } from "./code.js";
import type { EncodeOptions } from "../options.js";
import type { Segment } from "../types.js";

/** UTF-8 ECI designator. */
const ECI_UTF8 = 26;

/**
 * Encode text or bytes into a QR Code.
 *
 * Text is split into the optimal mix of numeric, alphanumeric and byte (UTF-8)
 * segments; a `Uint8Array` is encoded as raw bytes.
 *
 * @example
 * ```ts
 * const qr = encode("https://gottheflag.sa", { ecl: "Q" });
 * qr.version; // 3
 * qr.toSVG();
 * ```
 *
 * @throws {RangeError} If the data does not fit or an option is invalid.
 * @throws {TypeError} If `options.mode` cannot represent the data.
 */
export function encode(
	data: string | Uint8Array,
	options: EncodeOptions = {}
): QRCode {
	if (typeof data !== "string" && !(data instanceof Uint8Array)) {
		throw new TypeError("Data must be a string or a Uint8Array.");
	}

	let provider: (version: number) => Segment[];

	if (data instanceof Uint8Array) {
		if (options.mode && options.mode !== "byte") {
			throw new TypeError(`Binary data can only be encoded in byte mode (got "${options.mode}").`);
		}

		const segments = [ byteSegment(data) ];

		provider = () => segments;
	} else if (options.mode) {
		const segments = data.length
			? [ makeSegment(options.mode, data) ]
			: [];

		provider = () => segments;
	} else {
		provider = segmentCache(data);
	}

	if (options.eci) {
		const inner = provider;
		const eci = eciSegment(ECI_UTF8);

		provider = version => {
			const segments = inner(version);

			return segments.some(s => s.mode === "byte")
				? [ eci, ...segments ]
				: segments;
		};
	}

	return build(provider, options);
}

/**
 * Encode pre-built segments (see {@link numericSegment}, {@link
 * alphanumericSegment}, {@link byteSegment}, {@link eciSegment}).
 *
 * @throws {RangeError} If the segments do not fit or an option is invalid.
 */
export function encodeSegments(
	segments: readonly Segment[],
	options: Omit<EncodeOptions, "mode" | "eci"> = {}
): QRCode {
	const list = segments.slice();

	return build(() => list, options);
}
