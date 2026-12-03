// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : TitleState.js
//  Description : Title screen and tutorial
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { GameState } from "./GameState.js";
import { DemoPlayer } from "../DemoPlayer.js";
import { CL_ResourceManager, CL_Sprite, CL_System, CL_KEY_SPACE } from "../clanlib.js";
import { CL_Integer_to_int, to_string } from "../misc.js";

const NUMBER_OF_SENTENCES = 16;

export class TitleState extends GameState {

	constructor() {
		super();
		this._demo_player = new DemoPlayer();
		this._step = 0;
		this._next_time = 0;
	}

	load_gfx(gc, skin) {
		const gfx = new CL_ResourceManager("title.xml", skin);

		this._start_message = new CL_Sprite(gc, "title/start_message/sprite", gfx);
		this._start_message_x = CL_Integer_to_int("title/start_message/left", gfx);
		this._start_message_y = CL_Integer_to_int("title/start_message/top", gfx);

		this._sentences = [];
		for (let i = 0; i < NUMBER_OF_SENTENCES; ++i) {
			const path = "title/help/" + to_string(i + 1);
			this._sentences.push({
				sprite: new CL_Sprite(gc, path + "/sentence", gfx),
				x: CL_Integer_to_int(path + "/left", gfx),
				y: CL_Integer_to_int(path + "/top", gfx),
				time: CL_Integer_to_int(path + "/time", gfx)
			});
		}

		const key = (name) => new CL_Sprite(gc, "title/keydemo/" + name, gfx);
		this._keydemo_left = key("left");
		this._keydemo_up = key("up");
		this._keydemo_right = key("right");
		this._keydemo_down = key("down");
		this._keydemo_escape = key("escape");
		this._keydemo_options = key("options");

		this._demo_player.load_gfx(gc, skin);
	}

	draw(gc) {
		const sentence = this._sentences[this._step];
		sentence.sprite.draw(gc, sentence.x, sentence.y);
		this._start_message.draw(gc, this._start_message_x, this._start_message_y);

		const center = sentence.x + Math.trunc(sentence.sprite.get_width() / 2);
		const y = sentence.y + sentence.sprite.get_height();
		const width = this._keydemo_left.get_width();
		const draw_key = (sprite, x) => {
			sprite.draw(gc, x, y);
			sprite.update();
		};
		const draw_centered = (sprite) => draw_key(sprite, center - Math.trunc(width / 2));

		switch (this._step) {
		case 2: draw_centered(this._keydemo_left); break;
		case 3: draw_centered(this._keydemo_right); break;
		case 4: draw_centered(this._keydemo_up); break;
		case 5:
		case 7: draw_centered(this._keydemo_down); break;
		case 6:
			draw_key(this._keydemo_left, center - width);
			draw_key(this._keydemo_right, center + width);
			break;
		case 12: draw_centered(this._keydemo_escape); break;
		case 13: draw_centered(this._keydemo_options); break;
		}
	}

	update(gc) {
		this._start_message.update();

		if (this._next_time < CL_System.get_time()) {
			this._step = (this._step + 1) % NUMBER_OF_SENTENCES;
			this._next_time = CL_System.get_time() + this._sentences[this._step].time;
			this._sentences[this._step].sprite.update();
		}

		switch (this._step) {
		// Welcome to OpenAlchemist !
		case 0:
			this._new_game = false;
			break;
		// This is your pieces
		case 1:
			if (!this._new_game) {
				this._new_game = true;
				this._demo_player.new_game();
			}
			break;
		// You can move them to the left...
		case 2:
			this._demo_player.move_left();
			break;
		// ...or to the right !
		case 3:
			this._demo_player.move_right();
			this._change_angle = false;
			break;
		// You can also rotate pieces...
		case 4:
			if (!this._change_angle) {
				this._demo_player.change_angle();
				this._change_angle = true;
			}
			this._fall = false;
			break;
		// ...and make them fall !
		case 5:
			if (!this._fall) {
				this._demo_player.fall();
				this._fall = true;
				this._select_the_position = false;
			}
			break;
		// Select the position...
		case 6:
			if (!this._select_the_position) {
				this._select_the_position = true;
				this._demo_player.move_left();
				this._fall = false;
			}
			break;
		// ...and fall !
		case 7:
			if (!this._fall) {
				this._demo_player.fall();
				this._fall = true;
			}
			break;
		// When you have more than 3 same items...
		case 8:
			this._fall_paused = true;
			break;
		// ...they're destroyed...
		case 9:
			if (this._fall_paused) {
				this._demo_player.resume();
				this._fall_paused = false;
				this._destruction_paused = true;
			}
			break;
		// ...and a new one is created !
		case 10:
			if (this._destruction_paused) {
				this._demo_player.resume();
				this._destruction_paused = false;
			}
			break;
		}

		this._demo_player.update();
	}

	events(window) {
		const p_resources = this._p_common_resources;
		const ic = window.get_ic();

		if (p_resources.key.enter.get(ic) || ic.get_keyboard().get_keycode(CL_KEY_SPACE)) {
			p_resources.p_engine.set_state_ingame();
			p_resources.player1.new_game();
		}
		if (p_resources.key.escape.get(ic) || p_resources.key.pause.get(ic)) {
			p_resources.p_engine.set_state_pause_menu();
		}
		if (p_resources.key.skins.get(ic)) {
			p_resources.p_engine.set_state_skin_menu();
		}
		if (p_resources.key.options.get(ic)) {
			p_resources.p_engine.set_state_options_menu();
		}
	}

	front_layer_behind() { return true; }

	start() {
		this._step = 0;
		this._next_time = CL_System.get_time() + 5000;
		this._p_common_resources.p_current_player = this._demo_player;
		this._demo_player.new_game();
	}
}
