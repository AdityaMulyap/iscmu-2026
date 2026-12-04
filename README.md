# ISCMU website

The website of Indonesian Students at Carnegie Mellon University (ISCMU).

Website: https://adityamulyap.github.io/iscmu-guide/

## Pages

| Page | What it is |
|---|---|
| `index.html` | Home |
| `about.html` | Vision, programs and the 2026 board |
| `events.html` | 2026 events, one gallery per event |
| `guide.html` | ISCMU Guide for incoming students, with the table of contents |
| `travel.html`, `housing.html`, `money.html`, `academic.html`, `family.html`, `fun.html`, `safety.html` | Guide chapters 01 to 07 |
| `living.html` | Living in Pittsburgh |

## Changing a page

Do not edit the `.html` files in this folder. They are built.

1. Edit the page in `src/pages/`. The header and footer are in `src/partials/`.
2. Run `python3 tools/build.py`.
3. Open the page in a browser to check it.

The lines at the top of each page in `src/pages/` set its title, the menu item to mark, the skyline at the bottom (`strip`) and the batik pattern (`batik`).

## Where things are

- `css/site.css` and `js/site.js`: every page. `css/guide.css` and `js/guide.js`: the guide pages.
- `img/events/`: event photos. `img/board/`: board portraits. `img/batik/`: batik patterns.
- `src/art/`: the skylines with the becak, andong and delman.

## How the guide works

- The reader picks a program, an arrival date and where they will live. The guide pages change to match.
- Ticks and choices are saved in the reader's own browser. Nothing is sent anywhere.
- The CMU dates are for the 2026 to 2027 year. Update the `EVENTS` list in `js/guide.js` for a new year.

## Updating the website

The website is served by GitHub Pages from the `main` branch of this repository. Any change pushed to `main` shows up on the website in about a minute.
