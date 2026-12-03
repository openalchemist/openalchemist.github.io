// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : LoadingScreen.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_Image } from "./clanlib.js";
import { get_data_path } from "./misc.js";

export class LoadingScreen {

	constructor(window) {
		this._window = window;
		this._progression = 0;
	}

	async init() {
		const file_path = get_data_path();
		[this._logo, this._bar, this._cursor] = await Promise.all(
			["loading.png", "progression.png", "progression-cursor.png"]
				.map((file) => CL_Image.from_file(file_path + file)));
	}

	set_progression(progression) {
		this._progression = progression;
	}

	draw(gc) {
		if (!this._logo) return;
		this._logo.draw(gc, 400 - Math.trunc(this._logo.get_width() / 2),
			280 - Math.trunc(this._logo.get_height() / 2));
		const base_x = 400 - Math.trunc(this._bar.get_width() / 2);
		const base_y = 550;
		this._bar.draw(gc, base_x, base_y);
		const width = Math.trunc(this._progression * this._bar.get_width());
		for (let i = 0; i < width; ++i) {
			this._cursor.draw(gc, base_x + i, base_y);
		}
	}
}
