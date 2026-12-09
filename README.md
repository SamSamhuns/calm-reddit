# Calm Reddit

![Reddit home page with extension](static/images/home_page.jpg)

Makes Reddit less addictive without blocking it, unless you ask it to.

## What it does

On by default:

- **Pages instead of infinite scroll:** 10 posts, then a "Next page" button. From page 3 on, the button unlocks after a random 3 to 6 seconds.
- **No recommendations:** suggested posts on Home, sidebars, "More posts you may like", trending searches, and the Popular / Explore / All links. Those feeds still open (paginated) if you go there on purpose; to keep them out, use **Block pages**.
- **No feed bait:** posts from about 100 subreddits that fill the top of Home and r/popular with posts made for a quick reaction are left out of your feeds (Home, Popular, All, and other subreddits). These are viral clips and pictures, memes, fails and shock, rage bait and dunking, drama stories, and endless questions and trivia, for example r/funny, r/pics, r/WTF, r/mildlyinfuriating, r/AskReddit and r/todayilearned. Their pages are blocked too; a post you open from a link still works. The full list is in `src/feedbait.js`, and under **See all** in the popup. A subreddit on your allow list is never hidden or blocked as feed bait.
- **No numbers:** vote scores, comment counts and awards are hidden.
- **No ads:** promoted posts and ad slots are hidden.
- **Calmer media:** images and videos in feeds are blurred until you hover over them, and nothing autoplays.
- **Comments on demand:** post pages open with comments tucked behind a "Show comments" button.
- **A pause on the way in:** when you arrive after 15+ minutes away, a screen asks what you came for. It stays for a random 8 to 16 seconds, and sometimes asks you to solve a quick sum first, so you can't just wait it out by habit. What you write stays in the corner as a reminder, with how long you have been on Reddit. During a long visit, the screen comes back after a random 15 to 25 minutes to ask if you are still on task. The popup lists your last 1000 reasons. They stay on this device and are not synced.
- **Turning any protection off** in the popup makes you wait a random 8 to 16 seconds first.

Optional, in the popup:

- **Grayscale.**
- **Also hide:** sidebars, the Reddit logo, video & GIF posts.
- **Block pages:** Home feed, Popular & All, Explore, search results, subreddit feeds, other people's profiles, notifications. A blocked page shows a short note instead. Posts you open from a link still work.
- **Subreddit list:** allow only the subreddits you list, or block the ones you list. Blocked subreddits are also left out of your feeds.

## Install (Chrome, Edge, Brave, Arc)

1. Put this folder somewhere permanent, e.g. `Documents/calm-reddit`. Chrome runs the extension from that folder, so don't delete or move it afterwards.
2. Open `chrome://extensions` and switch on **Developer mode** (top right).
3. Click **Load unpacked** and choose the `calm-reddit` folder (the one containing `manifest.json`).
4. On the Calm Reddit card click **Details** and switch on **Allow in Incognito**. Chrome turns extensions off in Incognito unless you do this.
5. Pin it from the puzzle-piece menu so you can open its settings.

## Install (Safari on Mac, iPhone, iPad)

Safari 18 or later. Safari runs extensions only inside an app, so you build a small app with Xcode.

1. Install Xcode and Node.js. In this folder, run `npm run build`. This writes the Safari version to `dist/safari`.
2. Open `safari/Calm Reddit/Calm Reddit.xcodeproj` in Xcode.
3. **Mac:** select the **Calm Reddit (macOS)** scheme and click Run. Then, in Safari:
   - **Settings › Advanced:** tick **Show features for web developers**.
   - **Settings › Developer:** tick **Allow unsigned extensions**. Safari forgets this when it quits. Signing the app with your Apple developer team in Xcode (**Signing & Capabilities**) removes this step.
   - **Settings › Extensions:** turn on Calm Reddit and tick **Allow in Private Browsing**.
4. **iPhone or iPad:** select the **Calm Reddit (iOS)** scheme and a simulator or your device, then click Run. A real device needs an Apple Developer Program membership. On the device, open **Settings › Apps › Safari › Extensions › Calm Reddit**, turn it on, and switch on **Allow in Private Browsing**.
5. Open reddit.com, open Calm Reddit from the toolbar (Mac) or the page menu in the address bar (iPhone, iPad), and choose **Always Allow on This Website**. Safari does not let an extension change a website until you do this.

For a quick test on a Mac without Xcode, use **Safari › Settings › Developer › Add Temporary Extension…** and select `dist/safari`. Safari removes it after 24 hours or when it quits.

## Updating

**Chrome:** replace the files in the same folder (this keeps your settings and the Incognito permission), press the reload arrow on the Calm Reddit card in `chrome://extensions`, then refresh any open Reddit tabs.

**Safari:** run `npm run build`, click Run in Xcode again, then refresh any open Reddit tabs.

## If something slips through

When the Calm Reddit icon shows **!**, Reddit has changed that page, and some protections may not work there until Calm Reddit is updated. The popup names them.

Reddit changes its page structure from time to time. Open a Reddit tab where the problem shows, click the Calm Reddit icon, then **Copy diagnostics** at the bottom of the popup and send the result to whoever maintains your copy. It contains your Calm Reddit settings (including your subreddit list) and page-structure details (element names and counts, and the landmarks it found), but no post titles, usernames or past reasons. It's only copied to your clipboard; nothing is sent anywhere.

## Development

Plain JavaScript. Chrome loads the files as they are. `npm run build` copies the same files into `dist/chrome` and `dist/safari`. The only difference is the manifest: `scripts/build.js` changes it for each browser.

The Xcode project in `safari/` wraps `dist/safari` in a Mac and iOS app. It refers to the `dist/safari` folders, so new files there are included without changes in Xcode. It was made once with `xcrun safari-web-extension-packager dist/safari --project-location safari --app-name "Calm Reddit" --bundle-identifier com.calmreddit.CalmReddit --swift`. Use your own bundle identifier before you publish to the App Store.

The popup and the welcome page show Chrome or Safari wording from `data-browser="chrome|safari"` on their elements.

| File | Runs in | Job |
| --- | --- | --- |
| `src/settings.js` | content script, popup, welcome page | `CALM_DEFAULTS` (every setting and its default) and `CALM_FEATURES` (setting → token on `<html>`) |
| `src/feedbait.js` | content script, popup | `CALM_FEED_BAIT`: the feed-bait subreddits, by kind |
| `src/blocking.js` | content script, popup | Pure rules about Reddit's addresses: page types, subreddits, post ids, links to one comment, which pages are blocked. Also parses the subreddit list, and decides which subreddits' posts are left out of feeds |
| `src/bridge.js` | content script (isolated world) | Mirrors settings onto `<html data-calm-*>`, including the subreddits to leave out of feeds (`data-calm-hide-subs`), pause screen (on arrival and as a check-in during a visit), intention reminder with the time on Reddit, history of your reasons, blocked-page screen. Writes what the address means on `<html data-calm-address>` for `page.js` |
| `src/page.js` | Reddit's own JS world (`"world": "MAIN"`) | Pagination, shadow-DOM styles, autoplay blocking, flagging recommended / video / feed-bait posts, comments gate, landmarks. Every Reddit name it uses is in its `REDDIT` block |
| `src/calm.css` | injected before Reddit renders | Everything that can be done with CSS, keyed off the `<html>` attributes |
| `src/background.js` | service worker | Opens the welcome page on install, closes a tab when asked, and shows **!** on the toolbar icon for a tab with a missing landmark |
| `popup/` | toolbar popup | Settings UI; every `input`/`select` with a `data-key` is wired automatically. Also lists your past reasons, and the protections that may not work on the open tab |
| `scripts/build.js` | Node, `npm run build` | Writes `dist/chrome` and `dist/safari` with each browser's manifest changes |
| `safari/` | Xcode | Mac and iOS app that carries the Safari extension |

Settings flow: popup → `chrome.storage.sync` → `bridge.js` → `<html data-calm-off="…" data-calm-on="…">` → `calm.css` and `page.js`.
Visit data (last time on Reddit, the current reason, the history of reasons) is in `chrome.storage.local`, so it stays on each device.
Protections (default on) are listed in `data-calm-off` while turned off, so they apply before settings load. Opt-in extras are listed in `data-calm-on` while turned on.

### Adding a setting

1. Add it with its default to `CALM_DEFAULTS` in `src/settings.js`.
2. If CSS or `page.js` needs to know about it, add a `[key, token]` pair to `CALM_FEATURES` and use `html[data-calm-off~="token"]` (default-on) or `html[data-calm-on~="token"]` (opt-in).
3. Add a checkbox or select with `data-key="yourKey"` to `popup/popup.html`. Unticking asks for the cool-down unless the checkbox has `data-instant`.
4. For a new blocked page, add the rule to `calmBlockReason` in `src/blocking.js` and a case to `tests/unit/blocking.spec.js`.
5. Bump `version` in `manifest.json` and `package.json`.

### Keeping up with Reddit

Reddit changes its pages often, so Calm Reddit needs updates. These rules keep each update small:

- **Use the most stable signal:** the page address first, then Reddit's component names and their attributes, then ARIA labels and visible text, then ids, then classes. Never the position on the page or generated class names. Text is matched in English only, so use it last.
- **Keep each kind of Reddit knowledge in one place:**
  - Addresses (page types, post ids, links to one comment): `src/blocking.js`. Chrome loads a file into one world only, so `page.js` gets the answers from `bridge.js`, on `<html data-calm-address>`.
  - What CSS hides: `src/calm.css`. Keep it a static file: the browser injects it before the first paint, and Reddit's scripts cannot remove it.
  - What the scripts look for: the `REDDIT` block at the top of `src/page.js`. Names that CSS also uses are in both files. `bridge.js` uses one more name, to find your own profile.
- **Fail open:** when a name stops matching, the protection does nothing, and Reddit keeps working. Never hide content on a guess.
- **Landmarks:** `LANDMARKS` in `src/page.js` lists what the protections need to find. A landmark counts as missing only when a general signal shows that the page has the thing (for example, links to posts) but the names no longer find it. Then the toolbar icon shows **!**, the popup names the protections that may not work, and the diagnostics show the landmarks.

When Reddit changes something:

1. Run `npm run test:live`. The landmarks test names the landmark that Reddit changed, and the other live tests show which protection broke.
2. Open that page in Chrome and find the new name with DevTools. **Copy diagnostics** shows how the feed is built.
3. Change the name in the `REDDIT` block in `src/page.js`, and in `src/calm.css` if CSS uses it too. For a new landmark, add it to `LANDMARKS` and to `tests/e2e/landmarks.spec.js`.
4. Run `npm test` and `npm run test:live`, then bump the patch version in `manifest.json`, `package.json` and `package-lock.json`.

### Tests

```sh
npm install
npx playwright install chromium
npm run test:unit   # URL rules, offline, under a second
npm run test:e2e    # the extension in a headless Chromium, offline (~20 s)
npm test            # both
npm run test:live   # live reddit.com in a Chromium window (a few minutes)
```

The end-to-end tests (`tests/e2e/`) give every reddit.com address a small stub page (`tests/fixtures.js`). The content scripts run on it as on the real site, so the pause screen, blocked pages and the popup are tested without a window and without network access. Stub pages shaped like Reddit's test the landmarks.

The live tests (`tests/live/`) check what needs Reddit's real pages: the landmarks, pagination, hidden recommendations, counts, ads and media, and the comments gate. `npm test` leaves them out. They open a real Chromium window, because Reddit answers headless browsers with a "Prove your humanity" page. They need network access, and because they run against the live site, a Reddit redesign can break them. When that happens, look at the failure's trace (`npx playwright show-trace test-results/…/trace.zip`) and the popup's diagnostics.
