// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : misc.js
//  Description : 
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

/** This function return the current version name */
export function get_version() {
	return "0.5-web";
}

/** CL_Integer to int */
export function CL_Integer_to_int(ressource_name, p_gfx) {
	return p_gfx.get_integer_resource(ressource_name, 0);
}

/** Format number like 000.000.000 */
export function format_number(string) {
	const length = string.length;
	let string_modified = "";
	for (let i = 0; i < length; ++i) {
		if ((length - i) % 3 == 0 && i > 0) {
			string_modified += ".";
		}
		string_modified += string[i];
	}
	return string_modified;
}

/** Cast everything to string */
export function to_string(value) {
	return "" + value;
}

/** Returning skins path */
export function get_skins_path() { return "../skins"; }

/** Returning data path */
export function get_data_path() { return "../data/"; }

/** Returning music path */
export function get_music_path() { return "../music"; }

/** Returning sounds path */
export function get_sounds_path() { return "../sounds"; }

/**
* Custom random number generator (same sequence as the C++ version).
* The seed is held in an object, as it changes at each call.
*/
export function random_int(min, max, random_seed) {
	// Change random seed
	random_seed.value = (Math.imul(random_seed.value, 214013) + 2531011) >>> 0;
	// Compute random number
	const rand = (random_seed.value >>> 16) & 0x7fff;
	// Apply range
	return min + rand % (max - min);
}

/** Replaces the save files of the C++ version */
export const storage = {
	read(name, default_value) {
		try {
			const data = globalThis.localStorage.getItem("openalchemist_" + name);
			return data === null ? default_value : JSON.parse(data);
		} catch (e) {
			return default_value;
		}
	},

	write(name, value) {
		try {
			globalThis.localStorage.setItem("openalchemist_" + name, JSON.stringify(value));
		} catch (e) {
			console.log("Can't write " + name);
		}
	}
};
