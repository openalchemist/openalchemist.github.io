// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : OptionsMenuState.js
//  Description : The render target of the C++ version has no meaning in a browser
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuState, ACTION_TYPE_ENTER } from "./MenuState.js";
import { BasicItem } from "./MenuState/BasicItem.js";
import { MultipleChoicesItem } from "./MenuState/MultipleChoicesItem.js";
import { CL_ResourceManager, CL_Sprite } from "../clanlib.js";
import { CL_Integer_to_int, to_string } from "../misc.js";
import { pref_get_instance } from "../Preferences.js";
import { g_audio_manager } from "../AudioManager.js";

const OPTIONS_ITEM_QUIT = 5;

const ITEM_NO = 0;
const ITEM_YES = 1;

const FRAMERATES = [30, 40, 50, 60, 80, 100, 1000];

export class OptionsMenuState extends MenuState {

	init() {
		this._fullscreen_item = new MultipleChoicesItem();
		this._framerate_item = new MultipleChoicesItem();
		this._colorblind_item = new MultipleChoicesItem();
		this._sound_level_item = new MultipleChoicesItem();
		this._music_level_item = new MultipleChoicesItem();
		this._quit_item = new BasicItem();
		this._items = [this._fullscreen_item, this._framerate_item, this._colorblind_item,
			this._sound_level_item, this._music_level_item, this._quit_item];
	}

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("menu_options.xml", skin);

		// First, the sprites
		this._background = new CL_Sprite(gc, "menu_options/dialog_background", gfx);

		const x = 400 - Math.trunc(this._background.get_width() / 2);
		const y = 300 - Math.trunc(this._background.get_height() / 2);

		const set_item = (item, name, choices, choice_x) => {
			const path = "menu_options/" + name;
			item.set_description_sprites(gc, gfx, path + "/unselected", path + "/selected");
			item.clear_choices();
			choices.forEach((choice) => item.add_choice(gc, gfx, "menu_options/" + choice));
			item.set_x(x + CL_Integer_to_int(path + "/left", gfx));
			item.set_y(y + CL_Integer_to_int(path + "/top", gfx));
			item.set_choice_x(choice_x);
			item.set_choice_y(y + CL_Integer_to_int(path + "/top", gfx));
		};
		const left_of = (name) => x + CL_Integer_to_int("menu_options/" + name + "/left", gfx);
		const yes_no = ["item-no", "item-yes"];
		const levels = Array.from({ length: 11 }, (v, i) => "sound_level/" + to_string(i));
		const framerates = ["30", "40", "50", "60", "80", "100", "no-limit"]
			.map((name) => "framerate-choices/" + name);

		set_item(this._fullscreen_item, "fullscreen", yes_no, left_of("fullscreen-choices"));
		set_item(this._framerate_item, "framerate", framerates, left_of("framerate-choices"));
		set_item(this._colorblind_item, "colorblind", yes_no, left_of("colorblind-choices"));
		set_item(this._sound_level_item, "sound", levels, left_of("sound") + 250);
		set_item(this._music_level_item, "music", levels, left_of("music") + 250);

		this._quit_item.set_gfx(gc, gfx, "menu_options/quit/unselected", "menu_options/quit/selected");
		this._quit_item.set_x(left_of("quit"));
		this._quit_item.set_y(y + CL_Integer_to_int("menu_options/quit/top", gfx));

		const p_pref = pref_get_instance();
		this.toggle_screen();
		this._colorblind_item.set_current_choice(p_pref.colorblind ? ITEM_YES : ITEM_NO);
		const framerate = FRAMERATES.findIndex((fps) => p_pref.maxfps <= fps);
		this._framerate_item.set_current_choice(framerate < 0 ? FRAMERATES.length - 1 : framerate);
		this._sound_level_item.set_current_choice(Math.trunc(p_pref.sound_level / 10));
		this._music_level_item.set_current_choice(Math.trunc(p_pref.music_level / 10));
	}

	action_performed(selection, action_type) {
		if (ACTION_TYPE_ENTER == action_type && OPTIONS_ITEM_QUIT == selection) {
			this._p_common_resources.p_engine.stop_current_state();
		}
	}

	update_child() {
		const p_pref = pref_get_instance();
		const p_engine = this._p_common_resources.p_engine;

		const fullscreen = this._fullscreen_item.get_current_choice() == ITEM_YES;
		if (p_pref.fullscreen != fullscreen) {
			p_engine.toggle_screen();
		}

		const colorblind = this._colorblind_item.get_current_choice() == ITEM_YES;
		if (p_pref.colorblind != colorblind) {
			p_engine.toggle_colorblind();
		}

		const sound_level = this._sound_level_item.get_current_choice() * 10;
		if (sound_level != p_pref.sound_level) {
			p_pref.sound_level = sound_level;
			g_audio_manager.set_sounds_volume(sound_level / 100);
			p_pref.write();
		}

		const music_level = this._music_level_item.get_current_choice() * 10;
		if (music_level != p_pref.music_level) {
			p_pref.music_level = music_level;
			g_audio_manager.set_music_volume(music_level / 100);
			p_pref.write();
		}

		// Framerate limit
		const maxfps = FRAMERATES[this._framerate_item.get_current_choice()];
		if (maxfps != p_pref.maxfps) {
			p_pref.maxfps = maxfps;
			p_engine.refresh_framerate_limit();
		}
	}

	/** Shows the current screen mode */
	toggle_screen() {
		this._fullscreen_item.set_current_choice(pref_get_instance().fullscreen ? ITEM_YES : ITEM_NO);
	}
}
