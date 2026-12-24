/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { createDataCodewords } from "../encoding/payload.js";
import { applyMask } from "../mask/masks.js";
import { penalty } from "../mask/penalty.js";
import { DARK, FUNCTION } from "../matrix/cell.js";
import { Matrix } from "../matrix/matrix.js";
import { drawAlignmentPatterns } from "../patterns/alignment.js";
import { drawDarkModule } from "../patterns/dark.js";
import { drawFinders } from "../patterns/finder.js";
import { drawFormatInformation } from "../patterns/format.js";
import { drawTiming } from "../patterns/timing.js";
import { drawVersionInformation } from "../patterns/version.js";
import { placeData } from "../placement/place.js";
import { interleaveCodewords } from "../reed-solomon/blocks.js";
import { QRCode } from "./code.js";
import { symbolSize } from "./version/index.js";
import type { ErrorCorrectionLevel, MaskPattern, Segment } from "../types.js";

/**
 * Draws a symbol: function patterns, data and error correction, then the mask
 * with the lowest penalty (or `fixedMask`).
 */
export function draw(
	version: number,
	ecl: ErrorCorrectionLevel,
	segments: Segment[],
	fixedMask?: MaskPattern
): QRCode {
	const size = symbolSize(version);
	const matrix = new Matrix(size);

	drawFinders(matrix);
	drawTiming(matrix);
	drawAlignmentPatterns(matrix, version);
	drawFormatInformation(
		matrix,
		ecl,
		0
	); // reserves the area; redrawn per mask
	drawVersionInformation(matrix, version);
	drawDarkModule(matrix);

	const data = createDataCodewords(segments, version, ecl);

	placeData(matrix, interleaveCodewords(data, version, ecl));

	let best: Matrix | undefined;
	let bestMask: MaskPattern = 0;
	let bestScore = Infinity;

	const candidates: MaskPattern[] = fixedMask === undefined
		? [ 0, 1, 2, 3, 4, 5, 6, 7 ]
		: [ fixedMask ];

	for (const mask of candidates) {
		const candidate = matrix.clone();

		applyMask(candidate, mask);
		drawFormatInformation(candidate, ecl, mask);

		const score = candidates.length > 1 ? penalty(candidate) : 0;

		if (score < bestScore) {
			best = candidate;
			bestMask = mask;
			bestScore = score;
		}
	}

	const dark = new Uint8Array(size * size);
	const functions = new Uint8Array(size * size);

	best!.data.forEach((cell, i) => {
		dark[ i ] = cell & DARK ? 1 : 0;
		functions[ i ] = cell & FUNCTION ? 1 : 0;
	});

	return new QRCode(version, ecl, bestMask, segments, dark, functions);
}
