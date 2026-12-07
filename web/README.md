# OpenAlchemist, web version

**▶ [Play OpenAlchemist online](https://openalchemist.github.io/site/play.html)**

> [!IMPORTANT]
> **This web version was ported by an LLM** (large language model): it wrote the
> JavaScript code, its tests and its documentation (December 2026), at the
> request of Guillaume Delhumeau. This includes what the original game didn't
> have, such as the touch controls.
>
> The original game is human work: the C++ code and the design by Guillaume
> Delhumeau, the graphics by Antoine Morineau. The music is by Butterfly Tea.
> The `Author` line at the top of the JavaScript files names the author of the
> original game, not who typed the port.

A port of the C++ / ClanLib 2.1 game to plain JavaScript: no build step and
no dependency. It uses the skins, pictures and sounds of the original game,
read from `../skins`, `../data`, `../sounds` and `../music`.

## Play

```bash
./start_server.sh
```

Then open <http://localhost:8080/web/>. A server is needed: browsers don't
load modules from `file://`. After a change, force the reload (Cmd+Shift+R)
if the browser keeps an old file.

| Action                   | Keys                |
|--------------------------|---------------------|
| Start                    | Space, Enter        |
| Move, rotate, drop       | Left, Right, Up, Down |
| Pause menu               | Escape              |
| Undo                     | U, F5               |
| Retry                    | R, F2               |
| Options                  | O, F9               |
| Skins                    | T, F10              |
| Full screen              | F11                 |
| Show the framerate       | F                   |

The menus still show the function keys, as they are part of the pictures.
Sounds start after the first key press, click or tap.

On a touch screen:

| Action        | Gesture                                |
|---------------|----------------------------------------|
| Start         | Tap                                    |
| Move          | Drag left or right, one column at once |
| Rotate        | Tap                                    |
| Drop          | Swipe down                             |
| Menu, back    | The round button in the corner         |
| In the menus  | Tap, as with a mouse                   |

`TouchControls.js` turns the gestures into key presses, so `Player` and the
states are the same with a keyboard or a finger. The board keeps its 800x600
shape: it is bigger with the phone turned on its side. A portrait layout would
need new positions in the three skins.

## Publish on GitHub Pages

In the repository settings on GitHub: *Pages*, *Deploy from a branch*, choose
`web-rewrite` and the root folder. The whole branch is served, because the game
reads the folders of the original one; `index.html` at the root leads to
the website in `site/`, which shows the game of `web/` in a frame, and `.nojekyll` asks GitHub to serve the files as they are.

## Tests

```bash
node --test
```

They cover the rules (`Board`, `Player`) without a browser. Screens, skins
and sounds have to be checked by playing.

## Where things are

The files, classes and methods keep the names they had in the C++ sources,
in `src/` on the `master` branch. They were removed from this one.

| C++                      | JavaScript                                     |
|--------------------------|------------------------------------------------|
| ClanLib                  | `js/clanlib.js` (only the part the game uses)  |
| `main.cpp`               | `js/main.js`                                   |
| `Board`, `Player`, ...   | same name in `js/`                             |
| `states/`                | `js/states/`                                   |
| save files in `~/.openalchemist` | `localStorage`                         |

Singletons are reached as before: `common_resources_get_instance()`,
`pref_get_instance()`, `g_audio_manager`.

## Differences with the C++ version

Not ported:

- `memory.cpp` (leak tracking), `IniFile` and `FrameRateCounter`;
- `RecordGame` and `AntiCheatGame`, the unfinished drafts of 2010;
- the "render" option (OpenGL, software...);
- the "max framerate" option: the browser already paces the game, which is
  capped at 60 images per second;
- skins as zip files and user skins: the three skins are listed in
  `SkinsManager.js`.

Changed:

- `Board.create_new_pieces` could loop forever on an occupied cell;
- `Board.add_pieces` no longer writes outside the board when a column is full;
- the scores move at once when the skin changes;
- "Quit The Game" was removed from the pause menu: a page can't close its tab;
- letter shortcuts were added.

Kept as they were, though they look like bugs:

- after the first move of a game, the next pieces are always two of the first
  element;
- undo from the pause or game over menu stacks a second in-game state;
- in `brushed` and `vectoriel`, the scores of the game over dialog overlap the
  titles (only the `aqua` positions were updated in 2009);
- in `combos.xml`, the glyph of the digit 8 points to the wrong place.

## License

Code: GNU GPL 2 or higher. Graphics by Antoine Morineau: CC BY-SA 2.0 FR.

Music: [Cavern of Time](https://www.jamendo.com/track/1460695/cavern-of-time)
by Butterfly Tea (Light Elves Music), shown as CC BY-NC-ND on Jamendo (read on
2026-12-03). It is not covered by the GPL: it must stay credited, unmodified
and out of any commercial use. The same track is "all rights reserved" on
SoundCloud, and the file of the game is an older version (2009).
