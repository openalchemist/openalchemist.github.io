import test from "node:test";
import assert from "node:assert/strict";
import { CL_Sprite, CL_System } from "../js/clanlib.js";

/** A two frames sprite, described as in the skin files */
function sprite_with(animation_attributes) {
	const animation = { getAttribute: (name) => animation_attributes[name] ?? null };
	const gfx = {
		get_frames: () => [{}, {}],
		find: () => ({ getElementsByTagName: () => [animation] })
	};
	return new CL_Sprite(null, "any", gfx);
}

/** Update a sprite as if some milliseconds had gone by */
function update_after(sprite, milliseconds) {
	sprite.last_time = CL_System.get_time() - milliseconds;
	sprite.update();
}

test("an animation changes of frame at its speed", () => {
	const sprite = sprite_with({ speed: "75" });
	update_after(sprite, 80);
	assert.equal(sprite.frame, 1);
});

// aqua/menu_quit.xml writes "delay", which ClanLib ignored. The speed was then
// read as 0, and "Are you sure ?" froze the game.
test("an animation without a speed gets the default one", () => {
	const sprite = sprite_with({ delay: "75" });
	assert.equal(sprite.speed, 60);
	update_after(sprite, 70);
	assert.equal(sprite.frame, 1);
});

test("a speed of zero doesn't freeze the game", () => {
	assert.equal(sprite_with({ speed: "0" }).speed, 60);
});
