// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Preferences.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { get_skins_path, get_version, storage } from "./misc.js";

class Preferences {

	constructor() {
		this.read();
	}

	read() {
		this._set_default();
		Object.assign(this, storage.read("preferences-" + get_version(), {}));
	}

	write() {
		storage.write("preferences-" + get_version(), this);
	}

	_set_default() {
		this.maxfps = 60;
		this.sound_level = 100;
		this.music_level = 100;
		this.fullscreen = false;
		this.colorblind = false;
		this.skin = get_skins_path() + "/aqua";
	}
}

let p_instance = null;

export function pref_get_instance() {
	if (p_instance === null) p_instance = new Preferences();
	// Fullscreen can't be restored without an action of the user
	return p_instance;
}
