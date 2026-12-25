# Team-Game-Box.github.io

The guide to [Team Game Box](https://tgb.kovalev.app) (TGB), published at <https://team-game-box.github.io/>.

It is a short map of what the platform can do: you pick what you want (make a game, hand it to an AI agent, rooms, storage, leaderboards, avatars, the catalog) and follow the route to the right docs page, with a small code example where it helps.

English is at `/`, Russian at `/ru/`.

## How it is made

Plain HTML and CSS with a little JavaScript. The site has no build step, no dependencies, no analytics and no request to any other site.

| Path | What |
|---|---|
| `index.html`, `ru/index.html` | The two pages. They have the same structure: change one, change the other |
| `404.html` | Not-found page (uses absolute paths, because it is served at any depth) |
| `assets/style.css` | Styles, light and dark themes |
| `assets/app.js` | Theme switch, Copy buttons, the "where are you starting from" route |
| `tools/highlight.mjs` | Colours the code blocks inside the HTML. Run it after editing one (the command is at the top of the file) |
| `assets/icon.svg`, `assets/og*.png` | Logo and the share images |

Preview it locally:

```sh
python3 -m http.server 8000
```

## Rules for the content

- Facts come from the TGB documentation and code. Code examples are checked against the current SDK (0.2.0).
- Only public things: public repositories and public pages. No made-up numbers, logos or reviews.
- Links to the docs go to `tgb.kovalev.app`. Check that they still answer after docs move.

GitHub Pages serves this repository from the `main` branch root; `.nojekyll` turns off Jekyll.

## License

The code is under the MIT license (see `LICENSE`).
