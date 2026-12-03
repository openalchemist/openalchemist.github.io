// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : CommonResources.js
//  Description : Singleton shared by the whole game. The player and the
//                front layer are given to it by Application.js, which
//                avoids circular imports.
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_ResourceManager, CL_Font_Sprite } from "./clanlib.js";
import { CL_Integer_to_int, get_version, storage } from "./misc.js";
import { Keys } from "./Keys.js";

class CommonResources {

	constructor() {
		this.p_engine = null;
		this.p_gc = null;
		this.main_font = null;
		this.player1 = null;
		this.p_current_player = null;
		this.front_layer = null;
		this.key = new Keys();
		this.skin = "";
		this.pieces_width = 0;
		this.pieces_height = 0;
		this.delta_time = 0;
		this.fps = 0;
		this.highscore = 0;
		this.old_highscore = 0;
	}

	init(p_engine) {
		this.p_engine = p_engine;
		this.read_scores();
	}

	load_gfx(gc, skin) {
		this.skin = skin;
		this.unload_gfx();

		const gfx = new CL_ResourceManager("general.xml", skin);
		const gfx_pieces = new CL_ResourceManager("pieces.xml", skin);

		this.main_font = new CL_Font_Sprite(gc, "font", gfx);

		// Then, propreties
		this.pieces_width = CL_Integer_to_int("pieces/width", gfx_pieces);
		this.pieces_height = CL_Integer_to_int("pieces/height", gfx_pieces);

		this.player1.load_gfx(gc, skin);
		this.front_layer.load_gfx(gc, skin);
	}

	unload_gfx() {
		this.player1.unload_gfx();
		this.front_layer.unload_gfx();
	}

	read_scores() {
		this.highscore = storage.read("highscores-" + get_version(), 0);
	}

	save_scores() {
		storage.write("highscores-" + get_version(), this.highscore);
	}
}

let p_instance = null;

/** Get singleton instance */
export function common_resources_get_instance() {
	return p_instance;
}

/** Init common resources */
export function common_resources_init() {
	if (!p_instance) p_instance = new CommonResources();
	return p_instance;
}

/** Term common resources */
export function common_resources_term() {
	p_instance = null;
}
