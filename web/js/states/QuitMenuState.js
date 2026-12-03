// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : QuitMenuState.js
//  Description : "Are you sure ?"
//  Author      : Guillaume Delhumeau <guillaume.delhumeau@gmail.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuState, ACTION_TYPE_ENTER } from "./MenuState.js";
import { DualChoiceItem, CHOICE_LEFT } from "./MenuState/DualChoiceItem.js";
import { CL_ResourceManager, CL_Sprite } from "../clanlib.js";
import { CL_Integer_to_int } from "../misc.js";

export const QUITMENU_EXIT = 0;
export const QUITMENU_GIVE_UP = 1;
export const QUITMENU_RETRY = 2;

export class QuitMenuState extends MenuState {

	init() {
		this._choice_item = new DualChoiceItem();
		this._items = [this._choice_item];
	}

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("menu_quit.xml", skin);

		this._panel_exit = new CL_Sprite(gc, "menu_quit/dialog_panel/sprite_exit", gfx);
		this._panel_give_up = new CL_Sprite(gc, "menu_quit/dialog_panel/sprite_giveup", gfx);
		this._panel_retry = new CL_Sprite(gc, "menu_quit/dialog_panel/sprite_retry", gfx);

		this._choice_item.set_gfx(gc, gfx, "menu_quit/dialog_yes/unselected", "menu_quit/dialog_yes/selected",
			"menu_quit/dialog_no/unselected", "menu_quit/dialog_no/selected");
		this._choice_item.set_x(CL_Integer_to_int("menu_quit/dialog_yes/left", gfx));
		this._choice_item.set_y(CL_Integer_to_int("menu_quit/dialog_yes/top", gfx));
		this._choice_item.set_x2(CL_Integer_to_int("menu_quit/dialog_no/left", gfx));
		this._choice_item.set_y2(CL_Integer_to_int("menu_quit/dialog_no/top", gfx));

		if (this._action !== undefined) this.set_action(this._action);
	}

	action_performed(selection, action_type) {
		if (ACTION_TYPE_ENTER != action_type) return;

		const p_resources = this._p_common_resources;
		if (CHOICE_LEFT == this._choice_item.get_selection()) {
			switch (this._action) {
			case QUITMENU_EXIT:
				p_resources.p_engine.stop();
				break;
			case QUITMENU_GIVE_UP:
				p_resources.p_engine.stop_current_state();
				p_resources.p_engine.set_state_title();
				break;
			case QUITMENU_RETRY:
				p_resources.player1.new_game();
				p_resources.p_engine.stop_current_state();
				break;
			}
		} else {
			p_resources.p_engine.stop_current_state();
		}
	}

	set_action(action) {
		this._action = action;
		this._background = [this._panel_exit, this._panel_give_up, this._panel_retry][action];
	}
}
