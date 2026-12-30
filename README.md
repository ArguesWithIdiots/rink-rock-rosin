# Rink, Rock, and Rosin

I built this brain game for a relative whose cognition is declining. He told me that playing with Play-Doh with his granddaughter felt like exercise for his mind. That stuck with me.

I wanted to give him something he'd actually look forward to doing. He loves hockey, Bach and classic rock, so he can figure out a passing play, test his ear or see how much he remembers about Led Zeppelin. There's a clay studio for days when he just wants to make something.

## Put it on your phone

This is a progressive web app. You can host your own copy without buying a domain. The steps below use Cloudflare Workers, which gives you an HTTPS address on `workers.dev`. Anyone with the link can open the game. Each browser keeps its own progress.

### Publish your copy

1. Download or clone this repository. Install Node.js 24 with npm and create a Cloudflare account.
2. Open a terminal in the folder containing `package.json`. Run these commands in order.

   ```sh
   npm ci
   npm run build
   npx wrangler login
   npx wrangler deploy
   ```

3. Approve the login in your browser. If Cloudflare asks you to choose a `workers.dev` subdomain, follow the prompts. Copy the HTTPS link printed by the deploy command and send it to your phone.

The included [Wrangler configuration](wrangler.jsonc) publishes only the files in `dist/` to your account. If you already have a Worker called `rink-rock-rosin`, change the name in the config before deploying. For another static host, upload the contents of `dist/` to the root of an HTTPS site. The app expects `/sw.js` at the root.

### Install it

- **iPhone or iPad** — Open your link in Safari. Tap the square with the upward arrow, or tap **•••** and then **Share**. Scroll down to **Add to Home Screen**, switch on **Open as Web App** if offered and tap **Add**.
- **Android** — Open the link in Chrome. Tap **⋮ → Add to Home screen → Install**. If the menu offers **Install app** directly, use that. A shortcut opens a browser tab.

Open the new icon while online. Scroll to the bottom of the game and wait for **✓ Ready offline**. Close the app, switch on airplane mode and reopen it from the icon. Try a puzzle. If setup fails, reconnect and tap **Retry offline setup**. The message below the button gives the error.

Start playing from the icon. Safari and the installed app can have separate saves. To move progress between devices or addresses, use **Settings → Backup & recovery → Save backup file** and **Restore from file**. The static site supports file backups. The optional desktop receiver needs [additional setup](BACKUPS.md).

For updates, repeat the build and deploy commands using the same address. Choose **Update now** on the game’s home screen when it appears.

## Things to try

- **Daily goal** awards one point per finished grid, solved hockey play, completed logic puzzle, saved creation or four distinct correct trivia answers. The five-point goal resets at local midnight. The total remains on the device. Tap Total for the music shop. The two additional Sound tracks unlock at 25 and 50 points. Hints are free. Mute the bell and slapshot in Settings. Still motion also disables the shake and vibration.

- **Power play** has 36 setups. Move the puck to two, three or four different receivers. The defense shifts toward each receiver. The final pass must cross the middle and leave a clear shot. Choose setup jumps straight to any difficulty. Try setup 25 for four passes.
- **Word circle** has 120 connected grids of ten words each. A fixed wheel of five or six letters makes every answer in a grid. Solve in any order. Skip moves the highlight and Shuffle rearranges the same letters. Extra English words of three or more letters count once per puzzle. Regenerate the grids and filtered offline dictionary with `python3 content/make-words.py` after installing dependencies. The word list comes from an-array-of-english-words (see public/dictionary-license.txt). Swipe through the letters of a word and release, or tap tiles and press Enter. Each tile can be used once per word. Hint reveals a letter. The library keeps each grid’s progress independently.
- **Power play → Practice** offers the original 12 diagrams. Choose a play to go directly to Set up a shot or Read both lanes. Solid lines show passes and dashes show shots.
- **Shootout logic** asks you to order four, five or six players from a set of clues. Tap the names in sequence. Tap a filled position to remove it. Check order tests each clue. Hint identifies the first position that needs attention. Each puzzle has one solution.
- **Hockey trivia** includes 90 questions in seven historical periods plus trophies and scoresheet math.
- **Composer trivia** branches by era into 48 individual composers and 392 questions about their lives and music. Each composer remembers the last card and viewed notes independently. Choose Just browse to read the notes directly.
- **Bach’s violin** has 18 program cards, including all six unaccompanied works and the Double Concerto. Choose a card to jump straight to the new questions. **Classical trivia** has 36 questions on music, repertoire, instruments and form.
- **Open studio** starts with a mound. Turn it with Left and Right or cycle through the three viewing angles. A depth buffer maps touches onto the projected clay surface. Knead near an edge and pull outward. Press spreads material, Pinch gathers it and Smooth blends seams. Add builds up a coil. Each stroke acts only under one finger. Keep relief saves your work in My collection. If you have an unfinished earlier relief, choose Keep it and try the new clay to preserve it and switch tools.
- **Classical → Violin relief** retains the guided project, eight variations and up to 48 impressions.
- **Classic Rock** covers 1965–1979 with 128 questions across 14 artist sets, 60 questions grouped by year and 12 electric guitar questions. Guitar studio saves combinations of finishes, pickguards, fret markers and details. Open a saved guitar in My collection to edit a copy.
- **Ear training** pauses background music and plays individual piano notes in either the middle (Classical) or lower (Classic Rock) register. Practice with the reference keys, then identify one to four notes in order. A perfect set of four earns a point. Leaving the activity ends the exercise.
- **Music shop** offers six [public-domain piano pieces](content/piano.md) and three original rock instrumentals with free previews. Purchases cost 5, 10 or 15 game points. Buying reduces the available balance while leaving daily and lifetime progress intact. My music lists purchases and lifetime rewards.
- **Play music** plays the selected track and defaults to a 96-second instrumental generated with Sound. The local MP3 has a lower playback level and fades at the ends. Music stops on Pause or when the page is hidden. It never starts on its own.

If you already have the first version open, return Home and select Update now when offered. Reopen the same address to retain your progress.

## Home Wi-Fi preview

After building, run `node deploy/home-preview.mjs 192.168.1.123` using your computer’s LAN address in place of the example. Open `http://192.168.1.123:4173/` on the same home network. Refresh after a rebuild. This HTTP preview needs a live connection to the computer.

## Local development

Use Node 22.18 or newer with npm. From this directory run the following commands.

```sh
npm ci
npx playwright install chromium --only-shell
node content/check-content.mjs
npm run check
npm test
npm run build
npm run test:e2e
npm run preview -- --host 127.0.0.1 --strictPort
```

Open [the production preview](http://127.0.0.1:4173/). Playwright starts its own preview if needed and writes mobile screenshots under `test-results/`. Use `npm run dev` for editing. Only production builds register the offline worker. Use a separate browser profile for clean-install testing to protect your progress.

The game runs on TypeScript and Vite. The service worker caches the game and its audio. The shootout generator in `src/game/extra.ts` checks every possible lineup to make sure there’s only one solution.

## Saves and offline behavior

IndexedDB holds one versioned record per browser profile and origin. Each committed change writes a new revision atomically. If another window has saved a newer revision, return to that window or reload to use its version. Reloading discards unsaved changes. Retry handles transient failures. Temporary play lasts only for this page session. An unsupported record is left untouched.

A first launch needs a connection. Readiness checks for a controlling worker and the current build's cached files. If setup fails, reconnect and retry. Settings also lets you check readiness. A downloaded update can be applied from Home. Let the page reload before opening another activity.

Removing the app, clearing website data, low storage or changing origin can lose access to progress. Use **Settings → Backup & recovery** to save a file or request a desktop backup with **Back up now**. See [backup and recovery](BACKUPS.md) for setup and restoring on another device.

## Reading behind the questions

See also the [composer biography reading list](content/sources.md).

The hockey sets draw on [NHL history](https://www.nhl.com/history/a-brief-history-of-the-league), [Stanley Cup champions](https://www.nhl.com/news/nhl-stanley-cup-champions-winners-complete-list-287705398), [NHL expansion history](https://www.nhl.com/news/nhl-expansion-history-281005106), [awards](https://www.nhl.com/history/nhl-awards-trophies), [the Summit Series](https://www.nhl.com/news/this-date-in-nhl-history-september-28-282144648) and [Orr’s 1970 overtime goal](https://www.nhl.com/news/this-date-in-nhl-history-may-10-280578856).

The composer paths include works described by the [Metropolitan Opera](https://www.metopera.org/user-information/nightly-met-opera-streams/week-34/opera-history-tour-guide/) and the [Chamber Music Society](https://www.chambermusicsociety.org/about-the-music/composers/fanny-mendelssohn). For the violin cards, see the Netherlands Bach Society on [BWV 1003](https://www.bachvereniging.nl/en/bwv/bwv-1003), [BWV 1005](https://www.bachvereniging.nl/en/bwv/bwv-1005) and [BWV 1043](https://www.bachvereniging.nl/en/bwv/bwv-1043).

For music, see the Netherlands Bach Society notes on [BWV 1002](https://www.bachvereniging.nl/en/bwv/bwv-1002) and [BWV 1048](https://www.bachvereniging.nl/en/bwv/bwv-1048), the Philharmonia’s [double bass guide](https://philharmonia.co.uk/resources/instruments/double-bass/) and the Chamber Music Society’s [Trout Quintet listing](https://www.chambermusicsociety.org/cms-on-screen/digital-archive/2015/schubert-quintet-in-a-major-for-piano-violin-viola-cello-and-bass-d-667-op-114-trout). The game makes no requests to these sites.

## Physical iPhone checklist

- [ ] Try Play music online and offline. Check volume and the repeat transition. Verify that leaving the app or taking a call silences it until you explicitly resume.
- [ ] Try Open studio with one finger, a pull at the rim, a press and a pinch, Undo and Redo. Save, close and reopen the relief in My collection.
- [ ] Start a shootout, leave halfway through and check the order after returning.


- [ ] Launch from the icon, close completely, switch to airplane mode and reopen. Finish one of each activity and verify the collection after another cold launch.
- [ ] Use VoiceOver to hear the rink description, labels, selected choices, step changes and save feedback. Check focus order, Reduce Motion, zoom, larger text, contrast, landscape and either hand.
- [ ] Tap an instrument and exposed clay, cancel a touch, undo, smooth and undo again. Check that switching choices preserves impressions.
- [ ] Lock and unlock, interrupt with a phone call and return the next day. Check all three drafts and display settings.
- [ ] With a draft active, reconnect to a newer approved build. Apply the update at Home and verify saved work online and offline.
- [ ] Confirm the player can independently choose, stop and resume. Ask which activity they would open again.


See the [replayability roadmap](ROADMAP.md) for proposed future work.
