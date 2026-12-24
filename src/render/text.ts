/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { QRCode } from "../qr/code.js";
import type { TextOptions } from "./options.js";

/**
 * Render a QR Code as text, one string with `\n`-separated lines.
 *
 * @throws {RangeError} If `margin` is invalid.
 */
export function renderText(qr: QRCode, options: TextOptions = {}): string {
	const margin = options.margin ?? 4;
	const dense = options.dense ?? true;
	const invert = options.invert ?? false;

	if (!Number.isInteger(margin) || margin < 0) {
		throw new RangeError("margin must be a non-negative integer.");
	}

	const start = -margin;
	const end = qr.size + margin;
	const ink = (x: number, y: number) => qr.get(x, y) !== invert;
	const lines: string[] = [];

	if (dense) {
		for (let y = start; y < end; y += 2) {
			let line = "";

			for (let x = start; x < end; x++) {
				const top = ink(x, y);
				const bottom = y + 1 < end && ink(x, y + 1);

				line += top ? (bottom ? "█" : "▀") : bottom ? "▄" : " ";
			}

			lines.push(line);
		}
	} else {
		for (let y = start; y < end; y++) {
			let line = "";

			for (let x = start; x < end; x++) {
				line += ink(x, y) ? "██" : "  ";
			}

			lines.push(line);
		}
	}

	return lines.join("\n");
}
