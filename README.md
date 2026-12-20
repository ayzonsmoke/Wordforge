[![Wordforge — play the game](banner.webp)](https://ayzonsmoke.github.io/Wordforge/)

# Wordforge

**[Play Wordforge](https://ayzonsmoke.github.io/Wordforge/)** · A pixel-art word roguelike with five classes, 42 relics and a daily global leaderboard.

## Offline play

Open [index.html](index.html) to play offline in a desktop or mobile browser. Extract the ZIP first and keep the files together. No build, network connection or installation is needed. The same browser and address retain progress. Moving to another address, browser or server starts a separate save.

## Your first round

Choose **Adventure** for the campaign. The Scholar reveals a starting tile on each word. The Blacksmith earns extra coins. Click the portrait to inspect your class. Changing class restarts the selected run.

Type a five-letter word and press Enter, or tap the on-screen keys. Green means an exact match. Gold means a match elsewhere. Dark means no spare copy. Use the faint hint letters as guides. They can be typed over. Open the multiplier for scoring rules.

Try **QUEEN** to light up three combos at once. It has a double letter, adjacent vowels and a rare letter. In Endless and Adventure, an earlier guess that discovers a matching letter banks 0.15× for each new combo type. The answer itself adds 0.5× per type. Fast solves earn more points. Tempering a letter in the Forge permanently increases its contribution to solved words.

## Modes

- **Endless** gives uninterrupted puzzles and run relics. Losing clears run bonuses when you restart. Your wallet and permanent upgrades stay.
- **Adventure** has 25 stages in five chapters. Follow the highlighted forks, trade at the merchant, take an elite fight or collect crystals from vaults. Every fifth stage brings a boss. Click the stage name for the map and rules. The final battle spans three words with a shared ability supply. Endless and Adventure keep separate runs.
- **Daily** gives six attempts without abilities, relics or class bonuses. It resets at midnight UTC. Share the result grid without revealing the answer. Submit a name to appear on daily and monthly boards. Offline results stay on the device. Players on the same server share one puzzle and scoreboard. Offline and hosted puzzles use separate schedules.

## Progression

- **Forge** spends coins on 26 letters and tools. Spend crystals on the Prospector, Runesmith or Seer branches. Each has three permanent ranks.
- **Relics** last for the run. View active effects in the side panel. The collection records every relic you have taken. Boss drafts guarantee a legendary choice while any remain.
- **Quests** reward crystals. Complete seven daily solves in one calendar month for the seasonal bonus.
- **Collection** contains your profile, trophies, relic album and cosmetics. Use J, Q, X and Z in valid guesses outside Daily to collect them. Beat a boss for the Sky landscape and finish Adventure for Sunfire tiles.
- **Prestige** becomes available after five wins. It clears both runs, coins and the current win counter. You keep letter levels, tools, crystals, skills, collections and records. Each prestige adds 0.25×, awards 25 crystals and increases the next goal by two wins. It also unlocks Masterwork.
- **Settings** controls music, effects, ambience, motion and weather. Sound begins on interaction. Cycle alternates the original valley between night and dawn. The travelling smith appears on wide screens with animation enabled.

## Live leaderboards

GitHub Pages serves the browser game. A Cloudflare Worker with D1 runs the global daily challenge. It validates each guess, withholds the answer until the round ends, and computes the result. Daily and monthly rankings show the top 100 submitted entries. Only submit a public nickname. The service stores your browser-generated player ID, date, guesses, submitted name and calculated result. Clearing browser storage starts a new identity. This is a casual leaderboard without verified accounts.

The Worker source and schema are in [leaderboard](leaderboard/). For a separate deployment, bind a D1 database as DB, apply the migration, build the Worker and change the origin and endpoint in the source.

## Local leaderboard server

Use Node.js 24 or newer. From this folder run:

    node server.js

Open [the local game](http://127.0.0.1:3000). Stop the process with Ctrl+C. The server uses built-in Node modules and SQLite. This is a local server by default. For a shared deployment, run one instance on a Node host with persistent storage, set HOST and PORT for the host, put it behind HTTPS and set SECURE_COOKIE=1. Set WORDFORGE_DB to a writable persistent database path. It defaults to scores.sqlite alongside server.js. Static hosting alone cannot run shared rankings.

The server selects a daily word once and stores it. Guesses and scores are checked server-side. A browser cookie identifies a player, and repeated submissions from the same player do not add entries. The board shows up to 100 players. Monthly scores sum submissions by browser ID, using the latest submitted name. Stored data includes the anonymous ID, guesses, date and submitted results. The local profile and progression remain in the browser. Clearing cookies or switching browsers can create another identity. This is casual competition without authenticated accounts.

## Tests

Run the rules and server suite with no extra packages:

    node --test test.js

The optional browser suite uses Playwright and installed Edge. From an extracted copy run:

    npm install --no-save playwright
    node browser-check.cjs

Set BROWSER_CHANNEL to chrome to use installed Chrome. The suite uses disposable browser contexts and an in-memory scoreboard. It checks eleven viewport sizes and automates correct answers to verify the entire campaign and final boss, prestige, upgrades and score sharing between sessions.

## Credits

Original backgrounds, portraits and relic art were made with OpenAI image generation. The smith, particles, interface sprites and synthesized soundtrack run locally. English guesses use an-array-of-english-words. The curated answer pool includes entries selected from popular-english-words. Jersey 10, Nunito and Lucide are bundled locally. See [licenses.txt](licenses.txt).
