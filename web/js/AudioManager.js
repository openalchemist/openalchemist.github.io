// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : AudioManager.js
//  Description : Sounds and music
//  Author      : Guillaume Delhumeau <guillaume.delhumeau@gmail.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { get_music_path, get_sounds_path } from "./misc.js";
import { pref_get_instance } from "./Preferences.js";

export const SOUND_CREATION = 0;
export const SOUND_DESTROY = 1;
export const SOUND_MOVE = 2;
export const SOUND_FALL = 3;

const SOUND_FILES = ["creation.wav", "destroy.wav", "move.wav", "fall.wav"];
const MUSIC_FILE = "Cavern_Of_Time.ogg";

class AudioManager {

	constructor() {
		this._music = null;
		this._sounds = [];
		this._paused = [];
		this._sounds_volume = 1;
	}

	init() {
		const p_pref = pref_get_instance();
		this._music = new Audio(get_music_path() + "/" + MUSIC_FILE);
		this._music.loop = true;
		this._music.volume = p_pref.music_level / 100;
		this._sounds_volume = p_pref.sound_level / 100;
		this._sounds = SOUND_FILES.map((file) => new Audio(get_sounds_path() + "/" + file));
		this.start_music();
	}

	/** Browsers only play sounds after a key press or a click */
	start_music() {
		if (this._music && this._music.paused) {
			this._music.play().catch(() => {});
		}
	}

	term() {
		if (this._music) this._music.pause();
	}

	set_music_volume(volume) {
		if (this._music) this._music.volume = volume;
	}

	set_sounds_volume(volume) {
		this._sounds_volume = volume;
	}

	play_sound(sound_index) {
		const sound = this._sounds[sound_index];
		if (sound) {
			sound.currentTime = 0;
			sound.volume = this._sounds_volume;
			sound.play().catch(() => {});
		}
	}

	pause_sounds() {
		this._paused = this._sounds.filter((sound) => !sound.paused);
		this._paused.forEach((sound) => sound.pause());
	}

	resume_sounds() {
		this._paused.forEach((sound) => sound.play().catch(() => {}));
		this._paused = [];
	}
}

export const g_audio_manager = new AudioManager();
