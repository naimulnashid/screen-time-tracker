# Progress

> **Retired 2026-12-26**, replaced by
> [Screen Time, the native app](https://github.com/naimulnashid/screen-time-native).
> This is the log as it stood.

Working notes. The maintainer keeps the orientation doc privately; this is the
running log.

## Now

**Phase 0 complete. Phase 1a (Windows) complete and it came back negative.**

- [x] **Windows probe.** SRUM's `AppTimelineProvider` IS populated - and is not
      screen time. `DurationMs` is process presence: 79.5x over wall-clock
      budget, 439 rows concurrent, and `svchost.exe` on top with 5,626 hours.
      Retention is 7 days. **Phase 3 becomes a foreground-window sampler**,
      which needs no elevation - a better position than we expected to be in.
- [x] **Phone on USB.** Connected 2026-08-31. Capture and analysis both run.

## Phase 1 - what has to be answered

### Android - MEASURED 2026-08-31

- [x] Retention of the daily rollup: **10 daily files, ~10 days.** Weekly 4,
      monthly 6, yearly 2. Per-day resolution is gone after ten days, so the
      collector must run well inside that. 6-hourly is ample.
- [~] Retention of `queryEvents`: **dumpsys shows only 24 h**, but that is a
      property of the DUMP, not the API. Must be measured from the APK in
      Phase 2 - it decides whether events can be the primary store.
- [x] Does `totalTimeUsed` accrue with the screen off? **Not measurably here.**
      0.94x of screen-on; `totalTimeVisible` only 1.0%
      higher. Re-check if the device or Android version changes.
- [x] Agreement with Digital Wellbeing. **Run, and it caught two bugs.**
      We read over five times the phone's figure (rolling window vs calendar
      day), then a quarter too little (in-flight session discarded). Both fixed; the figures now
      reconcile. This is the only external check the project has - re-run it
      after any change to the event reconstruction.
- [x] Per-app sum vs screen-on: **0.76x - it UNDERSHOOTS**, which corrects the
      assumption written into the design notes during Phase 0. The overshoot risk is
      `totalTimeFS` (2.07x screen-on), not overlapping apps.
- [x] Which packages are not "apps": the launcher accrues 57m across 355
      sessions, and `com.niksatyr.volumecontroller` reports 16h18m of
      foreground-SERVICE time with zero foreground time.

### Windows - CLOSED 2026-08-31

- [x] Is `AppTimelineProvider` populated on Windows 11 build 26200? **Yes** -
      46,243 rows, 522 apps, 6.7 days retained.
- [x] Units of `InFocusDuration`? **The column does not exist.** SrumECmd
      2026.5.0 emits 12 columns and the only duration is `DurationMs`.
- [x] Is `DurationMs` usable as screen time? **No.** Four independent tests
      agree: sum 12,792 h in a 160.9 h window (79.5x), peak concurrency 439,
      union coverage 43%, and the top app by a factor of 40 is `svchost.exe`.
      It measures per-process presence.
- [x] Decision: **foreground-window sampler**, unelevated. Do NOT chase
      `InFocusDuration` through a custom ESE parser - 7-day retention makes
      even a perfect read fragile, and the sibling project rejected
      hand-written ESE parsing for good reasons.

Left open for Phase 3, small: does the sampler persist the IN-FLIGHT session,
or only on focus change? That decides whether the app you are looking at right
now shows up before you switch away from it.

## Decisions made

- **Separate repo**, not a section inside Data Usage Tracker. Costs a forked
  copy of the app-identity layer later; keeps one project per domain, matching
  the rest of this machine.
- **Android first.** The permission is already granted on the phone, the API is
  public and documented, and phone screen time is the more interesting number.
  The Windows half is the one with an open question at its foundation.
- **No usage tables until Phase 1 lands.** See CHANGELOG.

## Log

### 2026-10-01 - every page in the README, in full

All ten tour shots and the opener retaken from the demo with
`npm run demo:shots`, each looked at before committing; the tour is shown
open. Fixed on the way: the laptop run history's clipped Backup column.

### 2026-10-01 - exact skeletons

All ten loading screens rebuilt from the pages' own markup and measured in
two tabs at 997px and 1680px: every section matches, apart from table and
run-history lengths, which are data and sit below the first screen.

### 2026-10-01 - run history pager

Ported from the sibling, with the phone's history now filtered in SQL.
Checked on the demo with 318 runs: page 1, page 7 (`1 … 5 6 [7] 8 9 … 13`),
past the end, junk, and the phone still showing its own 8. 10 new
self-tests.

### 2026-10-01 - picking app colours

Ported from the sibling. Tried on the demo: the picker started from
Chrome's brand colour, flagged a half-typed hex, saved; the colour reached
By App and both Overview stacks, survived a rename, and Default colour
brought the brand colour back. A phone app took a colour too. The route
refused a name, an injection, an unknown app or device, and an oversized
body. 21 new self-tests.

### 2026-10-01 - renaming apps

Ported from the sibling. Tried on the demo: renamed in the table, refused a
duplicate (any case), kept the brand colour, reached the Overview callout,
the legend, the detail heading and the tab title, reset from the heading.
The route answered 400 / 404 / 413 / 422 for each bad request, 401 without a
session and 403 from a foreign origin. 22 new self-tests.

### 2026-10-01 - light theme

Ported from the sibling. Checked in the browser on the synthetic demo
(never real data) at 1280px: every page in light, dark unchanged value for
value, `system` following an emulated OS switch live, and the theme script
inside `<head>` before `<body>`. 18 new self-tests recompute the light
accents' contrast.

### 2026-09-04 - brand colours for 14 new logos

106 -> 115 logo files (laptop 35, Nothing 66, Redmi 19). The coverage
self-test caught every newcomer at once, which is what it exists for: a
missing colour falls back to the device accent, so a gap reads as an app that
chose violet rather than as a gap.

Two of the three documented failure modes recurred, which is the useful part
-- they are not quirks of two particular files:

- **MIUI Camera**, `#262a39`: the dark lens body. Largest coloured area of the
  icon, and dark enough that `ensureReadable` lifts it to `#5f626d`, a flat
  grey. Fixed to `#f64786`, the ring's pink -- found only by sampling at the
  file's native 285px, since at 64px the thin ring blurs away entirely.
- **Edge WebView2**, `#66eb6e`: the Edge green-stop failure, verbatim, second
  time. Matched to `microsoftedge`.

Kept and documented rather than fixed: PowerToys Shortcut Guide at `#36c8f6`,
9 from Edge. No second honest reading exists -- the icon is a grey keyboard
with one cyan arrow -- and PowerToys' amber is not a paint in that file.

`systemui` is bare (the two phones' files are byte-identical); every other
Redmi icon is scoped, the laptop's are not, because phones multiply and there
is only ever one laptop.

`settings` had to be pinned with a note: the Redmi's artwork was swapped for a
flatter version at saturation 0.20, under the 0.25 candidate floor, so the
script now proposes nothing for a file that looks unchanged.

### 2026-09-04 - the laptop gets an address that names it

`/windows/zephyrus-g16`, the same shape as `/android/nothing-a001`. The
laptop had kept the bare `/`, `/apps` and `/sync`, and the design notes argued for
that on the grounds that moving it would break bookmarks for no visible gain.
The gain showed up when the sidebar reached three devices: **`/apps` cannot
say whose apps it means.**

The slug is `slugify(deviceLabel())`, so `slugify` moved out of
`android-ingest.ts` into its own `src/lib/slug.ts` -- `config.ts` is
deliberately not `server-only` and could not import a module that reaches
`node:sqlite`.

Nothing persists the laptop's slug, unlike the phones' (a column in
`android_devices`). One machine, nothing to disambiguate, so a rename in
`collector.json` moves the URL along with the heading and the sidebar entry.

Every old address redirects, and **carries the query string**: `redirect()`
does not do that on its own, so a bookmarked `/apps?days=7` would otherwise
have landed on the full range with nothing saying the scope had moved.
`/apps/<key>` passes the key through undecoded -- it is already
percent-encoded, and re-encoding a decoded key doubles the escapes on the `%`
and `/` that keys like `exe:visual studio/setup` genuinely carry.

Verified against the running server rather than reasoned about: all six
redirects land where they should with `?days=7` intact, the three laptop
pages render their own headings, the sidebar and tab hrefs come out scoped,
and the app table's links now read
`/windows/zephyrus-g16/apps/appx%3Aclaude_pzs8sxrjxfjjc`. 16 new self-tests
assert the two page sets have the same shape, so changing one without the
other shows up in a single diff.

### 2026-09-04 - second phone added, and a backup status that lied

- **Xiaomi Redmi Note 9 Pro registered.** Android 12 / SDK 31. No code change:
  `ingestAndroid` writes the device row and derives the slug. Two syncs, 395
  rows, 0 rejected, 389 labels. App-time to screen-on came out at **0.94x and
  0.82x** on the two days with real use -- inside the 0.76-0.87x band measured
  on the Nothing, which reproduces the ratio on different hardware and a
  four-year-older Android.
- **`backup_status: "failed: not an error"`** turned out to be a lost lock
  race, not a failure. Measured: the destination is never at risk, the loser
  fails before writing, and errcode 0 is what node:sqlite prints when SQLite
  set no code. Backups now queue in-process, retry across processes, and report
  `busy` when they still cannot get the file. See CHANGELOG.

### 2026-08-31 - Phase 0

Scaffolded, builds clean, typechecks clean, serves on 7844.

Chased two Windows-specific dead ends worth remembering: `npm --prefix` with a
spaced path mangles through `cmd.exe`, and the obvious workaround - an 8.3
short path - makes Next's file watcher assert and die *after* printing "Ready".
Both are written up in the design notes.

Also confirmed the two dashboards would have shared a session cookie, since
cookies ignore the port. Renamed before it could bite.

### 2026-08-31 - Phase 1a, Windows

Probe run elevated; analysis re-run several times unelevated against the CSVs
it left in TEMP. Changed the probe to keep those CSVs and delete only the 99 MB
snapshot, because the first version deleted everything and every tweak to the
analysis would have cost another elevated VSS run.

Two bugs in my own analysis worth remembering, both caught by output that was
impossible rather than merely surprising:

- Assumed `[Timestamp, EndTime]` was a forward interval. It is not - `EndTime`
  is at or before `Timestamp` - so every interval had negative length, giving
  peak concurrency 0 and NEGATIVE coverage. Now both readings are computed and
  reported, and they agree on the verdict.
- `Math.min(...rows.map(...))` over 46k rows is close enough to V8's argument
  limit to be a future stack overflow. Replaced with a loop.

### 2026-08-31 - Phase 1b, Android

Phone connected mid-session. Capture + characterise first, parse second - the
same split that worked on the Windows side, and it paid off again: the
characterisation pass is what revealed `totalTime=` matches 14 configuration
rows rather than 645 package rows, before any parser depended on it.

Four format traps found and written up. The nastiest is that durations are
rendered `MM:SS` or `HH:MM:SS` depending on magnitude, so field count decides
the unit - a 60x error waiting to happen, in the flattering direction.

Corrected a Phase 0 assumption: per-app time UNDERSHOOTS screen-on rather than
overshooting it. The rule it implies is unchanged (headline from screen-on
events, never SUM over apps) but the reason is the opposite of what was
written, and the real overshoot risk is summing `totalTimeFS`.

### 2026-08-31 - the Digital Wellbeing check earned its keep

Asked for one number off the phone and it invalidated two things I had already
written down as measured.

1. Compared a rolling 24h window against a calendar-day figure: over five
   times the phone's number. Not an error in the data, an error in the question.
2. Then low by a quarter - plausible enough that it would have
   shipped. The cause was discarding the in-flight screen-on session. Found by
   capturing twice seven minutes apart and noticing that screen-on did not move
   while the per-app sum did. A figure that stays still while its components
   change is the tell.

The second one also settles the open Windows-sampler question: the in-flight
session must be counted, clipped to now, or every "today" figure under-reports
until you put the device down.

### 2026-08-31 - Phase 2 begins: schema, ingest, endpoint

Foundation done and verified end to end against the running server; the
reporter APK is the remaining piece.

Writing the schema surfaced a contradiction in something I had already
written down as settled. The design notes said Android event sessions were
"completed, immutable -> INSERT OR IGNORE". That is wrong, and it is the
exact bug the Digital Wellbeing check had just caught: the phone must ship its
IN-FLIGHT session inside the payload, and that span comes back longer next
sync. INSERT OR IGNORE would freeze the first short reading forever.

The rule is not "is the session complete" but "can this row still GROW":

  windows_segments  no   -> INSERT OR IGNORE   (in-flight lives in a heartbeat
                                                file that is never ingested)
  android_daily     yes  -> upsert MAX()
  android_segments  yes  -> upsert MAX()
  android_screen    yes  -> upsert MAX()

Also decided android_screen must be a SEPARATE table from android_segments,
not one table with a kind column like the Windows side. There the kinds are
mutually exclusive so a naive SUM is meaningful; here an app session happens
DURING screen-on, so one table would count the same minutes twice. Two tables
make the double count require an explicit JOIN rather than a forgotten WHERE.

One real bug found by testing rather than reasoning: a sync carrying only
spans erased the device metadata, because the upsert wrote excluded.model etc
unconditionally and a minimal payload sends ''. android_release went "16" ->
"". Now COALESCE(NULLIF(...)) per field, with a test.

### 2026-10-14 - the cloud inbox, and Reporter 1.3

- [x] Shared Supabase function `inbox` now serves both projects
      (`/inbox/screen-time` here), each its own mailbox; tokens registered
      for `screen-time`. Isolation measured live both ways.
- [x] Laptop key in the secrets folder; `INBOX_DRAIN_TOKEN` in `.env.local`.
- [x] Drain runs on the hourly ingest and Sync now; live envelope landed in a
      TEMP database as an `android-inbox` run.
- [x] `Sealer.kt` cross-checked against Node, 25/25.
- [x] Reporter 1.3 (`versionCode 5`): inbox, redesigned screen, token masked.
      Release-signed, lint clean of NewApi.
- [ ] Install 1.3 on the three phones; tap **Set up from the dashboard** at
      home on each.
- [ ] Back up the inbox key off this disk with the release key.
- [x] Published: public `f79dea4`, release `v1.5.0` with
      `ScreenTimeReporter-1.3.apk` (SHA-256 `5630c39b...4f6dabf1`), public CI
      green.

### 2026-10-14 - the app icon turns Android Green

Reporter 1.3.1 (`versionCode 6`): the clock icon's ring is `#3DDC84` on
`#0D3A24`, with green-white hands, replacing the violet. Checked on the
emulator's App info page. Published: public `18864fe`, release `v1.5.1`
with `ScreenTimeReporter-1.3.1.apk` (SHA-256 `ab666537...0c9a2f19`).

### 2026-10-14 - the emulator removed from the live database

While Reporter 1.3 was being tested, the emulator pushed once to the real
dashboard at 15:01, and showed up in the sidebar as a fourth phone, "Google
sdk_gphone16k_x86_64" (180 sessions, 2 screen spans, 261 labels, 1 run). It
was deleted by device id in one transaction, after a safety copy into
scratchDir (`pre-remove-emulator-2026-10-14T09-41-27-985Z.db`); the three
phones' row counts were unchanged and `integrity_check` came back ok. Point
a test emulator at a scratch server, never at 7844.

## Next

- [ ] The reporter APK. It also has to MEASURE queryEvents' real reach, which
      is still the one open question from Phase 1 - dumpsys showed 24h but
      that is a property of the dump, not the API.
- [ ] Android dashboard pages, and the Windows pages, which still do not exist.

### 2026-08-31 - Phases 2 and 4 complete

Android pages landed, closing Phase 2 and fixing a sidebar entry that had been
pointing at a route which did not exist. Loading the page immediately surfaced
a latent bug: node:sqlite returns rows with a NULL PROTOTYPE and React refuses
to pass those from a server component to a client one. It had been invisible
for as long as no phone had reported, because an empty array serialises fine.

Then the reset drill - the first thing in this project to test the claim the
whole project rests on. It failed on its first run, twice over: the CODE had no
copy off the system drive (no git remote, repo on C:), and the SECRETS were
gitignored with no copy anywhere. Either one would have turned a reset into
total loss while the database backup sat there looking healthy.

restore.ps1 was then actually RUN rather than merely written: 9,779 rows
restored and verified, dashboard still reading afterwards.

## Still open

- [ ] **No git remote.** The bundle is a stopgap that has to be re-run by hand
      after commits. A remote would be strictly better.
- [ ] **No dashboard autostart.** The site runs only while a dev server is up,
      while both collectors keep writing. Needs the equivalent of the sibling's
      install-autostart.ps1.
- [ ] Loading skeletons, app detail pages, logos.
- [ ] Monitor-off while UNLOCKED is still undetected on Windows.
- [ ] The `unresolved` UWP flag is stored but nothing surfaces it.

### 2026-08-31 - dashboard autostart

The dashboard now survives this session ending. Three logon/scheduled tasks in
total, all unelevated: Sampler (records), Ingest (stores), Dashboard (serves).

Ordering matters and cost time earlier: the dev server had to be stopped and
.next cleared BEFORE registering, because `next build` against a live
`next dev` replaces chunks the dev server holds open. dashboard-stop.ps1 exists
so that is one command rather than a hunt.

Two PowerShell traps hit while writing it, both the same shape as the em-dash
rule - punctuation that is inert in every other language and load-bearing here:
a backtick in a double-quoted string is an escape, so a markdown-quoted command
printed as a newline; and `>>` writes UTF-16 while Add-Content writes ANSI, so
the log came out in two encodings and tail rendered it as " R e a d y   i n ".

### 2026-09-02 - the gate stops moving you, and Sync now goes in the chrome

Reported as an asymmetry: leaving the tab on the Overview and coming back put
the address bar on `/login`, while the phone's Overview seemed not to. `curl`
settled that half immediately - `/`, `/apps`, `/sync` and
`/android/nothing-a001` all 307 to `/login` when the cookie is absent, so the
code was symmetric and the difference was in how often each page gets reloaded
from cold. The session itself is 30 days and renews daily; what moves the URL
is a browser reload of a discarded tab, not an expiry.

So the fix is not to the auth lifetime but to what the gate DOES. Middleware now
REWRITES the login form over the requested path for a document request, and the
address bar keeps the page you were on. The `?next=` dance falls out entirely:
after a successful login `router.refresh()` re-renders the current URL. The
redirect survives for RSC requests, which want a flight response rather than
HTML - `isDocumentRequest()` reads `sec-fetch-dest`, falls back to `accept`,
and excludes Next's `RSC` header and `_rsc` query first, since a prefetch
carries an HTML `accept` too.

Sync now moved to the top bar at the same time, laptop pages only. It closes a
gap in the DATABASE, and By App and Sync Status were as stale as the Overview
with no button of their own. It leads the right-hand group, to the left of the
range chips: it shares their `chip` styling, so sitting among them it read as a
fourth range.

### 2026-09-02 - subtitles say how fresh the numbers are

Both Overviews now lead with `Latest data <day> - collected <n> ago`. The date
alone could not separate "quiet day" from "the collector died on Tuesday",
which is the confusion the hourly ingest was supposed to end and the page was
still not resolving.

`collectedAgo()` reads the newest **successful** `sync_log` run, never merely
the newest. A failed run collected nothing, and stamping the page with its
timestamp would claim the numbers are fresh at the exact moment they stopped
being - the one lie a freshness line must not tell.

The device name came out of every Android subtitle at the same time: the
sidebar names the phone and the accent colour says it again, so a third copy on
every page was chrome repeating itself. The Android release moved to a Stored
row on Sync Status, beside the `queryEvents` reach it helps explain.

`formatRelative` had been written in Phase 0 and never called. Wiring it up
found it rounding AFTER comparing, so 59.7 minutes printed as "60 min ago" - a
rung it had already left. Six self-tests now hold the boundaries.

### 2026-09-02 - unlocks, opens-over-time, and why history stops at 21 August

The phone's Overview traded its "Unlocked" card - unlocked time as a share of
screen-on, a ratio that barely moves - for two unlock COUNTS. Same habit,
measured in a way that varies. App pages gained Opens per day and When it gets
opened, beside the two time charts they are meant to be read against: a tall
time bar over a short opens bar is one long sitting, the reverse is compulsive
checking, and neither chart alone can tell those apart.

Both counts had the same trap in them. `android_screen` and `android_segments`
store spans split at local hour boundaries, so counting ROWS multiplies any
span that crossed an hour. Measured: 1,203 unlocked rows are 1,113 real
unlocks. Both now count sessions, filed under the day or hour they STARTED -
time is split at midnight because time was genuinely spent on both sides, but
an open happened at one instant and splitting it would invent one.

**Why Digital Wellbeing reaches back to 8 August and this does not.** Traced
through `sync_log`: the first successful phone sync ran 2026-08-31T03:13 and
`queryEvents` reached exactly **10.0 days**, to 2026-08-21T03:21. That is the
floor, and it is the documented reach behaving exactly as measured in Phase 1.
Digital Wellbeing is not reading `queryEvents` - it keeps its own long-lived
store and the weekly/monthly rollups, which is the `queryAndAggregateUsageStats`
path this project implemented, measured and removed the same day for reporting
more than 24 hours of foreground time on 88 of 96 days. So 8-20 August is
permanently unavailable: it was already gone from the events API before the app
was installed, and the only API reaching further returns figures that break the
physical bound. It does not recur, because the database persists - already 13
days stored against 12.1 reachable, the store outliving its source.

### 2026-09-02 - the reach figure, fixed

`events_reach_utc` could only ever grow. The upsert kept `MIN(stored,
incoming)` so a short reading after a reboot could not spoil it, which pinned
an absolute timestamp forever - the Sync page reports the span from it, so the
figure rose with the clock: 10.0 days at the first sync, 12.1 days twelve days
later, off a value that had not moved. The card says "if this figure falls,
sync more often"; under MIN it could not fall.

Two changes. The last measurement now wins - a short reading is corrected by
the next sync, and a reach that really has shortened is the thing the card
exists to report. And the span is measured against `last_seen_utc` rather than
`Date.now()`, so it stops creeping between syncs; a phone silent for a week was
otherwise claiming a week more history than it had when last asked. No
migration: the stored value corrects itself on the next sync.

### 2026-09-02 - a second ranking

A "Most opened" chart joined Top apps on both Overviews. The two rankings
disagree enough to justify both: on the phone, Google, Phone and Telegram are
in the top eight by opens and nowhere in the top eight by time, and Nothing
Launcher is third by time but first by opens with 2,908 - passing through the
home screen is not using an app, and only one of the charts can see it. The
launcher is left in rather than filtered out; what counts as an app is the
reader's judgement, and a hidden filter is the kind of thing this project keeps
finding as a bug elsewhere.

### 2026-09-02 - the launcher leaves the opens ranking

Nothing Launcher recorded 2,908 opens against 999 for the next entry - nearly
three times the tallest real bar - while sitting only third by time. The
launcher is the surface you pass through between apps, so on a ranking of "what
did I reach for" it answered a different question and flattened every bar that
answered the right one. Excluding it takes the chart's spread from 29x to
10.4x and promotes Maps into the eight.

Excluded from the OPENS ranking only. It keeps Top apps, the By App table and
its detail page, because nine hours on the home screen is a real fact and
hiding it would be the more misleading choice. Two questions, one wrong answer.

The card names what it dropped, and that is the load-bearing part. Android
gives no queryable "is this the home app" signal in what the phone uploads -
that is a CATEGORY_HOME intent resolution, resolved on the device - so
`home-surface.ts` is a NAME rule, and a name rule can be wrong. Printing the
label of whatever it matched turns a silent filter into a visible one; if it
ever catches a real app, the page says which. Ten self-tests hold the rule,
including that `com.launcher.example.reader` does not match - `includes` would
have dropped it.

The laptop was checked and left alone: Edge 442, Explorer 441, Claude 260. No
runaway, nothing to fix.

### 2026-09-03 - brand colours for all 91 logos

The ranked charts have coloured bars by brand since the map existed, but the
map held 27 entries against 91 logo files, so most bars fell back to the device
accent. On the laptop that meant seven of the top eight were violet and the
chart read as a single colour.

Re-ran `measure-logo-colours.ts` (sharp installed with `--no-save` for the run
and removed after, exactly as the script's own header says to), then hand-fixed
seven values. Four are the documented tie-break failure - Edge came back GREEN,
Sheets near-BLACK, Google yellow again, VLC amber - and the Edge one is the
instructive case: `#66eb6e` is a real stop in its gradient, used twice where
every other stop appears once, so it wins on count rather than on saturation.
Reading the hex alone would not tell you anything was wrong.

Coverage now: 31 of the 32 slots across the four charts carry a brand colour.
The exception is Windows Search, which has no logo file, and inventing a colour
for an app with nothing to derive it from is the one thing this map must not
do.

Found while re-checking: the claim in `app-colour.ts` that no colour tripped
the readability floor was already false. About one entry in seven trips it
now. Corrected there and in the design notes, and a self-test now asserts on
`brandColour()`'s output rather than on the map, which is what the chart draws.

### 2026-09-03 - Chrome goes back to yellow

Asked why Chrome's bar was blue when there is no blue in the logo. There is -
the centre disc, a #81B4E0 -> #0C5A94 gradient - but the question was the right
one to ask, because it exposed something the hex alone does not show: #4285f4
is not a paint in Chrome.svg at all. The repo carries the LEGACY gradient logo,
whose blue is a muted steel; #4285f4 came from brand knowledge.

That is a different kind of error from the tie-break failures. Those are the
script picking the wrong paint FROM the file, and the fix is to pick another
one. This was a value with no provenance in the file at all, which means
nothing about it can be argued with later. Checked the rest: Gmail, Maps,
Photos, Google, Edge, Sheets and VLC all take a hex that IS in their own file.
Gemini does not, and is now flagged in place rather than left to be found.

Chrome is #fcd209, which is what the script said in the first place - right by
accident, off a saturation tie it does not understand. The ring is what a
person sees; the blue is the middle of the mark.

No new collisions: Chrome is not in either phone chart's top eight today. The
collisions that DO exist are honest ones - Facebook and Messenger really are
both blue, X and ChatGPT really are both monochrome - and separating them would
mean inventing a colour, which is the thing this map must not do. Bar length
and the axis label carry the data; colour is recognition, not encoding.

### 2026-09-21 - stopping and starting go by this dashboard, not the port

`dashboard-stop.ps1` stopped every process listening on 7844, with no check
at all on what it was. The sibling had just lost its dashboard for hours to the
same shape: a demo server bound `127.0.0.1` on its port beside the real
wildcard listener, and a kill-by-port cleanup took both.

Ownership is now by command line: a listener is ours only when it runs Next.js
out of this repo's `node_modules\`. Anything else is left alone and named, an
unreadable command line counts as not ours, and the closing check asks whether
THIS dashboard is gone rather than whether the port is free. `-WhatIf` names the
PID it would stop.

Verified on a spare port with stand-in listeners, both ways round, with
strangers carrying another dashboard's `node_modules` path and a folder name
that only starts with this one's: only ours was stopped, and `-WhatIf` stopped
nothing. Then `-WhatIf` against the live servers on 7842-7846: it named this
dashboard's PID on 7844 and nothing on the other four.

The logon launcher's "already served?" check got the same rule. It used to
exit 0 for any owner of 7844; now another program is logged, NOT starting,
exit 1. Verified with guarded copies of `dashboard-service.ps1` (an `exit 99`
right after the check, so nothing could build or start): port free reaches the
guard; another dashboard's path, or a folder name that only starts with this
one's, is refused with exit 1 (the committed version said `already served`,
exit 0); ours beside a stranger is `already served by this dashboard` with
ours' PID; and against the live server on 7844 it named the live PID.


### 2026-09-23 - By App trimmed, a heat map, a trend line

Five asks in one pass: a cut-off for the By App table with a Show all button;
a look for apps that should merge; "Where the time went" to the bottom of the
Overview; Top apps and Most opened moved to By App above the score cards; and
the sibling's Activity heat map (with Expand) plus a line-shaped trend with a
Heaviest day callout on the Overview.

**The cut-off** is 10 min, or 30+ opens across 5+ days. Time alone is enough
on purpose: requiring opens and days as well hid 38 minutes of a browser on
one phone, one sitting on one day. The habit clause keeps apps opened often
but briefly -- dozens of opens over weeks, a few minutes in total.

**Merges, decided app by app against the real list:**

| Rows | Verdict |
|---|---|
| Windows Shell Host, Windows Shell, sihost | **merged** -> Windows Shell. All draw taskbar flyouts; which exe owns which moves between builds. You had given the first two one logo already. |
| nvidiacontrolpanel, NVDisplay.Container | **merged** -> NVIDIA Control Panel. The container hosts the panel's right-click entry and tray menu. |
| NVIDIA App | kept. A different program (GeForce Experience's successor), even with the same logo. |
| Start Menu, Windows Search | kept. Surfaces a person names, each with its own logo. |
| Microsoft Edge, Edge WebView2 | kept. WebView2 is the runtime OTHER apps draw their UI in, not Edge. |
| PowerShell 7, Windows PowerShell | kept. Two products, two logos. |
| PowerToys Settings and its four module rows | kept, for now. One product, but each utility has its own icon and the Color Picker one had just been added; together they are about a minute. Worth merging if the rows bother you. |
| Android Emulator, Android Studio | kept. The emulator runs without the IDE. |
| Phones: Settings / Settings Suggestions, Files / Files by Google, the photo pickers | kept. Different packages the phone names itself; merging would need a package-alias layer the Android queries do not have, for under a minute of time. |

With the merges the laptop has 59 apps where it had 62. The keys
`exe:shellhost` and `exe:nvdisplay.container` no longer exist, so their detail
URLs 404. Only Windows Shell Host had a detail page (20 minutes); its time is
on the Windows Shell page now, which kept its own key and URL.

**Left as found:** `npm run selftest` fails one check, `every logo has a brand
colour`, over the 17 logos sitting untracked in `public/apps_logo/`. They are
not part of this change. Two of them -- `Windows Shell Host.svg` and
`NVDisplay.Container.svg` -- no longer name an app after the merges, and each
is byte-identical to the logo that does.

### 2026-09-23 - no system split; the phone's Overview gets totals

Asked what By App's cards meant, the answer exposed the phone's System card as
misleading: `FLAG_SYSTEM` marks preinstalled apps, so one preinstalled video app
was most of it. All three cards are gone from By App on both devices. The phone's
Overview is two rows of three, screen time over unlocks, each ending in a range
total -- the laptop already had Range total. `.grid--3` drops its floor to
215px so the rows stay three wide at 997px; checked there and at 1680px.

The row-level `system` badge in the tables stays for now; it has the same
FLAG_SYSTEM caveat on the phone.

### 2026-09-23 - preparing to publish: logos, colours and config go local

Asked whether the repo was ready to make public. A full audit (kept out of the
repo, since it describes the private data) said no, for reasons that had
nothing to do with the code: the repo named every app on three personal
devices, banking and password apps included, and the docs quoted personal
usage figures. Decisions: publish from a fresh single-commit history, keep
logos and colours local, MIT, scrub and keep the docs.

Phase A of six is this one. The part worth remembering is the consequence:
**gitignoring a file removes git's protection from a reset**, and this
project exists to survive one. So the kit now mirrors the local-only files
beside the backup and the drill fails on a stale mirror -- otherwise the
logos, colours and, worst, collector.json (without which a clone cannot even
find the backup) would have been lost silently by the first reset after
publishing. Checked in a simulated fresh clone: 138 files, typecheck clean,
317 self-tests pass, and the drill names the missing config instead of
crashing.

### 2026-09-23 - Phase B: security, checked against a real build

Every fix went through the self-test (355 pass) and then through a production
build served from a scratch copy on port 7899 with throwaway secrets, so the
live dashboard's .next was never touched. The live pass was worth it: it
found that the logo route's sandboxing CSP never reached the browser, because
next.config headers overwrite a route's own. The unit tests could not have
seen that.

Two things the owner has to do, both deliberately not automated:

- **Sign in again on each device** once the dashboard rebuilds. The session
  key changed, so every existing cookie is invalid.
- **Run npm run firewall from an Administrator shell** to keep 7844 off Public
  networks. First mark the home Wi-Fi Private: it is filed as Public today, and
  node.exe is allowed on Public for every port, so the dashboard is currently
  reachable on any network the laptop joins.

Unexplained and recorded: on the first live run the throttle admitted 29
guesses rather than 30. Three fresh runs admitted exactly 30, including one
that replayed the same preceding requests. It erred toward fewer guesses.

### 2026-09-23 - Phase C: accessibility

Contrast, titles, chart summaries, live regions, a skip link and aria-current,
checked on the signed-in pages in a real browser as well as in the self-test
(364 pass). The worst failure was the one most visible: the phone pages'
active chip, white on green at 1.78:1.

Getting a signed-in page into the browser pane turned up a trap worth
keeping: the pane holds an httpOnly session for localhost, cookies ignore the
port, and its autofill posts to /api/login on its own -- three requests in
20 ms that no code in the page sends. Test on 127.0.0.1 instead. That is
almost certainly why Phase B's first throttle run admitted 29 guesses rather
than 30: the browser tab sitting on the login page had already spent one.

### 2026-09-23 - Phase D: dead code, and the bug under it

The sweep was meant to delete things. The most useful thing it found was a
live bug: the logo plate's CSS variable was never defined, so the X logo has
been invisible all along, and the one rule that did draw a plate was the
duplicate being deleted as dead. Removing dead code by proving it dead --
effective declarations diffed before and after, 0 values changed -- is what
surfaced it; deleting on a hunch would have made the bug permanent.

Also worth knowing: the whole heat-map CSS section existed twice, the first
copy fully shadowed, and .table-more rendered as a merge of two definitions
that neither comment described.

### 2026-09-23 - Phase E: licence, docs, CI and a demo

The screenshots were the interesting problem: a public README wants them, and
a screenshot of this dashboard is exactly the personal data the earlier phases
removed. So the README shows a synthetic installation, seeded through the real
write paths, served from a scratch copy and captured by headless Edge. The
live dashboard was then stopped only for the Next update and rebuilt by its
own logon task, with all five phases in it. Signing in again is expected.

### 2026-09-23 - a hole in the trend line

Reported as a broken chart. It was a correct chart that looked broken: the
laptop hibernated through a whole day, and the line break that
`fillDays()` deliberately puts there looked like a glitch with nothing around
it. A labelled band over the hole was tried first and rejected as clutter.
What shipped is the owner's preference: one continuous line, drawing a
missing day at zero. The tooltip still tells a missing day apart from a
quiet one, since the null survives in the data.

### 2026-09-23 - the sampler repairs a logoff at its next start

The hole in the trend line had a cause worth fixing. A logoff kills the
sampler without its cleanup, and the next one started blind. Now the
heartbeat says whether its run closed, and a sampler that finds it did not
writes the lost span and a gap before it begins. That work happens at
startup, so shutdown time is unaffected. A mutex keeps it to one sampler per
folder. Tested with a real kill, a second copy, and a heartbeat 40 days old,
which also exposed an Int32 overflow in span lengths that is now fixed.

### 2026-09-23 - a signed APK on GitHub Releases

There were no releases, only the v1.0.0 tag, and no APK anywhere public. The
phone app now has a release key, kept with the other secrets and covered by
the kit and the drill, and the signed APK is attached to a v1.0.0 Release.
Phones running the old debug build must uninstall it before installing the
release, because the signatures differ.

### 2026-09-23 - Next.js 16, from the first Dependabot run

Dependabot opened three PRs. The minor/patch group and Next 16 are applied,
after Next 16 matched a Next 15 build of the same commit page for page on
scratch servers. TypeScript 7 failed CI and is declined; its major versions
are now ignored until Next supports it. The testing found that the login form
served over a dashboard URL is not reliably `no-store`, an older bug on both
versions. That is left as a separate fix.

### 2026-09-23 - the Next 16 follow-ups

All three are done. The auth gate is `proxy.ts`. The login form is `no-store`,
because `/login` is now rendered per request. A wrong device, app or package
now returns a real 404 instead of a not-found page with status 200. That fix
meant moving the checks into layouts, and moving the Overview and By App
skeletons into route groups so no loading boundary sits above those layouts.
A malformed `%` now gets a 400 instead of Next's 500.

### 2026-09-23 - a third phone, on Android 8.1

The Redmi 5 Plus runs Android 8.1, which records which app is in front but
not when the screen is on or unlocked; both arrived with Android 9. The phone
app now installs on 8.1 and up (1.1, `versionCode 2`), and the dashboard
gives such a phone a "time in apps" headline, a union of its app sessions,
instead of a screen-on figure that would read zero forever. Unlocks are left
out and the Overview says why. The phone has synced once.

### 2026-09-23 - v1.1.0, and phones in the order they were added

v1.1.0 is released, with the signed 1.1 APK attached, and carries everything
since 1.0.0. The sidebar now lists phones by when each first reported rather
than alphabetically, which had put the newest phone above an older one; a
new phone now always joins the end.

### 2026-09-24 - the dashboard installs as an app

Edge and Chrome on the laptop now offer to install the dashboard from
`localhost:7844`, and it opens in its own window with the clock icon. Edge
confirmed it installable with no errors, and no service worker was needed, so
nothing is cached. The phone cannot install it over plain-HTTP LAN; that
would need HTTPS.

### 2026-10-01 - by-app charts by day, and callouts on every chart

Both Overviews gained Top apps by day and Most opened by day after the heat
map, stacked like the sibling's "Daily by app". Every chart on the Overviews
and the app pages names its headline figure in its top right corner. The
installed app is now called Screen Time Dashboard. The two new skeleton
cards are derived (chart plus legend) rather than measured, because the
browser pane was hidden during the check; re-measure them at 997 and 1680
when next convenient.

The self-test's logo-colour coverage check fails on four recently dropped
logos that have no entry in the local `app-colours.json` yet. That predates
this change.

### 2026-10-03 - one sampler on the laptop: Screen Time Native's

The PowerShell sampler is retired (`install-sampler.ps1 -IngestOnly`) after
agreeing with Screen Time Native's within 0.3% over 35 hours. The hourly
ingest now copies the laptop's rows from the native database from 01:00 local
on 3 October; everything earlier is the PowerShell sampler's. Sync Status
reads the native heartbeat. The dashboard is now at most about 75 minutes
behind (the native app saves every 15 minutes, the ingest runs hourly), or
15 minutes after Sync now.

### 2026-10-03 - the secrets live beside the signing key

`secretsDir` in `collector.json` now says where `npm run backup:kit` copies
`.env.local` and `keystore.properties`, and where `npm run drill` checks them.
On this machine that is the keys folder that already holds the `.jks`, so the
scratch folder no longer holds anything a reset recovery needs. Without the
setting, both fall back to `<scratchDir>\recovery\` as before.

### 2026-10-08 - the phone warns before its history is lost

Screen Time Reporter 1.2 (`versionCode 3`): a daily `SyncWatchdog` job,
with no network constraint, notifies when the dashboard has not had the
phone's history for the phone's measured reach minus 48 hours, capped at
168. Measured reach today: Nothing ~216 h, Redmi Note 9 Pro ~218 h, Redmi 5
Plus ~138 h. Released as the v1.4.0 asset; not yet installed on the phones.

### 2026-10-15 - Reporter 1.3.2: one upload per sync

- [x] `SyncJobService.schedule()` leaves an unchanged pending job alone, and
      `SyncRunner.runOnce` runs one sync at a time. Cause and count (a fifth of phone
      syncs repeated within 5 s) in DEVLOG.
- [x] Built release-signed: `versionCode 7` / `"1.3.2"`, certificate
      `21ad608e...20ec96fcc9`, APK SHA-256 `382217ca...89cdaa92`.
- [x] Published: public `8283981`, release `v1.6.0` with
      `ScreenTimeReporter-1.3.2.apk` (GitHub's asset digest matches).
- [ ] Install 1.3.2 on the three phones, press Sync now once on each, and
      check the dashboard logs one sync, not two.

### 2026-10-15 - Sync now on the phone pages

- [x] The top bar shows Sync now on a phone's pages when the cloud inbox is
      configured (`inboxConfig()`, read in the `(dash)` layout). Checked on
      a scratch server: the button on a phone page in both themes, and one
      press returned 200 "Up to date" with the inbox empty.

### 2026-11-04 - the rest of the 2026-10-27 audit

- [x] BUG-003: `android-ingest.ts` checks every row at the JSON boundary
      (object, instants inside the Date range, integer profile, one of two
      screen kinds) and counts a bad one in `rejected`. Device `sdkInt`,
      `eventsReachUtc` and `coverageEndMs` are checked in `payloadProblem()`.
      A self-test sends nine malformed rows beside good ones: nine rejected,
      the good ones land. Against the old code the same test crashed the run.
- [x] OPS-001: the drill checks the inbox key (present, a P-256 key, off C:,
      outside the synced backup folder) and that its fingerprint matches the
      one `backup:kit` now writes into `RESTORE.txt`, with the restore step
      to check it. The key itself is not copied: it is a private key and the
      backup folder is synced. Checked both ways: the real key passed, and a
      `RESTORE.txt` with one group changed failed.
- [x] DB-002: nothing is retired before a backup holds it. The Windows
      ingest prunes finished JSONL days only after a backup that returned
      `ok` (or with backups off); the inbox drain backs up after each page
      and acknowledges only then, leaving a page in the inbox and stopping
      on `busy` or `failed`; and the rename, colour and prefs routes back up
      after each write (`lib/edit-backup.ts`), never failing the edit over
      it. Re-reading a kept file or envelope inserts nothing twice.
- [x] DB-003: `scripts/db-digest.mjs` hashes every row of the history tables;
      the drill and `restore.ps1` compare by it, not by counts. On scratch
      files with equal counts and one rename changed, the restore refused,
      ran with `-Force` (kept copy and result verified by digest), and the
      re-run on matching files passed. The live drill: same rows, row for
      row, comparing the whole database in about 3 s.
- [x] UX-001: the theme menu has the menu focus pattern (focus to the
      current choice on open, arrows / Home / End, roving tabindex, focus
      back to the button on choose, Escape and Tab). Checked on a scratch
      demo at 127.0.0.1 with real key presses, in both themes.
- [x] TEST-001: `Reconstruct.kt` holds the phone's pure reconstruction
      (sessions, screen spans, open-since, the read window), with five JVM
      tests; reverting the BUG-001 read window fails two of them.
      `SealerGoldenTest` writes Kotlin-sealed envelopes and
      `scripts/open-kotlin-envelopes.ts` opens them (3 sizes, plus a wrong
      token refused). `scripts/inbox-function-test.ts` runs the deployed
      function unchanged against an in-memory PostgREST: 25 checks of
      app and role isolation, storing, paging, ack and retry; dropping the
      app filter from the delete fails two. CI runs all three, and
      `deno check` on the function (not run locally, as there is no Deno
      here; it passed in CI on the first push).
      JUnit is the app's first dependency, test-only.
- [x] SEC-001, the rest: `lib/read-capped.ts` is the one body reader (the
      phone route's streaming cap, moved there), used by login (4 KiB) and
      the rename, colour and prefs routes (4 KiB, bytes not characters).
      Login charges the throttle before reading. Self-tested (chunked over
      the cap stops after a few chunks, declared length, multi-byte text).
      On a scratch build at 127.0.0.1: oversized declared and chunked login
      413, broken JSON 400, six malformed logins from one client end in 429,
      rename and colour oversize 413, the right password 200, a wrong one 401.

### 2026-11-04 - the project site rebuilt on Astro and Onyx

- [x] `site/` is the sibling's Astro 7 site, copied and rewritten for screen
      time: violet and green accents, the hero's retention figure kept from
      the old page, new Features / How it works / Privacy / Install / FAQ
      copy, and `charts.js` made from the old `site.js` with per-range
      stacks, spike points (1.5x), "All", the app list as table or grid.
- [x] `npm run build` in `site/` passes, and `check-csp` allows its one
      inline script. Looked at the whole page in headless Edge (dark) and in
      the browser pane (light, both devices): laptop and phone stats (3 and
      6), 7d range drew Oct 7 to Oct 13, table without Share, no console
      errors.
- [x] The screenshot tour stayed out (hidden since 2026-10-15, pending the
      owner's review), so the hero has no screenshots either.
- [x] Exported and live 2026-11-04 (public `8c6affa`, CI green): the live
      page serves the Astro build with the CSP header, draws every chart
      with no console errors, and names v1.6.0 in the footer.

### 2026-11-04 - the README reworked to the house structure

- [x] Title with `src/app/icon.svg` (its own black tile, so it reads on both
      GitHub themes), CI / release / license / Website badges, `<picture>`
      screenshots in both themes, and the ten sections in order. Local links
      and anchors all resolve; no export term appears.
- [x] Run on 2026-11-04: `npm run typecheck`, `selftest`, `build`,
      `ingest`, `drill`, `inbox -- key`, the token one-liner. The drill
      failed on 10 uncommitted local logo files, not on the README.
- [ ] Not run, deliberately: `npm ci` (it would replace `node_modules` under
      the running dashboard), `install-sampler.ps1 -RunNow` (it would start
      a second sampler beside Screen Time Native's), `autostart -RunNow`,
      `restore`, `firewall` (Administrator), the inbox `keygen` / `sql` /
      `deploy`, and `npm run demo` (the same server was run by hand on
      127.0.0.1:7850 the same day). `./gradlew assembleDebug` was not run;
      `assembleRelease` was, on 2026-11-03.

### 2026-11-04 - By App grid, hide and merge, checked in a browser

- [x] Schema 7 (`app_hidden`, `app_merges`), `lib/app-prefs.ts`,
      `/api/apps/prefs`, `AppMenu`, `AppsViews` (Table / Grid), the rename
      dialog, Backspace on detail and Activity pages; the drill expects both
      tables in a schema-7 backup.
- [x] Every page retaken in both themes with `npm run demo:shots`, which now
      also takes By App as a grid. Looked at: laptop and phone Overview, By
      App (table and grid), app detail.
- [x] Driven on a scratch demo at 127.0.0.1:7850: Notepad merged into VS
      Code (By App 58h 9m = 53h 43m + 4h 26m in the database; the Merged apps
      card listed Notepad, 4h 25m; `/apps/exe%3Anotepad` redirected to VS
      Code), separated again (53h 43m); VLC hidden (gone from list and
      chart, back under "Show 1 hidden", dimmed), shown again; Word renamed
      in the dialog; Top apps by day on 7d drew Oct 28 - Nov 3 with its own
      top app.
- [x] Three faults found and fixed: a long card sub pushed the Table / Grid
      switch onto its own line (`.card-title`'s text now shrinks first); the
      dialog's name field was 10rem TALL (its flex basis, in a column); the
      Separate button was hidden until hover like a table row's menu.
- [ ] The phone By App note claims the launcher stood "nearly three times
      taller" than the next bar, a measured fact about real data that the
      demo (111 against 501 opens) contradicts. Not changed here.

### 2026-11-03 - pages cover all history; the by-day charts carry a range

- [x] Range chips gone (`ScopeBar` deleted, `parseDays` removed). Every page
      reads `ALL_HISTORY`.
- [x] `RangeMenu` on Top apps by day and Most opened by day (each range its
      own top eight, `rangedStacks()`), and on an app's Daily trend and Opens
      per day (one shared range). Opens on 30d.
- [x] Span of history on the right of each Overview's head line; third card
      "All"; spike points on the trend (1.5x the recorded mean, chosen from
      this installation's data: 2.5x would never fire).
- [x] Skeletons follow (`SkRangeMenu`, `SkPageHead span`). Self-tests for
      `rangeStarts()` and `spikeThreshold()`.
- [x] Seen in a browser 2026-11-04, with the By App changes below.

### 2026-11-03 - Next.js 16.4.3 for three advisories

- [x] Dependabot (3 open alerts on the private repo) and `npm audit`,
      checked 2026-11-03: `next` 16.0.0-16.4.0 is affected, fixed in 16.4.1.
      Took 16.4.3 (2026-10-23) over 16.4.4, which was a day old. `npm
      audit` now finds 0. Typecheck and build pass; the live dashboard was
      stopped, rebuilt and restarted on it through the logon task: `/login`
      200, a gated page rewritten with `cache-control: no-store`,
      `/apps/100%` 400.

### 2026-11-03 - npm start restarts on a new build

- [x] `scripts/run-next-start.mjs` runs `next start -p 7844` and restarts it
      once a new build has finished (BUILD_ID changed, `.next` quiet 15 s).
      Scratch copy on port 7951: build 1 served `/login` 200; build 2 under
      it; the wrapper logged the restart 15 s after it and `/login` plus its
      CSS answered 200.
- [ ] The live logon task picks it up at its next start.

### 2026-11-03 - covering indexes measured, and not ported

The sibling cut a page's query set from ~1.7 s to ~0.56 s with covering
indexes. Measured here on a copy of the live database, best of five, "All"
range:

| Page's query set | Now | Covering indexes | Plus group-ordered ones |
|---|---:|---:|---:|
| Laptop overview | 424 ms | 386 ms | 389 ms |
| Laptop By App | 158 ms | 153 ms | 151 ms |
| Busiest phone's overview | 403 ms | 354 ms | 352 ms |

About 10%, for 18% more file (and the Drive-synced
backup with it). The plans were already mostly index searches; the time goes
to `GROUP BY` temp B-trees in the visit-stitching queries and to the work in
JavaScript after them, which no index removes. Not ported. Revisit with
`EXPLAIN QUERY PLAN` if a page passes a second.

### 2026-11-03 - Reporter 1.3.3

- [x] The read reaches back to the earliest span still open at the last
      confirmed sync (`Prefs.openSince`, saved with the watermark, capped at
      24 h). Audit BUG-001.
- [x] `onStopJob` cancels the sync (`Cancel.kt`): checked after the read,
      and the upload's connection is disconnected.
- [x] Spans carry `tzOffsetMinutes` where it differs from the payload's;
      `android-ingest.ts` buckets by it and rejects an absurd one. Two
      self-tests. Audit BUG-002.
- [x] `assembleRelease` and `lintRelease` pass; certificate digest
      `21ad608e...20ec96fcc9`, the release key's.
- [x] On the Nothing (Android 16) 2026-11-04: installed over 1.3.2 with
      `adb install -r`, same key, job still booked. Two syncs through the
      inbox landed with no rejected rows and no crash in logcat.
- [x] Digital Wellbeing, same minute: unlock counts matched exactly. Screen-on read
      about 1.12x Digital Wellbeing's "screen time" today, and 1.17x and 1.23x
      on the two days before, which 1.3.2 recorded. So the gap predates
      1.3.3. It is NOT the agreement measured on 2026-08-31, and
      per-app time reads LOWER than Digital Wellbeing's on the same days:
      Digital Wellbeing's figure sits between our apps and our screen-on.
- [x] Likely cause, from the owner: a game kept in the phone's Private space
      (user 10). Our app reads user 0's events, so it never sees the game's
      sessions, and Digital Wellbeing (personal profile) leaves it out too;
      but SCREEN_INTERACTIVE is system-wide, so our screen-on counts that
      time. It fits: no such package in user 0 or DualApps, and screen-on
      stretches with no app in front of over 5 minutes, typical game
      sittings, add up to more than the gap on both full days. Not proven:
      Private space's own usage cannot be read while it is locked. If it
      holds, screen-on is right (the screen was on) and the time shows as
      unaccounted on the phone's Overview, which is what that card is for.
- [ ] A session open across two syncs more than an hour apart cannot be
      forced in a short test; watch for it in normal use.
- [x] Released 2026-11-04 as the v1.7.0 asset (versionCode 8, same key).

### 2026-11-03 - fixes ported from the sibling's audit

- [x] `restore.ps1` keeps a WAL-complete copy of the live database
      (`scripts/db-copy.mjs`), checks the backup first, stages the copy,
      and refuses while the database is open. Tested on a scratch database
      on D: with one row only in the WAL: the kept copy held 3 rows where the
      old script would have kept 2; `-Force` was needed (3 > 2); a second
      process holding the file was refused with nothing changed.
- [x] `planRename()` checks a reset for collisions too; two self-tests.
- [x] Page titles drop the `· Screen Time` suffix.
- [x] Footer, README, SECURITY.md and a `next.config.mjs` comment stop
      claiming no outbound requests; SECURITY.md's PBKDF2 row corrected.
- [ ] Not ported: the sibling's "back up after a drain", because
      `drainInbox()` here already backs up once per drain that lands rows.

### 2026-11-03 - the listener is found by its shape, not its state

`Get-NetTCPConnection -State Listen` found nothing on 7844 while the dashboard
was serving: the row's state read blank on every sample and netstat omitted it.
`dashboard-stop.ps1`, `dashboard-service.ps1` and `install-autostart.ps1` now
match remote port 0, a wildcard remote and an owner PID above 0.

Verified: `-WhatIf` named PID 22748 on four samples in a row, all with a blank
state, where the old filter found 0; `-WhatIf -Port 7843` left the sibling's
server alone and named it; a second `schtasks /run` of the logon task logged
"already served by this dashboard (PID 22748)"; a real stop freed the port and
`schtasks /run` brought it back as PID 13276, `/login` answering 200.

### 2026-10-14 - a project site, light screenshots, a committed social preview

- [x] `site/`: a static one-page site for visitors, built by `site/build.mjs`
      (copies `docs/screenshots/` in) and configured for Vercel by
      `site/vercel.json`, with an ignore step that builds only when `site/` or
      `docs/screenshots/` changed. Every chart type redrawn from a fixed seed;
      laptop / phone switch; Time / Opens toggles; screenshots follow the theme.
- [x] `demo:shots` takes dark and light in one run: 22 images, pairs checked
      identical in data. Run with a scratch folder on D: (see DEVLOG).
- [x] `demo:shots` picks a scratch folder on the repo's drive by itself (TEMP,
      else `.screentime-shots` beside the repo) and refuses one across drives
      or inside the repo. A default run captured all 22; both refusals checked.
- [x] The site shows phones its desktop layout (`width=1024`, no initial
      scale). Checked as a 390px phone in headless Edge: 1024px layout,
      scaled 0.381, top-bar links and two-column sections, no sideways scroll.
- [x] Link previews: Open Graph and Twitter card tags, `docs/social-preview.png`
      copied in as the image, Vercel rebuilds on a card change. Checked
      2026-10-15: the built page carries the tags, the 1280x640 card is in
      `site/dist/`.
- [x] Screenshot tour hidden on the site (owner's call, 2026-10-15; to be
      reviewed): `hidden` on `#tour`, nav link commented out, code kept.
      Checked: no tour, no console errors, Top 10 bars inert, both themes.
- [x] `docs/social-preview.html` committed and rendered, the site's address in
      place of the repo's.
- [x] Checked: full page in both themes and both device modes at 1440, every
      card paragraph one line, no overflow at 375, toggles, Expand, fold and
      theme switch exercised, no console errors.
- [x] Published (public `bc5a8bd`, CI green) and imported in Vercel as
      `screen-time-tracker-site`, Root Directory `site`:
      <https://screen-time-tracker-site.vercel.app/>. Live check: every chart
      drawn, screenshots and fonts load, CSP served, no console errors. The
      repo's About box already names it.
- [x] README badge (shields "website", reads online / offline) and link.
- [x] `docs/social-preview.png` uploaded in GitHub Settings by the owner; the
      repo's Open Graph image is identical to it, pixel for pixel (2026-10-14).

### 2026-10-08 - three phones reinstalled, merged, and v1.4.1

All three phones moved to the signed release. Each reinstall came back as a
new phone, and the Note 9 Pro came back as two. `npm run android:merge` put
each one back under its old address with its full history. Reporter 1.2.1
fixes the double id. v1.4.1 also carries Next.js 16.3.8, sharp 0.35.5 and
source-map-js 1.2.2, which closes all eight Dependabot alerts. Dependabot's
PR for Next 16.4.0 is left open as a separate decision.

### 2026-11-04 - the Merge into list follows the theme

- [x] By App's "Merge into..." picked the target from a native `<select>`,
      whose open list Chromium draws itself: white with black text on the
      dark theme. Now a list of the app's candidates inside the menu,
      scrolling past 15rem, the same items as the range menu.
- [x] The menu closed on ANY scroll, so the list's own scrolling would have
      closed it; scrolls inside the menu are now ignored.
- [x] Checked on a scratch demo at 127.0.0.1:7850: list scrolled with the
      menu open, an app picked, both themes, no console errors.

### 2026-12-16 - Shape of the day moved up

After the heat map on both Overviews, after Daily trend on app pages, with
skeletons to match. The web switch measured chart-only.

### 2026-12-16 - Time / Opens switches, rankings side by side

The app page's opens-per-day and opens-by-hour cards folded into switches on
Daily trend and Shape of the day; By App's two rankings share a row. Checked
on the demo: both switches, laptop and phone, both themes, no sideways scroll.

### 2026-12-16 - search on By App

A search box above By App's list, on the laptop and every phone, searching
folded and hidden apps too; `/` and Ctrl+F focus it. Checked on the demo in
both themes and both views. Screen Time Native gets the same in its own repo.

### 2026-12-04 - the phones also show in Screen Time Native

- [x] Screen Time Native 0.4.0 shows the phones and empties the cloud inbox
      itself. Its import copied this dashboard's phone history once; every
      phone's app and screen-on total matched, and its figures matched this
      dashboard's own queries for all three phones.
- [x] `inboxDrain: false` in this machine's `collector.json`: the inbox stays
      for setting phones up, but this dashboard no longer empties it.
      `config.inboxDrain` is new and defaults to draining, so other installs
      are unchanged.
- [ ] Both Redmis still post straight to this dashboard over the LAN; they
      need "Set up cloud inbox" once before this dashboard can be retired.
