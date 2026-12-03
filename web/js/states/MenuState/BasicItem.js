// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : BasicItem.js
//  Description : A button
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuItem } from "./MenuItem.js";
import { CL_Sprite } from "../../clanlib.js";

export class BasicItem extends MenuItem {

	set_gfx(gc, gfx, normal, selected, locked = "") {
		this._normal_sprite = new CL_Sprite(gc, normal, gfx);
		this._selected_sprite = new CL_Sprite(gc, selected, gfx);
		if (locked != "") {
			this._is_locked = true;
			this._locked_sprite = new CL_Sprite(gc, locked, gfx);
		} else {
			this._is_locked = false;
		}
	}

	draw(gc) {
		let sprite = this._normal_sprite;
		if (this._is_selected) sprite = this._selected_sprite;
		else if (this._is_locked) sprite = this._locked_sprite;
		this._draw_sprite(gc, sprite, this._x, this._y);
	}

	quit_menu_on_action() { return true; }

	is_inside(x, y) {
		return x >= this._x && x <= this._x + this._normal_sprite.get_width()
			&& y >= this._y && y <= this._y + this._normal_sprite.get_height();
	}
}
