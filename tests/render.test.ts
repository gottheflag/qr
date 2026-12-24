/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { encode, pathData, renderSVG, renderText, toDataURL } from "../src/index.js";

const qr = encode("HELLO WORLD", { ecl: "Q" });

test("SVG document structure", () => {
	const svg = renderSVG(qr);
	assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 29 29" width="232" height="232" shape-rendering="crispEdges">/);
	assert.match(svg, /<rect width="100%" height="100%" fill="#fff"\/>/);
	assert.equal((svg.match(/<path /g) ?? []).length, 1);
	assert.ok(svg.endsWith("</svg>"));
});

test("SVG options", () => {
	const svg = renderSVG(qr, { margin: 0, scale: 2, color: "#123456", background: null, title: "A & B" });
	assert.match(svg, /viewBox="0 0 21 21" width="42" height="42"/);
	assert.doesNotMatch(svg, /<rect/);
	assert.match(svg, /fill="#123456"/);
	assert.match(svg, /<title>A &#38; B<\/title>/);
	assert.throws(() => renderSVG(qr, { margin: -1 }), RangeError);
	assert.throws(() => renderSVG(qr, { scale: 0 }), RangeError);
});

test("SVG path covers exactly the dark modules", () => {
	// Rebuild the matrix from the square path's horizontal runs.
	const d = pathData(qr, 0);
	const grid = qr.toArray().map(row => row.map(() => false));
	for (const [ , x, y, w ] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
		for (let i = 0; i < Number(w); i++) grid[ Number(y) ][ Number(x) + i ] = true;
	}
	assert.deepEqual(grid, qr.toArray());
});

test("dot shape keeps function patterns square", () => {
	const d = pathData(qr, 0, "dot");
	assert.match(d, /a\.5 \.5/);
	assert.match(d, /^M0 0h7v1h-7z/); // top row of the top-left finder
});

test("data URL", () => {
	const url = toDataURL(qr);
	assert.ok(url.startsWith("data:image/svg+xml;charset=utf-8,%3Csvg"));
	assert.equal(decodeURIComponent(url.slice(url.indexOf(",") + 1)), renderSVG(qr));
});

test("text renderer", () => {
	const dense = renderText(qr, { margin: 1 }).split("\n");
	assert.equal(dense.length, Math.ceil(23 / 2));
	assert.ok(dense.every(line => [ ...line ].length === 23));

	const wide = renderText(qr, { margin: 0, dense: false }).split("\n");
	assert.equal(wide.length, 21);
	assert.ok(wide[ 0 ].startsWith("██████████████  "));

	const inverted = renderText(qr, { margin: 0, dense: false, invert: true }).split("\n");
	assert.ok(inverted[ 0 ].startsWith("              ██"));
	assert.equal(qr.toString(), renderText(qr));
});
