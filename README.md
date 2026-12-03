# OpenAlchemist, web version

## ▶ [Play OpenAlchemist online](https://gdelhumeau.github.io/openalchemist/)

In the browser of a computer or of a phone, nothing to install.

> [!IMPORTANT]
> **This web version was ported by an LLM.** The JavaScript code, its tests and
> its documentation were written by Claude Sonnet 5.5, a large language model
> by Anthropic, in Claude Code, at the request of Guillaume Delhumeau (December
> 2026).
>
> The original game is human work: the C++ code and the design by Guillaume
> Delhumeau, the graphics by Antoine Morineau. The music is by Butterfly Tea.
> The `Author` line at the top of the JavaScript files names the author of the
> original game, not who typed the port.

A puzzle game: drop pairs of elements, gather three of them to create the next
one. This branch is the port of the C++ / ClanLib 2.1 game to plain
JavaScript. The original sources are on the `master` branch.

## Run it on your computer

```bash
web/start_server.sh
```

Then open <http://localhost:8080/web/>. See [web/README.md](web/README.md) for
the keys, the touch gestures, the tests and the publication.

## What is where

| Folder    | Content                  |
|-----------|--------------------------|
| `web/`    | the game                 |
| `skins/`  | the three themes         |
| `data/`   | loading screen and logo  |
| `sounds/` | sound effects            |
| `music/`  | music                    |

## Contact

- The coder: openalchemist (at) guillaumedelhumeau.com
- The graphist: guigozz (at) gmail.com

## License

- Code: GNU GPL 2 or higher, see [CODE-LICENSE](CODE-LICENSE).
- Graphics: [CC BY-SA 2.0 FR](https://creativecommons.org/licenses/by-sa/2.0/fr/).
- Music: "Cavern of Time" by Butterfly Tea, CC BY-NC-ND, see
  [web/README.md](web/README.md).

## Derivated projects

If you want to make a derivated project with OpenAlchemist code or graphs, you
can do it. But a message from you to show us your project will be appreciated
(we're curious :)).
