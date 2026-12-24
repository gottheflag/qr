/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { ECL_ORDER } from "./tables.js";
import { assertVersion } from "./version/index.js";
import type { EncodeOptions } from "../options.js";
import type { ResolvedOptions } from "./types.js";

/**
 * Fills in and checks the encoding options.
 *
 * @throws {RangeError} If an option is out of range.
 */
export function resolveOptions(options: EncodeOptions): ResolvedOptions {
	const ecl = options.ecl ?? "M";

	if (!ECL_ORDER.includes(ecl)) {
		throw new RangeError(`ecl must be one of L, M, Q, H (got ${String(ecl)}).`);
	}

	let minVersion = options.minVersion ?? 1;
	let maxVersion = options.maxVersion ?? 40;

	if (options.version !== undefined) {
		assertVersion(options.version);
		minVersion = maxVersion = options.version;
	} else {
		assertVersion(minVersion, "minVersion");
		assertVersion(maxVersion, "maxVersion");

		if (minVersion > maxVersion) {
			throw new RangeError(`minVersion (${minVersion}) must not exceed maxVersion (${maxVersion}).`);
		}
	}

	const mask = options.mask;

	if (mask !== undefined
		&& !(Number.isInteger(mask) && mask >= 0 && mask <= 7)) {
		throw new RangeError(`mask must be an integer between 0 and 7 (got ${mask}).`);
	}

	if (options.mode !== undefined
		&& ![ "numeric", "alphanumeric", "byte" ].includes(options.mode)) {
		throw new RangeError(`mode must be numeric, alphanumeric or byte (got ${String(options.mode)}).`);
	}

	return {
		ecl,
		minVersion,
		maxVersion,
		mask,
		boostEcl: options.boostEcl ?? false
	};
}
