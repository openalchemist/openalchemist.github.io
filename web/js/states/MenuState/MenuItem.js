// **********************************************************************
//                            OpenAlchemist
//                        ---------------------
//
//  File        : MenuItem.js
//  Description : Base class of the menu items
//  Author      : Guillaume Delhumeau <openalchemist@guillaumedelhumeau.com>
//  License     : GNU General Public License 2 or higher
//
// **********************************************************************

export class MenuItem {

	constructor() {
		this._x = 0;
		this._y = 0;
		this._is_selected = false;
		this._is_locked = false;
		this._alpha = 1;
	}

	set_x(x) { this._x = x; }
	set_y(y) { this._y = y; }
	set_alpha(alpha) { this._alpha = alpha; }
	set_selected(selected) { this._is_selected = selected; }
	set_locked(locked) { this._is_locked = locked; }
	is_locked() { return this._is_locked; }

	draw(gc) {}
	action_performed(action_type) {}
	mouse_moved(mouse_x, mouse_y) {}
	quit_menu_on_action() { return false; }
	is_inside(x, y) { return false; }

	_draw_sprite(gc, sprite, x, y) {
		sprite.set_alpha(this._alpha);
		sprite.draw(gc, x, y);
	}
}
