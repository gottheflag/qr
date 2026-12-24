/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { BitBuffer } from "../bit-buffer.js";
import { encodeBytes, utf8 } from "../byte.js";
import type { Segment } from "../../types.js";

/**
 * Create a byte-mode segment from raw bytes or text (encoded as UTF-8).
 */
export function byteSegment(data: string | Uint8Array): Segment {
	const bytes = typeof data === "string" ? utf8(data) : data;
	const buffer = new BitBuffer();

	encodeBytes(buffer, bytes);

	return {
		mode: "byte",
		count: bytes.length,
		bits: buffer.toBits()
	};
}
