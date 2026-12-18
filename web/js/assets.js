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
    metallic: 'assets/models/textures/metallic.jpg',
    roughness: 'assets/models/textures/roughness.jpg',
  },
  atlas: {
    model: 'assets/models/atlas_robot.fbx',
    albedo: 'assets/models/textures/atlas_albedo.jpg',
    metallic: 'assets/models/textures/atlas_metallic.jpg',
    roughness: 'assets/models/textures/atlas_roughness.jpg',
  },
  tesla: {
    model: 'assets/models/tesla_robot.fbx',
    albedo: 'assets/models/textures/tesla_albedo.jpg',
    metallic: 'assets/models/textures/tesla_metallic.jpg',
    roughness: 'assets/models/textures/tesla_roughness.jpg',
  },
  agility: {
    model: 'assets/models/agility_robot.fbx',
    albedo: 'assets/models/textures/agility_albedo.jpg',
    metallic: 'assets/models/textures/agility_metallic.jpg',
    roughness: 'assets/models/textures/agility_roughness.jpg',
  },
  xpen: {
    model: 'assets/models/xpen_robot.fbx',
    albedo: 'assets/models/textures/xpen_albedo.jpg',
    metallic: 'assets/models/textures/xpen_metallic.jpg',
    roughness: 'assets/models/textures/xpen_roughness.jpg',
  },
  agility2: {
    model: 'assets/models/agility2_robot.fbx',
    albedo: 'assets/models/textures/agility2_albedo.jpg',
    metallic: 'assets/models/textures/agility2_metallic.jpg',
    roughness: 'assets/models/textures/agility2_roughness.jpg',
  },
  mecha: {
    model: 'assets/models/mecha_robot.fbx',
    albedo: 'assets/models/textures/mecha_albedo.jpg',
    metallic: 'assets/models/textures/mecha_metallic.jpg',
    roughness: 'assets/models/textures/mecha_roughness.jpg',
  },
};

const MMA_ANIM_MAP = {
  idle: 'idle_stance_midguard.fbx',
  guard: 'idle_stance_midguard.fbx',
  select_idle: 'idle_stance_midguard.fbx',
  jab: 'jab.fbx',
  cross: 'cross.fbx',
  hook: 'lead_hook.fbx',
  uppercut: 'lead_uppercut.fbx',
  strike_a: 'lead_elbow.fbx',
  strike_b: 'lead_elbow_uppercut_combo.fbx',
  strike_c: 'rear_hook.fbx',
  kick_front: 'lead_kick.fbx',
  kick_round: 'roundhouse_head_kick.fbx',
  sweep: 'leg_kick.fbx',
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
    const [fbx, albedo, metallic, roughness] = await Promise.all([
      fbxLoader.loadAsync(cfg.model),
      texLoader.loadAsync(cfg.albedo),
      texLoader.loadAsync(cfg.metallic),
      texLoader.loadAsync(cfg.roughness),
    ]);
    albedo.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      map: albedo,
      metalnessMap: metallic,
      roughnessMap: roughness,
      metalness: 0.15,
      roughness: 0.45,
    });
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
    return { scene: fbx };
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
  scene.traverse((o) => {
    if (o.isMesh || o.isSkinnedMesh) {
      o.castShadow = true;
      o.receiveShadow = false;
      o.frustumCulled = false; // skinned bounds are unreliable mid-animation
      // per-instance materials so freeze tints / teleport fades never leak
      // across fighters (mirror matches share the base GLTF materials)
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
    }
  });
  if (!ROBOT_ASSETS[id]) applyCostume(scene, id);
  return scene;
}
