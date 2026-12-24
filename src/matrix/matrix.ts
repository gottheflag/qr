/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { DARK, FUNCTION } from "./cell.js";

/**
 * Square module grid with per-cell flags ({@link DARK}, {@link FUNCTION}).
 *
 * @internal
 */
export class Matrix {
	readonly data: Uint8Array;

	constructor(readonly size: number) {
		this.data = new Uint8Array(size * size);
	}

	get(x: number, y: number): number {
		return this.data[ y * this.size + x ];
	}

	set(x: number, y: number, value: number): void {
		this.data[ y * this.size + x ] = value;
	}

	/** Set a function-pattern module (dark or light). */
	setFunction(x: number, y: number, dark: boolean): void {
		this.set(x, y, FUNCTION | (dark ? DARK : 0));
	}

	contains(x: number, y: number): boolean {
		return x >= 0 && y >= 0 && x < this.size && y < this.size;
	}

	clone(): Matrix {
		const copy = new Matrix(this.size);

		copy.data.set(this.data);

		return copy;
	}
}
