// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Skin.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { CL_ResourceManager, CL_Image } from "./clanlib.js";

export class Skin {

	/** The skin must be loaded in the virtual file system */
	constructor(filename, gc) {
		this._filename = filename;
		this._element = 3;
		this._logo = new CL_Image(gc, "logo", new CL_ResourceManager("general.xml", filename));
	}

	get_filename() { return this._filename; }
	get_logo() { return this._logo; }
	get_unlocked_elements() { return this._element; }
	set_unlocked_elements(element) { this._element = element; }
}
