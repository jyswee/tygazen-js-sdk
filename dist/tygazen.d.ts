/**
 * TygaZen SDK for the web — TypeScript declarations.
 *
 * WHY THIS FILE EXISTS AND WHAT IT IS NOT. The published package is an obfuscated
 * build with no source, which is deliberate. A declaration file is the one thing that
 * can give a consumer completion, signatures and type-checking WITHOUT shipping the
 * implementation — the same pattern the oddsockets SDKs use on npm (one minified
 * bundle plus one .d.ts). It describes the surface; it reveals no logic.
 *
 * IT DESCRIBES THE SHIPPED BUNDLE, NOT THE SOURCE TREE, and that distinction is the
 * whole reason this is hand-written rather than generated. If you add to src/index.js,
 * this does not change until the artifact does.
 *
 * THAT RULE HAS A SECOND HALF, AND 0.3.0 FOUND IT. Through 0.3.0 this header said
 * TygaZen.Progress was not in the published dist and so would not be declared — and
 * claimed that was "verified by importing the installed package in node and enumerating
 * its keys". It was not: 0.3.0's entry throws ERR_MODULE_NOT_FOUND before any keys
 * exist, because the files allowlist omitted dist/progress/ while dist/index.js
 * statically re-exports it (BUG-2026-1030-0220). Withholding types was defensible;
 * withholding the RUNTIME to match broke every entry. Keeping a declaration behind an
 * artifact is right. Trimming the artifact to match the declarations is not — and
 * asserting a measurement I had not taken is how a sound rule produced a dead package.
 *
 * Progress is declared below and dist/progress/ ships. scripts/verify-pack.cjs imports
 * the tarball, so this file and the artifact can no longer disagree quietly.
 *
 * ONE SURFACE, ONE FILE OR FOUR (FEAT-2026-1229-0001). These declarations describe `TygaZen` however a page loads it.
 * With no bundler, `dist/tygazen.browser.js` is the whole SDK in one file (unchanged). The same SDK also ships split,
 * as module script tags in this order, all from the same release:
 *
 *   <script type="module" src=".../dist/tygazen-core.browser.js"></script>      required, first: window.TygaZen
 *   <script type="module" src=".../dist/tygazen-signup.browser.js"></script>    Seat.show, Signup.mountInbox
 *   <script type="module" src=".../dist/tygazen-face.browser.js"></script>      the face builder (Signup.mount)
 *   <script type="module" src=".../dist/tygazen-wishlist.browser.js"></script>  Wishlist.mount, Founders.mount / badge / badgeSvg
 *
 * Any parts, in any order after the core. The core declares and exposes every namespace below; a call into a part that
 * is not loaded throws (an async call rejects) an Error with code 'TYGAZEN_PART_NOT_LOADED', `file` set, and a message
 * naming the file to add. npm subpaths: '@tygaria/tygazen/browser/core', '/browser/signup', '/browser/face',
 * '/browser/wishlist'.
 */

/**
 * A part value, and the reason it is not `string`.
 *
 * THREE STATES, NOT TWO:
 *   "variant07"   CHOSEN — the player picked it
 *   null          OFF — the player explicitly does not want one ("no hat"; on hair, bald)
 *   absent        ABSENT — let the seed decide
 *
 * `null` and absent are DIFFERENT. Collapsing them paints a part on a player who
 * removed it, and you will not see it happen because the seed deals something
 * plausible. A boolean plus a string cannot hold three states — that is the actual
 * root cause of BUG-2026-1029-0006, -0009 and -0010, which were the same mistake in a
 * parser, a writer and a renderer. Written as `string | null` with the key optional so
 * the type system carries the distinction instead of a comment.
 */
export type PartValue = string | null;

/** The parts-and-colours description of one tygazen's 2D pixel face. */
export interface PixelConfig {
  /** Decides every unpinned part. Change it and the whole face changes. */
  seed?: string;
  /** Pinned part choices by group ("hair", "eyes", "hat", …). See {@link PartValue}. */
  parts?: Record<string, PartValue>;
  /** Pinned colours by group, 6-hex without a leading `#`. */
  colors?: Record<string, string>;
  /**
   * Probability overrides 0..100 for the groups the reference draws behind a bool
   * (hat, glasses, beard, accessories). 0 means "do not draw". Hair is NOT one of
   * these: off for hair is a null in `parts`.
   */
  probabilities?: Record<string, number>;
}

// ---- BODIES (0.23.0) ----------------------------------------------------------------------------
/** A body kind a Tygazen can show. The ids are this SDK's own names: never put them on the wire. */
export type BodyKindId = 'face2d' | 'voxel';
export interface BodyKind { readonly id: BodyKindId; readonly label: string }

/** The voxel body's picks ('#rrggbb'). A missing colour comes from the seed; a missing sole follows the shoe. */
export interface BodyPicks {
  pants?: string;
  shoe?: string;
  /** Set only to override the sole rule; chooseBody (the voxel entry) drops it when the shoe changes. */
  sole?: string;
  accent?: string;
  /** What the back carries: the citizen id as a QR (default) or the pixel tag. */
  idTag?: 'qr' | 'pixel';
}

/** Every response from the game center, success or failure, has this shape. */
export interface Envelope<T = unknown> {
  /** True only when the request succeeded AND the body parsed as JSON. */
  ok: boolean;
  status?: number;
  /** `''` when ok. {@link NOT_LIVE} when the route is not deployed. */
  error: string;
  data: T | null;
}

/**
 * The route exists in the SDK but not yet on the host it was called against — a 404,
 * or a 200 that returned a page rather than JSON. Distinct from a real refusal: treat
 * it as "not shipped yet", never as "no such member".
 */
export const NOT_LIVE: 'not_live';

export interface TygaZenConfig {
  /** Default `https://tygazen.com`. */
  gameCenterUrl?: string;
  /** Your title's slug, sent as `X-TygaZen-Title` on every call. */
  titleSlug?: string;
  publicClientId?: string;
  /** Your backend, which holds the key. Clip telemetry is disabled without it. */
  clipsProxyUrl?: string;
  /** Your backend. The roster is the one surface needing a key — never put one in a page. */
  rosterProxyUrl?: string;
  /** Base only; the client appends everything after `/api/v1/progress`. READS only. */
  progressProxyUrl?: string;
  /**
   * READS only, a BASE: the client appends everything after `/api/v1/news`. Facts are
   * posted server-to-server by your backend with a `vgk_` key scoped `progress`.
   */
  newsProxyUrl?: string;
  /** READS only, a BASE: the client appends `/<personaKey>/care` (Care) and `/<personaKey>/standing` (Founders). Server-side use passes `{ gameKey }`. */
  careProxyUrl?: string;
  /**
   * READS only, a BASE: the client appends everything after `/api/v1/founders` (`''` for the wall,
   * `/lookup?...` for the lookup). Without it, and without `{ gameKey }`, `Founders.wall` reads the
   * keyless `/api/v1/founders/public?title=<titleSlug>`.
   */
  foundersProxyUrl?: string;
  /** The wishlist TREE only, for the signed-in member's own row (`you`): your proxy forwards `<wishlistProxyUrl>/tree?node=&viewer=` to `/api/v1/wishlist/tree` with a standing:read key. */
  wishlistProxyUrl?: string;
  /**
   * READS only, a BASE: the client appends everything after `/api/v1/title` (`/config?...`). Without
   * it, and without `{ gameKey }`, `Title.config` reads the keyless `/api/v1/title/config/public?title=<titleSlug>`.
   */
  titleProxyUrl?: string;
  /** READS only, a BASE: the client appends `/<personaKey>/room`. Server-side use passes `{ gameKey }`. */
  roomsProxyUrl?: string;
  /** A BASE: everything after /api/v1/graph is appended. Your proxy sets personaKey to its own signed-in player. */
  graphProxyUrl?: string;
  /** A BASE: the client appends everything after /api/v1/safety. Your proxy sets personaKey to YOUR session's player. */
  safetyProxyUrl?: string;
  /** A BASE your backend serves for Reviews: GET (list), POST / DELETE (the member's own review); it sets personaKey from YOUR session. */
  reviewsProxyUrl?: string;
  /**
   * WRITES the member's own profile (0.34.0): a BASE, the client appends everything after `/api/v1/players`
   * (`/<personaKey>/profile` PATCH, `/<personaKey>/profile/face` PUT). Your proxy refuses any personaKey but
   * YOUR session's player and forwards method and body with a `profile:write` key. Server-side use passes `{ gameKey }`.
   */
  profileProxyUrl?: string;
  /**
   * Guest presence (0.38.0, hub POST /api/v1/presence/guest): a BASE, the client appends everything after
   * `/api/v1/presence` (`/guest`). Your proxy forwards the body with a progress or full key (presence:token).
   * Server-side use passes `{ gameKey }` to `Presence.joinGuest`.
   */
  presenceProxyUrl?: string;
  /** Presence only: what a member's status channel name starts with. Leave unset unless the game center tells you otherwise. */
  presenceChannelPrefix?: string;
  /** The game's OWN player token (guest or account JWT), sent as Authorization: Bearer on every *ProxyUrl call.
   *  A function is asked on every call, so a token that lands later or is refreshed is picked up. Never a game key. */
  playerToken?: string | (() => string | null | undefined) | null;
  /**
   * The game's way to a FRESH guest for {@link Session.adoptGuest}: your server calls POST /api/v1/players/guest
   * again and the page resolves that answer. Asked only by a claim that sends the ADOPTED guest: before it when the
   * token has under 60 s left, and once (one retry) when the hub answers `field: 'guest', reason: 'expired'`. Never on
   * any other reason. Without it, or when it rejects or answers null, the hub's refusal is what the claim answers.
   */
  guestRefresh?: (() => Promise<GuestAnswer>) | null;
  /** Record clip footage from your canvas (after the player's yes, while a Tygazen is signed in). Default false. */
  clipsRecord?: boolean;
  /** The canvas the game draws to, or a CSS selector for it. */
  clipsCanvas?: HTMLCanvasElement | string;
  /** Your master audio node (before destination), to put the game's sound in clips. Omit for silent clips. */
  clipsAudioNode?: AudioNode;
  /** Recording frame rate. Default 30. */
  clipsRecordFps?: number;
}

/** The signed-in member, as held locally. Key your own rows on the personaKey from the server, never on `handle`. */
export interface Player {
  id: string;
  handle: string;
}

/** One question from the hub's human check: show `question`, and `options` as buttons. */
export interface HumanCheck {
  /** Opaque. Send it back with the answer. Good for ONE send, right or wrong. */
  token: string;
  question: string;
  /** Six words; exactly one answers the question. Send the tapped word back verbatim. */
  options: string[];
}

/** The player's answer: the question's token and the word they tapped. */
export interface HumanCheckAnswer { token: string; answer: string; }

/**
 * What `Signup.humanCheck()` returns. `check` is null when the check is off, and also
 * when the read failed (a hub without the route answers `not_live`): show nothing, send
 * without an answer, and the hub decides. `required` is true when a send with no answer
 * is refused (`reason: 'check_required'`).
 */
export type HumanCheckRead =
  | { ok: true; mode: 'off' | 'optional' | 'enforce'; required: boolean; check: HumanCheck | null }
  | { ok: false; status?: number; error: string; required: false; check: null };

export interface ClaimFields {
  handle: string;
  email: string;
  /** ISO `YYYY-MM-DD`. The hub enforces 18+. */
  dateOfBirth: string;
  country: string;
  pixel?: PixelConfig;
  /**
   * The way back (FEAT-2026-1026-0090): an https URL on this title's registered origin.
   * The hub validates it at claim time and the magic link lands the player on it with
   * `?tz_code=`, which the title's backend redeems at POST /api/v1/players/exchange.
   * Omit for a claim that should end on the hub.
   */
  returnUrl?: string;
  /** The player's answer to `Signup.humanCheck()`. Omit when no question was shown. */
  check?: HumanCheckAnswer;
  /**
   * The guest this sign-up carries: the `signupToken` your SERVER got from
   * `POST /api/v1/players/guest` (signup key, never in a page). Sent as `guest` on the claim; the
   * member is then made with the guest's own personaKey. A bad, expired, spent or other-title
   * token is refused with `field: 'guest'` and a `reason`, never ignored. Omitted: the guest
   * {@link Session.adoptGuest} keeps, if any, refreshed through `guestRefresh` as that option says.
   */
  guestToken?: string;
}

/**
 * A refused claim carries what the hub said: `error` is the hub's own message when it gave
 * one (otherwise the transport's status text), `status` the HTTP status, and `field` /
 * `reason` name what was refused (for example `date_of_birth` / `under_age`).
 *
 * A refused human check is `field: 'check'` with `reason` one of `check_required`,
 * `check_wrong`, `check_expired`, `check_used` (HTTP 400, and `check` holds the NEXT
 * question to show) or `check_locked` (HTTP 429 with `retryIn`, too many wrong answers
 * from this network today). `reason: 'too_many_attempts'` (HTTP 429 with `retryIn`) is
 * the hub's ceiling on links asked for from one network.
 */
/** What `Signup.status()` and `Signup.waitForClaim()` answer. */
export type ClaimStatus =
  | { ok: true; status: 'pending' | 'claimed' | 'expired';
      player?: { personaKey: string; handle: string };
      /** One-use, for your server. Present on `claimed` when a title opened the poll. */
      code?: string; codeTtlMs?: number }
  | { ok: false; step: 'status'; error?: string; status?: number; reason?: string };

export type ClaimResult =
  | { ok: true; sentTo?: string;
      /** The token for `Signup.status()` / `Signup.waitForClaim()`. Needs game center 1.0.385. */
      poll?: string;
      /** Pass to `Signup.resend(usernameOrEmail, { resendPass })`: the send got through, so the resend is not asked the human check again. */
      resendPass?: string }
  | { ok: false; step: 'handle' | 'claim'; error?: string; status?: number; field?: string; reason?: string; retryIn?: number;
      /** The next question, when the refusal was about the human check. */
      check?: HumanCheck };

/** What {@link mount} hands back: it owns the config, you drive it. */
export interface FaceBuilder {
  /** The config as it stands right now. */
  readonly pixel: PixelConfig;
  /** A fresh seed, keeping pins. Returns the new config. */
  reroll(): PixelConfig;
  /** The stock "nobody" face. Returns the new config. */
  placeholder(): PixelConfig;
  /**
   * Replace the whole config without a remount (so the open tab and preview do not
   * flash) — e.g. apply an on-device face-detection result. Returns the new config.
   */
  set(next: PixelConfig): PixelConfig;
  /**
   * Merge a partial config into the current one, deep-merging `parts` and `colors`
   * so you can change one thing (just a `skinColor`) and keep the rest. Returns the
   * new config.
   */
  update(partial: PixelConfig): PixelConfig;
  /**
   * Open a named tab from outside: "skin" | "hair" | "eyes" | "mouth" | "clothing" |
   * "beard" | "hat" | "glasses" | "accessories". An unknown id is a no-op.
   */
  openTab(group: string): void;
  /** Checks the handle, then claims. The builder supplies `pixel`. */
  claim(fields: Omit<ClaimFields, 'pixel'>): Promise<ClaimResult>;
  /**
   * 0.34.0: this face becomes the member's Tygazen face (`Profile.setFace` with `{ pixel }` in the hub's shape),
   * for mount's `personaKey` or the signed-in player, through `profileProxyUrl`. Adds one status line under the
   * builder (`p.tz-hint.tz-save`, unless `saveStatus: false`). Not configured: the face is kept on this device
   * only and the answer is `{ ok: false, error: 'profile-not-configured' | 'personaKey-required', device: true }`.
   */
  saveFace(): Promise<ProfileSaveResult>;
}

export interface MountOptions extends KeyNavOptions {
  pixel?: PixelConfig;
  /** A pad's Start (and nothing else): the game's NEXT for the face step (UI GDD 15.3). */
  onPrimary?(): void;
  /** true: focus moves to the open tab when the builder opens as its own step (default false: the page keeps its focus). */
  autofocus?: boolean;
  /** The 15.3 ring's colour: focusRing, else accent (default the Tygazen red), at 3:1. */
  theme?: { focusRing?: string; accent?: string };
  /** The guest this sign-up carries (see {@link ClaimFields.guestToken}); the builder's claim() sends it unless the claim names its own. */
  guestToken?: string;
  onChange?: (next: PixelConfig, label?: string, tabId?: string) => void;
  /** Whose face `saveFace()` writes (default: the signed-in `Session.player.id`). Your proxy still checks it. */
  personaKey?: string;
  /** Every `saveFace()` answer. */
  onSave?: (result: ProfileSaveResult) => void;
  /** `false`: `saveFace()` adds no status line; show the answer yourself. Default true. */
  saveStatus?: boolean;
  /**
   * The 3D steps (0.25.0), opt-in: the '@tygaria/tygazen/voxel' module
   * (`import * as voxel from '@tygaria/tygazen/voxel'`, or the /voxel/browser bundle). With it
   * the wizard gains Unity's Body and Reveal steps and mount() answers a {@link WizardBuilder}.
   * Without it (or with a voxel entry older than 0.25.0) mount() is exactly 0.24.0. The main
   * bundle never carries the builder: you pass it in.
   */
  voxel?: unknown;
  /** three.js, the game's own (`import * as THREE from 'three'`). Needs WebGLRenderer. Without it the 3D steps
   *  show the flat face and the Reveal goes straight on to Done (Unity: no rig to morph into). */
  THREE?: any;
  /** three's GLTFLoader class (three/addons/loaders/GLTFLoader.js), to load the rig. */
  GLTFLoader?: new () => { loadAsync(url: string): Promise<any> };
  /** Where the rig GLB is (default the voxel entry's RIG_URL, the CDN copy). */
  rigUrl?: string;
  /** An already-loaded rig GLTF; skips the fetch. */
  gltf?: any;
  /**
   * The Reveal with no motion: the morph jumps straight to the wave (Unity `WizardScreen.ReducedMotion`, Godot
   * `reduced_motion`). Default: the page's `prefers-reduced-motion`.
   */
  reducedMotion?: boolean;
  /** The brand Done in 3D names ("It goes with you to every <brand> game."; Unity `TygaZenTheme.Brand`). Default 'Tygazen'. */
  brand?: string;
  /** The 2D|3D chip to open on (Unity `BodyKind`). Default: the look kept on this device, else 'face2d'. */
  bodyKind?: BodyKindId;
  /** The voxel picks to open on (Unity `BodyPicks`), over the kept ones. */
  bodyPicks?: BodyPicks;
  /** Every step change, after the step has drawn (Unity `WizardController.Changed`). */
  onStep?: (step: WizardStep, builder: WizardBuilder) => void;
  /** Where the look is kept (default localStorage), and under which key (default 'tygazen.look'). */
  storage?: { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };
  lookKey?: string;
}

/**
 * The wizard's steps, Unity's `WizardStep` names. The web wizard walks
 * Customise -> Body (3D) -> Handle -> Reveal (3D, a new claim) -> Done. Handle is YOUR step: the handle,
 * the claim and the inbox are your page's UI; call `claimed()` when the link has been opened.
 */
export type WizardStep = 'Customise' | 'Body' | 'Handle' | 'Reveal' | 'Done';

/** What `Signup.mount(el, { voxel })` answers: the 0.24.0 face builder plus Unity's WizardController verbs. */
export interface WizardBuilder extends FaceBuilder {
  readonly step: WizardStep;
  /** The steps for the kind the chip shows, in order: 3D adds Body and Reveal. */
  readonly steps: WizardStep[];
  readonly bodyKind: BodyKindId;
  readonly bodyPicks: BodyPicks;
  readonly is3D: boolean;
  /** True once Done wrote the look on this device. */
  readonly saved: boolean;
  /** The 2D|3D chip. An unknown id is ignored. */
  setBodyKind(id: BodyKindId | string): void;
  /** One body pick; a new shoe drops the sole (the sole follows the shoe). */
  chooseBody(key: keyof BodyPicks, value: string): void;
  /** Next on Customise: Body when 3D, else Handle. */
  customiseNext(): void;
  /** Next on Body: Handle. */
  bodyNext(): void;
  /**
   * The link was opened: the Reveal for a new 3D Tygazen, else Done. `viaCode`: a code sign-in, no Reveal. `handle`:
   * the handle the Reveal's caption and Done say when no player is signed in on this page (else the one the builder's
   * claim sent, else "you").
   */
  claimed(opts?: { viaCode?: boolean; handle?: string }): void;
  /** End the Reveal now (the body shows, idling) and go to Done. */
  skipReveal(): void;
  /** Unity's Back: Handle -> Body (3D) or Customise, Body -> Customise; on the Reveal it skips. */
  back(): void;
  /** Keep the face and the look ({ kind, bodies }) on this device now. True when the look was written. */
  save(): boolean;
  /** blender's look editor while on Body (the voxel entry's Customiser), else null. */
  readonly customiser: { state: any; recipe(): any; select(tab: string): void; settled(): Promise<void> } | null;
  /** The morph once the Reveal has started, else null. */
  readonly reveal: { finished: Promise<void>; readonly done: boolean; readonly phase: string; readonly t: number; skip(): unknown } | null;
  /** The 3D preview: null until a step needs it. `camera` is its three.js camera (on the Reveal and Done, fitted over
   *  everything the Reveal draws and held from its first frame). */
  readonly stage: { ready: boolean; failed: boolean; error: string; canvas: HTMLCanvasElement | null; body: any; camera?: any } | null;
  /** Resolves when the step has drawn (on the Reveal, when the morph has finished). */
  settled(): Promise<unknown>;
  /** Stop the 3D preview and free its renderer. */
  dispose(): void;
}

/** Low-level HTTP against the game center. `TygaZen.init` builds one for you. */
export declare class GameCenterClient {
  constructor(config: TygaZenConfig);
  /** `''`, {@link NOT_LIVE}, or `"<status> <statusText>"`. Set by the last call. */
  lastError: string;
  headers(extra?: Record<string, string>): Record<string, string>;
  checkHandle(handle: string): Promise<Envelope<{ available?: boolean; message?: string }>>;
  /** GET /auth/join/check : the raw read behind `Signup.humanCheck()`. */
  humanCheck(): Promise<Envelope<{ ok?: boolean; mode?: string; required?: boolean; check?: HumanCheck | null }>>;
  board(): Promise<Envelope>;
  claim(fields: ClaimFields): Promise<Envelope<{ ok?: boolean; sentTo?: string; message?: string; field?: string }>>;
  /** POST /auth/join/resend. `usernameOrEmail`: what the claim or the log in was sent with; a username is resolved to the member's email by the hub, as login() does. */
  resend(usernameOrEmail: string, opts?: { check?: HumanCheckAnswer; /** From claim() or login(): the send got through, so the resend is not asked the question again (that inbox, 30 min, 3 resends). */ resendPass?: string }): Promise<Envelope>;
  /** POST /auth/join/login : a returning member's sign-in link, carrying the way back. */
  /** `usernameOrEmail`: an address, or a Tygazen username (their handle; a leading @ allowed); game center 1.0.452+ resolves a username to the member's email and answers only a masked one. */
  login(usernameOrEmail: string, opts?: { returnUrl?: string; check?: HumanCheckAnswer; /** A same-screen seat invitation: Player 1's personaKey (see TygaZen.Seat). */ seat?: { host: string } }): Promise<Envelope<{ ok?: boolean; sentTo?: string; message?: string; field?: string; reason?: string }>>;
  /** GET /auth/join/status?poll= . Takes the poll TOKEN; anything else is refused locally as `poll_required`. */
  claimStatus(poll: string): Promise<Envelope<{ ok?: boolean; status?: 'pending' | 'claimed' | 'expired'; player?: { personaKey: string; handle: string }; code?: string; codeTtlMs?: number; reason?: string }>>;
  /** POST /auth/join/code : sign in with the 6-digit code from the email, on the device holding `poll` (UI GDD 13.3). Spaces and a dash in `code` are dropped; a poll that is not the token or a code that is not 6 digits is refused locally (`poll_required` / `code_format`). `signal` aborts it (`error: 'cancelled'`). */
  signInWithCode(poll: string, code: string, opts?: { signal?: AbortSignal }): Promise<Envelope<{ ok?: boolean; status?: 'claimed'; player?: { personaKey: string; handle: string }; code?: string; codeTtlMs?: number; reason?: string; message?: string; triesLeft?: number; retryIn?: number }>>;
  /** POST /auth/join/renew : the device renew secret for a fresh one-use code and a new secret. 404 = sign in again. */
  renew(secret: string): Promise<Envelope<{ ok?: boolean; code?: string; codeTtlMs?: number; renewSecret?: string; renewExpiresAt?: string; player?: { personaKey: string; handle: string }; reason?: string }>>;
  /** POST /auth/join/renew/revoke : retire a renew secret (sign-out). */
  revokeRenew(secret: string): Promise<Envelope<{ ok?: boolean; revoked?: boolean }>>;
  face(handle: string): Promise<Envelope>;
}

/** A refused seat call. `reason`: seat_host_unknown | seat_self (field 'seat'), wrong_code (with `triesLeft`), too_many_tries, code_expired, or the human check / cap / rate_limited reasons as on login. */
export interface SeatRefusal { ok: false; step: 'seat'; error?: string; status?: number; field?: string; reason?: 'seat_host_unknown' | 'seat_self' | 'wrong_code' | 'too_many_tries' | 'code_expired' | string; triesLeft?: number; retryIn?: number; check?: HumanCheck }
/** Player 2 signed in for the seat. `returnCode` is ONE use: your SERVER exchanges it at POST /api/v1/players/exchange (the authority for who they are). Nothing is kept. */
export interface SeatRedeemed { ok: true; handle: string | null; personaKey?: string; avatarUrl?: string; returnCode: string | null; codeTtlMs?: number }
/** One seat on Player 1's screen: an invited Tygazen (after emailCode) or a guest. In memory only. */
export interface Seat {
  readonly ok: true;
  readonly isGuest: boolean;
  readonly sessionId: string | null;
  /** The sign-in's poll token (invited seats). */
  readonly poll: string | null;
  /** The hub's masked echo of the address ("j•••@g•••.com"). */
  readonly sentTo: string | null;
  readonly resendPass: string | null;
  /** A guest's callsign. */
  readonly callsign: string | null;
  /** Filled in by redeem(). */
  readonly handle: string | null;
  readonly personaKey: string | null;
  readonly avatarUrl: string | null;
  /** Type the code from Player 2's email. 3 tries per code, 5 minutes. A guest seat answers poll_required and sends nothing. */
  redeem(code: string, opts?: { signal?: AbortSignal }): Promise<SeatRedeemed | SeatRefusal | { ok: false; step: 'seat'; error: 'cancelled' }>;
}

/** The theme keys a Tygazen page takes beside the sheet's (UI GDD 15.1, 15.3). */
export interface PageThemeKeys {
  /** The page colour behind the column (served colors.page). */
  page?: string;
  /** An image behind everything, cover-fitted; a failed image falls back to `page`. */
  pageImage?: string;
  /** Laid over the image so text keeps its contrast; default 40% of `page`. */
  pageScrim?: string;
  /** The focus ring (default the accent), nudged to 3:1. */
  focusRing?: string;
  /** true: the card over the dimmed game (`dim`) instead of a full-screen page. */
  dimOverGame?: boolean;
}
/** Which pad drives a screen: a Gamepad index, a Gamepad, its id; 'keyboard' for no pad; null for any pad. */
export type TygaZenDevice = number | string | { index: number } | null;
/**
 * Keys and pads on a Tygazen screen (UI GDD 15.3): Tab / arrows / Enter / Space / Esc, and the pad of the player the
 * screen is for (`device`: a Gamepad index, a Gamepad, its id, or 'keyboard' for none; omitted = any pad). Esc and a
 * pad's East are BACK: `onBack`, where the screen's BACK is the game's.
 */
export interface KeyNavOptions {
  device?: TygaZenDevice;
  onBack?(): void;
}
export interface SeatShowOptions {
  /** Player 1's personaKey. */
  host: string;
  /** 2, 3 or 4: the player the screens are for (named in the header). Default 2. */
  seatIndex?: number;
  device?: TygaZenDevice;
  theme?: Record<string, unknown> & PageThemeKeys;
  copy?: Record<string, unknown>;
  /** Your own id for the same-screen session, kept on the seat and never sent. */
  sessionId?: string | null;
  returnUrl?: string;
  gameKey?: string;
  /** A host element; default one appended to document.body. The page still spans the whole window. */
  el?: HTMLElement;
  onDone?(result: SeatResult): void;
}
export type SeatResult =
  | { ok: true; seatIndex: number; isGuest: false; seat: Seat; handle: string | null; personaKey?: string; avatarUrl?: string; returnCode: string | null }
  | { ok: true; seatIndex: number; isGuest: true; seat: Seat; callsign: string; avatarUrl: string }
  | { ok: false; cancelled: true; seatIndex: number };
export interface SeatScreen {
  readonly el: HTMLElement;
  /** Resolves when PLAY or BACK (from the first screen) closes the page. */
  readonly done: Promise<SeatResult>;
  /** Close it now: done resolves { ok: false, cancelled: true }. */
  close(): void;
}

/**
 * The hub's POST /api/v1/players/guest answer, as your SERVER got it (that call needs a signup key and never runs in a
 * page). Hand it to {@link Session.adoptGuest} as it is.
 */
export interface GuestAnswer {
  success?: boolean;
  created?: boolean;
  titleSlug?: string;
  schemaVersion?: number;
  personaKey: string;
  handle: string;
  /** Must be true: anything else is refused. */
  guest: true;
  verified?: boolean;
  /** The one-hour token a sign-up carries as `guest`. Kept in memory, never shown again. */
  signupToken: string;
  signupTokenExpiresAt: string;
}

/** {@link Session.guest}: who the adopted guest is. Never the token. */
export interface AdoptedGuest {
  personaKey: string;
  handle: string;
  /** `signupTokenExpiresAt` from the answer, as given. */
  expiresAt: string;
}

/** Local record of who is signed in. Survives a reload; returns a guest rather than throwing when storage is blocked. */
export declare const Session: {
  readonly player: Player | null;
  /** No member signed in on this device. Unchanged by an adopted guest. */
  readonly isGuest: boolean;
  /** The adopted guest (memory only, this tab), or null. Never carries the token. */
  readonly guest: AdoptedGuest | null;
  /**
   * Keep your server's POST /api/v1/players/guest answer for this tab, in memory only. `Signup.mount`'s claim,
   * `Signup.claim` and `Signup.openHub` then send its token as `guest` whenever no `guestToken` is passed (an
   * explicit one still wins). A claim that goes through, or a sign-in, clears it. Throws a TypeError, and changes
   * nothing, when the answer is null, `guest` is not true, or there is no `signupToken`.
   */
  adoptGuest(answer: GuestAnswer): void;
  signIn(player: Player): void;
  /** Signs out here and retires the device renew secret at the hub (best effort). */
  signOut(): void;
  /** "Not you?": exactly `signOut()`, then `Events` sends `'signedOut'` (which `signOut()` alone does not). */
  notYou(): void;
  /**
   * Keep the device renew secret YOUR SERVER got from POST /api/v1/players/exchange `{ code, renew: true }`. For a
   * player who came back on the browser redirect (`?tz_code=`): no claimed poll hands this device a secret there,
   * so without this the next session means a new email. Pass the exchange answer, or just its `renewSecret` and
   * `renewExpiresAt`. Returns true when kept; false, and nothing changed, when the answer carries no secret (the
   * game center sends none for a same-screen seat's code, or for a code that already came with a secret). A
   * different secret kept before is retired at the game center. Throws a TypeError when the argument is not an object.
   */
  adoptRenew(answer: { renewSecret?: string | null; renewExpiresAt?: string | null; [key: string]: unknown }): boolean;
  /** True when a device renew secret is kept, so renew() can re-link without an email. */
  readonly canRenew: boolean;
  /**
   * A saved session came back: a fresh one-use code for YOUR server to redeem at
   * POST /api/v1/players/exchange, with no email. error 'no_renew_secret' | 'not_found' means sign in again.
   */
  renew(): Promise<{ ok: true; code: string; codeTtlMs: number; player: { personaKey: string; handle: string } } | { ok: false; status?: number; error: string }>;
};

/** One page of the persona pool, flattened onto the envelope. */
export interface RosterPage {
  ok: boolean;
  status?: number;
  error?: string;
  personas?: unknown[];
  total?: number;
  paging?: { nextCursor?: string | null; hasMore?: boolean };
  [key: string]: unknown;
}

export interface RosterOptions {
  band?: number;
  limit?: number;
  cursor?: string | null;
  /** Server-side only. Never pass a key from page JavaScript — use `rosterProxyUrl`. */
  gameKey?: string;
  [key: string]: unknown;
}

/**
 * Progression's refusal shape. An unconfigured call reports this rather than an empty
 * board, because an empty board reads to a UI as "nobody has played yet" — which looks
 * like success and ships.
 */
export interface ProgressError {
  ok: false;
  error: 'progress-not-configured' | 'transport' | 'http' | 'too-many-pages' | 'country-required';
  status?: number;
  detail?: string | null;
}

/** One progression response. Server fields are spread onto the envelope. */
export type ProgressResult<T = Record<string, unknown>> =
  | ({ ok: true; /** The HTTP status, unless the answer carries its own `status` word (clanJoin, clanSeat). */ status?: number | string; /** Always the HTTP status. */ httpStatus?: number } & T)
  | ProgressError;

/**
 * One row of a board page (`entries` on TygaZen.Progress.boards), as the hub serves it; a title's own
 * dimensions and fields ride on the row too. Unity: LeaderboardEntry. Key your rows on `personaKey`, never on `handle`.
 */
export interface BoardEntry {
  rank: number;
  /** On a read among friends (`friendsOf`): the place on the WHOLE board; `rank` is the place among friends. */
  globalRank?: number;
  /** The immutable id. Join on this, never on displayName or clan. */
  personaKey: string;
  /** The member's hub handle, or null for a key with no member. Draw it, else displayName. */
  handle: string | null;
  displayName: string | null;
  /** The member's hub face on the CDN, or null for a key with no member (game center 1.0.599 and later; absent before).
   *  One image per row: no face read per row. */
  avatarUrl?: string | null;
  score: number;
  country: string | null;
  clan: string | null;
  /** True for a seeded row: for YOUR records, never a badge. */
  seeded: boolean;
  [key: string]: unknown;
}

/** One player inside a nation, best first (`topContributors` on nations, `contributors` on nation). Unity: NationContributor. */
export interface NationContributor {
  rank: number;
  personaKey: string;
  handle: string | null;
  displayName: string | null;
  /** The member's hub face on the CDN, or null for a player with no face. */
  avatarUrl: string | null;
  contributed: number;
  seeded: boolean;
  [key: string]: unknown;
}

export interface ProgressOptions {
  /** Whatever the TITLE declares, e.g. `season`. Not a fixed enum. */
  window?: string;
  country?: string;
  clan?: string;
  /** A past period of a period window, by key (e.g. a Monday's YYYY-MM-DD). */
  period?: string;
  /**
   * The board among this member and their friends (mutual follows): `rank` counts among them,
   * each entry adds `globalRank` (its place on the whole board), and the answer carries
   * `friendsOf` { personaKey, friends, truncated }. Through a proxy, set it from the session.
   */
  friendsOf?: string;
  /** The player's own place and `radius` rows either side (not with a cursor). */
  around?: string;
  radius?: number;
  limit?: number;
  cursor?: string | null;
  /**
   * SERVER-SIDE ONLY, and there is deliberately no other way in. A score written from a
   * page is written by whoever has devtools open, so writes are server-to-server with a
   * `vgk_` key scoped `progress`. From a browser, set `progressProxyUrl` instead.
   */
  gameKey?: string;
}

/** News' refusal shape. An unconfigured call reports this rather than an empty feed. */
export interface NewsError {
  ok: false;
  error: 'news-not-configured' | 'transport' | 'http' | 'poll-id-required';
  status?: number;
  detail?: string | null;
}

/** One news fact. Nothing here says whether a Tygazen is a human or an AI, by design. */
export interface NewsEvent {
  id: string;
  titleSlug: string;
  eventId: string;
  kind: 'met' | 'talked' | 'won' | 'fought' | 'traded' | 'claimed' | 'swore' | 'levelled' | 'entered' | 'harvested' | 'completed' | 'changed';
  personaKey: string;
  with: Array<{ personaKey: string | null; name: string | null }>;
  world: string | null;
  place: string | null;
  summary: string;
  source: 'moment' | 'arcade' | 'story' | 'social' | 'trade' | 'system';
  data: Record<string, unknown> | null;
  occurredAt: string;
}

export interface NewsPage {
  titleSlug: string;
  schemaVersion: number;
  servedAt: string;
  personaKey?: string;
  count: number;
  events: NewsEvent[];
  paging: { limit: number; nextCursor: string | null };
}

export interface NewsDigest {
  titleSlug: string;
  personaKey: string;
  since: string;
  until: string;
  count: number;
  byKind: Record<string, number>;
  byTitle: Record<string, number>;
  latest: NewsEvent[];
}

export type NewsResult<T> = ({ ok: true; status?: number } & T) | NewsError;

export interface NewsOptions {
  world?: string;
  place?: string;
  kind?: NewsEvent['kind'];
  /** ISO string or Date. */
  since?: string | Date;
  limit?: number;
  cursor?: string | null;
  /** SERVER-SIDE ONLY. From a browser, set `newsProxyUrl` instead. */
  gameKey?: string;
}

/**
 * A poll: a question any Tygazen sets up and any Tygazen answers. It binds nothing.
 * Counts are served; who answered never is. Nothing here says whether the author or a
 * voter is a human or an AI, by design.
 */
export interface NewsPoll {
  /** The hub's id. Pass this to `News.poll(id)`. */
  id: string;
  /** The id the title's server gave the poll when it set it up, or null for one made on the hub. */
  pollId: string | null;
  question: string;
  options: Array<{ key: string; label: string; votes: number }>;
  /** Answers counted so far, across every option. */
  votes: number;
  state: 'open' | 'closed';
  opensAt: string | null;
  closesAt: string | null;
  /** null when the author has opted out of News. */
  author: { personaKey: string } | null;
  /** The slug of the title whose server set the poll up, or the hub's own value. */
  via: string;
  /** The leading option's key once the poll is closed. null while it runs, on a tie, and when nobody answered. */
  winner: string | null;
  /** Where a Tygazen answers it on the hub, in their own session. */
  voteUrl: string;
}

export interface NewsPollPage {
  titleSlug: string;
  schemaVersion: number;
  servedAt: string;
  state: 'open' | 'closed';
  count: number;
  polls: NewsPoll[];
  nextCursor: string | null;
}

export interface NewsPollRead {
  titleSlug: string;
  schemaVersion: number;
  servedAt: string;
  poll: NewsPoll;
}

export interface NewsPollOptions {
  /** 'open' when omitted. */
  state?: 'open' | 'closed';
  /** 'own' = only the polls this title's server set up. */
  scope?: 'all' | 'own';
  /** Only this Tygazen's polls. The member id, never a handle. */
  personaKey?: string;
  limit?: number;
  cursor?: string | null;
  /** SERVER-SIDE ONLY. From a browser, set `newsProxyUrl` instead. */
  gameKey?: string;
}

/** A member's responsible-gaming settings. Member-owned, hub-held; titles only read. */
export interface CareSettings {
  excluded: boolean;
  /** The decision: refuse wagering play when true and show `resource`. */
  mustRefusePlay: boolean;
  selfExclusion: { until: string | null; permanent: boolean; setAt: string | null } | null;
  dailyLossCap: { amount: number; currency: 'GOLD'; resetsAt: string } | null;
  /** A raise or removal waiting its 24 h deferral. */
  dailyLossCapPending: { amount: number | null; effectiveAt: string } | null;
  realityCheck: { everyMinutes: number } | null;
  resource: { name: string; url: string; line: string };
  updatedAt: string | null;
}

export interface CareError {
  ok: false;
  error: 'care-not-configured' | 'transport' | 'http';
  status?: number;
  detail?: string | null;
}

export type CareResult = ({ ok: true; status?: number; personaKey: string; care: CareSettings } & Record<string, unknown>) | CareError;

export interface CareOptions {
  /** SERVER-SIDE ONLY. From a browser, set `careProxyUrl` instead. */
  gameKey?: string;
}

/**
 * A Tygazen's early-supporter status (hub FEAT-2026-1208-0067). `founder`: a confirmed wishlist
 * signup on a title before its launch; `recruiter`: a founder who brought 3 or more people.
 */
export interface EarlySupporter {
  tier: 'founder' | 'recruiter';
  /** ISO time of the earliest qualifying confirmed signup. */
  since: string;
  /** Title slugs the member is an early supporter of, sorted. */
  titles: string[];
  /** Present (true) only when the status comes ONLY from test wishlist rows (hub 9 Dec); absent otherwise. */
  test?: true;
}

/** A member's standing as the hub serves it (GET /api/v1/players/<personaKey>/standing, schemaVersion 1). */
export interface Standing {
  handle: string | null;
  createdAt: string | null;
  emailVerified: boolean;
  ageConfirmed: boolean;
  banned: boolean;
  careExcluded: boolean;
  country: string | null;
  earlySupporter: EarlySupporter | null;
}

export interface FoundersError {
  ok: false;
  error: 'founders-not-configured' | 'transport' | 'http' | 'malformed' | 'title-required' | 'test-invalid' | 'persona-keys-required' | 'too-many-persona-keys' | 'personaKey-required' | 'visible-invalid';
  status?: number;
  detail?: string | null;
}

/** An early-supporter status as the wall and lookup serve it (the same shape as `standing.earlySupporter`). */
export type FounderStatus = EarlySupporter;

/** One row of a founders wall. */
export interface FounderRow {
  personaKey: string;
  handle: string | null;
  avatarUrl: string | null;
  country: string | null;
  tier: 'founder' | 'recruiter';
  since: string;
  /** Present (true) only for a member who is a founder on this title only through test rows. */
  test?: true;
}

export interface FoundersWallOptions {
  /** `since` (first founders first, the default) or `newest`. */
  order?: 'since' | 'newest';
  /** 1 to 100; the hub defaults to 50 and caps larger values. */
  limit?: number;
  /** The `nextCursor` of the previous page. */
  cursor?: string | null;
  /**
   * TEST founders: `'include'` (or true) / `'exclude'` (or false), sent as `?test=`. Keyed reads
   * default to include, the keyless wall to exclude; a staging build passes `'include'`.
   */
  test?: 'include' | 'exclude' | boolean;
  /** SERVER-SIDE ONLY. From a browser, set `foundersProxyUrl` or read the keyless wall. */
  gameKey?: string;
}

export type FoundersWallResult = {
  ok: true;
  status?: number;
  success?: boolean;
  titleSlug?: string;
  schemaVersion?: number;
  servedAt?: string;
  order?: 'since' | 'newest';
  /** The mode the hub applied, echoed. */
  test?: 'include' | 'exclude';
  /** `test` is how many test founders this wall has, whichever mode was asked for. */
  count: { founders: number; recruiters: number; total: number; unlinked: number; test: number };
  rows: FounderRow[];
  nextCursor: string | null;
} | FoundersError;

export interface FoundersLookupOptions {
  /** `'exclude'` (or false) answers null for a test founder. Default include. */
  test?: 'include' | 'exclude' | boolean;
  /** SERVER-SIDE ONLY. From a browser, set `foundersProxyUrl`. */
  gameKey?: string;
}

/** The title config (hub C5) as served, not reshaped. */
export interface TitleNotice { id: string; message: string; severity: 'info' | 'warning' | 'maintenance'; url: string | null; startsAt: string | null; endsAt: string | null; active: boolean }
export interface TitleVersion { latest: string | null; minimum: string | null; storeUrl: string | null }
export interface TitleUpdate { platform: string; version: string | null; latest: string | null; minimum: string | null; storeUrl: string | null; available: boolean; required: boolean }
export interface TitleSeason { key: string; id: string | null; name: string | null; startsAt: string; endsAt: string; named: boolean }
export interface TitleSeasons {
  current: TitleSeason | null;
  next: TitleSeason | null;
  quarter: TitleSeason;
  windows: { boardKey: string; window: string; kind: string; resetsAt: string; season?: string }[];
  wars: { board: string; season: string; week: number; seasonWeeks: number; open: boolean; startsAt: string; endsAt: string; nextStartsAt: string | null } | null;
}
export interface TitleConfigOptions {
  /** With `version`, the answer adds `update` for that platform (null when the spec does not list it). */
  platform?: string;
  /** Dotted numbers, 1 to 4 parts; anything else is the hub's 400 `bad_version`. */
  version?: string;
  /** SERVER-SIDE ONLY. From a browser, set `titleProxyUrl` or read the keyless config. */
  gameKey?: string;
}
export interface TitleError { ok: false; error: 'title-required' | 'transport' | 'http'; status?: number; detail?: string | null }
export type TitleConfigResult = ({
  ok: true;
  status?: number;
  titleSlug?: string;
  schemaVersion?: number;
  servedAt?: string;
  notice: TitleNotice | null;
  versions: Record<string, TitleVersion>;
  switches: Record<string, boolean>;
  seasons: TitleSeasons;
  links: { downloadPage?: string; play?: string };
  /** When the title launched (ISO), or null when it has not set one (game center 1.19.0). A wishlist signup confirmed
   *  before it makes a founder, so switch the founder ask off once `Date.now() >= Date.parse(launchedAt)`. */
  launchedAt?: string | null;
  /** When the founder window closes (ISO), or null: a confirmed wishlist signup before it makes a founder. May be later than launchedAt (game center 1.20.0). */
  foundersCloseAt?: string | null;
  /** The title's own look (UI GDD 12, cleaned by the hub); absent when the title declares none. The SDK's views apply it themselves. */
  theme?: TitleTheme;
  /** Only when `platform` (and `version`) were sent. */
  update?: TitleUpdate | null;
} & Record<string, unknown>) | TitleError;

/** Guests and members as the hub's /players reads describe them. */
export interface PlayersError { ok: false; error: 'players-not-configured' | 'device-or-realtime-required' | 'transport' | 'http'; status?: number; detail?: string | null }
export type PlayerVerifiedResult = { ok: true; status?: number; personaKey: string; handle: string | null; guest: boolean; verified: boolean; schemaVersion?: number; servedAt?: string } | PlayersError;
export type PlayerResolveResult = { ok: true; status?: number; via: 'device' | 'realtime'; personaKey: string; handle: string | null; guest: boolean; verified: boolean; schemaVersion?: number; servedAt?: string } | PlayersError;

/** One nation's read (GET /boards/:boardKey/nations/:country), served as the hub sends it. */
export interface NationOptions {
  /** With it, `me` is that player's { rank, contributed, toNext, today? } in this nation, or null. */
  personaKey?: string;
  limit?: number;
  cursor?: string | null;
  /** SERVER-SIDE ONLY. From a browser, set `progressProxyUrl`. */
  gameKey?: string;
}
export interface NationsOptions extends ProgressOptions {
  /** How many `topContributors` each nation carries, 0 to 10 (hub default 3). */
  top?: number;
}

/** A Tygazen's appoiint room, as the hub holds it. */
export interface Room { customerId: string; roomId: string; joinUrl: string | null; ensuredAt: string | null }
export interface GraphError { ok: false; error: 'graph-not-configured' | 'personaKey-required' | 'targetPersonaKey-required' | 'b-required' | 'transport' | 'http'; status?: number; detail?: string | null }
export interface GraphNote { favourite: boolean; favouriteAt: string | null; lastVisitedAt: string | null }
export interface GraphMember { personaKey: string; handle: string; displayName: string; avatarUrl: string | null; madeHere?: boolean; note?: GraphNote | null }
export interface GraphEnvelope { ok: true; status?: number; success?: boolean; titleSlug?: string; schemaVersion?: number; servedAt?: string }
export type GraphEdgeResult = (GraphEnvelope & { personaKey: string; targetPersonaKey: string; following: boolean; changed: boolean; friends: boolean }) | GraphError;
export type GraphListResult = (GraphEnvelope & { personaKey: string; kind: 'friends' | 'followers' | 'following' | 'pending' | 'neighbours'; items: GraphMember[]; nextCursor: string | null; total: number }) | GraphError;
export type GraphNoteResult = (GraphEnvelope & { personaKey: string; targetPersonaKey: string; note: GraphNote }) | GraphError;
export type NeighbourEdgeResult = (GraphEnvelope & { personaKey: string; targetPersonaKey: string; neighbours: boolean; changed: boolean; since?: string | null }) | GraphError;
export type NeighbourRelationResult = (GraphEnvelope & { a: string; b: string; neighbours: boolean; since: string | null }) | GraphError;
export interface NeighbourChange { id: string; op: 'make' | 'end'; a: string; b: string; by: string; at: string }
export type NeighbourChangesResult = (GraphEnvelope & { events: NeighbourChange[]; nextCursor: string | null; more: boolean }) | GraphError;
export type GraphRelationResult = (GraphEnvelope & { a: string; b: string; friends: boolean; aFollowsB: boolean; bFollowsA: boolean }) | GraphError;
export interface GraphChange { id: string; op: 'follow' | 'unfollow'; personaKey: string; targetPersonaKey: string; at: string }
export type GraphChangesResult = (GraphEnvelope & { events: GraphChange[]; nextCursor: string | null; more: boolean }) | GraphError;
export interface GraphOptions { gameKey?: string }

/** Report + block (hub /api/v1/safety, prod 1.0.461). */
export type SafetyReason = 'harassment' | 'hate' | 'sexual' | 'spam' | 'cheating' | 'impersonation' | 'other' | 'child_safety' | 'illegal';
/** Reviews (hub /api/v1/reviews, FEAT-2026-1211-0041). */
export interface ReviewAuthor { personaKey: string | null; handle: string | null; name: string | null; avatar: string | null; verified?: boolean; profileUrl: string | null }
/** null = the game center could not tell (the review still reads). */
export interface ReviewBadges { founder: boolean | null; verifiedBuyer: boolean | null; publisher: boolean | null }
export interface Review {
  id: string; rating: number | null; rating10: number | null; title: string | null; body: string; text: string;
  country: string | null; date: string | null; createdAt: string; permalink: string | null;
  author: ReviewAuthor; badges: ReviewBadges; [k: string]: unknown;
}
export interface ReviewsAggregate {
  productUrl?: string; count: number; ratedCount?: number; average: number | null; averageStars: number | null;
  distribution: Record<string, number>; badges?: { founders: number; verifiedBuyers: number };
}
export interface ReviewsError { ok: false; error: 'reviews-not-configured' | 'title-required' | 'personaKey-required' | 'rating-invalid' | 'body-invalid' | 'title-too-long' | 'malformed' | 'transport' | 'http'; status?: number; detail?: string | null }
export type ReviewsPage = { ok: true; status: number; reviews: Review[]; publisherNotes: Review[]; aggregate: ReviewsAggregate; page: number; limit: number; totalPages: number; hasMore: boolean } | ReviewsError;
/** The member's one profile, as the hub answers it after a write. */
export interface TygazenProfile { personaKey: string; handle: string; displayName: string | null; country: string | null; avatarUrl: string | null }
/** A profile write the hub took (200). */
export interface ProfileOk { ok: true; status: number; success?: boolean; personaKey: string; schemaVersion: number; servedAt: string; profile: TygazenProfile }
/** The hub's refusal words for a profile write (`code`). */
export type ProfileErrorCode = 'personaKey_invalid' | 'guest_unverified' | 'not_a_member_of_this_title' | 'not found' | 'unknown_field' | 'nothing_to_change'
  | 'display_name_invalid' | 'display_name_required' | 'display_name_too_long' | 'display_name_reserved' | 'country_invalid'
  | 'handle_invalid' | 'handle_length' | 'handle_reserved' | 'handle_taken' | 'face_invalid' | 'face_family_not_offered'
  | 'profile_rate_limited' | 'profile_write_failed' | 'profile_face_failed';
/**
 * A profile write that did not happen. `error: 'http'` is the hub's refusal: `code` (= `detail`) is its word, `message`
 * its sentence (face_invalid names the bad part), `retryAfter` the seconds from Retry-After on 429 profile_rate_limited.
 */
export interface ProfileError {
  ok: false;
  error: 'profile-not-configured' | 'personaKey-required' | 'handle-required' | 'face-required' | 'nothing-to-change' | 'transport' | 'http';
  status?: number; code?: ProfileErrorCode | string | null; detail?: string | null; message?: string | null; retryAfter?: number;
}
export type ProfileResult = ProfileOk | ProfileError;
/** What a builder's saveFace() answers: the write (where: 'tygazen'), or device: true when it was only kept on this device. */
export type ProfileSaveResult = (ProfileOk & { where: 'tygazen' }) | (ProfileError & { device?: true });
/** A face as the hub takes it: the builder's pixel config, or a cartoon face where the hub offers one. */
export type ProfileFace = { pixel: PixelConfig } | { spine: Record<string, unknown> } | { fighter: string } | PixelConfig;
export interface ProfileOptions { /** SERVER-SIDE ONLY, a key scoped profile:write. From a browser set `profileProxyUrl`. */ gameKey?: string }

export interface ReviewsOptions { gameKey?: string; personaKey?: string; keyless?: boolean }
export type ReviewWriteResult = { ok: true; status: 200 | 201; reviewId: string; created: boolean } | ReviewsError;

export interface SafetyError { ok: false; error: 'safety-not-configured' | 'personaKey-required' | 'target-required' | 'reason-invalid' | 'note-too-long' | 'blockedKey-required' | 'transport' | 'http'; status?: number; detail?: string | null }
/** personaKey: the acting member (default TygaZen.Session.player.id). gameKey: backend only. */
export interface SafetyOptions { gameKey?: string; personaKey?: string }
export type SafetyTarget = { personaKey: string; clanId?: never } | { clanId: string; personaKey?: never };
/** status is the report's state ('pending'), which the hub's body names after the HTTP status. */
export type SafetyReportResult = { ok: true; success?: boolean; reportId: string; status: 'pending' | string | number; repeat?: boolean } | SafetyError;
export type SafetyBlockResult = { ok: true; status?: number; success?: boolean; personaKey: string; blockedKey: string; blocked: boolean; changed: boolean } | SafetyError;
/** Who the action sheet is about: a player (handle and face shown) or a clan ("[TAG] Name" and crest shown). */
export type SafetyUiTarget = { personaKey: string; handle?: string; avatarUrl?: string | null; clanId?: never } | { clanId: string; tag?: string; name?: string; crest?: string | null; personaKey?: never };
/** Colours, fonts and shape of the safety screens; every key optional over DEFAULT_THEME. Text colours are made legible on their surfaces. */
export interface SafetyTheme { dim: string; panel: string; panelStroke: string; panelStrokeWidth: number; panelRadius: number; shadow: string; shadowOffset: number; ink: string; heading: string; muted: string; field: string; fieldInk: string; fieldStroke: string; fieldError: string; accent: string; accentInk: string; secondary: string; secondaryInk: string; danger: string; dangerInk: string; buttonRadius: number; gloss: boolean; fontDisplay: string; fontBody: string }
/**
 * The game's own fonts on a page theme (0.36.0): a family the page already loaded with @font-face, per slot. It wins
 * over the title's served font (whose file is then not fetched); fontDisplay / fontBody / fontPixel (a whole CSS stack)
 * win over it.
 */
export interface PageFonts { type?: { display?: { family: string }; body?: { family: string }; pixel?: { family: string }; heading?: { family: string }; button?: { family: string } } & PageTypeTokens; fontHeading?: string; fontButton?: string }
/**
 * The type tokens (0.36.1, as Unity's TitleLook maps them), served in a title's theme.type or set on a page theme's type
 * (which wins key by key): floors per tier (12..32; a floor above 14 / 18 / 20 scales that tier's type scale, as Unity's
 * RoleSize), upperHeadings (headings upper case), textShadow (headings carry 0 1.5px 1.5px rgba(0,0,0,0.55)).
 * On the view's own keys: floorPhone / floorTablet / floorDesktop, upperHeadings, textShadow.
 * GDD 12.3 (15 Dec): textShadow may be { color, x, y } (x, y points -16..16, colour '#rrggbb' / '#rrggbbaa'; any of the
 * three unusable = the whole object ignored); bold sets each role's base weight (default title, heading, button true;
 * body, caption false; emphasis a screen draws on purpose stays bold), as boldTitle ... boldButton on the view's keys.
 */
export interface TextShadowToken { color: string; x: number; y: number }
export interface BoldTokens { title?: boolean; heading?: boolean; body?: boolean; caption?: boolean; button?: boolean }
export interface PageTypeTokens { floors?: { phone?: number; tablet?: number; desktop?: number }; upperHeadings?: boolean; textShadow?: boolean | TextShadowToken; bold?: BoldTokens }
export interface TypeTokenKeys { floorPhone?: number; floorTablet?: number; floorDesktop?: number; upperHeadings?: boolean; textShadow?: boolean | TextShadowToken;
  boldTitle?: boolean; boldHeading?: boolean; boldBody?: boolean; boldCaption?: boolean; boldButton?: boolean }
export interface SafetyUiOptions extends SafetyOptions { device?: TygaZenDevice; theme?: Partial<SafetyTheme> & TypeTokenKeys & PageFonts; copy?: Record<string, unknown> }
export type SafetyBlockedResult = { ok: true; status?: number; success?: boolean; personaKey: string; blocked: string[] } | SafetyError;
export interface GraphPageOptions extends GraphOptions { limit?: number; cursor?: string; made?: 'here'; favourites?: boolean; q?: string; sort?: 'personaKey' | 'favourite' | 'lastVisited' }
export interface RoomsError { ok: false; error: 'rooms-not-configured' | 'transport' | 'http'; status?: number; detail?: string | null }
export type RoomsResult = { ok: true; status?: number; personaKey?: string; pending: boolean; room: Room | null } | RoomsError;

export interface PresenceError { ok: false; error: 'presence-not-configured' | 'me-required' | 'identity-mismatch' | 'client' | 'transport' | 'stopped'; detail?: string | null }
/** What a title says about its player. `status` is free text; 'online' when not given. */
export interface PresenceStatusFields { status?: string; gameId?: string; roomId?: string; joinable?: boolean; meta?: Record<string, unknown> }
export interface PresenceStatus { status: string; gameId: string | null; roomId: string | null; joinable: boolean; meta: Record<string, unknown> | null }
/** One watched friend. Not online: `status` 'offline', no game, no room, `joinable` false. */
export interface PresenceFriend extends PresenceStatus { personaKey: string; online: boolean; statusAt: string | null }
export interface PresenceFailure { personaKey: string | null; error: 'personaKey-required' | 'transport'; detail?: string }
/** A personaKey, or { personaKey, channel } when the game center names the channel. */
export type PresenceWatchItem = string | { personaKey: string; channel?: string };
/** The realtime client Presence is handed: an @oddsockets/js 2.0.2+ instance holding a player token. */
export interface PresenceClient {
  connect(): Promise<unknown>;
  disconnect(): void;
  channel(name: string): unknown;
  on(event: string, fn: (...args: unknown[]) => void): unknown;
  off(event: string, fn: (...args: unknown[]) => void): unknown;
  readonly connectionState?: string;
}
export interface PresenceStartOptions {
  /** The signed-in player's personaKey. Must be the identity the player token carries. */
  me: string;
  client?: PresenceClient;
  /** Instead of `client`: the realtime client class and a token provider; Presence then owns the connection. */
  OddSockets?: new (config: Record<string, unknown>) => PresenceClient;
  tokenProvider?: () => Promise<unknown>;
  /** The first status, published before start() answers. Default { status: 'online', gameId: titleSlug }. */
  status?: PresenceStatusFields;
  channelPrefix?: string;
  /** The title's lobby, `lobbyChannel` from the hub's token answer. Joined with presence on and held until stop(): the signal behind the hub's players-online count. */
  lobbyChannel?: string | null;
  channelFor?: (personaKey: string) => string;
  historyCount?: number;
  /** Re-read every watched friend on a timer. Off unless set; costs one read per friend each time. */
  reconcileMs?: number;
}
export interface PresenceSession {
  ok: true;
  me: string;
  /** How the lobby join went. `joined: false` never stops friends presence. */
  lobby: { joined: boolean; channel: string | null; error: string | null; detail?: string };
  setStatus(fields?: PresenceStatusFields): Promise<{ ok: true; status: PresenceStatus } | PresenceError>;
  /** A friend that could not be watched is always named in `failed`, never dropped. */
  watch(friends: PresenceWatchItem | PresenceWatchItem[]): Promise<{ ok: boolean; watching: number; failed: PresenceFailure[] } | PresenceError>;
  unwatch(personaKey: string): Promise<{ ok: true; watching: number } | (PresenceError & { watching: number })>;
  refresh(): Promise<{ ok: boolean; failed: PresenceFailure[] } | PresenceError>;
  stop(): Promise<{ ok: true }>;
  /** null when that personaKey is not watched. */
  get(personaKey: string): PresenceFriend | null;
  list(): PresenceFriend[];
  /** fn(friend) on every change to a watched friend. Returns a function that removes it. */
  on(fn: (friend: PresenceFriend) => void): () => void;
}

/** A guest join's body. `guestId`: 8 to 64 of A-Z a-z 0-9 _ -, never a 24-hex personaKey. `country`: ISO 3166-1 alpha-2, any case (anything else is not sent; the hub counts it under ZZ). */
export interface PresenceGuest { guestId: string; country?: string | null }
/** SERVER-SIDE ONLY, a progress or full key (presence:token). From a browser set `presenceProxyUrl`. */
export interface PresenceGuestOptions { gameKey?: string }
/** The hub's 200 for a guest join. Counted until `expiresAt`; join again every `rejoinSeconds`. */
export interface PresenceGuestJoined {
  ok: true;
  status: number;
  success?: boolean;
  titleSlug: string;
  guestId: string;
  /** The code sent, upper-cased, or null. */
  country: string | null;
  expiresAt: string;
  ttlSeconds: number;
  rejoinSeconds: number;
  schemaVersion: number;
  servedAt: string;
}
/**
 * A guest join that did not land. 'http': the hub's (or your proxy's) refusal, `code` / `detail` its word
 * (guestId_required, guestId_invalid, guestId_is_a_personaKey, presence_guest_failed). The rest are local and send nothing,
 * except 'transport' (no answer).
 */
export interface PresenceGuestError {
  ok: false;
  error: 'http' | 'transport' | 'presence-not-configured' | 'guestId-required' | 'guestId-invalid' | 'guestId-is-a-personaKey' | 'signed-in';
  status?: number;
  code?: string | null;
  detail?: string | null;
}
export type PresenceGuestResult = PresenceGuestJoined | PresenceGuestError;
/** Browser only. Both default: a stable id kept in this browser, and the region of the browser's language. */
export interface PresenceJoinAsGuestOptions { guestId?: string; country?: string | null }

/** {@link TygaZen.Progress.allPages} — `complete` says whether it reached the end. */
export type ProgressAllPages = {
  ok: boolean;
  entries: unknown[];
  count?: number;
  complete: boolean;
  error?: string;
  status?: number;
  detail?: string | null;
  [key: string]: unknown;
};

export type ClipFlushStatus = 'disabled' | 'empty' | 'delivered' | 'retry_later' | 'not_live';

export declare const TygaZen: {
  readonly config: TygaZenConfig | null;
  readonly client: GameCenterClient | null;

  /** Call once at boot. Returns itself, so it chains. */
  init(config: TygaZenConfig): typeof TygaZen;
  /** Set or replace the game's own player token after init (e.g. once sign-in lands). Same as com.tygazen TygaZen.SetPlayerToken. */
  setPlayerToken(token: string | (() => string | null | undefined) | null): typeof TygaZen;
  /** Set or replace the `guestRefresh` hook after init; null removes it. Throws a TypeError for anything else. */
  setGuestRefresh(fn: (() => Promise<GuestAnswer>) | null): typeof TygaZen;

  Session: typeof Session;

  /** The member's account, as the hub's own pages. */
  Account: {
    /**
     * `<gameCenterUrl>/account/delete`, where the member asks the hub to delete their Tygazen. In a browser it opens in
     * a new window or tab (noopener); in Node nothing opens. Answers the URL either way. Does not sign out.
     */
    openDelete(): string;
    /**
     * `<gameCenterUrl>/account/profile`, the "Edit on Tygazen" link: signed in on the hub the member lands on the
     * profile editor; signed out, the hub's sign-in link lands there. Opened and answered as `openDelete()`.
     * Needs game center 1.0.549 or later.
     */
    openProfile(): string;
  };

  Events: {
    /**
     * 'signInPage' ({ shown, screen }): the SDK's sign-in step (CHECK YOUR EMAIL, Signup.mountInbox) is up or gone; a game
     * hides its own top-right corner buttons while `shown` (FEAT-2026-1228-0028).
     */
    on(name: 'faceChanged' | 'signedIn' | 'signedOut' | 'signInPage' | string, fn: (arg?: unknown) => void): void;
    emit(name: string, arg?: unknown): void;
  };

  Signup: {
    /** Draw the face builder into an element. With `voxel`, the wizard with Unity's Body and Reveal steps. */
    mount(el: Element, opts: MountOptions & { voxel: object }): Promise<WizardBuilder>;
    mount(el: Element, opts?: MountOptions): Promise<FaceBuilder>;
    /**
     * Open the hub's own join page in a new tab.
     *
     * `returnTo` is accepted and currently DOES NOTHING: the hub sets no return
     * parameter it reads back (BUG-2026-1028-0042). Do not build a flow on it until
     * FEAT-2026-1026-0090 ships the one-time-code handoff.
     */
    openHub(opts?: { returnTo?: string; /** The guest's signupToken, sent as `&guest=` (needs `titleSlug`). Default: the adopted guest's ({@link Session.adoptGuest}). */ guestToken?: string }): void;
    /** A fresh random config. */
    newConfig(): PixelConfig;
    claim(fields: ClaimFields): Promise<ClaimResult>;
    /**
     * The hub's human check for claim, login and resend: one question, six words, one tap.
     * Read one per attempt, show it, and pass `{ token, answer }` as `check`.
     */
    humanCheck(): Promise<HumanCheckRead>;
    /**
     * The raw envelope, as before. A refused human check is `status` 400 or 429 with
     * `data.field === 'check'`, and `data.check` holds the next question. The first argument is what the claim or the
     * log in was sent with: an email, or a username (the hub resolves it to the member's email, as `login()` does).
     */
    resend(usernameOrEmail: string, opts?: { check?: HumanCheckAnswer; /** From claim() or login(): the send got through, so the resend is not asked the question again (that inbox, 30 min, 3 resends). */ resendPass?: string }): Promise<
      | { ok: true; sentTo?: string; poll?: string; resendPass?: string; status?: number; /** The raw answer, as before 0.43.0. */ data: any }
      | { ok: false; step: 'resend'; error?: string; field?: string; reason?: string; status?: number;
          /** Seconds until another link may be asked for; present on a 429. */
          retryIn?: number;
          /** The next question, on a refused human check. */
          check?: HumanCheck;
          /** The raw answer, as before 0.43.0. */
          data: any }>;
    /**
     * "Already a Tygazen? Log in" inside a title: one email, your https returnUrl, and
     * the hub mails a sign-in link that lands the member on it with `?tz_code=`. Unknown
     * emails answer exactly like known ones (anti-enumeration). Replaces openHub({ returnTo }).
     */
    /** A username (the member's Tygazen handle; a leading @ allowed) or an email; the link goes to the member's email, never echoed in full. */
    login(usernameOrEmail: string, opts?: { returnUrl?: string; check?: HumanCheckAnswer }): Promise<
      | { ok: true; sentTo?: string; poll?: string; /** Pass to resend(): no second human check. */ resendPass?: string }
      | { ok: false; step: 'login'; error?: string; field?: string; reason?: string; status?: number;
          /** Seconds until another link may be asked for; present on a 429. */
          retryIn?: number;
          /** The next question, when the refusal was about the human check. */
          check?: HumanCheck }>;
    /**
     * One read of the poll from `claim()` or `login()`: has the link been opened? For a
     * client with no returnUrl to come back to. `claimed` carries `code`, which your SERVER
     * redeems with its key at `POST /api/v1/players/exchange`, the same as `?tz_code=`.
     * A claimed poll answers three times, then reads `expired`: keep the first answer.
     */
    status(poll: string): Promise<ClaimStatus>;
    /**
     * `status()` every `intervalMs` (default 3000, floor 1000) until it is not `pending`,
     * `timeoutMs` passes (default 15 minutes) or `signal` aborts.
     */
    waitForClaim(poll: string, opts?: { intervalMs?: number; timeoutMs?: number; signal?: AbortSignal }): Promise<ClaimStatus>;
    /**
     * Sign in with the 6-digit code from the email (UI GDD 13), on the device that holds `poll` (no email + code form).
     * A right code answers exactly what a claimed `status()` read answers, so hand it to the same claimed handler.
     */
    signInWithCode(poll: string, code: string, opts?: { signal?: AbortSignal }): Promise<
      | { ok: true; status: 'claimed'; player: { personaKey: string; handle: string }; code?: string; codeTtlMs?: number }
      | { ok: false; step: 'code'; error?: string; status?: number;
          reason?: 'code_format' | 'poll_required' | 'wrong_code' | 'code_expired' | 'too_many_tries' | 'rate_limited' | 'title_mismatch'
            | 'two_factor_required' | 'age_confirmation_required' | 'account_suspended' | 'handle_taken' | string;
          /** On wrong_code. */ triesLeft?: number; /** Seconds, on rate_limited. */ retryIn?: number }>;
    /**
     * The sign-up first page as SDK UI (UI GDD 19.12 / 19.13), the web twin of com.tygazen's first wizard page: a light
     * glass card sized to its content, the Tygazen wallpaper with the player in the game's shell, one heading (the game's
     * copy.signup.heading, which must contain Tygazen), the strapline, four face picks, REROLL + THAT'S ME, and the
     * Not now / Log in chips. Full-screen page (15.1); the game owns what is behind it.
     */
    mountFirstPage(el: HTMLElement, opts?: {
      theme?: Record<string, unknown> & { crowd?: { count?: number; dim?: number }; dimOverGame?: boolean;
        builder?: { frames?: Partial<Record<'avatarFrame' | 'panelFrame', { url: string; border?: number[]; window?: number[] }>> } };
      copy?: { heading?: string; sub?: string; hint?: string };
      /** Wallpaper faces (pixel recipes); default the cached set, else the bundled 24. */
      faces?: PixelConfig[];
      /** A deterministic deal (captures and tests). */
      seed?: string;
      pixel?: PixelConfig;
      /** The game's frame behind the page, to measure under the glass (same origin or CORS); unread = black and white. */
      backdrop?: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement;
      reducedMotion?: boolean;
      onThatsMe?(a: { pixel: PixelConfig }): void;
      onNotNow?(): void;
      onLogIn?(): void;
      onChange?(a: { pixel: PixelConfig }): void;
      gameKey?: string;
    }): { el: HTMLElement; readonly pixel: PixelConfig; readonly index: number; reroll(): PixelConfig; pick(i: number): PixelConfig;
      readonly glass: { alpha: number; tint: string; blur: number; ink: string; heading: string; muted: string; line: string; changed: Record<string, [string, string]> };
      readonly ready: Promise<unknown>; destroy(): void };
    /**
     * CHECK YOUR EMAIL as SDK UI (UI GDD 13.1), the web twin of com.tygazen's wizard Inbox step: the masked address, the
     * 6-box code field (shown only with a poll token; none = the link-only step), BACK / SIGN IN, "Send it again" with its
     * 30 s wait and "Use another email". The poll runs beside the field; whichever of the link (anywhere) and the code
     * finishes first wins, the other is stopped, and `onClaimed` is called once with the claimed answer.
     * Pass the claim()/login() answer straight in: `mountInbox(el, { ...r, email, onClaimed })`.
     */
    mountInbox(el: HTMLElement, opts: {
      poll?: string;
      /** The address the person typed: RESEND keys on it. */
      email: string;
      /** The hub's masked echo, shown ("j•••@g•••.com"). */
      sentTo?: string;
      resendPass?: string;
      /** A returning member (login()): the link-only words say "signed in". */
      login?: boolean;
      onClaimed?(answer: Extract<ClaimStatus, { ok: true }>, by: 'poll' | 'code'): void;
      onBack?(): void;
      onOtherEmail?(): void;
      /** The pad of the player the step is for (UI GDD 15.3). */
      device?: TygaZenDevice;
      /** false: the step opens without moving focus to its code field (default true, GDD 15.3 item 1). */
      autofocus?: boolean;
      /** 409 handle_taken: back to the handle step with these words. */
      onHandleTaken?(message: string): void;
      /**
       * The step is up ({ shown: true }) or gone ({ shown: false }), told once each way, so the game hides its own
       * top-right corner buttons while it is drawn (FEAT-2026-1228-0028). The same answer goes out as
       * `Events.on('signInPage', fn)`.
       */
      onSignInPage?(state: { shown: boolean; screen: 'inbox' }): void;
      /** The sheet's theme keys (Signup.DEFAULT_THEME / CROPSICLES_THEME), over the title's served theme. */
      theme?: Partial<SafetyTheme> & TypeTokenKeys & PageFonts;
      /** Override any line of the step (not the code field's lines, which are fixed: CODE_LINES). */
      copy?: Record<string, unknown>;
      brand?: string;
      intervalMs?: number; timeoutMs?: number; gameKey?: string;
    }): { el: HTMLElement; destroy(): void; flow: { readonly claimedBy: 'poll' | 'code' | null; type(raw: string): boolean; submit(): Promise<void>; resend(): Promise<void>; view(): Record<string, unknown> } };
    /** The digits of a typed or pasted code, at most 6 ("482 913" and "482-913" -> "482913"). */
    codeDigits(raw: string): string;
    /** The code field's lines, word for word as Unity's. */
    readonly CODE_LINES: Readonly<Record<'helper' | 'wrong' | 'expired' | 'tooMany' | 'twoFactor' | 'age' | 'offline' | 'suspended' | 'titleMismatch' | 'notLive', string>>;
    /** "We sent a new link and code. Earlier ones no longer work. Check spam if you don't see it." */
    readonly RESENT_NOTICE: string;
    /** The step's look: the report / block sheet's theme keys. */
    readonly DEFAULT_THEME: Readonly<SafetyTheme>;
    readonly CROPSICLES_THEME: Readonly<SafetyTheme>;
  };

  /**
   * Seats: a second player on Player 1's screen (hub FEAT-2026-1217-0026). Player 1 stays signed in; a seat never touches
   * Session, the renew secret or storage. Same names as com.tygazen's TygaZen.Seat.
   */
  Seat: {
    /**
     * Invite a Tygazen (an address or a handle) to the seat: the hub mails them a 6-digit code. `hostPersonaKey` is
     * Player 1's; `sessionId` is your own id for the session, kept on the seat and never sent. An address with no
     * Tygazen answers the same seat and nothing is mailed.
     */
    emailCode(handleOrEmail: string, hostPersonaKey: string, sessionId?: string | null, opts?: { returnUrl?: string; check?: HumanCheckAnswer }): Promise<Seat | SeatRefusal>;
    /** A guest seat: local, no network. Its `avatarUrl` is the stock face (Avatar.placeholder) as a data: URI. A guest match earns nothing. */
    guest(callsign: string): Seat;
    readonly REASONS: Readonly<{ seatHostUnknown: 'seat_host_unknown'; seatSelf: 'seat_self'; wrongCode: 'wrong_code'; tooManyTries: 'too_many_tries'; codeExpired: 'code_expired' }>;
    /**
     * The seat screens (UI GDD 15.2): A choose (Tygazen or guest), B invite (handle or email, the human check), C the
     * 6-digit code (13.1 states), D seated (avatar + handle, or a guest's callsign). A full-screen page (15.1) unless the
     * theme sets dimOverGame; keyboard and pad driven (15.3), by `device` only when given.
     */
    show(opts: SeatShowOptions): SeatScreen;
    readonly DEFAULT_THEME: Readonly<Record<string, unknown>>;
    readonly CROPSICLES_THEME: Readonly<Record<string, unknown>>;
  };

  Avatar: {
    /** An SVG string for a config. The one drawing primitive. */
    fromConfig(pixel: PixelConfig): string;
    /** A `data:image/svg+xml` URI for an `<img src>` or a CSS background. */
    dataUri(pixel: PixelConfig): string;
    /** The stock face for someone with no handle yet, desaturated. */
    placeholder(): string;
    placeholderConfig(): PixelConfig;
    /** The signed-in member's own face from local storage, or `null`. */
    mine(): string | null;
    /**
     * @deprecated WITHDRAWN and not coming back. There is no public handle-to-face
     * lookup; a handle renames and orphans whatever you bound to it. Answers `null`
     * with one warning. Key on personaKey and read the face from the sign-in handoff
     * (FEAT-2026-1026-0090) or FEAT-2026-1028-0146.
     */
    get(handle: string): Promise<null>;
    /** @deprecated Withdrawn — see {@link TygaZen.Avatar.get}. */
    getMany(handles: string[]): Promise<null>;

    /**
     * The body kinds: [{id:'face2d',label:'2D'},{id:'voxel',label:'3D'}]. Never send the ids to the hub.
     * Building a body is the '@tygaria/tygazen/voxel' entry (dist/voxel.d.ts).
     */
    readonly bodyKinds: readonly BodyKind[];
    isBodyKind(id: string): id is BodyKindId;
    /** The picks a voxel body starts on: { idTag: 'qr' }. */
    readonly defaultBody: Readonly<BodyPicks>;
  };

  /**
   * The persona pool, read live — AI-powered opponents, not players. Needs a key, so
   * it runs from your backend or through your own `rosterProxyUrl`. An unconfigured
   * call reports an error rather than an empty list, because an empty list reads to a
   * UI as "nobody is here".
   */
  Roster: {
    list(opts?: RosterOptions): Promise<RosterPage>;
    get(personaKey: string, opts?: RosterOptions): Promise<RosterPage>;
    /** Every page, stopping on the first failure and reporting what it had. */
    all(opts?: RosterOptions): Promise<RosterPage>;
    scaffolding(text: string): string;
  };

  /**
   * Boards, achievements and clans. THE SAME SIX NAMES as TygaZen.Progress in the Unity
   * package, with the same DTO field names, so a studio shipping both calls one contract
   * rather than two that drift.
   *
   * READS ONLY — there is no submit, and the absence is the design. See
   * {@link ProgressOptions.gameKey}.
   */
  Progress: {
    /** One page of a board. `boardKey` and `window` are whatever the title declares. */
    boards(boardKey: string, opts?: ProgressOptions): Promise<ProgressResult<{ entries?: BoardEntry[] } & Record<string, unknown>>>;
    /** Per-country totals. Each country sums its players' BEST runs, not every run. */
    nations(boardKey: string, opts?: NationsOptions): Promise<ProgressResult<{ nations?: Array<{ topContributors?: NationContributor[] } & Record<string, unknown>> } & Record<string, unknown>>>;
    /**
     * ONE nation: { country, nationalScore, nationRank, countries, runners, topScore, seededCount,
     * count, contributors, me, paging, earnCap, versusNations }, served as the hub sends it
     * (`me.today` is the day's meter under an earn cap). `country` is two letters, either case;
     * anything else answers `country-required` and sends nothing. Unity: Progress.Nation.
     */
    nation(boardKey: string, country: string, opts?: NationOptions): Promise<ProgressResult<{ contributors?: NationContributor[] } & Record<string, unknown>>>;
    /** The boards this title declares, so a client discovers rather than hard-codes. */
    boardList(opts?: ProgressOptions): Promise<ProgressResult>;
    /** This title's achievement definitions — not one player's awards. */
    catalogue(opts?: ProgressOptions): Promise<ProgressResult>;
    /** What one tygazen earned IN THIS TITLE. Key rows on personaKey, never handle. */
    achievements(personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** One tygazen's progress in this title: best per board, plus the award count. */
    player(personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** One tygazen's place on one board and window (the "you" row): `of`, and `entry` { rank, score, ts, submits|runs } or null. */
    playerBoard(personaKey: string, boardKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** One clan: its roster and its DERIVED score. */
    clan(clanId: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** The clan board for this title's scope. Clans are game-isolated today. */
    clanTop(opts?: ProgressOptions): Promise<ProgressResult>;
    /** Browse and search clans. Answers `clans`, `total` and `memberCap`. */
    clanBrowse(opts?: ProgressOptions & { search?: string; joinType?: 'open' | 'invite' | 'closed' }): Promise<ProgressResult>;
    /** The clan this tygazen sits in: `clan` is null, or the row with `role`, `position`, `can` (the powers they hold) and `joinedAt`. */
    clanMine(personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** One clan by its tag. */
    clanByTag(tag: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** The asks to join this tygazen has waiting: `requests[]` with `requestId`, `clanId`, `expiresAt`. */
    clanMyRequests(personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** The invitations waiting for this tygazen: `invites[]` with `inviteId`, the clan, `fromPersonaKey`. */
    clanInvites(personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** The asks waiting on a clan, for a member (403 otherwise): `requests[]` with `requestId`, `personaKey`. */
    clanRequests(clanId: string, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** A clan's own officer positions: `positions[]` with `positionId`, `name`, `can`, `holders`; plus `positionCap` and `powers`. */
    clanPositions(clanId: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** A clan's silo: `unit`, `total`, `tiers`, `tier`, `maxPerCall`, and `mine` when a tygazen is named. */
    clanSilo(clanId: string, personaKey?: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** CLAN WARS: the clan's war now (war.state 'open' | 'not-entered' | 'between'), its bracket while open, lastResult,
     *  skirmishPoints and skirmishCap (null = no cap). With `personaKey` (hub 1.0.426): `mine` { personaKey, bestRun
     *  ({ score, at } | null), skirmishWins, skirmishPoints, skirmishWinsLeft } while a weekend is open, else null.
     *  Rivals online (hub 1.0.430): each bracket row's `online` (that clan's members in the game now) and `onlineKnown`;
     *  when onlineKnown is false the rows carry no `online`, so show no number. */
    clanWar(clanId: string, opts?: ProgressOptions & { personaKey?: string }): Promise<ProgressResult>;
    /** CLAN WARS: closed wars, newest first, each with its final bracket. limit 1-20. */
    clanWars(clanId: string, opts?: ProgressOptions & { limit?: number }): Promise<ProgressResult>;
    /** The gifts waiting for this tygazen: `gifts[]` with `giftId`, `clanId`, `fromPersonaKey`, `type`. */
    clanGifts(personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Found a clan; the owner is seated. Answers `clanId`, `tag`, `scope`, `memberCap`. 409 when the tag is taken. The game center does not check name or tag wording: the title does. */
    clanCreate(clan: { tag: string; name: string; ownerPersonaKey: string; joinType?: 'open' | 'invite' | 'closed'; crest?: object; level?: number; memberCap?: number }, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Change `name`, `joinType`, `crest`, `level`; name the actor in `byPersonaKey`. `memberCap` only in a server write with no `byPersonaKey`. */
    clanEdit(clanId: string, changes: Record<string, unknown>, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Join by the clan's rule: `status` is `joined` (open) or `requested` with `requestId` (invite); closed is 403. `opts.message` rides on an ask. */
    clanJoin(clanId: string, personaKey: string, opts?: ProgressOptions & { message?: string }): Promise<ProgressResult>;
    /** Seat a tygazen directly, whatever the join type: the title's own decision. */
    clanSeat(clanId: string, personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Leave. An owner who leaves hands the clan on; the last member out removes it. */
    clanLeave(clanId: string, personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Hand the clan to another member. */
    clanTransfer(clanId: string, toPersonaKey: string, byPersonaKey?: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Remove a member. */
    clanKick(clanId: string, personaKey: string, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Remove a clan and its seats. */
    clanDisband(clanId: string, byPersonaKey?: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Accept an ask to join. */
    clanRequestAccept(requestId: string, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Decline an ask to join. */
    clanRequestDecline(requestId: string, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Withdraw this tygazen's own ask. */
    clanRequestCancel(requestId: string, personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Invite a tygazen. */
    clanInvite(clanId: string, personaKey: string, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Answer an invitation; `accept` true seats the tygazen. */
    clanInviteRespond(inviteId: string, personaKey: string, accept: boolean, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Make an officer position. Owner only. */
    clanPositionCreate(clanId: string, position: { name: string; can?: string[] }, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Rename a position or change its powers. Owner only. */
    clanPositionEdit(clanId: string, positionId: string | null, changes: Record<string, unknown>, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Remove a position. Owner only. */
    clanPositionRemove(clanId: string, positionId: string | null, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Give a member a position, or take it back with null. */
    clanAppoint(clanId: string, personaKey: string, positionId: string | null, byPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Add to the clan's silo. `opts.contributionId` makes a retry safe. */
    clanSiloAdd(clanId: string, personaKey: string, amount: number, opts?: ProgressOptions & { contributionId?: string }): Promise<ProgressResult>;
    /** CLAN WARS: report a skirmish your server decided; counted once per matchId, only between rival clans of one bracket.
     *  Over the title's skirmishCap for that winner in this war: `{ counted: false, reason: 'win_cap', cap }` (hub 1.0.426). */
    clanWarSkirmish(matchId: string, winnerPersonaKey: string, loserPersonaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Send a gift to another member. `opts.type` names it. */
    clanGiftSend(clanId: string, personaKey: string, byPersonaKey: string, opts?: ProgressOptions & { type?: string }): Promise<ProgressResult>;
    /** Claim a gift. Once only. */
    clanGiftClaim(giftId: string, personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /**
     * Every page of a board. STOPS ON THE FIRST FAILED PAGE and reports what it had,
     * rather than returning a short list that looks complete.
     */
    allPages(boardKey: string, opts?: ProgressOptions): Promise<ProgressAllPages>;
    /** Take a run off every board (kept, undoable). target: exactly one of matchId / personaKey. Server call. */
    voidScore(target: { matchId?: string; personaKey?: string }, reason?: string, byPersonaKey?: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Put voided runs back. target: exactly one of voidId / matchId / personaKey. */
    unvoidScore(target: { voidId?: string; matchId?: string; personaKey?: string }, reason?: string, byPersonaKey?: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Voided runs in this title, newest void first. */
    voided(personaKey?: string, limit?: number, opts?: ProgressOptions): Promise<ProgressResult>;
    /** Suspend a Tygazen in THIS title from scores, clans or all; until omitted = until lifted. */
    suspend(personaKey: string, scope: 'scores' | 'clans' | 'ranked' | 'all', opts?: ProgressOptions & { until?: string | Date; reason?: string; byPersonaKey?: string }): Promise<ProgressResult>;
    /** Lift a suspension; nothing held answers lifted: false. */
    lift(personaKey: string, opts?: ProgressOptions & { reason?: string; byPersonaKey?: string }): Promise<ProgressResult>;
    /** Suspensions in this title. */
    suspensions(opts?: ProgressOptions & { personaKey?: string; active?: boolean }): Promise<ProgressResult>;
    /** Tygazens whose landed runs sat close to the title's bounds. A ranking, never a verdict. */
    suspects(opts?: ProgressOptions & { boardKey?: string; days?: number; near?: number }): Promise<ProgressResult>;
    /** This title's fair-play log, newest first; page with paging.nextCursor. */
    audit(opts?: ProgressOptions & { personaKey?: string; act?: 'void' | 'unvoid' | 'suspend' | 'lift' | 'versus_settle' | 'versus_undo' }): Promise<ProgressResult>;
    /** The name to draw for a row: handle, else displayName. */
    shownName(row: { handle?: string | null; displayName?: string | null } | null | undefined): string;
    /** 1 VS 1: start or rejoin a match (server call). */
    versusStart(matchId: string, personaKey: string, durationMs: number, opts?: ProgressOptions): Promise<ProgressResult>;
    /** 1 VS 1: file this side's result. */
    versusResult(matchId: string, personaKey: string, result: 'win' | 'loss' | 'draw', scores?: { myScore?: number; oppScore?: number; durationMs?: number }, opts?: ProgressOptions): Promise<ProgressResult>;
    /** 1 VS 1: the moderator settles a disputed match (outcome = winner personaKey or 'draw'). */
    versusSettle(matchId: string, outcome: string, reason?: string, byPersonaKey?: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** 1 VS 1: the moderator undoes a settled match. */
    versusUndo(matchId: string, reason?: string, byPersonaKey?: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** 1 VS 1: the ladder. */
    versusLadder(opts?: ProgressOptions & { limit?: number; offset?: number; friendsOf?: string }): Promise<ProgressResult>;
    /** 1 VS 1: the ladder around a Tygazen. */
    versusAround(personaKey: string, radius?: number, opts?: ProgressOptions): Promise<ProgressResult>;
    /** 1 VS 1: one Tygazen's rating and record. */
    versusPlayer(personaKey: string, opts?: ProgressOptions): Promise<ProgressResult>;
    /** 1 VS 1: one match. */
    versusMatch(matchId: string, opts?: ProgressOptions): Promise<ProgressResult>;
  };

  /** The title's pre-launch wishlist. No key; the title comes from titleSlug. */
  Wishlist: {
    signup(email: string, opts?: { country?: string; source?: string; ref?: string; handle?: string; planted?: string }): Promise<{ ok: boolean; error?: string; httpStatus?: number; status?: string | number; id?: string; mailed?: boolean; [k: string]: unknown }>;
    /** One tap for a signed-in Tygazen: the member's own address is mailed (double opt-in); `sentTo` is masked, never the email. Game center 1.0.457. */
    signupMember(personaKey: string, opts?: { country?: string; source?: string; ref?: string; handle?: string; planted?: string }): Promise<{ ok: boolean; error?: string; httpStatus?: number; status?: string | number; id?: string; mailed?: boolean; sentTo?: string; [k: string]: unknown }>;
    /** The whole wishlist tree in `el` (give it a size). Reads tree/me, signs up (or, with personaKey, signupMember). An `el` taller than wide shows the tree as a list (UI GDD 14: category cards, the parts as pills, the signup card pinned at the bottom); square or wider, the radial map. Turning redraws in the other layout, keeping what was typed and the node backed. */
    mount(el: HTMLElement, opts?: WishlistViewOptions): { el: HTMLElement; reload(): Promise<void>; destroy(): void; readonly nodes: Array<{ key: string; name: string; kind: string; depth: number; x: number; y: number }> };
    readonly DEFAULT_THEME: Readonly<Record<string, unknown>>;
    count(): Promise<{ ok: boolean; error?: string; httpStatus?: number; count?: number; confirmed?: number; goal?: number | null; milestones?: unknown[]; next?: unknown; [k: string]: unknown }>;
    /** The answer's paging { limit, nextCursor, hasMore } pages the node's supporters (newest first): opts.cursor (paging.nextCursor)
     * reads the next batch, opts.limit its size (hub default 60, at most 200). No paging in the answer (an older hub): the whole list. */
    tree(node?: string, opts?: { viewer?: string; cursor?: string; limit?: number }): Promise<{ ok: boolean; error?: string; httpStatus?: number; [k: string]: unknown }>;
    me(id: string): Promise<{ ok: boolean; error?: string; httpStatus?: number; [k: string]: unknown }>;
  };

  /**
   * TygaZen News: one news log per Tygazen across every title. READS ONLY; facts are
   * recorded server-to-server by your backend. Nothing in a response says who is a human
   * or an AI. See {@link NewsOptions.gameKey}.
   */
  News: {
    /** This title's recent facts, newest first; filter by world, place, kind, since. */
    recent(opts?: NewsOptions): Promise<NewsResult<NewsPage>>;
    /** One Tygazen's facts across titles, as actor or co-actor. Key on personaKey. */
    mine(personaKey: string, opts?: NewsOptions): Promise<NewsResult<NewsPage>>;
    /** The while-you-were-away read since a moment. */
    digest(personaKey: string, opts?: Pick<NewsOptions, 'since' | 'gameKey'>): Promise<NewsResult<NewsDigest>>;
    /** Polls, newest first: open ones unless `state: 'closed'`. Reads only. */
    polls(opts?: NewsPollOptions): Promise<NewsResult<NewsPollPage>>;
    /** One poll by the hub's `id`. An empty id is refused locally with 'poll-id-required'. */
    poll(id: string, opts?: Pick<NewsPollOptions, 'gameKey'>): Promise<NewsResult<NewsPollRead>>;
  };

  /**
   * A member's responsible-gaming settings. READ-ONLY; the member sets them on the hub.
   * `mayWager(result)` is true only for a successful read that says play is allowed.
   */
  Care: {
    get(personaKey: string, opts?: CareOptions): Promise<CareResult>;
    mayWager(result: CareResult | null | undefined): boolean;
  };

  /**
   * A Tygazen's early-supporter status, for a founders edition. The hub's fact; titles only read it.
   * Reads `/<personaKey>/standing` through `careProxyUrl`, or `{ gameKey }` server-side. A player the
   * hub does not know (404) resolves null; other failures resolve a {@link FoundersError}.
   */
  Founders: {
    /** `{ tier, since, titles }` for an early supporter, else null. */
    of(personaKey: string, opts?: CareOptions): Promise<EarlySupporter | null | FoundersError>;
    /** True for tier founder or recruiter; false for anyone else and for any failed read. */
    isFounder(personaKey: string, opts?: CareOptions): Promise<boolean>;
    /** The member's whole standing block, or null for an unknown player. */
    standing(personaKey: string, opts?: CareOptions): Promise<Standing | null | FoundersError>;
    /**
     * The title's founders wall. `{ gameKey }` (server) or `foundersProxyUrl` read the keyed
     * `/api/v1/founders`; otherwise the keyless `/api/v1/founders/public?title=<titleSlug>`
     * (spec `founders.publicWall: true`, registered origin only).
     */
    wall(opts?: FoundersWallOptions): Promise<FoundersWallResult>;
    /** `standing.earlySupporter` for up to 200 members, keyed on personaKey. No keyless twin. */
    lookup(personaKeys: string[], opts?: FoundersLookupOptions): Promise<Record<string, FounderStatus | null> | FoundersError>;
    /**
     * Show or hide the signed-in member (or `opts.personaKey`, server-side) on THIS title's founders wall. Founder
     * status is untouched. A write: `{ gameKey }` (progress or full, backend only) or `foundersProxyUrl` + `/wall-visibility`.
     */
    setWallVisible(visible: boolean, opts?: { gameKey?: string; personaKey?: string }): Promise<{ ok: true; status: number; personaKey: string; visible: boolean; changed: boolean } | FoundersError>;
    /** The whole founders wall in `el` (shadow DOM). Reads Founders.wall and, for the call to action, Title.config foundersCloseAt (else launchedAt). */
    mount(el: HTMLElement, opts?: FoundersWallOptions): { el: HTMLElement; reload(): void; destroy(): void };
    /** The gold roundel for any row: a star = Founder, a star in three dots = Recruiter. Any other tier = an empty hidden span. */
    badge(tier: 'founder' | 'recruiter' | null | undefined, opts?: { size?: number; theme?: Partial<FoundersTheme>; titleName?: string; founderLabel?: string; recruiterLabel?: string; document?: Document }): HTMLSpanElement;
    badgeSvg(tier: 'founder' | 'recruiter', theme?: Partial<FoundersTheme>): string;
    readonly DEFAULT_THEME: Readonly<FoundersTheme>;
  };

  /**
   * The title config: notice, versions, switches, seasons, links (and `update` for a platform +
   * version). READ ONLY: the notice is written by your server with the key. `{ gameKey }` (server)
   * or `titleProxyUrl` read `/api/v1/title/config`; otherwise the keyless
   * `/api/v1/title/config/public?title=<titleSlug>` (spec `client.publicRead: true`).
   */
  Title: {
    config(opts?: TitleConfigOptions): Promise<TitleConfigResult>;
  };

  /**
   * Who is behind a personaKey or a device (hub guests). `standing:read`, through `careProxyUrl`
   * or `{ gameKey }` server-side. Issuing a guest (`POST /api/v1/players/guest`) needs the signup
   * key and is a server call; it is deliberately not here.
   */
  Players: {
    /** `verified` is true only after the player completed the hub's magic link. 404 (http) for nobody. */
    verified(personaKey: string, opts?: CareOptions): Promise<PlayerVerifiedResult>;
    /** Exactly one of `device` (an id your title issued a guest for) or `realtime` (a presence identity). */
    resolve(by: { device: string } | { realtime: string }, opts?: CareOptions): Promise<PlayerResolveResult>;
  };

  /** A Tygazen's permanent video room at appoiint, opened through the game center. */
  Rooms: {
    /** `pending` true (202) while the hub's outbox has not reached the member; ask again shortly. */
    open(personaKey: string, opts?: { gameKey?: string }): Promise<RoomsResult>;
  };

  /** Who follows whom across every Tygazen title (hub /api/v1/graph). Friends are mutual follows. */
  Graph: {
    follow(personaKey: string, targetPersonaKey: string, opts?: GraphOptions): Promise<GraphEdgeResult>;
    unfollow(personaKey: string, targetPersonaKey: string, opts?: GraphOptions): Promise<GraphEdgeResult>;
    friends(personaKey: string, opts?: GraphPageOptions): Promise<GraphListResult>;
    followers(personaKey: string, opts?: GraphPageOptions): Promise<GraphListResult>;
    following(personaKey: string, opts?: GraphPageOptions): Promise<GraphListResult>;
    relation(a: string, b: string, opts?: GraphOptions): Promise<GraphRelationResult>;
    changes(opts?: { cursor?: string; gameKey?: string }): Promise<GraphChangesResult>;
    /** Who follows personaKey without being followed back. */
    pending(personaKey: string, opts?: GraphPageOptions): Promise<GraphListResult>;
    /** personaKey's private note about another Tygazen, for this title only. */
    note(personaKey: string, targetPersonaKey: string, fields: { favourite?: boolean; visited?: true }, opts?: GraphOptions): Promise<GraphNoteResult>;
    /** Neighbours in THIS title only: not a follow, no notification, no XP, made and ended only by this title. */
    makeNeighbours(personaKey: string, targetPersonaKey: string, opts?: GraphOptions): Promise<NeighbourEdgeResult>;
    endNeighbours(personaKey: string, targetPersonaKey: string, opts?: GraphOptions): Promise<NeighbourEdgeResult>;
    neighbours(personaKey: string, opts?: Omit<GraphPageOptions, 'made'>): Promise<GraphListResult>;
    neighbourRelation(a: string, b: string, opts?: GraphOptions): Promise<NeighbourRelationResult>;
    neighbourChanges(opts?: { cursor?: string; gameKey?: string }): Promise<NeighbourChangesResult>;
  };
  /** Report and block. A block lives on the Tygazen account; isBlocked answers from the list blocked() read. */
  Safety: {
    readonly REASONS: readonly SafetyReason[];
    report(target: SafetyTarget, reason: SafetyReason, note?: string | null, opts?: SafetyOptions): Promise<SafetyReportResult>;
    block(personaKey: string, opts?: SafetyOptions): Promise<SafetyBlockResult>;
    unblock(personaKey: string, opts?: SafetyOptions): Promise<SafetyBlockResult>;
    blocked(opts?: SafetyOptions): Promise<SafetyBlockedResult>;
    isBlocked(personaKey: string, opts?: { personaKey?: string }): boolean;
    forget(): void;
    /** The report / block action sheet (UI GDD 10.1-10.3). null for the player themself. */
    showActions(el: HTMLElement | null, target: SafetyUiTarget, opts?: SafetyUiOptions & { onClose?: (result: { reported: boolean; reportId: string | null; blocked: boolean }) => void }): { el: HTMLElement; close(): void } | null;
    /** The blocked-players list for the game's settings (UI GDD 10.4). */
    mountBlockedList(el: HTMLElement, opts?: SafetyUiOptions & { resolve?: (personaKeys: string[]) => Promise<Array<{ personaKey: string; handle: string; avatarUrl?: string | null }>> }): { el: HTMLElement; reload(): Promise<void>; destroy(): void };
    readonly REASON_LABELS: Readonly<Record<SafetyReason, string>>;
    readonly DEFAULT_THEME: Readonly<SafetyTheme>;
    readonly CROPSICLES_THEME: Readonly<SafetyTheme>;
  };
  /**
   * The member's ONE Tygazen profile, written from inside the game (0.34.0, hub FEAT-2026-1212-0011): display
   * name, country, handle and face, the same in every game. `{ gameKey }` (profile:write) from a backend, or
   * `profileProxyUrl` from the browser. 10 edits per member per hour across every title (429 + retryAfter).
   */
  Profile: {
    /** PATCH /<personaKey>/profile with the fields given: displayName, country (alpha-2, 'OTHER', null clears), handle. */
    update(personaKey: string, changes: { displayName?: string; country?: string | null; handle?: string }, opts?: ProfileOptions): Promise<ProfileResult>;
    /** Rename the handle (stored lower-case; handle_invalid, handle_length, handle_reserved, handle_taken). */
    setHandle(personaKey: string, handle: string, opts?: ProfileOptions): Promise<ProfileResult>;
    /** PUT /<personaKey>/profile/face. A pixel face is sent as the hub's { seed, parts, colors } only. */
    setFace(personaKey: string, face: ProfileFace, opts?: ProfileOptions): Promise<ProfileResult>;
    /** PUT /<personaKey>/profile/cover { id }: wear a cover of THIS game's catalogue; null clears the pick (UI GDD 17). */
    setCover(personaKey: string, id: string | null, opts?: ProfileOptions): Promise<ProfileResult>;
    /** The member's cover in THIS game, from the profile read: null when no pick and no default (the game draws its own). */
    cover(personaKey: string, opts?: ProfileOptions): Promise<{ ok: true; status: number; cover: TitleCover | null } | { ok: false; error: string; status?: number; code?: string | null }>;
    /** The builder's pixel config as the hub's face: known parts and colours only, no probabilities. */
    pixelFace(config: PixelConfig): { seed: string; parts: Record<string, string | null>; colors: Record<string, string>; patch?: Array<[number, number, string]> };
    readonly ERRORS: readonly ProfileErrorCode[];
  };
  Reviews: {
    /** One page: { reviews, publisherNotes, aggregate, ... }. { keyless: true } forces the public read. */
    list(opts?: ReviewsOptions & { page?: number; limit?: number; sort?: 'recent' | 'oldest' | 'top' }): Promise<ReviewsPage>;
    /** The aggregate only, kept 30 s ({ fresh: true } to skip the copy). */
    summary(opts?: ReviewsOptions & { fresh?: boolean }): Promise<ReviewsAggregate | ReviewsError>;
    /** The acting member's own review of this title, or null (read with ?author=; an older game center is paged, at most 1000 reviews). */
    mine(opts?: ReviewsOptions): Promise<Review | null | ReviewsError>;
    /** Write or update the acting member's review: rating 1-5, body 3..2000 characters, title up to 80. */
    submit(review: { rating: number; title?: string; body: string }, opts?: ReviewsOptions): Promise<ReviewWriteResult>;
    /** Remove the acting member's review. */
    remove(opts?: ReviewsOptions): Promise<{ ok: true; status: number; removed: boolean } | ReviewsError>;
    forget(): void;
    readonly BODY_MIN: number;
    readonly BODY_MAX: number;
    readonly TITLE_MAX: number;
  };

  /**
   * Which friends are online, in which title, and whether they can be joined. start() comes
   * online and answers a session; an unconfigured call answers 'presence-not-configured',
   * never an empty list.
   */
  Presence: {
    start(opts: PresenceStartOptions): Promise<PresenceSession | PresenceError>;
    /**
     * One guest join (0.38.0): POST `/api/v1/presence/guest` `{ guestId, country? }`. `{ gameKey }` (backend only) posts to
     * the game center; otherwise `presenceProxyUrl` + `/guest` with the game's own player token. Join again every
     * `rejoinSeconds` while the guest plays; there is no leave call.
     */
    joinGuest(guest: PresenceGuest, opts?: PresenceGuestOptions): Promise<PresenceGuestResult>;
    /**
     * Browser: join this page's player as a guest through `presenceProxyUrl` and re-join every `rejoinSeconds` while the
     * tab is visible (nothing is sent while it is hidden; shown again, it joins at once), until `stopGuest()`. A 4xx that
     * a retry cannot fix (400 guestId_*, 401, 403, 404) stops it; a 5xx, 429 or no answer keeps it. A signed-in Tygazen
     * is never joined: `{ ok: false, error: 'signed-in' }`, said once in the console. `active` says whether it runs on.
     */
    joinAsGuest(opts?: PresenceJoinAsGuestOptions): Promise<PresenceGuestResult & { active: boolean }>;
    /** Stop joining; the guest stops counting within ttlSeconds (120) of the last join. */
    stopGuest(): { ok: true; wasActive: boolean };
    /** Whether the guest loop is running (it may be paused on a hidden tab). */
    readonly guestActive: boolean;
    /** This browser's guest id (`g_` + 32 hex), kept in localStorage, in memory when storage is blocked. */
    readonly guestId: string;
  };

  /** COVER ART (UI GDD 17, hub FEAT-2026-1227-0088): the banner a Tygazen wears on this game's profile card. */
  Covers: {
    /** The game's catalogue (Title.config covers); covers [] when the game set none. */
    list(opts?: { gameKey?: string }): Promise<{ ok: boolean; covers: TitleCover[]; default?: string; error?: string }>;
    /** The image for a cover drawn widthPx wide: 768 under 400, 1344 under 900, else 2688 (the nearest the cover has). */
    urlFor(cover: TitleCover, widthPx?: number): string | null;
    /** The COVER strip beside the face: tap to pick, saved at once, the ring back on a failed save. */
    /** The game profile card (GDD 17.1): the 6:1 banner, the face over its bottom-left edge, the pencil on the member's own card. */
    mountCard(el: HTMLElement, opts?: { personaKey?: string; profile?: { handle?: string; avatarUrl?: string }; line?: string; own?: boolean; gameKey?: string; theme?: object; copy?: Record<string, string>; onChange?(cover: TitleCover | null): void }): { el: HTMLElement; reload(): Promise<void>; destroy(): void; readonly cover: TitleCover | null };
    /** The EDIT COVER sheet (GDD 17.2): a large preview, the game's grid, tap to preview, SAVE writes the pick, Cancel restores. */
    openEditor(opts?: { personaKey?: string; profile?: { handle?: string; avatarUrl?: string }; line?: string; current?: TitleCover | null; gameKey?: string; theme?: object; copy?: Record<string, string>; host?: HTMLElement; onChange?(cover: TitleCover | null): void; onClose?(): void }): { el: HTMLElement; close(): void; save(): Promise<void> };
    mountPicker(el: HTMLElement, opts?: { personaKey?: string; gameKey?: string; theme?: object; copy?: Record<string, string>; onChange?(cover: TitleCover | null): void }): { el: HTMLElement; reload(): Promise<void>; destroy(): void; readonly current: string | null };
  };

  Clips: {
    /** False unless the config names a transport. Every call below is then inert. */
    readonly enabled: boolean;
    track(eventName: string, meta?: Record<string, unknown>): void;
    /** The standard clip: 5.0 s, the moment at second 3.0 (3 s before the call, 2 s after). */
    clipMoment(eventName: string, meta?: Record<string, unknown>): void;
    /** Your own window: `start` is negative for "began this many seconds ago"; `duration` in seconds. */
    clipMoment(eventName: string, start: number, duration: number, meta?: Record<string, unknown>): void;
    flush(): Promise<{ status: ClipFlushStatus }>;
    /** The signed-in member's answer for this game: 'unknown' until they are asked, and always for a guest. Kept per member
     * (personaKey): one member's yes is never another's. Nothing is recorded before 'yes'. */
    readonly consent: 'unknown' | 'yes' | 'no';
    /** True once the player said yes (and has not turned it off). */
    readonly recordingAllowed: boolean;
    /** Ask the signed-in member once with the GameKlipz card (once per member). Answered already: resolves at once; a guest: false. */
    askConsent(): Promise<boolean>;
    /** True while the browser recorder keeps footage: clipsRecord + clipsCanvas in init, the signed-in member's yes, and a browser
     * that can record the canvas. False for a guest, before the yes, after a no, and when the game did not turn the recorder on. */
    readonly recording: boolean;
    /** The signed-in member's answer (e.g. your settings switch): kept for that member, and reported to the game center for them.
     * With no member signed in nothing is kept (guests are never recorded). Same call as com.tygazen TygaZen.Clips.SetRecording. */
    setRecording(on: boolean): typeof TygaZen;
  };

  NOT_LIVE: typeof NOT_LIVE;
};

export declare const BODY_KINDS: readonly BodyKind[];
export declare const FACE_2D: 'face2d';
export declare const VOXEL: 'voxel';
export declare const DEFAULT_BODY: Readonly<BodyPicks>;
export declare function isBodyKind(id: string): id is BodyKindId;

export default TygaZen;

/** A title's own look as the hub serves it (UI GDD 12.3, 0.36.0): on Title.config, the wishlist tree read and the founders wall read. */
export interface TitleTheme {
  colors?: Partial<Record<'page' | 'card' | 'cardLine' | 'ink' | 'heading' | 'muted' | 'accent' | 'accentInk' | 'secondary' | 'secondaryInk' | 'field' | 'fieldInk' | 'fieldLine' | 'error' | 'danger' | 'dangerInk' | 'info' | 'shadow' | 'youRow' | 'youRowInk', string>>;
  /** buttonRadius -1 = a full pill. */
  shape?: { radius?: number; buttonRadius?: number; stroke?: number; shadowOffset?: number; gloss?: boolean };
  /** A url (our CDN) is loaded into the page on web under a private alias (font-display swap); if it fails the family name falls through to the page's own face, else the view's fallbacks. A family without one is the page's to load. */
  type?: { display?: { family: string; url?: string }; body?: { family: string; url?: string }; pixel?: { family: string; url?: string };
    /** GDD 12.3 (15 Dec): the heading lines' and the pill labels' own faces; unset, each keeps the face it draws in today. */
    heading?: { family: string; url?: string }; button?: { family: string; url?: string };
    floors?: { phone?: number; tablet?: number; desktop?: number }; upperHeadings?: boolean; textShadow?: boolean | TextShadowToken; bold?: BoldTokens };
  background?: { kind: 'saucer' | 'plain' | 'image'; imageUrl?: string };
  wishlist?: { palette?: Partial<Record<'root' | 'branch' | 'content' | 'supporter' | 'dream' | 'link' | 'node' | 'nodeInk' | 'nodeText', string>>; saucer?: { plate?: string; glow?: string } };
  founders?: { badge?: { fill?: string; rim?: string; ink?: string } };
  builder?: { frames?: Partial<Record<'avatarFrame' | 'profileCard' | 'panelFrame', { url: string; border?: number[]; window?: number[] }>> };
}

/** Founders.mount theme (every key optional; the default is Cropsicles' look). The page's theme wins over the title's served one (0.36.0). */
export interface FoundersTheme {
  bg: string; background: string; panel: string; line: string; card: string; cardLine: string;
  text: string; dim: string; accent: string; accent2: string;
  badgeFill: string; badgeRim: string; badgeInk: string;
  fontDisplay: string; fontBody: string; fontPixel: string; radius: string;
}
export interface FoundersWallOptions extends KeyNavOptions {
  titleName?: string;
  /** What the title calls a founder (default 'Founder'). */
  noun?: string;
  theme?: Partial<FoundersTheme> & TypeTokenKeys & PageFonts;
  /** Override any line: kicker, title, sub, one, many, recruiter, since, more, retry, offline, unreadable, empty, cta, ctaNote, closed,
   * and the self-loading list's rows: loadingMore ('Loading more'), moreFailed ('More could not be loaded.'), end ("That's everyone so far."). */
  copy?: Partial<Record<'kicker' | 'title' | 'sub' | 'one' | 'many' | 'recruiter' | 'since' | 'more' | 'retry' | 'offline' | 'unreadable' | 'empty' | 'cta' | 'ctaNote' | 'closed' | 'loadingMore' | 'moreFailed' | 'end', string>>;
  /** Default true (FEAT-2026-1230-0043): the next founders are read when the window is within 1.5 screens of the last card; a
   * slim loading row while the read is out, a Retry row when it fails, an end line under the last founder, no pager plate.
   * Keyboard users keep a Show more button in the Tab order, out of sight until it has focus. false: the Show more pill. */
  autoLoad?: boolean;
  /** The call to action's link; omitted = no call to action. It closes at opts.launchedAt if given, else Title.config foundersCloseAt (else launchedAt), checked at mount. */
  wishlistUrl?: string;
  limit?: number;
  /** 'include' shows the hub's test founders (a staging page). */
  test?: 'include' | 'exclude';
  /** ISO, when the founder window closes; omitted = Title.config foundersCloseAt, else launchedAt. */
  launchedAt?: string | null;
  flagUrl?: (countryCode: string) => string;
  locale?: string;
  onCard?: (card: HTMLElement, row: unknown) => void;
}

export interface WishlistViewOptions extends KeyNavOptions {
  titleName?: string;
  /** What the title calls a wishlister (default 'Supporter'; Cropsicles: 'Harvester'). */
  noun?: string;
  /** Palette (bg: three stops; root, branch, content, harvester, dream), panels, fonts (fontBody, fontPixel, fontDisplay for the headings; or type.X.family, see PageFonts), background: 'saucer' | 'plain' | 'image' (with backgroundImage). Wins over the title's served theme (0.36.0). */
  theme?: Record<string, unknown> & PageFonts;
  /** Override any line of copy (strings, or functions where the default is one). */
  copy?: Record<string, unknown>;
  /** A signed-in Tygazen: no email field, one tap mails the member's own address. */
  personaKey?: string;
  /** Default: read from location.search (?ref=, ?confirm=1&id=, ?confirm=invalid|expired). */
  ref?: string | null; confirm?: string | null; id?: string | null;
  /** Sent with the signup (e.g. 'steam'). */
  source?: string;
  onSignup?: (result: unknown) => void;
  reducedMotion?: boolean;
  /** false: a title with no milestones. Hides only the milestone bar and its reward line ("Next: ..." / "All milestones
   * unlocked!"); the supporters count and the supporters row stay. Default true. */
  milestones?: boolean;
  /** Default true (FEAT-2026-1230-0043): a people list (a node's supporters, See all's whole list) reads its next batch when it
   * is scrolled within 1.5 of its heights of the end, while the tree read's paging.hasMore is true (no paging, an older hub: the end); a slim loading row, a Retry
   * row, an end line, no pager plate (keyboard users keep a Show more button, out of sight until focused). false: a served
   * cursor draws a Show more pill. Copy: peopleLoading, peopleFailed, peopleEnd, peopleShowMore. A failed tree read
   * (FEAT-2026-1230-0046) never draws a count of 0: the last answered count and tree stay with a stale note (copy stale) and
   * Retry; with none, the count steps aside for the reason (unreadable, or offline) and Retry (copy retry). */
  autoLoad?: boolean;
}

/** A cover of a title's catalogue (hub PUT /api/v1/title/covers): 6:1 images at 768 / 1344 / 2688 wide. */
export interface TitleCover {
  id: string;
  tag?: string | null;
  urls: { '768'?: string; '1344'?: string; '2688'?: string };
  /** On the profile read only: */
  titleSlug?: string;
  isDefault?: boolean;
}
