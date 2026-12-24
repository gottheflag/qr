/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

export { BitBuffer } from "./bit-buffer.js";
export { ALPHANUMERIC_CHARSET, MODE_INDICATOR } from "./charset.js";
export { countBits, versionClass } from "./count-bits.js";
export { isNumeric, isAlphanumeric } from "./detect.js";
export { createDataCodewords } from "./payload.js";
export {
	numericSegment,
	alphanumericSegment,
	byteSegment,
	eciSegment,
	segmentsBitLength,
	optimalSegments,
	makeSegment,
	segmentCache
} from "./segment/index.js";
export type { DataMode } from "./types.js";
