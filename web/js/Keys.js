// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Keys.js
//  Description : Shortcuts. Letters were added next to the function keys,
//                which are not handy on a Mac or in a browser.
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import * as cl from "./clanlib.js";
import { KeyboardKey } from "./KeyboardKey.js";

export class Keys {

	constructor() {
		this.fullscreen = new KeyboardKey(cl.CL_KEY_F11);
		this.left       = new KeyboardKey(cl.CL_KEY_LEFT, true);
		this.right      = new KeyboardKey(cl.CL_KEY_RIGHT, true);
		this.retry      = new KeyboardKey([cl.CL_KEY_F2, cl.CL_KEY_R]);
		this.undo       = new KeyboardKey([cl.CL_KEY_F5, cl.CL_KEY_U]);
		this.escape     = new KeyboardKey(cl.CL_KEY_ESCAPE);
		this.pause      = new KeyboardKey(cl.CL_KEY_PAUSE);
		this.up         = new KeyboardKey(cl.CL_KEY_UP, true);
		this.down       = new KeyboardKey(cl.CL_KEY_DOWN, true);
		this.enter      = new KeyboardKey(cl.CL_KEY_ENTER);
		this.options    = new KeyboardKey([cl.CL_KEY_F9, cl.CL_KEY_O]);
		this.skins      = new KeyboardKey([cl.CL_KEY_F10, cl.CL_KEY_T]);
		this.framerate  = new KeyboardKey(cl.CL_KEY_F);
	}
}
