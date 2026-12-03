// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : DualChoiceItem.js
//  Description : Yes or no
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuItem } from "./MenuItem.js";
import { CL_Sprite } from "../../clanlib.js";
import { ACTION_TYPE_LEFT, ACTION_TYPE_RIGHT } from "../MenuState.js";

export const CHOICE_LEFT = 0;
export const CHOICE_RIGHT = 1;

export class DualChoiceItem extends MenuItem {

	constructor() {
		super();
		this._selection = CHOICE_LEFT;
		this._x2 = 0;
		this._y2 = 0;
	}

	set_x2(x) { this._x2 = x; }
	set_y2(y) { this._y2 = y; }
	get_selection() { return this._selection; }

	set_gfx(gc, gfx, normal_left, selected_left, normal_right, selected_right) {
		this._normal_sprite_left = new CL_Sprite(gc, normal_left, gfx);
		this._selected_sprite_left = new CL_Sprite(gc, selected_left, gfx);
		this._normal_sprite_right = new CL_Sprite(gc, normal_right, gfx);
		this._selected_sprite_right = new CL_Sprite(gc, selected_right, gfx);
	}

	draw(gc) {
		this._selected_sprite_left.update();
		this._selected_sprite_right.update();
		this._normal_sprite_left.update();
		this._normal_sprite_right.update();

		const left = this._selection == CHOICE_LEFT;
		this._draw_sprite(gc, left ? this._selected_sprite_left : this._normal_sprite_left, this._x, this._y);
		this._draw_sprite(gc, left ? this._normal_sprite_right : this._selected_sprite_right, this._x2, this._y2);
	}

	action_performed(action_type) {
		if (ACTION_TYPE_LEFT == action_type) this._selection = CHOICE_LEFT;
		if (ACTION_TYPE_RIGHT == action_type) this._selection = CHOICE_RIGHT;
	}

	quit_menu_on_action() { return true; }

	is_inside(x, y) {
		return x >= this._x && x <= this._x2 + this._normal_sprite_right.get_width()
			&& y >= this._y && y <= this._y2 + this._normal_sprite_right.get_height();
	}

	mouse_moved(mouse_x, mouse_y) {
		if (mouse_x <= this._x + this._normal_sprite_left.get_width()) {
			this._selection = CHOICE_LEFT;
		} else if (mouse_x >= this._x2) {
			this._selection = CHOICE_RIGHT;
		}
	}
}
