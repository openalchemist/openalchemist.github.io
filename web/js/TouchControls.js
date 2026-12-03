// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : TouchControls.js
//  Description : Turns the gestures of a finger into key presses, so that
//                the players and the states don't know about touch screens.
//                Playing : drag to the left or right to move, tap to rotate,
//                swipe down to drop. Title : tap to start. The menus don't
//                come here : a finger is used as a mouse.
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_KEY_UP, CL_KEY_DOWN, CL_KEY_LEFT, CL_KEY_RIGHT, CL_KEY_ENTER } from "./clanlib.js";

export const TOUCH_MODE_PLAY = "play";
export const TOUCH_MODE_TITLE = "title";
export const TOUCH_MODE_MENU = "menu";

/** A finger which moved less than this (in screen pixels) is a tap */
const TAP_SLOP = 12;
/** Distance a finger has to go down to drop the pieces */
const DROP_DISTANCE = 40;
/** Smallest distance for one column, on small screens */
const MIN_STEP = 24;

export class TouchControls {

	constructor() {
		this._finger = null;
		this._queue = [];
		this._mode = null;
		this._has_pressed = false;
	}

	/** step : the distance, on the screen, which moves the pieces by one column */
	down(id, x, y, mode, step) {
		// Only one finger at a time
		if (this._finger) return;
		this._set_mode(mode);
		this._finger = { id, x, y, step: Math.max(step, MIN_STEP), axis: null, dropped: false };
	}

	move(id, x, y) {
		const finger = this._finger;
		if (!finger || finger.id != id || this._mode != TOUCH_MODE_PLAY) return;
		const dx = x - finger.x;
		const dy = y - finger.y;

		// The first direction taken is kept until the finger is lifted, so
		// that moving the pieces doesn't drop them by accident
		if (!finger.axis) {
			if (Math.hypot(dx, dy) < TAP_SLOP) return;
			finger.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
		}

		if (finger.axis == "x") {
			let columns = Math.trunc(dx / finger.step);
			finger.x += columns * finger.step;
			for (; columns > 0; --columns) this._queue.push(CL_KEY_RIGHT);
			for (; columns < 0; ++columns) this._queue.push(CL_KEY_LEFT);
		} else if (!finger.dropped && dy >= DROP_DISTANCE) {
			finger.dropped = true;
			this._queue.push(CL_KEY_DOWN);
		}
	}

	up(id, x, y) {
		const finger = this._finger;
		if (!finger || finger.id != id) return;
		this.move(id, x, y);
		if (!finger.axis && Math.hypot(x - finger.x, y - finger.y) < TAP_SLOP) {
			if (this._mode == TOUCH_MODE_PLAY) this._queue.push(CL_KEY_UP);
			if (this._mode == TOUCH_MODE_TITLE) this._queue.push(CL_KEY_ENTER);
		}
		this._finger = null;
	}

	cancel(id) {
		if (this._finger?.id == id) this._finger = null;
	}

	/** A key asked by a button of the page */
	request(key, mode) {
		this._set_mode(mode);
		this._queue.push(key);
	}

	/**
	* Called once per frame, before the events. A key is released during one
	* frame between two presses, otherwise KeyboardKey would see it as held.
	*/
	update(keyboard, mode) {
		// The screen changed : what was asked doesn't apply anymore
		this._set_mode(mode);
		if (this._has_pressed || !this._queue.length) {
			this._has_pressed = false;
			return;
		}
		const key = this._queue.shift();
		keyboard.press(key);
		keyboard.release(key);
		this._has_pressed = true;
	}

	_set_mode(mode) {
		if (mode == this._mode) return;
		this._mode = mode;
		this._queue = [];
		this._finger = null;
	}
}
