// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : InGameState.js
//  Description : Playing
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { GameState } from "./GameState.js";

export class InGameState extends GameState {

	update(gc) {
		this._p_common_resources.player1.update();
	}

	events(window) {
		const p_resources = this._p_common_resources;
		const ic = window.get_ic();

		p_resources.player1.events(ic);

		if (p_resources.key.escape.get(ic) || p_resources.key.pause.get(ic)) {
			p_resources.p_engine.set_state_pause_menu();
		}
		if (p_resources.key.skins.get(ic)) {
			p_resources.p_engine.set_state_skin_menu();
		}
		if (p_resources.key.options.get(ic)) {
			p_resources.p_engine.set_state_options_menu();
		}
	}
}
