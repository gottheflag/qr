/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { ALPHANUMERIC_CHARSET } from "../charset.js";
import { countBits } from "../count-bits.js";
import { makeSegment } from "./make.js";
import type { Segment } from "../../types.js";
import type { DataMode } from "../types.js";

/**
 * Modes considered by the optimizer; indices are used by {@link
 * optimalSegments}.
 */
const MODES: readonly DataMode[] = [ "byte", "alphanumeric", "numeric" ];

/** UTF-8 length of a code point (lone surrogates encode as U+FFFD, 3 bytes). */
function utf8Length(code: number): number {
	return code < 0x80
		? 1
		: code < 0x800
			? 2
			: code < 0x10000
				? 3
				: 4;
}

/**
 * Split `text` into the segment sequence that needs the fewest bits at the
 * given version (dynamic programming over code points).
 *
 * @param text Input text.
 * @param version Symbol version; only its class (1–9, 10–26, 27–40) matters.
 */
export function optimalSegments(text: string, version: number): Segment[] {
	const chars = Array.from(text);

	if (chars.length === 0) {
		return [];
	}

	// All costs are in 1/6 bit so that numeric (10/3) and alphanumeric (11/2)
	// are integral.
	const head = MODES.map(mode => (4 + countBits(mode, version)) * 6);

	// choice[i][m]: mode used for chars[i] when the state after chars[i] is
	// `m`.
	const choice: number[][] = [];
	let previous = head.slice();

	for (const char of chars) {
		const code = char.codePointAt(0)!;

		const current = [
			previous[ 0 ] + utf8Length(code) * 48,

			ALPHANUMERIC_CHARSET.includes(char)
				? previous[ 1 ] + 33
				: Infinity,

			code >= 0x30 && code <= 0x39
				? previous[ 2 ] + 20
				: Infinity
		];

		const picked = [
			0,
			Number.isFinite(current[ 1 ]) ? 1 : -1,
			Number.isFinite(current[ 2 ]) ? 2 : -1
		];

		// Optionally close the segment after this character and open another.
		for (let to = 0; to < MODES.length; to++) {
			for (let from = 0; from < MODES.length; from++) {
				if (picked[ from ] < 0) {
					continue;
				}

				const cost = Math.ceil(current[ from ] / 6) * 6 + head[ to ];

				if (cost < current[ to ]) {
					current[ to ] = cost;
					picked[ to ] = picked[ from ];
				}
			}
		}

		choice.push(picked);
		previous = current;
	}

	// Backtrack from the cheapest final state.
	let state = 0;

	for (let m = 1; m < MODES.length; m++) {
		if (previous[ m ] < previous[ state ]) {
			state = m;
		}
	}

	const modes: number[] = new Array(chars.length);

	for (let i = chars.length - 1; i >= 0; i--) {
		state = choice[ i ][ state ];
		modes[ i ] = state;
	}

	// Group consecutive characters sharing a mode.
	const segments: Segment[] = [];
	let start = 0;

	for (let i = 1; i <= chars.length; i++) {
		if (i < chars.length && modes[ i ] === modes[ start ]) {
			continue;
		}

		const run = chars.slice(start, i).join("");

		segments.push(makeSegment(MODES[ modes[ start ] ], run));
		start = i;
	}

	return segments;
}
