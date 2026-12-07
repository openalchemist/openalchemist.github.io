// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : SkinsManager.js
//  Description : A browser can't list a directory : the skins are listed here
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { Skin } from "./Skin.js";
import { CL_VirtualFileSystem } from "./clanlib.js";
import { get_skins_path, get_version, storage } from "./misc.js";
import { common_resources_get_instance } from "./CommonResources.js";

const SKINS = ["aqua", "brushed", "vectoriel"];

export class SkinsManager {

	constructor() {
		this._skins = [];
	}

	async init(on_progression) {
		const gc = common_resources_get_instance().p_gc;
		const unlocked = storage.read("skins-" + get_version(), {});
		const filenames = SKINS.map((name) => get_skins_path() + "/" + name);
		await CL_VirtualFileSystem.load_all(filenames, on_progression);
		for (const filename of filenames) {
			const p_skin = new Skin(filename, gc);
			if (unlocked[filename]) p_skin.set_unlocked_elements(unlocked[filename]);
			this._skins.push(p_skin);
		}
	}

	set_skin_elements(element) {
		const skin = common_resources_get_instance().skin;
		for (const p_skin of this._skins) {
			if (p_skin.get_filename() == skin && p_skin.get_unlocked_elements() < element) {
				p_skin.set_unlocked_elements(element);
				this._save_registred_skins();
			}
		}
	}

	get_nb_skins() { return this._skins.length; }
	get_skin(i) { return this._skins[i]; }

	_save_registred_skins() {
		storage.write("skins-" + get_version(), Object.fromEntries(
			this._skins.map((p_skin) => [p_skin.get_filename(), p_skin.get_unlocked_elements()])));
	}
}
