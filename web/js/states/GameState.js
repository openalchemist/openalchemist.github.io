// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : GameState.js
//  Description : Base class of the states
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { common_resources_get_instance } from "../CommonResources.js";

export class GameState {

	constructor() {
		this._p_common_resources = common_resources_get_instance();
	}

	init() {}
	term() {}
	load_gfx(gc, skin) {}
	unload_gfx() {}
	draw(gc) {}
	update(gc) {}
	events(window) {}
	front_layer_behind() { return false; }
}
