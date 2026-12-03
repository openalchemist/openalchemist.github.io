// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Player.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_ResourceManager, CL_Sprite, CL_System } from "./clanlib.js";
import { CL_Integer_to_int, random_int, to_string } from "./misc.js";
import { Board, NUMBER_OF_PIECES, NUMBER_OF_COLS } from "./Board.js";
import { Piece } from "./Piece.js";
import { CombosPainter } from "./CombosPainter.js";
import { ProgressBar } from "./ProgressBar.js";
import { KeyboardKey } from "./KeyboardKey.js";
import * as cl from "./clanlib.js";
import { common_resources_get_instance } from "./CommonResources.js";
import { pref_get_instance } from "./Preferences.js";
import { g_audio_manager, SOUND_CREATION, SOUND_DESTROY, SOUND_FALL } from "./AudioManager.js";

const PI = Math.fround(Math.PI);
const TO_RAD = Math.fround(PI / 180);
const PIECE_MOVING_SPEED = 0.4;
const PIECE_ROTATION_SPEED = 0.45;

export const GAME_MODE_PLAYING = 0;
export const GAME_MODE_FALLING_AND_CREATING = 1;
export const GAME_MODE_DESTROYING = 2;

// The C++ version computes positions with floats. Math.fround keeps the same
// rounding, otherwise a vertical pair could land one column on the left.
const cosf = (degrees) => Math.cos(Math.fround(degrees * TO_RAD));
const sinf = (degrees) => Math.sin(Math.fround(degrees * TO_RAD));

/**
* Implements the player, going left, right & falling
*/
export class Player {

	constructor() {
		this._key_change_angle = new KeyboardKey(cl.CL_KEY_UP, true);
		this._key_left = new KeyboardKey(cl.CL_KEY_LEFT, true);
		this._key_right = new KeyboardKey(cl.CL_KEY_RIGHT, true);
		this._key_falling = new KeyboardKey(cl.CL_KEY_DOWN, false);

		this._p_next_piece1 = null;
		this._p_next_piece2 = null;
		this._p_current_piece1 = null;
		this._p_current_piece2 = null;
		this._next_next_piece1 = 0;
		this._next_next_piece2 = 0;
		this._next_left = 0;
		this._next_top = 0;
		this._current_pieces_r = 0;

		this._pieces_normal = [];
		this._pieces_appearing = [];
		this._pieces_disappearing = [];
		this._pieces_mini = [];
		this._pieces_hidden = [];
		this._pieces_preview_x = [];
		this._pieces_preview_y = [];

		this._board = new Board();
		this._combo = 0;
		this._combos_painter = new CombosPainter();
		this._progress_bar = new ProgressBar();
		this._random_seed = { value: 0 };

		this._game_mode = GAME_MODE_PLAYING;
		this._game_mode_changed = false;
		this._play_destroying_sound = false;
		this._undo_possible = false;
	}

	new_game() {
		this.term_game();

		const p_resources = common_resources_get_instance();

		// New game
		this._random_seed = { value: CL_System.get_time() + Date.now() >>> 0 };

		// Init board
		this._board.clear();
		this._board.unlocked_pieces = 3;
		this._board.visible_pieces = 3;
		this._board.body_score = 0;
		this._board.bonus_score = 0;
		this._board.calc_score();

		// Creating new pieces for playable pieces and next pieces
		this._p_current_piece1 = new Piece(this._get_next_piece());
		this._p_current_piece2 = new Piece(this._get_next_piece());
		this._p_next_piece1 = new Piece(this._get_next_piece());
		this._p_next_piece2 = new Piece(this._get_next_piece());

		// Setting playable pieces position
		this._reset_position();
		this._next_next_piece1 = 0;
		this._next_next_piece2 = 0;

		this._game_mode = GAME_MODE_PLAYING;
		this._combo = 0;
		this._play_destroying_sound = false;

		// Applying skin
		this._apply_skin_to_pieces();
	}

	_reset_position() {
		const p_resources = common_resources_get_instance();

		this._angle = 0;
		this._aimed_angle = 0;
		this._position = 2;
		this._position_bis = 1;
		this._is_forced_bis = false;
		this._is_placed = true;
		this._undo_possible = false;
		this._x = this._aimed_x();
		this._p_next_piece1.set_position(this._next_left, this._next_top);
		this._p_next_piece2.set_position(this._next_left + Math.trunc(p_resources.pieces_width / 2), this._next_top);
		this._is_falling_requested = false;
	}

	/** Where the playable pieces have to go, relatively to the board */
	_aimed_x() {
		const width = common_resources_get_instance().pieces_width;
		return this._position * width + this._position_bis * Math.trunc(width / 2);
	}

	_set_sprites(p_piece) {
		const value = p_piece.get_piece_number();
		p_piece.set_sprites(this._pieces_normal[value], this._pieces_appearing[value],
			this._pieces_disappearing[value], this._pieces_mini[value]);
	}

	_apply_skin_to_pieces() {
		this._set_sprites(this._p_next_piece1);
		this._set_sprites(this._p_next_piece2);
		this._set_sprites(this._p_current_piece1);
		this._set_sprites(this._p_current_piece2);
	}

	term_game() {
		this._p_current_piece1 = null;
		this._p_current_piece2 = null;
		this._p_next_piece1 = null;
		this._p_next_piece2 = null;
	}

	load_gfx(gc, skin) {
		this.unload_gfx();

		const p_resources = common_resources_get_instance();

		// Getting skins resources
		const gfx_pieces = new CL_ResourceManager("pieces.xml", skin);
		const gfx_preview_pieces = new CL_ResourceManager("pieces_preview.xml", skin);
		const gfx = new CL_ResourceManager("general.xml", skin);

		// Getting preferences (to know if colorbling is activated)
		const p_pref = pref_get_instance();

		// First we load the sprites
		for (let i = 1; i <= NUMBER_OF_PIECES; ++i) {
			const piece = "pieces/piece_" + to_string(i);
			const preview = "pieces_preview/piece_" + to_string(i);
			const color_blind = p_pref.colorblind ? "_color_blind" : "";

			this._pieces_normal[i - 1] = new CL_Sprite(gc, piece + "/normal" + color_blind, gfx_pieces);
			this._pieces_appearing[i - 1] = new CL_Sprite(gc, piece + "/appear", gfx_pieces);
			this._pieces_disappearing[i - 1] = new CL_Sprite(gc, piece + "/disappear", gfx_pieces);
			this._pieces_mini[i - 1] = new CL_Sprite(gc, preview + "/little" + color_blind, gfx_preview_pieces);

			this._pieces_preview_x[i - 1] = CL_Integer_to_int(preview + "/left", gfx_preview_pieces);
			this._pieces_preview_y[i - 1] = CL_Integer_to_int(preview + "/top", gfx_preview_pieces);

			if (i > 3) {
				this._pieces_hidden[i - 4] = new CL_Sprite(gc, preview + "/hidden", gfx_preview_pieces);
			}
		}

		// Getting sprites position
		this._next_left = CL_Integer_to_int("game/next_left", gfx);
		this._next_top = CL_Integer_to_int("game/next_top", gfx);

		// Getting game zone position
		this._board.game_top = CL_Integer_to_int("game/top", gfx);
		this._board.game_left = CL_Integer_to_int("game/left", gfx);
		this._board.zone_top = CL_Integer_to_int("zone_top", gfx);

		this._board.score_top = CL_Integer_to_int("score_top", gfx);
		this._board.score_right = CL_Integer_to_int("score_right", gfx);
		this._board.bonus_top = CL_Integer_to_int("bonus_score_top", gfx);
		this._board.bonus_right = CL_Integer_to_int("bonus_score_right", gfx);
		this._board.hightscore_top = CL_Integer_to_int("high_score_top", gfx);
		this._board.hightscore_right = CL_Integer_to_int("high_score_right", gfx);

		this._current_pieces_r = Math.trunc(p_resources.pieces_width / 2);

		// Then, we apply new sprites
		if (this._p_next_piece1 && this._p_next_piece2 && this._p_current_piece1 && this._p_current_piece2) {
			this._apply_skin_to_pieces();
			this._p_next_piece1.set_position(this._next_left, this._next_top);
			this._p_next_piece2.set_position(this._next_left + Math.trunc(p_resources.pieces_width / 2), this._next_top);
		}

		// And to the board too
		this._board.apply_skin(this._pieces_normal, this._pieces_appearing,
			this._pieces_disappearing, this._pieces_mini);
		this._board.layout_scores();

		// Loading gfx for progress bar
		this._progress_bar.load_gfx(gc, skin);

		// Loading gfx for combos painter
		this._combos_painter.load_gfx(gc, skin);
	}

	unload_gfx() {
		this._progress_bar.unload_gfx();
	}

	draw(gc) {
		const p_resources = common_resources_get_instance();

		// Drawing unlocked pieces
		for (let i = 0; i < NUMBER_OF_PIECES; ++i) {
			const sprite = i >= this._board.visible_pieces ? this._pieces_hidden[i - 3] : this._pieces_mini[i];
			sprite.draw(gc, this._pieces_preview_x[i], this._pieces_preview_y[i]);
		}

		// Drawing board
		this._board.draw(gc);

		// Drawing the progress bar
		// TODO : must work with differents difficulties
		if (p_resources.highscore > 0) {
			const percentage = Math.min(100, Math.trunc(this.get_score() / p_resources.highscore * 100));
			this._progress_bar.draw(gc, percentage);
		} else {
			this._progress_bar.draw(gc, 100);
		}

		// Drawing next pieces
		this._p_next_piece1.draw_mini(gc);
		this._p_next_piece2.draw_mini(gc);

		if (GAME_MODE_PLAYING == this._game_mode) {
			this._set_playable_pieces_position();
			// Displaying playable pieces
			this._p_current_piece1.draw(gc);
			this._p_current_piece2.draw(gc);
		}

		// Drawing combo
		if (this._combo > 1) {
			this._combos_painter.set_score(this._combo - 1);
		}

		this._combos_painter.draw(gc);
	}

	_set_playable_pieces_position() {
		const p_resources = common_resources_get_instance();
		const center_x = this._board.game_left + this._x;
		const center_y = this._board.zone_top + Math.trunc(p_resources.pieces_height / 2);
		const r = this._current_pieces_r;

		this._p_current_piece1.set_position(Math.fround(center_x + cosf(this._angle) * r),
			Math.fround(center_y + sinf(this._angle) * r));
		this._p_current_piece2.set_position(Math.fround(center_x + cosf(this._angle + 180) * r),
			Math.fround(center_y + sinf(this._angle + 180) * r));
	}

	/** Keys are only read by the human player */
	events(ic) {
	}

	/** Change the order of the pieces */
	change_angle() {
		this._aimed_angle += 90;
		this._is_placed = false;

		if (this._aimed_angle % 180 == 90) {
			this._position_bis = 0;
			if (this._is_forced_bis) {
				this._position++;
				this._is_forced_bis = false;
			}
		} else {
			if (this._position == NUMBER_OF_COLS - 1) {
				this._position--;
				this._is_forced_bis = true;
			}
			this._position_bis = 1;
		}
	}

	move_left() {
		if (this._position > 0) {
			this._position--;
			this._is_placed = false;
		}
	}

	move_right() {
		if (this._position < NUMBER_OF_COLS - 1) {
			if (!(this._position == NUMBER_OF_COLS - 2 && this._position_bis)) {
				this._position++;
				this._is_placed = false;
			}
		}
	}

	update() {
		if (GAME_MODE_PLAYING == this._game_mode) {
			this._update_playing();
		} else if (GAME_MODE_FALLING_AND_CREATING == this._game_mode) {
			this._update_falling_and_creating();
		} else if (GAME_MODE_DESTROYING == this._game_mode) {
			this._update_destroying();
		}
		this._combos_painter.update();
	}

	_update_playing() {
		const p_resources = common_resources_get_instance();

		// Move the pieces if the order has been changed
		if (this._angle < this._aimed_angle) {
			this._angle += p_resources.delta_time * PIECE_ROTATION_SPEED;
			if (this._angle >= this._aimed_angle) {
				while (this._aimed_angle >= 360) {
					this._aimed_angle -= 360;
				}
				this._angle = this._aimed_angle;
			}
		}

		// Move the pieces to the right
		if (!this._is_placed && this._aimed_x() >= this._x) {
			this._x += p_resources.delta_time * PIECE_MOVING_SPEED;
			if (this._x > this._aimed_x()) {
				this._x = this._aimed_x();
				this._is_placed = true;
			}
		}

		// Move the pieces to the left
		if (!this._is_placed && this._aimed_x() <= this._x) {
			this._x -= p_resources.delta_time * PIECE_MOVING_SPEED;
			if (this._x < this._aimed_x()) {
				this._x = this._aimed_x();
				this._is_placed = true;
			}
		}

		// Falling the playable pieces
		if (this._is_falling_requested && this._is_placed && this._angle >= this._aimed_angle) {
			this.fall();
		}
	}

	fall() {
		this._is_falling_requested = false;

		this._undo_possible = true;
		this._undo_position = this._position;
		this._undo_position_bis = this._position_bis;
		this._undo_piece1_number = this._p_current_piece1.get_piece_number();
		this._undo_piece2_number = this._p_current_piece2.get_piece_number();
		this._undo_angle = this._aimed_angle;

		this._set_playable_pieces_position();

		// We must respect the next piece order (ex: red to the left, blue to the right...)
		const keep_order = cosf(this._angle) < cosf(this._angle + 180);

		// The state is set first: adding the pieces may end the game
		this._game_mode = GAME_MODE_FALLING_AND_CREATING;
		this._board.add_pieces(this._p_current_piece1, this._p_current_piece2);

		const next1 = this._p_next_piece1.get_piece_number();
		const next2 = this._p_next_piece2.get_piece_number();
		this._p_current_piece1 = new Piece(keep_order ? next1 : next2);
		this._p_current_piece2 = new Piece(keep_order ? next2 : next1);
		this._set_sprites(this._p_current_piece1);
		this._set_sprites(this._p_current_piece2);

		g_audio_manager.play_sound(SOUND_FALL);
	}

	_update_falling_and_creating() {
		const p_resources = common_resources_get_instance();

		if (!this._board.fall_and_create()) return;

		this._combo++;
		if (this._board.detect_pieces_to_destroy()) {
			this._game_mode = GAME_MODE_DESTROYING;
			this._game_mode_changed = true;
			this._play_destroying_sound = true;
			return;
		}

		if (this._board.is_game_over()) {
			p_resources.p_engine.set_skin_element(this._board.visible_pieces);
			if (this.get_score() > p_resources.highscore) {
				p_resources.p_engine.set_state_gameover(true);
				p_resources.old_highscore = p_resources.highscore;
				p_resources.highscore = this.get_score();
				p_resources.save_scores();
			} else {
				p_resources.p_engine.set_state_gameover(false);
			}
			return;
		}
		this._prepare_to_play();
		this._game_mode = GAME_MODE_PLAYING;
	}

	_update_destroying() {
		if (this._play_destroying_sound) {
			g_audio_manager.play_sound(SOUND_DESTROY);
			this._play_destroying_sound = false;
		}

		if (this._board.destroy()) {
			this._board.create_new_pieces(this._pieces_normal, this._pieces_appearing,
				this._pieces_disappearing, this._pieces_mini);
			this._board.detect_pieces_to_fall();
			this._game_mode = GAME_MODE_FALLING_AND_CREATING;
			g_audio_manager.play_sound(SOUND_CREATION);
		}
	}

	_prepare_to_play() {
		this._board.calc_score();

		// Adding combo bonus
		if (this._combo > 2) {
			const delta_score = this.get_score() - this._board.undo_body_score - this._board.undo_bonus_score;
			this._board.bonus_score += (this._combo - 2) * Math.max(0, delta_score);
		}
		this._combo = 0;

		if (this._next_next_piece1 >= 0) {
			this._p_next_piece1.set_piece_number(this._next_next_piece1);
			this._p_next_piece2.set_piece_number(this._next_next_piece2);
			this._next_next_piece1 = -1;
		} else {
			this._p_next_piece1.set_piece_number(this._get_next_piece());
			this._p_next_piece2.set_piece_number(this._get_next_piece());
		}
		this._set_sprites(this._p_next_piece1);
		this._set_sprites(this._p_next_piece2);

		this._board.calc_score();
	}

	/** Undo the last move */
	undo() {
		const p_resources = common_resources_get_instance();

		// First verify than the last move is not the first one
		if (!this._undo_possible) return;
		this._undo_possible = false;

		this._board.undo(this._pieces_normal, this._pieces_appearing,
			this._pieces_disappearing, this._pieces_mini);

		this._next_next_piece1 = this._p_next_piece1.get_piece_number();
		this._next_next_piece2 = this._p_next_piece2.get_piece_number();

		this._p_next_piece1.set_piece_number(this._p_current_piece1.get_piece_number());
		this._p_next_piece2.set_piece_number(this._p_current_piece2.get_piece_number());
		this._p_current_piece1.set_piece_number(this._undo_piece1_number);
		this._p_current_piece2.set_piece_number(this._undo_piece2_number);
		this._apply_skin_to_pieces();

		this._position = this._undo_position;
		this._position_bis = this._undo_position_bis;
		this._x = this._aimed_x();
		this._angle = this._undo_angle;
		this._aimed_angle = this._undo_angle;

		this._combo = 0;
		this._game_mode = GAME_MODE_PLAYING;
	}

	/** Compute next random pieces */
	_get_next_piece() {
		return random_int(0, this._board.unlocked_pieces, this._random_seed);
	}

	get_score() { return this._board.body_score + this._board.bonus_score; }
	is_undo_available() { return this._undo_possible; }
	get_visible_pieces() { return this._board.visible_pieces; }
	is_game_over() { return this._board.is_game_over(); }

	give_up() {
		const p_resources = common_resources_get_instance();
		p_resources.p_engine.set_skin_element(this._board.visible_pieces);
		this._board.clear();
		this._board.unlocked_pieces = 3;
		this._board.visible_pieces = 3;
		this._board.body_score = 0;
		this._board.bonus_score = 0;
	}

	is_human() {
		throw new Error("is_human must be implemented");
	}
}
