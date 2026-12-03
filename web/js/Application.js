// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : Application.js
//  Description : Application main class
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { common_resources_init } from "./CommonResources.js";
import { HumanPlayer } from "./HumanPlayer.js";
import { FrontLayer } from "./FrontLayer.js";
import { GameEngine } from "./GameEngine.js";
import { g_audio_manager } from "./AudioManager.js";

export class Application {

	async main(canvas) {
		const p_resources = common_resources_init();
		p_resources.player1 = new HumanPlayer();
		p_resources.front_layer = new FrontLayer();
		g_audio_manager.init();

		const game = new GameEngine();
		await game.init(canvas);
		game.run();
		return game;
	}
}
