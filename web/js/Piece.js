// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Piece.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

export const PIECE_SPEED = 0.7;

/** Pieces values */
const _score = [1, 3, 9, 30, 90, 300, 900, 3000, 9000, 30000, 90000, 300000];

/**
* Piece class
*/
export class Piece {

	constructor(piece_number) {
		this._p_normal_sprite = null;
		this._p_appearing_sprite = null;
		this._p_disappearing_sprite = null;
		this._p_mini_sprite = null;
		this._p_current_sprite = null;
		this.set_piece_number(piece_number);
		this._x = 0;
		this._y = 0;
		this._target_y = 0;
	}

	/** Method to set the sprites */
	set_sprites(p_normal, p_appearing, p_disappearing, p_mini) {
		this._p_normal_sprite = p_normal;
		this._p_appearing_sprite = p_appearing;
		this._p_disappearing_sprite = p_disappearing;
		this._p_mini_sprite = p_mini;
		this._p_current_sprite = this._p_normal_sprite;
	}

	/** Methods to display - be carefull, if current_prite is not initialized */
	draw(gc) {
		this._p_current_sprite.draw(gc, this._x, this._y);
	}

	/** Draw mini version of the piece */
	draw_mini(gc) {
		this._p_mini_sprite.draw(gc, this._x, this._y);
	}

	/** Start appear */
	start_appear() {
		this._p_appearing_sprite.set_play_loop(false);
		this._p_current_sprite = this._p_appearing_sprite;
		this._p_current_sprite.restart();
	}

	/** Start disappear */
	start_disappear() {
		this._p_disappearing_sprite.set_play_loop(false);
		this._p_current_sprite = this._p_disappearing_sprite;
		this._p_current_sprite.restart();
	}

	/** Start fall */
	start_fall(target_x, target_y) {
		this._target_y = Math.trunc(target_y);
		this._x = Math.trunc(target_x);
	}

	/** Set normal state */
	set_normal() {
		this._p_current_sprite = this._p_normal_sprite;
	}

	/** Makes piece appears - return true if the piece is appeared */
	appear() {
		this._p_appearing_sprite.update();
		if (this._p_appearing_sprite.is_finished()) {
			this._p_current_sprite = this._p_normal_sprite;
			return true;
		}
		return false;
	}

	/** Make piece disappear - return true if the piece is disappeared */
	disappear() {
		this._p_disappearing_sprite.update();
		if (this._p_disappearing_sprite.is_finished()) {
			this._p_current_sprite = this._p_normal_sprite;
			return true;
		}
		return false;
	}

	/** Make piece fall -  return true if the piece is placed */
	fall(time_interval) {
		this._y += PIECE_SPEED * time_interval;
		if (this._y >= this._target_y) {
			this._y = this._target_y;
			return true;
		}
		return false;
	}

	get_score_value() { return this._score_value; }

	/** Set piece ID */
	set_piece_number(piece_number) {
		this._piece_number = piece_number;
		this._score_value = _score[piece_number];
	}

	/** Get piece ID */
	get_piece_number() { return this._piece_number; }

	/** Set position */
	set_position(x, y) {
		this._x = x;
		this._y = y;
	}

	get_x() { return this._x; }
	get_y() { return this._y; }
}
