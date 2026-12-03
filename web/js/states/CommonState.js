// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : CommonState.js
//  Description : What is always drawn behind the current state
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { GameState } from "./GameState.js";
import { CL_ResourceManager, CL_Image } from "../clanlib.js";
import { to_string } from "../misc.js";

export class CommonState extends GameState {

	constructor() {
		super();
		this._enable_framerate_drawing = false;
	}

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("general.xml", skin);
		this._background = new CL_Image(gc, "background", gfx);
	}

	draw(gc) {
		const p_resources = this._p_common_resources;
		this._background.draw(gc, 0, 0);
		if (this._enable_framerate_drawing) {
			p_resources.main_font.draw_text(gc, 580, 580, to_string(p_resources.p_engine.get_fps()));
		}
		if (p_resources.p_current_player) p_resources.p_current_player.draw(gc);
	}

	events(window) {
		const ic = window.get_ic();
		if (this._p_common_resources.key.framerate.get(ic)) {
			this._enable_framerate_drawing = !this._enable_framerate_drawing;
		}
		if (this._p_common_resources.key.fullscreen.get(ic)) {
			this._p_common_resources.p_engine.toggle_screen();
		}
	}
}
