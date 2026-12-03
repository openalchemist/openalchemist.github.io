// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : TableChoicesItem.js
//  Description : A grid of pictures, used to choose a skin
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuItem } from "./MenuItem.js";
import { CL_Sprite, CL_Image } from "../../clanlib.js";
import { ACTION_TYPE_ENTER, ACTION_TYPE_LEFT, ACTION_TYPE_RIGHT, ACTION_TYPE_UP,
	ACTION_TYPE_DOWN, ACTION_TYPE_MOUSE } from "../MenuState.js";

export class TableChoicesItem extends MenuItem {

	constructor() {
		super();
		this._nb_cols = 2;
		this._nb_rows = 0;
		this._nb_displayed_rows = 2;
		this._choice_width = this._choice_height = 0;
		this._choice_margin_width = this._choice_margin_height = 0;
		this._cursor_col = this._cursor_row = 0;
		this._begin_x = this._begin_y = 0;
		this._arrow_up_x = this._arrow_up_y = 0;
		this._arrow_down_x = this._arrow_down_y = 0;
		this._scrolling_row = 0;
		this._mouse_x = this._mouse_y = 0;
		this._p_parent = null;
		this._choices = [];
		this._choices_enabled = [];
	}

	set_parent(p_parent) { this._p_parent = p_parent; }
	set_begin_x(x) { this._begin_x = x; }
	set_begin_y(y) { this._begin_y = y; }
	set_margin_width(width) { this._choice_margin_width = width; }
	set_margin_height(height) { this._choice_margin_height = height; }
	set_arrow_up_x(x) { this._arrow_up_x = x; }
	set_arrow_up_y(y) { this._arrow_up_y = y; }
	set_arrow_down_x(x) { this._arrow_down_x = x; }
	set_arrow_down_y(y) { this._arrow_down_y = y; }
	set_choice_width(width) { this._choice_width = width; }
	set_choice_height(height) { this._choice_height = height; }
	set_nb_cols(nb_cols) { this._nb_cols = nb_cols; }

	add_choice(p_image) {
		this._choices.push(p_image);
		this._choices_enabled.push(true);
	}

	set_cursor(gc, gfx, name) { this._cursor = new CL_Sprite(gc, name, gfx); }
	set_arrow_up(gc, gfx, name) { this._arrow_up = new CL_Sprite(gc, name, gfx); }
	set_arrow_down(gc, gfx, name) { this._arrow_down = new CL_Sprite(gc, name, gfx); }
	set_disabled_choice(gc, gfx, name) { this._disabled_choice = new CL_Image(gc, name, gfx); }

	set_choice_enabled(choice_index, enable) {
		if (choice_index < this._choices_enabled.length) {
			this._choices_enabled[choice_index] = enable;
		}
	}

	/** Call fn(index, row, col, x, y) for each displayed choice */
	_for_each_displayed(fn) {
		this._choices.forEach((choice, i) => {
			const row = Math.trunc(i / this._nb_cols);
			const col = i % this._nb_cols;
			if (row >= this._scrolling_row && row < this._scrolling_row + this._nb_displayed_rows) {
				fn(i, row, col,
					this._begin_x + col * (this._choice_width + this._choice_margin_width),
					this._begin_y + (row - this._scrolling_row) * (this._choice_height + this._choice_margin_height));
			}
		});
	}

	_is_in_choice(x, y) {
		return this._mouse_x >= x && this._mouse_x <= x + this._choice_width
			&& this._mouse_y >= y && this._mouse_y <= y + this._choice_height;
	}

	_is_in_sprite(sprite, x, y) {
		return this._mouse_x >= x && this._mouse_x <= x + sprite.get_width()
			&& this._mouse_y >= y && this._mouse_y <= y + sprite.get_height();
	}

	draw(gc) {
		this._for_each_displayed((i, row, col, x, y) => {
			this._draw_sprite(gc, this._choices[i], x, y);
			if (!this._choices_enabled[i]) this._draw_sprite(gc, this._disabled_choice, x, y);
		});

		this._draw_sprite(gc, this._arrow_up, this._arrow_up_x, this._arrow_up_y);
		this._draw_sprite(gc, this._arrow_down, this._arrow_down_x, this._arrow_down_y);

		// Cursor
		const x = this._begin_x + this._cursor_col * (this._choice_width + this._choice_margin_width)
			+ Math.trunc(this._choice_width / 2) - Math.trunc(this._cursor.get_width() / 2);
		const y = this._begin_y + (this._cursor_row - this._scrolling_row) * (this._choice_height + this._choice_margin_height)
			+ Math.trunc(this._choice_height / 2) - Math.trunc(this._cursor.get_height() / 2);
		this._draw_sprite(gc, this._cursor, x, y);
	}

	action_performed(action_type) {
		this._nb_rows = Math.ceil(this._choices.length / this._nb_cols);

		switch (action_type) {
		case ACTION_TYPE_LEFT:
			if (this._cursor_col > 0) this._cursor_col--;
			break;
		case ACTION_TYPE_RIGHT:
			if (this._cursor_col < this._nb_cols - 1) this._cursor_col++;
			break;
		case ACTION_TYPE_UP:
			if (this._cursor_row > 0) this._cursor_row--;
			if (this._cursor_row < this._scrolling_row) this._scrolling_row--;
			break;
		case ACTION_TYPE_DOWN:
			if (this._cursor_row < this._nb_rows - 1) this._cursor_row++;
			if (this._cursor_row >= this._scrolling_row + this._nb_displayed_rows) this._scrolling_row++;
			break;
		case ACTION_TYPE_MOUSE:
			this._mouse_clicked();
			break;
		case ACTION_TYPE_ENTER: {
			const choice = this._cursor_row * this._nb_cols + this._cursor_col;
			if (this._p_parent && this._choices_enabled[choice]) {
				this._p_parent.choice_selected(choice);
			}
			break;
		}
		}

		if (this._cursor_row == this._nb_rows - 1) {
			const nb_elems = this._choices.length % this._nb_cols;
			if (nb_elems > 0 && this._cursor_col >= nb_elems) {
				this._cursor_col = nb_elems - 1;
			}
		}
	}

	_mouse_clicked() {
		if (this._is_in_sprite(this._arrow_up, this._arrow_up_x, this._arrow_up_y)) {
			if (this._scrolling_row > 0) this._scrolling_row--;
			if (this._cursor_row >= this._scrolling_row + this._nb_displayed_rows) this._cursor_row--;
			return;
		}
		if (this._is_in_sprite(this._arrow_down, this._arrow_down_x, this._arrow_down_y)) {
			if (this._scrolling_row + this._nb_displayed_rows < this._nb_rows) {
				this._scrolling_row++;
				if (this._cursor_row < this._scrolling_row) this._cursor_row++;
			}
			return;
		}
		let clicked = false;
		this._for_each_displayed((i, row, col, x, y) => {
			if (this._is_in_choice(x, y)) {
				this._cursor_col = col;
				this._cursor_row = row;
				clicked = true;
			}
		});
		if (clicked) this.action_performed(ACTION_TYPE_ENTER);
	}

	mouse_moved(mouse_x, mouse_y) {
		this._mouse_x = mouse_x;
		this._mouse_y = mouse_y;
		this._for_each_displayed((i, row, col, x, y) => {
			if (this._is_in_choice(x, y)) {
				this._cursor_col = col;
				this._cursor_row = row;
			}
		});
	}

	is_inside(x, y) { return true; }
}
