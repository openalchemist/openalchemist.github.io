// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : ProgressBar.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_ResourceManager, CL_Sprite } from "./clanlib.js";
import { CL_Integer_to_int } from "./misc.js";

export class ProgressBar {

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("progress_bar.xml", skin);

		this._head = new CL_Sprite(gc, "progress_bar/head/sprite", gfx);
		this._head_ok = new CL_Sprite(gc, "progress_bar/head/sprite_ok", gfx);
		this._foot = new CL_Sprite(gc, "progress_bar/foot/sprite", gfx);
		this._item = new CL_Sprite(gc, "progress_bar/item/sprite", gfx);
		this._item_ok = new CL_Sprite(gc, "progress_bar/item/sprite_ok", gfx);

		this._left = CL_Integer_to_int("progress_bar/left", gfx);
		this._head_top = CL_Integer_to_int("progress_bar/head/top", gfx);
		this._foot_top = CL_Integer_to_int("progress_bar/foot/top", gfx);
	}

	unload_gfx() {
	}

	draw(gc, percentage) {
		const head_height = this._head.get_height();
		const height = this._foot_top - (this._head_top + head_height);
		const v = Math.min(height, Math.trunc(height * percentage / 100));

		for (let i = 0; i <= height; ++i) {
			const item = height - i < v ? this._item_ok : this._item;
			item.draw(gc, this._left, this._head_top + head_height + i - 1);
		}
		this._item.update();
		this._item_ok.update();

		const head = percentage < 100 ? this._head : this._head_ok;
		head.draw(gc, this._left, this._head_top);
		head.update();

		this._foot.draw(gc, this._left, this._foot_top);
		this._foot.update();
	}
}
