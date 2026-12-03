// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : FrontLayer.js
//  Description : Optional decorations drawn over the game
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_ResourceManager, CL_Sprite, CL_VirtualFileSystem } from "./clanlib.js";
import { CL_Integer_to_int, to_string } from "./misc.js";

export class FrontLayer {

	constructor() {
		this.list = [];
	}

	load_gfx(gc, skin) {
		this.unload_gfx();
		// Look if frontlayer.xml is existing
		if (!CL_VirtualFileSystem.has_file(skin, "frontlayer.xml")) return;

		const gfx = new CL_ResourceManager("frontlayer.xml", skin);
		const number = CL_Integer_to_int("frontlayer/number_of_sprites", gfx);
		for (let i = 1; i <= number; ++i) {
			const name = "frontlayer/" + to_string(i);
			this.list.push({
				sprite: new CL_Sprite(gc, name + "/sprite", gfx),
				left: CL_Integer_to_int(name + "/left", gfx),
				top: CL_Integer_to_int(name + "/top", gfx)
			});
		}
	}

	unload_gfx() {
		this.list = [];
	}

	draw(gc) {
		for (const fsprite of this.list) {
			fsprite.sprite.draw(gc, fsprite.left, fsprite.top);
			fsprite.sprite.update();
		}
	}
}
