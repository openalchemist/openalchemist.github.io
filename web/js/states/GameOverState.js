// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : GameOverState.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { MenuState, ACTION_TYPE_ENTER, ACTION_TYPE_MOUSE } from "./MenuState.js";
import { DualChoiceItem, CHOICE_LEFT } from "./MenuState/DualChoiceItem.js";
import { CL_ResourceManager, CL_Sprite } from "../clanlib.js";
import { CL_Integer_to_int, format_number, to_string } from "../misc.js";

export class GameOverState extends MenuState {

	constructor() {
		super();
		this._is_highscore = false;
		this._quit_enabled = false;
	}

	init() {
		this._quit_choice_item = new DualChoiceItem();
		this._items = [this._quit_choice_item];
	}

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("menu_gameover.xml", skin);

		this._dialog_gameover = new CL_Sprite(gc, "menu_gameover/dialog_gameover", gfx);
		this._dialog_highscore = new CL_Sprite(gc, "menu_gameover/dialog_highscore", gfx);

		this._score1_x = CL_Integer_to_int("menu_gameover/score1_left", gfx);
		this._score1_y = CL_Integer_to_int("menu_gameover/score1_top", gfx);
		this._score2_x = CL_Integer_to_int("menu_gameover/score2_left", gfx);
		this._score2_y = CL_Integer_to_int("menu_gameover/score2_top", gfx);

		const question = "menu_gameover/new_game_question/";
		this._quit_choice_item.set_gfx(gc, gfx, question + "yes/unselected", question + "yes/selected",
			question + "no/unselected", question + "no/selected");
		this._quit_choice_item.set_x(CL_Integer_to_int(question + "yes/left", gfx));
		this._quit_choice_item.set_x2(CL_Integer_to_int(question + "no/left", gfx));
		this._quit_choice_item.set_y(CL_Integer_to_int(question + "yes/top", gfx));
		this._quit_choice_item.set_y2(CL_Integer_to_int(question + "no/top", gfx));

		this.set_highscore(this._is_highscore);
	}

	draw(gc) {
		super.draw(gc);

		const p_resources = this._p_common_resources;
		const scores = this._is_highscore
			? [p_resources.highscore, p_resources.old_highscore]
			: [p_resources.player1.get_score(), p_resources.highscore];
		const draw_centered = (score, x, y) => {
			const str = format_number(to_string(score));
			const width = p_resources.main_font.get_text_size(gc, str).width;
			p_resources.main_font.draw_text(gc, x - Math.trunc(width / 2), y, str);
		};
		draw_centered(scores[0], this._score1_x, this._score1_y);
		draw_centered(scores[1], this._score2_x, this._score2_y);
	}

	events(window) {
		super.events(window);

		const p_resources = this._p_common_resources;
		const ic = window.get_ic();

		if (p_resources.key.retry.get(ic)) {
			p_resources.p_engine.stop_current_state();
			p_resources.p_engine.set_state_ingame();
			p_resources.player1.new_game();
		}
		if (p_resources.key.undo.get(ic)) {
			p_resources.p_engine.set_state_ingame();
			p_resources.player1.undo();
		}
		if (p_resources.key.skins.get(ic)) {
			p_resources.p_engine.set_state_skin_menu();
		}
	}

	set_highscore(highscore) {
		this._is_highscore = highscore;
		this._background = highscore ? this._dialog_highscore : this._dialog_gameover;
	}

	action_performed(selection, action_type) {
		if (ACTION_TYPE_ENTER != action_type && ACTION_TYPE_MOUSE != action_type) return;

		const p_resources = this._p_common_resources;
		p_resources.p_engine.stop_current_state();
		if (CHOICE_LEFT == this._quit_choice_item.get_selection()) {
			p_resources.p_engine.set_state_ingame();
			p_resources.player1.new_game();
		} else {
			p_resources.p_engine.set_state_title();
		}
	}
}
