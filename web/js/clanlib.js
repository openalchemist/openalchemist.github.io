// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : clanlib.js
//  Description : The small part of ClanLib 2.1 the game uses, rebuilt on
//                top of the browser (canvas, DOMParser, fetch). It keeps
//                the ClanLib names so that the ported code and the skins
//                XML files stay unchanged.
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

export const CL_System = {
	get_time() {
		return Math.floor(performance.now());
	}
};

/************************************************************************/
/* Virtual file system : a skin directory loaded in memory              */
/************************************************************************/
const skins_cache = new Map();

const SKIN_FILES = ["general.xml", "pieces.xml", "pieces_preview.xml",
	"progress_bar.xml", "combos.xml", "title.xml", "menu_gameover.xml",
	"menu_pause.xml", "menu_options.xml", "menu_skins.xml", "menu_quit.xml"];

/** Files a skin is allowed not to have */
const OPTIONAL_SKIN_FILES = ["frontlayer.xml"];

export function load_image(url) {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error("Can't load image " + url));
		image.src = url;
	});
}

async function load_xml(url, optional) {
	// The layout of a skin must not come from an outdated cache
	const response = await fetch(url, { cache: "no-cache" });
	if (!response.ok) {
		if (optional) return null;
		throw new Error("Can't load " + url);
	}
	const doc = new DOMParser().parseFromString(await response.text(), "application/xml");
	if (doc.getElementsByTagName("parsererror").length) {
		throw new Error("Invalid XML in " + url);
	}
	return doc;
}

export const CL_VirtualFileSystem = {
	/** Load every XML file of a skin and the images they refer to */
	async load(path, on_progression = () => {}) {
		if (skins_cache.has(path)) return skins_cache.get(path);

		const skin = { path, documents: new Map(), images: new Map() };
		const names = SKIN_FILES.concat(OPTIONAL_SKIN_FILES);
		await Promise.all(names.map(async (name) => {
			const doc = await load_xml(path + "/" + name, OPTIONAL_SKIN_FILES.includes(name));
			if (doc) skin.documents.set(name, doc);
		}));

		const files = new Set();
		for (const doc of skin.documents.values()) {
			for (const element of doc.querySelectorAll("image[file], image-file[file]")) {
				files.add(element.getAttribute("file"));
			}
		}
		let loaded = 0;
		await Promise.all([...files].map(async (file) => {
			// The XML files mention a few images which don't exist. As the game
			// never uses them, a missing one only fails when it is asked for.
			const image = await load_image(path + "/" + file).catch(() => null);
			if (image) skin.images.set(file, image);
			on_progression(++loaded / files.size);
		}));

		skins_cache.set(path, skin);
		return skin;
	},

	/** Load several skins, with one progression from 0 to 1 for all of them */
	async load_all(paths, on_progression = () => {}) {
		for (const [i, path] of paths.entries()) {
			await this.load(path, (progression) => on_progression((i + progression) / paths.length));
		}
	},

	get(path) {
		const skin = skins_cache.get(path);
		if (!skin) throw new Error("Skin not loaded: " + path);
		return skin;
	},

	has_file(path, name) {
		return this.get(path).documents.has(name);
	}
};

/************************************************************************/
/* Resource manager : reads one XML file of a skin                      */
/************************************************************************/
export class CL_ResourceManager {

	constructor(filename, skin_path) {
		this.skin = CL_VirtualFileSystem.get(skin_path);
		this.filename = filename;
		this.document = this.skin.documents.get(filename);
		if (!this.document) throw new Error("Missing " + filename + " in " + skin_path);
	}

	/** Find an element from a path such as "menu_pause/resume/left" */
	find(resource_name) {
		let element = this.document.documentElement;
		for (const name of resource_name.split("/")) {
			element = [...element.children].find((child) => child.getAttribute("name") === name);
			if (!element) throw new Error("Resource " + resource_name + " not found in " + this.filename);
		}
		return element;
	}

	get_integer_resource(resource_name, default_value) {
		const value = parseInt(this.find(resource_name).getAttribute("value"), 10);
		return Number.isNaN(value) ? default_value : value;
	}

	/** List the frames of a sprite or an image resource */
	get_frames(resource_name) {
		const frames = [];
		for (const image_element of this.find(resource_name).children) {
			if (image_element.tagName !== "image" && image_element.tagName !== "image-file") continue;
			const image = this.skin.images.get(image_element.getAttribute("file"));
			if (!image) throw new Error("Missing image for " + resource_name + " in " + this.skin.path);
			const grids = image_element.getElementsByTagName("grid");
			if (!grids.length) {
				frames.push({ image, x: 0, y: 0, width: image.width, height: image.height });
			}
			for (const grid of grids) {
				const [x, y] = grid.getAttribute("pos").split(",").map(Number);
				const [width, height] = grid.getAttribute("size").split(",").map(Number);
				frames.push({ image, x, y, width, height });
			}
		}
		return frames;
	}
}

function draw_frame(gc, frame, x, y, alpha) {
	if (!frame || !frame.width || !frame.height) return;
	// Some grids of the skins are bigger than their image
	const width = Math.min(frame.width, frame.image.width - frame.x);
	const height = Math.min(frame.height, frame.image.height - frame.y);
	if (width <= 0 || height <= 0) return;
	gc.globalAlpha = Math.max(0, Math.min(1, alpha));
	gc.drawImage(frame.image, frame.x, frame.y, width, height, x, y, width, height);
	gc.globalAlpha = 1;
}

/************************************************************************/
/* Sprite                                                               */
/************************************************************************/
export class CL_Sprite {

	constructor(gc, resource_name, p_gfx) {
		this.frames = p_gfx.get_frames(resource_name);
		const animation = p_gfx.find(resource_name).getElementsByTagName("animation")[0];
		// A missing speed must not give 0 : update() would never end
		this.speed = Number(animation?.getAttribute("speed")) || 60;
		this.loop = true;
		this.alpha = 1;
		this.restart();
	}

	draw(gc, x, y) {
		draw_frame(gc, this.frames[this.frame], x, y, this.alpha);
	}

	update() {
		const now = CL_System.get_time();
		this.elapsed += now - this.last_time;
		this.last_time = now;
		while (this.elapsed >= this.speed && !this.finished) {
			this.elapsed -= this.speed;
			if (this.frame < this.frames.length - 1) {
				++this.frame;
			} else if (this.loop) {
				this.frame = 0;
			} else {
				this.finished = true;
			}
		}
	}

	restart() {
		this.frame = 0;
		this.elapsed = 0;
		this.finished = false;
		this.last_time = CL_System.get_time();
	}

	set_play_loop(loop) { this.loop = loop; }
	is_finished() { return this.finished; }
	set_alpha(alpha) { this.alpha = alpha; }
	get_width() { return this.frames[this.frame].width; }
	get_height() { return this.frames[this.frame].height; }
}

/** An image is a sprite which doesn't move */
export class CL_Image extends CL_Sprite {

	/** Image which isn't described in a skin, such as the loading screen */
	static async from_file(url) {
		const image = await load_image(url);
		const result = Object.create(CL_Image.prototype);
		result.frames = [{ image, x: 0, y: 0, width: image.width, height: image.height }];
		result.alpha = 1;
		result.frame = 0;
		return result;
	}
}

/************************************************************************/
/* Bitmap font                                                          */
/************************************************************************/
export class CL_Font_Sprite {

	constructor(gc, resource_name, p_gfx) {
		const bitmap = p_gfx.find(resource_name).getElementsByTagName("bitmap")[0];
		const glyphs = p_gfx.get_frames(bitmap.getAttribute("glyphs"));
		this.space_width = Number(bitmap.getAttribute("spacelen"));
		this.glyphs = new Map();
		[...bitmap.getAttribute("letters")].forEach((letter, i) => this.glyphs.set(letter, glyphs[i]));
		this.height = Math.max(...glyphs.map((glyph) => glyph.height));
	}

	/** As in ClanLib, y is the baseline of the text */
	draw_text(gc, x, y, text) {
		for (const letter of text) {
			const glyph = this.glyphs.get(letter);
			if (glyph) draw_frame(gc, glyph, x, y - this.height, 1);
			x += glyph ? glyph.width : this.space_width;
		}
	}

	get_text_size(gc, text) {
		let width = 0;
		for (const letter of text) {
			const glyph = this.glyphs.get(letter);
			width += glyph ? glyph.width : this.space_width;
		}
		return { width, height: this.height };
	}
}

/************************************************************************/
/* Keyboard and mouse                                                   */
/************************************************************************/
export const CL_KEY_UP = "ArrowUp";
export const CL_KEY_DOWN = "ArrowDown";
export const CL_KEY_LEFT = "ArrowLeft";
export const CL_KEY_RIGHT = "ArrowRight";
export const CL_KEY_ENTER = "Enter";
export const CL_KEY_SPACE = "Space";
export const CL_KEY_ESCAPE = "Escape";
export const CL_KEY_PAUSE = "Pause";
export const CL_KEY_F2 = "F2";
export const CL_KEY_F5 = "F5";
export const CL_KEY_F9 = "F9";
export const CL_KEY_F10 = "F10";
export const CL_KEY_F11 = "F11";
export const CL_KEY_A = "KeyA";
export const CL_KEY_F = "KeyF";
export const CL_KEY_L = "KeyL";
export const CL_KEY_O = "KeyO";
export const CL_KEY_R = "KeyR";
export const CL_KEY_T = "KeyT";
export const CL_KEY_U = "KeyU";
export const CL_MOUSE_LEFT = "MouseLeft";

/**
* Keys are polled once per frame, as with ClanLib. A key pressed and
* released between two frames is still seen as pressed during one frame.
*/
export class CL_InputDevice {

	constructor() {
		this.down = new Set();
		this.pressed = new Set();
		this.x = 0;
		this.y = 0;
	}

	press(key) { this.down.add(key); this.pressed.add(key); }
	release(key) { this.down.delete(key); }
	release_all() { this.down.clear(); this.pressed.clear(); }
	end_frame() { this.pressed.clear(); }
	get_keycode(key) { return this.down.has(key) || this.pressed.has(key); }
	get_x() { return this.x; }
	get_y() { return this.y; }
}

export class CL_InputContext {

	constructor() {
		this.keyboard = new CL_InputDevice();
		this.mouse = new CL_InputDevice();
	}

	get_keyboard() { return this.keyboard; }
	get_mouse() { return this.mouse; }
	get_mouse_count() { return 1; }
}
