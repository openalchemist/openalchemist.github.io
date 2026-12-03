// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Window.js
//  Description : The canvas : 800x600, scaled to the page, plus keyboard and mouse
//  Author      : Guillaume Delhumeau <guillaume.delhumeau@gmail.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_InputContext, CL_MOUSE_LEFT } from "./clanlib.js";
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
	}

	manage(canvas) {
		this._canvas = canvas;
		this._gc = canvas.getContext("2d");
		const p_common_resources = common_resources_get_instance();
		p_common_resources.p_gc = this._gc;
		this._connect_events();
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
		this._canvas.addEventListener("pointermove", move);
		this._canvas.addEventListener("pointerdown", (e) => {
			move(e);
			if (e.button == 0) mouse.press(CL_MOUSE_LEFT);
			g_audio_manager.start_music();
		});
		window.addEventListener("pointerup", () => mouse.release(CL_MOUSE_LEFT));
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
