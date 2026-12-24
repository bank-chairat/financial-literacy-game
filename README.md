# Broad Street

A game about money and life, played on a real 3D map of Philadelphia.

You play Maya, 22, who studies electrical engineering at Drexel. You make six choices between 2027 and 2042, and each one pulls money, life and safety in different directions. Friends, jobs and bills come back years later because of what you chose.

![2029: the city turns blue after a choice, and deeper blue means more money](docs/broad-street.png)

## Play it

Open `demo/index.html` in a browser. Nothing to install, no account, and nothing leaves your computer. It needs a browser with 3D graphics turned on.

## How it works

- Every choice is tried in 1,000 futures. Each future has its own luck, month by month until 2042: how stocks move, what breaks and what it costs. The luck stays the same whichever option you pick, so what changes in the city comes from your choice.
- The 1,000 tallest buildings each stand for one future. Deeper blue means more money. At the end one future is picked, and its building stays lit.
- Six of eleven scenes come up in each life. What you chose decides what comes back, who walks with Maya and what she carries.
- The score is out of 100: half for the likely money, the rest for life and safety. It scores your choices, not your luck.

The amounts are in today's money and simplified, with rounded pay, taxes and returns. It is a game, not financial advice.

## Work on it

You need Node 22 or newer.

```bash
npm install
npm test
npm run build
```

`npm run build` writes the whole game into one file, `demo/index.html`.

| File | What is in it |
| --- | --- |
| `src/life.js` | The rules: money, luck, scenes, what comes back, the score. No screen code. |
| `src/city.js` | The 3D city, the colors and the camera, with three.js |
| `src/people.jsx` | Maya, her friends and the small scene at each stop |
| `src/app.jsx` | The screens and the order things happen in |
| `src/center.json` | The map: about 20,000 building outlines with heights, blocks, parks, rivers and stations |
| `tests/life.test.js` | Checks the money, that thinking ahead scores better than one-sided or random play, and that 6,000 random lives never contradict themselves |

## Where it came from

The first version was BrotherlyFunds AI, built in 48 hours at [Philly Codefest 2026](https://drexel.edu/cci/stories/hundreds-of-coders-build-ai-tools-for-community-impact-at-drexel-sciss-philly-codefest-2026) by [Parth Vaswani](https://www.linkedin.com/in/parth-vaswani/), [John Burkhardt](https://www.linkedin.com/in/john-burkhardt-773392312/) and me. I built the app. It used Next.js and the Claude API, and it is still here under the tag `v1`. This version, from December 2026, is a rebuild with no server and no AI.

## Map data

- Building outlines, heights and years: City of Philadelphia, through [OpenDataPhilly](https://opendataphilly.org/datasets/building-footprints/). I read them from the copy in [philadelphia-by-building](https://github.com/fizikci0147/philadelphia-by-building) and corrected a few heights that were clearly wrong.
- Rivers and parks: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, through Overture Maps, under the Open Database License (ODbL).
- Stations: SEPTA's public schedule data.
- The famous towers, City Hall, the bridges and the trees are shaped by hand. Wall colors are mostly a guess from each building's age and height.
