// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : PauseMenuState.js
//  Description : 
//  Author      : Guillaume Delhumeau <guillaume.delhumeau@gmail.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuState, ACTION_TYPE_ENTER } from "./MenuState.js";
import { BasicItem } from "./MenuState/BasicItem.js";
import { CL_ResourceManager, CL_Sprite } from "../clanlib.js";
import { CL_Integer_to_int } from "../misc.js";
import { QUITMENU_RETRY, QUITMENU_GIVE_UP, QUITMENU_EXIT } from "./QuitMenuState.js";

const PAUSE_ITEM_RESUME = 0;
const PAUSE_ITEM_UNDO = 1;
const PAUSE_ITEM_RETRY = 2;
const PAUSE_ITEM_OPTIONS = 3;
const PAUSE_ITEM_CHANGESKIN = 4;
const PAUSE_ITEM_GIVEUP = 5;
const PAUSE_ITEM_QUIT = 6;

export class PauseMenuState extends MenuState {

	init() {
		this._resume_item = new BasicItem();
		this._undo_item = new BasicItem();
		this._retry_item = new BasicItem();
		this._options_item = new BasicItem();
		this._changeskin_item = new BasicItem();
		this._giveup_item = new BasicItem();
		this._quit_item = new BasicItem();
		this._items = [this._resume_item, this._undo_item, this._retry_item, this._options_item,
			this._changeskin_item, this._giveup_item, this._quit_item];
	}

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("menu_pause.xml", skin);

		// First, the sprites
		this._background = new CL_Sprite(gc, "menu_pause/background", gfx);

		const x = 400 - Math.trunc(this._background.get_width() / 2);
		const y = 300 - Math.trunc(this._background.get_height() / 2);

		const set_item = (item, name, unavailable) => {
			item.set_gfx(gc, gfx, "menu_pause/" + name + "/unselected", "menu_pause/" + name + "/selected",
				unavailable ? "menu_pause/" + name + "/unavailable" : "");
			item.set_x(x + CL_Integer_to_int("menu_pause/" + name + "/left", gfx));
			item.set_y(y + CL_Integer_to_int("menu_pause/" + name + "/top", gfx));
		};
		set_item(this._resume_item, "resume");
		set_item(this._undo_item, "undo", true);
		set_item(this._retry_item, "retry");
		set_item(this._options_item, "options");
		set_item(this._giveup_item, "giveup", true);
		set_item(this._changeskin_item, "changeskin");
		set_item(this._quit_item, "quit");
	}

	action_performed(selection, action_type) {
		if (ACTION_TYPE_ENTER != action_type) return;

		const p_resources = this._p_common_resources;
		const p_engine = p_resources.p_engine;

		switch (selection) {
		case PAUSE_ITEM_RESUME:
			p_engine.stop_current_state();
			break;

		case PAUSE_ITEM_UNDO:
			p_resources.player1.undo();
			p_engine.stop_current_state();
			p_engine.set_state_ingame();
			break;

		case PAUSE_ITEM_RETRY:
			if (p_resources.player1.is_game_over()) {
				p_resources.player1.new_game();
				p_engine.stop_current_state();
				p_engine.set_state_ingame();
			} else {
				p_engine.stop_current_state();
				p_engine.set_state_quit_menu(QUITMENU_RETRY);
			}
			break;

		case PAUSE_ITEM_GIVEUP:
			if (p_resources.player1.is_game_over()) {
				p_engine.stop_current_state();
				p_engine.set_state_title();
			} else {
				p_resources.player1.give_up();
				p_engine.stop_current_state();
				p_engine.set_state_quit_menu(QUITMENU_GIVE_UP);
			}
			break;

		case PAUSE_ITEM_OPTIONS:
			this.start();
			p_engine.set_state_options_menu();
			break;

		case PAUSE_ITEM_CHANGESKIN:
			this.start();
			p_engine.set_state_skin_menu();
			break;

		case PAUSE_ITEM_QUIT:
			p_engine.set_state_quit_menu(QUITMENU_EXIT);
			break;
		}
	}

	update_child() {
		const p_resources = this._p_common_resources;
		this._undo_item.set_locked(!p_resources.player1.is_undo_available());
		this._giveup_item.set_locked(!p_resources.p_current_player.is_human());
	}
}
