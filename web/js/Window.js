// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Window.js
//  Description : The canvas : 800x600, scaled to the page, plus keyboard, mouse
//                and touch screen
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_InputContext, CL_MOUSE_LEFT, CL_KEY_ESCAPE } from "./clanlib.js";
import { TouchControls, TOUCH_MODE_MENU } from "./TouchControls.js";
import { common_resources_get_instance } from "./CommonResources.js";
import { g_audio_manager } from "./AudioManager.js";

/** Keys whose usual action in the browser has to be cancelled */
const GAME_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space",
	"F2", "F5", "F9", "F10", "F11"];

/** Letters follow the keyboard layout (AZERTY...), other keys their position */
function key_of(e) {
	return /^[a-z]$/i.test(e.key) ? "Key" + e.key.toUpperCase() : e.code;
}

export class Window {

	constructor(game_width, game_height) {
		this._game_width = game_width;
		this._game_height = game_height;
		this._scale = 1;
		this._dx = 0;
		this._dy = 0;
		this._ic = new CL_InputContext();
		this._touch = new TouchControls();
	}

	manage(canvas) {
		this._canvas = canvas;
		this._gc = canvas.getContext("2d");
		const p_common_resources = common_resources_get_instance();
		p_common_resources.p_gc = this._gc;
		this._connect_events();
		this._connect_pause_button(document.getElementById("pause"));
		canvas.focus();
	}

	_connect_events() {
		const keyboard = this._ic.get_keyboard();
		const mouse = this._ic.get_mouse();
		const move = (e) => {
			mouse.x = e.offsetX;
			mouse.y = e.offsetY;
		};

		window.addEventListener("keydown", (e) => {
			// Leave the shortcuts of the browser alone
			if (e.metaKey || e.ctrlKey) return;
			if (GAME_KEYS.includes(e.code)) e.preventDefault();
			if (!e.repeat) keyboard.press(key_of(e));
			g_audio_manager.start_music();
		});
		window.addEventListener("keyup", (e) => {
			// macOS doesn't send the release of the keys held with Command
			if (e.key == "Meta") keyboard.release_all();
			else keyboard.release(key_of(e));
		});
		window.addEventListener("blur", () => {
			keyboard.release_all();
			mouse.release_all();
		});
		// A finger makes gestures while playing, and is a mouse in the menus
		const mode = () => common_resources_get_instance().p_engine.get_touch_mode();
		const is_gesture = (e) => e.pointerType != "mouse" && mode() != TOUCH_MODE_MENU;

		this._canvas.addEventListener("pointermove", (e) => {
			if (e.pointerType != "mouse") this._touch.move(e.pointerId, e.offsetX, e.offsetY);
			if (!is_gesture(e)) move(e);
		});
		this._canvas.addEventListener("pointerdown", (e) => {
			if (is_gesture(e)) {
				const column = common_resources_get_instance().pieces_width * this._scale;
				this._touch.down(e.pointerId, e.offsetX, e.offsetY, mode(), column);
			} else {
				move(e);
				if (e.button == 0) mouse.press(CL_MOUSE_LEFT);
			}
			g_audio_manager.start_music();
		});
		window.addEventListener("pointerup", (e) => {
			if (e.pointerType != "mouse") {
				this._touch.up(e.pointerId, e.offsetX, e.offsetY);
				// On phones, sounds are allowed when the finger leaves the screen
				g_audio_manager.unlock();
			}
			mouse.release(CL_MOUSE_LEFT);
		});
		window.addEventListener("pointercancel", (e) => {
			this._touch.cancel(e.pointerId);
			mouse.release(CL_MOUSE_LEFT);
		});
	}

	/** A button of the page, shown on touch screens, which acts as Escape */
	_connect_pause_button(button) {
		button.addEventListener("click", () => {
			const p_engine = common_resources_get_instance().p_engine;
			this._touch.request(CL_KEY_ESCAPE, p_engine.get_touch_mode());
			g_audio_manager.unlock();
			button.blur();
		});
	}

	/** Press the keys asked with the touch screen */
	update_touch(mode) {
		this._touch.update(this._ic.get_keyboard(), mode);
	}

	/** Clear the screen and fit the game in it */
	prepare() {
		const canvas = this._canvas;
		const ratio = window.devicePixelRatio || 1;
		const width = Math.round(canvas.clientWidth * ratio);
		const height = Math.round(canvas.clientHeight * ratio);
		if (canvas.width != width || canvas.height != height) {
			canvas.width = width;
			canvas.height = height;
		}
		this._scale = Math.min(canvas.clientWidth / this._game_width, canvas.clientHeight / this._game_height);
		this._dx = Math.trunc((canvas.clientWidth - this._game_width * this._scale) / 2);
		this._dy = Math.trunc((canvas.clientHeight - this._game_height * this._scale) / 2);

		const gc = this._gc;
		gc.setTransform(1, 0, 0, 1, 0, 0);
		gc.clearRect(0, 0, canvas.width, canvas.height);
		gc.setTransform(this._scale * ratio, 0, 0, this._scale * ratio, this._dx * ratio, this._dy * ratio);
		gc.save();
		gc.beginPath();
		gc.rect(0, 0, this._game_width, this._game_height);
		gc.clip();
	}

	display() {
		this._gc.restore();
	}

	toggle_fullscreen(fullscreen) {
		if (fullscreen) this._canvas.requestFullscreen?.().catch(() => {});
		else if (document.fullscreenElement) document.exitFullscreen();
	}

	end_frame() {
		this._ic.get_keyboard().end_frame();
		this._ic.get_mouse().end_frame();
	}

	get_gc() { return this._gc; }
	get_ic() { return this._ic; }
	get_scale() { return this._scale; }
	get_dx() { return this._dx; }
	get_dy() { return this._dy; }
}
