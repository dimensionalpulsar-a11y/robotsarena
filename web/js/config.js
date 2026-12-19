// IRONBLOOD — game configuration: roster, stages, move frame data.

export const GAME_TITLE = 'IRONBLOOD';
export const TAGLINE = 'CHAMPIONS NEVER DIE';

export const ROSTER = [
  {
    id: 't800', name: 'T800', company: 'Cyberdyne Systems', title: 'Cyberdyne Systems · Striker Equilibrado', gender: 'robot',
    desc: 'Chasis de titanio balanceado: boxeo rápido, ráfagas Fist Fight y patadas de largo alcance.',
    accent: '#00d4ff', specials: ['Fist Barrage', 'Lead Uppercut'], speed: 1.02, power: 1.05, jump: 0.90, punchRange: 0.98, kickRange: 1.24, health: 105,
  },
  {
    id: 'atlas', name: 'ATLAS', company: 'Boston Dynamics', title: 'Boston Dynamics · Hidráulico de Salto', gender: 'robot',
    desc: 'Gran salto hidráulico, cabezazo de impacto, Chapa-Giratoria y derribo Double Leg.',
    accent: '#3b82f6', specials: ['Headbutt', 'Double Leg'], speed: 0.86, power: 1.18, jump: 1.26, punchRange: 0.96, kickRange: 1.26, health: 115,
  },
  {
    id: 'tesla', name: 'TESLA', company: 'Tesla Optimus', title: 'Tesla Optimus · Velocidad & Precisión', gender: 'robot',
    desc: 'Unidad veloz con ráfagas al cuerpo, codos precisos y entrada explosiva Single Leg.',
    accent: '#f59e0b', specials: ['Body Flurry', 'Single Leg'], speed: 1.22, power: 0.92, jump: 0.95, punchRange: 1.22, kickRange: 0.96, health: 95,
  },
  {
    id: 'agility', name: 'AGILITY', company: 'Agility Robotics', title: 'Agility Robotics · Acróbata Capoeira', gender: 'robot',
    desc: 'El más ágil de la arena: Martelo, Chapa-Giratoria y Hurricane Kick giratorio.',
    accent: '#10b981', specials: ['Chapa-Giratoria', 'Hurricane Kick'], speed: 1.28, power: 0.88, jump: 1.34, punchRange: 1.00, kickRange: 1.06, health: 92,
  },
  {
    id: 'xpen', name: 'XPEN IRON', company: 'XPENG Robotics', title: 'XPENG Robotics · Blindaje Pesado', gender: 'robot',
    desc: 'Tanque blindado de largo alcance en puños, cabezazo frontal y derribo Double Leg.',
    accent: '#ef4444', specials: ['Headbutt', 'Double Leg'], speed: 0.82, power: 1.26, jump: 0.80, punchRange: 1.26, kickRange: 0.94, health: 125,
  },
  {
    id: 'mecha', name: 'MECHA', company: 'Titan Heavy Ind.', title: 'Titan Heavy Ind. · Juggernaut MK-IV', gender: 'robot',
    desc: 'Coloso de blindaje rojo con gancho pesado de largo alcance y derribo Double Leg.',
    accent: '#dc2626', specials: ['Titan Hook', 'Double Leg'], speed: 0.78, power: 1.32, jump: 0.78, punchRange: 1.36, kickRange: 0.90, health: 135,
  },
];

export const STAGES = [
  {
    id: 'canary_wharf', name: 'CANARY WHARF',
    hdri: 'assets/env/canary_wharf_2k.hdr',
    floor: 'asphalt_02', floorRepeat: 4, envIntensity: 0.65, bgIntensity: 0.55,
    fog: 0x0d1420, fogDensity: 0.036,
    key: { color: 0xd8ebff, intensity: 2.9, pos: [3.2, 5, 3.5] },
    rim: { color: 0x38bdf8, intensity: 1.3, pos: [-5, 2.5, -3.2] },
    fill: { color: 0x2a3b52, intensity: 0.85, pos: [0, 3, -5] },
    props: 'metro',
  },
  {
    id: 'docklands', name: 'DOCKLANDS',
    hdri: 'assets/env/docklands_2k.hdr',
    floor: 'concrete_floor_02', floorRepeat: 5, envIntensity: 0.72, bgIntensity: 0.62,
    fog: 0x11161d, fogDensity: 0.038,
    key: { color: 0xfff0dd, intensity: 3.0, pos: [-3.2, 5, 3.2] },
    rim: { color: 0x60a5fa, intensity: 1.2, pos: [5, 2.4, -3.2] },
    fill: { color: 0x303c4a, intensity: 0.85, pos: [0, 3, -5] },
    props: 'pit',
  },
  {
    id: 'hangar', name: 'HANGAR INTERIOR',
    hdri: 'assets/env/hangar_2k.hdr',
    floor: 'concrete_floor_02', floorRepeat: 5, envIntensity: 0.65, bgIntensity: 0.55,
    fog: 0x121418, fogDensity: 0.035,
    key: { color: 0xe6f2ff, intensity: 3.0, pos: [0, 5.5, 3.5] },
    rim: { color: 0x33ffcc, intensity: 1.2, pos: [4.8, 2.5, -3] },
    fill: { color: 0x2c3440, intensity: 0.9, pos: [-4, 3, -4] },
    props: 'metro',
  },
  {
    id: 'industrial', name: 'PIPEWORKS',
    hdri: 'assets/env/industrial_2k.hdr',
    floor: 'asphalt_02', floorRepeat: 4, envIntensity: 0.75, bgIntensity: 0.65,
    fog: 0x18130e, fogDensity: 0.038,
    key: { color: 0xffddb8, intensity: 3.0, pos: [3.5, 4.8, 3.2] },
    rim: { color: 0xff7733, intensity: 1.35, pos: [-5, 2.4, -3.4] },
    fill: { color: 0x3a2d24, intensity: 0.85, pos: [0, 3, -5] },
    props: 'pit',
  },
  {
    id: 'rogland_night', name: 'ROGLAND NIGHT',
    hdri: 'assets/env/rogland_night_2k.hdr',
    floor: 'cobblestone_floor_08', floorRepeat: 5, envIntensity: 0.95, bgIntensity: 0.85,
    fog: 0x090d16, fogDensity: 0.042,
    key: { color: 0xcfe0ff, intensity: 2.8, pos: [2.8, 5, 3.5] },
    rim: { color: 0x818cf8, intensity: 1.35, pos: [-4.6, 2.5, -3.2] },
    fill: { color: 0x222c44, intensity: 0.85, pos: [0, 3, -5] },
    props: 'court',
  },
  {
    id: 'valley', name: 'DESOLATION VALLEY',
    hdri: 'assets/env/valley_2k.hdr',
    floor: 'cobblestone_floor_08', floorRepeat: 5, envIntensity: 0.70, bgIntensity: 0.60,
    fog: 0x181312, fogDensity: 0.036,
    key: { color: 0xffe4c4, intensity: 3.0, pos: [-3.4, 4.8, 3.4] },
    rim: { color: 0xf59e0b, intensity: 1.25, pos: [4.8, 2.5, -3] },
    fill: { color: 0x3a2d28, intensity: 0.8, pos: [0, 3, -5] },
    props: 'court',
  },
];

// Shared frame data. Times in seconds (real time, after timeScale).
// height: mid | low | overhead. Every move whiffs/connects once per activation.
export const MOVES = {
  jab: { anim: 'jab', total: 0.42, startup: 0.10, active: 0.12, dmg: 6, range: 1.02, height: 'mid', push: 0.22, hitAnim: 'hit_head', hitstun: 0.34, blockstun: 0.18, shake: 0.10, spark: 'small', sfx: 'punch1', lunge: 0.35 },
  cross: { anim: 'cross', total: 0.55, startup: 0.16, active: 0.12, dmg: 10, range: 1.1, height: 'mid', push: 0.35, hitAnim: 'hit_head', hitstun: 0.42, blockstun: 0.24, shake: 0.22, spark: 'med', sfx: 'punch2', lunge: 0.5 },
  hook: { anim: 'hook', total: 0.62, startup: 0.20, active: 0.12, dmg: 12, range: 1.05, height: 'mid', push: 0.45, hitAnim: 'hit_head', hitstun: 0.5, blockstun: 0.26, shake: 0.3, spark: 'med', sfx: 'punch2', lunge: 0.55 },
  kick_front: { anim: 'kick_front', total: 0.52, startup: 0.15, active: 0.12, dmg: 9, range: 1.3, height: 'mid', push: 0.5, hitAnim: 'hit_body', hitstun: 0.4, blockstun: 0.22, shake: 0.18, spark: 'small', sfx: 'kick1', lunge: 0.4 },
  kick_round: { anim: 'kick_round', total: 0.72, startup: 0.26, active: 0.14, dmg: 15, range: 1.5, height: 'mid', push: 0.75, hitAnim: 'hit_head', hitstun: 0.55, blockstun: 0.3, shake: 0.42, spark: 'big', sfx: 'kick2', lunge: 0.5 },
  sweep: { anim: 'sweep', total: 0.7, startup: 0.24, active: 0.15, dmg: 11, range: 1.35, height: 'low', push: 0.2, knockdown: true, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.3, shake: 0.3, spark: 'small', sfx: 'kick1', lunge: 0.45 },
  uppercut: { anim: 'uppercut', total: 0.6, startup: 0.17, active: 0.13, dmg: 14, range: 0.95, height: 'mid', push: 0.3, launcher: true, hop: 2.3, hitAnim: 'launched', hitstun: 1.0, blockstun: 0.3, shake: 0.45, spark: 'big', sfx: 'punch3', lunge: 0.4, meterCost: 0 },
  // chain & MMA strikes (elbows, hooks, knees, kicks)
  jab_cross: { anim: 'jab_cross', total: 0.56, startup: 0.14, active: 0.16, dmg: 11, range: 1.12, height: 'mid', push: 0.35, hitAnim: 'hit_head', hitstun: 0.44, blockstun: 0.24, shake: 0.22, spark: 'med', sfx: 'punch2', lunge: 0.55 },
  rear_hook: { anim: 'rear_hook', total: 0.62, startup: 0.19, active: 0.13, dmg: 13, range: 1.10, height: 'mid', push: 0.50, hitAnim: 'hit_head', hitstun: 0.52, blockstun: 0.28, shake: 0.32, spark: 'big', sfx: 'punch3', lunge: 0.55 },
  body_uppercut: { anim: 'body_uppercut', total: 0.58, startup: 0.17, active: 0.13, dmg: 12, range: 1.02, height: 'mid', push: 0.30, hitAnim: 'hit_body', hitstun: 0.50, blockstun: 0.25, shake: 0.28, spark: 'med', sfx: 'punch2', lunge: 0.50 },
  rear_elbow: { anim: 'rear_elbow', total: 0.54, startup: 0.16, active: 0.13, dmg: 12, range: 1.05, height: 'mid', push: 0.42, hitAnim: 'hit_head', hitstun: 0.48, blockstun: 0.25, shake: 0.28, spark: 'med', sfx: 'punch3', lunge: 0.55 },
  teep: { anim: 'teep', total: 0.50, startup: 0.14, active: 0.13, dmg: 8, range: 1.42, height: 'mid', push: 0.90, hitAnim: 'hit_body', hitstun: 0.44, blockstun: 0.24, shake: 0.22, spark: 'small', sfx: 'kick1', lunge: 0.35 },
  low_kick: { anim: 'low_kick', total: 0.56, startup: 0.17, active: 0.14, dmg: 12, range: 1.38, height: 'low', push: 0.35, hitAnim: 'hit_body', hitstun: 0.48, blockstun: 0.24, shake: 0.26, spark: 'med', sfx: 'kick1', lunge: 0.45 },
  body_kick: { anim: 'body_kick', total: 0.62, startup: 0.20, active: 0.14, dmg: 14, range: 1.42, height: 'mid', push: 0.65, hitAnim: 'hit_body', hitstun: 0.52, blockstun: 0.28, shake: 0.32, spark: 'med', sfx: 'kick2', lunge: 0.45 },
  knee: { anim: 'knee', total: 0.54, startup: 0.16, active: 0.13, dmg: 14, range: 1.15, height: 'mid', push: 0.45, hitAnim: 'hit_body', hitstun: 0.54, blockstun: 0.26, shake: 0.34, spark: 'big', sfx: 'kick2', lunge: 0.60 },
  clinch_knee: { anim: 'clinch_knee', total: 0.50, startup: 0.14, active: 0.14, dmg: 12, range: 1.18, height: 'mid', push: 0.38, hitAnim: 'hit_body', hitstun: 0.50, blockstun: 0.25, shake: 0.30, spark: 'med', sfx: 'kick2', lunge: 0.65 },
  single_leg: { anim: 'single_leg', total: 0.64, startup: 0.18, active: 0.20, dmg: 13, range: 1.42, height: 'low', push: 0.90, knockdown: true, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.3, shake: 0.42, spark: 'big', sfx: 'charge', dash: 3.4, lunge: 0 },
  double_leg: { anim: 'double_leg', total: 0.72, startup: 0.20, active: 0.22, dmg: 15, range: 1.38, height: 'low', push: 1.05, knockdown: true, hitAnim: 'launched', hitstun: 0.95, blockstun: 0.34, shake: 0.48, spark: 'big', sfx: 'charge', dash: 4.0, lunge: 0 },
  strike_a: { anim: 'strike_a', total: 0.5, startup: 0.15, active: 0.12, dmg: 9, range: 1.15, height: 'mid', push: 0.3, hitAnim: 'hit_head', hitstun: 0.42, blockstun: 0.24, shake: 0.2, spark: 'med', sfx: 'punch2', lunge: 0.55 },
  strike_b: { anim: 'strike_b', total: 0.54, startup: 0.16, active: 0.13, dmg: 11, range: 1.15, height: 'mid', push: 0.35, hitAnim: 'hit_body', hitstun: 0.46, blockstun: 0.24, shake: 0.26, spark: 'med', sfx: 'punch2', lunge: 0.55 },
  strike_c: { anim: 'strike_c', total: 0.62, startup: 0.2, active: 0.14, dmg: 14, range: 1.2, height: 'mid', push: 0.8, knockdown: true, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.3, shake: 0.4, spark: 'big', sfx: 'punch3', lunge: 0.6 },
  headbutt: { anim: 'headbutt', total: 0.56, startup: 0.17, active: 0.14, dmg: 14, range: 1.06, height: 'mid', push: 0.75, hitAnim: 'hit_head', hitstun: 0.62, blockstun: 0.30, shake: 0.42, spark: 'big', sfx: 'punch3', lunge: 0.65 },
  fist_barrage: { anim: 'fist_barrage', total: 0.78, startup: 0.16, active: 0.50, dmg: 15, range: 1.18, height: 'mid', push: 0.45, multihit: [0.16, 0.34, 0.52], hitAnim: 'hit_head', hitstun: 0.50, blockstun: 0.26, shake: 0.28, spark: 'med', sfx: 'punch2', lunge: 0.65 },
  flurry_body: { anim: 'flurry_body', total: 0.70, startup: 0.14, active: 0.46, dmg: 14, range: 1.14, height: 'mid', push: 0.40, multihit: [0.14, 0.31, 0.48], hitAnim: 'hit_body', hitstun: 0.48, blockstun: 0.24, shake: 0.26, spark: 'med', sfx: 'punch1', lunge: 0.60 },
  martelo: { anim: 'martelo', total: 0.56, startup: 0.16, active: 0.14, dmg: 12, range: 1.44, height: 'mid', push: 0.60, hitAnim: 'hit_head', hitstun: 0.48, blockstun: 0.24, shake: 0.30, spark: 'med', sfx: 'kick2', lunge: 0.55 },
  spin_kick: { anim: 'spin_kick', total: 0.72, startup: 0.22, active: 0.16, dmg: 16, range: 1.50, height: 'mid', push: 0.90, knockdown: true, hitAnim: 'launched', hitstun: 0.85, blockstun: 0.32, shake: 0.46, spark: 'big', sfx: 'kick2', lunge: 0.70 },
  hurricane_kick: { anim: 'hurricane_kick', total: 0.74, startup: 0.18, active: 0.26, dmg: 16, range: 1.48, height: 'overhead', push: 0.85, hop: 1.8, knockdown: true, hitAnim: 'launched', hitstun: 0.88, blockstun: 0.32, shake: 0.45, spark: 'big', sfx: 'kick2', lunge: 0.80 },
  // air attack
  air_kick: { anim: 'kick_front', total: 0.45, startup: 0.12, active: 0.2, dmg: 11, range: 1.25, height: 'overhead', push: 0.4, hitAnim: 'hit_head', hitstun: 0.45, blockstun: 0.26, shake: 0.24, spark: 'med', sfx: 'kick2', air: true },
  // ---- specials (per-character kits) ----
  fireball: { anim: 'fireball', total: 0.85, startup: 0.38, active: 0.05, dmg: 12, range: 0, height: 'mid', push: 0.6, projectile: { times: [0.38], speed: 7.5, size: 0.2 }, hitAnim: 'hit_body', hitstun: 0.5, blockstun: 0.3, chip: 3, shake: 0.2, spark: 'energy', sfx: 'fire', meterGain: 8 },
  charge: { anim: 'shoulder_charge', total: 0.75, startup: 0.22, active: 0.3, dmg: 14, range: 1.1, height: 'mid', push: 1.2, knockdown: true, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.35, chip: 3, shake: 0.5, spark: 'big', sfx: 'charge', dash: 4.2, lunge: 0 },
  // DANTE: harpoon that drags the target in ("get over here" energy)
  harpoon: { anim: 'fireball', total: 0.8, startup: 0.36, active: 0.05, dmg: 8, range: 0, height: 'mid', push: 0, projectile: { times: [0.36], speed: 9.5, size: 0.11, color: '#ffaa33', pull: true }, hitAnim: 'hit_body', hitstun: 1.1, blockstun: 0.25, chip: 2, shake: 0.25, spark: 'energy', sfx: 'fire' },
  // DANTE: vanish, reappear behind the opponent, strike
  teleport_strike: { anim: 'strike_a', total: 0.66, startup: 0.36, active: 0.12, dmg: 12, range: 1.15, height: 'mid', push: 0.9, knockdown: true, teleport: { at: 0.16, behind: 0.95 }, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.3, chip: 2, shake: 0.35, spark: 'big', sfx: 'punch3', lunge: 0 },
  // SGT. STONE: lobbed grenade with area blast
  grenade: { anim: 'overhand_throw', total: 0.9, startup: 0.42, active: 0.05, dmg: 15, range: 0, height: 'mid', push: 1.0, knockdown: true, projectile: { times: [0.42], speed: 4.4, size: 0.1, color: '#a8b868', arc: { vy: 3.4, g: 9.5 }, explode: 1.0 }, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.35, chip: 4, shake: 0.45, spark: 'big', sfx: 'fire' },
  // VALKYRIE: fast piercing energy lance
  lance: { anim: 'fireball', total: 0.8, startup: 0.36, active: 0.05, dmg: 14, range: 0, height: 'mid', push: 0.7, projectile: { times: [0.36], speed: 11, size: 0.15, color: '#55ddff' }, hitAnim: 'hit_body', hitstun: 0.55, blockstun: 0.3, chip: 4, shake: 0.25, spark: 'energy', sfx: 'fire' },
  // MAYA: three-dart volley
  darts: { anim: 'fireball', total: 0.95, startup: 0.34, active: 0.05, dmg: 4, range: 0, height: 'mid', push: 0.2, projectile: { times: [0.34, 0.47, 0.6], speed: 10, size: 0.07, color: '#ffcc44' }, hitAnim: 'hit_body', hitstun: 0.3, blockstun: 0.15, chip: 1, shake: 0.12, spark: 'small', sfx: 'whoosh' },
  // MAYA: rising flip kick launcher
  flip_kick: { anim: 'flip_jump', total: 0.7, startup: 0.2, active: 0.16, dmg: 13, range: 1.05, height: 'mid', push: 0.4, launcher: true, hop: 2.6, hitAnim: 'launched', hitstun: 1.0, blockstun: 0.3, chip: 0, shake: 0.4, spark: 'big', sfx: 'kick2', lunge: 0.4 },
  // MR. SLATE: razor coin — cheap, fast, builds big meter
  coin: { anim: 'fireball', total: 0.7, startup: 0.3, active: 0.05, dmg: 5, range: 0, height: 'mid', push: 0.25, projectile: { times: [0.3], speed: 12.5, size: 0.08, color: '#ffee88' }, hitAnim: 'hit_body', hitstun: 0.32, blockstun: 0.15, chip: 1, shake: 0.1, spark: 'small', sfx: 'whoosh', meterGain: 14 },
  // MR. SLATE: phantom sweep — teleport behind into a low sweep
  shadow_sweep: { anim: 'sweep', total: 0.74, startup: 0.4, active: 0.15, dmg: 10, range: 1.25, height: 'low', push: 0.3, knockdown: true, teleport: { at: 0.18, behind: 0.9 }, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.3, chip: 2, shake: 0.3, spark: 'med', sfx: 'kick1', lunge: 0 },
  // DOZER: slam the ground, send a shockwave along the floor
  ground_pound: { anim: 'strike_c', total: 0.85, startup: 0.4, active: 0.05, dmg: 13, range: 0, height: 'low', push: 0.8, knockdown: true, projectile: { times: [0.4], speed: 5.5, size: 0.26, color: '#ff9922', ground: true }, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.35, chip: 3, shake: 0.5, spark: 'big', sfx: 'charge' },
  // WARDEN: cryo bolt — freezes the target solid
  iceblast: { anim: 'fireball', total: 0.85, startup: 0.38, active: 0.05, dmg: 6, range: 0, height: 'mid', push: 0, projectile: { times: [0.38], speed: 7, size: 0.19, color: '#66ddff', freeze: 1.35 }, hitAnim: 'hit_body', hitstun: 0.4, blockstun: 0.3, chip: 2, shake: 0.2, spark: 'energy', sfx: 'fire' },
  // WARDEN: glacier slide — low sliding tackle
  ice_slide: { anim: 'slide_start', total: 0.75, startup: 0.2, active: 0.3, dmg: 11, range: 1.0, height: 'low', push: 1.0, knockdown: true, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.35, chip: 3, shake: 0.4, spark: 'energy', sfx: 'charge', dash: 4.6, lunge: 0 },
  // super (requires full meter, 7-9 hit high-speed customized combo per robot)
  super: { anim: 'super_combo', total: 1.85, startup: 0.14, active: 1.5, dmg: 46, range: 1.55, height: 'mid', push: 1.4, knockdown: true, hitAnim: 'launched', hitstun: 2.2, blockstun: 0.55, chip: 9, multihit: [0.14, 0.31, 0.48, 0.65, 0.82, 0.99, 1.16, 1.33], shake: 0.6, spark: 'super', sfx: 'metal', lunge: 1.4 },
};

// character-specific move kit variations covering all MMA FBX techniques + 15-hit choreographed Katas
export const KITS = {
  t800: {
    lp: 'jab', hp: 'cross', lk: 'kick_front', hk: 'kick_round', s1: 'fist_barrage', s2: 'uppercut',
    armPool: ['jab', 'cross', 'jab_cross', 'hook', 'strike_a', 'rear_elbow', 'strike_b', 'body_uppercut', 'uppercut', 'rear_hook', 'fist_barrage', 'headbutt'],
    legPool: ['kick_front', 'teep', 'low_kick', 'clinch_knee', 'martelo', 'body_kick', 'knee', 'kick_round'],
    superSeq: ['jab', 'cross', 'jab_cross', 'strike_a', 'rear_elbow', 'body_uppercut', 'hook', 'fist_barrage', 'clinch_knee', 'martelo', 'low_kick', 'body_kick', 'strike_b', 'headbutt', 'kick_round'],
  },
  atlas: {
    lp: 'hook', hp: 'strike_c', lk: 'low_kick', hk: 'kick_round', s1: 'headbutt', s2: 'double_leg',
    armPool: ['hook', 'rear_hook', 'cross', 'body_uppercut', 'rear_elbow', 'strike_b', 'strike_c', 'uppercut', 'headbutt', 'flurry_body'],
    legPool: ['clinch_knee', 'knee', 'low_kick', 'body_kick', 'teep', 'kick_front', 'spin_kick', 'kick_round', 'double_leg'],
    superSeq: ['hook', 'cross', 'rear_hook', 'headbutt', 'clinch_knee', 'knee', 'body_kick', 'strike_a', 'uppercut', 'flurry_body', 'low_kick', 'strike_b', 'spin_kick', 'kick_round', 'double_leg'],
  },
  tesla: {
    lp: 'jab', hp: 'strike_a', lk: 'teep', hk: 'body_kick', s1: 'flurry_body', s2: 'single_leg',
    armPool: ['jab', 'jab_cross', 'strike_a', 'rear_elbow', 'cross', 'hook', 'strike_b', 'body_uppercut', 'uppercut', 'flurry_body', 'fist_barrage'],
    legPool: ['teep', 'kick_front', 'low_kick', 'martelo', 'clinch_knee', 'knee', 'body_kick', 'kick_round'],
    superSeq: ['jab', 'strike_a', 'cross', 'rear_elbow', 'jab_cross', 'flurry_body', 'teep', 'martelo', 'low_kick', 'clinch_knee', 'strike_b', 'fist_barrage', 'body_uppercut', 'kick_round', 'single_leg'],
  },
  agility: {
    lp: 'jab', hp: 'strike_b', lk: 'martelo', hk: 'spin_kick', s1: 'spin_kick', s2: 'hurricane_kick',
    armPool: ['jab', 'strike_a', 'rear_elbow', 'jab_cross', 'strike_b', 'hook', 'uppercut', 'fist_barrage'],
    legPool: ['kick_front', 'teep', 'low_kick', 'martelo', 'clinch_knee', 'knee', 'body_kick', 'spin_kick', 'hurricane_kick', 'kick_round', 'single_leg'],
    superSeq: ['jab', 'kick_front', 'martelo', 'low_kick', 'clinch_knee', 'teep', 'strike_a', 'rear_elbow', 'spin_kick', 'strike_b', 'knee', 'hurricane_kick', 'uppercut', 'kick_round', 'single_leg'],
  },
  xpen: {
    lp: 'cross', hp: 'rear_hook', lk: 'clinch_knee', hk: 'body_kick', s1: 'headbutt', s2: 'double_leg',
    armPool: ['cross', 'hook', 'rear_hook', 'body_uppercut', 'strike_a', 'rear_elbow', 'strike_b', 'strike_c', 'uppercut', 'headbutt', 'flurry_body'],
    legPool: ['clinch_knee', 'knee', 'low_kick', 'body_kick', 'spin_kick', 'kick_round', 'teep', 'kick_front'],
    superSeq: ['cross', 'hook', 'rear_hook', 'headbutt', 'body_uppercut', 'strike_a', 'clinch_knee', 'flurry_body', 'strike_b', 'rear_elbow', 'low_kick', 'spin_kick', 'strike_c', 'kick_round', 'double_leg'],
  },
  mecha: {
    lp: 'hook', hp: 'strike_c', lk: 'knee', hk: 'hurricane_kick', s1: 'strike_c', s2: 'double_leg',
    armPool: ['hook', 'rear_hook', 'strike_c', 'body_uppercut', 'strike_a', 'strike_b', 'cross', 'jab_cross', 'rear_elbow', 'uppercut', 'headbutt', 'fist_barrage'],
    legPool: ['knee', 'clinch_knee', 'low_kick', 'body_kick', 'hurricane_kick', 'spin_kick', 'kick_front'],
    superSeq: ['hook', 'cross', 'rear_hook', 'strike_a', 'headbutt', 'body_uppercut', 'rear_elbow', 'fist_barrage', 'strike_b', 'clinch_knee', 'low_kick', 'strike_c', 'hurricane_kick', 'uppercut', 'double_leg'],
  },
};

export const FIGHT = {
  roundTime: 99,
  roundsToWin: 2,
  stageHalfWidth: 5.6,
  walkSpeed: 1.55,
  backSpeed: 1.25,
  dashSpeed: 4.6,
  dashTime: 0.28,
  jumpVel: 4.7,
  gravity: 12.5,
  jumpDriftX: 2.2,
  pushboxRadius: 0.42,
  maxMeter: 100,
  hitStop: 0.075,
  koSlowmo: 0.22,
};
