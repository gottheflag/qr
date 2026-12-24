/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ErrorCorrectionLevel, Segment } from "../types.js";
import { BitBuffer } from "./bit-buffer.js";
import { MODE_INDICATOR } from "./charset.js";
import { countBits } from "./count-bits.js";
import { dataCapacityBits } from "../qr/version/index.js";

/**
 * Build the data codewords for `segments`: mode and count indicators, segment
 * data, terminator, bit padding and alternating pad bytes `0xEC`/`0x11`
 * (ISO/IEC 18004 §7.4).
 *
 * @throws {RangeError} If the segments do not fit.
 * @internal
 */
export function createDataCodewords(
	segments: readonly Segment[],
	version: number,
	ecl: ErrorCorrectionLevel
): Uint8Array {
	const capacity = dataCapacityBits(version, ecl);
	const buffer = new BitBuffer();

	for (const segment of segments) {
		buffer.append(MODE_INDICATOR[ segment.mode ], 4);

		const width = countBits(segment.mode, version);

		if (width > 0) {
			buffer.append(segment.count, width);
		}

		buffer.appendBits(segment.bits);
	}

	if (buffer.length > capacity) {
		throw new RangeError(`Data needs ${buffer.length} bits but version ${version}-${ecl} holds ${capacity}.`);
	}

	// Terminator (up to 4 zero bits), then pad to a byte boundary.
	buffer.append(0, Math.min(4, capacity - buffer.length));
	buffer.append(0, (8 - (buffer.length % 8)) % 8);

	for (let pad = 0xEC; buffer.length < capacity; pad ^= 0xEC ^ 0x11) {
		buffer.append(pad, 8);
	}

	return buffer.toBytes();
}
