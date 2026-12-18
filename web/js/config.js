// IRONBLOOD — game configuration: roster, stages, move frame data.

export const GAME_TITLE = 'IRONBLOOD';
export const TAGLINE = 'CHAMPIONS NEVER DIE';

export const ROSTER = [
  {
    id: 't800', name: 'T800', company: 'Cyberdyne Systems', title: 'Cyberdyne Systems · Striker Equilibrado', gender: 'robot',
    desc: 'Chasis de titanio balanceado: mayor alcance en patadas, boxeo preciso y salto contenido.',
    accent: '#00d4ff', specials: ['Elbow Storm', 'Uppercut'], speed: 1.02, power: 1.05, jump: 0.90, punchRange: 0.98, kickRange: 1.24, health: 105,
  },
  {
    id: 'atlas', name: 'ATLAS', company: 'Boston Dynamics', title: 'Boston Dynamics · Hidráulico de Salto', gender: 'robot',
    desc: 'Más lento al caminar, pero gran salto hidráulico y patadas de largo alcance.',
    accent: '#3b82f6', specials: ['Power Knee', 'Roundhouse'], speed: 0.86, power: 1.18, jump: 1.26, punchRange: 0.96, kickRange: 1.26, health: 115,
  },
  {
    id: 'tesla', name: 'TESLA', company: 'Tesla Optimus', title: 'Tesla Optimus · Velocidad & Precisión', gender: 'robot',
    desc: 'Unidad veloz con mayor alcance en puños, ideal para presión y contragolpes.',
    accent: '#f59e0b', specials: ['Body Uppercut', 'Spinning Kick'], speed: 1.22, power: 0.92, jump: 0.95, punchRange: 1.22, kickRange: 0.96, health: 95,
  },
  {
    id: 'agility', name: 'AGILITY', company: 'Agility Robotics', title: 'Agility Robotics · Acróbata Bípedo', gender: 'robot',
    desc: 'El más rápido y con gran brinco en la arena, alcance equilibrado.',
    accent: '#10b981', specials: ['Rapid Kick', 'Elbow Rush'], speed: 1.28, power: 0.88, jump: 1.34, punchRange: 1.00, kickRange: 1.06, health: 92,
  },
  {
    id: 'xpen', name: 'XPEN IRON', company: 'XPENG Robotics', title: 'XPENG Robotics · Blindaje Pesado', gender: 'robot',
    desc: 'Tanque blindado lento y de poco brinco, con golpes de puño de gran alcance.',
    accent: '#ef4444', specials: ['Iron Hook', 'Power Kick'], speed: 0.82, power: 1.26, jump: 0.80, punchRange: 1.26, kickRange: 0.94, health: 125,
  },
  {
    id: 'agility2', name: 'AGILITY 2', company: 'Agility Robotics', title: 'Agility Robotics · Digit V2', gender: 'robot',
    portrait: 'agility2.webp',
    desc: 'Piernas invertidas: salto extremo y el mayor alcance en patadas de la arena.',
    accent: '#14b8a6', specials: ['Digit Kick', 'Spinning Elbow'], speed: 1.25, power: 0.94, jump: 1.36, punchRange: 0.94, kickRange: 1.30, health: 96,
  },
  {
    id: 'mecha', name: 'MECHA', company: 'Titan Heavy Ind.', title: 'Titan Heavy Ind. · Juggernaut MK-IV', gender: 'robot',
    portrait: 'mecha.webp',
    desc: 'Coloso lento de blindaje rojo, brazos largos con máximo alcance en puños.',
    accent: '#dc2626', specials: ['Titan Smash', 'Heavy Knee'], speed: 0.78, power: 1.32, jump: 0.78, punchRange: 1.30, kickRange: 0.92, health: 135,
  },
];

export const STAGES = [
  {
    id: 'pit', name: 'THE PIT',
    hdri: 'assets/env/dikhololo_night_2k.hdr',
    floor: 'concrete_floor_02', floorRepeat: 5, envIntensity: 0.5, bgIntensity: 0.32,
    fog: 0x0a0a10, fogDensity: 0.055,
    key: { color: 0xffd9b0, intensity: 3.0, pos: [3.5, 5, 3] },
    rim: { color: 0xff7744, intensity: 1.1, pos: [-5, 2.2, -3.5] },
    fill: { color: 0x334466, intensity: 0.8, pos: [0, 3, -5] },
    props: 'pit',
  },
  {
    id: 'metro', name: 'TERMINAL ZERO',
    hdri: 'assets/env/metro_noord_2k.hdr',
    floor: 'asphalt_02', floorRepeat: 4, envIntensity: 0.85, bgIntensity: 0.7,
    fog: 0x10131a, fogDensity: 0.04,
    key: { color: 0xcfe8ff, intensity: 2.8, pos: [-3, 5, 3.5] },
    rim: { color: 0x33ffcc, intensity: 1.3, pos: [5, 2.5, -3] },
    fill: { color: 0x223344, intensity: 0.9, pos: [0, 3, -5] },
    props: 'metro',
  },
  {
    id: 'court', name: 'MIDNIGHT SANCTUM',
    hdri: 'assets/env/courtyard_night_2k.hdr',
    floor: 'cobblestone_floor_08', floorRepeat: 5, envIntensity: 0.7, bgIntensity: 0.55,
    fog: 0x0c0a12, fogDensity: 0.045,
    key: { color: 0xfff2cc, intensity: 3.0, pos: [2.5, 4.5, 3.5] },
    rim: { color: 0x7755ff, intensity: 1.4, pos: [-4.5, 2.5, -3] },
    fill: { color: 0x442233, intensity: 0.7, pos: [0, 3, -5] },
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
  // chain strikes (HP followups)
  strike_a: { anim: 'strike_a', total: 0.5, startup: 0.15, active: 0.12, dmg: 9, range: 1.15, height: 'mid', push: 0.3, hitAnim: 'hit_head', hitstun: 0.42, blockstun: 0.24, shake: 0.2, spark: 'med', sfx: 'punch2', lunge: 0.55 },
  strike_b: { anim: 'strike_b', total: 0.52, startup: 0.16, active: 0.12, dmg: 10, range: 1.15, height: 'mid', push: 0.35, hitAnim: 'hit_body', hitstun: 0.46, blockstun: 0.24, shake: 0.24, spark: 'med', sfx: 'punch2', lunge: 0.55 },
  strike_c: { anim: 'strike_c', total: 0.62, startup: 0.2, active: 0.13, dmg: 13, range: 1.2, height: 'mid', push: 0.8, knockdown: true, hitAnim: 'launched', hitstun: 0.9, blockstun: 0.3, shake: 0.4, spark: 'big', sfx: 'punch3', lunge: 0.6 },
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
  // super (requires full meter)
  super: { anim: 'super_combo', total: 1.9, startup: 0.20, active: 1.4, dmg: 38, range: 1.4, height: 'mid', push: 1.4, knockdown: true, hitAnim: 'launched', hitstun: 2.0, blockstun: 0.5, chip: 8, multihit: [0.22, 0.50, 0.80, 1.12, 1.48], shake: 0.6, spark: 'super', sfx: 'super', lunge: 1.2 },
};

// character-specific move kit variations (unique openers, chains & super combos per robot)
export const KITS = {
  t800: {
    lp: 'jab', hp: 'cross', lk: 'kick_front', hk: 'kick_round', s1: 'strike_b', s2: 'uppercut',
    chains: { jab: 'cross', cross: 'hook', hook: 'uppercut', strike_a: 'strike_b', strike_b: 'strike_c', kick_front: 'kick_round', kick_round: 'sweep' },
    superSeq: ['jab', 'cross', 'strike_a', 'strike_b', 'uppercut'],
  },
  atlas: {
    lp: 'hook', hp: 'strike_c', lk: 'kick_round', hk: 'sweep', s1: 'strike_c', s2: 'kick_round',
    chains: { hook: 'cross', cross: 'strike_c', strike_c: 'uppercut', uppercut: 'kick_round', kick_round: 'sweep', sweep: 'kick_front' },
    superSeq: ['hook', 'strike_c', 'uppercut', 'kick_front', 'kick_round'],
  },
  tesla: {
    lp: 'jab', hp: 'strike_a', lk: 'kick_front', hk: 'sweep', s1: 'strike_a', s2: 'hook',
    chains: { jab: 'strike_a', strike_a: 'cross', cross: 'hook', hook: 'strike_b', strike_b: 'uppercut', kick_front: 'sweep', sweep: 'kick_round' },
    superSeq: ['jab', 'strike_a', 'cross', 'kick_front', 'strike_b'],
  },
  agility: {
    lp: 'jab', hp: 'strike_b', lk: 'kick_front', hk: 'kick_round', s1: 'kick_front', s2: 'strike_b',
    chains: { jab: 'kick_front', kick_front: 'strike_a', strike_a: 'kick_round', strike_b: 'kick_round', kick_round: 'uppercut', uppercut: 'sweep' },
    superSeq: ['kick_front', 'strike_a', 'kick_round', 'strike_b', 'kick_round'],
  },
  xpen: {
    lp: 'cross', hp: 'hook', lk: 'sweep', hk: 'kick_round', s1: 'hook', s2: 'kick_round',
    chains: { cross: 'hook', hook: 'strike_c', strike_c: 'uppercut', sweep: 'kick_round', kick_round: 'strike_c' },
    superSeq: ['cross', 'hook', 'strike_c', 'kick_round', 'uppercut'],
  },
  agility2: {
    lp: 'kick_front', hp: 'strike_a', lk: 'kick_round', hk: 'sweep', s1: 'kick_round', s2: 'strike_b',
    chains: { kick_front: 'strike_a', strike_a: 'kick_round', kick_round: 'sweep', sweep: 'uppercut', strike_b: 'kick_round' },
    superSeq: ['kick_front', 'kick_round', 'strike_a', 'sweep', 'kick_round'],
  },
  mecha: {
    lp: 'hook', hp: 'strike_c', lk: 'sweep', hk: 'uppercut', s1: 'strike_c', s2: 'uppercut',
    chains: { hook: 'strike_c', strike_c: 'cross', cross: 'uppercut', sweep: 'strike_c', uppercut: 'kick_round' },
    superSeq: ['hook', 'strike_c', 'cross', 'uppercut', 'strike_c'],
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
