// Sets up the game logic without a browser: no skin, no sound, no screen
import { common_resources_init, common_resources_term } from "../js/CommonResources.js";
import { HumanPlayer } from "../js/HumanPlayer.js";
import { Piece } from "../js/Piece.js";
import { NUMBER_OF_PIECES } from "../js/Board.js";

const fake_sprite = {
	draw() {}, update() {}, restart() {}, set_play_loop() {}, is_finished: () => true
};

export function new_player() {
	common_resources_term();
	const p_resources = common_resources_init();
	const engine = {
		game_over: null,
		set_state_gameover(is_highscore) { this.game_over = { is_highscore }; },
		set_skin_element() {},
		set_state_quit_menu() {}
	};
	p_resources.p_engine = engine;
	p_resources.main_font = { get_text_size: () => ({ width: 0 }), draw_text() {} };
	p_resources.pieces_width = 52;
	p_resources.pieces_height = 52;
	// Long enough for any move to be finished in one frame
	p_resources.delta_time = 10000;

	const player = new HumanPlayer();
	for (const name of ["_pieces_normal", "_pieces_appearing", "_pieces_disappearing", "_pieces_mini"]) {
		player[name] = new Array(NUMBER_OF_PIECES).fill(fake_sprite);
	}
	Object.assign(player._board, { game_left: 245, game_top: 231, zone_top: 110 });
	player._current_pieces_r = 26;
	player.new_game();
	return { player, engine, p_resources };
}

/** Choose the playable pieces (numbers start at 0) */
export function hold(player, piece1, piece2) {
	player._p_current_piece1.set_piece_number(piece1);
	player._p_current_piece2.set_piece_number(piece2);
}

/** Let the pieces fall and play every fusion until the player gets the hand back */
export function drop(player, engine) {
	player.update(); // finishes the pending moves
	player.fall();
	for (let i = 0; i < 100; ++i) {
		player.update();
		if (player._game_mode === 0 || engine.game_over) return;
	}
	throw new Error("The fall never ended");
}

/** Put a piece in a cell, line 8 being the bottom one */
export function put(player, x, y, number) {
	const p = new Piece(number);
	p.set_sprites(fake_sprite, fake_sprite, fake_sprite, fake_sprite);
	p.set_position(245 + x * 52, 231 + (y - 2) * 52);
	player._board._p_board[x][y] = p;
}

/** The numbers on the board, for the lines which are not empty */
export function content(player) {
	const cells = [];
	player._board._p_board.forEach((column, x) => column.forEach((p, y) => {
		if (p) cells.push([x, y, p.get_piece_number()]);
	}));
	return cells;
}
