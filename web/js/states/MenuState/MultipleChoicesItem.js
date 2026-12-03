// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : MultipleChoicesItem.js
//  Description : An option with a list of values
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuItem } from "./MenuItem.js";
import { CL_Sprite } from "../../clanlib.js";
import { ACTION_TYPE_LEFT, ACTION_TYPE_RIGHT, ACTION_TYPE_MOUSE } from "../MenuState.js";

export class MultipleChoicesItem extends MenuItem {

	constructor() {
		super();
		this._choices_list = [];
		this._selection = 0;
		this._choice_x = 0;
		this._choice_y = 0;
	}

	set_choice_x(x) { this._choice_x = x; }
	set_choice_y(y) { this._choice_y = y; }
	get_current_choice() { return this._selection; }

	set_current_choice(choice) {
		if (choice < this._choices_list.length) this._selection = choice;
	}

	clear_choices() { this._choices_list = []; }

	add_choice(gc, gfx, name) {
		this._choices_list.push(new CL_Sprite(gc, name, gfx));
	}

	set_description_sprites(gc, gfx, normal, selected) {
		this._description_normal = new CL_Sprite(gc, normal, gfx);
		this._description_selected = new CL_Sprite(gc, selected, gfx);
	}

	draw(gc) {
		this._draw_sprite(gc, this._is_selected ? this._description_selected : this._description_normal,
			this._x, this._y);
		if (this._selection < this._choices_list.length) {
			this._draw_sprite(gc, this._choices_list[this._selection], this._choice_x, this._choice_y);
		}
	}

	action_performed(action_type) {
		if (ACTION_TYPE_LEFT == action_type && this._selection > 0) {
			this._selection--;
		} else if (ACTION_TYPE_RIGHT == action_type && this._selection < this._choices_list.length - 1) {
			this._selection++;
		} else if (ACTION_TYPE_MOUSE == action_type) {
			this._selection = (this._selection + 1) % this._choices_list.length;
		}
	}

	is_inside(x, y) {
		return x >= this._x && x <= this._choice_x + this._choices_list[this._selection].get_width()
			&& y >= this._y && y <= this._y + this._description_normal.get_height();
	}
}
