/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Mode } from "../types.js";

/** The 45-character alphanumeric charset, in code order. */
export const ALPHANUMERIC_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";

/** 4-bit mode indicators (ISO/IEC 18004 Table 2). */
export const MODE_INDICATOR: Record<Mode, number> = {
	numeric: 0b0001,
	alphanumeric: 0b0010,
	byte: 0b0100,
	eci: 0b0111
};
