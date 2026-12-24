/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Mode } from "../types.js";

/** The modes that carry data (every mode but ECI). */
export type DataMode = Exclude<Mode, "eci">;
