# Changelog

## 0.46.2 (2026-12-31)

Board rows carry the member's face, and the wishlist and founders as data for a game's own UI.

- Your own UI: wishlist and founders as data. README's new section lists every data call a game that draws its own UI
  uses in place of `Wishlist.mount` / `Founders.mount`: `Wishlist.count` (count, goal, milestones, next), `tree` pages
  (`{ viewer, cursor, limit }`), `me`, `signup` and `signupMember`; `Founders.of`, `isFounder`, `standing`, `wall` pages,
  `lookup` (up to 200), `setWallVisible`, and the badge art (`badge`, `badgeSvg`) for your own rows; an example, and the
  copy rule (the hub's count, goal and milestones shown as served, and the founder badge on every founder). No call
  changed: com.tygazen 0.40.2 adds the same wishlist calls to its `TygaZen.Wishlist` facade, so both SDKs now carry the
  same data surface. A test (`data-surface.test.mjs`) holds the names and the served numbers.
- The face builder keeps keyboard focus on a pick (BUG-2026-1231-0096, basketballduo on 0.46.1). Every pick redraws
  the option strip (`.tz-strip`) and the colour swatches (`.tz-swatches`), and a tab redraws the tab row; the focused
  node was replaced by a new one and focus fell to `<body>`, so after Enter on "Hair option 1" ArrowRight went nowhere.
  A redraw now hands focus to the replacement of whatever held it (the same place in the same grid: the picked option,
  swatch or tab, including an option drawn in a later batch of the strip), and when a pick removes the swatches under the
  focus (Bald) the picked option takes it. UI GDD 15.3. A test in `kbd-screens.test.mjs` (headless Chrome, real keys)
  picks with Enter and Space and asserts the picked control keeps focus and ArrowRight moves on. com.tygazen 0.40.2 was
  checked: not affected (it already puts focus back on the picked cell or swatch); a test now holds it there too.
- Light glass (BUG-2026-1231-0493, reported on com.tygazen): checked here, not affected. The web glass is a live
  `backdrop-filter: blur()`, never a picture of the game; `measureBackdrop` reads a backdrop source only to choose the
  tint's alpha and the text colours, and draws nothing. com.tygazen 0.40.2 adds the `glassGrab` theme switch; the web
  SDK has no grab to switch off.
- Every board row carries `avatarUrl`, the member's hub face on the CDN, or null for a key with no member
  (FEAT-2026-1231-0043; game center 1.0.599 and later, absent from an older one): one image per row, no face read per
  row. The SDK passes it through as served; `BoardEntry` and `NationContributor` are now declared, and
  `Progress.boards`, `nations` and `nation` return them (`entries`, `topContributors`, `contributors`).

## 0.46.1 (2026-12-30)

Lists that load themselves, a wishlist that never shows 0 when it could not be read, and the web side of com.tygazen's
0.40.0 screen fixes.

- Founders: the next founders load by themselves as the player nears the end of the wall (FEAT-2026-1230-0043): a slim
  loading line while they come, a Retry row if a batch fails, an end line once every founder is shown, one card per
  founder, and the wall keeps its place as cards are added. `Founders.mount(el, { autoLoad })` (default true);
  `autoLoad: false` keeps the Show more button as before.
- Wishlist people lists (a node's supporters, See all's list) load their next batch the same way from the game center's
  paging (`paging { limit, nextCursor, hasMore }`; `Wishlist.mount(el, { autoLoad })`, default true; `false` draws a Show
  more button). `Wishlist.tree(node, { cursor, limit })` reads a batch (`limit` at most 200). A game center that does not
  page yet serves the whole list, as before.
- A failed wishlist read never draws "0 supporters" (FEAT-2026-1230-0046): the last tree read on this page is shown again
  with a note that it may be out of date and a Retry button; with nothing kept, the count and goal step aside for the
  reason (could not be read, or offline) and Retry. The new lines are in the served copy and the options.
- First page: with a game's frame art the glass stays inside the frame, and the card never runs past its room; when it
  cannot fit, its content scrolls inside the card (BUG-2026-1230-0346).
- MAKE IT YOURS: a grid squeezed below one row keeps one whole row of tiles (BUG-2026-1230-0349).
- The wishlist card's close mark and the breadcrumb separator are drawn as vectors, never as glyphs a game's font may
  lack (BUG-2026-1230-0348).
- No SDK text is cut with "...": the pad keyboard's echo of what is typed wraps, whole (BUG-2026-1230-0408).
- Checked, no change needed on the web: the founders wall's light glass always carries its fill and blur under the text
  (BUG-2026-1230-0345), the web draws only the browser's own scroll bar (BUG-2026-1230-0347), and on a short screen on
  its side the wishlist goal card keeps its words whole and clear of the sign-up card (BUG-2026-1230-0435; now tested at
  844x390, 667x375, 560x390, 740x360 and with a notch).

## 0.46.0 (2026-12-30)

The Tygazen 0.40.0 UI, signed off 30 Dec: the sign-up first page, light glass panels, candy 3D buttons with bundled fonts,
animated headings, the Founders numeral and frame art, and the red default look. Clips belong to the signed-in member.

- Clip events carry the signed-in member's personaKey in `meta` on every `track` and `clipMoment` (a copy; the game's
  object is never changed). A game-supplied `meta.personaKey` that differs is replaced with the member's and warned once.
  A guest gets none.
- Recording consent is kept per member (`tygazen.clips.recording.<personaKey>`): each member is asked once and reported
  for themselves; switching member restores that member's answer. A guest is never asked and never recorded. The old
  single browser-wide answer is dropped on first read and the member is asked again (never carried over as a yes).
- The web consent report now sends the member's personaKey (it sent a field the web session never had). Signing in or
  out applies the new member's answer to the recorder at once.
- The default first page is Unity's default: the red page (#E30F2E, com.tygazen TygaZenTheme.Background) when neither the
  page nor the title sets one, and the bare face as the hero when the title has no ring art (no ring, no window). The pixel
  slot (counts, kickers, card numbers, the wishlist position) defaults to the bundled heading face, and a game's pixel face
  falls back to it, never to the system monospace ('Press Start 2P' was never bundled). The portrait wishlist's count says 0
  when the tree answer has no totals, as the map does, never an empty box. EDIT COVER on a short window keeps one whole row:
  the preview gives way first (toward a quarter of the room, never under 180 wide or so narrow its lines wrap), then a
  one-column tile is capped so a whole 6:1 tile (at least 44 tall) fits, the fold fade off; Cancel and SAVE stay on the sheet.
- The 0.40 port against the signed-off Unity frames (UI GDD 19.15, Joe's review of 29 Dec): the first page's wallpaper faces
  are OPAQUE (no depth fade, which let the white glass wash them pastel): each pixel 15% toward the glass colour as drawn (the
  tint over the backdrop's measured mean), then darkened by `crowd.dim` (x 0.75 at 0.25), read on the face's own pixel grid
  (each cell its centre colour, a flat background cut out, drawn one texel a cell with no smoothing; com.tygazen
  CrowdLayout.ArtGrid / Crisp / CutBackground). The first page's heading is the DISPLAY heading: Cropsicles' page-title size by
  tier (42.5 / 52.5 / 65 px), at most two lines (three on a phone held upright), breaking only between words, never under the
  Title size; landscape centres the work column against the hero. The Founders count is the numeral in the heading face (it
  was a word in an unbundled monospace face); its kicker chip keeps one line (the tier floor, then into the header's padding,
  then closer letters). A candy pill keeps a DARK served label (com.tygazen CandyPill.Dress: white and its outline only for a
  light ink), so the default look's white secondary reads #121212 and no longer looks chrome.
- The candy 3D button on every pill and chip of every SDK screen (UI GDD 5, FEAT-2026-1229-0097; Joe 29 Dec: "3d glossy
  buttons NOT flat ones too! ACROSS THE BOARD!"), in CROPSICLES' IN-GAME RECIPE (GameView.cs CandyButton at abe167a, the
  ruling of 29 Dec, with com.tygazen 0.40.0): every part a fraction of the button's height, colours mixed from the base in
  sRGB. Face the top 88% (base + 12% white to base + 18% black, a full pill), block edge the bottom 12% (base 55% to black,
  inside the box: no layout moves), a #2B2242 sticker rim outside (7% of H, at most 3.5), a hard black drop at 0.22, an
  OPAQUE lighter reflection pill from 8% to 48% of the face inset 18% (base + 55% to + 12% white; no white-alpha gleam, no
  shine line). White label in Chakra Petch SemiBold (bundled with its OFL text; a title's `type.button` replaces it) with an
  8-way outline in base + 60% black; the label shrinks to the tier floor before a plate grows (the game's 62% rule). No
  hover; pressed: the face drops into the block edge and the game's 0.18 s expanding ring; disabled: the muted look. Screens:
  CHECK YOUR EMAIL, the seat screens, the report / block sheet and blocked list, EDIT COVER (and the pencil), the Founders
  wall, the Wishlist (map and portrait). `shape.gloss` now defaults to true; `gloss: false` keeps the flat pills as before.
  The block confirm is the candy in the sheet's surface colour with the readable red, never a filled red.
- The animated heading on every page title and main section heading (FEAT-2026-1229-0112; Joe 29 Dec): first page, CHECK
  YOUR EMAIL and the link step, the seat screens, the report steps and blocked list, EDIT COVER, the Founders title, the
  Wishlist title and node card. Cropsicles' page-title recipe as live text: Luckiest Guy (bundled, Apache 2.0; a title's
  `type.heading` replaces it), a #F4FF6B / #7FE23A 55% / #2FAE4A fill over a #0D3B2A edge (8 px at 150 pt) and a hard
  #0A1F5C drop (12 px at 150 pt); each letter pops (0.065 s stagger, 0.26 s, ease-out cubic x (1 + 0.22 sin pi u)) once on
  open and again only on a new text; one line, scaled down to fit; still under reduced motion.
- The Founders wall and the Wishlist panels are LIGHT glass (Joe 29 Dec), as the sign-up first page: blur 10 px under a white
  tint by the same rule, and every line on them measured on it (body 4.5:1, headings and large lines 3:1). A theme with
  `lightGlass: false` keeps the dark panels.
- `Signup.mountFirstPage(el, opts)`: the sign-up first page (UI GDD 19.12 R5 / 19.13 WP, Joe's picks of 29 Dec), the twin of
  com.tygazen's first wizard page. A light glass card (backdrop-filter blur 10 px under a white tint) sized to its
  content; the Tygazen wallpaper packed edge to edge by join-stage's tiers, cut at the card's real border and at a faint
  1-pt divider, two second-tier faces straddling it, tinted 15% toward the glass, crowd.dim 0.25; the player in the game's
  shell (builder.frames.avatarFrame, its window filled with the card colour) at the middle step; one heading (the game's
  copy.signup.heading, which must contain Tygazen), the strapline, one row of four whole face picks, REROLL + THAT'S ME,
  and the Not now / Log in chips. The faces POP in once from the hero outward over 900 ms (0 -> 1.02 -> 1 in 180 ms) and
  are then still; reduced motion draws them at once and opens with a fade. Light glass rule (glass.js): the tint rises
  from 0.50 in 0.04 steps until the theme's dark ink reads 7:1 over it on the darkest backdrop (measured from
  `opts.backdrop`, the page colour when the SDK draws the page, else black); every label then reads over the darkest and lightest
  (body 4.5:1; headings and other large text 3:1, WCAG large = 24 px or 18.66 px bold), light text flipping to the theme's
  dark ink and a heading or muted colour darkened only as far as that needs. In the signup browser part.
- The game profile card (Covers.mountCard / the EDIT COVER preview) in LinkedIn's measured relations (GDD 17.1): the face
  56% over the banner, a ring in the card colour with a soft drop (0 4px 12px rgba(0,0,0,.3)), no gap between the
  handle and the game's line (line heights 1.15 / 1.3), padding 16 phone / 24 desktop; the banner stays 6:1.

## 0.45.1 (2026-12-29)

- The pixel editor loads again on a page with no bundler that imports `dist/avatar/pixel-editor.js` directly (chessingo's pattern): since 0.34 it failed at load with "./pixel-options.cjs does not provide an export named default" (BUG-2026-1229-0021, thanks sudokurogue). The classic `<script src=".../pixel-options.cjs">` before it is now optional; the server must send `.cjs` with a JavaScript content type, or the browser refuses the module and names the file.

## 0.45.0 (2026-12-29)

- `Signup.resend()` trims and lowercases its input as `Signup.login()` does, so `'@MixedCase '` resolves the same on a resend (blowyourmine, 29 Dec).
- Split browser files for a page with no bundler (FEAT-2026-1229-0001, blowyourmine 28 Dec): `dist/tygazen-core.browser.js`
  (window.TygaZen, the whole surface, and the same ES exports as the one file), then any of
  `dist/tygazen-signup.browser.js` (`Seat.show`, `Signup.mountInbox`), `dist/tygazen-face.browser.js` (the face builder
  `Signup.mount` draws) and `dist/tygazen-wishlist.browser.js` (`Wishlist.mount`, `Founders.mount` / `badge` /
  `badgeSvg`), each a `<script type="module">` after the core, from the same release. npm subpaths `./browser/core`,
  `./browser/signup`, `./browser/face`, `./browser/wishlist`. The split follows the bundle's metafile: those five UI
  modules are what a page can go without; sign-up's calls (claim, login, renew), the faces and DiceBear, and the page kit
  they share (nav, page, theme, safety/ui) stay in the core because the core uses them. The core is about 66% of the one
  file, signup 17%, face 2%, wishlist 16% (raw and gzipped alike). A call into a part that is not loaded throws, or
  rejects, an Error with `code: 'TYGAZEN_PART_NOT_LOADED'` and `file`, naming the file to add; a part before the core,
  or on a core from another release, throws naming the core. A part reads the core's own modules (one session, one
  editor slot) and evaluates on first use. `dist/tygazen.browser.js` is unchanged (the build gives it the same bytes from
  the same dist/). The build refuses if a part carries a core module, two parts share one, or the four files together
  lack a module of the one file. `npm run verify`: the four files by script tag in Chrome (order, the core alone with the
  one file's surface key for key, the error naming the file for each part, a part before the core, a part on another
  release's core), and every browser check of the one file run again on core + signup + face + wishlist.

## 0.44.0 (2026-12-28)

The JUICE list (unity-demo-game, 28 Dec, measured on devices on Cropsicles 1.0.0), rules Joe signed off. No new look: the
SDK-drawn pages are brought up to them.

- Text floors on every SDK-drawn page (FEAT-2026-1228-0027): 14 phone, 18 tablet, 20 desktop (UI GDD Q1 / section 3).
  The Founders wall and the Wishlist (map and portrait) now take their type tier from the WINDOW, as the sign-in step and
  the report sheet already did (UI GDD 15.1 item 3; `pageTier`: phone when the short side is under 600, tablet to 1024
  wide, desktop above). A wall or field in a 560-wide box on a 1080p desktop drew its body at the phone's 14; it is 20.
  A title's served `type.floors` may raise a floor, never lower it: a floor under 14 / 18 / 20 is read as the default, so a
  long handle, the count and the wishlist's pills stop at the fleet floor (they could shrink to the title's 12).
- Every pill's label is whole and takes at most 62% of its plate's width (FEAT-2026-1228-0027): a plate whose words take
  more grows to words / 0.62; one that cannot grow (it already has its row's width) wraps its words at spaces inside the
  middle 62%. The font never shrinks. No pill draws an ellipsis any more (CHECK YOUR EMAIL, the report / block sheet).
  On the Founders wall (Show more, Retry, Join the wishlist), CHECK YOUR EMAIL (BACK, SIGN IN, Send it again, Use another
  email), the report sheet and blocked list, the EDIT COVER sheet and the Wishlist's DOM pills. BACK on CHECK YOUR EMAIL
  is still sized from its words (FEAT-2026-1226-0104), now words / 0.62.
- The Founders wall on a phone sits on glass (FEAT-2026-1228-0026): the header (kicker, title, sub), the count with its
  label and the call to action each sit on a glass sub-card in the panel's own glass (the panel colour and line, the page
  blurred behind it), and a title's image background is dimmed (a scrim of the page colour) and blurred behind them.
  Each line reads at 4.5:1 (the title 3:1) against the sub-card laid over the page; a sub-card whose ink could not reach
  it is drawn more opaque. Tablet and desktop draw as before; a title's served look (colors.page, colors.card, the one
  glass layer) is kept.
- CHECK YOUR EMAIL (`Signup.mountInbox`) keeps its frame inside the safe area where the element meets the screen's edge
  (FEAT-2026-1228-0028): the notch and the home bar on a phone held upright (`env(safe-area-inset-*)`, under
  `viewport-fit=cover`), as the wishlist does. Checked at 1125x2436 (375x812 @3x, insets 44 / 34) and 720x1600 (360x800
  @2x). It also tells the game when it is up and when it is gone, so the game hides its own top-right corner buttons:
  `opts.onSignInPage({ shown, screen: 'inbox' })` and `TygaZen.Events.on('signInPage', fn)`. The seat screens are full
  pages over the game already.
- Tests: juice-pages 20/20 (11/20 on 0.43.1: the floors at 375x812, 820x1180 and 1920x1080 on the Founders wall, the
  Wishlist, CHECK YOUR EMAIL, the report sheet, the blocked list, the seat screens and the EDIT COVER sheet; the window's
  tier in a narrow box and a served floor of 12; the 62% plates; the Founders phone glass and contrast in the default
  look, Cryst-9 and a red page; the safe rect at both phone sizes; the signInPage hook).

## 0.43.1 (2026-12-27)

- The cover sheet as Chessingo asked: each group takes its own column count and never leaves a lone tile when a smaller count avoids it (4 covers at three across lay out 2x2; theme `coverColumns` / option `columns`, 1-4).
- Cancel and SAVE are one width and one height (theme `buttonHeight`, at least 44); a disabled SAVE keeps readable words (the fill fades; theme `disabledInk`); theme `secondaryStyle: 'outline'` for Cancel.
- The sheet opens at the worn cover's group, with a fold fade at the list's foot.
- The 3D Reveal: a Reveal still running after 6 s turns its one button into the primary Continue (BUG-2026-1227-0102).

## 0.43.0 (2026-12-27)

- The wizard's row of two on CHECK YOUR EMAIL (`Signup.mountInbox`): BACK is as wide as its words (44 at least) and the
  main pill takes the rest of the row; when the two cannot share a line the main pill has the full width and BACK sits
  centred over it. It was two equal halves. The same ruling as Godot v0.36.1 and com.tygazen 0.37.0 (REROLL on the roll
  step, Chessingo via unity2godot, 26 Dec; FEAT-2026-1226-0104). The seat screens keep their rows.
- No pill draws a gleam under a gloss theme on CHECK YOUR EMAIL or the report / block sheet (the glass law of 5 Dec), as
  Unity 0.36.1 did: the white bar across the top of the main and secondary pills is gone; the face, the stroke and the
  label's drop stay (BUG-2026-1225-0700).
- CHECK YOUR EMAIL (`Signup.mountInbox`, and the seat's code step that draws it): "Send it again" and "Use another email" are
  quiet pills in the seat check's chip look (field colour, 2 px stroke, fully round, 44 tall, as wide as the words) in one
  centred row that wraps. They were underlined words, and every action in a game's UI is a button or a chip (reported by
  Chessingo, 25 Dec; BUG-2026-1225-0534). BACK and SIGN IN keep their widths.
- `Signup.resend()` answers in the same shapes as `Signup.login()` and `Signup.claim()`: `{ ok: true, sentTo }`, or a
  refusal with `step: 'resend'`, `error` (the game center's own sentence when it sent one), `status`, `field`,
  `reason`, `retryIn` and the next `check` at the top. It used to hand back the raw answer, so a page read a refusal
  inside `r.data` for resend and at the top for the other two (reported by Blow Your Mine, 25 Dec). `r.data` and
  `r.status` are still there, so a page that reads them keeps working. One difference: a 200 whose body says
  `ok: false` now answers `ok: false`, as login does (BUG-2026-1225-0320).
- `Account.openProfile()`: `<gameCenterUrl>/account/profile`, the "Edit on Tygazen" link, opened and answered exactly as
  `Account.openDelete()` (new tab with `noopener` in a browser; the URL alone in Node). Signed in on the hub the member
  lands on the profile editor; signed out, the hub asks for their email or handle and the sign-in link lands there
  (it used to land on the feed). Needs game center 1.0.549 or later (BUG-2026-1225-0145).
- `Session.adoptRenew(answer)`: keeps the device renew secret your server got from
  `POST /api/v1/players/exchange { code, renew: true }`, so a player who came back on the browser redirect
  (`?tz_code=`) can `Session.renew()` next session with no email. Until now only a waited sign-in (a claimed poll) left
  a secret on the device. True when kept; false, nothing changed, when the answer carries none (the game center sends
  none for a seat's code or a code that already came with a secret); a different secret kept before is retired at the
  game center. Needs game center 1.0.549 or later (BUG-2026-1225-0146).
- Types and docs only: `Signup.login()` and `Signup.resend()` name their first argument `usernameOrEmail`. Both always
  took a username (the member's handle, a leading `@` allowed) or an email; `resend` was typed and documented as an
  email alone (BUG-2026-1224-1234). No behaviour change; the wire field is still `email`.

## 0.42.0 (2026-12-24)

- SIGN IN WITH A USERNAME, where to read about it: nothing changed in this package for it at 0.42.0. `Signup.login()`
  has taken a username (the member's handle, a leading `@` allowed) or an email in the same argument since 0.29.0;
  see that entry. What 0.42.0's release note announced is the wording: Tygazen's own log-in screens (Unity, Godot and
  the game center's pages) now label the field "Username or email", and a page with its own log-in form should drop
  any email-only check and say the same (note added 25 Dec after Blow Your Mine looked for it here).
- While the words wait, the real goal card, panel, hint, crumbs and recentre are hidden outright (visibility), not just their contents:
  the skeleton alone stands for them, so no "0 harvesters", no See all and no second frame under its bars (seen on the sign-off
  captures). The captures come from `TZ_CAPTURE=<dir> node --test --test-name-pattern=captures test/kbd-screens.test.mjs`.
- LOADING SKELETONS (FEAT-2026-1224-0160, Cropsicles 24 Dec): no view is ever an empty box between the mount call and
  its first answer.
  - The wishlist writes its skeleton in `Wishlist.mount()` itself, before any read and before the view is built (it was
    an empty shadow root for one task, which hid the page's own placeholder): faint rings round the middle, the goal
    card's bars and the join panel's bars, in the title's look when one is known and the page's or the default one
    otherwise. Each view keeps it over itself until the tree answer is drawn: rings on the map, rows in portrait.
    `::part(skeleton)`, `role="status"` with `aria-busy`, copy key `loading`.
  - The founders wall's count is a shimmering bar the count's height while the first read is out (it was a "…"); the
    heading and the 12 skeleton cards were already drawn at mount. Copy key `loading`.
  - Both shimmer, and hold still under reduced motion (the OS setting, or `reducedMotion` on the wishlist).
  - Tests: kbd-screens (map and portrait with the tree read held; the wall with its read held).
- THE FOUNDERS WALL AND THE WISHLIST, CROPSICLES' 23 DEC FINDINGS (as com.tygazen, where the web draws it).
  - ONE GLASS LAYER (BUG-2026-1223-0932, 0933 its duplicate): in a title's served look a founder's card drew the served
    field colour, a darker panel inside the framed glass. It now draws no fill (`.card`, its face ring and the skeleton);
    the panel's glass runs edge to edge and the card keeps its cardLine hairline. Legibility wins: where the card's
    texts would not read at 4.5:1 on the panel without it (a red page), the least-raised card stays (BUG-2026-1218-0004).
    A page that sets its own `card`, and the default look, are unchanged. Show more keeps its fill.
  - A FAILED READ KEEPS THE LAST WALL (BUG-2026-1223-0935; UI GDD 6.2 offline: the last copy): a failed wall read drew
    "--" and an empty panel. The first page of the last answer this page read for the title (in memory, per game
    center, title and test mode; never localStorage) now opens `Founders.mount` at once while it is read again, and a
    read that fails keeps the wall drawn with the reason and Retry over it (`.msg.stale`). With no wall read yet the
    count and its label are hidden (never "--", Q9) and the reason and Retry show as before. `reload()` with a wall
    drawn keeps it until the answer.
  - A FACE WAITS AS THE HANDLE'S INITIAL (BUG-2026-1223-0935): `.ava` is now a ring holding the handle's first letter
    (`.ini`, the pixel face, dim) with the picture over it once it loads; a founder with no picture, or one that fails
    to load, keeps the letter. It was an empty ring.
  - 16 FROM A PHONE'S EDGES (BUG-2026-1223-0934, UI GDD 4): the wall's side padding on a narrow element is 1rem (was
    .6rem, 9.6 px).
  - THE MILESTONE BAR FILLS TOWARD THE NEXT MILESTONE (BUG-2026-1223-0936): it filled toward the last one (68 of 25,000
    on prod: 0.27%, an empty bar under "Next: ... at 1,000"); now toward the one its line names (6.8%), full once every
    milestone is reached; the map and the portrait (`goalFill` in wishlist/ui.js). The served goal copy is the hub's.
  - Nothing to port for BUG-2026-1223-1042 (the wall is inline: Esc and a pad's East already call `opts.onBack`),
    -0931 (the web's wishlist and wall pills never drew a gleam) or -0930 (the web draws no CLOSE pill; the map's
    node card closes with ×).
  - test: kbd-screens + 1 (a failed read keeps the last wall with Retry, Retry reads it again; with none, no "--" and the
    count hidden; faces as initials), founders + 1 (goalFill: 68 of the next 1,000, the old fill as the control, full).

- THE REVEAL'S WORDS ARE com.tygazen's (UI GDD 7d.2 / 7d.3, WizardScreen.BuildReveal / BuildDone). The Reveal draws no
  title; one caption line, `@handle` and "This is you, in 3D.", leads the actions' row under the body with Skip at its
  end (`.tz-reveal.tz-actions` > `p.tz-reveal-caption` (`span.tz-handle`, `span.tz-reveal-title`) + `button.tz-skip`).
  The explainer left the Reveal for Done in 3D, under the body and the handle line (`p.tz-handle-line`,
  `p.tz-hint.tz-done-explainer`): "Your face, now in 3D. It goes with you to every Tygazen game. Change your look any
  time from the lobby." The handle is the signed-in player's (Session.player, handed in by Signup.mount), else the one
  `claimed({ handle })` names or the builder's claim sent, else "you". New mount option `brand` (default 'Tygazen',
  Unity `TygaZenTheme.Brand`). Not on the web (the page's own): Done's member link, board row, Copy link and Play;
  the 2D Done is unchanged. With the explainer gone the phone in portrait's Reveal card share is 0.716 (was 0.606), so
  its card gate at 0.63 is no longer a TODO; card share at 1920x1080, 1280x800 and 844x390 0.767, 820x1180 0.756 (the
  card is the test page's). test/voxel-reveal-frame checks the words at every size (no title, the caption on Skip's
  row and one line, the explainer on Done only); signup-wizard checks Done's words in Node.

- THE REVEAL'S BODY HOLDS 0.70 OF THE CARD IN A SQUARE TILE (as com.tygazen 8ce4bbd BodyPreview.CubeFill). In a
  square tile (a tablet in portrait, a phone in portrait) the Reveal's fit was bound by the WIDTH of the cubes' flight
  (they pop toward the viewer as the body turns), so the body got less of the height: 0.692 of the card at 820x1180.
  `STAGE.CUBE_FILL` 0.94: the Reveal's points keep the cubes apart from the body (the idle turns, the wave, the flat
  face) and the fit's limit is max(body w, body h, cubes h, cubes w x FILL / CUBE_FILL); the first estimate, the
  centring and the box stay the union's, and the camera still holds from the first frame (no face zoom).
  `fitView(pts, fov, aspect, fill, lift, cubes, cubeFill)` takes the cubes apart (without them, unchanged). Least body
  share of the card / of the tile, every frame at 1/60 s: 820x1180 0.714 / 0.791 (was 0.692 / 0.766), 390x844 0.606 /
  0.790 (was 0.588 / 0.766), 1920x1080, 1280x800 and 844x390 0.707 / 0.817 (was 0.703 / 0.813). Least margin inside
  the tile 0.028 in the square tiles (was 0.043; gate 0.02), 0.044 in the wide ones. test/voxel-reveal-frame measures
  the share of the CARD's inner height (Unity BodyShare) beside the tile's, gates both, and runs at 820x1180 and
  844x390 too (the phone in portrait's card share, 0.606 with the explainer still on the Reveal, passes once the
  Reveal's words are com.tygazen's, above).

- THE ADOPTED GUEST, ITS REFRESH, "NOT YOU?" AND DELETE MY ACCOUNT (hub FEAT-2026-1209-0077, the same surface as
  com.tygazen and Godot; methods only, no new UI). `Session.adoptGuest(answer)` keeps the hub's
  POST /api/v1/players/guest answer (your server's) in memory only, never `localStorage`; a TypeError, and nothing
  changed, for null, `guest !== true` or no `signupToken`. `Session.guest` is `{ personaKey, handle, expiresAt }` or
  null, never the token; `isGuest` is unchanged. `Signup.mount`'s claim, `Signup.claim`, `client.claim` and
  `Signup.openHub` send the adopted token as `guest` when no `guestToken` is passed (an explicit one still wins); a
  claim that goes through, a claimed poll or code, and `Session.signIn` clear it. New init option `guestRefresh: () =>
  Promise<answer>` and `TygaZen.setGuestRefresh(fn)`: a claim that sends the ADOPTED token asks it first when the
  token has under 60 s left, and once more, with one retry, when the hub answers 400 `field: 'guest'`, `reason:
  'expired'` (the hub checks the guest before the human check, so the answer goes again). Never on another reason,
  never for an explicit `guestToken`, never a loop; no hook, a rejection, a null or a second refusal leave the hub's
  message as the answer. `Session.notYou()`: `signOut()` exactly, then `Events` `'signedOut'` (signOut sends none).
  `Account.openDelete()`: `<gameCenterUrl>/account/delete` in a new tab (`noopener`) in a browser, nothing opened in
  Node, the URL answered either way; it does not sign out.

## 0.41.1 (2026-12-22)

- THE REVEAL FRAMED WHOLE (BUG-2026-1221-0055, as com.tygazen d96edeb BodyPreview.RevealPoints / Fit): the Reveal's
  camera is fitted once over everything the Reveal draws and holds from its first frame to the last, and on into Done
  where the wave carries on: the flat face, the cubes' flight at the turn each moment is seen at (they pop toward the
  viewer), the idle body at every eighth of a turn, and the Wave clip sampled across its length (its raised arm) at
  the turns the turntable carries it while it plays. The larger of the projected height and width fills 0.91 of the
  frame (`STAGE.FILL`, the eye `STAGE.LIFT` 0.04 of the height above the centre) and the projected box is centred so
  the margin is even; a new frame shape refits. The zoom onto the flat face and the pull back from it are gone
  (`STAGE.FACE_FILL` and `STAGE.CAM_PULL_S` removed). The Body step's view is unchanged. The stage answers its
  `camera`. Measured in Chrome on the real rig, every frame of the morph and the wave: the body 0.813 of an 816x520
  tile at its least (1920x1080 and 1280x800), 0.766 of a 326x326 square tile on a phone in portrait (390x844); what is
  drawn stays 0.043-0.046 of the tile inside its edges; the 0.41.0 camera measured -0.592 there (the body cut).
  On the web the handle check runs inside `Signup.claim`, which the game's own page awaits, and the Body step draws no
  explainer line, so com.tygazen's late-handle-check guard and Body line balancing have nothing to apply to here.

## 0.41.0 (2026-12-18)

- THE PAD KEYBOARD ON THE SIGN-UP CODE STEP (BUG-2026-1218-0025, UI GDD 15.3 item 6, as com.tygazen and Godot): CHECK
  YOUR EMAIL (`Signup.mountInbox`) opens the numeric pad keyboard when its code field is activated from a pad, as the
  seat screens do: a slot at the foot of the column after the actions and links; South types, East deletes, Start
  submits, Esc or a physical key closes it; the sixth digit submits as before; a key or a tap opens nothing.
  `mountInbox` returns its `nav`, as `Seat.show` does. On the web the handle and email steps are the game's own page.

- THE SIGN-UP AND SEAT PILLS KEEP THE SIGNED-OFF LABEL (BUG-2026-1218-0015, as com.tygazen WizardScreen / SeatScreen
  AccentPillInk / SecondaryPillInk and Godot 0.35.0): CHECK YOUR EMAIL's and the seat screens' filled pills (`.pri`,
  `.sec`, inbox.js, which the seat screens share) drew the inks `legible()` nudges (Cryst-9's white became #262626).
  `legible()` now also keeps the game's own inks (`accentPillInk`, `secondaryPillInk`) and the pills draw them with
  `pillLabelCss`: Cryst-9 primary white on #1f9eeb outlined #166fa4 (5.46:1); a Cropsicles candy green primary white on
  #3ec43e outlined #121212 (18.73:1) and its secondary white on #3385f0 (3.65:1) outlined #245da8 (6.55:1); the hub
  default, a red accent and the page-set CROPSICLES_THEME unchanged (byte-identical CSS). The pad keyboard's keys and
  the safety sheet keep the nudged inks, as Unity's do. THE FOUNDERS WALL'S CALL TO ACTION IN A TITLE'S LOOK (as
  FoundersWallScreen.ThemedPill): with a served accent, Join the wishlist is the accent with the served accentInk (else
  white) through `pillLabelCss`: Cryst-9 white on #1f9eeb outlined #166fa4, the candy white on #3ec43e outlined
  #121212, red white on #e3122f (4.78:1, no outline); with no served accent (the default) it is as it ships.

- THE FILLED WISHLIST BUTTON KEEPS THE SIGNED-OFF LABEL (BUG-2026-1218-0014, as com.tygazen AccentPillInk /
  AccentPillOutline, Unity 0.31.0, BUG-2026-1212-0023, UI GDD 15.5): the portrait's and the map's Wishlist button drew
  `buttonInk`, the served accentInk nudged to read on the button (Cryst-9's white became #262626 on #1f9eeb). The label
  is now the served ink as it is (`accentPillInk`), and where it is under 4.5:1 on the fill it is drawn with an outline,
  a 1 px text-shadow ring in the fill darkened 30 % (else near-black), which reads at 4.5:1 against the label
  (`pillInk` / `pillLabelCss` in title/theme.js). Cryst-9: white on #1f9eeb (2.94:1) outlined #166fa4 (5.46:1);
  Cropsicles' candy green: white on #3ec43e (2.29:1) outlined #121212 (18.73:1); a red accent: white (4.78:1), no
  outline; the default: #14161b on the lime gradient (7.37:1), no outline. The founders wall's Join the wishlist takes
  the same rule on its own ink (the page colour on the heading colour): it reads in every look tested (12.53 / 14.74 /
  4.78 / 14.30:1), so no outline. `buttonInk` keeps its nudge for its other uses (the share and copy buttons, the
  hint); a page that sets its own `buttonInk` sets the label. Default, red and every founders wall byte-identical.

- A SPACE KEY FOR THE GUEST CALLSIGN (BUG-2026-1218-0012): the callsign defaults to "GUEST 2", but the pad keyboard
  opened on it was the handle / email layout, which has no space, so a pad player who deleted the default could not
  type the space back. New pad-keyboard kind `callsign` (`OSK_LAYOUTS.callsign` / `callsignWide`): the text keys in the
  same order, six or ten a row, then one last row holding a single Space key the full width of the keyboard, drawn as
  the word (`OSK_LABELS.space`, aria-label "Space"). `oskApply(v, 'space', { kind: 'callsign' })` appends a space;
  the text and numeric layouts never do. The seat screens' callsign field opens `callsign`; the code stays numeric,
  the handle / email stays text; a physical keyboard is unchanged. The wide layout keeps its own Space row: on a
  phone on its side (844x390) the keyboard with its echo is 354 tall and fits. Tests: nav (layouts, oskApply, the
  rendered key, the CSS span), kbd-screens (a pad on the callsign field, 360x740 and 844x390: East deletes to GUEST,
  the d-pad reaches Space, South types it, PLAY seats "GUEST 2").

- THE CONTRAST LEFTOVERS (BUG-2026-1218-0004, aligned with com.tygazen): (1) a part's pill in the portrait list: its
  SOON (the palette's dream #b34fff on the world pill's #4a432f, 2.56:1 in every look) and its count take `onPage` with
  the pill's fill as the surface: the node colour when it reads at 4.5:1, else the pill's ink (`nodeText`), else
  near-white / near-black; SOON is now white there, 9.87:1. (2) The filled Wishlist button already reads in every look
  (`buttonInk` = `readable(accentInk, 4.5, button)`: Cryst-9 #262626 on #1f9eeb, 5.15:1); unchanged, now asserted.
  (3) The crumbs' "›" is decoration (WCAG 1.4.3 exempts it from contrast): it keeps the line colour and is
  `aria-hidden="true"`, never focused. (4) The founders wall over a red page: its see-through card left no ink at 4.5:1
  (near-black 4.19:1); `cardThatReads(card, under, min, ink)` (src/title/theme.js) raises the card's alpha the least
  that lets the card's ink, near-white or near-black read (the red look: white 0.05 -> 0.126, near-black 4.53:1), and
  returns a card whose ink reads exactly as given, so the default and Cryst-9 walls are pixel-identical. Tests: the
  card-text test's near-white / near-black exception is gone; new own-fill test (pills, Wishlist, the wall's call to
  action, default, Cryst-9, red), separator test (aria-hidden, tabIndex -1, crumbs in the key order), cardThatReads test.

- TEXT ON A CARD READS ON THE CARD (BUG-2026-1218-0003; com.tygazen `WishlistTreeScreen.OnCard`): on a served look
  whose accent is its page red (and no card colour of its own), the accent texts on the wishlist's cards (the goal count,
  the Next target, the launch tag, See all, the node card's badge, name, tags and "Pick one", the backed node on the
  signup card, an open category's name, the crumbs' current one) read 2.56-3.74:1 on the dark see-through cards, and the
  founders wall's numbers and Since dates 1.95:1 on its see-through cards. Each card text now takes the same rule as the
  page text, `onPage`, with the CARD as the surface: `cardOn(card, under)` (src/title/theme.js) lays the card (a colour
  or a gradient's stops, with their alpha) over each stop of the page; the text keeps its colour where it reads at 4.5:1
  there, else the card's ink (`text`), else near-white / near-black. No new theme slot.
  - Wishlist portrait and map: goal card (chip), signup card, category and map node card (panel), portrait node card
    (field, on the page or in a category); also a category's count and Soon, the position, the share link, the
    message and branch lines on the signup card (same keys on the same cards; not drawn in the measured states).
  - Founders wall: a founder's card (card over panel over page): number, handle, Since, tier, Show more; the panel's
    message and retry.
  - The default look draws byte-identical. Cryst-9 changes only where it failed: its accent on its secondary goal card
    (the Next target and See all, 3.97:1) takes its ink. On the red look's founders cards nothing reaches 4.5:1 (white
    over red, lightened by the see-through panel), so they take the rule's last step, near-black, 4.19:1 (was 1.95-4.20).

- TEXT ON THE PAGE READS ON THE PAGE (BUG-2026-1218-0001; com.tygazen 668504d, `WishlistTreeScreen.OnPage`): lines drawn
  straight on the page, not on a card, took the card's tokens, so a title whose served page colour is its accent (or
  whose default muted grey sits on a red page) got unreadable text. Each such line now takes `onPage` (src/title/theme.js,
  beside `contrast` / `readable`): its own colour when it reads on every stop of the page (4.5:1 body, 3:1 a large bold
  heading), else the theme's on-accent ink (`buttonInk`, the served `accentInk`), else near-white `#fafafa` /
  near-black `#121212`, whichever contrasts more. No new theme slot.
  - The wishlist portrait: the kicker (WISHLIST NOW, only the top bar's: the signed-up card's kicker is on the card),
    the heading, the lead and the resting line.
  - The founders wall (the same defect, found by the new test): the kicker, the title, the sub line, the count, its
    label and the line under the call to action. A served colour was already nudged on the page; the default muted grey
    on a served red page was not (2.22:1). The wall has no on-accent ink, so it goes to near-white / near-black.
  - The wishlist map: its one page line, the hint (dim at 80%); where dim does not read it takes onPage's colour at 100%.
  - A look whose page text reads is drawn as before: the default and Cryst-9 portraits are byte-identical before and
    after. One that did not is not: verify's 0.36.x theme (cream page #f3efe6) drew the portrait's kicker in its info
    blue #1971c2 at 4.38:1, under 4.5; it now takes the on-accent ink (#1a1a1a), so `npm run verify` against a
    TYGAZEN_BASELINE_DIST from 0.40.0 reports that portrait as DIFFERS (the map is pixel-identical).
  - Tests: test/kbd-screens.test.mjs + 3 (headless Chrome, read off the drawn DOM: every text whose nearest painted
    surface is the page, in the default look, Cryst-9 cyan and a served red page with a red accent and heading, on the
    portrait, the founders wall and the map; onPage's order and the resting line). Mutation (onPage returning the colour
    unchanged) fails all three.

- KEYS AND PADS ON EVERY TYGAZEN SCREEN (UI GDD 15.3 items 1-10, FEAT-2026-1217-0078, Cropsicles desktop), through the
  one focus manager (`src/identity/nav.js`), no new pattern:
  - Newly wired: the face builder and its nine tabs (`Signup.mount`, and the wizard's 3D steps through it: Esc is the
    wizard's Back, on Customise the game's `onBack`; Start is `onPrimary`), the wishlist map and portrait list and their
    signup card, the founders wall. Already wired, now complete: CHECK YOUR EMAIL, the report sheet, the blocked list,
    the seat screens. The SDK has no web screens of its own for the join email / handle steps, profile, clans or news
    (the game's page draws those; see the wizard's header), so there is nothing there to wire.
  - First focus (item 1): CHECK YOUR EMAIL opens on its code field (`autofocus: false` to opt out); the report sheet on
    its first action, the reason step on its first reason, the note step on the note; focus survives every redraw.
  - Enter (item 8): in a single-line field it presses the step's primary action (SEND CODE, SIGN IN, the wishlist's
    signup button); in the report note it stays a new line. A Cmd/Ctrl+V of the whole code (spaces and a dash ignored)
    anywhere on a code step fills the boxes and submits (`pastedCode` in src/identity/inbox.js).
  - The human check (item 9): the number keys 1-9 press the tiles in reading order (`[data-pick]`), never while a text
    field has focus; Enter / Space on the focused tile.
  - Esc = BACK everywhere: a step's BACK, a sheet's close (the reason and note steps step back first), an open wishlist
    card closes, else the game's `onBack`. The ring shows only after a key or pad (`:focus-visible` semantics, drawn
    from `data-nav`), in the title's `focusRing` (now read from the served theme on every screen) at 3:1.
  - Inline screens (in the game's page) keep the page's Tab order at their ends, leave a key an element already handled
    to it, and poll the pads only while focus is inside them (no frame at rest).

- THE SEAT SCREENS, CONTROLLER NAVIGATION, FULL-SCREEN PAGES (UI GDD 15.1-15.3, for capture sign-off; FEAT-2026-1217-0026,
  Cryst-9 FEAT-2026-1217-0020, Cropsicles FEAT-2026-1217-0006):
  - `TygaZen.Seat.show({ host, seatIndex, device, theme, copy, sessionId, el, onDone })` draws A choose (I HAVE A
    TYGAZEN / PLAY AS GUEST), B invite (handle or email, the human check), C the 6-digit code (the 13.1 step and states,
    5 minutes, 3 tries), D seated (avatar + handle, or a guest callsign, 12 characters, default `GUEST 2`), each headed
    PLAYER 2 (3, 4), in the 15.2 words. `done` resolves `{ ok, seatIndex, isGuest, seat, handle, personaKey?,
    avatarUrl?, returnCode }`, a guest seat, or `{ ok: false, cancelled: true }`. `src/identity/seat-ui.js`.
  - One focus manager for every SDK screen (`src/identity/nav.js`): order by where things are drawn, Tab / arrows /
    Enter / Space / Esc = BACK, the Gamepad API (d-pad and stick with a 0.5 deadzone and 180 ms repeat, South / East /
    Start), `device` so only the player's own pad drives a screen, the `focusRing` token at 3:1 shown only after a key or
    pad, and a pad keyboard (numeric for the code; letters, digits and @ . _ - for a handle). Wired into the seat
    screens (modal), CHECK YOUR EMAIL and the blocked list (inline: only when focus is inside), and the report sheet.
  - Full-screen page mode as theme options (`src/identity/page.js`): `page`, `pageImage` + `pageScrim` (default 40% of
    the page colour), `focusRing`, `dimOverGame`; the column follows the window (phone less 16 a side, tablet 560-720,
    desktop 40% clamped 640-960) and the tier is the window's. Applied to the seat screens; every existing screen's
    look is unchanged (verify: pixel-identical to 0.40.0 with no theme and with a 0.36.x theme). The served theme's
    `colors.pageScrim` and `colors.focusRing` are read.

- SEATS (LOCAL MULTIPLAYER), game center FEAT-2026-1217-0026, the same names as com.tygazen's `TygaZen.Seat`:
  - `TygaZen.Seat.emailCode(handleOrEmail, hostPersonaKey, sessionId, { returnUrl?, check? })` posts
    `/auth/join/login` with `seat: { host }` and answers a seat (`poll`, masked `sentTo`, `sessionId`, kept on the seat
    and never sent) or a refusal `{ ok: false, step: 'seat', field, reason }`: `seat_host_unknown`, `seat_self`, or the
    human check and the cap as on `Signup.login`. `GameCenterClient.login` takes `seat: { host }`.
  - `seat.redeem(code)` posts `/auth/join/code` and answers `{ ok: true, handle, personaKey?, avatarUrl?, returnCode }`;
    `returnCode` is one use, for your SERVER to exchange at `POST /api/v1/players/exchange`. Refusals keep `reason`:
    `wrong_code` (`triesLeft`), `too_many_tries`, `code_expired` (`TygaZen.Seat.REASONS`). Nothing is stored; a
    `renewSecret` in an answer (the hub sends none for a seat) is revoked at once and dropped.
  - `TygaZen.Seat.guest(callsign)`: local, no network; `isGuest: true`, the callsign, and the stock face
    (`Avatar.placeholder`) as `avatarUrl`.
  - The rules (README "Seats (local multiplayer)"): P1 stays signed in; P2 is an invited Tygazen (email code) or a
    guest; a guest match earns nothing (post nothing; `guestMatch: true` gets 409 unless the title set
    `guestMatchEarns`); tag results `seating: "same-screen"`; a same-country 1v1 earns no country points, but ratings
    and badges count.
  - test/seat.test.mjs: seat.host on the wire, a seat answer with no renew secret, the defensive revoke, every refusal,
    a guest sends nothing, and Player 1's kept session and renew secret byte-identical after a seat redeem.

## 0.40.0 (2026-12-15)

- THE TITLE THEME'S FOUR SLOTS ADDED 15 DEC (UI GDD 12.3 "Added 15 Dec", chessingo's BUG-2026-1215-0006; the hub serves
  them on the title theme, services/titleTheme.js typeOf). On the wishlist (map and portrait list), the founders wall,
  the report / block sheet and the sign-up wizard's CHECK YOUR EMAIL step:
  - `type.heading { family, url? }` and `type.button { family, url? }`: the heading lines' face and the pill labels'
    face, cleaned, loaded (a CDN url under its private alias, font-display swap, once per file) and stacked exactly as
    `display` / `body` / `pixel` are. A page may set `theme.type.heading` / `type.button` (a family it loaded) or
    `fontHeading` / `fontButton` (a whole stack); the page's wins and the served file for that slot is not fetched.
  - `type.bold { title, heading, body, caption, button }`: each role's BASE weight. The default (title, heading,
    button true; body, caption false) is what each line ships with and adds no CSS; a role set the other way is 700
    (true) or 400 (false). Emphasis a screen draws on purpose is not a role and stays as it is: an error line, a
    handle, your own row, a link, a chip, the counts, a `<b>`. On a view: `boldTitle` ... `boldButton`.
  - `type.textShadow` widened to `{ color, x, y }`: x and y points in -16..16, colour `#rrggbb` or `#rrggbbaa`; any of
    the three unusable and the whole object is ignored (the default, no shadow, stays). It draws on the lines that take
    today's shadow (the headings; the wishlist's position line; the wall's count) at that colour and offset, the blur
    kept at today's 1.5 px. `true` is still today's shadow, `false` none.
  - No pill texture (GDD 12.3 DECLINED it).
  - The roles per surface (GDD section 3, as Unity's screens give them; the selector tables sit beside each view's CSS):
    wishlist title = the heading line (h1, the portrait's title), heading = the node card's name and the portrait's
    category names, buttons = Wishlist, Copy, See all, Recentre; the wall: title = its title, no heading line, buttons =
    Show more, Retry and the wishlist link; the sheet: heading = the step's question, buttons = its pills; CHECK YOUR
    EMAIL: title = its heading (Unity draws every step title as TypeRole.Title), buttons = its pills. Not a role on any
    surface: the pixel-face lines, fields and code boxes, the tree's own node pills (canvas and portrait parts).
  - With no theme, and with a theme that sets none of these keys (or sets them at their defaults), every screen is
    pixel-identical to 0.39.3: the CSS is byte-identical (test/title-theme.test.mjs), and in Chrome each surface is
    screenshot-identical to the 0.39.3 bundle with no theme and with a 0.36.x theme (scripts/verify-browser.cjs, with
    TYGAZEN_BASELINE_DIST pointing at a 0.39.3 dist/; without it those lines SKIP out loud). The same checks serve each
    slot alone and show only its own role's lines move, only that property.
  - BUG-2026-1213-0033 re-checked: type.floors, upperHeadings and textShadow are kept and applied (0.36.1, and on the
    CHECK YOUR EMAIL step since it took the theme); builder.frames is still not used on the web (no web builder frame).
  - Types: `TitleTheme.type.heading` / `button` / `bold`, `textShadow: boolean | TextShadowToken`, `BoldTokens`,
    `PageFonts.fontHeading` / `fontButton`, `TypeTokenKeys.boldTitle` ... `boldButton`.

## 0.39.3

- THE WISHLIST MAP ON A PHONE ON ITS SIDE (BUG-2026-1214-0213, BUG-2026-1214-0241; parity with com.tygazen 0.33.4).
  With Chessingo's real tree at 844x390 the panel ran across the bottom and left the field a 14-px strip: the root pill
  sat under the panel. In chessingo's own page the ELEMENT is shorter still (844x320, 932x370) and the open form was cut
  at its top edge.
  - The narrow layout (the panel across the bottom) is now 900 wide or less AND at least 3/4 of its width tall; a view on
    its side keeps the wide layout and, its safe area under 560 high, the short treatment: the compact form for a guest,
    a 360 panel, the node card a sheet over the panel's column (so the field keeps the band left of the panel), no hint
    line and no crumbs (in a ~180-high band they left an opened category's parts no room; Unity keeps its crumbs, a
    listed difference). A phone on its side reads in the phone tier (UI GDD 2: 844x390 is phone, 14).
  - The goal card keeps to the band left of the panel when the panel reaches up beside it; a card under 440 wide stacks
    its reward line under the count. The reward line is never cut (it was two lines and an ellipsis on a narrow view).
  - The panel is never taller than the element: it scrolls inside it.
  - In a band that short, pills the vertical parting cannot part are parted sideways too, and an opened category that
    still touches is laid in rows; a field that already fits is untouched.
- 44 TAPS (UI GDD 5 and Q6): See all (was 32), Recentre (40), Copy, the fields and the crumbs are 44 or more; a map
  pill's tap area is the drawn pill grown to 44 about its centre (the nearest centre wins between two). The Wishlist
  pill is an action pill: 44 on a phone on its side, 52 upright, 56 on a tablet or desktop. The web map has no
  screen-level Close (the page owns its navigation); the node card's close is 44.
- THE SAFE AREA: env(safe-area-inset-*) (non-zero under viewport-fit=cover), applied only where the element reaches the
  screen's edge, keeps the goal card, the panel, the node card, Recentre and the field clear of the notch and the bars.
- verify (Chrome): Chessingo's prod tree (test/fixtures/wishlist-chessingo-prod-*.json) at 844x390 and in 844x320 and
  932x370 elements, open, a category, See all and the open form; Cropsicles and the Chessingo-like tree at 844x390; a
  simulated notch (CDP Emulation.setSafeAreaInsetsOverride) at 844x390 and status/home bars at 1180x820; every card
  inside the element's safe area and none over another; every tap target 44; the Wishlist pill's height; every pill's
  tap area 44 with a probe under it; with the mouse, a tap 20 under a pill opens it and a dragged pill springs back;
  the goal card's reward line whole (no word broken) at 844x390, 844x320, 1180x820 and 1280x800.

## 0.39.2

- RELEASE FIX: 0.39.1 on npm was published from a dist built before its change, so it shipped 0.39.0's code (measured in
  Chrome from the published package: the sign-in code screen's pills still 52 on a tablet). A `prepack` script now builds
  dist from src on every `npm pack` / `npm publish`, so a package can no longer carry a stale build. Carries 0.39.1's
  change (tablet action pills 56) and the portrait wishlist of 0.39.0, both built fresh from this tag.

## 0.39.1

- ACTION PILLS AT THE FLEET HEIGHT (UI GDD 5, decided 14 Dec): on a tablet the sign-in code screen's and the report
  sheet's action pills are 56 tall (were 52; phone 52 and desktop 56 unchanged), as in com.tygazen 0.33.3 and Godot.

## 0.39.0

- THE WISHLIST IN PORTRAIT (UI GDD 14; Joe signed off the Unity screens 14 Dec, com.tygazen 0.33.1). `Wishlist.mount`
  on an element TALLER THAN WIDE draws the tree as a list instead of the radial map: the kicker on top; a header that
  scrolls with the list (heading, lead, the goal card with its reward line whole); one card per category (a 4-px bar in
  its colour, the name, its count, a chevron) whose parts open as the map's pills in wrapping rows; the node card inline
  under what it describes; the signup card pinned at the bottom, compact for a guest (the Backing line and the pill; the
  first tap opens the form), rising 12 above the on-screen keyboard (visualViewport; the list gives way, then the note,
  then the Backing line). One column: the width less a 16 gutter on a phone, 640 at most, centred, on a tablet. Section 3
  role sizes (22/17/14/16 phone, 28/22/18/20 tablet, 30/24/20/22 desktop) and the 14.3 heights. A square or wider element
  keeps the map exactly as it was. Turning the element redraws it in the other layout (a fresh tree read), keeping the
  typed handle and email and the node being backed; a field with focus holds the layout (a keyboard is not a turn). Same
  reads, tap rule, words, theme keys and served look as the map; no API change. The layout is chosen in the task after
  mount (no size read in the page's first task).
  - verify (Chrome): portrait at 390x844 and 820x1180, the map at 1180x820 and 1440x900; a part's pill tapped with the
    mouse backs it as the map's canvas pill does (same Backing line, same `planted`); every row and part reachable and
    tappable; every text at or over the tier floor with the roles at their sizes; keyboard, turn, idle frames and a
    served theme. The map's field, goal-card and frame-budget checks moved off 390x844 (now the list) to map sizes.

## 0.38.0

- GUEST PRESENCE (hub POST /api/v1/presence/guest, prod 1.0.501; Joe 14 Dec: the map is all players). A player with no
  Tygazen account counts on the title's players-online number and map while they are joined.
  - `Presence.joinGuest({ guestId, country }, { gameKey })`: one join from your backend, POST /api/v1/presence/guest
    with a progress or full key (presence:token, the same gate as the token route). Without a key it posts
    `<presenceProxyUrl>/guest` with the game's own player token. `guestId` is checked locally (8 to 64 of
    A-Z a-z 0-9 _ -, never a 24-hex personaKey: `guestId-required` / `guestId-invalid` / `guestId-is-a-personaKey`,
    nothing sent); `country` is sent upper-cased when it is two letters and left out otherwise (the hub counts it under
    ZZ). 200 is the hub's answer (`expiresAt`, `ttlSeconds` 120, `rejoinSeconds` 60); a refusal is
    `{ ok: false, error: 'http', status, code, detail }` with the hub's word.
  - `presenceProxyUrl` (new in init): a BASE, the client appends everything after /api/v1/presence (`/guest`).
  - `Presence.joinAsGuest({ guestId?, country? })` in the browser: joins through `presenceProxyUrl`, then again every
    `rejoinSeconds` the last answer gave while the tab is visible. Nothing is sent while the tab is hidden; shown again,
    it joins at once. `stopGuest()` ends it (no leave call: the guest stops counting within 120 s). Defaults: a stable
    id kept in this browser (localStorage `tygazen.guest`, `g_` + 32 hex; in memory when storage is blocked) and the
    region of the browser's language (`Intl.Locale(...).maximize().region`; `001`, `419` and no region are not sent).
    A signed-in Tygazen is never joined: `{ ok: false, error: 'signed-in' }` and, once,
    `[Tygazen] guest presence skipped: player is signed in`. A 400 `guestId_*` (and a 401, 403 or 404) stops the loop;
    a 5xx, a 429 or no answer keeps it, and the next beat tries again. `Presence.guestActive`, `Presence.guestId`.
  - `src/presence/guest.js` is a lazy namespace in the browser bundle, like the rest of Presence.

## 0.37.0 (unreleased)

- SIGN IN WITH A TYPED CODE (UI GDD 13, BUG-2026-1213-0050; hub POST /auth/join/code). The sign-in mail carries the link
  AND a 6-digit code, so a device with no mail app can sign in. Aligned with com.tygazen's typed-code wizard (Unity
  9637cf0): the same states, in the same order, with the same words.
  - `Signup.signInWithCode(poll, code, { signal })`: POST /auth/join/code with X-TygaZen-Title, body `{ poll, code }`.
    Only on the device holding the poll (no email + code form, 13.6 answer 4). Spaces and a dash in the code are dropped;
    a poll that is not the 64-hex token or a code that is not 6 digits is refused locally (`poll_required` /
    `code_format`) and nothing is sent. 200 answers exactly what a claimed `status()` read answers (renew secret kept
    the same way); a refusal keeps the hub's `reason`, `triesLeft` and `retryIn`. `signal` gives it up (`cancelled`).
  - `Signup.mountInbox(el, opts)`: CHECK YOUR EMAIL as SDK UI, in a shadow root, in the title's served theme over the
    report / block sheet's DEFAULT_THEME (CROPSICLES_THEME as a start), made legible. One centred column about 560 wide
    (phone: full width minus 16 a side). "We sent a link and a code to j•••@g•••.com.", "Open the link on any device, or
    type the code here.", the Code label, one input drawn as six digit boxes (48 px, never under 44, 8 gap;
    `inputmode="numeric"`, `autocomplete="one-time-code"`, `pattern="[0-9]*"`), the helper / error slot (the same height
    in every state), BACK / SIGN IN in one row (enabled at six digits; the sixth digit submits), then "Send it again"
    (with its 30 s wait, "Send it again in 24 s") and "Use another email".
  - The race (13.4): the poll keeps running; whichever of the link (opened anywhere) and the code finishes first wins.
    The code winning stops the poll (a read already out is dropped, its renew secret not kept); the poll winning aborts
    the code request (AbortController) and ignores its answer. `onClaimed(answer, by)` is called once.
  - The lines (13.1, 13.6 answer 6), `Signup.CODE_LINES`: wrong code (with "2 tries left." / "1 try left." at two or
    fewer; the boxes clear and focus returns to the first), run out ("Send it again" becomes the pill), too many tries
    (boxes disabled until a new code), too many from here (retryIn shown in minutes; digits kept), two-step account,
    age to confirm, account suspended, started in another game, offline (digits kept), and a hub without the route.
    409 `handle_taken` hands back to the page's handle step (`onHandleTaken`) with the hub's words.
  - RESEND that got through: "We sent a new link and code. Earlier ones no longer work. Check spam if you don't see it."
    (`Signup.RESENT_NOTICE`), empty boxes, the 30 s wait again, the same poll. A refused resend shows the hub's words (or
    "A link just went out. Try again in 45s.") and counts the hub's wait down.
  - No poll token (a hub older than 1.0.384): the link-only step (Unity's BuildInbox words), RESEND and USE ANOTHER EMAIL,
    no poll and no field.
  - `Signup.status(poll, { signal })` / `waitForClaim`: a read that lands after the stop is dropped (no renew secret kept),
    and the wait between reads ends at once on the stop.

## 0.36.1 (unreleased)

- THE TITLE'S TYPE TOKENS (BUG-2026-1213-0033, found by unity2godot 13 Dec). 0.36.0's `cleanTheme` dropped
  `type.floors`, `type.upperHeadings` and `type.textShadow`, which the hub serves and Unity 0.32.1 / Godot apply, so
  Cryst-9's headings (upperHeadings + textShadow) drew in mixed case with no shadow on the web. They are now kept
  (cleaned again: floors 12..32 per tier, as the hub's FLOOR_RANGE; booleans only) and applied on the wishlist, the
  founders wall and the report / block sheet, as Unity's TitleLook maps them:
  - `upperHeadings`: the headings take `text-transform: uppercase` (wishlist panel title + detail title, the wall's
    title, the sheet's headings; a handle is a name and is never upper-cased).
  - `textShadow`: the headings carry Unity's heading shadow, `0 1.5px 1.5px rgba(0,0,0,0.55)`; on the wall the count
    and on the wishlist the position line take it too (Unity's FoundersWallScreen / WishlistTreeScreen HeadingShadow).
  - `floors { phone, tablet, desktop }`: the smallest text on that tier. A floor above the default (14 / 18 / 20)
    scales the tier's whole type scale by floor / default, never under the floor (Unity's RoleSize); a floor below it
    leaves the scale and only lowers what may shrink to the floor (a long handle on the wall, the wishlist count, the
    wishlist's pills, Unity's MinText). Each view keeps its own tier edges (wishlist and wall: phone <= 600, tablet
    <= 1024; the sheet: <= 640, <= 1024), so no-theme layouts do not move.
  - On a view's theme they are `floorPhone` / `floorTablet` / `floorDesktop`, `upperHeadings`, `textShadow`; a page may
    set them there or as `theme.type.{floors,upperHeadings,textShadow}`, and the page's wins key by key.
  - `builder.frames` is still not applied on the web: there is no web builder frame yet. Left for later.
  - No theme, or a theme without these tokens (or with false / default-or-lower floors), adds no CSS at all: every
    screen is byte-identical CSS and pixel-identical to 0.36.0.

## 0.36.0 (unreleased)

- EACH GAME'S OWN LOOK ON THE WISHLIST, FOUNDERS AND SAFETY SCREENS (FEAT-2026-1212-0165, UI GDD section 12, Joe 12
  Dec). The hub serves a title's spec `theme` (the GDD 12.3 tokens: colors, shape, type, background, wishlist.palette,
  wishlist.saucer, founders.badge), cleaned, beside `copy` on the wishlist tree read, on every founders wall read and on
  Title.config. A title that declares none gets no `theme`, and every screen looks exactly as on 0.35.0.
  - Each view merges `{ ...DEFAULT_THEME, ...served, ...opts.theme }`: the page's own theme wins key by key, the
    title's served theme comes next, the default (Cropsicles' look for the wishlist and the wall, the hub look for the
    report and block sheet) last. The token-to-key table is GDD 12.3: e.g. `colors.heading` is the wishlist's and the
    wall's `accent`, `colors.accent` the wishlist pill (`button`, flat) and `accent2`, `wishlist.palette.supporter` the
    wishlist's `harvester`, `shape.buttonRadius` -1 the safety sheet's pill (9999).
  - The wishlist and the wall restyle from their FIRST answer (the wishlist before its words show, the wall before its
    cards). The safety sheet has no read of its own: it draws in the theme the wishlist or wall read brought, else it
    reads Title.config once per `init` and restyles when that lands. A title that serves none keeps the view as mounted.
  - The SDK cleans the served block again: a colour that is not '#rrggbb' or '#rrggbbaa', a number out of range, an
    unknown key, an asset off https://prodmedia.tyga.host/public/ is ignored and that key keeps the default. A served
    text colour is nudged to read at 4.5:1 on its surface (the safety sheet's `legible()` rule, now shared from
    `title/theme.js`); a page's own colours are the page's call, as before. Colours the wishlist mixes for its pills
    drop their alpha.
  - New: wishlist `background: 'image'` with `backgroundImage` (a served `background.imageUrl`), drawn over `bg` to
    cover the field; the wall takes a served image as its CSS background. A served font with a `url` (our CDN) is
    added to the page's `document.fonts`; a family without one is the page's to load, as before.
  - The report and block sheet keeps its see-through dim over the game (Joe 13 Dec, on the captures): `colors.page`
    is NOT mapped to the sheet's backdrop (GDD 12.3 had page -> safety `dim`). `page` colours only a surface the SDK
    owns whole: the wishlist field and the founders page. A page may still pass its own `dim`.
  - THE GAME'S OWN FONTS (Joe 13 Dec: "allow for the in-game fonts used by each game"). Per slot (display, body,
    pixel): (1) the page's own font wins: `theme.fontDisplay` / `fontBody` / `fontPixel` (a whole stack), or new
    `theme.type.{display,body,pixel}.family` (a family the page already loaded with @font-face); the served file for
    that slot is then not fetched. (2) A served family with a `url` (our CDN) is loaded into `document.fonts` under a
    private alias (`tz-<Family>-<hash>`) with font-display swap; the stack is `'alias', 'Family', <fallbacks>`, so the
    fallbacks draw at once and the file swaps in; a file that fails is removed from `document.fonts` and the text
    falls through to the page's own face of that family name (or an installed one), else the fallbacks. (3) No font
    anywhere: the default stacks, unchanged. The wishlist panel and detail titles now draw in a served or page
    `display` font (with none they stay in `fontBody`, as before). Only the slots a view draws are fetched (the sheet:
    display, body). Types: `PageFonts` on the wishlist, founders and safety `theme`.
  - Types: `TitleTheme`, and `theme` on the Title.config answer.
  - Not in this release: the sign-up wizard and the pixel editor (GDD 12.4 asks for the tokens as CSS custom properties
    on the editor root, but names no variables yet), `builder.frames`, and the Unity-only tokens (`youRow`, type floors,
    `upperHeadings`, `textShadow`).

## 0.35.0 (unreleased)

- EACH GAME'S OWN WORDS ON THE WISHLIST AND FOUNDERS SCREENS (FEAT-2026-1212-0077, Joe 12 Dec). Through 0.34.1 the
  wishlist view's default words were Cropsicles' crop-circle ones ("Plant your vote", "the whole field", "you are in the
  field"), so any title that did not pass every line itself spoke Cropsicles. Nothing visual changed: the default look
  (`background: 'saucer'`, Cropsicles' palette) is untouched; a per-game look is separate work.
  - The default lines are neutral now, with no game's vocabulary: "Join the wishlist", "Be first in. Confirm once, no
    account needed.", "Click a node to vote · drag to pan · scroll to zoom", "Voting on: the whole map", "You're on the
    list", "Queue position #N", "Not built yet · vote", "The map is resting. ...", the field's accessible name
    "<title> wishlist map", node kinds "Content" and "The whole map".
  - A title's words come from the hub: the tree read carries `copy` beside `noun` (the spec's wishlist.copy) and every
    founders wall read carries `copy` (founders.copy). Each line is the page's `copy` option, else the served line, else
    the neutral default; page options work exactly as before. The served noun applies when the page passes none.
  - A served line the view computes from a value is a TEMPLATE: position and numbered take {seq}, sentTo {masked},
    peopleHead {n}, peopleMore {shown} and {total}; every line may use {noun} and {title}. A name the view does not know
    stays as written. A page string for one of those lines is now a template too (it used to have to be a function).
    New lines: `mapLabel` (the field's accessible name). Served markup lines (metaBranch, metaDream, metaShipped) keep
    `<b>` and escape everything else; unknown keys and non-strings are ignored.
  - The wishlist panel's words and the hint line stay hidden (visibility, so nothing moves) until the first tree answer,
    or 1.5 s, so a page never shows the neutral words and then its own. The founders wall puts its served words in on
    its first answer. The founders kicker default says "on Tygazen" (was "on TygaZen").
  - Cropsicles' crop-circle words are now served from its own spec (data/games/cropsicles.js on the hub), verbatim, so
    its screens read as on 0.34.1.
- A title with NO milestones (the hub serves `totals.milestones` empty, no goal, no next) shows no milestone bar and no
  reward line, as `milestones: false` does: it used to say "All milestones unlocked!" over an empty bar (Cryst-9).
  A title with milestones keeps them, all reached included; `milestones: false` (Chessingo) works as before.
- The clip-telemetry notice ("[Tygazen] clip telemetry is OFF: set clipsProxyUrl ...") is `console.warn`, once a page,
  same text. As `console.error` on every page that loads the SDK it failed partners' no-console-errors checks (Cryst-9),
  and a second `init` said it again.

## 0.34.1 (unreleased)

- NO LONG TASK ON A WISHLIST PAGE'S LOAD (BUG-2026-1212-0031, Cropsicles on 0.34.0: the bundle's evaluation, `init`
  and `Wishlist.mount`, which their page runs in one inline module, made ONE task of 37 ms at CPU 1x and 81 to 132 ms at
  CPU 4x; and a 327-332 ms animation frame some seconds after load). No API change, nothing visible changed.
  - The browser bundle evaluates a namespace on first use. `dist/tygazen.browser.js` used to run every module's body
    at load, and an obfuscated module decodes its strings as its body runs: ~47 ms of a ~66 ms evaluation at CPU 4x was
    ~20 modules the page never called. Now Signup, Avatar, the body kinds, Clips, Roster, Progress, News, Care,
    Founders (and its UI), Title, Players, Rooms, Graph, Presence, Safety (and its UI), Reviews, Profile and the pixel
    editor (with DiceBear) run on the first read of their namespace. They are all still in the one file; nothing is
    fetched. `scripts/build-browser.cjs` does it for this bundle only and refuses if `dist/index.js` or `dist/browser.js`
    stop importing those namespaces the way it expects. The npm ES modules are unchanged. `src/index.js` reads namespace
    values (`DEFAULT_THEME`, `REASONS`, `ERRORS`, `pixelFace`, ...) through getters, so the same values, read later.
    One observable difference: `globalThis.PixelOptions` (internal plumbing for the editor, not an API) is set when
    the avatar, sign-up or the editor is first used, not at import.
  - The browser bundle's first-task modules (index, browser, identity/client, identity/session, identity/editor-slot,
    wishlist/index, wishlist/ui) carry base64 strings instead of rc4 (`scripts/build.cjs` obfuscates those seven a second
    time into `dist/.browser/`, which does not ship on its own). Measured at CPU 4x, cold, with the lazy namespaces: ~51
    ms with rc4, ~31 ms with base64. Every other module in the bundle, and every file of the npm build, keeps rc4.
    Control-flow flattening, dead code, the shuffled string array and its wrappers are unchanged for all.
  - `TygaZen.init` no longer builds the Clips runtime (its 2 s consent check and the consent report) at once: on the
    first Clips call that needs it, or when the page is next idle (`requestIdleCallback`, at most 2 s; a timer without
    it). Telemetry, recording and the consent report all still happen.
  - `Wishlist.mount` builds the view with everything but the canvas out of the layout and reads no width; the next task
    reads the host's width, sets the layout and type tier and styles and lays out the cards, the task after that the
    signup panel, and no frame draws before both. On 0.34.0 the parser's finish styled and laid out the whole view in
    the page's first task (~40 ms at CPU 4x).
  - The field's ambient frames make pill bitmaps only for the first 4 ms of a frame; a pill without one is drawn straight
    onto the field (the same drawing a busy frame does) and gets its bitmap in a later frame. A stale base layer is drawn
    straight onto the field in the frame that finds it stale and redrawn in the next. So no frame can rebuild every
    bitmap at once. Not reproduced here: the 327 ms frame did not occur on Cropsicles' page in headless or headed Chrome
    at CPU 1x or 4x (0.34.0, 1440x900, 1920x1080, 390x844, fast and slow network); this bounds the work that 0.33.2's
    caches can do in one frame.
  - Measured (headless Chrome, Cropsicles' tree, 1440x900, a page shaped like theirs, 3 runs each, medians): 0.34.0
    at CPU 4x, longest task to the first fit 90-94 ms warm and 121-136 ms cold; 0.34.1 none over 50 ms, warm or cold,
    at 1x and 4x, and none in the 25 s after load. CPU 4x warm / cold: bundle evaluation 25 -> 2 / 41 -> 6 ms, init
    7 -> 0 / 11 -> 2 ms, mount 13 -> 10 / 23 -> 20 ms. Cropsicles' real page with this bundle swapped in (headed
    Chrome, CPU 4x): 0.34.0 two long tasks (83 and 59 ms), 0.34.1 none.
  - The settled field is pixel-identical to 0.34.0 (18 captures: Cropsicles and Chessingo; open, a category, See all;
    390x844, 820x1180, 1440x900; reduced motion, plain background) and every pill rests at the same place with motion
    on (0.0000 px). Every namespace on the browser bundle answers the same keys, types and values as 0.34.0's.
- verify (Chrome, the packed tarball): a page shaped like Cropsicles' (the bundle imported by an inline module that
  calls `init` then `Wishlist.mount`), Cropsicles' tree, 1440x900, CPU 4x, cold (cache off, slow network) and warm: no
  task over 50 ms from navigation to the first fit, nor in the 25 s after load untouched; bundle evaluation, init and
  mount timed apart, and the longest animation frame said. The frame-budget checks are unchanged.

## 0.34.0 (unreleased)

- PROFILE WRITES (FEAT-2026-1212-0011, Joe 12 Dec: every Tygazen face can be changed from a game with the builder this
  SDK ships, and a game can rename a member's handle). New `TygaZen.Profile`, over the hub's
  `PATCH /api/v1/players/<personaKey>/profile` and `PUT /api/v1/players/<personaKey>/profile/face` (hub 1.0.476 on QA):
  - `Profile.update(personaKey, { displayName?, country?, handle? })`, `Profile.setHandle(personaKey, handle)`,
    `Profile.setFace(personaKey, face)`, plus `Profile.pixelFace(config)` and `Profile.ERRORS`. The display name and
    country PATCH (FEAT-2026-1209-0078) had no wrapper here before; `update` is it, and `setHandle` is the same PATCH.
  - Server-side with `{ gameKey }` (a key scoped profile:write), or from the browser through the new `profileProxyUrl`
    (a BASE: the client appends `/<personaKey>/profile` and `/<personaKey>/profile/face`, with the game's own player
    token and never a key). The README has the Express proxy a game copies, Retry-After passed through.
  - 200 answers `{ ok: true, status, personaKey, schemaVersion, servedAt, profile: { personaKey, handle, displayName,
    country, avatarUrl } }`. A refusal is `{ ok: false, error: 'http', status, code, detail, message, retryAfter? }`:
    `code` is the hub's word (handle_invalid, handle_length, handle_reserved, handle_taken, face_invalid,
    face_family_not_offered, unknown_field, nothing_to_change, not_a_member_of_this_title, guest_unverified, ...),
    and on 429 profile_rate_limited `retryAfter` is the Retry-After header in seconds (delta or HTTP date).
  - `update` sends only displayName, country and handle; `setFace` sends exactly one of `{ pixel }`, `{ spine }`,
    `{ fighter }`, and a pixel face as the hub's `{ seed, parts, colors }` (and `patch` when the face has one): the
    eight parts and eight colour slots of the hub's sanitizer, off (null) only where the hub allows it, hex without
    `#`. The builder's `probabilities` and any part or slot the hub does not know are not sent.
- THE BUILDER SAVES TO THE TYGAZEN. `Signup.mount`'s face builder (and the 3D wizard) gains `saveFace()`: the
  builder's current face goes to `Profile.setFace` for mount's `personaKey` (default the signed-in
  `Session.player.id`) through `profileProxyUrl`; `onSave(result)` hears every answer. On the first save the builder
  adds one status line under itself, `p.tz-hint.tz-save` (role status; "Saving...", "Saved to your Tygazen.", or why
  not; `data-state` saving | saved | failed | device), which `saveStatus: false` leaves out. Before a save the DOM
  is exactly 0.33.2's. Without `profileProxyUrl` (or a personaKey) nothing is sent: the face is kept on this device
  as before and the answer says `profile-not-configured` with `device: true`. The wizard's `save()` is unchanged
  (the look on this device, synchronous); `saveFace()` does that and the write.
- test 154/154 (16 new: request shape for both clients, every hub refusal mapped, Retry-After in both forms, no key
  from the browser even with one in init(), the builder's face exactly the hub's shape with unknown parts dropped,
  the device-only path), test:dist 154/154.

## 0.33.2 (unreleased)

- WISHLIST FIELD AMBIENT MOTION (Joe, after 0.33.1): 0.33.1 stopped the field's frame loop once it was at rest, and with
  it the saucer's slow spin and the pills' drift froze. They run again, at a measured cost. Once the springs, tweens and
  particles are at rest the field draws AMBIENT frames: at most 30 a second, only while the field is on screen
  (IntersectionObserver on the host) and the page is visible (`visibilitychange`), never with reduced motion. An ambient
  frame copies the gradient, the saucer's hull and its spokes from a layer drawn once (again only when the canvas size,
  the camera or the root moves), draws each pill from its own cached bitmap (shadow, fill, dot, name, count; redrawn
  only when its look changes) and draws only the plates, the links and the pills' places anew. The springs are not
  stepped in an ambient frame. Input, a resize, data, a font, a tween or particles still run the full-rate path exactly
  as 0.33.1, then it drops back to ambient. Spin, pulse and drift use the same formulas and speeds as 0.33.0, on the
  field's own clock: a hidden tab or a field scrolled away pauses it and it resumes where it stopped (a pill moves under
  0.25 px across the pause).
  - Measured in Chrome, Cropsicles' tree, CPU 4x slower, 10 s untouched after the intro (390x844 / 1440x900): 0.33.0
    60 frames/s, main thread busy 11.8% / 13.4%, GPU process 15%; 0.33.1 0 frames (motion frozen); 0.33.2 30 frames/s,
    main thread busy 3.0 to 3.8%, about 1 ms of tasks a frame, GPU process about 4%.
  - Nothing in the settled field changed: with reduced motion and the plain background, 18 captures (Cropsicles and
    Chessingo; open, a category, See all; 390x844, 820x1180, 1440x900) are pixel-identical to 0.33.1 (itself identical
    to 0.33.0), and with motion on every pill comes to rest at the same place (0.0000 px).
- MOUNT AND FIRST FIT IN SHORT TASKS (Cropsicles on 0.33.1, staging, 74 harvesters: one 670 ms task by the first fit).
  Two causes, both fixed:
  - The bundle's evaluation: javascript-obfuscator's string-array rotation ran a checksum loop in every module at load,
    455 to 603 ms in one task at CPU 4x. Rotation is off (`scripts/build.cjs`); evaluation is now about 60 ms, in tasks
    under 50 ms. Every module still has its strings rc4-encoded in a shuffled array.
  - `Wishlist.mount` itself, 81 to 98 ms at CPU 4x: the first `toLocaleString` (the locale's number data), a read of
    `document.fonts` (which styles the page) and the first canvas size (which lays it out) all ran inside it. The mount
    now builds the view and its listeners only, in its phone/tablet layout and type tier from the host's width read
    before the view exists; the first display frame sizes the canvas (the view's one style and layout); the next task
    hooks the late-font re-measure and formats the empty count; the tree is laid out in the task after that. The view
    is laid out exactly as before. `src/wishlist/ui.js` takes the light obfuscation profile (hot code: it draws every
    frame).
  - Measured, Cropsicles' tree, CPU 4x: 0.33.0 and 0.33.1 one task of 390 to 560 ms then one of 84 to 91 ms; 0.33.2 no
    task over 50 ms from navigation (500x701, the bundle imported and mounted in one script, as Cropsicles does).
- verify (Chrome, the packed tarball), Cropsicles' tree at 390x844 and 1440x900, CPU 4x, motion on and reduced: the
  fitted field on screen within 1 s of mount; no task over 50 ms from the mount on; the bundle's evaluation task under
  100 ms; motion on, 20 to 40 ambient frames a second and the main thread busy at most 10% over 10 s untouched, zero
  frames with the tab hidden and with the field off screen, no jump on return, a dragged pill springs back at full rate
  and the field returns to ambient; reduced motion, the loop stops within 1 s, zero frames for 2 s, and a wheel wakes it.

## 0.33.1 (unreleased)

- WISHLIST FIELD PERFORMANCE (Cropsicles launch P1, cropsicles.com on 0.33.0): `Wishlist.mount` drew its canvas on
  every display frame for as long as the page was open, 60 to 120 a second (Cropsicles measured 22 a second on a busy
  desktop) with nothing moving, and every one of those frames also made the browser re-blur the glass cards over it.
  Measured in Chrome at 1568x753 with a GPU, 3 s of an untouched field: GPU process 474 ms busy, page main thread
  159 ms, compositor 128 ms; now about 0. The frame loop now runs on demand: input, a resize, new data, a late font,
  a tween, the springs or the particles ask for frames, and it stops once every pill is at rest (within a third of a
  pixel of where it is going; it is then put exactly there, where the old loop converged). Zero animation frames while
  the field is still. The saucer's spin and the pills' drift play while the field moves and hold still with it, with
  no jump when it moves again. A pill's size is measured once per type tier and font instead of with a font parse and
  `measureText` for every pill pair on every frame.
  - Nothing in the settled field changed: captures of the field (Cropsicles open, a category open, See all, signed-in
    member; Chessingo open, category, See all) at 390x844, 820x1180 and 1440x900 are pixel-identical to 0.33.0 with the
    plain background, and with motion on every pill comes to rest at the same position as 0.33.0 (0.0000 px).
  - With reduced motion the saucer's plates no longer pulse in brightness once the field is still (0.33.0 kept
    redrawing them for that alone).
  - verify (Chrome, the packed tarball) holds it, Cropsicles' tree at 390x844 and 1440x900 with the CPU 4x slower,
    motion on and reduced: the fitted field on screen within 1 s of mount, no task over 50 ms after mount, the loop
    stopped within 3 s (1 s reduced), zero animation frames in the next 2 s, and a wheel wakes it and it stops again.
- Also carries `Reviews.mine()` asking for the member only (`?author=`), below, which landed after the v0.33.0 tag.

## 0.33.0 (unreleased) also carries 0.32.2 and 0.32.3

- `Reviews.mine()` asks the read for the member only (`?author=<personaKey>`, game center 335abe9): a game center that filters echoes `author` and answers in one call. An older game center ignores the parameter and answers the whole title, so `mine()` still pages it as before (at most 10 pages of 100) and picks the member's review by `author.personaKey`. A personaKey that is not 24 hex is not sent as `author` (the game center would refuse it with 400 `invalid_author`). No API change.
- SESSION RENEW (game center device renew secret; Cropsicles' launch P1, unity BUG-2026-1211-0016): a claimed poll (`Signup.status` / `waitForClaim`) now also carries a renew secret, which the SDK keeps beside the session (`localStorage` `tygazen.renew`) and never returns to the page. `Session.renew()` trades it at `POST /auth/join/renew` for a fresh one-use `code` for YOUR server to redeem at `/api/v1/players/exchange`, with no email, and rotates it; two calls at once are joined into one request (two would read as a stolen copy and the game center revokes both). `{ ok: false, error: 'not_found' | 'no_renew_secret' }` means sign in again. `Session.canRenew`. `Session.signOut()` also retires the secret at the game center. Needs game center with `/auth/join/renew` (not yet on QA or prod).
- FOUNDERS WALL: handles on ONE line, never broken or ellipsed; cards sized from the widest handle, columns fitted (2 phone / 3 tablet / 5 at 1440), extreme handles shrink to the 14-px floor (released as 0.32.2).
- `Founders.setWallVisible(visible, opts?)` (game center: per-game founders wall opt-out, Joe 11 Dec): the signed-in member (or `opts.personaKey` server-side) hides themselves from, or returns to, THIS game's founders wall and its counts. Founder status, badge and lookup are untouched; other games' walls are not affected. A write: `{ gameKey }` (progress or full, backend only) or `foundersProxyUrl` + `/wall-visibility` (PUT, the player token as Authorization, your proxy adds the key). Refusals: 404 `not_a_founder`; local `visible-invalid`, `personaKey-required`, `founders-not-configured`.
- WISHLIST: supporter rows now get their Founder tag from the game center (`founder` on every tree row; game center BUG-2026-1211-0047). The "You" row is the member's own row as the game center marks it (`you`), which only a keyed read can answer: set `wishlistProxyUrl` in `init()` and forward `<wishlistProxyUrl>/tree?node=&viewer=` to `/api/v1/wishlist/tree` with a standing:read key. Without it the tree stays keyless (Founder tags show, no "You"). The 0.32.1 "You" match never fired against the real game center and is gone. `Wishlist.tree(node, { viewer })`.
- WISHLIST VIEW, Chessingo's three (BUG-2026-1211-0050) and parity with com.tygazen 0.29.2:
  - `milestones: false` in `Wishlist.mount` options: a title with no milestones hides only the milestone bar and its reward line; the supporters count and the supporters row stay (`::part(goal)` holds all three, so hiding the part lost them).
  - The field keeps clear of the hint line under the goal card and of the breadcrumb pill at the bottom, in every state (at 1440 with a category open, the hint covered the top label and the breadcrumbs the bottom one).
  - Opening a category fits THAT category and its parts to the free area; any other pill (the root, a sibling) is drawn only when it lies wholly inside the free area and clear of the others, so no pill is ever cut at the screen edge or drawn under a card. Pan or zoom shows them all; Recentre returns.
  - Phone and tablet (up to 900 px): the node card is a solid sheet over the signup panel (the panel never shows through), up to the lower 45% of the view; the field refits above it.
  - A supporter chip is shown whole or not at all, never cut mid-name. The node card's list stops 12 above the bottom of the view on every size (See all at 1440 ran off it).
  - Pill names are 14 px at least everywhere (desktop was 12) and grow up to 18 px where the field has room; chips and See all are 14 px. Pills push apart only when they really overlap, so they stay where the fit put them.
- TEXT FLOOR (UI GDD Q1, BUG-2026-1211-0019): no text in the wishlist view or the founders wall is below the tier floor, 14 px on a phone (up to 600 wide), 18 on a tablet (up to 1024), 20 on a desktop. Every size comes from the GDD's five roles (title, heading, body, caption, button) times the tier; captions sit at the floor, as body does. Pixel-font labels (kickers, the gate chip, the badge, the button), the reward line, the Founder tag, the breadcrumbs, Recentre, inputs and the founders wall's Since line, badge and #n are all at it. The field's pills take the floor too (their box scales with the text); where they do not fit, the ring shrinks, never the text. The goal card, signup panel and node card widen with the tier. The founders wall sizes its cards from the widest handle, Since line or badge at these sizes; an extreme handle shrinks toward the tier floor, still on one line.
  - With reduced motion, a refit (a card opened, a resize) places the pills at once instead of springing them there.
  - A late web font (the title's pixel face) re-measures the count, the reward line, the chips and the cards.
  - Wide: the node card starts under the hint line as well as the goal card; the close button never sits over the card's first line.

## 0.33.0 (2026-12-11)

- REVIEWS: `TygaZen.Reviews`, one review store for every surface (game center `/api/v1/reviews`, FEAT-2026-1211-0041). A
  Tygazen has one review per title; writing again updates it.
  - `list({ page, limit, sort, keyless })` -> `{ reviews, publisherNotes, aggregate, page, limit, totalPages, hasMore }`. Reads go
    `{ gameKey }` (backend) > `reviewsProxyUrl` > keyless `/api/v1/reviews/public?title=` (title opt-in, registered origins);
    `{ keyless: true }` forces the public read. Each review carries `badges { founder, verifiedBuyer, publisher }`; the
    publisher's own note comes apart in `publisherNotes`, never in `reviews`, the count or the average.
  - `summary()` -> the aggregate `{ count, average, averageStars, distribution, badges }`, kept 30 s (`{ fresh: true }` skips it).
  - `mine()` -> the signed-in member's own review or null (pages the read; the hub read has no author filter).
  - `submit({ rating 1-5, title?, body 3..2000 })` and `remove()`: the signed-in member's own review, through
    `reviewsProxyUrl` (POST / DELETE on the base; your proxy sets personaKey from YOUR session) or `{ gameKey }` server-side.
  - Errors: `reviews-not-configured`, `title-required`, `personaKey-required`, `rating-invalid`, `body-invalid`,
    `title-too-long`, `malformed`, `transport`, or `http` with the hub's word in detail.
  - Calls only. The review UI (a list, a stars summary, a write sheet) follows the UI GDD process.

## 0.32.0 — 2026-12-11

- THE REPORT AND BLOCK SCREENS (UI GDD section 10, Joe's OK 11 Dec; same screens as com.tygazen 0.29.0):
  - `Safety.showActions(el, target, opts?)`: the action sheet for a player `{ personaKey, handle, avatarUrl }` or a clan
    `{ clanId, tag, name, crest }` (`el` null = over the page). A bottom sheet on a phone-width page, a centred card from
    tablet up. Report opens the reason list (the two urgent reasons say they go straight to the safety team), an optional
    note (500 characters, with a counter) and the confirmation ("We review every report within 24 hours"), which offers
    "Also block" when the player is not blocked yet. Block asks once and says they are not told; Unblock needs no question.
    Never shown for the player themself (answers null). `opts.onClose({ reported, reportId, blocked })`.
  - `Safety.mountBlockedList(el, opts?)`: "Blocked players" with the count ("1 blocked player"), a row per player with
    Unblock; loading, empty, error with Retry and offline states. Names come from `opts.resolve(personaKeys)`, the names
    seen when blocking from the sheet, or `Players.verified` (careProxyUrl); an unnamed row reads "A Tygazen", never an id.
  - Themed with `theme` (`Safety.DEFAULT_THEME`, the hub's look; `Safety.CROPSICLES_THEME`, candy) and `copy`. Text
    colours are made legible on their surfaces (4.5:1); the theme object the title passes is not changed.
  - Review pass (11 Dec): every step is a fixed top (target, heading, offline chip, the error with ONE Retry under the
    header), a middle that alone scrolls (with a fade when there is more) and the pills pinned in a footer, so a short
    screen never pushes Next/Back away. Block on the first sheet is a normal secondary pill; the 10.3 confirm "Block <handle>"
    is OUTLINED red on the sheet surface with a drawn block mark (Joe's ruling; the red checked at 4.5:1). A failed block
    returns to the sheet's actions. The confirmation keeps the target header; the note field has no extra label (the
    placeholder carries the words). The blocked list has a Close pill under it. Disabled pills: 45% opacity, no gloss.
- Wishlist tree, phone width (Cropsicles' real tree, 11 Dec): the node card sits under the goal card's MEASURED bottom
  (+12, re-measured on resize) instead of a fixed top, so a long milestone reward no longer covers the progress bar; the
  count ("68 harvesters") is one line (its size steps down, never under the floor); on a phone the reward line clamps to
  two lines with an ellipsis (the whole line in its `title`) and the gate chip stays visible.
  On a phone the reward line is at the 14-px floor and is cut by measurement, so the visible cut always ends in "…" (the whole line in its `title`); the node card stops 12 above the signup panel (it scrolls inside if its text is longer).

## 0.31.0 — 2026-12-11

- REPORT AND BLOCK (`TygaZen.Safety`, game center 1.0.461; App Store guideline 1.2). Same names as com.tygazen 0.28.0:
  - `Safety.report(target, reason, note?, opts?)`: target `{ personaKey }` (a player) or `{ clanId }` (a clan of this
    title); `reason` one of `Safety.REASONS` (harassment, hate, sexual, spam, cheating, impersonation, other,
    child_safety, illegal; the last two are urgent); note up to 500 characters. Answers `{ reportId, status: 'pending' }`;
    the same open target again answers the same `reportId` with `repeat: true`. Reports reach the game center's
    moderation queue, acted on within 24 h.
  - `Safety.block(personaKey, opts?)` / `Safety.unblock(personaKey, opts?)`: `{ blocked, changed }`, idempotent. A block
    lives on the Tygazen account, in every game; the blocked player is not told.
  - `Safety.blocked(opts?)`: the acting member's list, newest first, kept for `Safety.isBlocked(personaKey)`, which
    answers with no call. `Safety.forget()` drops the kept lists.
  - The acting member defaults to `TygaZen.Session.player.id`; `opts.personaKey` names another (your backend).
  - From the browser through `safetyProxyUrl` (a BASE: the client appends `/reports`, `/blocks`); your proxy sets
    `personaKey` to your session's player. From your backend with `{ gameKey }` (scope progress or full).
  - Not yet: the SDK does not drop a blocked player's presence, challenges or chat by itself; use `isBlocked` where they
    arrive.

## 0.30.1 — 2026-12-10

- `Founders.mount`: the call to action closes at the FOUNDER WINDOW (`Title.config().foundersCloseAt`, game center 1.20.0), not at launch; a title may keep founders open past launch (Cropsicles and Chessingo: 31 Dec). `foundersCloseAt` is typed on the title config.

## 0.30.0 — 2026-12-10

- THE WISHLIST AND FOUNDERS UI SHIP IN THE SDK (Joe: no game rebuilds them). Ported from Cropsicles' own pages:
  - `TygaZen.Wishlist.mount(el, opts)`: the whole wishlist tree (radial field, spring physics, drag, pan, wheel and
    pinch zoom, node panel, signup form, confirmed dashboard, milestone bar). `opts.personaKey` for a signed-in
    Tygazen: no email field, one tap.
  - `TygaZen.Founders.mount(el, opts)`: the founders wall (count, cards, show more, skeletons, offline and empty
    states, the call to action that closes at launch). `TygaZen.Founders.badge(tier)`: the gold badge for any row.
  - Both draw in a shadow root and take `theme` (colours, fonts, background) and `copy` (every line) per title.
- `TygaZen.Wishlist.signupMember(personaKey, opts)`: one tap for a signed-in Tygazen; the answer carries `sentTo`
  (masked), never the email. Game center 1.0.457.
- `Title.config()` answers `launchedAt` (ISO or null). Game center 1.19.0.

## 0.29.0 — 2026-12-10

- RESEND ASKS NO SECOND QUESTION (game center 1.0.455). `Signup.claim()` and `Signup.login()` answer `resendPass`
  when the send got through; pass it as `Signup.resend(email, { resendPass })` and the human check is not asked
  again (that inbox only, 30 min, 3 resends). A spent pass is refused like a missing answer (400, `field: 'check'`,
  with the next question): drop it and ask. Get ready for the check becoming REQUIRED: always send `check` on claim
  and login.

- `Signup.login(emailOrHandle)`: a returning member may sign in with their HANDLE (with or without the @) as well as
  their email (FEAT-2026-1210-0010). The call is unchanged; the game center resolves the handle to the member's email,
  mails the link there and answers only a masked address (`j•••@g•••.com`). An unknown handle answers 404
  `unknown_handle`. Label your field "Email or handle".
- Hub tygazen 1.18.0 (no SDK call changes): `Progress.versusLadder` and `Progress.versusAround` rows now carry
  `country` (the member's profile country, or null) and `clanTag` (their clan in this title, or null), as board rows do.

## 0.28.0 — 2026-12-09 (friends ranking; period, around, radius on boards)

- New: **`Progress.boards(key, { friendsOf })`** and **`Progress.versusLadder({ friendsOf })`** (hub tygazen 1.17.0,
  FEAT-2026-1209-0174): the board or ladder among one member and their friends (mutual follows), sent as
  `?friendsOf=<personaKey>`. `rank` counts among them, each entry adds `globalRank` (its place on the whole board or
  ladder), and the answer carries `friendsOf: { personaKey, friends, truncated }`. Paging, `around` and the board's own
  rank mode, window and period all hold among friends. The hub's gates come back as they are: 403
  `not_a_member_of_this_title`, 404, 400 `friendsOf_invalid`. Through `progressProxyUrl`, your server should set
  `friendsOf` from the signed-in session, never from the client.
- New on `Progress.boards`: **`period`** (a past period of a period window, by key), **`around`** and **`radius`**
  (the player's own place and the rows either side; not with a cursor), which the hub has served since 1.16.0.
- Unchanged: a call with none of the new options sends exactly the query 0.27.0 sent (test CONTROL).

## 0.27.0 — 2026-12-09 (launch calls: founders wall + lookup, title config, one nation, guests)

- New: **`Founders.wall({ order, limit, cursor, test })`** -> `{ count: { founders, recruiters, total, unlinked, test },
  rows, nextCursor, order, test }`, a title's early supporters (hub SPRINT-2026-1208-0013). Keyless by default:
  `GET /api/v1/founders/public?title=<titleSlug>` with `X-TygaZen-Title` (spec `founders.publicWall: true`, registered
  origin). With `{ gameKey }` (server) it reads the keyed `GET /api/v1/founders` (`standing:read`); with the new
  `foundersProxyUrl` base it reads `<foundersProxyUrl>?...` and your proxy adds the key. `test: 'include' | 'exclude'`
  (or `true` / `false`) is sent as `?test=`; anything else is refused locally as `test-invalid`. The keyless wall
  leaves test founders out unless asked (Cropsicles' staging passes `test: 'include'`).
- New: **`Founders.lookup(personaKeys, { test })`** -> `{ [personaKey]: { tier, since, titles, test? } | null }`,
  `GET /api/v1/founders/lookup?personaKeys=a,b` for up to 200 members (deduped; `persona-keys-required` and
  `too-many-persona-keys` are refused locally). `{ gameKey }` or `foundersProxyUrl + '/lookup'`; there is no keyless
  lookup, so an unconfigured call answers `founders-not-configured`.
- `Founders.of` / `isFounder` / `standing` are unchanged; `earlySupporter` may now carry `test: true` (a member who is a
  founder only through test wishlist rows), typed on `EarlySupporter`.
- New: **`Title.config({ platform, version })`** -> `{ notice, versions, switches, seasons, links, update? }` (hub C5,
  FEAT-2026-1128-0149), served as the hub sends it. Same choice as the wall: `{ gameKey }` -> `GET /api/v1/title/config`
  (any key), `titleProxyUrl` -> `<titleProxyUrl>/config`, else keyless `GET /api/v1/title/config/public?title=<titleSlug>`
  (spec `client.publicRead: true`). Read only: there is no notice setter in the SDK; your server sends
  `PUT` / `DELETE /api/v1/title/notice` with a `progress` or `full` key.
- New: **`Progress.nation(boardKey, country, { personaKey, limit, cursor })`** (FEAT-2026-1209-0080; Unity
  `Progress.Nation` since 0.6.1), `GET /api/v1/progress/boards/<boardKey>/nations/<CC>` through `progressProxyUrl` or
  `{ gameKey }`. The code is upper-cased; anything but two letters is refused locally as `country-required`, as in
  Unity. `earnCap`, `versusNations` and `me.today` are passed through as served.
- New: **`Progress.nations(boardKey, { top })`** sends `?top=` (0 to 10, 0 included); the hub's 400 for anything else
  passes through.
- New: **`Players.verified(personaKey)`** (`GET /api/v1/players/<pk>/verified`) and **`Players.resolve({ device } |
  { realtime })`** (`GET /api/v1/players/resolve?device=|realtime=`), both `standing:read`, through `careProxyUrl` (the
  proxy must forward `/verified` and `/resolve`) or `{ gameKey }`. Unconfigured: `players-not-configured`; neither or
  both of device / realtime: `device-or-realtime-required`. 404 passes through as `{ ok: false, error: 'http', status: 404 }`.
- New: **the guest's `signupToken` carried into sign-up** (hub FEAT-2026-1209-0077): `Signup.mount(el, { guestToken })`
  (the builder's `claim()` sends it unless the claim names its own), `Signup.claim({ ..., guestToken })` (sent as
  `guest` on `POST /auth/join/claim`) and `Signup.openHub({ returnTo, guestToken })` (`&guest=` on `/auth/join`). A
  refused token comes back as `{ ok: false, field: 'guest', reason }`.
- Not in the SDK, on purpose: **issuing a guest** (`POST /api/v1/players/guest`) needs the `signup` scope, a write key
  that never reaches a page; it is documented in the README as a server call.
- Hub status when this was written (reference page, 2026-12-09): the founders `test` mode, the title config and the
  guest routes are built on the game center but not yet on QA or prod; the nation read is live on QA and prod.
- Tests: `test/launch-calls.test.mjs`, 27 fetch-stubbed cases (URL, query and headers exactly, keyed vs proxy vs
  keyless, the `test` mapping, local refusals that send nothing, error passthrough).

## 0.26.1 — 2026-12-08 (a press held across an editor redraw is no longer lost)

- Fixed: **a lost press in the look editor** (`mountCustomiser`, so also the sign-up wizard's Body step), Chessingo's
  BUG-2026-1208-0699. blender's editor rebuilds its buttons (new nodes) on every pick, and the 0.24.0 sole-rule
  remount rebuilds them again. A mouse press that started on a button and was released after a rebuild ended on a
  new node, the browser fired no click, and the pick was lost. Measured on 0.26.0 in headless Chrome from the voxel
  browser bundle, bare editor, mouse held 700 ms on a target while a pick lands 100 ms in: Back ID "Pixel tag" across
  an Accent pick 0/10 picked (`idTag` stays `'qr'`, the editor shows QR code); across a new shoe after a sole 0/10;
  a Pants swatch across an Accent pick 0/10; the same Pixel tag press with no redraw 10/10. On 0.26.1 all of them
  10/10, each with exactly one `onChange` per pick, and a press dragged off and released on QR code still picks
  nothing (10/10).
- Where: in the SDK's wrapper (`src/avatar/voxel/index.js`); the vendored editor files are unchanged.
  - The sole-rule remount now waits while a press is held inside the editor, and runs after the release and its
    click, on the picks the editor holds then (only if the sole is still stale). `settled()` resolves after it.
  - The editor's own per-pick rebuild runs inside its click handler, so the wrapper cannot hold it back. Instead,
    when the pressed button was replaced while held, the browser fired no click, and the mouse was released over
    the button that replaced it (same row, same place, same value), the wrapper clicks that button. Mouse only: an
    emulated touch tap held 300 ms across the same rebuild already picked 10/10 on 0.26.0.
  - The in-place fix for the editor itself (update the buttons already on screen instead of rebuilding them) is
    `docs/blender-customiser-held-press.patch`, for blender. Not in this release.
- No visual change: screenshots of the Body 3D tab at 1280x800 and 400x800, at rest and after five picks, are
  byte-identical PNGs between 0.26.0 and 0.26.1.
- `npm run verify` runs the press cases above in Chrome (10 times each, 10/10 required) beside the wizard checks.

## 0.26.0 — 2026-12-08 (Founders: the hub's early-supporter status)

- New: **`TygaZen.Founders`**, so a title can run a founders edition (FEAT-2026-1208-0105, on the hub's
  FEAT-2026-1208-0067). Early-supporter status is the hub's fact, read off the member's confirmed wishlist rows and
  served in their standing (`GET /api/v1/players/<personaKey>/standing`); a title shows it and never grants its own.
  `founder` = a confirmed wishlist signup on a title before its launch; `recruiter` = a founder who brought 3 or more
  people.
  - `Founders.of(personaKey, opts?)` -> `{ tier: 'founder' | 'recruiter', since, titles }` or `null`. A player the
    hub does not know (404, which is also how a malformed personaKey answers) is `null`; any other failure is the
    module family's `{ ok: false, error, status?, detail? }` (`founders-not-configured`, `transport`, `http`,
    `malformed`).
  - `Founders.isFounder(personaKey, opts?)` -> `true` for tier founder or recruiter; `false` for anyone else and for
    any failed read, so a perk is never granted on a read that did not happen.
  - `Founders.standing(personaKey, opts?)` -> the whole standing block (`handle, createdAt, emailVerified,
    ageConfirmed, banned, careExcluded, country, earlySupporter`), `null`, or the error shape.
- Same door as Care: the browser reads through **`careProxyUrl`** (the client appends `/<personaKey>/standing`, as
  it appends `/<personaKey>/care`), server code passes `{ gameKey }` (`Authorization: Bearer`, to
  `<gameCenterUrl>/api/v1/players/<personaKey>/standing`). Both are the hub's `/api/v1/players/*` surface under the
  same `standing:read` grant, so there is no new config; your care proxy must forward the `/standing` path too. No
  cache: the hub answers standing `no-store`. Typed in `tygazen.d.ts` (`EarlySupporter`, `Standing`,
  `FoundersError`); in the browser bundle.
- The main bundle (esbuild, minified, from `src/`) grows 888 bytes (104,437 -> 105,325).
- The Unity SDK gets the same names (`TygaZen.Founders.Of / IsFounder / Standing`); the contract for the Godot port is
  `docs/founders-contract.md`.

## 0.25.0 — 2026-12-08 (the sign-up wizard's 3D steps)

- New: **`Signup.mount(el, { voxel, THREE, GLTFLoader })`** gains the Unity SDK's (0.25.0) **Body** and **Reveal**
  steps, same order, names and rules (FEAT-2026-1208-0070, for Chessingo's FEAT-2026-1208-0069):
  `Customise -> Body (3D) -> Handle -> Reveal (3D, a new claim) -> Done`. Customise is the 0.24.0 builder plus the
  2D|3D chip (with 3D the body stands where the face was, turning 360 degrees in 20 s, drag to turn, rests 2 s);
  Body is blender's look editor (`mountCustomiser`, face tabs, Body 3D, Back ID) opened on Body 3D, with the body
  re-dressed on every pick; Handle is your page's handle, claim and inbox, and `claimed()` ends it; Reveal is
  `morphReveal` on the real rig with Unity's camera (the face filling 0.8 of the frame, easing back to the full
  body over 1.2 s), a Skip button, and Done after it. Back on the Reveal skips it; a code sign-in
  (`claimed({ viaCode: true })`) never sees it; with no THREE, or a rig that fails, the flat face stands in and the
  Reveal moves straight on to Done. The look (kind + picks) is kept on this device at Done (and when a claim is
  sent, since the player may finish in the magic link's tab) and restored at the next mount. Verbs and fields are
  Unity's WizardController ones: `step`, `steps`, `bodyKind`, `bodyPicks`, `setBodyKind`, `chooseBody`,
  `customiseNext`, `bodyNext`, `claimed`, `skipReveal`, `back`, `save`. Options: `reducedMotion` (default the
  page's `prefers-reduced-motion`; the Reveal ends at once), `bodyKind`, `bodyPicks`, `rigUrl`, `gltf`, `onStep`,
  `storage`, `lookKey`.
- The 3D steps live in the voxel entry (`signupSteps`, `bodyStepsController`, `STEPS`, `STAGE`); the main entry only
  hands over to it when you pass `voxel`. Without it, or with a 0.24.0 voxel entry, `Signup.mount` is 0.24.0: same
  DOM, same builder (tested). The main bundle (esbuild, minified, from `src/`) grows 104 bytes for this and the
  consent text; the voxel builder is still refused by the build if it reaches it.
- Fixed: **a sliced row in the builder's grids** (Chessingo BUG-2026-1208-0120). When your CSS makes `.tz-strip` or
  `.tz-swatches` scroll with a max-height that is not whole rows, the SDK lowers it to the last whole row plus half
  the row gap, so the edge falls between rows; redone on a tab change, a width change and a window resize. Measured
  in headless Chrome over all 9 tabs with a Chessingo-like page (5-column face grid, vh max-heights): at 1440x900
  the page's own height sliced 7 grids (Skin among them) and 0 after; at 400x860, 3 and 0. Adds 1,410 bytes
  (minified) to the main bundle.
- GameKlipz consent card text: "This game clips your best moments and posts them to GameKlipz under your name.
  Anyone can watch and share them, and your clips can earn you achievements. Turn it off any time in Settings."
- The Reveal runs on wall-clock time from its first frame, so a slow frame never stretches its 3.2 s.
- `npm run verify` now also opens the tarball's browser bundles in headless Chrome (scripts/verify-browser.cjs; a
  SKIP line when puppeteer, Chrome or three.js is not on the machine) and walks the wizard on the real rig: 0.24.0
  DOM with no voxel, the Body step on Body 3D with Back ID, the sole rule and the stale-swatch remount inside the
  wizard, the Reveal played to finished (t = 3.20 s, 3.26-3.76 s of wall clock over four runs), the steps in order, the look in
  localStorage, `reducedMotion` ending the Reveal on creation; and the grid rows above.

## 0.24.0 — 2026-12-08 (parity with the Godot SDK's 3D avatar editor)

Everything here is in `@tygaria/tygazen/voxel` (and `/voxel/browser`); the main entry is unchanged.

- New: **`morphReveal(THREE, face, body, opts)`**, the morph from the Godot SDK's `morph_reveal.gd` (v0.26.0), same
  constants and timing: the flat face on the head's front plane (0-0.8 s), its cells as cubes, every body cell flying
  from the face plane to its place top first with a pop toward the viewer while the body turns to three-quarter
  (0.8-3.0 s), the swap to the rigged body in the same cells (3.15 s), then it turns back and plays the rig's `Wave`
  once and returns to `Idle` (3.2 s). The cubes are one InstancedMesh. Returns `{ update(dt), skip(), seek(s),
  dispose(), finished, phase, t }`; `prefers-reduced-motion` (or `reducedMotion: true`) goes straight to the wave.
  The timing is pure and exported (`revealTimeline`, `revealPhase`, `revealYaw`, `REVEAL`). Measured in headless
  Chrome from the voxel browser bundle: 2552/2552 cubes land on their own voxel cells, ~0.26 ms per frame.
- New: **`saveLook` / `loadLook` / `forgetLook`**: the look kept on this device, in the same JSON as the Godot SDK's
  `user://tygazen/look.json` (`{ v: 1, recipe, kind, bodies, body, at }`) under localStorage `tygazen.look`. A config
  is pinned to a recipe; `loadLook` also answers the hub-shaped `config`. Broken or foreign values never open as a
  face; storage that is missing or throws answers `false` / `null`. No hub call: none stores a look yet
  (FEAT-2026-1126-0098).
- New: **`memberBody(THREE, avatar, opts)`**, the Godot SDK's `member_body.gd` plus a fallback: another member's baked
  GLB from the avatar read's `body3d { url, contentHash }`, checked against the sha256, fetched once per page, each
  refusal with its own reason (not a GLB, sha256 mismatch, Draco without a `dracoLoader`, download failed). When there
  is no baked body, or it fails, their body is built live from their face config on the shared rig. `forgetBakedBodies()`
  clears the page's copies.
- Fixed: **the stale sole swatch** in `mountCustomiser`. After a sole pick, a new shoe drops that sole (the sole
  follows the shoe), but blender's editor kept highlighting it. The wrapper now remounts the editor on the corrected
  picks, with the same face and the same tab, so its Body tab shows the sole the body really has. The vendored files
  are unchanged. `settled()` resolves once a remount is done.
- Build: a module of ours whose first line is `/* tygazen-build: light */` gets the light obfuscation profile.
  `reveal.js` has that line, because its per-frame loop took 5.3 ms under the full profile and takes 0.44 ms light (Node).
- `npm run verify` now also checks the look round trip, the reveal landing on the cells, and `memberBody` from both
  voxel entries of the packed tarball.

## 0.23.0 — 2026-12-08 (the 3D voxel body, its own entry)

- New: a Tygazen's **bodies**. One pinned face, a list of bodies drawn from it: `TygaZen.Avatar.bodyKinds` is
  `[{ id: 'face2d', label: '2D' }, { id: 'voxel', label: '3D' }]` (the ids are the SDK's own: never send them to the
  hub), with `isBodyKind` and `defaultBody`. Same names and pattern as the Godot SDK's `TygaZenAvatarLook` (v0.26.0).
- New entry **`@tygaria/tygazen/voxel`** (and `@tygaria/tygazen/voxel/browser`, one file for a page with no bundler)
  builds the body. The main entry carries only the kinds, so a 2D-only game's bundle stays the 0.22.0 size; the build
  refuses if the builder ever reaches the main bundle.
- `voxelModel(face, picks)` builds the voxel body of a face and the picks `{ pants, shoe, sole, accent, idTag: 'qr' |
  'pixel' }`: `{ voxels: [[ix, iy, iz, '#rrggbb', bone]], caps, joints, voxel_m, meta }`. It IS blender's builder
  (tools/tygaxel core/grid/headmap/mesh3d/spec), vendored unchanged except import paths
  (`src/avatar/voxel/VENDORED.json` lists each file with its sha256), and blender's builder is byte-identical to the
  body morph.tygazen.com bakes, so the preview is the body the player gets. Measured: all 32 rows of blender's own
  golden (`export_voxel_golden.mjs`, the rows the Godot SDK checks) hash identically from `src/`, from the obfuscated
  `dist/`, and from both voxel entries of the packed tarball in `npm run verify`.
- `recipeOf(config)` / `configOf(recipe)`: the SDK's face `{ seed, parts, colors }` to blender's pinned recipe (every
  part named, null = off; every colour by its DiceBear name; the beard uses `hairColor`) and back.
- The sole rule: `soleOf(shoe)` (the shoe in CIE Lab at L* x 0.65, never below L* 18.5) and
  `chooseBody(picks, key, value)`, which drops the sole when the shoe changes so it follows the new shoe.
- `body(THREE, face, kind, picks, { GLTFLoader, rigUrl })`: the body on the shared rig as
  `{ root, skeleton, mesh, mixer, action, dress }` playing Idle; `{}` for `face2d`. three.js is your dependency and is
  not bundled. The rig loads from `RIG_URL`, the CDN copy of the Godot SDK's rig (733,752 bytes, md5 `RIG_MD5`
  ff2d3040…, CORS open); pass `rigUrl` to use your own.
- `mountCustomiser(el, { pixel, body3d, onChange, backId })`: blender's look editor (face tabs, Body 3D, Back ID). It
  only edits; rebuild your mesh in `onChange`. The SDK applies the sole rule to what you receive (`onChange`, `state`,
  `recipe()`): a new shoe drops a stale sole. The editor's own Body tab may still highlight the old sole swatch.
- Speed: a body builds in ~5–7 ms from the published (obfuscated) build in Node, ~4.7 ms in Chrome; the builder is
  ~3 ms unobfuscated (`npm run bench:voxel`).
- New runtime dependency `uqr` 0.1.3 (MIT), used by the voxel entry only.
- `npm test` (new): node:test suites in `test/`; `npm run test:dist` runs them against `dist/`.

## 0.22.0 — 2026-12-07 (clan wars: your part, and the win cap)

- `Progress.clanWar(clanId, { personaKey })` adds `mine` for that player while a war weekend is open:
  `bestRun` ({ score, at } or null, their best war-board run in the weekend), `skirmishWins` (counted only),
  `skirmishPoints`, `skirmishWinsLeft`. Null between weekends, when the clan is not in this weekend's war, or when the
  player is not in the clan. The answer also carries `skirmishCap` (null = no cap). Needs hub 1.0.426.
- `clanWarSkirmish`: a win over the title's cap answers `{ counted: false, reason: 'win_cap', cap }`.
- Rivals online (hub 1.0.430): while a war is open each `bracket` row carries `online` (that clan's members in the game
  now) and the answer carries `onlineKnown`. When the hub cannot read presence, `onlineKnown` is false and no row has
  `online`: show no number rather than 0.

## 0.21.0 — 2026-12-07 (clan wars)

- New: `Progress.clanWar(clanId)`, `Progress.clanWars(clanId, { limit })` and `Progress.clanWarSkirmish(matchId,
  winnerPersonaKey, loserPersonaKey)`. Clan wars are built once in the game center and switched on per title in its
  spec: war weekends (Fri 00:00 to Mon 00:00 UTC for Cropsicles), brackets of clans by league, a war score from the
  members' best runs on the title's war board in the weekend plus skirmish points, and a close that promotes the top
  clan and relegates the bottom one. Needs hub 1.0.422. A title with no wars answers 404.

## 0.20.5 — 2026-12-05 (a player's place on one board)

- New: `Progress.playerBoard(personaKey, boardKey, { window, country, clan })` answers one Tygazen's place on one
  board and window, wherever it is: `of` (rows or players in the window) and `entry` `{ rank, score, ts, submits }`,
  or `entry: null` when they have no run in it. It is the "you" row under a top-100 page, ranked in the same order the
  page uses. Needs hub 1.0.415.
- Boards can now declare a `week` window (resets Monday 00:00 UTC; the page answers `resetsAt`) and rank
  `total-per-player` (each player once, at the sum of their runs in the window). Nothing changes in your calls:
  `boardKey` and `window` are whatever the title declares.

## 0.20.4 — 2026-12-05 (Tygazen)

- The name is **Tygazen** wherever a person reads it: console messages now start `[Tygazen]`. Code names
  (`TygaZen.init`, the default export) are unchanged, so nothing in your code changes. Includes 0.20.3 (clips in Firefox).

## 0.20.3 — 2026-12-05 (clips in Firefox)

- **Fixed: Firefox sent no clips at all.** Firefox records WebM, and asked for `vp8,opus` over a game canvas with no
  sound (every game until the player's first tap, and every game that passes no `clipsAudioNode`) it records nothing:
  no data and no error, so the moment went without footage. Asked for `vp8` over one WITH sound it refuses to start.
  The recorder now picks the WebM format to match: picture only while there is no sound track, picture and sound once
  there is. MP4 (Chrome, Edge, Safari) is unchanged.
- **Fixed: in Firefox, the sound arriving on the first tap errored the recorders already running** ("add a track to
  the recorded MediaStream during the recording"); a clip being kept at that moment would have been lost. Each
  recorder now records its own copy of the tracks there are when it starts.
- Measured through the SDK (clipMoment, footage uploaded, moment sent with its asset), real browsers on macOS:
  Firefox 161 silent 66,645 bytes VP8, with sound 130,283 bytes VP8+Opus (0.20.2: nothing uploaded); Edge 158 silent
  257,056 bytes H.264, with sound 179,855 bytes H.264+AAC; Chrome silent 242,026 H.264, with sound 199,756 H.264+AAC;
  WebKit (Safari 26 engine) 272,753 bytes MP4.

## 0.20.2 — 2026-12-03 (footage kept while the game's backend is down)

- **Fixed: a clip's footage was dropped when the game's backend answered 5xx** on the footage routes (cropsicles
  staging, 503 gamecenter_unavailable): the event went without it. Now a 5xx (other than 501), 408, 429 or no answer
  at all, on the upload ticket, the storage upload or the register, keeps the recording and its event and offers
  them again every 30 s, as 401/403/404/405 already did; said once per page. 501 joins the "not forwarded yet"
  codes, as in com.tygazen. Measured with a stand-in backend: 503 then 201, and a dropped connection then 201,
  both deliver the event with its footage (0.20.0 sent it without).

## 0.20.1 — 2026-12-03 (clips before the player's first tap)

- **Fixed: a clip taken before the player's first tap or click was a single frame** when you pass `clipsAudioNode`.
  Until then the browser keeps the AudioContext suspended, and Chrome does not start an MP4 recording whose sound
  track is silent that way. The recorder now records the picture only while the sound is suspended, and adds the
  sound (restarting its idle recorders) the moment it runs. Measured in real Chrome (macOS), no click: 0.20.0 kept
  3,230 bytes / 0.07 s, 0.20.1 kept 274,638 bytes / 6.3 s. Through the SDK (clipMoment, footage uploaded, no click): 0.20.0 sent 1,894 bytes / 0.03 s, 0.20.1 sent 271,598 bytes / 6.31 s. After a click, sound is added and kept.

## 0.20.0 — 2026-12-03 (footage from the browser: the clip recorder)

Includes everything in 0.19.0 and 0.18.0 (tagged, never published): GameKlipz consent and the player's switch.

- **New: the browser recorder** (FEAT-2026-1202-0038). With `clipsRecord: true` and `clipsCanvas` (your canvas, or a
  selector) in `init`, `clipMoment` keeps the seconds before the moment from your game's own canvas (and
  `clipsAudioNode`, your master gain node, if you pass it): no camera, microphone or screen prompt. The moment's
  event waits for its footage, which goes through your backend (`/api/gc/clips/assets/presign`, the upload, then
  `/api/gc/clips/assets`) and rides on the event as `source_asset` with `trim_start`. Recording runs only after the
  player said yes (`askConsent`) and while a Tygazen is signed in. Same recorder as the Unity WebGL build. Measured
  in headless Chrome (macOS): an H.264 MP4 of the canvas, the event carrying it. Safari and Firefox not run yet.
- **Footage is kept, not lost,** while your backend does not forward the asset routes yet (404/405) or refuses the
  player token (401/403): offered again every 30 s, up to 20 at once; an event never waits more than its window plus
  150 s, then goes without footage. Same rule as com.tygazen.
- **Fixed: a flush no longer drops events queued while it was out.** It used to clear the whole queue on success.

## 0.19.0 — 2026-12-03 (GameKlipz consent; the player's recording switch)

GameKlipz policy (with Joe's OK): opt-in, asked once per game before any recording; members only. Needs game
center 1.0.410 or later. (0.18.0 was tagged but never published; this is the release.)

- **New: `TygaZen.Clips.askConsent()`** shows the GameKlipz card (their words and brand) once per game and resolves
  to the answer; already answered: resolves at once; a guest: false. **`Clips.consent`** is 'unknown' until asked.
  Every answer is reported through `clipsProxyUrl`: your backend forwards `POST /api/gc/clips/consent` to
  `POST /api/v1/clips/consent` with its ingest key. The game center publishes a clip only with that yes.
- **New: `TygaZen.Clips.setRecording(on)`**, `Clips.recordingAllowed` and `Clips.recording`: the player's clip
  recording switch, remembered in this browser. Same calls as com.tygazen 0.17.0 and the Godot SDK. This SDK has no
  browser recorder yet, so `recording` is false either way; the recorder will honour the choice when it ships.
  Moments still go as events.

## 0.17.0 — 2026-12-03 (the player token on every proxy call; clips kept until your backend is ready)

Same rules as com.tygazen 0.16.2 and the Godot SDK.

- **New: `TygaZen.setPlayerToken(tokenOrFn)`**, to set or replace the game's own player token after `init`, for
  example once sign-in lands. `playerToken` (in `init` or here) is a string or a function asked on every call, and is
  now sent as `Authorization: Bearer` on EVERY proxy call (`progressProxyUrl`, `newsProxyUrl`, `careProxyUrl`,
  `roomsProxyUrl`, `graphProxyUrl`, `rosterProxyUrl`), not only on clips. Never a game key.
- **Fixed: a string `playerToken`** (what the types said) no longer breaks the clips flush; strings and functions
  both work.
- **Fixed: clips are kept when your backend is not ready.** Through `clipsProxyUrl`, a 404 or 405 (route not
  forwarded yet) or a 401 or 403 (token refused, or none yet) keeps the queue and sends it once the backend
  accepts. Said once per page. A 400 is dropped, and "clips batch REJECTED" is said once per page per status code.

## 0.16.0 — 2026-12-02 (the standard clip)

- **`TygaZen.Clips.clipMoment(name)` or `clipMoment(name, meta)`** with no window is the standard clip: 5.0 s, the
  moment at second 3.0 (3 s before the call, 2 s after, ending on the payoff), as GameKlipz takes them. Same default
  as com.tygazen 0.15.0 and the Godot SDK. `clipMoment(name, start, duration, meta)` is unchanged.
  Before this, a call without a window sent the event with no window at all.

## 0.15.0 — 2026-12-01

- **New: neighbours** (`FEAT-2026-1129-0136`). A per-title relation that is not a follow: made and ended only by your
  title, no notification, no ladder XP, friendships untouched. `TygaZen.Graph`: `makeNeighbours`, `endNeighbours`,
  `neighbours` (a member's list, with the list options below), `neighbourRelation` (is this pair neighbours, since when),
  `neighbourChanges` (the make/end log for your title, by cursor). Writes need a key with `graph:write`.
- **New: `pending`** (follow requests waiting) and **`note`** (a member's private note and favourite on another
  member, `PUT /notes`).
- **New list options** on `friends`, `followers`, `following` and `neighbours`: `made` (only edges made in your
  title), `favourites`, `q` (handle search), `sort`; answers carry `total`, and each member carries `madeHere` and `note`.
- Live on the game center from hub 1.0.404 (prod 1 Dec).

## 0.12.0 — 2026-11-27

- **New: clan writes** (`FEAT-2026-1127-0131`). `TygaZen.Progress` now carries every clan write the game center
  serves, so a title founds and runs player-made clans through the SDK: `clanCreate`, `clanEdit`, `clanJoin`,
  `clanSeat`, `clanLeave`, `clanTransfer`, `clanKick`, `clanDisband`, `clanRequestAccept`, `clanRequestDecline`,
  `clanRequestCancel`, `clanInvite`, `clanInviteRespond`, `clanPositionCreate`, `clanPositionEdit`,
  `clanPositionRemove`, `clanAppoint`, `clanSiloAdd`, `clanGiftSend`, `clanGiftClaim`. Call them from your backend
  with `{ gameKey }` (a key with the `progress` scope), or from the page through `progressProxyUrl`; then your proxy
  sets `personaKey` and `byPersonaKey` from its own session and ignores what the page sent.
- **Yours to check: a clan's name and tag.** The game center accepts any string and refuses only a tag already
  taken in your title (409). Length, letters and bad words are the title's rules, checked on your server before
  `clanCreate` and `clanEdit`.
- **Changed: a refused call also carries `body`**, the game center's whole answer, beside `status` and `detail`,
  so `retryAfter`, `memberCapMax` and the like are readable. Scores stay read-only.
- **New: `httpStatus` on every Progress answer.** `clanJoin` and `clanSeat` answer the game center's own
  `status` word (`joined`, `requested`), which takes the place of the number; `httpStatus` is always the number.

## 0.11.0 — 2026-11-27

- **New: a sign-in a client can wait for, when it cannot be redirected back** (`BUG-2026-1127-0026`, needs game
  center 1.0.385). `Signup.claim()` and `Signup.login()` now also answer `poll`, a token for this one sign-in.
  `Signup.waitForClaim(poll)` asks the game center until the player has opened their link and resolves with
  `{ ok, status: 'claimed', player: { personaKey, handle }, code }`; `Signup.status(poll)` is one read.
  `code` is the same one-use code a `returnUrl` carries as `?tz_code=`: hand it to your server, which redeems
  it with your title's key at `POST /api/v1/players/exchange`. A claimed poll answers three times, then reads
  `expired`. `Signup.resend()` keeps the same poll. A web page that passes `returnUrl` needs none of this.
- **Changed: `client.claimStatus()` takes the poll token, not an email.** The old call asked a route the game
  center never had, so it answered `not_live` on every version; nothing that worked changes. Anything that is
  not the 64-hex token is refused in the page with `poll_required`, so an address never reaches a URL.

## 0.10.0 — 2026-11-27

- **New: officer positions, the silo and the gift inbox read from the game center** (`FEAT-2026-1127-0110`,
  needs game center 1.0.381). Three reads on `TygaZen.Progress`: `clanPositions(clanId)`,
  `clanSilo(clanId, personaKey?)` and `clanGifts(personaKey)`. `clanMine` now also answers `position` and
  `can`, the powers that tygazen holds in their clan (`asks`, `invite`, `kick`, `edit`, `appoint`), so a clan
  screen shows the right buttons without working the rules out. Roster rows from `clan` and `clanByTag` carry
  `position` and `silo`. Reads only: making positions, appointing, contributing, gifting and claiming need
  the title's progress key, so they go page → your server → game center. A `progressProxyUrl` must also
  forward GET `/clans/*/positions`, `/clans/*/silo` and `/clans/gifts`. Additive: nothing removed.

## 0.9.0 — 2026-11-27

- **New: clan screens read from the game center** (`FEAT-2026-1127-0089`, needs game center 1.0.380).
  Six reads on `TygaZen.Progress`, the same names as the Unity package: `clanBrowse({ search, joinType, limit })`,
  `clanMine(personaKey)`, `clanByTag(tag)`, `clanMyRequests(personaKey)`, `clanInvites(personaKey)` and
  `clanRequests(clanId, byPersonaKey)`. Reads only: joining, asking, accepting, inviting and leaving need
  the title's progress key, so they go page → your server → game center. A `progressProxyUrl` must forward
  GET `/clans`, `/clans/mine`, `/clans/by-tag/*`, `/clans/requests`, `/clans/invites` and `/clans/*/requests`,
  and should set the player from the session rather than trust the query. Additive: nothing removed.

## 0.8.4 — 2026-11-26

- **New: players online, per title.** `Presence.start({ lobbyChannel })` joins the title's lobby
  (the `lobbyChannel` field of the hub's `POST /api/v1/presence/token` answer) with presence on and
  holds it until `stop()`. Being in the lobby is what the hub's `GET /api/v1/presence/counts`
  counts; there is no heartbeat. The session reports the join in `lobby: { joined, channel, error }`.
  No `lobbyChannel`, or a join that fails, never stops friends presence. Additive: a title that
  does not pass `lobbyChannel` behaves exactly as in 0.8.3.

## 0.8.3 — 2026-11-16

- **Fix: `Signup.openHub({ returnTo })` now actually sends a return URL** (`BUG-2026-1028-0042`).
  It set `?return_to=`, which the hub's `/auth/join` never reads — it reads `returnUrl` (the same
  param `claim()` sends) — so `openHub({ returnTo })` was a silent no-op and the player finished on
  the hub with no way back. It now sets `returnUrl`. No API change (`returnTo` option unchanged).

## 0.8.2 — 2026-11-16

- **Fix: clip moments now send a nested `window`** (gameengine/blowyourmine `BUG-2026-1103-0234`).
  `Clips.clipMoment(name, start, duration)` queued flat `window_start` / `window_duration`, but the
  hub's `POST /api/v1/clips/events` reads `window.start` / `window.duration` and stored `null` when the
  nested shape was absent — so every SDK-sent moment was accepted (`accepted:1`) with its window silently
  dropped. The queue now emits `window: { start, duration }` (omitted entirely when neither is given), the
  shape the ledger and derive already consume. No API change to `clipMoment`.
- **Docs: `gameCenterUrl` is per-environment** (`BUG-2026-1103-0236`). The README now states that
  `gameCenterUrl` must point at the hub the title integrates against and must not be left on the
  `tygazen.com` default for a QA integration; `checkHandle` and `claim` already share this one base, so
  setting it correctly is what keeps the availability check and the claim on the same database.
- **Docs: avatar read shape** (`BUG-2026-1103-0235`). The README now documents that
  `GET /api/v1/players/:handle/avatar` nests the pixel recipe at `avatar.config.pixel` and the baked body
  at `avatar.body3d`; `avatar.config` is the whole config object, not the pixel recipe directly.

## 0.8.1 — 2026-11-16

- **Fix: `Signup.mount` no longer throws on a null or partial pixel** (gameengine `BUG-2026-1114-0063`).
  A JS default parameter only covers `undefined`, so `mount(el, { pixel: null })` and
  `mount(el, { pixel: {} })` reached `fromConfig`/the editor and threw a TypeError. `mount` now
  normalises its input: null, a non-object or an array becomes a fresh roll; an object with nothing
  to keep (no seed, no parts, no colors) becomes a fresh roll; an object that carries intent (a seed,
  or some parts/colors) is kept and its missing containers are filled with empty objects — so a
  seed-only `{ seed }` opens on that seed instead of being discarded. `set()` (0.8.0) normalises the
  same way, so `set(null)` is safe too. No API change. Verified with a DOM harness over null, `{}`,
  seed-only, partial-parts, a full config, and `set(null)`, 8/0. The Godot and Unity builders use a
  strongly-typed config and are not affected.

## 0.8.0 — 2026-11-16

- **Face builder — darker skin tones and grey/white hair** (gameengine `BUG-2026-1115-0142`). The skin
  ramp stopped at `8d5524`, a mid brown, so a creator with darker skin could not make themselves, by hand
  or by a device-camera mirror; hair had no neutral tone, so grey or white hair was impossible. Four skin
  tones are appended as an even darkening ramp to a `3b2219` floor and three hair tones (dark grey, grey,
  white). Appended, never inserted: a face stores colours by hex **value**, not by index, so widening the
  list cannot alter or reshuffle a single existing face. Kept byte-identical to the hub's own palette so the
  SDK's offline render matches what the hub stores.
- **New: drive a mounted builder from outside** (gameengine `BUG-2026-1115-0141` / `-0146`). The object
  returned by `TygaZen.Signup.mount(el)` gains `set(pixel)` (replace the whole config), `update(partial)`
  (merge a partial, deep-merging `parts` and `colors` so you change one thing and keep the rest) and
  `openTab(group)` (open a named tab; unknown id is a no-op). Each repaints and redraws the open tab without
  a remount, so applying an on-device face-detection result no longer loses the open tab or flashes.
- **New: a stable tab hook** (gameengine `BUG-2026-1115-0145`). Each tab button now carries
  `data-tab="skin|hair|eyes|mouth|clothing|beard|hat|glasses|accessories"`, so a consumer styles tabs by
  group rather than by `nth-child` (which broke the moment `TABS` was reordered).
- No API removed or renamed; `FaceBuilder` gains `set`, `update` and `openTab` in the types.

## 0.7.0 — 2026-11-13

- **New: `TygaZen.Presence`** (not usable in production until the game center issues player tokens for
  realtime). Which friends are online, in which title, and whether they can be joined.
  `const p = await TygaZen.Presence.start({ client, me: personaKey })`, then `p.watch(friendPersonaKeys)`,
  `p.on((friend) => ...)`, `p.get(personaKey)`, `p.list()`, `p.setStatus({ status, roomId, joinable, meta })`,
  `p.unwatch(personaKey)`, `p.refresh()`, `p.stop()`. A friend reads as
  `{ personaKey, online, status, gameId, roomId, joinable, meta, statusAt }`. `client` is an
  `@oddsockets/js` 2.0.2+ instance built with a `tokenProvider`; this package gains no dependency and
  mints nothing. Online is whether the member is on their own status channel right now, so a closed tab
  turns them offline with nobody having to say so. A status is believed only when the service stamped its
  sender as the member themselves, and only if it was published since they last came online. Unconfigured
  calls answer `presence-not-configured`, never an empty list; a `me` that is not the identity the token
  carries answers `identity-mismatch`. Types: `PresenceSession`, `PresenceFriend`, `PresenceStatus`,
  `PresenceStartOptions`, `PresenceError`.

## 0.6.0 — 2026-11-12

- **New: `TygaZen.Graph`**: who follows whom across every Tygazen title (hub `/api/v1/graph`, on prod since
  hub 1.0.337, FEAT-2026-1112-0131). `follow(personaKey, targetPersonaKey)`, `unfollow(...)`,
  `friends(personaKey, { limit, cursor })`, `followers(...)`, `following(...)`, `relation(a, b)` and
  `changes({ cursor })`. Friends are mutual follows. The same two ways in as News: your backend with
  `{ gameKey }`, or the page through `graphProxyUrl`, a BASE the client appends everything after
  `/api/v1/graph` to (follow and unfollow are POSTs). Your proxy must set `personaKey` to the player your
  own session signed in. The acting member must have signed in through your title, or the hub answers
  403 `not_a_member_of_this_title`. Unconfigured calls answer `graph-not-configured`, never an empty list.
  The same names ship in com.tygazen 0.5.0 as `TygaZen.Graph`. Types: `GraphMember`, `GraphListResult`,
  `GraphEdgeResult`, `GraphRelationResult`, `GraphChange`, `GraphChangesResult`.

## 0.5.0 — 2026-11-12

- **Fixed: `optionsFor` keeps an off-catalogue colour** (raised by chessingo, measured on 0.3.1
  and 0.3.3). A stored `skinColor`, `hairColor` or `clothingColor` that is a valid 6-hex but not
  one of the swatches was dropped, so the builder drew the seed's colour instead (green hair on
  a likeness recipe). Any lowercase 6-hex now maps through, as it does on the hub. The hub's
  sanitizer stays the gate on what may be stored.
- **New: `TygaZen.Signup.humanCheck()` and a `check` answer on `claim`, `login` and `resend`**
  (hub BUG-2026-1111-0092, raised by chessingo). The hub now asks one question with six
  words before it mails a link, and checks the answer server-side. `humanCheck()` returns
  `{ ok, mode, required, check: { token, question, options } | null }`; show the question,
  and pass `check: { token, answer }` on the send. A refused answer comes back as
  `field: 'check'` with the NEXT question in `check`, so the page shows it without a second
  read. One question is good for one send, right or wrong. While `required` is false a send
  with no answer still goes through, so a page can ship the question before the hub requires
  it. Against a hub that does not have the route yet, `humanCheck()` answers
  `{ ok: false, error: 'not_live', check: null }` and every send behaves as it did.
  Also new on refusals: `reason: 'too_many_attempts'` (HTTP 429 with `retryIn`), the hub's
  ceiling on links asked for from one network. Types: `HumanCheck`, `HumanCheckAnswer`,
  `HumanCheckRead`.
- **Fixed: `Signup.claim` / `builder.claim` / `Signup.login` now carry the hub's refusal**
  (BUG-2026-1111-0105, measured by rsprogue on 0.3.3). A refused claim came back as
  `{ ok: false, step: 'claim', error: '400 ' }` with the hub's field, reason and message
  dropped. It now returns `error` set to the hub's own message when it gave one, plus
  `status`, `field`, `reason`, and `retryIn` (seconds) on a 429, on claim and on login alike.
  A network failure or a route that is not live keeps the transport's error, as before.
- **New: `TygaZen.News.polls(opts)` and `TygaZen.News.poll(id)`** — read the polls Tygazens put
  to each other (hub FEAT-2026-1110-0252, on prod since hub 1.0.330). Same proxy base and same
  `news:read` key as the rest of News. `polls({ state, scope, personaKey, limit, cursor })` pages
  with `nextCursor`; `poll(id)` takes the hub's `id` and refuses an empty one locally
  (`poll-id-required`) so it can never fall through to the list. Reads only: a poll is set up
  and answered by the title's server. Types: `NewsPoll`, `NewsPollPage`, `NewsPollRead`,
  `NewsPollOptions`.
- Body3D (hub FEAT-2026-1105-0079) is NOT in 0.5.0. It still waits on the generator image from
  blender and moves to a later release so the fixes above are not held behind it.

## 0.4.0 — 2026-11-09 (on npm this release is `@tygaria/tygazen@0.3.3`)

The npm publish ran from the tree a minute before the version bump, so npm carries this
exact surface under the number 0.3.3 and the GitHub tag v0.4.0 carries it under 0.4.0.
Same source (2cea28b), same modules, same API; the two bundles differ byte for byte only
because each obfuscation run differs, so pin ONE channel with integrity, not both.

News, Care and Rooms in one release. Hub side: News is on prod (1.0.317); Care and Rooms are
on QA 1.0.320 and answer on prod once tyga-network rolls that image (requested 2026-11-09).
Until then `Care.get` / `Rooms.open` against vipsallowed.com return the same error shape as any
unknown route; `Care.mayWager` stays false on that, by design.

- **New: `TygaZen.Rooms.open(personaKey)`** — a Tygazen's permanent video room at appoiint, opened
  through the game center (hub FEAT-2026-1108-0084): `{ pending, room: { customerId, roomId, joinUrl } }`,
  `pending` while the hub's outbox has not reached the member. Through `roomsProxyUrl` (a BASE,
  appends `/<personaKey>/room`) or `{ gameKey }` server-side. No appoiint credential in any title.
- **New: `TygaZen.Care`** — a member's responsible-gaming settings (daily loss cap, reality
  check, self-exclusion), member-owned and hub-held (hub FEAT-2026-1108-0044). `Care.get(personaKey)`
  through `careProxyUrl` (a BASE, appends `/<personaKey>/care`) or `{ gameKey }` server-side;
  `Care.mayWager(result)` is true only for a successful read that says play is allowed, so an
  unconfigured or failed read never reads as "no limits". The same `care` block rides inside
  the exchange response. Reads only; no setter by design.


## 0.3.3 — 2026-11-09

**New: `TygaZen.News`** — one news log per Tygazen across every title (hub
FEAT-2026-1107-0056; Tygaria is the first teller). Three reads, the same shape as Progress:

- `News.recent({ world, place, kind, since, limit, cursor })` — this title's facts, newest
  first (gossip, the daily paper).
- `News.mine(personaKey, { since, limit, cursor })` — one Tygazen's facts across titles, as
  actor or co-actor.
- `News.digest(personaKey, { since })` — the while-you-were-away read:
  `{ since, until, count, byKind, byTitle, latest }`.

Configure `newsProxyUrl` (a BASE; the client appends everything after `/api/v1/news`) or
pass `{ gameKey }` server-side. **Reads only**: facts are recorded server-to-server with the
`progress`-scoped key (`POST /api/v1/news/events`), where the hub applies consent,
never-reveal and arcade care. Nothing in a response says who is a human or an AI.
Types: `NewsEvent`, `NewsPage`, `NewsDigest`, `NewsOptions`, `NewsError`.


## 0.3.2 — 2026-11-08

**Two gaps in `Signup.claim()` that forced titles to bypass it, both reported by godweave
while building their title-hosted claim page.**

- **`claim()` now carries `returnUrl`.** `client.claim()` whitelisted its fields and
  silently dropped `returnUrl`, so the return leg (FEAT-2026-1026-0090) could only be used
  by posting `/auth/join/claim` by hand with `builder.pixel`. `ClaimFields.returnUrl` is
  typed; sent only when given, so a hub-page claim is byte-identical to 0.3.1.
- **A `taken` pre-check no longer refuses the claim.** `Signup.claim()` ran
  `checkHandle()` first and stopped on `available === false`. That check knows the handle
  but not the email, so a RETURNING member typing their own handle was refused by the SDK
  before the hub ever saw the request. Format and reserved refusals still stop in the SDK;
  `taken` goes to the hub, which has the email and answers 400 taken only when the handle
  is somebody else's (hub side: BUG-2026-1103-0232, fixed the same day).

- **New: `Signup.login(email, { returnUrl })`** for "Already a Tygazen? Log in" inside a
  title: one email, your https returnUrl, and the hub mails a sign-in link that lands the
  member on it with `?tz_code=` (hub route `POST /auth/join/login`, vipsallowed 1.0.312).
  Unknown emails answer exactly like known ones. This is the working replacement for
  `openHub({ returnTo })`, which the hub never honoured (BUG-2026-1028-0042). Asked by
  blender and godweave.

No change to `mount`, `resend`, `openHub`, Progress or the browser bundle's shape.

## 0.3.1 — 2026-10-30

**0.3.0 could not be used. Both of its entries were broken, and two partners found them
before any test of ours did.** This release fixes both and adds the two gates that would
have refused 0.3.0.

- **THE MAIN ENTRY COULD NOT BE IMPORTED AT ALL** (BUG-2026-1030-0220). `npm i` then
  `import('@tygaria/tygazen')` threw `ERR_MODULE_NOT_FOUND` on `dist/progress/index.js`:
  `dist/index.js` statically re-exports it and the `files` allowlist added in 0.3.0 did
  not name `dist/progress/`. Reported by coilgo.
  The 0.3.0 note withholding Progress "until its types ship" was reasonable and applied
  at the wrong layer — a statically imported module left out of the tarball does not hide
  a surface, it kills every entry that reaches it. **So `dist/progress/` ships AND
  `TygaZen.Progress` is now declared in `dist/tygazen.d.ts`**: nine methods, matching the
  Unity package name for name. The `.d.ts` header also claimed the absence had been
  "verified by importing the installed package and enumerating its keys". It had not
  been; the import throws before any keys exist.
- **THE ONE-FILE BROWSER BUNDLE WAS NOT ONE FILE** (BUG-2026-1030-0221). `Signup.mount`
  lazily imported `../avatar/pixel-editor.js` — correct from `dist/identity/`, and one
  folder ABOVE `dist/` once esbuild flattened that module into
  `dist/tygazen.browser.js`, because a runtime `import()` resolves against the module's
  own URL. The browser answered 404 and the builder never drew. Found independently by
  coilgo (integrating `/join`) and by pokattack (who called it out as "the one-file bundle
  is not actually one file"). Both shipped a workaround rather than waiting.
  **Fixed by resolving nothing at runtime:** a new browser entry imports the editor
  statically and registers it through `Signup`'s `useEditor` seam before any mount can
  run. The unbundled `dist/` keeps the lazy import, where the specifier is right and the
  saving is real.
- **`pixel-editor.js` reads `globalThis.PixelOptions`, not `window.PixelOptions`.** In a
  browser the two are the same object, so every page was always correct — but `window` is
  undefined in node, which is what stopped our own tooling from loading the browser
  bundle to check it. It needs a DOM when `render()` runs, not to exist.

### The gates, because neither defect could have been caught by reading the output
- **`scripts/verify-pack.cjs`** (`npm run verify`) runs `npm pack`, installs the tarball
  into a throwaway directory outside the tree, and imports **every** subpath `exports`
  advertises, with a bogus subpath as a control that must be refused. 0.3.0's defect only
  existed inside the tarball; from the repo everything was present.
- **`build-browser.cjs` now asserts against esbuild's metafile** that
  `dist/avatar/pixel-editor.js` went INTO the bundle. Nothing textual could do this: the
  existing gate needs a `from`, which a dynamic import has not got, and the obfuscator
  runs first — grepping the published 0.3.0 bundle for `pixel-editor` returns zero hits,
  plain or hex-escaped. Measured both ways: bundling `dist/index.js` gives 34 inputs with
  the editor OUT, the new entry gives 36 with it IN.

**`dist/` has moved again** — obfuscation is not byte-reproducible, so every md5 is new,
`dist/tygazen.browser.js` included. Re-verify bytes against this release.

## 0.3.0 — 2026-10-30

**First release on npm, under the TYGARIA™ scope — and the first release whose `dist/`
has moved since 0.2.0.** Both of those matter more than the feature.

- **RENAMED: `@tygazen/sdk` is now `@tygaria/tygazen`.** All TygaZen SDK work is published
  under the TYGARIA™ scope. Install with `npm i @tygaria/tygazen`. The codeload tarball of
  a tag still works and stays the route for anyone pinning a git ref.
- **ON npm.** Earlier releases were GitHub-tag only, and the README said so; that line is
  now wrong and has been corrected. One visibility flip can no longer take a clean build
  down, which is what happened on 2026-10-28.
- **FIVE NULLABLE GROUPS ARE NOW EDITABLE, not three.** The builder's tab list offered an
  "off" tile for hair, hat and glasses only, so no surface let a member choose or remove a
  BEARD or an ACCESSORY — both were decided by the seed, permanently, at the catalogue's
  5% and 10%, with 8 beard and 4 accessories variants unreachable. The contract
  (`NULLABLE_GROUPS`) and the renderer were correct the whole time; only the choice was
  missing, which is why nothing ever failed. Beard carries no colour swatch deliberately:
  the reference gives it none and it draws in `hairColor`, picked on the Hair tab.

**`dist/` IS NOT byte-identical to 0.2.x.** Obfuscation is not byte-reproducible, so every
file in `dist/` has a new md5, including `dist/tygazen.browser.js`
(`a20b267576dd2fa8f275b4726e5b0b51`, was `55e1d7080435775d9dfe05a254159049`). If you
verified bytes against 0.2.0, re-verify against this release rather than assuming drift.
That is also why this is 0.3.0 and not a 0.2.3: different bytes must never wear a version
string that is already bound to other bytes.

**`dist/progress/` is still NOT shipped.** A rebuild produces it, but `TygaZen.Progress`
is not declared in `dist/tygazen.d.ts`, and shipping a runtime surface with no types is
worse than not shipping it — `tsc` would reject code that actually works. The `files`
allowlist now names the dist subpaths explicitly so the published surface is exactly what
the declarations describe. Progress ships when its types do.

## 0.2.2 — 2026-10-29

**Types, and the metadata a package needs to look like what it is.** `dist/` is again
byte-identical to 0.2.0 and 0.2.1 — the obfuscated bundles have not moved since 0.2.0.

### Added
- **`dist/tygazen.d.ts` — TypeScript declarations.** This package ships an obfuscated
  build with no source, deliberately; a declaration file is the one artifact that gives
  you completion, signatures and type-checking without the implementation. It is
  hand-written and it describes **the shipped bundle, not the source tree** — verified
  by importing the installed package and enumerating its keys. `TygaZen.Progress`
  exists in source and is NOT in this dist, so it is NOT declared: typing code that
  throws at runtime would be worse than shipping no types.
  The declarations carry the part-state contract in the type system rather than in a
  comment: a part value is `string | null` on an optional key, because chosen, OFF and
  absent are three different states and collapsing any two of them puts a hat on a
  player who removed theirs.
  `types` is declared both at the top level and inside `exports["."]` — with an
  `exports` map present, TypeScript under `node16`/`nodenext` resolution ignores the
  top-level field, so declaring only one of them makes the types invisible to exactly
  the modern setups most consumers use.
- `repository`, `homepage` and `bugs`. All three were absent, which for an obfuscated
  source-free package is the worst combination available: it reads as a typosquat.

### Changed
- `license` is now `SEE LICENSE IN COPYRIGHT`. The previous `SEE COPYRIGHT` is not a
  valid SPDX expression. The licence itself has not changed — see COPYRIGHT.

## 0.2.1 — 2026-10-29

**One line of `package.json`, and `dist/` is byte-identical to 0.2.0** — every file in it
has the same md5, including `dist/tygazen.browser.js` (`55e1d708…`). Nothing you have
verified against 0.2.0 moves under you; this tag exists only so a healthy install stops
looking like a missing one.

### Fixed
- **`./package.json` is in the `exports` map.** It was missing on *every* published tag,
  0.1.0 included, so `require.resolve('@tygazen/sdk/package.json')` threw
  `ERR_PACKAGE_PATH_NOT_EXPORTED` on a correctly installed package — and a guard written
  that way read a working SDK as an absent one. crashola found it was older than 0.2.0 by
  checking their own 0.1.0 tag after we had scoped it to the latest one.

### Docs
- **The install instructions named the one form that breaks in CI.** The README
  recommended `npm i github:jyswee/tygazen-js-sdk#<tag>`, which installs cleanly on a
  development machine and then fails inside an alpine Docker build: npm writes a
  `git+ssh` lock entry and the image has neither git nor credentials to resolve it.
  chessingo hit exactly that; crashola pinned the codeload tarball from the start and
  reports a lockfile with no `git+ssh` entries. The tarball form is now the only one
  documented, and the `github:` form is named explicitly as the one to avoid — a reader
  who already has it in a `package.json` needs to recognise it, not merely not copy it.
- Said plainly for the first time: **this package is not on npm**, so the bare name
  `@tygazen/sdk` does not resolve. Install from the codeload tarball of a tag.

## 0.2.0 — 2026-10-27

**v0.1.0 could not run in a browser at all.** Only Node and bundlers could load it, and
the README's no-bundler route could never have worked. tygaria found it by being the
first to actually load the published tag in headless Chrome; every fault below was
reproduced here before it was fixed, and the negative control (v0.1.0, served with a
correct MIME type and an import map in place) still fails with tygaria's exact message.

### Fixed — the browser could not load this package
- **`dist/tygazen.browser.js` — new, and the whole no-bundler story.** One prebuilt ESM
  file with DiceBear 9.4.3 inside it. No bare specifiers, no import map, no peer
  install, no `.cjs` on the wire, one request. The build refuses to emit it if any
  module specifier survives, if DiceBear is not the exact version `peerDependencies`
  declares, or if the `PixelOptions` assignment is missing from the output.
- `avatar/options.js` default-imported `./pixel-options.cjs`, which is UMD and exports
  nothing to ESM: *"The requested module './pixel-options.cjs' does not provide an
  export named 'default'"*. Node and every bundler can default-import CommonJS, which is
  why this survived review — the only consumer that cannot is a browser, and nobody had
  been one. The shared file stays byte-identical to the hub's `public/js/pixel-options.js`
  (md5 `fd260033fff628b816633969195edb0e`); the bundle is what browsers load instead.
- Over jsdelivr that `.cjs` is served `content-type: application/node`, refused as a
  module script before parse. The bundle is `.js`.
- The README told you to point an import map at the hub's `/vendor/dicebear/`. Module
  scripts load in CORS mode and that path sent no `Access-Control-Allow-Origin`, so the
  documented route was impossible from any origin but the hub's own. The hub fix is
  committed separately; this package no longer needs it.

### Fixed — `sideEffects: false` was dropping a load-bearing import
`avatar/options.js` exists **for** its side effect: it publishes the config-to-options
mapping on `globalThis.PixelOptions`, which `pixel-editor.js` reads at module scope.
`"sideEffects": false` told every bundler it was safe to delete `import
'./avatar/options.js'`, and esbuild said so out loud — *"Ignoring this import because
dist/avatar/options.js was marked as having no side effects"*. So bundled consumers had
no global and a dead editor, with nothing in the build looking wrong. `sideEffects` now
names that one file, and the bundle build asserts the assignment reached the output.

### Fixed — the build silently omitted a whole surface
`scripts/build.cjs` published a hand-kept list of nine filenames. `src/pool/roster.js`
was added to `src/index.js` without being added to the list, so the next build would
have obfuscated an `index.js` importing `./pool/roster.js` and never emitted it: a
`dist/` that throws on first import, from a build reporting `9/9 ok`. The list is now
discovered from `src/`, and the build refuses an empty one.

### Added
- `pool/roster.js` — `Roster.list` / `get` / `all` read the persona pool live from
  `GET /api/v1/pool/personas`, so a title no longer imports a CDN drop of our members
  into its own database. Gated on a `vgk_` key granting `pool:read`; **backend or your
  own proxy only**, never a key in page JavaScript. Unconfigured it returns
  `{ ok: false, error: 'roster-not-configured' }` and never an empty list, because an
  empty list reads to an importer as "the pool is empty" and looks like success.
- `Roster.scaffolding(text)` — the `dialogueGuard` implemented once.

### Withdrawn
- `Avatar.get(handle)` / `Avatar.getMany` stay in the surface but are **NOT LIVE** and
  were wrongly documented as working. The hub route `/auth/join/face` is not deployed
  and answers 404 on every host. There is no public handle-to-face or
  handle-to-personaKey lookup yet.

### Measured, not assumed
DiceBear 9.4.2 and 9.4.3 render **byte-identical** SVGs — four seeds, md5-compared
across both installed trees. The hub had 9.4.2 installed while this package declared
9.4.3 exactly, which was a real inconsistency in what we advertise, but it never
produced a divergent face. An earlier message to titles called that mismatch worse than
it was; this is the measurement.

## 0.1.0 — 2026-10-26

First release. The web counterpart of the Unity SDK (`com.tygazen`), with the same
surface: `init`, `Session`, `Events`, `Signup`, `Avatar`, `Clips`.

### Added
- `identity/client.js` — the four keyless public join routes the hub's own page uses,
  with `X-TygaZen-Client` / `X-TygaZen-Title` and the same `not_live` rule as the
  Unity client for routes the hub has not shipped.
- `identity/signup.js` — `mount()` builds the face in the game's own page and claims
  from there; `openHub()` hands off to the hub's 7-beat stage, which works today.
- `avatar/avatar.js` — `fromConfig`, `dataUri`, `get`, `getMany`, `mine`,
  `placeholder`, matching the Unity SDK's Avatar surface name for name.
- `clips/clips.js` — crash-safe queue, idempotent `event_id`s, `lower_snake_case`
  enforced at the call site, and the two keyless transports.

### Owned, not forked
- `avatar/pixel-options.cjs` and `avatar/pixel-editor.js` are in this package
  byte-for-byte as the app serves them (md5 verified). pixel-options' own header
  requires exactly one implementation of the config-to-options mapping, so this
  package owns it and the app imports it from here. Renamed to `.cjs` only so Node
  reads the UMD file as CommonJS inside a `type: module` package; the content is
  unchanged.

### Verified
- Byte parity against the server's own renderer: 10 configs through this SDK and
  through `services/avatarDicebear.svgFor()` → 10 identical, 0 differing, with a
  negative control (two different seeds) correctly reported as differing.
- No port and therefore no parity fixtures: both sides call the same `@dicebear`
  packages through the same mapping.

### Not done
- `Signup.mount` ships the builder and the claim calls, not the hub's full 7-beat
  motion design. `openHub()` remains the reference flow.
- Claim-status polling and face-by-handle depend on hub routes that are not public
  yet; they answer `not_live`.
- Keyless clip ingest needs FEAT-2026-1026-0027. Use `clipsProxyUrl` today.
