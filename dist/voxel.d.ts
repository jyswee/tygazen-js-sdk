/**
 * '@tygaria/tygazen/voxel' (and '@tygaria/tygazen/voxel/browser', one file for a page with no
 * bundler): the Tygazen 3D voxel body. blender's builder vendored unchanged
 * (src/avatar/voxel/VENDORED.json), so the body built here is the body morph.tygazen.com bakes.
 * three.js is YOUR dependency: pass THREE (and a GLTFLoader) in. Nothing here calls the hub.
 *
 * Lives in dist/ beside tygazen.d.ts, which declares the face types it builds on.
 */
import type { PixelConfig, PartValue, BodyKind, BodyKindId, BodyPicks, MountOptions, FaceBuilder, WizardBuilder, WizardStep } from './tygazen.js';
export type { BodyKind, BodyKindId, BodyPicks, WizardBuilder, WizardStep };

/**
 * blender's PINNED face recipe: a {@link PixelConfig} with EVERY part named (null = off) and every
 * colour slot named by its DiceBear option name (skinColor, hairColor, ...; the beard is drawn in
 * hairColor and has no slot). A recipe is a valid PixelConfig.
 */
export interface FaceRecipe {
  seed: string;
  parts: { hair: PartValue; eyes: PartValue; mouth: PartValue; clothing: PartValue; beard: PartValue; glasses: PartValue; hat: PartValue; accessories: PartValue };
  colors: { skinColor: string; hairColor: string; eyesColor: string; mouthColor: string; clothingColor: string; glassesColor: string; hatColor: string; accessoriesColor: string };
}

/** One voxel: [ix, iy, iz, '#rrggbb', boneName]. Blender axes: front -Y, up +Z, character left +X. */
export type Voxel = [number, number, number, string, string];
export interface VoxelCap { center: [number, number, number]; size: [number, number, number]; colour: string; bone: string; name: string }

/** blender's buildWith output, unchanged. */
export interface VoxelModel {
  voxels: Voxel[];
  caps: VoxelCap[];
  joints: Record<string, { head: [number, number, number]; len: number }>;
  /** Metres per voxel. */
  voxel_m: number;
  meta: {
    colours: { skin: string; shirt: string; hair: string | null; pants: string; shoe: string; sole: string; accent: string };
    citizenId: string;
    idTag: 'qr' | 'pixel';
    restyledLenses: number;
    hipsZ: number;
    source: string;
    hipsBone: string;
    longHair: boolean;
    headwear: string[];
    recipe: Record<string, unknown>;
  };
}

export interface BodyOptions {
  /** The rig GLB address; default RIG_URL (the CDN copy). */
  rigUrl?: string;
  /** three's GLTFLoader class (three/addons/loaders/GLTFLoader.js). Defaults to THREE.GLTFLoader if your build attaches one. */
  GLTFLoader?: new () => { loadAsync(url: string): Promise<any> };
  /** An already-loaded rig GLTF ({scene, animations}); skips the fetch. Each body needs its own copy. */
  gltf?: any;
}

/** A body on the shared rig, typed loosely so this package does not depend on three's types. */
export interface VoxelBody {
  /** The rig's scene: add it to yours. */
  root: any;
  skeleton: any;
  /** The SkinnedMesh carrying the voxel geometry. */
  mesh: any;
  /** Call mixer.update(dt) each frame. */
  mixer: any;
  /** The looping "Idle" action, or null if the rig has no Idle clip. */
  action: any;
  clips: any[];
  model: VoxelModel;
  /** Rebuild the mesh in place for a new face and/or picks; returns the new model. */
  dress(config: PixelConfig | FaceRecipe, picks?: BodyPicks): VoxelModel;
}

export interface CustomiserOptions {
  /** The face to open on ({seed, parts, colors}). */
  pixel?: PixelConfig;
  /** The voxel picks to open on. */
  body3d?: BodyPicks;
  /** Every pick. Rebuild your own mesh here (voxelModel / VoxelBody.dress). */
  onChange?(pixel: PixelConfig, body3d: BodyPicks): void;
  /** Show the Back ID (QR code | Pixel tag) row on the Body 3D tab. */
  backId?: boolean;
}
export interface Customiser {
  readonly state: { pixel: PixelConfig; body3d: BodyPicks };
  /** blender's recipe for the current state: { options (DiceBear), ...body3d }. */
  recipe(): Record<string, unknown>;
  select(tab: 'skin' | 'hair' | 'eyes' | 'mouth' | 'clothing' | 'hat' | 'glasses' | 'beard' | 'accessories' | 'body'): void;
  /** Resolves once a remount for a stale sole (a new shoe after a sole pick) has finished. A remount waits for a
   *  press held inside the editor to be released (0.26.1), so this resolves after the release. */
  settled(): Promise<void>;
}

export declare const BODY_KINDS: readonly BodyKind[];
export declare const FACE_2D: 'face2d';
export declare const VOXEL: 'voxel';
export declare function isBodyKind(id: string): id is BodyKindId;
/** The picks a voxel body starts on: { idTag: 'qr' }. */
export declare const DEFAULT_BODY: Readonly<BodyPicks>;
/** The pants / shoe / accent palettes a body step offers ('#rrggbb'). */
export declare const BODY_PALETTES: { readonly pants: readonly string[]; readonly shoe: readonly string[]; readonly accent: readonly string[] };
/** The shared rig GLB on the CDN (733,752 bytes); body() loads it unless you pass rigUrl. */
export declare const RIG_URL: string;
/** md5 of the GLB at RIG_URL. */
export declare const RIG_MD5: string;
/** A face config as blender's pinned recipe (the face the SDK draws, every part and colour named). */
export declare function recipeOf(config: PixelConfig): FaceRecipe;
/** A recipe back as the SDK's face config, the shape the hub stores. */
export declare function configOf(recipe: FaceRecipe | PixelConfig): PixelConfig;
/** The voxel body of a face and picks: exactly blender's buildWith (and morph's body baker). */
export declare function voxelModel(config: PixelConfig | FaceRecipe, picks?: BodyPicks): VoxelModel;
/** THE SOLE RULE: the shoe in CIE Lab at L* x 0.65 with a* and b* kept, never below L* 18.5. */
export declare function soleOf(shoe: string): string;
/** One pick as new picks. Choosing a shoe drops the sole, so the sole follows the shoe again. */
export declare function chooseBody(picks: BodyPicks, key: keyof BodyPicks, value: string): BodyPicks;
/** The citizen id the back's QR carries, stable per seed. */
export declare function citizenId(seed: string): string;
/** A voxel model as ONE skinned BufferGeometry for a skeleton's bones (every vertex on one bone, weight 1). */
export declare function skinnedGeometry(THREE: any, model: VoxelModel, bones: any[]): any;
/**
 * A Tygazen's body of a kind on the shared rig, playing "Idle". Resolves {} for a kind with no
 * 3D body ('face2d').
 */
export declare function body(THREE: any, config: PixelConfig | FaceRecipe, kind?: BodyKindId | string, picks?: BodyPicks, opts?: BodyOptions): Promise<VoxelBody | {}>;
/** The sole rule as a filter over successive picks (what mountCustomiser applies to onChange). */
export declare function soleFollowsShoe(initial?: BodyPicks): { next(body3d: BodyPicks): BodyPicks; fix(body3d: BodyPicks): BodyPicks };
/**
 * blender's look editor (face tabs, Body 3D palettes, Back ID) in `host`, with the sole rule
 * applied to onChange, state and recipe(), and to the editor's own Body tab (a new shoe after a
 * sole pick remounts the editor on the corrected picks, same face and tab). Styled by the host
 * page's --ctl, --fg, --edge, --accent and --dim CSS variables.
 */
export declare function mountCustomiser(host: HTMLElement, opts?: CustomiserOptions): Promise<Customiser>;

// ---- 0.24.0: parity with the Godot SDK's avatar editor (v0.26.0) -----------------------------------

/** The morph's timing (seconds) and shape, the Godot SDK's morph_reveal.gd constants. */
export declare const REVEAL: Readonly<{ T_YOU: 0.8; T_DEPTH_END: 3.0; T_SWAP: 3.15; T_WAVE: 3.2; FLIGHT: 0.3; POP_VOX: 2.5; SWING_DEG: 35; BIRTH_GAP: 0.02 }>;
export type RevealPhase = 'you' | 'cubes' | 'body';
/** Which part shows at time s: the flat face, the cubes, or the rigged body. */
export declare function revealPhase(s: number): RevealPhase;
/** The body's turn at time s in degrees (0 = facing the camera; 35 at the three-quarter). */
export declare function revealYaw(s: number): number;
/** The reveal's pure timeline: where cube i (model.voxels[i]) is at time s, in voxel units (its centre). */
export declare function revealTimeline(model: VoxelModel, front?: number): {
  voxels: Voxel[]; front: number; zTop: number; zBottom: number; duration: number;
  isFaceCell(v: Voxel): boolean;
  startOf(i: number): number;
  cubeAt(i: number, s: number): { show: boolean; at: [number, number, number] };
  phase(s: number): RevealPhase;
  yawAt(s: number): number;
};

export interface RevealOptions {
  /** true: no animation, straight to the body waving. Default: the page's prefers-reduced-motion. */
  reducedMotion?: boolean;
  /** true: run on requestAnimationFrame. Default false: call update(dt) from your render loop. */
  drive?: boolean;
  /** Turn the body yourself (degrees). Default: rotates `turn` (or the body's root) about Y. */
  onTurn?(yawDeg: number): void;
  /** The Object3D the default turn rotates (default: the body's root). */
  turn?: any;
  /** Replace the default wave (the rig's "Wave" clip once, then "Idle"). */
  onWave?(): void;
  /** Where the cubes go (default: the body mesh's parent, so cells and body share one frame). */
  parent?: any;
  /** Leave the reveal's (hidden) objects in the scene after the end instead of disposing them. */
  keep?: boolean;
  /** Body picks, used only when the body you pass carries no model. */
  picks?: BodyPicks;
}
export interface Reveal {
  /** Resolves when the body is showing and waving (or the reveal was skipped / disposed). */
  readonly finished: Promise<void>;
  readonly t: number;
  readonly phase: RevealPhase;
  readonly done: boolean;
  /** The reveal's own objects: a Group holding the face quad and the cubes (one InstancedMesh). */
  readonly group: any; readonly face: any; readonly cubes: any;
  readonly timeline: ReturnType<typeof revealTimeline>;
  /** Advance by dt seconds; call it each frame next to body.mixer.update(dt). */
  update(dt: number): Reveal;
  /** Show frame s without playing (a still). */
  seek(s: number): Reveal;
  /** Jump to the end: the body shows, faces the camera, and waves. */
  skip(): Reveal;
  /** Stop and remove the reveal, leaving the body visible. */
  dispose(): void;
}
/**
 * THE MORPH: the flat 2D face becomes the 3D Tygazen (3.2 s): the face's own cells become cubes,
 * every body cell flies from the face plane to its place, the cubes swap for the rigged body in
 * the same cells, and it turns back and waves, then idles. `b` is a body() result.
 */
export declare function morphReveal(THREE: any, config: PixelConfig | FaceRecipe, b: VoxelBody | { model?: VoxelModel; mesh?: any; root?: any }, opts?: RevealOptions): Reveal;

/** The look kept on this device, the Godot SDK's look.json. */
export interface Look {
  recipe: FaceRecipe;
  /** The same face as the hub's {seed, parts, colors}. */
  config: PixelConfig;
  kind: BodyKindId;
  /** Picks per body kind. */
  bodies: Partial<Record<string, BodyPicks>>;
  /** The voxel picks (bodies.voxel). */
  body: BodyPicks;
}
export interface LookStorageOptions {
  /** Default: localStorage. Anything with getItem/setItem/removeItem. */
  storage?: { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };
  /** Default LOOK_KEY ('tygazen.look'). */
  key?: string;
}
/** localStorage key of the kept look: 'tygazen.look'. */
export declare const LOOK_KEY: 'tygazen.look';
export declare const LOOK_VERSION: 1;
/** Keep the look on this device. Give a recipe or a config (pinned for you). False when storage refused. */
export declare function saveLook(look: { recipe?: FaceRecipe; config?: PixelConfig; kind?: BodyKindId | string; bodies?: Record<string, BodyPicks>; body?: BodyPicks }, opts?: LookStorageOptions): boolean;
/** The kept look, or null (none, storage unavailable, or not a look). */
export declare function loadLook(opts?: LookStorageOptions): Look | null;
/** Forget the kept look. False only when storage refused. */
export declare function forgetLook(opts?: LookStorageOptions): boolean;

/** The game center's baked body for a member (avatar.body3d in the avatar read). */
export interface BakedBody3d { url: string; contentHash: string; [k: string]: unknown }
export interface MemberBodyOptions extends BodyOptions {
  /** A configured three DRACOLoader; without one a Draco GLB is refused with a reason. */
  dracoLoader?: any;
  /** Default globalThis.fetch. */
  fetch?: (url: string, init?: any) => Promise<{ ok: boolean; status: number; arrayBuffer(): Promise<ArrayBuffer> }>;
  /** Keep fetched bytes for the page's lifetime, keyed by contentHash (default true). */
  cache?: boolean;
  /** Picks for a body built live from the face (default { idTag: 'qr' }). */
  picks?: BodyPicks;
  /** false: never build the body live from the face. */
  live?: boolean;
}
/** A playable body: the rig scene playing Idle. A live body (from: 'live') is a full VoxelBody. */
export interface PlayableBody { root: any; skeleton: any; mesh: any; mixer: any; action: any; clips: any[] }
export type MemberBodyResult =
  | { ok: true; body: PlayableBody | VoxelBody; from: 'net' | 'cache' | 'live'; error?: string }
  | { ok: false; error: string; from: '' | 'net' };
/**
 * Another member's body: their baked GLB (sha256-checked against contentHash), else their body
 * built live from their face config on the shared rig.
 */
export declare function memberBody(THREE: any, avatar: { config?: { pixel?: PixelConfig }; body3d?: BakedBody3d; pixel?: PixelConfig } | PixelConfig | BakedBody3d | null, opts?: MemberBodyOptions): Promise<MemberBodyResult>;
/** Drop the page's kept bytes of baked bodies (all, or one contentHash). */
export declare function forgetBakedBodies(contentHash?: string): void;

// ---- the sign-up wizard's 3D steps (0.25.0) ----------------------------------------------------------------
/** Unity's WizardStep names, as the web wizard walks them. */
export declare const STEPS: Readonly<{ Customise: 'Customise'; Body: 'Body'; Handle: 'Handle'; Reveal: 'Reveal'; Done: 'Done' }>;
/** The 3D preview's framing and turntable, Unity's BodyPreview (= the Godot wizard's _body_view). */
export declare const STAGE: Readonly<{ FOV: 30; EYE: readonly [0, 0.95, 4.2]; AT: readonly [0, 0.8, 0]; SPIN_DEG_S: 18; DRAG_DEG_PX: 0.6; REST_S: 2; FILL: 0.91; LIFT: 0.04; CUBE_FILL: 0.94 }>;
/** The 3D steps as a pure state machine (Unity's WizardController verbs), no DOM. */
export declare function bodyStepsController(opts?: { bodyKind?: BodyKindId; body?: BodyPicks }): {
  readonly step: WizardStep; readonly steps: WizardStep[]; readonly bodyKind: BodyKindId; readonly is3D: boolean;
  readonly bodyPicks: BodyPicks; bodies: Record<string, BodyPicks>;
  on(fn: (s: unknown) => void): void; setBodyKind(id: string): void; chooseBody(key: keyof BodyPicks, value: string): void;
  setBodyPicks(picks: BodyPicks): void; restoreLook(kind: string, voxel?: BodyPicks): void;
  customiseNext(): void; bodyNext(): void; claimed(opts?: { viaCode?: boolean }): void; revealDone(): void; back(): void;
};
/**
 * What `TygaZen.Signup.mount(el, { voxel })` calls; a game does not call it itself. Pass this module
 * as `voxel` and mount answers a {@link WizardBuilder}.
 */
export declare function signupSteps(el: Element, opts: MountOptions, mount2D: (el: Element, opts: MountOptions) => Promise<FaceBuilder>): Promise<WizardBuilder>;
