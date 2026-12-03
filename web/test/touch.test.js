import test from "node:test";
import assert from "node:assert/strict";
import { CL_InputContext, CL_KEY_UP, CL_KEY_DOWN, CL_KEY_LEFT, CL_KEY_RIGHT,
	CL_KEY_ENTER, CL_KEY_ESCAPE } from "../js/clanlib.js";
import { TouchControls, TOUCH_MODE_PLAY, TOUCH_MODE_TITLE, TOUCH_MODE_MENU } from "../js/TouchControls.js";
import { new_player } from "./helpers.js";

const STEP = 40;

/** Play some frames and return the keys seen during each of them */
function frames(touch, mode, count = 12) {
	const ic = new CL_InputContext();
	const keyboard = ic.get_keyboard();
	const seen = [];
	for (let i = 0; i < count; ++i) {
		touch.update(keyboard, mode);
		seen.push(...keyboard.pressed);
		keyboard.end_frame();
	}
	return seen;
}

/** A finger which goes through the points, then leaves the screen */
function gesture(mode, ...points) {
	const touch = new TouchControls();
	touch.down(1, ...points[0], mode, STEP);
	points.slice(1).forEach((point) => touch.move(1, ...point));
	touch.up(1, ...points[points.length - 1]);
	return touch;
}

const play = (...points) => frames(gesture(TOUCH_MODE_PLAY, ...points), TOUCH_MODE_PLAY);

test("a tap rotates the pieces", () => {
	assert.deepEqual(play([100, 100], [103, 102]), [CL_KEY_UP]);
});

test("dragging moves one column per step", () => {
	assert.deepEqual(play([100, 100], [185, 105]), [CL_KEY_RIGHT, CL_KEY_RIGHT]);
	assert.deepEqual(play([200, 100], [155, 100]), [CL_KEY_LEFT]);
});

test("the distance adds up over many small moves, and can go back", () => {
	assert.deepEqual(play([100, 100], [120, 100], [135, 100], [145, 100], [95, 100]),
		[CL_KEY_RIGHT, CL_KEY_LEFT]);
});

test("a drag shorter than a column does nothing, it is not a tap", () => {
	assert.deepEqual(play([100, 100], [125, 100]), []);
});

test("swiping down drops the pieces once", () => {
	assert.deepEqual(play([100, 100], [105, 160], [110, 300]), [CL_KEY_DOWN]);
});

test("a horizontal drag never drops the pieces", () => {
	assert.deepEqual(play([100, 100], [150, 100], [150, 300]), [CL_KEY_RIGHT]);
});

test("a tap on the title starts, a swipe doesn't", () => {
	assert.deepEqual(frames(gesture(TOUCH_MODE_TITLE, [10, 10]), TOUCH_MODE_TITLE), [CL_KEY_ENTER]);
	assert.deepEqual(frames(gesture(TOUCH_MODE_TITLE, [10, 10], [90, 10]), TOUCH_MODE_TITLE), []);
});

test("a second finger is ignored", () => {
	const touch = new TouchControls();
	touch.down(1, 100, 100, TOUCH_MODE_PLAY, STEP);
	touch.down(2, 300, 300, TOUCH_MODE_PLAY, STEP);
	touch.up(2, 300, 300);
	assert.deepEqual(frames(touch, TOUCH_MODE_PLAY), []);
});

test("what was asked is forgotten when the screen changes", () => {
	const touch = gesture(TOUCH_MODE_PLAY, [100, 100], [300, 100]);
	assert.deepEqual(frames(touch, TOUCH_MODE_MENU), []);
});

test("a button of the page presses its key", () => {
	const touch = new TouchControls();
	touch.request(CL_KEY_ESCAPE, TOUCH_MODE_PLAY);
	assert.deepEqual(frames(touch, TOUCH_MODE_PLAY), [CL_KEY_ESCAPE]);
});

test("each column of a long drag really moves the player", () => {
	const { player } = new_player();
	player.update();
	const start = player._position;
	const touch = gesture(TOUCH_MODE_PLAY, [300, 100], [300 - 2 * STEP, 100]);
	const ic = new CL_InputContext();
	for (let i = 0; i < 8; ++i) {
		touch.update(ic.get_keyboard(), TOUCH_MODE_PLAY);
		player.events(ic);
		ic.get_keyboard().end_frame();
	}
	assert.equal(player._position, start - 2);
});
