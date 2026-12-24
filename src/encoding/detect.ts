/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** Whether `text` only contains digits. */
export function isNumeric(text: string): boolean {
	return /^[0-9]*$/.test(text);
}

/** Whether `text` only contains alphanumeric-mode characters. */
export function isAlphanumeric(text: string): boolean {
	return /^[0-9A-Z $%*+\-./:]*$/.test(text);
}
