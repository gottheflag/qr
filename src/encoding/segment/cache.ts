/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { versionClass } from "../count-bits.js";
import { optimalSegments } from "./optimal.js";
import type { Segment } from "../../types.js";

/**
 * Lazily computes optimal segments per version class.
 *
 * @internal
 */
export function segmentCache(text: string): (version: number) => Segment[] {
	const cache: (Segment[] | undefined)[] = [];

	return version => (cache[ versionClass(version) ] ??= optimalSegments(
		text,
		version
	));
}
