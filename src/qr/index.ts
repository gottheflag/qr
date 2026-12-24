/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

export { encode, encodeSegments } from "./encode.js";
export { QRCode } from "./code.js";
export {
	MIN_VERSION,
	MAX_VERSION,
	symbolSize,
	alignmentPositions,
	totalCodewords,
	dataCodewords,
	dataCapacityBits
} from "./version/index.js";
