// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : main.js
//  Description : Entry point
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

import { Application } from "./Application.js";

const canvas = document.getElementById("game");

new Application().main(canvas).catch((error) => {
	console.error(error);
	document.body.insertAdjacentHTML("afterbegin",
		'<p style="color: white; position: absolute; margin: 1em">OpenAlchemist can\'t start: see the console.</p>');
});
