# TYGAZEN™ SDK for the web (`@tygaria/tygazen`)

The ONE game-integration surface for the TYGA game center at tygazen.com
(= community.tyga.games) in a browser: native signup, the pixel face builder, and
clip-moment telemetry. One tygazen, one face, every game.

Deliberately the **same shape as the Unity SDK** (`com.tygazen`): `init`, `Session`,
`Events`, `Signup`, `Avatar`, `Clips`. A studio shipping both a web and a Unity title
calls the same things by the same names, and there is one contract to keep true
instead of two that drift.

TYGAZEN as a system, and the record of the mark: https://github.com/jyswee/tygazen

## Hook in

```js
import { TygaZen } from '@tygaria/tygazen';

TygaZen.init({ gameCenterUrl: 'https://tygazen.com', titleSlug: 'your-title' });
// gameCenterUrl is PER-ENVIRONMENT — set it to the hub THIS title integrates against, and
// never leave the tygazen.com default on a QA integration. checkHandle and claim share this
// one base, so a QA title pointed at the prod default would check and claim on different
// databases and disagree (a handle free on one, taken on the other). QA titles set it to
// their QA hub, e.g. https://<slug>.vipsallowed.hq.tyga.dev.

const builder = await TygaZen.Signup.mount(document.getElementById('face'));
await builder.claim({ handle, email, dateOfBirth, country, returnUrl });   // the hub mails the magic link; returnUrl = your https page the link comes back to with ?tz_code=

TygaZen.Avatar.fromConfig(builder.pixel);     // SVG string, rendered locally, no network
TygaZen.Avatar.dataUri(builder.pixel);        // for an <img src>

TygaZen.Clips.track('boss_down', { difficulty: 'hard' });
TygaZen.Clips.clipMoment('boss_down');         // the standard clip: 5 s, the moment at second 3
TygaZen.Clips.clipMoment('boss_down', -3, 8);  // your own window: "started 3s ago, keep 8s"

// Reads from the game center through YOUR backend proxy (no key in a page):
TygaZen.init({ ..., progressProxyUrl: '/api/tz/progress', newsProxyUrl: '/api/tz/news' });
await TygaZen.Progress.boards('harvest');                 // boards, achievements, clans
await TygaZen.News.recent({ place: 'Crossroads' });        // this title's facts, for gossip / the paper
await TygaZen.News.mine(personaKey);                       // one Tygazen's facts across titles
await TygaZen.News.digest(personaKey, { since: lastSeen }); // the while-you-were-away read
await TygaZen.News.polls();                                // open polls, newest first; { state: 'closed' } for results
await TygaZen.News.poll(id);                               // one poll: question, options with counts, voteUrl
// Casino-style titles, before a wager (member-owned limits, hub-held; a title can only READ):
const c = await TygaZen.Care.get(personaKey);              // { care: { excluded, mustRefusePlay, dailyLossCap, realityCheck, resource } }
if (!TygaZen.Care.mayWager(c)) refuseWagerAndShow(c.ok ? c.care.resource : null);   // a failed read is never "no limits"
// Founders edition: the hub's early-supporter status (a title shows it, never grants it):
const early = await TygaZen.Founders.of(personaKey);        // { tier: 'founder' | 'recruiter', since, titles } or null
if (await TygaZen.Founders.isFounder(personaKey)) unlockFoundersEdition();   // false on a failed read
// The Tygazen's permanent video room at appoiint, opened through the game center:
const r = await TygaZen.Rooms.open(personaKey);            // { pending, room: { customerId, roomId, joinUrl } }
```

**Launch calls (0.27.0).** The founders wall, the title config, one nation, and who is behind a
guest:

```js
// The founders wall. No key and no proxy: the keyless /api/v1/founders/public?title=<titleSlug>
// (your spec needs founders.publicWall: true; the page must be on a registered origin).
// { gameKey } server-side, or foundersProxyUrl in init(), read the keyed /api/v1/founders instead.
const w = await TygaZen.Founders.wall({ order: 'since', limit: 50, cursor, test: 'include' });
// { count: { founders, recruiters, total, unlinked, test }, rows: [{ personaKey, handle, avatarUrl, country, tier, since, test? }], nextCursor }
// test: 'include' | 'exclude' (or true | false) -> ?test=. The keyless wall leaves TEST founders
// out unless you ask (a staging build passes 'include'); the keyed wall and lookup include them.
const map = await TygaZen.Founders.lookup([pkA, pkB]);    // { [pk]: { tier, since, titles, test? } | null }, <= 200; { gameKey } or foundersProxyUrl only

// The title config at boot: notice, versions, switches, seasons, links (and `update` for a platform + version).
const cfg = await TygaZen.Title.config({ platform: 'ios', version: '1.2.3' });
if (cfg.ok && cfg.update && cfg.update.required) sendToStore(cfg.update.storeUrl);
// Keyless (/api/v1/title/config/public, spec client.publicRead: true) unless { gameKey } or titleProxyUrl.
// READ ONLY: your SERVER sets the notice (PUT /api/v1/title/notice, key scoped progress or full).

// One nation: its total, its contributors, and with personaKey, where that player stands (FEAT-2026-1209-0080).
const n = await TygaZen.Progress.nation('harvest', 'GB', { personaKey, limit: 20 });
// n.me = { rank, contributed, toNext, today? }; earnCap and versusNations as the hub sends them.
await TygaZen.Progress.nations('harvest', { top: 5 });   // topContributors per nation, 0 to 10 (hub default 3)

// Among friends (hub 1.17.0): the board or ladder narrowed to a member and their friends (mutual follows).
// rank counts among them; each entry adds globalRank, its place on the whole board. Through a proxy,
// your server sets friendsOf from the signed-in session, never from the client.
const f = await TygaZen.Progress.boards('harvest', { window: 'season', friendsOf: personaKey });
await TygaZen.Progress.versusLadder({ friendsOf: personaKey, limit: 20 });
// Also on boards: period (a past period by key), around + radius (your place and the rows either side).

// Guests: is this player verified (the hub's magic link done)? Who is behind this device?
const v = await TygaZen.Players.verified(personaKey);       // { personaKey, handle, guest, verified }
const who = await TygaZen.Players.resolve({ device: deviceId });   // or { realtime: identity }
```

`foundersProxyUrl` appends everything after `/api/v1/founders` (nothing for the wall, `/lookup`
for the lookup) and `titleProxyUrl` everything after `/api/v1/title` (`/config`). Your proxy adds
the key. Each call picks, in order: `{ gameKey }`, then the proxy base, then the keyless route
(Founders.lookup has no keyless route and answers `founders-not-configured`). A keyless call
with no `titleSlug` answers `title-required` and sends nothing.

`Players.verified` and `Players.resolve` need `standing:read`, the scope `Founders.standing`
already reads, so they go through `careProxyUrl` too: your care proxy must forward
`/<personaKey>/verified` and `/resolve?device=` / `?realtime=` to `<hub>/api/v1/players`.

**Guests: issuing one is a SERVER call.** `POST /api/v1/players/guest` with `{ deviceId, clientIp }`
needs a key scoped `signup` or `full`, a write key that never goes in a page, so the SDK has no
call for it. Your server issues the guest and hands the page its `signupToken`; the page carries
it into sign-up, and the member is then made with the guest's own personaKey (nothing moves,
nothing is merged):

```js
const builder = await TygaZen.Signup.mount(el, { guestToken: signupToken });
await builder.claim({ handle, email, dateOfBirth, country, returnUrl });   // sends guest: <token>
// or: TygaZen.Signup.claim({ ..., guestToken }) / TygaZen.Signup.openHub({ returnTo, guestToken }) (&guest=<token>)
// A bad, expired, spent or other-title token is refused, never ignored:
//   { ok: false, step: 'claim', field: 'guest', reason, status: 400 }  -> ask your server for a fresh guest
```

**Or adopt the guest once.** Hand the whole answer to `Session.adoptGuest` and every
sign-up in this tab carries it without passing `guestToken` around. It is kept in memory only, never
`localStorage`; `Session.guest` shows who (`{ personaKey, handle, expiresAt }`), never the token, and
`isGuest` still means "no member signed in". An explicit `guestToken` still wins. A claim that goes
through, or a sign-in, clears it.

```js
TygaZen.init({ gameCenterUrl, titleSlug,
  // your server issues a fresh guest; asked before a claim whose token has under 60 s left,
  // and once (one retry) when the hub answers field 'guest', reason 'expired'. Never on any other reason.
  guestRefresh: () => fetch('/my/guest', { method: 'POST' }).then((r) => r.json()) });
TygaZen.Session.adoptGuest(answerFromYourServer);   // TypeError, nothing changed, unless guest === true and signupToken
const builder = await TygaZen.Signup.mount(el);     // claim / Signup.claim / openHub send it as guest
// or TygaZen.setGuestRefresh(fn) after init. No hook, a hook that rejects or answers null, or a second
// refusal: the claim answers the hub's own message, as before.
```

`Session.notYou()` is `signOut()` exactly (the session and renew secret cleared, the secret retired at
the hub), then `Events` sends `'signedOut'`. `Account.openDelete()` opens `<gameCenterUrl>/account/delete`
(the hub's own delete-my-account page) in a new tab with `noopener`, and answers the URL; in Node it
opens nothing and answers the URL. It does not sign out. `Account.openProfile()` does the same for
`<gameCenterUrl>/account/profile`, the "Edit on Tygazen" link: the member lands on the hub's profile editor,
signed in through a link first when they were signed out (game center 1.0.549 or later). Where these go on
screen is the game's call.

A token is good for an hour, and every issuance hands out a fresh one. A guest who signs in to an
existing account (`Signup.login`) keeps their guest key and the account keeps its own; `login`
sends no token.

The three proxy bases are `newsProxyUrl` (appends after `/api/v1/news`), `careProxyUrl` and
`roomsProxyUrl` (both append after `/api/v1/players`: `/<personaKey>/care`, `/<personaKey>/room`).
Founders reads `/<personaKey>/standing` through `careProxyUrl` too, so your care proxy must forward
that path as well.
Server-side code passes `{ gameKey }` instead. None of these modules has a setter: facts are
recorded by your server with the `progress`-scoped key, limits are set by the member on the hub,
rooms are minted by the hub's own outbox against appoiint. No appoiint credential ever reaches a title.

**News is reads only, like Progress.** A fact is recorded by your SERVER with the
`progress`-scoped key (`POST /api/v1/news/events`, body `{ eventId, kind, personaKey, summary,
with, world, place, source, data, occurredAt }`); the hub applies consent, never-reveal and
arcade care on every write and consent again on every read. Nothing in a News response says
whether a Tygazen is a human or an AI, and there is no field that could.

**Polls ride on News.** `News.polls()` and `News.poll(id)` read `/api/v1/news/polls` through the
same `newsProxyUrl` (or `{ gameKey }` server-side) with the same `news:read` capability, so there
is nothing new to configure. Setting a poll up and answering one are posted by your SERVER
(`POST /api/v1/news/polls` with `{ pollId, personaKey, question, options, closesInHours }`,
`POST /api/v1/news/polls/<id>/votes` with `{ personaKey, option }`). One answer each, and it cannot
be changed. Counts are served; who answered never is. A poll binds nothing: a vote that binds is
cast by the Tygazen on the hub, and no key can cast one.

**Presence: which friends are online, and can I join them.** New in 0.7.0, and **not usable in
production until the game center issues player tokens for realtime**; until then `start()` has
nothing to be handed.

```js
import OddSockets from '@oddsockets/js';                   // 2.0.2 or later

const client = new OddSockets({ tokenProvider });          // your backend hands out a short-lived player token; no key in the page
const presence = await TygaZen.Presence.start({ client, me: personaKey });
if (!presence.ok) return showWhy(presence.error);          // 'presence-not-configured' | 'identity-mismatch' | 'transport' ...

presence.on((friend) => render(friend));                   // { personaKey, online, status, gameId, roomId, joinable, meta, statusAt }
const friends = await TygaZen.Graph.friends(personaKey);
if (friends.ok) await presence.watch(friends.items.map((f) => f.personaKey));   // { ok, watching, failed: [...] }

await presence.setStatus({ status: 'in-game', roomId: 'r42', joinable: true });
await presence.stop();                                     // on sign-out
```

Online is whether the member is connected right now, so a closed tab or a dropped connection
turns a friend offline with nobody having to say so. A status is believed only when the service
stamped its sender as the member themselves, and only if it was published since they last came
online, so yesterday's joinable room is never shown as today's. `me` must be the identity the
player token carries; if it is not, `start()` answers `identity-mismatch` rather than leaving
the player invisible. One status per Tygazen: signed in to two titles at once, the last one
published wins. This package gains no dependency: you bring the realtime client.

**Players online, per title.** New in 0.8.4. The hub's token answer (`POST /api/v1/presence/token`,
called by your server) carries `lobbyChannel`, your title's lobby. Hand it to `start()`:

```js
const presence = await TygaZen.Presence.start({ client, me: personaKey, lobbyChannel });
presence.lobby;                                            // { joined, channel, error }
```

The session joins the lobby and holds it until `stop()`. That is the whole signal: there is no
heartbeat to send. Your SERVER reads the number with its key, `GET /api/v1/presence/counts`,
which answers `{ online, byCountry }` for your own title. A lobby that cannot be joined is said
in `presence.lobby` and never stops friends presence. The count is members connected right now;
nothing is added to it.

**Players online, guests too.** New in 0.38.0. A player with no Tygazen account counts on your
title's players-online number and map while your server joins them (`POST /api/v1/presence/guest`,
a progress or full key). From your backend, one join:

```js
await TygaZen.Presence.joinGuest({ guestId: installId, country: 'GB' }, { gameKey: process.env.TYGAZEN_KEY });
// { ok: true, guestId, country, expiresAt, ttlSeconds: 120, rejoinSeconds: 60, ... }
```

From the page, through your own proxy (`presenceProxyUrl` is a base: the client appends `/guest`;
your proxy forwards the body with the key):

```js
TygaZen.init({ titleSlug: 'cropsicles', presenceProxyUrl: '/api/tz/presence' });
const g = await TygaZen.Presence.joinAsGuest();            // { ok, ..., active }
TygaZen.Presence.stopGuest();                              // when the guest signs in or leaves
```

`joinAsGuest` joins again every `rejoinSeconds` while the tab is visible, sends nothing while it is
hidden and joins at once when it is shown. The id is kept in this browser and the country is the
region of the browser's language unless you pass `{ guestId, country }`. `guestId` is 8 to 64 of
`A-Z a-z 0-9 _ -` and never a 24-hex personaKey. A signed-in Tygazen is counted already, so the call
does nothing for them and says so once. A 400 `guestId_*` stops the loop; a 5xx or no answer keeps
it. There is no leave call: a guest not joined for 120 s stops counting.

`Avatar.get(handle)` and `Avatar.getMany` are in the surface but **NOT LIVE**: the hub
route they call (`/auth/join/face`) is not deployed and answers 404 on every host. They
were documented here as working, which was wrong. There is no public handle-to-face or
handle-to-personaKey lookup yet. What works today is a face from a config you already
hold (`fromConfig` / `dataUri`, pure local render) and the persona pool
(`Roster`, below). See FEAT-2026-1026-0090.

When your backend DOES read a member's avatar (`GET /api/v1/players/:handle/avatar`), the
pixel recipe is nested at **`avatar.config.pixel`** (`{ seed, parts, colors }`, the shape
`fromConfig` takes) and the baked 3D body at **`avatar.body3d`** — `avatar.config` itself is
the whole avatar config (`family`, `pixel`, `layers`, `spine`), not the pixel recipe directly.

## Your own UI: wishlist and founders as data

The SDK's screens (`Wishlist.mount`, `Founders.mount`) are optional. A game that draws its own UI (as Cropsicles does)
reads the same data and draws it however it likes. Every call is async and answers `{ ok: false, error }` on a failure
(`isFounder` answers false); a refused call sends nothing. The names are com.tygazen's (`TygaZen.Wishlist.Count` and so
on) in camel case.

**Wishlist** (no key: the title is `titleSlug`; a page must be on one of the title's registered origins)

| Call | What it gives you |
|---|---|
| `Wishlist.count()` | `count` (= `confirmed`), `goal`, `milestones[]` (`at`, `gate`, `reward`, `reached`), `next` |
| `Wishlist.tree(node?, { viewer, cursor, limit })` | one node (none = the root): `node`, `path`, `children`, `harvesters[]` (each with `founder`, and `you` on a keyed read), `totals`, `copy`, `paging { limit, nextCursor, hasMore }`; the next page of supporters is `{ cursor: paging.nextCursor }` while `paging.hasMore`; `limit` at most 200 (hub default 60) |
| `Wishlist.me(id)` | one signup's page by the 10-hex id `signup` answered: `me`, `shareUrl`, `branch[]`, `totals` |
| `Wishlist.signup(email, opts?)` | double opt-in: `status` `'pending'` (`mailed`) then `'confirmed'`; `id`. opts: `country`, `source`, `ref`, `handle`, `planted` |
| `Wishlist.signupMember(personaKey, opts?)` | one tap for a signed-in Tygazen: the hub mails their own address; `sentTo` is masked |

`viewer` (a signed-in member's personaKey) makes the tree read keyed through `wishlistProxyUrl`, so their own row carries
`you`; a guest leaves it out.

**Founders**

| Call | What it gives you |
|---|---|
| `Founders.of(personaKey)` | `{ tier, since, titles }` for a founder or recruiter, else null |
| `Founders.isFounder(personaKey)` | true or false (false for any failed read) |
| `Founders.standing(personaKey)` | the whole standing block |
| `Founders.wall({ order, limit, cursor, test })` | a page: `count { founders, recruiters, total }`, `rows[]` (`personaKey`, `handle`, `avatarUrl`, `country`, `tier`, `since`), `copy`; the next page is `{ cursor: w.nextCursor }` until it is null |
| `Founders.lookup(personaKeys)` | `{ [pk]: { tier, since, titles } \| null }`, up to 200 keys a call (`foundersProxyUrl` or `{ gameKey }`; no keyless lookup) |
| `Founders.setWallVisible(visible)` | the signed-in member shown on or hidden from this game's wall, at their request |
| `Founders.badge(tier, { size })` / `Founders.badgeSvg(tier)` | the gold founder badge for your own rows, as an element or an SVG string; an empty hidden span for any other tier |

```js
const c = await TygaZen.Wishlist.count();
if (!c.ok) goal.textContent = 'Could not read the wishlist';      // never draw 0 for a failed read
else {
  goal.textContent = c.goal ? `${c.count} / ${c.goal}` : String(c.count);   // the hub's numbers, as served
  if (c.next) next.textContent = `${c.next.at}: ${c.next.reward}`;
}
const w = await TygaZen.Founders.wall({ limit: 50 });
if (w.ok) for (const row of w.rows) {
  const li = document.createElement('li');
  li.append(row.handle, TygaZen.Founders.badge(row.tier, { size: 18 }));   // the founder badge on every founder row
  list.append(li);
}
```

**The copy rule.** Your own UI must still show the hub's numbers verbatim: the count, the goal and the milestones exactly
as `count()` (or a tree's `totals`) serves them, never rounded, padded or made up, and never 0 for a read that failed. A
founder is always shown with the founder badge (`badge` or `badgeSvg`), never a look-alike. Your own words, layout and
look are yours; the served `copy` blocks hold the title's own lines if you want them.

## The member's profile: rename, country, display name, face (0.34.0)

A member has ONE Tygazen profile, the same in every game. A game the member signed in through can
change it, and every game sees the change. The hub's rules decide; the SDK sends what you give it.

```js
// Server-side (Node), with a key scoped profile:write (a progress or full key):
const r = await TygaZen.Profile.setHandle(personaKey, 'new_name', { gameKey: process.env.TYGAZEN_KEY });
await TygaZen.Profile.update(personaKey, { displayName: 'Kay', country: 'GB' }, { gameKey });   // country null clears it
await TygaZen.Profile.setFace(personaKey, { pixel: builder.pixel }, { gameKey });                // or { spine } / { fighter } where offered

// In the browser, through YOUR server (no key in the page):
TygaZen.init({ ..., profileProxyUrl: '/api/tz/players', playerToken: () => myJwt });
const r = await TygaZen.Profile.setHandle(personaKey, 'new_name');

if (r.ok) show(r.profile);          // { personaKey, handle, displayName, country, avatarUrl }
else if (r.code === 'handle_taken') say('That name is taken.');
else if (r.code === 'profile_rate_limited') say(`Try again in ${Math.ceil(r.retryAfter / 60)} min`);
else say(r.message);                // the hub's sentence; r.status is the HTTP status
```

A refusal is `{ ok: false, error: 'http', status, code, detail, message, retryAfter? }`; `code` (and
`detail`, as in every module) is the hub's word:

| Status | `code` | When |
|---|---|---|
| 400 | `handle_invalid`, `handle_length`, `handle_reserved` | not `[a-z0-9_]`; not 3..30; a reserved word (stored lower-case) |
| 409 | `handle_taken` | someone else holds it |
| 400 | `display_name_*`, `country_invalid` | the hub's display name and country rules |
| 400 | `face_invalid` | the face is not one the hub knows; `message` names the part |
| 403 | `face_family_not_offered` | a cartoon face where the hub offers pixel only |
| 400 | `unknown_field`, `nothing_to_change` | a field the hub does not edit here; an empty body |
| 403 | `not_a_member_of_this_title` | the member has not signed in through your title |
| 403 | `guest_unverified` | a guest with no member behind it has no profile |
| 404 | `not found` | no such member |
| 429 | `profile_rate_limited` | 10 edits per member per hour, across every title; `retryAfter` = seconds |

Not configured (no `{ gameKey }`, no `profileProxyUrl`): `{ ok: false, error: 'profile-not-configured' }`,
and nothing is sent. Saving the face the member already wears answers 200 and does not count.

**The builder saves the face.** The face builder (`Signup.mount`, with or without the 3D steps)
has `saveFace()`: it sends the builder's current face to `PUT /<personaKey>/profile/face` as the
hub's `{ pixel: { seed, parts, colors } }` (the builder's own `probabilities` and any part or colour
the hub does not know are left out; `TygaZen.Profile.pixelFace(config)` is the mapping).

```js
const builder = await TygaZen.Signup.mount(el, { pixel: current, personaKey, onSave: (r) => { if (r.ok) refreshAvatar(r.profile.avatarUrl); } });
saveButton.onclick = () => builder.saveFace();   // your button; the builder shows the answer
```

`personaKey` defaults to the signed-in `Session.player.id`. The builder adds one line under itself
on the first save, `<p class="tz-hint tz-save" role="status">` ("Saving...", "Saved to your
Tygazen.", or why not, with `data-state` saving | saved | failed | device); `saveStatus: false`
leaves it out. With no `profileProxyUrl` the face is kept on this device only, as before, and the
answer is `{ ok: false, error: 'profile-not-configured', device: true }`. On the 3D wizard,
`save()` is unchanged (the look on this device, synchronously) and `saveFace()` does that and the
write.

**Your server's proxy.** `profileProxyUrl` is a BASE: the client appends everything after
`/api/v1/players`, so it calls `PATCH <base>/<personaKey>/profile` and
`PUT <base>/<personaKey>/profile/face` with the game's own player token. Your server checks the
player, refuses any personaKey that is not theirs, and forwards the body with the key:

```js
// Express. TYGAZEN_KEY is scoped profile:write; HUB is your game center (per environment).
app.use('/api/tz/players', express.json());
app.all(['/api/tz/players/:pk/profile', '/api/tz/players/:pk/profile/face'], async (req, res) => {
  const me = await playerFromToken(req.get('authorization'));          // YOUR session, never the page's word
  if (!me || me.personaKey !== req.params.pk) return res.status(403).json({ success: false, error: 'not_you' });
  const ok = (req.method === 'PATCH' && req.path.endsWith('/profile')) || (req.method === 'PUT' && req.path.endsWith('/profile/face'));
  if (!ok) return res.status(405).end();
  const r = await fetch(`${HUB}/api/v1/players${req.path.replace(/^\/api\/tz\/players/, '')}`, {
    method: req.method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.TYGAZEN_KEY}` },
    body: JSON.stringify(req.body),
  });
  const retry = r.headers.get('retry-after');
  if (retry) res.set('Retry-After', retry);                             // the page reads retryAfter from it
  res.status(r.status).type('json').send(await r.text());
});
```

Pass `Retry-After` through: without it a 429 reaches the page with no `retryAfter`. If the same
base also serves `careProxyUrl`'s reads (`/<personaKey>/care`, `/standing`, `/verified`), one
proxy can serve both: give the reads their own GET routes.

## The 3D voxel body

One Tygazen, one face, a list of bodies: `TygaZen.Avatar.bodyKinds` (`face2d` = 2D, `voxel` = 3D).
Building the 3D body is its own entry, so a 2D-only game never carries it. The voxel body is
blender's builder, vendored unchanged, so it is the body morph.tygazen.com bakes.

```js
import { recipeOf, voxelModel, chooseBody, BODY_PALETTES, body } from '@tygaria/tygazen/voxel';
const recipe = recipeOf(builder.pixel);                        // every part + colour pinned
const model  = voxelModel(recipe, { idTag: 'qr' });            // voxels tagged with rig bones
let picks = chooseBody({ idTag: 'qr' }, 'shoe', BODY_PALETTES.shoe[2]);   // the sole follows the shoe

import * as THREE from 'three';                                // YOUR three.js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const b = await body(THREE, recipe, 'voxel', picks, { GLTFLoader });   // rig from RIG_URL (CDN)
scene.add(b.root);           // each frame: b.mixer.update(dt); on a new pick: b.dress(recipe, picks)
```

No bundler: `@tygaria/tygazen/voxel/browser` is one file with the same exports.
`mountCustomiser(el, { pixel, body3d, onChange, backId: true })` mounts blender's look editor;
a new shoe after a sole pick drops the stale sole everywhere, the editor's own Body tab included.
Nothing here calls the hub; there is no hub route that stores a body yet.

**The morph** (the Godot SDK's reveal, same 3.2 s timing): the flat face, its cells as cubes
flying into the body top first, the swap to the rigged body, then it turns back and waves.

```js
import { morphReveal } from '@tygaria/tygazen/voxel';
const r = morphReveal(THREE, recipe, b);       // b from body(); cubes = one InstancedMesh
// each frame: r.update(dt); b.mixer.update(dt); renderer.render(scene, camera)
canvas.onclick = () => r.skip();               // prefers-reduced-motion skips it for you
await r.finished;                              // the Tygazen is waving, then idles
```

**The look on this device** (Godot's `look.json`, localStorage `tygazen.look`; storage that is
missing or throws answers `false` / `null`, never an exception):

```js
import { saveLook, loadLook, forgetLook } from '@tygaria/tygazen/voxel';
saveLook({ config: face, kind: 'voxel', bodies: { voxel: picks } });
const look = loadLook();   // { recipe, config, kind, bodies, body } or null
```

**Another member's body**: `memberBody(THREE, avatar, { GLTFLoader })` takes your server's
avatar read for them (`{ config: { pixel }, body3d: { url, contentHash } }`). It loads the baked
GLB, sha256-checked against `contentHash` and fetched once per page (a Draco GLB needs
`{ dracoLoader }`), and otherwise builds their body live from their face on the rig. The answer
is `{ ok, body, from: 'net' | 'cache' | 'live', error? }`, where `error` says why the baked body
was not used.

## Installing it — two routes, and the no-bundler one is a single file (or four)

**With a bundler** (npm, esbuild, vite, webpack, rollup) — from npm, as of 0.3.0:

```
npm i @tygaria/tygazen @dicebear/core@9.4.3 @dicebear/pixel-art@9.4.3
```

The two DiceBear packages are peer dependencies: install them at that EXACT version, not
a caret range.

The codeload tarball of a tag still works and remains the route for anyone pinning to a
git ref rather than a registry version:

```
npm i https://codeload.github.com/jyswee/tygazen-js-sdk/tar.gz/refs/tags/v0.3.0 \
      @dicebear/core@9.4.3 @dicebear/pixel-art@9.4.3
```

**NOT `npm i github:jyswee/tygazen-js-sdk#v0.2.0`.** That form installs perfectly on a
laptop and then fails inside an alpine Docker build, because npm writes a `git+ssh` lock
entry that the image has no git or credentials to fetch. chessingo hit exactly that and
switched; crashola pinned the tarball from the start and reports a lockfile with ZERO
`git+ssh` entries, so their image builds. This README used to name the `github:` form,
which means it recommended the one that only breaks in the worst place to find out.

**TypeScript**: declarations ship in the package (`dist/tygazen.d.ts`), so imports are
typed with no `@types` package and no `declare module`. They describe the **shipped**
bundle — if something is missing from them it is missing from the build, not from the
types. Note `parts` values are `string | null` on an optional key: a string is a chosen
variant, `null` is explicitly OFF ("no hat"; on hair, bald), and an absent key lets the
seed decide. Those are three different states.

`@dicebear/core` and `@dicebear/pixel-art` are **peerDependencies pinned to 9.4.3** —
install them at that exact version, not a caret range.

**An exports-map gap that is now FIXED, recorded because guards were written around it.**
On every tag up to and including v0.2.0 the map had no `./package.json` key, so
`require.resolve('@tygaria/tygazen/package.json')` threw `ERR_PACKAGE_PATH_NOT_EXPORTED`
on a perfectly healthy install, and a guard written that way read a healthy install as a
missing one. First flagged as a v0.2.0 problem, which was too narrow: crashola checked
their own 0.1.0 tag and found it missing there too. Fixed from v0.2.1 onward — the map now
carries `.`, `./package.json`, `./pixel-options`, `./pixel-editor` and `./browser`. If you
added the resolve-the-root-and-take-its-dirname workaround, it still works and is not
wrong; you simply no longer need it.

**With no bundler**, load the prebuilt browser bundle. One file, DiceBear 9.4.3 already
inside it, no import map and no peer install:

```html
<script type="module">
  // This release is @tygaria/tygazen@0.3.3 on npm and tag v0.4.0 on GitHub: same source and API,
  // different bytes (separate obfuscation runs), so pin one channel with integrity.
  import { TygaZen } from 'https://cdn.jsdelivr.net/npm/@tygaria/tygazen@0.3.3/dist/tygazen.browser.js';
  // or: 'https://cdn.jsdelivr.net/gh/jyswee/tygazen-js-sdk@v0.4.0/dist/tygazen.browser.js'
  TygaZen.init({ gameCenterUrl: 'https://tygazen.com', titleSlug: 'your-title' });
</script>
```

**Or only the parts a page uses** (FEAT-2026-1229-0001). The same SDK also ships as four files: a core, and three
parts that each join it. Load them as module script tags, the core first, then any parts, all from the same release:

```html
<!-- the core: window.TygaZen (and the same exports as tygazen.browser.js). Required, and first. -->
<script type="module" src="https://cdn.jsdelivr.net/npm/@tygaria/tygazen@VERSION/dist/tygazen-core.browser.js"></script>
<!-- then only the parts this page uses, in any order after the core: -->
<script type="module" src="https://cdn.jsdelivr.net/npm/@tygaria/tygazen@VERSION/dist/tygazen-signup.browser.js"></script>   <!-- seat screens, CHECK YOUR EMAIL -->
<script type="module" src="https://cdn.jsdelivr.net/npm/@tygaria/tygazen@VERSION/dist/tygazen-face.browser.js"></script>     <!-- the face builder -->
<script type="module" src="https://cdn.jsdelivr.net/npm/@tygaria/tygazen@VERSION/dist/tygazen-wishlist.browser.js"></script> <!-- Wishlist field, Founders wall -->
<script type="module">
  const TygaZen = window.TygaZen;   // or: import { TygaZen } from '.../tygazen-core.browser.js'
  TygaZen.init({ gameCenterUrl: 'https://tygazen.com', titleSlug: 'your-title' });
</script>
```

| File | Carries | Size (gzipped), measured on this release's source |
| --- | --- | --- |
| `tygazen.browser.js` | everything, one file (unchanged) | about 2.0 MB (730 KB) |
| `tygazen-core.browser.js` | every namespace and call: init, Session, sign-up's calls (claim, login, resend, status, openHub), faces (`Avatar`, DiceBear inside), Progress, Title, Players, Safety and its sheets, Profile and the cover sheet, Clips, News, Care, Rooms, Graph, Presence, Reviews | about 1.36 MB (486 KB), 66% of the one file |
| `tygazen-signup.browser.js` | `Seat.show` (the seat screens) and `Signup.mountInbox` (CHECK YOUR EMAIL) | about 350 KB (135 KB), 17% |
| `tygazen-face.browser.js` | the face builder that `Signup.mount` draws | about 38 KB (14 KB), 2% |
| `tygazen-wishlist.browser.js` | `Wishlist.mount` (the field and the portrait) and `Founders.mount` / `badge` / `badgeSvg` | about 334 KB (121 KB), 16% |

Each build obfuscates afresh, so exact bytes move by a few percent from one release to the next; the shares hold.

The core has the whole surface: `TygaZen.Seat`, `TygaZen.Wishlist` and the rest are always there. A call into a part
that is not on the page throws (or rejects, for an async call) an Error with `code: 'TYGAZEN_PART_NOT_LOADED'` and
`file` set, whose message names the file to add, e.g. `Signup.mount` without `tygazen-face.browser.js`. A part loaded
before the core, or with a core from another release, throws at once naming the core. Module scripts run in document
order, so the tags above are enough; a part is evaluated on its first call, as the one file's namespaces are. Do not mix
the one file with the split files on one page: `tygazen.browser.js` already carries every part. With npm the same files
are `@tygaria/tygazen/browser/core`, `/browser/signup`, `/browser/face` and `/browser/wishlist`. The 3D body is still
`tygazen-voxel.browser.js`, on its own.

> **Use 0.3.1 or later. "One file" was not true before it**, and the `@v0.2.0` jsDelivr
> URL this README used to print is a git tag from before the package was on npm.
> Through 0.3.0 `Signup.mount` fetched the pixel editor at runtime from a path one folder
> ABOVE the bundle, so the builder 404ed and never drew — a runtime `import()` resolves
> against the module's own URL, and the specifier had been written for the unbundled
> layout. coilgo and pokattack each found it and each shipped a workaround; if you serve
> the bundle from a subfolder to make `../avatar/pixel-editor.js` resolve, you can drop
> that now. 0.3.0's main entry could not be imported at all (`dist/progress/` was left
> out of the tarball while the entry re-exports it), so **0.3.0 should not be used for
> anything**. Both are BUG-2026-1030-0220 and -0221, fixed in 0.3.1, and
> `npm run verify` now imports the packed tarball so neither can recur quietly.

> **If you are on v0.1.0, this is why it would not run in a browser.** v0.1.0 could not,
> at all — only Node and bundlers could load it. Three faults, all of them ours, all
> found by tygaria in headless Chrome and reproduced here before this was written:
>
> 1. `dist/avatar/options.js` default-imported `./pixel-options.cjs`, which is UMD and
>    has no ESM exports: *"The requested module './pixel-options.cjs' does not provide
>    an export named 'default'"*. Node and every bundler can default-import CommonJS,
>    so the one consumer that could not was the one this README told you to be.
> 2. Over jsdelivr that `.cjs` is served as `content-type: application/node`, which a
>    browser refuses as a module script before it even reaches fault 1.
> 3. The import-map route this README used to recommend — pointing at the hub's
>    `/vendor/dicebear/` — cannot work from another origin: module scripts load in CORS
>    mode and that path sent no `Access-Control-Allow-Origin`. The hub fix is committed
>    and queued for promotion — but the bundle above means you no longer depend on it,
>    which is the better answer anyway: one request to a CDN instead of three to us.
>
> A fourth, found while fixing those: `"sideEffects": false` let bundlers drop
> `import './avatar/options.js'` — the import that exists *only* to publish the
> config-to-options mapping on `globalThis.PixelOptions`, which `pixel-editor.js` reads
> at module scope. So bundled consumers had no global and a dead editor. `sideEffects`
> now names that file.

## What a call gives you back, and the one trap in it

Every network call returns the **same envelope**, and `ok` in it means *the request
worked*, not *the answer was yes*:

```js
{ ok, status, error, data }     // ok = transport+parse succeeded
```

The application's verdict lives **inside `data`**. So there are two `ok`s and they
answer different questions:

```js
const r = await TygaZen.client.checkHandle('mango');
r.ok               // did the call reach us and parse?
r.data.available   // is the handle free?        <- the answer you wanted

const s = await TygaZen.Signup.resend(usernameOrEmail);   // what the claim or log in was sent with
// Returning member inside your title ("Already a Tygazen? Log in"): one email, the hub mails
// a sign-in link that lands them back on your https returnUrl with ?tz_code= (hub 1.0.312+).
const l = await TygaZen.Signup.login(usernameOrEmail, { returnUrl: 'https://your-title.example/auth/return' });
s.ok               // true on success; s.sentTo is the masked inbox
                   // a 30s cooldown is HTTP 429: s.ok === false, s.status === 429, s.retryIn === 30
                   // a refused human check: s.field === 'check', s.check is the next question
                   // (0.43.0: the same shapes as login and claim; s.data still holds the raw answer)
```

**Stay signed in after the `?tz_code=` return (0.43.0, game center 1.0.549+).** A waited sign-in (below) hands this
device a renew secret, so `Session.renew()` re-links a later session with no email. The redirect has no such moment, so
your SERVER asks for one when it redeems the code, and your page keeps it:

```js
// YOUR SERVER: POST /api/v1/players/exchange with your title key, body { code, renew: true }
//   -> { success, personaKey, handle, ..., renewSecret, renewExpiresAt }   (Cache-Control: no-store)
// Send renewSecret and renewExpiresAt to your page in your own response body. Never in a URL, never in a log.
TygaZen.Session.adoptRenew(answerFromYourServer);   // true when kept; false when the answer carries no secret
TygaZen.Session.canRenew;                           // true: Session.renew() now works on this device
```

The game center sends no secret for a same-screen seat's code, or for a code that already came with one (a waited
sign-in, a `Session.renew()`); `adoptRenew` then answers false and changes nothing. Ask only when the code arrived on
your `returnUrl`.

**No page to come back to.** A client that cannot take a redirect (a desktop build, a kiosk,
a TV) passes no `returnUrl` and waits instead (game center 1.0.385+):

```js
const r = await TygaZen.Signup.login(usernameOrEmail);   // or Signup.claim({...})
const done = await TygaZen.Signup.waitForClaim(r.poll, { timeoutMs: 15 * 60 * 1000, signal });
if (done.ok && done.status === 'claimed') {
  // done.player = { personaKey, handle }; done.code is ONE use: send it to your server, which
  // redeems it with your title key at POST /api/v1/players/exchange (as it does ?tz_code=)
}
// done.status === 'expired': the link ran out. { ok:false, error:'timeout'|'aborted' }: you stopped waiting.
```

`r.poll` is a token for this one sign-in, never the email; `Signup.resend(usernameOrEmail)` keeps it.
`Signup.status(poll)` is a single read. A claimed poll answers three times, so keep the first.

**CHECK YOUR EMAIL with a typed code (0.37.0, UI GDD 13).** The mail carries the link AND a 6-digit code, so a device
with no mail app (an iPad) can sign in. `Signup.mountInbox` draws the step in your element, in the title's served theme:
the masked address, six digit boxes (`inputmode="numeric"`, `autocomplete="one-time-code"`; a paste of `482 913` or
`482-913` fills all six, the sixth digit submits), BACK / SIGN IN, "Send it again" with its 30 s wait and "Use another
email". The poll runs beside the field; the link opened anywhere or the code typed here, whichever is first, wins, and
the other is stopped. `onClaimed` is called once, with the same answer either way:

```js
const r = await TygaZen.Signup.claim({ ... });           // or Signup.login(usernameOrEmail)
const step = TygaZen.Signup.mountInbox(el, {
  ...r, email,                                            // poll, sentTo, resendPass from the answer; the address typed
  onClaimed: (done, by) => { /* done.player, done.code (for your server, as with waitForClaim); by: 'poll' | 'code' */ },
  onBack: () => { /* your claim step */ }, onOtherEmail: () => { /* your email field */ },
  onHandleTaken: (message) => { /* back to your handle step, with message */ },
  theme: TygaZen.Signup.CROPSICLES_THEME,                 // optional: over the title's served theme
});
```

The field is shown only when the answer carried a `poll` (the code works only on the device that started the sign-in);
without one the step is the link only. Your own UI can make the call itself: `Signup.signInWithCode(poll, code)` answers
what a claimed `status()` read answers, or `{ ok: false, reason }` with `wrong_code` (`triesLeft`), `code_expired`,
`too_many_tries`, `rate_limited` (`retryIn`), `title_mismatch`, `two_factor_required`, `age_confirmation_required`,
`account_suspended`, `handle_taken`. The words for each are `Signup.CODE_LINES`, the same as the Unity and Godot SDKs.

**The human check.** Before the hub mails a link it can ask one question with six words,
and it checks the answer server-side (in this SDK from 0.5.0). Read a question, show it as
six buttons, and send the tapped word back:

```js
const c = await TygaZen.Signup.humanCheck();
// c.check is { token, question, options } or null (check off, or a hub without the route)
const r = await TygaZen.Signup.claim({ handle, email, dateOfBirth, country,
  check: c.check ? { token: c.check.token, answer: tappedWord } : undefined });
if (!r.ok && r.field === 'check') {
  // r.reason: check_required | check_wrong | check_expired | check_used  (r.check = the NEXT question)
  //           check_locked   (HTTP 429 with r.retryIn: too many wrong answers from this network today)
}
```

One question is good for one send, right or wrong, so never reuse a token: show `r.check`
from the refusal, or read a new one. `login(usernameOrEmail, { returnUrl, check })` and
`resend(usernameOrEmail, { check })` take the same answer. `c.required` says whether the hub refuses
a send with no answer; while it is false, an answer you do send is still checked.

**Why this bites.** A cooldown and a real failure both surface as `ok: false`, so code
that treats any `ok === false` as "the mail did not go" will offer the player a resend
they are rate-limited out of, and they will press it again. Branch on `status === 429`
before treating a resend as failed. Reported by a studio building against v0.1.0 — the
shape was correct, it was simply never written down.

**`checkHandle` is on `client`, not `Signup`.** `TygaZen.Signup` is the *builder* surface
(`mount`, `claim`, `resend`, `openHub`, `newConfig`). Handle availability is
`TygaZen.client.checkHandle(handle)`. `Signup.claim()` already calls it for you and
returns `{ ok: false, step: 'handle' }` when the handle is taken, so you only need
`checkHandle` directly for as-you-type feedback.

## Seats (local multiplayer)

A second player on Player 1's screen (game center FEAT-2026-1217-0026). The rules:

- **P1 stays signed in.** A seat never touches `Session`, the renew secret or any `localStorage` key; it is an object
  you hold for the session and drop when it ends.
- **P2 is an invited Tygazen (email code) or a guest.**
- **A guest match earns nothing:** post nothing for it. A result posted with `guestMatch: true` gets 409 unless the
  title set `guestMatchEarns`.
- **Tag results `seating: "same-screen"`.**
- **A same-country 1v1 earns no country points, but ratings and badges count.**

```js
// An invited Tygazen: the hub mails them a 6-digit code (5 minutes, 3 tries)
const seat = await TygaZen.Seat.emailCode('kaywren', player1.personaKey, matchId, { check });   // an address or a handle
if (!seat.ok) { /* seat.reason: seat_host_unknown | seat_self, or the human check / cap, as on Signup.login */ }
// seat.sentTo is the masked address to show; then Player 2 types the code:
const p2 = await seat.redeem(typed);
if (p2.ok) {
  // p2 = { handle, personaKey?, avatarUrl?, returnCode }. returnCode is ONE use: send it to YOUR server, which
  // exchanges it with your title key at POST /api/v1/players/exchange. The exchange says who Player 2 is.
} else {
  // p2.reason: wrong_code (p2.triesLeft) | too_many_tries | code_expired  (TygaZen.Seat.REASONS)
}

// A guest: local, no network. guest.avatarUrl is the stock face (Avatar.placeholder) as a data: URI.
const guest = TygaZen.Seat.guest('Blue Fox');   // { isGuest: true, callsign: 'Blue Fox', avatarUrl }
```

An address with no Tygazen gets the same answer as one with, and nothing is mailed: the code simply never comes. The hub
never gives a seat a renew secret; if an answer ever carried one, `redeem` retires it at the hub at once and drops it.

## No key goes in a browser

Every identity route is **keyless and public** — the same routes the hub's own join
page uses (`/auth/join/handle`, `/board`, `/claim`, `/resend`). The person's own
email is the credential and the hub mails the link. The wesell.cloud pattern: no game
key anywhere, no game backend in between.

A key in a browser bundle is not a key, it is a public string. So clip telemetry has
two keyless transports, exactly as in the Unity SDK:

| Mode | Set | Goes to | Status |
|---|---|---|---|
| Backend proxy | `clipsProxyUrl` | `{clipsProxyUrl}/api/gc/clips/events`, your backend forwards with its own ingest key | **works today** |
| Keyless client id | `publicClientId` | `{gameCenterUrl}/api/v1/clips/events` + `X-TygaZen-Client` | pending, FEAT-2026-1026-0027 |

Set neither and telemetry is OFF, said once, with signup and avatars unaffected.
While the keyless route is unshipped it reports `not_live` once per page and discards,
rather than queueing forever against a route that does not exist.

## Why there are no parity fixtures here

The Unity SDK bundles a **C# port** of the generator, so it needs a fixture set to
prove the port still matches what the server renders. This package has no port. It
draws with the same `@dicebear` packages the server renders with, through
`pixel-options` — the same config-to-options mapping the server itself requires
(`services/avatarDicebear.js`). A face drawn here is byte-identical to the one the
server would store **by construction**.

Measured, with a control that can fail: 10 configs rendered through this SDK and
through the server's own `svgFor()` came back 10 identical / 0 differing, while two
deliberately different seeds were reported as differing.

`pixel-options` and `pixel-editor` are in this package byte-for-byte as the app serves
them. Its own header says there must be exactly one implementation of that mapping —
so this package **owns** it rather than forking it, and the app imports it from here.
Do not copy it into a third place.

## Age

The 18+ check is the hub's, server-side, on the player's **own** attestation. This SDK
collects a date of birth and forwards it. It never supplies or defaults one.

## Status

`Signup.mount` and the three claim calls are live. Two routes a non-hub page wants —
claim status for a poll, and a member's face by handle — are not public on the hub
yet; they are wired and answer `not_live` until they ship, never a fake success.

---

## Licence

Licensed **commercially**, not open source. No licence arises from the publication of
this repository or from installing it through a package manager — see
[LICENSE.md](LICENSE.md) and [COPYRIGHT](COPYRIGHT). Bundled third-party components
keep their own licences: [Third Party Notices.md](Third%20Party%20Notices.md).

TYGAZEN™, TYGA.GAMES™ and the associated logos are trade marks of Tyga.Cloud Ltd,
asserted as unregistered marks. © 2026 Tyga.Cloud Ltd. All rights reserved.

---

TYGAZEN™ and TYGARIA™ are trade marks of **Tyga.Cloud Ltd**, asserted as unregistered
marks. © 2026 Tyga.Cloud Ltd. All rights reserved — this SDK is licensed commercially
and no licence arises from installing it. See `COPYRIGHT` and `LICENSE.md`.
