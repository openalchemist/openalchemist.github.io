// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : GameEngine.js
//  Description : Controls the states
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { Window } from "./Window.js";
import { LoadingScreen } from "./LoadingScreen.js";
import { SkinsManager } from "./SkinsManager.js";
import { CL_System, CL_VirtualFileSystem } from "./clanlib.js";
import { common_resources_get_instance } from "./CommonResources.js";
import { pref_get_instance } from "./Preferences.js";
import { g_audio_manager } from "./AudioManager.js";
import { get_skins_path } from "./misc.js";
import { CommonState } from "./states/CommonState.js";
import { InGameState } from "./states/InGameState.js";
import { GameOverState } from "./states/GameOverState.js";
import { PauseMenuState } from "./states/PauseMenuState.js";
import { SkinsMenuState } from "./states/SkinsMenuState.js";
import { OptionsMenuState } from "./states/OptionsMenuState.js";
import { TitleState } from "./states/TitleState.js";
import { QuitMenuState } from "./states/QuitMenuState.js";
import { TOUCH_MODE_PLAY, TOUCH_MODE_TITLE, TOUCH_MODE_MENU } from "./TouchControls.js";

export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

/** Longest time a frame can last, when the tab was hidden for instance */
const MAX_DELTA_TIME = 100;
const MAX_FPS = 60;

/**
* GameEngine class - controls the states
*/
export class GameEngine {

	constructor() {
		this._window = new Window(GAME_WIDTH, GAME_HEIGHT);
		this._p_loading_screen = null;
		this._states_stack = [];
		this._skins_manager = new SkinsManager();
		this._common_state = new CommonState();
		this._ingame_state = new InGameState();
		this._gameover_state = new GameOverState();
		this._pausemenu_state = new PauseMenuState();
		this._skinsmenu_state = new SkinsMenuState();
		this._optionsmenu_state = new OptionsMenuState();
		this._title_state = new TitleState();
		this._quitmenu_state = new QuitMenuState();
		this._last_time = 0;
		this._fps = 0;
		this._frames = 0;
		this._fps_time = 0;
	}

	/** Initializing game engine */
	async init(canvas) {
		const p_pref = pref_get_instance();
		const p_resources = common_resources_get_instance();

		// Fullscreen needs an action of the user, we always start in the page
		p_pref.fullscreen = false;

		p_resources.init(this);
		this._window.manage(canvas);
		document.addEventListener("fullscreenchange", () => {
			p_pref.fullscreen = document.fullscreenElement !== null;
			this._optionsmenu_state.toggle_screen?.();
		});

		this._p_loading_screen = new LoadingScreen(this._window);
		await this._p_loading_screen.init();
		this._draw_loading_screen();

		await this._skins_manager.init((progression) => this._show_progression(progression));
		this._common_state.init();
		this._ingame_state.init();
		this._gameover_state.init();
		this._pausemenu_state.init();
		this._skinsmenu_state.init();
		this._optionsmenu_state.init();
		this._title_state.init();
		this._quitmenu_state.init();

		await this.set_skin(p_pref.skin);
	}

	/** Main loop */
	run() {
		const p_resources = common_resources_get_instance();

		this.set_state_title();
		p_resources.player1.new_game();

		const loop = () => {
			this._frame();
			requestAnimationFrame(loop);
		};
		this._last_time = CL_System.get_time();
		requestAnimationFrame(loop);
	}

	_frame() {
		const p_resources = common_resources_get_instance();
		const now = CL_System.get_time();
		const elapsed = now - this._last_time;

		// Max framerate
		if (elapsed < 1000 / MAX_FPS - 2) return;
		this._last_time = now;
		p_resources.delta_time = Math.min(elapsed, MAX_DELTA_TIME);
		this._count_frame(now);

		if (this._p_loading_screen) {
			this._draw_loading_screen();
			this._window.end_frame();
			return;
		}

		const mode = this.get_touch_mode();
		this._window.update_touch(mode);
		// The style of the page depends on the screen shown
		document.body.dataset.mode = mode;

		this._window.prepare();
		const gc = this._window.get_gc();

		this._common_state.events(this._window);
		this._common_state.update(gc);
		this._common_state.draw(gc);

		const p_current_state = this._states_stack[this._states_stack.length - 1];
		p_current_state.events(this._window);

		// A new skin may be loading since the events
		if (!this._p_loading_screen) {
			p_current_state.update(gc);

			// Drawing the front layer behind the current state or not
			if (p_current_state.front_layer_behind()) {
				p_resources.front_layer.draw(gc);
				p_current_state.draw(gc);
			} else {
				p_current_state.draw(gc);
				p_resources.front_layer.draw(gc);
			}
		}

		this._window.display();
		this._window.end_frame();
	}

	_count_frame(now) {
		++this._frames;
		if (now - this._fps_time >= 1000) {
			this._fps = this._frames;
			this._frames = 0;
			this._fps_time = now;
		}
	}

	/** Move the bar of the loading screen, even before the main loop runs */
	_show_progression(progression) {
		if (!this._p_loading_screen) return;
		this._p_loading_screen.set_progression(progression);
		this._draw_loading_screen();
	}

	_draw_loading_screen() {
		this._window.prepare();
		this._p_loading_screen.draw(this._window.get_gc());
		this._window.display();
	}

	/** What a finger does on the current screen */
	get_touch_mode() {
		if (this._p_loading_screen) return TOUCH_MODE_MENU;
		if (this._current_state() == this._ingame_state) return TOUCH_MODE_PLAY;
		if (this._current_state() == this._title_state) return TOUCH_MODE_TITLE;
		return TOUCH_MODE_MENU;
	}

	/** Set current state to title state */
	set_state_title() {
		this._states_stack = [this._title_state];
		this._title_state.start();
	}

	_current_state() {
		return this._states_stack[this._states_stack.length - 1];
	}

	set_state_pause_menu() {
		if (this._current_state() != this._pausemenu_state) {
			this._states_stack.push(this._pausemenu_state);
			this._pausemenu_state.start();
			g_audio_manager.pause_sounds();
		}
	}

	set_state_ingame() {
		const p_common_resources = common_resources_get_instance();
		p_common_resources.p_current_player = p_common_resources.player1;
		this._states_stack.push(this._ingame_state);
		g_audio_manager.resume_sounds();
	}

	set_state_gameover(is_highscore) {
		this._gameover_state.set_highscore(is_highscore);
		this._gameover_state.start();
		this._states_stack.push(this._gameover_state);
	}

	set_state_options_menu() {
		if (this._current_state() != this._optionsmenu_state) {
			this._states_stack.push(this._optionsmenu_state);
			this._optionsmenu_state.start();
			this._pausemenu_state.start();
		}
	}

	set_state_skin_menu() {
		if (this._current_state() != this._skinsmenu_state) {
			this._states_stack.push(this._skinsmenu_state);
			this._skinsmenu_state.start();
			this._pausemenu_state.start();
			this._optionsmenu_state.start();
		}
	}

	set_state_quit_menu(action) {
		if (this._current_state() != this._quitmenu_state) {
			this._quitmenu_state.set_action(action);
			this._states_stack.push(this._quitmenu_state);
			this._pausemenu_state.start();
			this._quitmenu_state.start();
		}
	}

	/** Deleting current state of the stack */
	stop_current_state() {
		this._states_stack.pop();
		if (this._current_state() == this._ingame_state) {
			g_audio_manager.resume_sounds();
		}
	}

	/** Switching to full screen mode or windowed mode */
	toggle_screen() {
		const p_pref = pref_get_instance();
		p_pref.fullscreen = !p_pref.fullscreen;
		this._window.toggle_fullscreen(p_pref.fullscreen);
		this._optionsmenu_state.toggle_screen();
	}

	/** Enable colorblind mode, or not */
	toggle_colorblind() {
		const p_pref = pref_get_instance();
		const p_common_resources = common_resources_get_instance();

		p_pref.colorblind = !p_pref.colorblind;

		p_common_resources.player1.load_gfx(this._window.get_gc(), p_pref.skin);
		this._title_state.load_gfx(this._window.get_gc(), p_pref.skin);

		p_pref.write();
	}

	get_fps() { return this._fps; }

	/** Load a skin */
	async set_skin(skin) {
		const p_resources = common_resources_get_instance();
		const p_pref = pref_get_instance();

		if (!this._p_loading_screen) {
			this._p_loading_screen = new LoadingScreen(this._window);
			this._p_loading_screen.init();
		}

		try {
			await CL_VirtualFileSystem.load(skin, (progression) => this._show_progression(progression));
		} catch (err) {
			console.error("Skin error in " + skin, err);
			const default_skin = get_skins_path() + "/aqua";
			if (skin == default_skin) throw err;
			return this.set_skin(default_skin);
		}

		p_pref.skin = skin;
		const gc = this._window.get_gc();
		p_resources.load_gfx(gc, skin);
		this._title_state.load_gfx(gc, skin);
		this._common_state.load_gfx(gc, skin);
		this._gameover_state.load_gfx(gc, skin);
		this._pausemenu_state.load_gfx(gc, skin);
		this._skinsmenu_state.load_gfx(gc, skin);
		this._optionsmenu_state.load_gfx(gc, skin);
		this._quitmenu_state.load_gfx(gc, skin);
		p_pref.write();

		this._p_loading_screen = null;
	}

	/** Change max available elements for current skin */
	set_skin_element(element) {
		this._skins_manager.set_skin_elements(element);
	}

	get_skins_manager() { return this._skins_manager; }
}
