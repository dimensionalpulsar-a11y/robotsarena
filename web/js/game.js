// FightSession: orchestrates one match (rounds, camera, hit-stop, timers).
import * as THREE from 'three';
import { Fighter, STATE } from './fighter.js';
import { Combat } from './combat.js';
import { AI } from './ai.js';
import { FIGHT } from './config.js';

const PHASE = { INTRO: 'intro', FIGHT: 'fight', ROUND_END: 'round_end', MATCH_END: 'match_end' };

export class FightSession {
  // mode: 'arcade' | 'versus'; p1/p2: roster cfgs
  constructor({ scene, camera, fx, audio, ui, input, p1, p2, mode, difficulty = 3 }) {
    Object.assign(this, { scene, camera, fx, audio, ui, input, mode });
    this.f1 = new Fighter(p1, 1);
    this.f2 = new Fighter(p2, -1);
    this.f1.opponent = this.f2;
    this.f2.opponent = this.f1;
    if (mode === 'arcade') this.cpu = new AI(this.f2, difficulty);
    this.combat = new Combat(scene, fx, audio);
    this.round = 1;
    this.phase = PHASE.INTRO;
    this.phaseTime = 0;
    this.timer = FIGHT.roundTime;
    this.timeScale = 1;
    this.hitStopUntil = 0;
    this.slowmoUntil = 0;
    this.now = 0;
    this.paused = false;
    this.onMatchEnd = null;
    this.camTarget = new THREE.Vector3();
    this.camPos = new THREE.Vector3(0, 1.4, 4.6);
    this.camVirtualDir = new THREE.Vector2(0, 1);
    this.introStep = -1;
  }

  async load() {
    await Promise.all([this.f1.load(), this.f2.load()]);
    this.scene.add(this.f1.root, this.f2.root);
    this.ui.setupHUD(this.f1, this.f2);
    this.startRound();
  }

  startRound() {
    this.f1.resetForRound(1, this.round);
    this.f2.resetForRound(-1, this.round);
    this.camVirtualDir.set(0, 1);
    const isPortrait = this.camera.aspect < 1;
    const startDist = isPortrait ? 10.6 : 7.4;
    this.camPos.set(0, isPortrait ? 1.85 : 1.75, startDist);
    this.camTarget.set(0, isPortrait ? 0.92 : 1.12, 0);
    this.combat.clearProjectiles();
    this.timer = FIGHT.roundTime;
    this.phase = PHASE.INTRO;
    this.phaseTime = 0;
    this.introStep = -1;
    this.ui.updateHealth(this.f1, this.f2, true);
    this.ui.updateMeters(this.f1, this.f2);
    this.ui.updateRounds(this.f1, this.f2);
    this.ui.updateTimer(this.timer);
  }

  destroy() {
    this.scene.remove(this.f1.root, this.f2.root);
    this.combat.clearProjectiles();
  }

  routeInput(fighter, playerIdx, dt) {
    let held, actions;
    if (playerIdx === 1 && this.cpu) {
      if (this.phase !== PHASE.FIGHT) { return; }
      const out = this.cpu.update(this.now);
      held = out.held;
      actions = out.actions;
    } else {
      held = this.input.held(playerIdx);
      actions = this.input.drainActions(playerIdx);
    }
    if (this.phase !== PHASE.FIGHT) return;

    fighter.inputHeld = held;
    for (const a of actions) {
      switch (a) {
        case 'lp': fighter.tryAttack(fighter.kit?.lp || 'jab', this.now); break;
        case 'hp': fighter.tryAttack(fighter.kit?.hp || 'cross', this.now); break;
        case 'lk': fighter.tryAttack(held.down ? 'sweep' : (fighter.kit?.lk || 'kick_front'), this.now); break;
        case 'hk': fighter.tryAttack(held.down ? 'sweep' : (fighter.kit?.hk || 'kick_round'), this.now); break;
        case 's1':
          if (fighter.tryAttack(fighter.kit.s1, this.now)) this.audio.play('metal');
          break;
        case 's2':
          if (fighter.tryAttack(fighter.kit.s2, this.now)) this.audio.play('metal');
          break;
        case 'super':
          if (fighter.tryAttack('super', this.now)) {
            this.audio.play('super');
            this.fx.impact(new THREE.Vector3(fighter.x, 1.15, fighter.z), '#ffd24d', 'energy');
            this.ui.updateMeters(this.f1, this.f2);
          }
          break;
        case 'jump':
          fighter.tryJump((held.right ? 1 : 0) - (held.left ? 1 : 0), this.now);
          this.audio.play('mech');
          break;
        case 'sidestep_in':
        case 'sidestep_out': {
          const dir = a === 'sidestep_in' ? -1 : 1;
          const res = fighter.trySidestep(dir, fighter.opponent, this.now);
          if (res.ok) this.audio.play('mech');
          if (res.counter) {
            this.slowmoUntil = (performance.now() / 1000) + 0.35;
            this.fx.impact(new THREE.Vector3(fighter.x, 1.15, fighter.z), '#00d4ff', 'energy');
            this.fx.addShake(0.18);
          }
          break;
        }
        case 'dash_left': fighter.tryDash(-1, this.now); this.audio.play('mech'); break;
        case 'dash_right': fighter.tryDash(1, this.now); this.audio.play('mech'); break;
        case 'dash_toward': fighter.tryDash(fighter.screenSign(), this.now); this.audio.play('mech'); break;
        default: break;
      }
    }
  }

  update(rawDt) {
    if (this.paused) return;
    const unscaledNow = performance.now() / 1000;

    // time scaling: hit-stop freezes, KO slow-mo
    let scale = 1;
    if (unscaledNow < this.hitStopUntil) scale = 0.02;
    else if (unscaledNow < this.slowmoUntil) scale = FIGHT.koSlowmo;
    const dt = Math.min(rawDt, 0.05) * scale;
    this.now += dt;
    this.phaseTime += dt;

    this.input.pollPads();

    switch (this.phase) {
      case PHASE.INTRO: this.updateIntro(); break;
      case PHASE.FIGHT: this.updateFight(dt); break;
      case PHASE.ROUND_END: this.updateRoundEnd(dt); break;
      case PHASE.MATCH_END: break;
      default: break;
    }

    // fighters always update (except during hard pause)
    this.routeInput(this.f1, 0, dt);
    this.routeInput(this.f2, 1, dt);
    this.f1.update(dt, this.now, this.phase === PHASE.FIGHT ? this.f1.inputHeld : null);
    this.f2.update(dt, this.now, this.phase === PHASE.FIGHT ? this.f2.inputHeld : null);

    if (this.phase === PHASE.FIGHT) {
      this.combat.update([this.f1, this.f2], dt, this.now);
      this.processEvents(unscaledNow);
    }

    // teleport flash effects
    for (const f of [this.f1, this.f2]) {
      if (f._teleportFx) {
        const c = f.cfg.accent;
        this.fx.impact(f._teleportFx.from, c, 'energy');
        if (f._teleportFx.to) this.fx.impact(f._teleportFx.to, c, 'energy');
        this.audio.play('whoosh');
        f._teleportFx = null;
      }
    }

    // landing / knockdown dust
    for (const f of [this.f1, this.f2]) {
      if ((f._prevY ?? 0) > 0.12 && f.y <= 0.01) {
        this.fx.burst(new THREE.Vector3(f.x, 0.12, 0), new THREE.Color('#b9a58a'), 'dust');
        this.audio.play('land');
      }
      f._prevY = f.y;
    }

    this.updateCamera(rawDt);
    this.fx.update(rawDt, this.camera);
  }

  updateIntro() {
    const t = this.phaseTime;
    if (this.introStep < 0 && t > 0.1) {
      this.introStep = 0;
      this.ui.banner(this.round === 1 ? 'ROUND 1' : this.round === 2 ? 'ROUND 2' : 'FINAL ROUND', 1100, 'round');
      this.audio.play('round');
    }
    if (this.introStep === 0 && t > 1.4) {
      this.introStep = 1;
      this.ui.banner('FIGHT!', 700, 'fight');
      this.audio.play('super');
    }
    if (this.introStep === 1 && t > 1.75) {
      this.phase = PHASE.FIGHT;
      this.phaseTime = 0;
    }
  }

  updateFight(dt) {
    // round timer
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      const winner = this.f1.health >= this.f2.health ? this.f1 : this.f2;
      const loser = winner === this.f1 ? this.f2 : this.f1;
      this.endRound(winner, loser, 'TIME UP');
      return;
    }
    this.ui.updateTimer(this.timer);
  }

  processEvents(unscaledNow) {
    for (const ev of this.combat.events) {
      if (ev.type === 'boom') {
        this.fx.addShake(0.4);
        this.audio.play('super');
        continue;
      }
      if (ev.type === 'hit' || ev.type === 'ko') {
        const accent = ev.attacker.cfg.accent;
        let kind = ev.move.spark;
        if (ev.move.launcher || (ev.move.knockdown && ev.move.name !== 'charge')) kind = 'launcher';
        if (ev.type === 'ko') kind = 'super';
        if (ev.shatter) {
          // ice shatter: big frosty burst
          this.fx.impact(ev.pos, '#aaeeff', 'super');
          this.fx.burst(ev.pos, new THREE.Color('#cceeff'), 'big');
          this.audio.play('punch3');
        } else if (ev.frozen) {
          this.fx.impact(ev.pos, '#66ddff', 'energy');
          this.fx.burst(ev.pos, new THREE.Color('#aaddff'), 'energy');
        }
        this.fx.impact(ev.pos, kind === 'energy' ? accent : '#ffcc88', kind);
        if (kind === 'big' || kind === 'super' || kind === 'launcher') {
          this.fx.burst(ev.pos, new THREE.Color('#aa2211'), 'blood');
        }
        this.fx.addShake(ev.move.shake);
        this.audio.play(ev.move.sfx || 'punch1');
        this.hitStopUntil = unscaledNow + FIGHT.hitStop * (ev.move.spark === 'big' ? 1.6 : 1);
        this.ui.updateHealth(this.f1, this.f2);
        this.ui.updateMeters(this.f1, this.f2);
        if (ev.attacker.combo >= 2) this.ui.showCombo(ev.attacker);
      } else if (ev.type === 'block') {
        this.fx.impact(ev.pos, '#8899ff', 'small');
        this.audio.play('block');
        this.ui.updateHealth(this.f1, this.f2);
        this.ui.updateMeters(this.f1, this.f2);
      } else if (ev.type === 'combo_end') {
        this.ui.hideCombo(ev.fighter);
      }
      if (ev.type === 'ko') {
        const winner = ev.attacker, loser = ev.defender;
        this.audio.play('ko');
        this.fx.addShake(0.5);
        this.slowmoUntil = unscaledNow + 1.4;
        this.endRound(winner, loser, loser.health <= 0 && winner.health >= winner.maxHealth ? 'FLAWLESS' : 'K.O.');
      }
    }
  }

  endRound(winner, loser, label) {
    if (this.phase !== PHASE.FIGHT) return;
    this.phase = PHASE.ROUND_END;
    this.phaseTime = 0;
    this.roundWinner = winner;
    this.roundLabel = label;
    winner.roundsWon += 1;
    this.ui.banner(label, 1400, label === 'K.O.' ? 'ko' : 'round');
    this.ui.updateRounds(this.f1, this.f2);
    if (label === 'TIME UP' && loser.state !== STATE.KO) {
      // loser slumps — reuse block anim briefly
    }
  }

  updateRoundEnd(dt) {
    const t = this.phaseTime;
    if (t > 1.6 && !this._winnerCelebrated) {
      this._winnerCelebrated = true;
      if (this.roundWinner.state !== STATE.KO) this.roundWinner.setState(STATE.VICTORY);
      this.ui.banner(`${this.roundWinner.cfg.name} WINS`, 1500, 'win');
    }
    if (t > 3.3) {
      this._winnerCelebrated = false;
      if (this.roundWinner.roundsWon >= FIGHT.roundsToWin) {
        this.phase = PHASE.MATCH_END;
        if (this.onMatchEnd) this.onMatchEnd(this.roundWinner, this.roundWinner === this.f1 ? this.f2 : this.f1);
      } else {
        this.round += 1;
        this.startRound();
      }
    }
  }

  updateCamera(dt) {
    const f1 = this.f1, f2 = this.f2;
    const midX = (f1.x + f2.x) * 0.5;
    const midZ = (f1.z + f2.z) * 0.5;
    const isPortrait = this.camera.aspect < 1;
    let cy = 1.15 + Math.max(f1.y, f2.y) * 0.35 - (isPortrait ? 0.2 : 0);
    const vx = f1.x - f2.x;
    const vz = f1.z - f2.z;
    const sep = Math.hypot(vx, vz);

    // Port of GatitoMimoso00/3D-Fighting-Camera perpendicular vector logic
    if (sep > 0.05) {
      const nvx = vx / sep;
      const nvz = vz / sep;
      let perpX = -nvz;
      let perpZ = nvx;
      // Scalar projection alignment: choose the perpendicular hemisphere closest to current camVirtualDir
      const dot = perpX * this.camVirtualDir.x + perpZ * this.camVirtualDir.y;
      if (dot < 0) {
        perpX = -perpX;
        perpZ = -perpZ;
      }
      this.camVirtualDir.set(perpX, perpZ).normalize();
    }

    // Wide zoom-out framing across PC 16:9, Android 16:9, and Android 9:16:
    // keep breathing room behind both fighters and open smoothly when stepping back.
    const halfTanH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) * Math.max(this.camera.aspect, 0.42);
    const sideMargin = isPortrait ? 1.65 : 2.15;
    const fitDist = (sep * 0.5 + sideMargin) / Math.max(halfTanH, 0.25);
    const baseDist = isPortrait ? (6.4 + sep * 1.15) : (4.8 + sep * 0.72);
    let dist = THREE.MathUtils.clamp(Math.max(baseDist, fitDist), isPortrait ? 8.2 : 5.8, isPortrait ? 19.8 : 13.5) - this.fx.punch * 0.3;
    let targetY = THREE.MathUtils.clamp(1.32 + dist * 0.068 + Math.max(f1.y, f2.y) * 0.3, 1.45, 2.55) - (isPortrait ? 0.08 : 0);

    if (this.phase === PHASE.ROUND_END && this.phaseTime < 1.6) {
      const loser = this.roundWinner === f1 ? f2 : f1;
      dist = 2.4;
      const tLook = new THREE.Vector3(loser.x, 0.9, loser.z);
      const tPos = new THREE.Vector3(
        loser.x + this.camVirtualDir.x * dist + 0.4,
        1.15,
        loser.z + this.camVirtualDir.y * dist
      );
      this.camTarget.lerp(tLook, 1 - Math.exp(-3.5 * dt));
      this.camPos.lerp(tPos, 1 - Math.exp(-3.5 * dt));
    } else {
      const tLook = new THREE.Vector3(midX, cy, midZ);
      const tPos = new THREE.Vector3(
        midX + this.camVirtualDir.x * dist,
        targetY,
        midZ + this.camVirtualDir.y * dist
      );
      this.camTarget.lerp(tLook, 1 - Math.exp(-7 * dt));
      this.camPos.lerp(tPos, 1 - Math.exp(-6 * dt));
    }

    // Update screen-right vector for A/D & blocking orientation (cross(camFwd, UP))
    const camFwdX = this.camTarget.x - this.camPos.x;
    const camFwdZ = this.camTarget.z - this.camPos.z;
    const camLen = Math.hypot(camFwdX, camFwdZ) || 1;
    const camRight = { x: -camFwdZ / camLen, z: camFwdX / camLen };
    f1.camRight = camRight;
    f2.camRight = camRight;

    // Subtle handheld sway
    const t = performance.now() / 1000;
    this.camera.position.set(
      this.camPos.x + Math.sin(t * 0.7) * 0.02,
      this.camPos.y + Math.sin(t * 1.1) * 0.012,
      this.camPos.z
    );
    this.camera.lookAt(this.camTarget);
  }
}
