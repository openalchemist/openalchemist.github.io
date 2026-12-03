// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : DemoPlayer.js
//  Description : Plays the moves of the title screen tutorial
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { Player, GAME_MODE_PLAYING } from "./Player.js";
import { Piece } from "./Piece.js";

export class DemoPlayer extends Player {

	new_game() {
		this.term_game();

		// Creating new pieces for playable pieces and next pieces
		this._p_current_piece1 = new Piece(2);
		this._p_current_piece2 = new Piece(1);
		this._p_next_piece1 = new Piece(2);
		this._p_next_piece2 = new Piece(2);

		// Setting playable pieces position
		this._reset_position();
		this._next_next_piece1 = 0;
		this._next_next_piece2 = 0;
		this._game_mode = GAME_MODE_PLAYING;
		this._game_mode_changed = false;
		this._combo = 0;

		this._board.clear();
		this._board.unlocked_pieces = 3;
		this._board.visible_pieces = 3;
		this._board.body_score = 0;
		this._board.bonus_score = 0;
		this._board.calc_score();

		// Applying skin
		this._apply_skin_to_pieces();
	}

	/** The demo pauses each time the game mode changes */
	update() {
		if (!this._game_mode_changed) {
			super.update();
		}
	}

	resume() {
		this._game_mode_changed = false;
	}

	is_human() { return false; }
}
