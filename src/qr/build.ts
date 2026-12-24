/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { segmentsBitLength } from "../encoding/segment/index.js";
import { draw } from "./draw.js";
import { resolveOptions } from "./resolve.js";
import { ECL_ORDER } from "./tables.js";
import { dataCapacityBits } from "./version/index.js";
import type { QRCode } from "./code.js";
import type { EncodeOptions } from "../options.js";
import type { Segment } from "../types.js";

/**
 * Picks the smallest version the segments fit in (then raises the error
 * correction level if `boostEcl` is set) and draws the symbol.
 *
 * @throws {RangeError} If the data does not fit or an option is invalid.
 */
export function build(
	provider: (version: number) => Segment[],
	options: EncodeOptions
): QRCode {
	const {
		ecl,
		minVersion,
		maxVersion,
		mask,
		boostEcl
	} = resolveOptions(options);

	let version = 0;
	let segments: Segment[] = [];
	let bits = 0;

	for (let v = minVersion; v <= maxVersion; v++) {
		segments = provider(v);
		bits = segmentsBitLength(segments, v);

		if (bits <= dataCapacityBits(v, ecl)) {
			version = v;
			break;
		}
	}

	if (version === 0) {
		const capacity = dataCapacityBits(maxVersion, ecl);

		const needed = Number.isFinite(bits)
			? `${bits} bits`
			: "more characters than a segment can count";
		const range = minVersion === maxVersion
			? `version ${maxVersion}`
			: `versions ${minVersion}–${maxVersion}`;

		throw new RangeError(`Data too long: needs ${needed}, but ${range} at level ${ecl} hold at most ${capacity} bits.`);
	}

	let level = ecl;

	if (boostEcl) {
		for (const candidate of ECL_ORDER.slice(ECL_ORDER.indexOf(ecl) + 1)) {
			if (bits <= dataCapacityBits(version, candidate)) {
				level = candidate;
			}
		}
	}

	return draw(version, level, segments, mask);
}
