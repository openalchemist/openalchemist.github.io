// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : SkinsMenuState.js
//  Description : Choosing a skin
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuState } from "./MenuState.js";
import { TableChoicesItem } from "./MenuState/TableChoicesItem.js";
import { CL_ResourceManager, CL_Sprite } from "../clanlib.js";
import { CL_Integer_to_int } from "../misc.js";

const LOGO_WIDTH = 200;
const LOGO_HEIGHT = 150;
const NB_COLS = 2;

export class SkinsMenuState extends MenuState {

	init() {
		this._skin_chooser = new TableChoicesItem();
		this._skin_chooser.set_parent(this);
		this._items = [this._skin_chooser];
		const skins_manager = this._p_common_resources.p_engine.get_skins_manager();
		for (let i = 0; i < skins_manager.get_nb_skins(); ++i) {
			this._skin_chooser.add_choice(skins_manager.get_skin(i).get_logo());
		}
	}

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("menu_skins.xml", skin);

		// First, the sprites
		this._background = new CL_Sprite(gc, "menu_skins/background", gfx);

		const chooser = this._skin_chooser;
		const coords = "menu_skins/skins-preview-coords/";
		chooser.set_disabled_choice(gc, gfx, "menu_skins/logo_unavailable");
		chooser.set_cursor(gc, gfx, "menu_skins/cursor");
		chooser.set_arrow_up(gc, gfx, "menu_skins/arrow_up/sprite");
		chooser.set_arrow_down(gc, gfx, "menu_skins/arrow_down/sprite");
		chooser.set_begin_x(CL_Integer_to_int(coords + "left", gfx));
		chooser.set_begin_y(CL_Integer_to_int(coords + "top", gfx));
		chooser.set_margin_width(CL_Integer_to_int(coords + "margin-horizontal", gfx));
		chooser.set_margin_height(CL_Integer_to_int(coords + "margin-vertical", gfx));
		chooser.set_arrow_up_x(CL_Integer_to_int("menu_skins/arrow_up/left", gfx));
		chooser.set_arrow_up_y(CL_Integer_to_int("menu_skins/arrow_up/top", gfx));
		chooser.set_arrow_down_x(CL_Integer_to_int("menu_skins/arrow_down/left", gfx));
		chooser.set_arrow_down_y(CL_Integer_to_int("menu_skins/arrow_down/top", gfx));
		chooser.set_choice_width(LOGO_WIDTH);
		chooser.set_choice_height(LOGO_HEIGHT);
		chooser.set_nb_cols(NB_COLS);
	}

	/** A skin is available if you have seen there as many elements as in the current game */
	update_child() {
		const p_resources = this._p_common_resources;
		const skins_manager = p_resources.p_engine.get_skins_manager();
		for (let i = 0; i < skins_manager.get_nb_skins(); ++i) {
			const enabled = skins_manager.get_skin(i).get_unlocked_elements()
				>= p_resources.player1.get_visible_pieces();
			this._skin_chooser.set_choice_enabled(i, enabled);
		}
	}

	choice_selected(choice) {
		const p_resources = this._p_common_resources;
		const p_skin = p_resources.p_engine.get_skins_manager().get_skin(choice);
		if (p_resources.skin != p_skin.get_filename()) {
			p_resources.p_engine.set_skin(p_skin.get_filename());
		}
	}
}
