/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { QRCode } from "../qr/code.js";
import type { SVGOptions } from "./options.js";

/**
 * Render a QR Code as a standalone SVG document string.
 *
 * Square modules are merged into horizontal runs inside a single `<path>`,
 * which keeps the output small and free of hairline gaps.
 *
 * @throws {RangeError} If `margin` or `scale` is invalid.
 */
export function renderSVG(qr: QRCode, options: SVGOptions = {}): string {
	const margin = options.margin ?? 4;
	const scale = options.scale ?? 8;
	const color = options.color ?? "#000";

	const background = options.background === undefined
		? "#fff"
		: options.background;

	const shape = options.shape ?? "square";

	if (!Number.isInteger(margin) || margin < 0) {
		throw new RangeError("margin must be a non-negative integer.");
	}

	if (!(scale > 0) || !Number.isFinite(scale)) {
		throw new RangeError("scale must be a positive number.");
	}

	if (shape !== "square" && shape !== "dot") {
		throw new RangeError(`Unknown shape "${String(shape)}".`);
	}

	const dim = qr.size + margin * 2;
	const px = dim * scale;
	const parts: string[] = [];

	parts.push(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${px}" height="${px}"` +
		(shape === "square" ? ` shape-rendering="crispEdges"` : "") +
		(options.title ? ` role="img"` : "") +
		`>`
	);

	if (options.title) {
		parts.push(`<title>${escapeXML(options.title)}</title>`);
	}

	if (background) {
		parts.push(`<rect width="100%" height="100%" fill="${escapeXML(background)}"/>`);
	}

	parts.push(
		`<path fill="${escapeXML(color)}" d="${pathData(qr, margin, shape)}"/>`,
		"</svg>"
	);

	return parts.join("");
}

/**
 * Render a QR Code as an `data:image/svg+xml` URL, usable as an `<img src>`.
 */
export function toDataURL(qr: QRCode, options?: SVGOptions): string {
	return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(renderSVG(
		qr,
		options
	));
}

/**
 * Path data (`d` attribute) for the dark modules, offset by `margin`.
 */
export function pathData(
	qr: QRCode,
	margin = 0,
	shape: "square" | "dot" = "square"
): string {
	const size = qr.size;
	let d = "";

	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			if (!qr.get(x, y)) {
				continue;
			}

			if (shape === "dot" && !qr.isFunction(x, y)) {
				d += `M${x + margin} ${y + margin + 0.5}a.5 .5 0 1 0 1 0a.5 .5 0 1 0-1 0z`;
				continue;
			}

			// Extend the run while modules stay dark (and square).
			let end = x + 1;

			while (end < size
				&& qr.get(end, y)
				&& (shape === "square" || qr.isFunction(end, y))) {
				end++;
			}

			d += `M${x + margin} ${y + margin}h${end - x}v1h-${end - x}z`;
			x = end - 1;
		}
	}

	return d;
}

function escapeXML(value: string): string {
	return value.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}
