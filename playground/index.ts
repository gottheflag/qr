/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { encode, type ErrorCorrectionLevel, type MaskPattern } from "../src/index.js";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const data = $<HTMLTextAreaElement>("data");
const ecl = $<HTMLSelectElement>("ecl");
const mask = $<HTMLSelectElement>("mask");
const shape = $<HTMLSelectElement>("shape");
const title = $<HTMLInputElement>("title");
const scale = $<HTMLInputElement>("scale");
const margin = $<HTMLInputElement>("margin");
const foreground = $<HTMLInputElement>("foreground");
const background = $<HTMLInputElement>("background");
const boost = $<HTMLInputElement>("boost");
const info = $<HTMLOutputElement>("info");
const preview = $<HTMLDivElement>("preview");

function render(): void {
	try {
		const qr = encode(data.value, {
			ecl: ecl.value as ErrorCorrectionLevel,
			mask: mask.value === "" ? undefined : (Number(mask.value) as MaskPattern),
			boostEcl: boost.checked,
		});
		
		preview.innerHTML = qr.toSVG({
			title: title.value,
			scale: scale.valueAsNumber,
			shape: shape.value as "square" | "dot",
			margin: margin.valueAsNumber,
			background: background.value,
			color: foreground.value
		});
		
		info.textContent =
			`version ${qr.version} (${qr.size}×${qr.size}) · level ${qr.ecl} · mask ${qr.mask} · ` +
			qr.segments.map(s => `${s.mode}:${s.count}`).join(" + ");
		info.classList.remove("error");
	} catch (error) {
		preview.innerHTML = "";
		info.textContent = (error as Error).message;
		info.classList.add("error");
	}
}

$<HTMLFormElement>("controls").addEventListener("input", render);
render();