/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * qr: a dependency-free QR Code generator (ISO/IEC 18004, Model 2) with SVG
 * and text renderers.
 *
 * @example
 * import { encode } from "@gottheflag/qr";
 *
 * const qr = encode("https://gottheflag.sa", { ecl: "Q" });
 *
 * qr.toSVG();
 * qr.toText();
 *
 * @module
 */

export { encode, encodeSegments, QRCode } from "./qr/index.js";
export {
	numericSegment,
	alphanumericSegment,
	byteSegment,
	eciSegment,
	optimalSegments,
	segmentsBitLength
} from "./encoding/index.js";
export { renderSVG, toDataURL, pathData, renderText } from "./render/index.js";
export type { SVGOptions, TextOptions } from "./render/index.js";
export {
	MIN_VERSION,
	MAX_VERSION,
	symbolSize,
	dataCodewords,
	dataCapacityBits,
	totalCodewords,
	alignmentPositions
} from "./qr/index.js";
export { formatBits, versionBits } from "./patterns/index.js";
export { createErrorCorrection } from "./reed-solomon/index.js";
export type { EncodeOptions } from "./options.js";
export type {
	ErrorCorrectionLevel,
	MaskPattern,
	Mode,
	Segment
} from "./types.js";
