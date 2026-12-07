import test from "node:test";
import assert from "node:assert/strict";
import { CL_VirtualFileSystem } from "../js/clanlib.js";

// The game loads every skin when it starts: the bar has to follow all of them
test("the progression goes once from 0 to 1 over several skins", async (t) => {
	t.mock.method(CL_VirtualFileSystem, "load", async (path, on_progression) => {
		on_progression(0.5);
		on_progression(1);
	});
	const seen = [];
	await CL_VirtualFileSystem.load_all(["aqua", "brushed"], (p) => seen.push(p));
	assert.deepEqual(seen, [0.25, 0.5, 0.75, 1]);
});
