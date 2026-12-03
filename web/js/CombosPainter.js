// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : CombosPainter.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_ResourceManager, CL_Sprite, CL_Font_Sprite, CL_System } from "./clanlib.js";
import { CL_Integer_to_int, to_string } from "./misc.js";
import { common_resources_get_instance } from "./CommonResources.js";

const COMBOS_SPEED = 1.0;
const GAME_WIDTH = 800;

const STATE_APPEARING = 0;
const STATE_DISPLAY = 1;
const STATE_DISAPPEARING = 2;

export class CombosPainter {

	constructor() {
		this._next_time = 0;
		this._is_enabled = false;
		this._state = STATE_APPEARING;
		this._score = 0;
		this._font_height = 0;
	}

	load_gfx(gc, skin) {
		const gfx_combos = new CL_ResourceManager("combos.xml", skin);

		this._sprite_single = new CL_Sprite(gc, "combos/text/sprite_single", gfx_combos);
		this._sprite_plural = new CL_Sprite(gc, "combos/text/sprite_plural", gfx_combos);
		this._font = new CL_Font_Sprite(gc, "combos/font", gfx_combos);

		this._sprite_x = CL_Integer_to_int("combos/text/left", gfx_combos);
		this._sprite_y = CL_Integer_to_int("combos/text/top", gfx_combos);

		this._score_x = CL_Integer_to_int("combos/score/left", gfx_combos);
		this._score_y = CL_Integer_to_int("combos/score/top", gfx_combos);

		this._font_height = this._font.height;
	}

	set_score(score) {
		this._score = score;

		if (!this._is_enabled) {
			this._score_current_y = -this._font_height;
			this._sprite_current_x = GAME_WIDTH;
			this._state = STATE_APPEARING;
		} else {
			this._next_time = CL_System.get_time() + 1500;
		}

		this._is_enabled = true;
	}

	draw(gc) {
		if (!this._is_enabled) return;

		this._font.draw_text(gc, this._score_x, Math.trunc(this._score_current_y) + this._font_height,
			to_string(this._score));
		const sprite = this._score == 1 ? this._sprite_single : this._sprite_plural;
		sprite.draw(gc, Math.trunc(this._sprite_current_x), this._sprite_y);
	}

	update() {
		if (!this._is_enabled) return;

		switch (this._state) {
		case STATE_APPEARING:
			this._update_appearing();
			break;
		case STATE_DISPLAY:
			this._update_display();
			break;
		case STATE_DISAPPEARING:
			this._update_disappearing();
			break;
		}
	}

	_update_appearing() {
		const step = COMBOS_SPEED * common_resources_get_instance().delta_time;

		this._sprite_current_x = Math.max(this._sprite_x, this._sprite_current_x - step);
		this._score_current_y = Math.min(this._score_y, this._score_current_y + step);

		if (this._score_current_y >= this._score_y && this._sprite_current_x <= this._sprite_x) {
			this._state = STATE_DISPLAY;
			this._next_time = CL_System.get_time() + 1500;
		}
	}

	_update_display() {
		if (CL_System.get_time() > this._next_time) {
			this._state = STATE_DISAPPEARING;
		}
	}

	_update_disappearing() {
		const step = COMBOS_SPEED * common_resources_get_instance().delta_time;

		if (this._sprite_current_x < GAME_WIDTH) {
			this._sprite_current_x += step;
		}
		if (this._score_current_y > -this._font_height) {
			this._score_current_y -= step;
		}
		if (this._score_current_y <= -this._font_height && this._sprite_current_x >= GAME_WIDTH) {
			this._is_enabled = false;
		}
	}
}
