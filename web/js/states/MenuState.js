// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : MenuState.js
//  Description : Base class of the menus : appearing, selection, keys and mouse
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { GameState } from "./GameState.js";
import { CL_MOUSE_LEFT } from "../clanlib.js";

export const ACTION_TYPE_ENTER = 0;
export const ACTION_TYPE_LEFT = 1;
export const ACTION_TYPE_RIGHT = 2;
export const ACTION_TYPE_UP = 3;
export const ACTION_TYPE_DOWN = 4;
export const ACTION_TYPE_MOUSE = 5;

const STATE_APPEARING = 0;
const STATE_ACTIVE = 1;
const STATE_DISAPPEARING = 2;

/** Opacity gained or lost per millisecond : a menu fades in 200 ms */
const APPEARING_SPEED = 0.005;

export class MenuState extends GameState {

	constructor() {
		super();
		this._selection = 0;
		this._mouse_x = 0;
		this._mouse_y = 0;
		this._mouse_is_clicked = false;
		this._items = [];
		this._quit_enabled = true;
		this._background = null;
		this._state = STATE_APPEARING;
		this._alpha = 0;
	}

	front_layer_behind() { return true; }

	draw(gc) {
		// Displaying background
		const x = 400 - Math.trunc(this._background.get_width() / 2);
		const y = 300 - Math.trunc(this._background.get_height() / 2);
		this._background.draw(gc, x, y);

		// Displaying items
		this._items.forEach((item) => item.draw(gc));
	}

	update(gc) {
		switch (this._state) {
		case STATE_APPEARING:
			this._appear();
			break;
		case STATE_DISAPPEARING:
			this._disappear();
			break;
		}
		this.update_child();
	}

	events(window) {
		const p_resources = this._p_common_resources;
		const ic = window.get_ic();

		// Leaving the state
		if (this._quit_enabled) {
			if (p_resources.key.escape.get(ic) || p_resources.key.pause.get(ic)) {
				this._start_disappear();
				this._selection = -1;
				// Not look other events
				return;
			}
		}
		if (this._selection < 0) return;

		// Key ENTER
		if (p_resources.key.enter.get(ic)) {
			if (this._items[this._selection].quit_menu_on_action()) {
				this._start_disappear();
			}
			this._items[this._selection].action_performed(ACTION_TYPE_ENTER);
		}

		// Key LEFT
		if (p_resources.key.left.get(ic)) {
			this._items[this._selection].action_performed(ACTION_TYPE_LEFT);
			this.action_performed(this._selection, ACTION_TYPE_LEFT);
		}

		// Key RIGHT
		if (p_resources.key.right.get(ic)) {
			this._items[this._selection].action_performed(ACTION_TYPE_RIGHT);
			this.action_performed(this._selection, ACTION_TYPE_RIGHT);
		}

		// Key UP
		if (p_resources.key.up.get(ic)) {
			this._move_selection(-1);
			this._items[this._selection].action_performed(ACTION_TYPE_UP);
		}

		// Key DOWN
		if (p_resources.key.down.get(ic)) {
			this._move_selection(1);
			this._items[this._selection].action_performed(ACTION_TYPE_DOWN);
		}

		// Mouse
		this._mouse_events(window);
	}

	/** Select the previous or the next item which is not locked */
	_move_selection(step) {
		this._items[this._selection].set_selected(false);
		do {
			this._selection = (this._selection + step + this._items.length) % this._items.length;
		} while (this._items[this._selection].is_locked());
		this._items[this._selection].set_selected(true);
	}

	_mouse_events(window) {
		const mouse = window.get_ic().get_mouse();
		const clicked = mouse.get_keycode(CL_MOUSE_LEFT);

		// Mouse moved or clicked
		if (mouse.get_x() != this._mouse_x || mouse.get_y() != this._mouse_y || clicked) {
			this._mouse_x = mouse.get_x();
			this._mouse_y = mouse.get_y();
			const x = Math.trunc((this._mouse_x - window.get_dx()) / window.get_scale());
			const y = Math.trunc((this._mouse_y - window.get_dy()) / window.get_scale());

			// Checking the selected item
			const i = this._items.findIndex((item) => item.is_inside(x, y));
			if (i >= 0 && !this._items[i].is_locked()) {
				this._items[this._selection].set_selected(false);
				this._selection = i;
				this._items[i].set_selected(true);
				this._items[i].mouse_moved(x, y);
			}

			// If user click
			if (clicked && !this._mouse_is_clicked && !this._items[this._selection].is_locked()) {
				this._mouse_is_clicked = true;
				if (this._items[this._selection].quit_menu_on_action()) {
					this._start_disappear();
				}
				this._items[this._selection].action_performed(ACTION_TYPE_MOUSE);
			}
		}
		if (this._mouse_is_clicked && !clicked) {
			this._mouse_is_clicked = false;
		}
	}

	start() {
		this._selection = 0;
		// All items are not selected
		this._items.forEach((item) => item.set_selected(false));
		// Except the selection
		this._items[this._selection].set_selected(true);
		// Now, beginning appearing
		this._state = STATE_APPEARING;
		this._set_alpha(0);
	}

	set_quit_enable(enable) { this._quit_enabled = enable; }

	_set_alpha(alpha) {
		this._alpha = alpha;
		if (this._background) this._background.set_alpha(alpha);
		this._items.forEach((item) => item.set_alpha(alpha));
	}

	_appear() {
		const alpha = this._alpha + APPEARING_SPEED * this._p_common_resources.delta_time;
		if (alpha >= 1) {
			this._state = STATE_ACTIVE;
		}
		this._set_alpha(Math.min(1, alpha));
	}

	_disappear() {
		const alpha = this._alpha - APPEARING_SPEED * this._p_common_resources.delta_time;
		this._set_alpha(Math.max(0, alpha));
		if (alpha <= 0) {
			this._state = STATE_ACTIVE;
			// Now perform child action or leaving the state
			if (this._selection == -1) {
				this._p_common_resources.p_engine.stop_current_state();
			} else {
				this.action_performed(this._selection, ACTION_TYPE_ENTER);
			}
		}
	}

	_start_disappear() {
		this._state = STATE_DISAPPEARING;
	}

	action_performed(selection, action_type) {}
	update_child() {}
}
