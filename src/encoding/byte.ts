/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { BitBuffer } from "./bit-buffer.js";

/**
 * Encode text as UTF-8 bytes. Lone surrogates become U+FFFD, matching
 * `TextEncoder` (implemented here to stay free of DOM/Node globals).
 *
 * @internal
 */
export function utf8(text: string): Uint8Array {
	const out: number[] = [];

	for (let i = 0; i < text.length; i++) {
		let code = text.charCodeAt(i);

		if (code >= 0xD800 && code <= 0xDBFF) {
			const next = text.charCodeAt(i + 1);

			if (next >= 0xDC00 && next <= 0xDFFF) {
				code = 0x10000 + (
					(code - 0xD800) << 10
				) + (
					next - 0xDC00
				);
				i++;
			} else {
				code = 0xFFFD;
			}
		} else if (code >= 0xDC00 && code <= 0xDFFF) {
			code = 0xFFFD;
		}

		if (code < 0x80) {
			out.push(code);
		} else if (code < 0x800) {
			out.push(
				0xC0 | (code >> 6),
				0x80 | (code & 0x3F)
			);
		} else if (code < 0x10000) {
			out.push(
				0xE0 | (code >> 12),
				0x80 | ((code >> 6) & 0x3F),
				0x80 | (code & 0x3F)
			);
		} else {
			out.push(
				0xF0 | (code >> 18),
				0x80 | ((code >> 12) & 0x3F),
				0x80 | ((code >> 6) & 0x3F),
				0x80 | (code & 0x3F)
			);
		}
	}

	return Uint8Array.from(out);
}

/**
 * Append raw bytes (8 bits each).
 *
 * @internal
 */
export function encodeBytes(buffer: BitBuffer, bytes: Uint8Array): void {
	for (const byte of bytes) {
		buffer.append(byte, 8);
	}
}
