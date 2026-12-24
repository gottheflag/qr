/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Growable, most-significant-bit-first bit sequence.
 *
 * @internal
 */
export class BitBuffer {
	readonly #bits: (0 | 1)[] = [];

	/** Number of bits appended so far. */
	get length(): number {
		return this.#bits.length;
	}

	/** Read the bit at `index`. */
	get(index: number): 0 | 1 {
		return this.#bits[ index ];
	}

	/** Append a single bit. */
	appendBit(bit: boolean | number): void {
		this.#bits.push(bit ? 1 : 0);
	}

	/**
	 * Append the `length` low bits of `value`, most significant first.
	 */
	append(value: number, length: number): void {
		if (length < 0 || length > 31 || value >>> length !== 0) {
			throw new RangeError(`Value ${value} does not fit in ${length} bits.`);
		}

		for (let i = length - 1; i >= 0; i--) {
			this.appendBit((value >>> i) & 1);
		}
	}

	/** Append a sequence of bits. */
	appendBits(bits: readonly (0 | 1)[]): void {
		for (const bit of bits) {
			this.#bits.push(bit);
		}
	}

	/** Copy of the bits as an array. */
	toBits(): (0 | 1)[] {
		return this.#bits.slice();
	}

	/**
	 * Pack the bits into bytes (the last byte is zero-padded).
	 */
	toBytes(): Uint8Array {
		const bytes = new Uint8Array(Math.ceil(this.length / 8));

		for (let i = 0; i < this.length; i++) {
			if (this.#bits[ i ]) {
				bytes[ i >> 3 ] |= 1 << (7 - (i & 7));
			}
		}

		return bytes;
	}
}
