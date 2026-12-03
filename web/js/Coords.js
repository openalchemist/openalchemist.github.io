// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Coords.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

export class Coords {

	/** Build from (x, y), or copy another Coords */
	constructor(x, y) {
		if (x instanceof Coords) {
			this.x = x.x;
			this.y = x.y;
			this.piece_number = x.piece_number;
		} else {
			this.x = x;
			this.y = y;
			this.piece_number = 0;
		}
	}
}
