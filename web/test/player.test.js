import test from "node:test";
import assert from "node:assert/strict";
import { new_player, hold, drop, put, content } from "./helpers.js";
import { random_int, format_number } from "../js/misc.js";

test("a horizontal pair falls in the two middle columns", () => {
	const { player, engine } = new_player();
	hold(player, 0, 1);
	drop(player, engine);
	// At angle 0 the first piece is on the right
	assert.deepEqual(content(player), [[2, 8, 1], [3, 8, 0]]);
});

test("every rotation lands in the expected column", () => {
	const expected = [
		[[2, 8, 1], [3, 8, 0]], // 0 degree
		[[2, 7, 1], [2, 8, 0]], // 90 degrees : first piece below
		[[2, 8, 0], [3, 8, 1]], // 180 degrees : swapped
		[[2, 7, 0], [2, 8, 1]]  // 270 degrees : first piece on top
	];
	expected.forEach((cells, turns) => {
		const { player, engine } = new_player();
		hold(player, 0, 1);
		for (let i = 0; i < turns; ++i) {
			player.change_angle();
			player.update();
		}
		drop(player, engine);
		assert.deepEqual(content(player), cells, turns * 90 + " degrees");
	});
});

test("the pair stays inside the board", () => {
	const { player, engine } = new_player();
	hold(player, 0, 1);
	for (let i = 0; i < 10; ++i) player.move_right();
	drop(player, engine);
	assert.deepEqual(content(player), [[4, 8, 1], [5, 8, 0]]);
});

test("three identical elements make one of the next level, at the bottom left", () => {
	const { player, engine } = new_player();
	put(player, 1, 8, 0);
	hold(player, 0, 0);
	drop(player, engine);
	assert.deepEqual(content(player), [[1, 8, 1]]);
	assert.equal(player.get_score(), 3);
});

test("more than three elements give a bonus", () => {
	const { player, engine } = new_player();
	put(player, 0, 8, 1);
	put(player, 1, 8, 1);
	put(player, 4, 8, 1);
	hold(player, 1, 1);
	drop(player, engine);
	assert.deepEqual(content(player), [[0, 8, 2]]);
	assert.equal(player._board.bonus_score, 2 * 3);
});

test("a single fusion gives no combo bonus", () => {
	const { player, engine } = new_player();
	put(player, 1, 8, 0);
	hold(player, 0, 0);
	drop(player, engine);
	assert.equal(player._board.bonus_score, 0);
});

test("two chained fusions give the score earned by the move as a bonus", () => {
	const { player, engine } = new_player();
	put(player, 0, 8, 1);
	put(player, 1, 8, 1);
	put(player, 4, 8, 0);
	put(player, 5, 8, 2);
	player._board.calc_score(); // 3 + 3 + 1 + 9
	hold(player, 0, 0);
	drop(player, engine);
	// 0 0 0 -> 1, then 1 1 1 -> 2
	assert.deepEqual(content(player), [[0, 8, 2], [5, 8, 2]]);
	assert.equal(player._board.body_score, 18);
	assert.equal(player._board.bonus_score, 18 - 16);
});

test("undo restores the board and the pieces", () => {
	const { player, engine } = new_player();
	put(player, 1, 8, 0);
	hold(player, 0, 0);
	drop(player, engine);
	player.undo();
	assert.deepEqual(content(player), [[1, 8, 0]]);
	assert.equal(player._p_current_piece1.get_piece_number(), 0);
	assert.equal(player.is_undo_available(), false);
});

test("undo takes 10% of the bonus", () => {
	const { player, engine } = new_player();
	player._board.bonus_score = 1000;
	hold(player, 0, 1);
	drop(player, engine);
	player.undo();
	assert.equal(player._board.bonus_score, 900);
});

test("the game is over when a column goes over the limit", () => {
	const { player, engine, p_resources } = new_player();
	for (let y = 2; y < 9; ++y) put(player, 2, y, y % 2);
	hold(player, 5, 6);
	drop(player, engine);
	assert.deepEqual(engine.game_over, { is_highscore: true });
	assert.equal(p_resources.highscore, player.get_score());
});

test("random numbers are the ones of the C++ version", () => {
	const seed = { value: 1 };
	const numbers = Array.from({ length: 5 }, () => random_int(0, 0x8000, seed));
	// Same sequence as rand() of Microsoft C, which uses the same constants
	assert.deepEqual(numbers, [41, 18467, 6334, 26500, 19169]);
});

test("scores are written with dots", () => {
	assert.equal(format_number("1234567"), "1.234.567");
});
