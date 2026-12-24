/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { alphanumericSegment } from "./alphanumeric.js";
import { byteSegment } from "./byte.js";
import { numericSegment } from "./numeric.js";
import type { Segment } from "../../types.js";
import type { DataMode } from "../types.js";

/**
 * Create a single segment of the given mode.
 *
 * @internal
 */
export function makeSegment(mode: DataMode, text: string): Segment {
	switch (mode) {
		case "numeric":
			return numericSegment(text);
		case "alphanumeric":
			return alphanumericSegment(text);
		case "byte":
			return byteSegment(text);
	}
}
