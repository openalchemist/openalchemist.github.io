// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : HumanPlayer.js
//  Description : The player controlled by the keyboard
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_KEY_A, CL_KEY_L } from "./clanlib.js";
import { Player, GAME_MODE_PLAYING } from "./Player.js";
import { NUMBER_OF_PIECES } from "./Board.js";
import { common_resources_get_instance } from "./CommonResources.js";
import { g_audio_manager, SOUND_MOVE } from "./AudioManager.js";
import { QUITMENU_RETRY } from "./states/QuitMenuState.js";

export class HumanPlayer extends Player {

	/** Checking key events */
	events(ic) {
		const p_resources = common_resources_get_instance();

		if (GAME_MODE_PLAYING == this._game_mode) {
			// Change the order of the pieces
			if (this._key_change_angle.get(ic)) {
				this.change_angle();
				g_audio_manager.play_sound(SOUND_MOVE);
			}
			// Look the key to know if we have to move the pieces to the left
			if (this._key_left.get(ic)) {
				this.move_left();
				g_audio_manager.play_sound(SOUND_MOVE);
			}
			// Look the key to know if we have to move the pieces to the right
			if (this._key_right.get(ic)) {
				this.move_right();
				g_audio_manager.play_sound(SOUND_MOVE);
			}
			// It's time for the pieces to fall
			if (this._key_falling.get(ic)) {
				this._is_falling_requested = true;
			}
			// Cheatting
			const keyboard = ic.get_keyboard();
			if (keyboard.get_keycode(CL_KEY_A) && keyboard.get_keycode(CL_KEY_L)) {
				this._board.unlocked_pieces = NUMBER_OF_PIECES;
				this._board.visible_pieces = NUMBER_OF_PIECES;
			}
		}

		// Undo the last move
		if (p_resources.key.undo.get(ic)) {
			this.undo();
		}

		// Retry current game
		if (p_resources.key.retry.get(ic)) {
			p_resources.p_engine.set_state_quit_menu(QUITMENU_RETRY);
		}
	}

	is_human() { return true; }
}
