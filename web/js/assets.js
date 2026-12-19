// Asset manager: caches character GLBs, animation sets, HDRIs, floor textures.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const gltfLoader = new GLTFLoader();
const fbxLoader = new FBXLoader();
const rgbeLoader = new RGBELoader();
const texLoader = new THREE.TextureLoader();

const ROBOT_ASSETS = {
  t800: {
    model: 'assets/models/humanoid_robot.fbx',
    albedo: 'assets/models/textures/albedo.jpg',
    damaged: 'assets/models/textures/t800_damaged.jpg',
    metallic: 'assets/models/textures/metallic.jpg',
    roughness: 'assets/models/textures/roughness.jpg',
  },
  atlas: {
    model: 'assets/models/atlas_robot.fbx',
    albedo: 'assets/models/textures/atlas_albedo.jpg',
    damaged: 'assets/models/textures/atlas_damaged.jpg',
    metallic: 'assets/models/textures/atlas_metallic.jpg',
    roughness: 'assets/models/textures/atlas_roughness.jpg',
  },
  tesla: {
    model: 'assets/models/tesla_robot.fbx',
    albedo: 'assets/models/textures/tesla_albedo.jpg',
    damaged: 'assets/models/textures/tesla_damaged.jpg',
    metallic: 'assets/models/textures/tesla_metallic.jpg',
    roughness: 'assets/models/textures/tesla_roughness.jpg',
  },
  agility: {
    model: 'assets/models/agility_robot.fbx',
    albedo: 'assets/models/textures/agility_albedo.jpg',
    damaged: 'assets/models/textures/agility_damaged.jpg',
    metallic: 'assets/models/textures/agility_metallic.jpg',
    roughness: 'assets/models/textures/agility_roughness.jpg',
  },
  xpen: {
    model: 'assets/models/xpen_robot.fbx',
    albedo: 'assets/models/textures/xpen_albedo.jpg',
    damaged: 'assets/models/textures/xpen_damaged.jpg',
    metallic: 'assets/models/textures/xpen_metallic.jpg',
    roughness: 'assets/models/textures/xpen_roughness.jpg',
  },
  mecha: {
    model: 'assets/models/mecha_robot.fbx',
    albedo: 'assets/models/textures/mecha_albedo.jpg',
    damaged: 'assets/models/textures/mecha_damaged.jpg',
    metallic: 'assets/models/textures/mecha_metallic.jpg',
    roughness: 'assets/models/textures/mecha_roughness.jpg',
  },
};

const MMA_ANIM_MAP = {
  idle: 'idle_stance_midguard.fbx',
  guard: 'idle_stance_midguard.fbx',
  select_idle: 'ginga.fbx',
  select_pose: 'ginga.fbx',
  ginga: 'ginga.fbx',
  taunt: 'taunt.fbx',
  entry: 'entry.fbx',
  victory_yes: 'victory_arrow.fbx',
  victory_dance: 'taunt.fbx',
  block: 'block.fbx',
  body_block: 'body_block.fbx',
  roll: 'dodge_evade.fbx',
  hit_body: 'taking_punch.fbx',
  hit_head: 'receive_uppercut.fbx',
  launched: 'receive_uppercut.fbx',
  jab: 'jab.fbx',
  cross: 'cross.fbx',
  jab_cross: 'jab_cross.fbx',
  hook: 'lead_hook.fbx',
  rear_hook: 'rear_hook.fbx',
  hook_heavy: 'hook_punch.fbx',
  uppercut: 'lead_uppercut.fbx',
  body_uppercut: 'rear_body_uppercut.fbx',
  strike_a: 'lead_elbow.fbx',
  rear_elbow: 'rear_elbow.fbx',
  strike_b: 'lead_elbow_uppercut_combo.fbx',
  strike_c: 'hook_punch.fbx',
  headbutt: 'headbutt.fbx',
  fist_barrage: 'fist_fight_a.fbx',
  flurry_body: 'punching_bag.fbx',
  kick_front: 'lead_kick.fbx',
  teep: 'teep.fbx',
  low_kick: 'leg_kick.fbx',
  body_kick: 'rear_body_kick.fbx',
  kick_round: 'roundhouse_head_kick.fbx',
  sweep: 'leg_kick.fbx',
  knee: 'rear_knee.fbx',
  clinch_knee: 'clinch_knee.fbx',
  martelo: 'martelo.fbx',
  spin_kick: 'chapa_giratoria.fbx',
  hurricane_kick: 'hurricane_kick.fbx',
  single_leg: 'single_leg.fbx',
  double_leg: 'double_leg.fbx',
  super_combo: 'rear_body_kick.fbx',
};

const cache = new Map();

async function once(key, fn) {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
}

export function loadCharacter(id) {
  return once(`char:${id}`, async () => {
    const cfg = ROBOT_ASSETS[id];
    if (!cfg) return gltfLoader.loadAsync(`assets/characters/${id}.glb`);
    const [fbx, albedo, damaged, metallic, roughness] = await Promise.all([
      fbxLoader.loadAsync(cfg.model),
      texLoader.loadAsync(cfg.albedo),
      texLoader.loadAsync(cfg.damaged),
      texLoader.loadAsync(cfg.metallic),
      texLoader.loadAsync(cfg.roughness),
    ]);
    albedo.colorSpace = THREE.SRGBColorSpace;
    damaged.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      map: albedo,
      metalnessMap: metallic,
      roughnessMap: roughness,
      metalness: 0.15,
      roughness: 0.45,
    });
    mat.userData.damagedTex = damaged;
    fbx.traverse((o) => {
      if (o.isMesh || o.isSkinnedMesh) {
        o.castShadow = true;
        o.receiveShadow = false;
        o.frustumCulled = false;
        o.material = mat;
      }
    });
    const box = new THREE.Box3().setFromObject(fbx);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scaleFactor = size.y > 0 ? 1.8 / size.y : 0.01;
    fbx.scale.setScalar(scaleFactor);
    const scaledBox = new THREE.Box3().setFromObject(fbx);
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);
    fbx.position.set(-center.x, -scaledBox.min.y, -center.z);
    return { scene: fbx, damagedTex: damaged };
  });
}

export function loadAnims(gender) {
  return once(`anims:${gender}`, async () => {
    const clips = new Map();
    const entries = Object.entries(MMA_ANIM_MAP);
    await Promise.all(
      entries.map(async ([name, file]) => {
        try {
          const animFBX = await fbxLoader.loadAsync(`assets/mma_fbx/${file}`);
          const clip = animFBX.animations && animFBX.animations[0];
          if (clip) {
            const cloned = clip.clone();
            cloned.name = name;
            cloned.tracks = cloned.tracks.filter((t) => !t.name.endsWith('.position'));
            clips.set(name, cloned);
          }
        } catch {
          // ignore missing optional clip
        }
      })
    );
    return clips;
  });
}

export function loadHDRI(path) {
  return once(`hdri:${path}`, async () => {
    const tex = await rgbeLoader.loadAsync(path);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    return tex;
  });
}

export function loadFloorSet(slug) {
  return once(`floor:${slug}`, async () => {
    const [diff, nor, rough] = await Promise.all([
      texLoader.loadAsync(`assets/env/${slug}_diff_1k.jpg`),
      texLoader.loadAsync(`assets/env/${slug}_nor_gl_1k.jpg`),
      texLoader.loadAsync(`assets/env/${slug}_rough_1k.jpg`),
    ]);
    diff.colorSpace = THREE.SRGBColorSpace;
    for (const t of [diff, nor, rough]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
    }
    return { diff, nor, rough };
  });
}

// Instantiate a fresh skinned character scene (clone via SkeletonUtils-style deep clone)
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';

import { applyCostume } from './costumes.js';

export async function instantiateCharacter(id) {
  const gltf = await loadCharacter(id);
  const scene = skeletonClone(gltf.scene);
  const damagedTex = gltf.damagedTex || null;
  scene.traverse((o) => {
    if (o.isMesh || o.isSkinnedMesh) {
      o.castShadow = true;
      o.receiveShadow = false;
      o.frustumCulled = false; // skinned bounds are unreliable mid-animation
      // per-instance materials so freeze tints / damage wear / fades never leak across fighters
      const mats = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : [o.material.clone()];
      for (const m of mats) {
        if (damagedTex) {
          m.userData.damageUniform = { value: 0 };
          m.customProgramCacheKey = () => `robot_wear_${id}`;
          m.onBeforeCompile = (shader) => {
            shader.uniforms.uDamagedMap = { value: damagedTex };
            shader.uniforms.uDamage = m.userData.damageUniform;
            shader.fragmentShader =
              'uniform sampler2D uDamagedMap;\nuniform float uDamage;\n' +
              shader.fragmentShader.replace(
                '#include <map_fragment>',
                `#include <map_fragment>
                 #ifdef USE_MAP
                   if (uDamage > 0.005) {
                     vec4 dmgTex = texture2D(uDamagedMap, vMapUv);
                     float n1 = sin(vMapUv.x * 29.0 + sin(vMapUv.y * 19.0) * 2.5) * cos(vMapUv.y * 31.0);
                     float n2 = sin((vMapUv.x + vMapUv.y) * 67.0) * 0.5 + 0.5;
                     float patchVal = clamp((n1 * 0.35 + 0.5) * 0.7 + n2 * 0.3, 0.0, 1.0);
                     float dmgCurve = pow(clamp(uDamage, 0.0, 1.0), 0.55);
                     float mask = smoothstep(0.95 - dmgCurve * 1.15, 1.08 - dmgCurve * 0.85, patchVal);
                     vec3 rustTint = mix(dmgTex.rgb * 0.75, vec3(0.26, 0.09, 0.03), 0.42 * n2);
                     diffuseColor.rgb = mix(diffuseColor.rgb, rustTint, clamp(mask * (0.45 + 0.55 * dmgCurve), 0.0, 0.96));
                     diffuseColor.rgb *= (1.0 - mask * dmgCurve * 0.25);
                   }
                 #endif`
              );
          };
        }
      }
      o.material = Array.isArray(o.material) ? mats : mats[0];
    }
  });
  if (!ROBOT_ASSETS[id]) applyCostume(scene, id);
  return scene;
}
