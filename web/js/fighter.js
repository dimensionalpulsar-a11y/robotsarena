// Fighter: skinned character + animation state machine + movement physics.
import * as THREE from 'three';
import { instantiateCharacter, loadAnims } from './assets.js';
import { MOVES, KITS, FIGHT } from './config.js';

const S = {
  IDLE: 'idle', WALK_F: 'walk_f', WALK_B: 'walk_b', DASH: 'dash', EVADE: 'evade',
  JUMP: 'jump', CROUCH: 'crouch', ATTACK: 'attack', HIT: 'hit', BLOCK: 'block',
  LAUNCHED: 'launched', DOWN: 'down', GETUP: 'getup', KO: 'ko', VICTORY: 'victory', INTRO: 'intro',
  FROZEN: 'frozen',
};
export const STATE = S;

export class Fighter {
  constructor(charCfg, side) {
    this.cfg = charCfg;
    this.kit = KITS[charCfg.id];
    this.side = side; // 1 = left player (faces +X), -1 = right player
    this.root = new THREE.Group();
    this.x = side === 1 ? -1.9 : 1.9;
    this.y = 0;
    this.z = 0;
    this.vy = 0;
    this.vx = 0;
    this.vz = 0;
    this.facing = side; // +1 faces +X initially
    this.camRight = { x: 1, z: 0 }; // updated each frame by camera
    this.sidestepTimer = 0;
    this.sidestepDir = 0;
    this.crouchBlend = 0;
    this.guardBlend = 0;
    this.state = S.IDLE;
    this.health = charCfg.health;
    this.maxHealth = charCfg.health;
    this.meter = 0; // 3 bars (33 = 9 hits, 66 = 12 hits, 100 = 15 hits)
    this.wear = 0;
    this.combo = 0;
    this.comboDmg = 0;
    this.stateTime = 0;
    this.move = null;      // current attack move data
    this.moveHit = false;  // already connected this activation
    this.multihitIdx = 0;
    this._superPlayedIdx = -1;
    this.blocking = false;
    this.crouching = false;
    this.wantBlockDir = 0;
    this.chainWindow = 0;  // allow chain follow-up when > 0
    this.chainIndex = 0;
    this.projectile = null;
    this.hitstunUntil = 0;
    this.opponent = null;
    this.ai = null;
    this.actions = new Map();
    this.current = null;
    this.roundsWon = 0;
  }

  async load() {
    this.model = await instantiateCharacter(this.cfg.id);
    this.clips = await loadAnims(this.cfg.gender);
    this.root.add(this.model);
    this.mixer = new THREE.AnimationMixer(this.model);
    for (const [name, clip] of this.clips) {
      const action = this.mixer.clipAction(clip);
      this.actions.set(name, action);
    }
    this.bones = {};
    this.model.traverse((o) => {
      if (!o.isBone) return;
      const n = o.name.toLowerCase();
      if (n.endsWith('hips')) this.bones.hips = o;
      else if (n.endsWith('spine')) this.bones.spine = o;
      else if (n.endsWith('spine1')) this.bones.spine1 = o;
      else if (n.endsWith('spine2')) this.bones.spine2 = o;
      else if (n.endsWith('neck')) this.bones.neck = o;
      else if (n.endsWith('head')) this.bones.head = o;
      else if (n.endsWith('leftupleg')) this.bones.leftUpLeg = o;
      else if (n.endsWith('leftleg')) this.bones.leftLeg = o;
      else if (n.endsWith('leftfoot')) this.bones.leftFoot = o;
      else if (n.endsWith('rightupleg')) this.bones.rightUpLeg = o;
      else if (n.endsWith('rightleg')) this.bones.rightLeg = o;
      else if (n.endsWith('rightfoot')) this.bones.rightFoot = o;
      else if (n.endsWith('leftarm')) this.bones.leftArm = o;
      else if (n.endsWith('leftforearm')) this.bones.leftForeArm = o;
      else if (n.endsWith('rightarm')) this.bones.rightArm = o;
      else if (n.endsWith('rightforearm')) this.bones.rightForeArm = o;
    });
    this.root.position.set(this.x, 0, 0);
    this.superGlow = new THREE.PointLight(0xffd24d, 0, 3.6);
    this.superGlow.position.set(0, 1.15, 0);
    this.root.add(this.superGlow);
    this.setFacing(this.side, true);
    this.play('guard', { loop: true, fade: 0 });
  }

  // ---------- animation helpers ----------
  play(name, { loop = false, fade = 0.18, speed = 1, from = 0, clamp = false } = {}) {
    let action = this.actions.get(name);
    if (!action) {
      action = this.actions.get('idle');
      loop = true;
      if (!action) return null;
    }
    if (this.current === action && loop) return action;
    action.reset();
    action.paused = false;
    action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    action.clampWhenFinished = clamp;
    action.timeScale = speed;
    action.time = from;
    if (this.current && this.current !== action) {
      action.crossFadeFrom(this.current, fade, false);
    }
    action.play();
    this.current = action;
    return action;
  }

  clipDuration(name) {
    const c = this.clips.get(name);
    return c ? c.duration : 1;
  }

  toOpponentXZ() {
    const op = this.opponent;
    if (!op) return { fx: this.facing >= 0 ? 1 : -1, fz: 0, dist: 1 };
    const dx = op.x - this.x;
    const dz = op.z - this.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.001) return { fx: Math.sin(this.targetRotY || 0), fz: Math.cos(this.targetRotY || 0), dist: 0.001 };
    return { fx: dx / dist, fz: dz / dist, dist };
  }

  screenSign() {
    const { fx, fz } = this.toOpponentXZ();
    const cr = this.camRight || { x: 1, z: 0 };
    return (fx * cr.x + fz * cr.z) >= 0 ? 1 : -1;
  }

  setFacing(dir, snap = false) {
    this.facing = dir;
    const { fx, fz } = this.toOpponentXZ();
    this.targetRotY = this.opponent ? Math.atan2(fx, fz) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    if (snap) this.root.rotation.y = this.targetRotY;
  }

  // ---------- state transitions ----------
  setState(state, animOpts = {}) {
    this.state = state;
    this.stateTime = 0;
    switch (state) {
      case S.IDLE: this.play('guard', { loop: true, ...animOpts }); break;
      case S.WALK_F: this.play('walk', { loop: true, speed: 1.25 * this.cfg.speed, ...animOpts }); break;
      case S.WALK_B: {
        const gAnim = this.crouching ? 'body_block' : 'block';
        const gFrom = gAnim === 'body_block' ? 1.15 : 1.55;
        this.play(gAnim, { loop: true, speed: 0.6, from: gFrom, fade: 0.12, ...animOpts });
        break;
      }
      case S.CROUCH: this.play('body_block', { loop: true, speed: 0.5, from: 1.15, fade: 0.12, ...animOpts }); break;
      case S.BLOCK: {
        const bAnim = animOpts.anim || 'block';
        const bFrom = bAnim === 'body_block' ? 1.12 : 1.55;
        this.play(bAnim, { loop: false, clamp: true, speed: 1.6, from: bFrom, fade: 0.03, ...animOpts });
        break;
      }
      case S.DASH: this.play('dash', { loop: true, speed: 1.35, fade: 0.08 }); break;
      case S.EVADE: this.play('roll', { loop: false, speed: 3.4, fade: 0.06 }); break;
      case S.KO:
        this._recoil = null;
    if (this.current) this.current.paused = false;
        this.crouchBlend = 0;
        this.guardBlend = 0;
        this.sidestepTimer = 0;
        if (this.current) this.current.paused = true;
        break;
      case S.VICTORY: {
        const wins = ['victory_yes', 'victory_dance', 'entry'];
        const pick = wins[Math.floor(Math.random() * wins.length)];
        this.play(pick, { loop: true, speed: pick === 'entry' ? 2.0 : 1.2, fade: 0.25 });
        break;
      }
      case S.INTRO: {
        const useEntry = Math.random() < 0.55;
        this.play(useEntry ? 'entry' : 'taunt', { loop: true, speed: useEntry ? 2.6 : 1.4, fade: 0.12 });
        break;
      }
      case S.DOWN: break;
      default: break;
    }
  }

  // ---------- actions (called by input router / AI) ----------
  canAct(now) {
    return ![S.ATTACK, S.HIT, S.LAUNCHED, S.DOWN, S.GETUP, S.KO, S.VICTORY, S.EVADE, S.FROZEN].includes(this.state)
      && now >= this.hitstunUntil;
  }

  // ---------- freeze (cryo) ----------
  applyFreeze(until) {
    this.state = S.FROZEN;
    this.stateTime = 0;
    this.frozenUntil = until;
    this.vx = 0;
    this.setTint(0x77bbee, 0x2266aa, 0.7);
  }

  unfreeze() {
    this.clearTint();
    if (this.state === S.FROZEN) this.setState(S.IDLE, { fade: 0.15 });
  }

  setTint(color, emissive, emissiveIntensity) {
    this.model.traverse((o) => {
      if (!o.isMesh && !o.isSkinnedMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m._origColor) {
          m._origColor = m.color.clone();
          m._origEmissive = m.emissive ? m.emissive.clone() : null;
          m._origEmissiveI = m.emissiveIntensity;
        }
        m.color.copy(m._origColor).lerp(new THREE.Color(color), 0.55);
        if (m.emissive) { m.emissive.set(emissive); m.emissiveIntensity = emissiveIntensity; }
      }
    });
  }

  clearTint() {
    this.model.traverse((o) => {
      if (!o.isMesh && !o.isSkinnedMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m._origColor) {
          m.color.copy(m._origColor);
          if (m.emissive && m._origEmissive) { m.emissive.copy(m._origEmissive); m.emissiveIntensity = m._origEmissiveI; }
        }
      }
    });
  }

  setOpacity(v) {
    v = THREE.MathUtils.clamp(v, 0, 1);
    this.model.traverse((o) => {
      if (!o.isMesh && !o.isSkinnedMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m._wasTransparent === undefined) { m._wasTransparent = m.transparent; m._baseOpacity = m.opacity; }
        m.transparent = v < 1 ? true : m._wasTransparent;
        m.opacity = m._baseOpacity * v;
      }
    });
  }

  setWear(v) {
    this.wear = THREE.MathUtils.clamp(v, 0, 1);
    if (!this.model) return;
    this.model.traverse((o) => {
      if (!o.isMesh && !o.isSkinnedMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m.userData?.damageUniform) m.userData.damageUniform.value = this.wear;
        m.roughness = 0.45 + this.wear * 0.38;
      }
    });
  }

  getSuperTier() {
    if (this.meter >= 99) return { tier: 3, cost: 100, hits: 15 };
    if (this.meter >= 66) return { tier: 2, cost: 66, hits: 12 };
    if (this.meter >= 33) return { tier: 1, cost: 33, hits: 9 };
    return null;
  }

  tryAttack(moveName, now) {
    const move = MOVES[moveName];
    if (!move) return false;
    if (moveName === 'super') {
      if (!this.getSuperTier()) return false;
      if (this.state === S.ATTACK && this.move?.name === 'super') return false;
      if (![S.KO, S.DOWN, S.GETUP, S.FROZEN, S.LAUNCHED].includes(this.state)) {
        if (this.y <= 0.3) this.y = 0;
        this.vy = 0;
        this.startAttack('super', now);
        return true;
      }
      return false;
    }
    // chain follow-ups are allowed out of an in-progress attack
    if (this.state === S.ATTACK) {
      if (this.chainWindow > 0 && this.chainNext(moveName)) {
        this.startAttack(this.chainNext(moveName), now);
        return true;
      }
      return false;
    }
    if (!this.canAct(now)) return false;
    if (this.state === S.JUMP) {
      if (move.air || moveName === 'kick_front' || moveName === 'kick_round') {
        this.startAttack('air_kick', now);
        return true;
      }
      return false;
    }
    this.startAttack(moveName, now);
    return true;
  }

  chainNext(requested) {
    const cur = this.move?.name;
    if (!cur) return null;
    const legMoves = ['kick_front', 'kick_round', 'sweep', 'low_kick', 'teep', 'body_kick', 'knee', 'martelo', 'spin_kick', 'hurricane_kick'];
    const isLegReq = legMoves.includes(requested);
    if (isLegReq && (this.crouching || requested === 'sweep')) return 'sweep';
    const pool = isLegReq ? (this.kit?.legPool || legMoves) : (this.kit?.armPool || ['jab', 'cross', 'hook', 'strike_a', 'rear_elbow', 'strike_b', 'uppercut']);
    const choices = pool.filter((m) => m !== cur && MOVES[m]);
    if (!choices.length) return null;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  startAttack(moveName, now) {
    const move = { ...MOVES[moveName], name: moveName };
    let superCost = 0;
    if (moveName === 'super') {
      const tier = this.getSuperTier() || { cost: 33, hits: 9 };
      superCost = tier.cost;
      const baseSeq = this.kit?.superSeq?.length ? this.kit.superSeq : ['jab', 'cross', 'strike_a', 'kick_front', 'kick_round'];
      const extraPool = [...(this.kit?.armPool || []), ...(this.kit?.legPool || [])];
      const seq = [];
      for (let i = 0; i < tier.hits; i++) {
        seq.push(baseSeq[i] || extraPool[i % Math.max(1, extraPool.length)] || 'cross');
      }
      this._activeSuperSeq = seq;
      const stepSec = 0.22; // crisp, fast, well-defined kata strikes
      move.multihit = Array.from({ length: tier.hits }, (_, i) => 0.14 + i * stepSec);
      move.active = tier.hits * stepSec + 0.18;
      move.total = 0.14 + tier.hits * stepSec + 0.24;
      move.dmg = 22 + tier.hits * 2.4;
      move.sfx = 'metal';
      this.crouching = false;
      this.blocking = false;
      this.crouchBlend = 0;
      this.guardBlend = 0;
      this.sidestepTimer = 0;
    }
    this.move = move;
    this.moveHit = false;
    this.multihitIdx = 0;
    this._superPlayedIdx = -1;
    this.chainWindow = 0;
    this._hopped = false;
    this._teleported = false;
    this.state = S.ATTACK;
    this.stateTime = 0;
    const clipDur = this.clipDuration(move.anim);
    const speed = move.animSpeed || (clipDur / move.total);
    const from = move.animFrom || 0;
    this.play(move.anim, { loop: false, speed, from, fade: 0.05, clamp: true });
    if (moveName === 'super') {
      this.meter = Math.max(0, this.meter - superCost);
      // Subtle golden-yellow silhouette aura around the character during Super
      this.setTint(0xffdf6b, 0xffaa00, 0.55);
      if (this.superGlow) this.superGlow.intensity = 2.6;
    }
    if (move.air) this.airAttack = true;
    return true;
  }

  trySidestep(dir, op, now) {
    if (!this.canAct(now) || this.sidestepTimer > 0 || this.state === S.JUMP) return { ok: false, counter: false };
    this.sidestepDir = dir;
    this.sidestepTimer = 0.28;
    this.invulnUntil = Math.max(this.invulnUntil || 0, now + 0.24);
    this.play('roll', { loop: false, speed: 3.6, fade: 0.05 });
    const { dist } = this.toOpponentXZ();
    const counter = !!(op && op.state === S.ATTACK && dist < 2.35);
    return { ok: true, counter };
  }

  tryJump(dirX, now) {
    if (!this.canAct(now) || this.state === S.JUMP || this.crouching) return;
    this.state = S.JUMP;
    this.stateTime = 0;
    this.vy = FIGHT.jumpVel * (this.cfg.jump || 1);
    const { fx, fz } = this.toOpponentXZ();
    const moveDir = dirX * this.screenSign();
    this.vx = moveDir * FIGHT.jumpDriftX * fx;
    this.vz = moveDir * FIGHT.jumpDriftX * fz;
    this.play('jump_start', { loop: false, speed: 1.6, fade: 0.08 });
    this._jumpPhase = 'rise';
  }

  tryDash(dir, now) {
    if (!this.canAct(now) || this.state === S.JUMP) return;
    const { fx, fz } = this.toOpponentXZ();
    const forwardDir = dir * this.screenSign();
    if (forwardDir > 0) {
      this.state = S.DASH;
      this.stateTime = 0;
      this.vx = fx * FIGHT.dashSpeed;
      this.vz = fz * FIGHT.dashSpeed;
      this.setState(S.DASH);
    } else {
      // back evade roll (brief invulnerability)
      this.state = S.EVADE;
      this.stateTime = 0;
      this.vx = -fx * FIGHT.dashSpeed * 0.85;
      this.vz = -fz * FIGHT.dashSpeed * 0.85;
      this.play('roll', { loop: false, speed: 1.7, fade: 0.06 });
      this.invulnUntil = now + 0.32;
    }
  }

  // ---------- receiving hits ----------
  isInvulnerable(now) {
    return now < (this.invulnUntil || 0) || this.state === S.DOWN || this.state === S.GETUP || this.state === S.KO;
  }

  isBlockingAgainst(move) {
    if (!this.blocking) return false;
    if (this.state === S.FROZEN) return false;
    if (this.y > 0.05) return false; // no blocking mid-air
    if (move.height === 'low' && !this.crouching) return false;
    if (move.height === 'overhead' && this.crouching) return false;
    return true;
  }

  receiveHit(move, attacker, now) {
    if (this.superGlow && this.superGlow.intensity > 0) {
      this.superGlow.intensity = 0;
      this.clearTint();
    }
    const blocked = this.isBlockingAgainst(move);
    let power = attacker.cfg.power;
    let shatter = false;
    if (!blocked && this.state === S.FROZEN) {
      // shattering a frozen target: bonus damage, always knocks down
      shatter = true;
      power *= 1.3;
      this.unfreeze();
      move = { ...move, knockdown: true };
    }
    const { fx: atkFx, fz: atkFz } = attacker ? attacker.toOpponentXZ() : { fx: -this.facing, fz: 0 };
    if (blocked) {
      const chip = (move.chip || 0);
      this.health = Math.max(0.01, this.health - chip); // chip cannot KO
      this.setWear(this.wear + 0.035);
      this.meter = Math.min(FIGHT.maxMeter, this.meter + 1.5);
      this.hitstunUntil = now + Math.max(0.36, move.blockstun);
      this.vx = atkFx * move.push * 2.2;
      this.vz = atkFz * move.push * 2.2;
      this._recoil = { t: 0, dur: 0.22, zone: 'block', side: Math.random() < 0.5 ? 1 : -1 };
      const blockAnim = (move.hitAnim === 'hit_body' || move.height === 'low' || this.crouching) ? 'body_block' : 'block';
      this.setState(S.BLOCK, { anim: blockAnim });
      return { blocked: true, dmg: chip };
    }
    // damage scaling by combo depth
    const scale = Math.max(0.5, 1 - 0.12 * attacker.combo);
    const dmg = move.dmg * power * scale;
    this.health = Math.max(0, this.health - dmg);
    this.setWear(this.wear + (dmg / this.maxHealth) * 0.95 + 0.08);
    this.meter = Math.min(FIGHT.maxMeter, this.meter + dmg * 0.28);
    if (move.name !== 'super') {
      attacker.meter = Math.min(FIGHT.maxMeter, attacker.meter + dmg * 0.42 + (move.meterGain || 0));
    }
    attacker.combo += 1;
    attacker.comboDmg += dmg;
    this.hitstunUntil = now + Math.max(0.46, move.hitstun);

    if (this.health <= 0) {
      this.setState(S.KO);
      this.vx = atkFx * 1.6;
      this.vz = atkFz * 1.6;
      return { ko: true, dmg, shatter };
    }
    const proj = move.projectile;
    if (proj && proj.freeze) {
      this.applyFreeze(now + proj.freeze);
      return { dmg, frozen: true };
    }
    if (proj && proj.pull && attacker) {
      // harpoon: drag the target right into the attacker's face
      this._pullTo = { x: attacker.x + atkFx * 1.0, z: attacker.z + atkFz * 1.0 };
      this._pullUntil = now + 0.35;
    }
    if (move.launcher || this.y > 0.1) {
      // launchers pop the target up; any hit on an airborne target knocks it down
      this.state = S.LAUNCHED;
      this.stateTime = 0;
      this.vy = move.launcher ? 4.2 : Math.min(this.vy, 1.2);
      this.vx = atkFx * 1.8;
      this.vz = atkFz * 1.8;
      this.airAttack = false;
      this.move = null;
      this.play('launched', { loop: false, speed: 1.15, clamp: true, fade: 0.06 });
    } else if (move.knockdown) {
      this.state = S.LAUNCHED;
      this.stateTime = 0;
      this.vy = 2.4;
      this.vx = atkFx * (1.2 + move.push);
      this.vz = atkFz * (1.2 + move.push);
      this.play('launched', { loop: false, speed: 1.3, clamp: true, fade: 0.06 });
    } else {
      this.state = S.HIT;
      this.stateTime = 0;
      this.vx = atkFx * move.push * 3.2;
      this.vz = atkFz * move.push * 3.2;
      const zone = move.height === 'low' ? 'low' : (move.hitAnim === 'hit_body' ? 'body' : 'head');
      this._recoil = { t: 0, dur: 0.30, zone, side: Math.random() < 0.5 ? 1 : -1 };
      const isBody = move.hitAnim === 'hit_body';
      this.play(isBody ? 'hit_body' : 'hit_head', { loop: false, speed: isBody ? 1.9 : 1.5, from: isBody ? 0.32 : 0.05, fade: 0.03 });
    }
    return { dmg, shatter };
  }

  // ---------- per-frame update ----------
  update(dt, now, input) {
    this.stateTime += dt;
    const op = this.opponent;
    const { fx, fz, dist } = this.toOpponentXZ();
    const rx = -fz, rz = fx; // perpendicular vector for 3D sidestep

    // harpoon drag
    if (this._pullTo != null) {
      const dx = this._pullTo.x - this.x;
      const dz = this._pullTo.z - this.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.06 || now > this._pullUntil) this._pullTo = null;
      else {
        const step = Math.min(d, dt * 16) / d;
        this.x += dx * step;
        this.z += dz * step;
      }
    }

    // face opponent in 3D XZ (only when grounded & not mid-action)
    if (op && [S.IDLE, S.WALK_F, S.WALK_B, S.CROUCH].includes(this.state)) {
      this.facing = fx >= 0 ? 1 : -1;
      this.targetRotY = Math.atan2(fx, fz);
    }
    // shortest-angle smooth turn (handles ±PI wrap cleanly)
    let rotDiff = this.targetRotY - this.root.rotation.y;
    rotDiff = ((rotDiff + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    this.root.rotation.y += rotDiff * Math.min(1, dt * 14);

    // 3D Tekken-style sidestep along perpendicular (rx, rz) around opponent
    if (this.sidestepTimer > 0) {
      this.sidestepTimer = Math.max(0, this.sidestepTimer - dt);
      const p = Math.sin((this.sidestepTimer / 0.28) * Math.PI);
      const sidestepSpeed = 5.4;
      this.vx = rx * this.sidestepDir * sidestepSpeed;
      this.vz = rz * this.sidestepDir * sidestepSpeed;
      // slight lateral lean in local X/Z
      this.root.rotation.z = -p * 0.22 * this.sidestepDir;
      if (this.sidestepTimer === 0 && this.state === S.IDLE) {
        this.play('guard', { loop: true, fade: 0.14 });
      }
    } else {
      this.root.rotation.z = 0;
    }

    // input-driven locomotion (screen-relative left/right mapped onto 3D combat line)
    if (this.sidestepTimer <= 0 && input && this.canAct(now) && ![S.JUMP, S.DASH, S.EVADE, S.ATTACK].includes(this.state)) {
      const inputX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const forwardInput = inputX * this.screenSign();
      this.crouching = !!input.down;
      this.blocking = forwardInput < 0;

      if (this.crouching) {
        if (this.state !== S.CROUCH) this.setState(S.CROUCH);
        this.vx = 0; this.vz = 0;
      } else if (forwardInput !== 0) {
        const fwd = forwardInput > 0;
        const speed = (fwd ? FIGHT.walkSpeed : FIGHT.backSpeed) * this.cfg.speed;
        this.vx = fx * forwardInput * speed;
        this.vz = fz * forwardInput * speed;
        const target = fwd ? S.WALK_F : S.WALK_B;
        if (this.state !== target) this.setState(target);
      } else {
        this.vx = 0; this.vz = 0;
        if (this.state !== S.IDLE) this.setState(S.IDLE);
      }
      if (input.jump) this.tryJump(inputX, now);
    }

    // state machine progression
    switch (this.state) {
      case S.JUMP: {
        this.vy -= FIGHT.gravity * dt;
        this.y += this.vy * dt;
        if (this._jumpPhase === 'rise' && this.vy < 0.5) {
          this._jumpPhase = 'fall';
          if (!this.airAttack) this.play('jump_loop', { loop: true, fade: 0.15 });
        }
        if (this.y <= 0) {
          this.y = 0; this.vy = 0; this.airAttack = false; this.move = null;
          this.state = S.IDLE;
          this.play('jump_land', { loop: false, speed: 1.8, fade: 0.06 });
          setTimeout(() => { if (this.state === S.IDLE) this.setState(S.IDLE); }, 200);
        }
        break;
      }
      case S.DASH:
        if (this.stateTime > FIGHT.dashTime) { this.vx = 0; this.vz = 0; this.setState(S.IDLE); }
        break;
      case S.EVADE:
        this.vx *= 1 - Math.min(1, dt * 6);
        this.vz *= 1 - Math.min(1, dt * 6);
        if (this.stateTime > 0.45) { this.vx = 0; this.vz = 0; this.setState(S.IDLE); }
        break;
      case S.ATTACK: {
        const m = this.move;
        if (m.name === 'super' && m.multihit && this.multihitIdx !== this._superPlayedIdx) {
          this._superPlayedIdx = this.multihitIdx;
          const seq = this._activeSuperSeq || this.kit?.superSeq || ['jab', 'cross', 'strike_a', 'kick_front', 'kick_round'];
          const animKey = seq[Math.min(this.multihitIdx, seq.length - 1)];
          if (animKey) {
            const kataDur = 0.23;
            const mv = MOVES[animKey];
            const clipDur = this.clipDuration(animKey);
            const from = mv?.animFrom || 0;
            const spd = mv?.animSpeed || Math.max(1.8, (clipDur - from) / kataDur);
            this.play(animKey, { loop: false, speed: spd, from, fade: 0.04, clamp: true });
          }
        }
        // teleport specials: vanish, reappear behind the opponent
        if (m.teleport) {
          const tp = m.teleport;
          if (!this._teleported) {
            this.setOpacity(1 - this.stateTime / tp.at);
            if (this.stateTime >= tp.at && op) {
              this._teleported = true;
              this._teleportFx = { from: new THREE.Vector3(this.x, 1.1, this.z) };
              this.x = THREE.MathUtils.clamp(op.x + fx * tp.behind, -FIGHT.stageHalfWidth, FIGHT.stageHalfWidth);
              this.z = THREE.MathUtils.clamp(op.z + fz * tp.behind, -FIGHT.stageHalfWidth, FIGHT.stageHalfWidth);
              this.setFacing(-fx >= 0 ? 1 : -1, true);
              this._teleportFx.to = new THREE.Vector3(this.x, 1.1, this.z);
            }
          } else {
            this.setOpacity((this.stateTime - tp.at) / 0.14);
          }
        }
        // rising moves (uppercut / flip kick) hop off the ground
        if (m.hop && !this._hopped && this.stateTime > m.startup * 0.55) {
          this._hopped = true;
          this.vy = m.hop;
        }
        if (!m.air && (this.y > 0 || this.vy > 0)) {
          this.vy -= FIGHT.gravity * dt;
          this.y = Math.max(0, this.y + this.vy * dt);
          if (this.y === 0 && this.vy < 0) this.vy = 0;
        }
        // scripted forward motion along 3D facing (fx, fz)
        if (m.name === 'super') {
          const rushSpd = dist > 0.85 ? 4.4 * this.cfg.speed : 0.8;
          this.vx = fx * rushSpd;
          this.vz = fz * rushSpd;
        } else if (m.dash && this.stateTime > m.startup * 0.5 && this.stateTime < m.startup + m.active) {
          this.vx = fx * m.dash;
          this.vz = fz * m.dash;
        } else if (m.lunge && this.stateTime < m.startup + m.active) {
          this.vx = fx * m.lunge;
          this.vz = fz * m.lunge;
        } else {
          const damp = 1 - Math.min(1, dt * 10);
          this.vx *= damp;
          this.vz *= damp;
        }
        if (this.airAttack) {
          this.vy -= FIGHT.gravity * dt;
          this.y += this.vy * dt;
          if (this.y <= 0) { this.y = 0; this.vy = 0; this.airAttack = false; this.move = null; this.setState(S.IDLE); this.play('jump_land', { loop: false, speed: 1.8 }); break; }
        }
        // chain window after active phase connects/ends
        this.chainWindow = (this.stateTime > m.startup + m.active && this.stateTime < m.total - 0.05 && this.moveHit) ? 1 : 0;
        if (this.stateTime >= m.total) {
          if (m.teleport) this.setOpacity(1);
          if (m.name === 'super') {
            this.clearTint();
            if (this.superGlow) this.superGlow.intensity = 0;
          }
          this.move = null;
          this.setState(this.airAttack ? S.JUMP : S.IDLE, { fade: 0.22 });
        }
        break;
      }
      case S.FROZEN:
        this.vx = 0; this.vz = 0;
        if (now >= this.frozenUntil) this.unfreeze();
        break;
      case S.HIT:
        this.vx *= 1 - Math.min(1, dt * 5);
        this.vz *= 1 - Math.min(1, dt * 5);
        if (now >= this.hitstunUntil) { this.setState(S.IDLE, { fade: 0.25 }); }
        break;
      case S.BLOCK:
        this.vx *= 1 - Math.min(1, dt * 6);
        this.vz *= 1 - Math.min(1, dt * 6);
        if (now >= this.hitstunUntil) {
          this.setState(S.IDLE, { fade: 0.2 });
        }
        break;
      case S.LAUNCHED: {
        this.vy -= FIGHT.gravity * dt;
        this.y += this.vy * dt;
        if (this.y <= 0 && this.vy < 0) {
          this.y = 0; this.vy = 0;
          this.state = S.DOWN;
          this.stateTime = 0;
          this.vx = 0; this.vz = 0;
        }
        break;
      }
      case S.DOWN:
        if (this.stateTime > 0.55 && this.health > 0) {
          this.state = S.GETUP;
          this.stateTime = 0;
          this.play('crouch', { loop: true, fade: 0.4 });
        }
        break;
      case S.GETUP:
        if (this.stateTime > 0.42) { this.setState(S.IDLE, { fade: 0.25 }); this.invulnUntil = now + 0.3; }
        break;
      case S.KO:
        this.vx *= 1 - Math.min(1, dt * 4);
        this.vz *= 1 - Math.min(1, dt * 4);
        break;
      default: break;
    }

    // safety net: gravity applies in ANY state that ends up airborne
    if (this.y > 0 && ![S.JUMP, S.LAUNCHED].includes(this.state) && !this.airAttack) {
      this.vy -= FIGHT.gravity * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0; this.vy = 0;
        if (![S.KO, S.DOWN, S.HIT, S.BLOCK].includes(this.state)) this.setState(S.IDLE, { fade: 0.15 });
      }
    }

    // integrate 3D arena position (x, z) and clamp to circular arena radius
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    const arenaDist = Math.hypot(this.x, this.z);
    if (arenaDist > FIGHT.stageHalfWidth) {
      const s = FIGHT.stageHalfWidth / arenaDist;
      this.x *= s;
      this.z *= s;
    }

    // 3D pushbox vs opponent in XZ
    if (op && this.state !== S.KO && op.state !== S.KO && this.y < 0.6 && op.y < 0.6) {
      const dx = this.x - op.x;
      const dz = this.z - op.z;
      const d = Math.hypot(dx, dz);
      const minD = FIGHT.pushboxRadius * 2;
      if (d < minD) {
        const nx = d > 0.001 ? dx / d : -fx;
        const nz = d > 0.001 ? dz / d : -fz;
        const push = (minD - d) * 0.5;
        this.x += nx * push;
        this.z += nz * push;
        op.x -= nx * push;
        op.z -= nz * push;
        const ad1 = Math.hypot(this.x, this.z);
        if (ad1 > FIGHT.stageHalfWidth) { const s = FIGHT.stageHalfWidth / ad1; this.x *= s; this.z *= s; }
        const ad2 = Math.hypot(op.x, op.z);
        if (ad2 > FIGHT.stageHalfWidth) { const s = FIGHT.stageHalfWidth / ad2; op.x *= s; op.z *= s; }
      }
    }

    this.root.position.set(this.x, this.y, this.z);
    if (this.state === S.KO) {
      this.root.rotation.x = -Math.min(Math.PI * 0.46, this.stateTime * 3.2);
      return;
    }
    if (this.state !== S.FROZEN) this.mixer.update(dt); // frozen/KO = no idle breathing animation

    // Smooth procedural Crouch (S), Low-Kick leg extension (sweep), and High Guard (walking back / blocking)
    const isCrouchKick = this.state === S.ATTACK && (this.move?.name === 'sweep'
      || (this.crouching && ['kick_front', 'kick_round', 'low_kick', 'teep', 'body_kick', 'knee', 'martelo', 'spin_kick'].includes(this.move?.name)));
    const wantCrouch = ((this.crouching || this.state === S.CROUCH || isCrouchKick) && this.y <= 0.05 && this.state !== S.KO) ? 1 : 0;
    const wantGuard = (this.blocking || this.state === S.BLOCK) && ![S.ATTACK, S.HIT, S.KO, S.DOWN].includes(this.state) ? 1 : 0;
    this.crouchBlend += (wantCrouch - (this.crouchBlend || 0)) * Math.min(1, dt * 14);
    this.guardBlend += (wantGuard - (this.guardBlend || 0)) * Math.min(1, dt * 16);
    const b = this.bones || {};
    const sweepExt = isCrouchKick ? Math.sin(Math.min(1, Math.max(0, (this.stateTime - 0.05) / (this.move.total - 0.1))) * Math.PI) : 0;
    if (this.crouchBlend > 0.01 || sweepExt > 0.01) {
      const c = this.crouchBlend;
      // Support leg: bend knee forward cleanly in a martial crouch
      if (b.leftUpLeg) b.leftUpLeg.rotation.x -= c * 0.52;
      if (b.leftLeg) b.leftLeg.rotation.x -= c * 0.62;
      if (sweepExt > 0.01) {
        // Extend kicking thigh, shin, and foot straight forward (+Z toward opponent)
        if (b.rightUpLeg) {
          b.rightUpLeg.rotation.x = THREE.MathUtils.lerp(b.rightUpLeg.rotation.x - c * 0.52, -1.25, sweepExt);
          b.rightUpLeg.rotation.y = THREE.MathUtils.lerp(b.rightUpLeg.rotation.y, 0.0, sweepExt);
        }
        if (b.rightLeg) {
          b.rightLeg.rotation.x = THREE.MathUtils.lerp(b.rightLeg.rotation.x - c * 0.62, -0.04, sweepExt);
          b.rightLeg.rotation.y = THREE.MathUtils.lerp(b.rightLeg.rotation.y, 0.0, sweepExt);
          b.rightLeg.rotation.z = THREE.MathUtils.lerp(b.rightLeg.rotation.z, 0.0, sweepExt);
        }
        if (b.rightFoot) {
          b.rightFoot.rotation.x = THREE.MathUtils.lerp(b.rightFoot.rotation.x, 0.55, sweepExt);
        }
        if (b.spine) b.spine.rotation.x += c * 0.14 - sweepExt * 0.18;
      } else {
        if (b.rightUpLeg) b.rightUpLeg.rotation.x -= c * 0.52;
        if (b.rightLeg) b.rightLeg.rotation.x -= c * 0.62;
        if (b.spine) b.spine.rotation.x += c * 0.22;
      }
      this.root.position.y = this.y - c * 0.20;
    }
    if (this.guardBlend > 0.01) {
      const g = this.guardBlend;
      if (b.leftArm) { b.leftArm.rotation.z += g * 0.28; b.leftArm.rotation.x += g * 0.22; }
      if (b.rightArm) { b.rightArm.rotation.z -= g * 0.28; b.rightArm.rotation.x -= g * 0.22; }
      if (b.leftForeArm) b.leftForeArm.rotation.z += g * 0.35;
      if (b.rightForeArm) b.rightForeArm.rotation.z -= g * 0.35;
      if (b.neck) b.neck.rotation.x += g * 0.14;
      if (b.spine2) b.spine2.rotation.x += g * 0.08;
    }

    // Subtle localized hit-reaction recoil on Mixamo bones (fractions of a second)
    if (this._recoil) {
      this._recoil.t += dt;
      if (this._recoil.t >= this._recoil.dur) {
        this._recoil = null;
    if (this.current) this.current.paused = false;
    this.crouchBlend = 0;
    this.guardBlend = 0;
    this.crouching = false;
    this.blocking = false;
      } else {
        const w = Math.sin((this._recoil.t / this._recoil.dur) * Math.PI);
        const s = this._recoil.side || 1;
        if (this._recoil.zone === 'head') {
          if (b.head) { b.head.rotation.x -= w * 0.55; b.head.rotation.y += w * 0.28 * s; }
          if (b.neck) b.neck.rotation.x -= w * 0.25;
          if (b.spine2) b.spine2.rotation.x -= w * 0.22;
        } else if (this._recoil.zone === 'body') {
          if (b.spine) b.spine.rotation.x += w * 0.38;
          if (b.spine2) b.spine2.rotation.x += w * 0.32;
          if (b.head) b.head.rotation.x += w * 0.16;
        } else if (this._recoil.zone === 'low') {
          if (b.spine) { b.spine.rotation.z += w * 0.22 * s; b.spine.rotation.x += w * 0.16; }
          if (b.hips) b.hips.rotation.z -= w * 0.14 * s;
          this.root.position.y = Math.max(-0.34, this.root.position.y - w * 0.06);
        } else if (this._recoil.zone === 'block') {
          if (b.spine2) { b.spine2.rotation.x -= w * 0.12; b.spine2.rotation.y += w * 0.08 * s; }
        }
      }
    }
    if (this.state === S.KO) {
      this.root.rotation.x = -Math.min(Math.PI * 0.46, this.stateTime * 3.2);
    } else if (this.sidestepTimer <= 0) {
      this.root.rotation.x = 0;
    }
  }

  resetForRound(side, roundNum = 1) {
    this.clearTint();
    if (this.superGlow) this.superGlow.intensity = 0;
    this.setOpacity(1);
    this._pullTo = null;
    this.frozenUntil = 0;
    this.sidestepTimer = 0;
    this.sidestepDir = 0;
    this.crouchBlend = 0;
    this.guardBlend = 0;
    this.health = this.maxHealth;
    this.meter = Math.min(FIGHT.maxMeter, this.meter);
    this.setWear(roundNum <= 1 ? 0 : Math.min(0.85, Math.max(this.wear * 0.85, (roundNum - 1) * 0.25)));
    this.combo = 0; this.comboDmg = 0;
    this.x = side === 1 ? -1.9 : 1.9;
    this.y = 0; this.z = 0;
    this.vx = 0; this.vy = 0; this.vz = 0;
    this.move = null;
    this.state = S.IDLE;
    this.hitstunUntil = 0;
    this.setFacing(side, true);
    this.root.position.set(this.x, 0, 0);
    this.root.rotation.x = 0;
    this.root.rotation.z = 0;
    this._recoil = null;
    if (this.current) this.current.paused = false;
    this.crouchBlend = 0;
    this.guardBlend = 0;
    this.crouching = false;
    this.blocking = false;
    this.setState(S.IDLE, { fade: 0 });
  }
}
