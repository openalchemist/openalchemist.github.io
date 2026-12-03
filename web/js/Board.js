// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Board.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { Piece } from "./Piece.js";
import { Coords } from "./Coords.js";
import { common_resources_get_instance } from "./CommonResources.js";
import { format_number, to_string } from "./misc.js";

export const NUMBER_OF_PIECES = 12;
export const NUMBER_OF_COLS = 6;
export const NUMBER_OF_LINES = 9;

function new_table(value) {
	return Array.from({ length: NUMBER_OF_COLS }, () => new Array(NUMBER_OF_LINES).fill(value));
}

/**
* This class contains and draw board game
*/
export class Board {

	constructor() {
		/* Game Position */
		this.game_top = 0;
		this.game_left = 0;
		this.zone_top = 0;

		/* Progression - number of unlocked pieces and visible pieces */
		this.unlocked_pieces = 3;
		this.visible_pieces = 3;
		this.undo_unlocked_pieces = 3;
		this.undo_visible_pieces = 3;

		/* Score */
		this.body_score = 0;
		this.bonus_score = 0;
		this.undo_body_score = 0;
		this.undo_bonus_score = 0;
		this.str_score = "0";
		this.str_bonus = "0";
		this.str_hightscore = "0";

		/* Score coords */
		this.score_left = this.score_right = this.score_top = 0;
		this.bonus_left = this.bonus_right = this.bonus_top = 0;
		this.hightscore_left = this.hightscore_right = this.hightscore_top = 0;

		/** Board game */
		this._p_board = new_table(null);

		/** Old Board game (for undoing) */
		this._undo_board = new_table(-1);

		/** List of pieces which are falling */
		this._falling_list = [];

		/** List of pieces we have to destroy (only coords) */
		this._list_to_destroy = [];

		/** List of pieces which are appearing */
		this._appearing_list = [];

		/** List of pieces we have to create (only coords) */
		this._list_to_create = [];

		/** List of explorated pieces during "pieces to destroy" exploration */
		this._board_mark = new_table(false);
	}

	/** Clearing the board */
	clear() {
		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = 0; j < NUMBER_OF_LINES; ++j)
				this._p_board[i][j] = null;
	}

	/** Applying current to the board by giving sprites references */
	apply_skin(pieces_normal, pieces_appearing, pieces_disappearing, pieces_mini) {
		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = 0; j < NUMBER_OF_LINES; ++j) {
				if (this._p_board[i][j]) {
					const value = this._p_board[i][j].get_piece_number();
					this._p_board[i][j].set_sprites(pieces_normal[value], pieces_appearing[value],
						pieces_disappearing[value], pieces_mini[value]);
				}
			}
	}

	draw(gc) {
		const p_resources = common_resources_get_instance();

		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = 0; j < NUMBER_OF_LINES; ++j)
				if (this._p_board[i][j]) this._p_board[i][j].draw(gc);

		// Displaying scores
		p_resources.main_font.draw_text(gc, this.score_left, this.score_top, this.str_score);
		p_resources.main_font.draw_text(gc, this.bonus_left, this.bonus_top, this.str_bonus);
		p_resources.main_font.draw_text(gc, this.hightscore_left, this.hightscore_top, this.str_hightscore);
	}

	/** Adding pieces to the game board - making them fall */
	add_pieces(p_piece1, p_piece2) {
		const p_resources = common_resources_get_instance();

		// Saving old score
		this.undo_body_score = this.body_score;
		this.undo_bonus_score = this.bonus_score;

		// Saving board state for undoing
		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = 0; j < NUMBER_OF_LINES; ++j) {
				this._undo_board[i][j] = this._p_board[i][j] ? this._p_board[i][j].get_piece_number() : -1;
			}

		this.undo_unlocked_pieces = this.unlocked_pieces;
		this.undo_visible_pieces = this.visible_pieces;

		let p_piece_on_top = p_piece2;
		let p_piece_on_bottom = p_piece1;
		if (p_piece1.get_y() <= p_piece2.get_y()) {
			p_piece_on_top = p_piece1;
			p_piece_on_bottom = p_piece2;
		}

		const column_of = (p_piece) =>
			Math.trunc((Math.trunc(p_piece.get_x()) - this.game_left) / p_resources.pieces_width);
		const piece_top_x = column_of(p_piece_on_top);
		const piece_bottom_x = column_of(p_piece_on_bottom);

		let y_bottom = -1;
		while (y_bottom < NUMBER_OF_LINES - 1 && !this._p_board[piece_bottom_x][y_bottom + 1]) {
			++y_bottom;
		}

		if (y_bottom == -1) {
			this.calc_score();
			p_resources.p_engine.set_state_gameover(false);
		} else {
			this._p_board[piece_bottom_x][y_bottom] = p_piece_on_bottom;
		}

		let y_top = -1;
		while (y_top < NUMBER_OF_LINES - 1 && !this._p_board[piece_top_x][y_top + 1]) {
			++y_top;
		}

		if (y_top == -1) {
			this.calc_score();
			p_resources.p_engine.set_state_gameover(false);
			if (y_bottom >= 0) this._p_board[piece_bottom_x][y_bottom] = null;
		} else {
			this._p_board[piece_top_x][y_top] = p_piece_on_top;
		}

		p_piece_on_bottom.start_fall(piece_bottom_x * p_resources.pieces_width + this.game_left,
			this.game_top + (y_bottom - 2) * p_resources.pieces_height);
		p_piece_on_top.start_fall(piece_top_x * p_resources.pieces_width + this.game_left,
			this.game_top + (y_top - 2) * p_resources.pieces_height);

		this._falling_list = [p_piece_on_top, p_piece_on_bottom];
	}

	/**
	* Making pieces fall and create new ones
	* @return true if every pieces are corectly placed
	*/
	fall_and_create() {
		const p_resources = common_resources_get_instance();

		let all_pieces_are_placed = true;
		for (const p_piece of this._falling_list) {
			if (!p_piece.fall(p_resources.delta_time)) {
				all_pieces_are_placed = false;
			}
		}

		// This part makes pieces appear
		this._appearing_list = this._appearing_list.filter((p_piece) => {
			if (p_piece.appear()) return false;
			all_pieces_are_placed = false;
			return true;
		});

		return all_pieces_are_placed;
	}

	/**
	* Look if there is pieces to destroy
	* @return true if there is pieces to destroy
	*/
	detect_pieces_to_destroy() {
		// This table is used to know if a piece have been explorated
		this._board_mark = new_table(false);

		// We clear the list witch will contains the pieces to make disappear
		this._list_to_destroy = [];

		// We will look from all pieces in the table
		for (let x = 0; x < NUMBER_OF_COLS; ++x)
			for (let y = 0; y < NUMBER_OF_LINES; ++y)
				this._detect_pieces_to_destroy_from(x, y);

		// if the list_to_destroy is not empty, then we have detected some pieces
		return this._list_to_destroy.length > 0;
	}

	_detect_pieces_to_destroy_from(i, j) {
		if (this._p_board[i][j] !== null && !this._board_mark[i][j]) {
			const root_number = this._p_board[i][j].get_piece_number();
			const detected_pieces = [];

			// Stack to explore the board
			const stack = [new Coords(i, j)];

			// while we have coordinates to explore
			while (stack.length > 0) {
				const { x, y } = stack.pop();

				if (x >= 0 && x < NUMBER_OF_COLS && y >= 0 && y < NUMBER_OF_LINES
					&& this._p_board[x][y] !== null) {
					// We look if this piece is the same as the reference
					if (!this._board_mark[x][y] && this._p_board[x][y].get_piece_number() == root_number) {
						// We add this pieces to the detected_pieces list
						detected_pieces.push(new Coords(x, y));
						this._board_mark[x][y] = true;

						// We will explore neighboors
						stack.push(new Coords(x - 1, y));
						stack.push(new Coords(x + 1, y));
						stack.push(new Coords(x, y - 1));
						stack.push(new Coords(x, y + 1));
					}
				}
			}

			if (detected_pieces.length >= 3) {
				this._pieces_to_destroy_detected(detected_pieces);
			}
		}
	}

	_pieces_to_destroy_detected(detected_pieces) {
		const c = detected_pieces[0];
		const piece_number = this._p_board[c.x][c.y].get_piece_number();
		const counter = detected_pieces.length;

		// if we aligned the last element
		if (piece_number == NUMBER_OF_PIECES - 1) {
			console.log("You align " + counter + " ultimate elements ! Cheater :p");
			this.bonus_score += counter * this._p_board[c.x][c.y].get_score_value();
		}
		// If it was not last element
		else {
			this.bonus_score += (counter - 3) * this._p_board[c.x][c.y].get_score_value();
		}

		this._create_new_piece(detected_pieces);
	}

	_create_new_piece(detected_pieces) {
		// Determining the new piece coords
		const new_piece = new Coords(NUMBER_OF_COLS + 1, -1);
		this._choose_new_piece_coords(new_piece, detected_pieces);

		// Determining the new piece number
		const first = detected_pieces[0];
		new_piece.piece_number = this._p_board[first.x][first.y].get_piece_number() + 1;
		if (new_piece.piece_number >= NUMBER_OF_PIECES) {
			new_piece.piece_number = NUMBER_OF_PIECES - 1;
		}

		// Maybe we have unlocked new element ?
		this._unlock_piece(new_piece);

		// We add the new piece except if we have aligned 3 last elements
		if (new_piece.piece_number != NUMBER_OF_PIECES - 1)
			this._list_to_create.push(new Coords(new_piece));
	}

	_choose_new_piece_coords(new_piece, detected_pieces) {
		for (const c of detected_pieces) {
			this._p_board[c.x][c.y].start_disappear();
			this._list_to_destroy.push(c);

			// Select the lefter and bottomer Coords for create new piece
			if (c.y > new_piece.y || (c.y == new_piece.y && c.x < new_piece.x)) {
				new_piece.x = c.x;
				new_piece.y = c.y;
			}
		}
	}

	_unlock_piece(new_piece) {
		const p_resources = common_resources_get_instance();

		if (new_piece.piece_number > this.visible_pieces - 1) {
			++this.visible_pieces;
			// now we have unlocked this element with this skin
			p_resources.p_engine.set_skin_element(this.visible_pieces);
		}
		if (new_piece.piece_number > this.unlocked_pieces) {
			this.unlocked_pieces++;
		}
	}

	/**
	* Destroying pieces
	* @return true if pieces are deleted
	*/
	destroy() {
		let end = true;
		this._list_to_destroy = this._list_to_destroy.filter((c) => {
			if (this._p_board[c.x][c.y] !== null && !this._p_board[c.x][c.y].disappear()) {
				end = false;
				return true;
			}
			this._p_board[c.x][c.y] = null;
			return false;
		});
		return end;
	}

	/** Creating new pieces - sprites are needed for this operation */
	create_new_pieces(pieces_normal, pieces_appearing, pieces_disappearing, pieces_mini) {
		const p_resources = common_resources_get_instance();

		this._list_to_destroy = [];
		this._appearing_list = [];

		// The C++ version looped forever on an occupied cell : here it is skipped
		for (const c of this._list_to_create) {
			if (c.x >= 0 && c.x < NUMBER_OF_COLS && c.y >= 0 && c.y < NUMBER_OF_LINES
				&& !this._p_board[c.x][c.y]) {
				const score = c.piece_number;
				const p = new Piece(score);
				p.set_position(c.x * p_resources.pieces_width + this.game_left,
					this.game_top + (c.y - 2) * p_resources.pieces_height);
				p.set_sprites(pieces_normal[score], pieces_appearing[score],
					pieces_disappearing[score], pieces_mini[score]);
				p.start_appear();

				this._p_board[c.x][c.y] = p;
				this._appearing_list.unshift(p);
			}
		}
		this._list_to_create = [];
	}

	/** Detecting pieces which have to fall */
	detect_pieces_to_fall() {
		const p_resources = common_resources_get_instance();

		this._falling_list = [];
		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = NUMBER_OF_LINES - 2; j >= 0; --j) {
				if (this._p_board[i][j] !== null) {
					let k = 1;
					while (j + k < NUMBER_OF_LINES && this._p_board[i][j + k] === null) {
						this._p_board[i][j + k] = this._p_board[i][j + k - 1];
						this._p_board[i][j + k - 1] = null;
						this._p_board[i][j + k].start_fall(this._p_board[i][j + k].get_x(),
							this.game_top + (j + k - 2) * p_resources.pieces_height);
						k++;
					}
					if (k > 1) {
						this._falling_list.push(this._p_board[i][j + k - 1]);
					}
				}
			}
	}

	/** Detecting if pieces are upside the limit, so if game is over */
	is_game_over() {
		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = 0; j < 2; ++j)
				if (this._p_board[i][j] !== null) {
					this.calc_score();
					return true;
				}
		return false;
	}

	/** Calculating score */
	calc_score() {
		this.body_score = 0;
		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = 2; j < NUMBER_OF_LINES; ++j)
				if (this._p_board[i][j]) this.body_score += this._p_board[i][j].get_score_value();

		this.layout_scores();
	}

	/** Preparing the score strings and their position (they are right aligned) */
	layout_scores() {
		const p_resources = common_resources_get_instance();

		this.str_score = format_number(to_string(this.body_score));
		this.str_bonus = format_number(to_string(this.bonus_score));
		this.str_hightscore = format_number(to_string(p_resources.highscore));

		const width = (str) => p_resources.main_font.get_text_size(p_resources.p_gc, str).width;
		this.score_left = this.score_right - width(this.str_score);
		this.bonus_left = this.bonus_right - width(this.str_bonus);
		this.hightscore_left = this.hightscore_right - width(this.str_hightscore);
	}

	/** Undoing last action */
	undo(pieces_normal, pieces_appearing, pieces_disappearing, pieces_mini) {
		const p_resources = common_resources_get_instance();

		if (this.body_score + this.bonus_score == p_resources.highscore) {
			p_resources.highscore = p_resources.old_highscore;
			p_resources.save_scores();
		}

		// Delete the pieces in the board and replace by new ones
		for (let i = 0; i < NUMBER_OF_COLS; ++i)
			for (let j = 0; j < NUMBER_OF_LINES; ++j) {
				this._p_board[i][j] = null;
				const value = this._undo_board[i][j];
				if (value >= 0) {
					this._p_board[i][j] = new Piece(value);
					this._p_board[i][j].set_sprites(pieces_normal[value], pieces_appearing[value],
						pieces_disappearing[value], pieces_mini[value]);
					this._p_board[i][j].set_position(i * p_resources.pieces_width + this.game_left,
						this.game_top + (j - 2) * p_resources.pieces_height);
				}
			}

		// Penality !
		this.bonus_score = Math.trunc(this.undo_bonus_score * 0.9);

		this.unlocked_pieces = this.undo_unlocked_pieces;
		this.visible_pieces = this.undo_visible_pieces;

		// Forget the pieces which were about to be created
		this._list_to_create = [];
		this._appearing_list = [];

		this.calc_score();
	}
}
