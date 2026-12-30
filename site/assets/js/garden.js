// Procedural, original concept gardens. No external models or textures.
import * as THREE from '../vendor/three.min.js';

const THEMES = {
  shade:   {sky:0xe9dcc6, ground:0xc9ab84, path:0xe6dccb, wall:0xb4704f, leaf:[0x4f6b45,0x6d8555,0x86985f], bloom:0xc4487a, water:0x4f8f96},
  coast:   {sky:0xcfe3ea, ground:0xdcc9a0, path:0xb8a58a, wall:0xf0ece2, leaf:[0x2f7452,0x4d9166,0x8aa86a], bloom:0xf4f1e8, water:0x3d8fb0},
  terrace: {sky:0xd5dee6, ground:0x7f9464, path:0xaaa296, wall:0x8d877c, leaf:[0x2e5340,0x55724a,0x9a7a3e], bloom:0x7a63ad, water:0x5a8ea8}
};

// Deterministic random so every visit shows the same garden.
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

export function createGarden(canvas, themeName = 'shade', {lite = false, preserve = false} = {}) {
  const t = THEMES[themeName], rnd = seeded(themeName.length * 977 + 13);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: preserve});
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.25 : 2));
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(t.sky);
  scene.fog = new THREE.Fog(t.sky, 35, 95);
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 200);

  scene.add(new THREE.HemisphereLight(0xffffff, t.ground, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.2);
  sun.position.set(14, 22, 8);
  sun.castShadow = !lite;
  Object.assign(sun.shadow.camera, {left:-35, right:35, top:45, bottom:-45, far:90});
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);

  const mat = (color, extra) => new THREE.MeshStandardMaterial({color, roughness:.9, ...extra});
  const add = (geo, m, x, y, z, cast = true) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; scene.add(o); return o;
  };
  const box = (w, h, d, c, x, y, z) => add(new THREE.BoxGeometry(w, h, d), mat(c), x, y, z);
  // Terrace theme rises in steps as you walk in.
  const level = z => themeName === 'terrace' ? Math.min(3, Math.max(0, Math.floor((6 - z) / 10))) * .7 : 0;

  add(new THREE.PlaneGeometry(200, 200), mat(t.ground), 0, -.02, 0, false).rotation.x = -Math.PI / 2;
  for (let i = 1; i <= 3 && themeName === 'terrace'; i++) {
    const front = 6 - i * 10, len = front + 46;
    box(28, i * .7, len, t.ground, 0, i * .35, front - len / 2);
    box(28, .18, .5, t.wall, 0, i * .7, front);
  }
  for (let z = 18; z > -38; z -= 1.25)
    box(3.2, .08, 1.05, t.path, Math.sin(z * .09) * 1.6, level(z) + .05, z);

  // Water: reflecting pool and rill beside the path.
  const water = mat(t.water, {roughness:.15, metalness:.35});
  [[-6.2, -6, 4.4, 9], [6, -24, 3.6, 7]].forEach(([x, z, w, d]) => {
    box(w + .5, .35, d + .5, t.wall, x, level(z) + .17, z);
    add(new THREE.BoxGeometry(w, .06, d), water, x, level(z) + .37, z, false);
  });

  // Boundary walls, pergola, benches.
  [-13, 13].forEach(x => box(.6, 2.6, 62, t.wall, x, 1.3, -12));
  box(26.6, 3.2, .6, t.wall, 0, level(-42) + 1.6, -42);
  for (let z = -13; z >= -19; z -= 1.5) {
    [-2.6, 2.6].forEach(x => box(.18, 3, .18, 0x6b4a32, x, level(z) + 1.5, z));
    box(6, .14, .3, 0x6b4a32, 0, level(z) + 3.05, z);
  }
  [[3.6, -4], [-3.8, -28]].forEach(([x, z]) => {
    box(.8, .18, 2.4, 0x8a6244, x, level(z) + .55, z);
    box(.6, .45, .2, t.wall, x, level(z) + .23, z - .9);
    box(.6, .45, .2, t.wall, x, level(z) + .23, z + .9);
  });

  // Planting uses instancing: thousands of leaves, few draw calls.
  const clear = (x, z) => Math.abs(x - Math.sin(z * .09) * 1.6) > 2.6 &&
    !(x < -3.4 && x > -9 && z < -1 && z > -11) && !(x > 3.7 && x < 8.3 && z < -20 && z > -28);
  const dummy = new THREE.Object3D();
  const scatter = (geo, color, count, place) => {
    const inst = new THREE.InstancedMesh(geo, mat(color, {flatShading:true}), count);
    for (let i = 0; i < count; i++) {
      let x, z;
      do { x = rnd() * 24 - 12; z = rnd() * 56 - 40; } while (!clear(x, z));
      place(dummy, x, level(z), z, i);
      dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
    }
    inst.castShadow = !lite; inst.receiveShadow = true; scene.add(inst); return inst;
  };
  const n = lite ? .45 : 1;
  const clump = new THREE.IcosahedronGeometry(.45, 0);
  t.leaf.forEach(c => scatter(clump, c, Math.round(260 * n), (d, x, y, z) => {
    d.position.set(x, y + .2, z); d.rotation.set(rnd(), rnd() * 6, rnd());
    d.scale.setScalar(.4 + rnd() * .9); d.scale.y *= .7;
  }));
  const blade = new THREE.ConeGeometry(.05, .9, 4);
  scatter(blade, t.leaf[2], Math.round(1400 * n), (d, x, y, z) => {
    d.position.set(x, y + .35, z); d.rotation.set((rnd() - .5) * .7, 0, (rnd() - .5) * .7); d.scale.setScalar(.6 + rnd());
  });
  scatter(new THREE.IcosahedronGeometry(.09, 0), t.bloom, Math.round(600 * n), (d, x, y, z) => {
    d.position.set(x, y + .35 + rnd() * .5, z); d.scale.setScalar(.7 + rnd());
  });

  // Trees: broad canopy (shade), palm (coast), conifer (terrace).
  const spots = [[-8,10],[8.5,7],[-9.5,0],[7,-3],[10,-13],[-8,-17],[-10,-25],[-6,-34],[9,-33],[4.5,-37],[11,-22],[-11,13]];
  const bark = mat(0x6b5240);
  spots.forEach(([x, z], i) => {
    const y = level(z), leaf = mat(t.leaf[i % 2], {flatShading:true}), s = .85 + rnd() * .4;
    if (themeName === 'coast') {
      const h = 5 * s;
      add(new THREE.CylinderGeometry(.12, .24, h, 7), bark, x, y + h / 2, z);
      const crown = new THREE.Group(); crown.position.set(x, y + h, z); scene.add(crown);
      for (let k = 0; k < 9; k++) {
        const arm = new THREE.Group(); arm.rotation.y = k * Math.PI * 2 / 9; crown.add(arm);
        const f = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.8, 4), leaf);
        f.scale.z = .15; f.rotation.z = -Math.PI / 2 - .35; f.position.set(1.3, -.3, 0); f.castShadow = true; arm.add(f);
      }
    } else if (themeName === 'terrace' && i % 3) {
      add(new THREE.CylinderGeometry(.15, .25, 1.4, 7), bark, x, y + .7, z);
      for (let k = 0; k < 4; k++)
        add(new THREE.ConeGeometry((1.8 - k * .33) * s, 1.8 * s, 9), leaf, x, y + (1.9 + k * .95) * s, z);
    } else {
      add(new THREE.CylinderGeometry(.14, .28, 2.8 * s, 7), bark, x, y + 1.4 * s, z);
      for (let k = 0; k < 7; k++)
        add(new THREE.IcosahedronGeometry((.8 + rnd() * .7) * s, 1), leaf,
          x + (rnd() - .5) * 2.4, y + 3.2 * s + rnd() * .9, z + (rnd() - .5) * 2.4);
    }
  });

  const route = new THREE.CatmullRomCurve3([
    [0, 9, 26], [1.5, 3.2, 14], [1, 2.1, 3], [-2, 2.2, -7], [-.5, 2.4, -16], [1.5, 3.3, -25], [0, 4.6, -31]
  ].map(p => new THREE.Vector3(...p)));

  const resize = (w = canvas.clientWidth, h = canvas.clientHeight) => {
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w < h ? 72 : 55; camera.updateProjectionMatrix();
  };
  return {
    camera, resize, level,
    render: () => renderer.render(scene, camera),
    // p runs 0..1 along the walkthrough.
    along(p) {
      camera.position.copy(route.getPoint(p));
      const ahead = route.getPoint(Math.min(1, p + .12));
      ahead.z -= 5; ahead.y = 1.2 + level(ahead.z);
      camera.lookAt(ahead);
    }
  };
}
