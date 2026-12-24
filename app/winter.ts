import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => 1 - Math.pow(1 - clamp(n), 3);
const sCurve = (n: number) => {
  n = clamp(n);
  return n * n * (3 - 2 * n);
};
const pi = Math.PI;
const rand = (v: number) => {
  const n = Math.sin(v * 131.43 + 18.07) * 42712;
  return n - Math.floor(n);
};
function starShape() {
  const shape = new T.Shape();
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 5 + pi / 2,
      r = j % 2 ? 0.44 : 1;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    if (!j) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new T.ExtrudeGeometry(shape, {
    depth: 0.13,
    bevelThickness: 0.07,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
}

export function start(canvas: HTMLCanvasElement, opened: () => boolean) {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
    alpha: true,
  });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.1, 50);
  camera.position.z = 9;
  const pmrem = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  const studio = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = studio.texture;
  scene.environmentIntensity = 1.25;
  const light = new T.DirectionalLight(0xffedbd, 2.25);
  light.position.set(-3, 5, 4);
  scene.add(light);
  const edge = new T.DirectionalLight(0xffd478, 3);
  edge.position.set(2, 3, -4);
  scene.add(edge);
  const spark = new T.PointLight(0xffd38a, 0, 10, 2);
  spark.position.set(0.1, 0.55, 0.4);
  scene.add(spark);
  const gold = new T.MeshStandardMaterial({
    color: 0xffbd4c,
    metalness: 0.94,
    roughness: 0.21,
    side: T.DoubleSide,
  });
  const green = new T.MeshStandardMaterial({
    color: 0x046038,
    metalness: 0.65,
    roughness: 0.23,
  });
  const velvet = new T.MeshStandardMaterial({
    color: 0x025438,
    roughness: 0.37,
    metalness: 0.51,
  });
  const inside = new T.MeshStandardMaterial({
    color: 0x00331c,
    metalness: 0.32,
    roughness: 0.5,
  });
  const pale = new T.MeshStandardMaterial({
    color: 0xfbd282,
    metalness: 0.86,
    roughness: 0.25,
  });
  const star = starShape();
  function mesh(
    parent: T.Object3D,
    g: T.BufferGeometry,
    m: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const node = new T.Mesh(g, m);
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  function box(
    p: T.Object3D,
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    r = 0.025,
  ) {
    return mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), mat, x, y, z);
  }
  const gift = new T.Group(),
    lid = new T.Group();
  scene.add(gift);
  gift.add(lid);
  gift.visible = false;
  // Open box built up from four velvet walls, gilt edges and individual bands.
  for (const sign of [-1, 1]) {
    box(gift, 2, 1.52, 0.095, velvet, 0, -0.2, 0.95 * sign);
    box(gift, 0.095, 1.52, 1.86, velvet, sign * 0.95, -0.2, 0);
    box(gift, 0.37, 1.54, 0.042, gold, 0, -0.2, sign * 1.003, 0.01);
    box(gift, 0.042, 1.54, 0.37, gold, sign * 1.003, -0.2, 0, 0.01);
    for (const stripe of [-1, 1]) {
      box(
        gift,
        0.016,
        1.49,
        0.02,
        pale,
        0.225 * stripe,
        -0.2,
        sign * 1.001,
        0.007,
      );
      box(
        gift,
        0.02,
        1.49,
        0.016,
        pale,
        sign * 1.001,
        -0.2,
        0.225 * stripe,
        0.007,
      );
    }
    box(gift, 1.98, 0.04, 0.086, pale, 0, 0.56, sign * 0.95, 0.012);
    box(gift, 0.084, 0.04, 1.87, pale, 0.95 * sign, 0.56, 0, 0.012);
    for (const i of [-1, 1]) {
      for (const j of [0, 1, 2]) {
        const ornament = mesh(
          gift,
          star,
          pale,
          0.598 * i,
          -0.68 + j * 0.43,
          1 * sign,
        );
        ornament.scale.setScalar(j === 1 ? 0.112 : 0.052);
      }
    }
  }
  box(gift, 1.95, 0.09, 1.95, inside, 0, -0.91, 0);
  box(lid, 2.13, 0.38, 2.13, green, 0, 0, 0, 0.04);
  box(lid, 2.134, 0.041, 2.134, pale, 0, -0.15, 0, 0.019);
  box(lid, 0.37, 0.42, 2.155, gold, 0, 0, 0);
  box(lid, 2.155, 0.413, 0.37, gold, 0, 0, 0);
  // Folded double-sided ribbons with a curved cross section and a rolled edge.
  function ribbon(side: number, scale: number, angle: number) {
    const path = new T.CatmullRomCurve3(
      [
        [0, 0.28, 0],
        [0.4, 0.69, 0.01],
        [0.94, 0.81, 0.07],
        [1.04, 0.5, 0.03],
        [0.8, 0.32, 0],
        [0.32, 0.32, -0.04],
        [0, 0.32, 0],
      ].map(
        ([x, y, z]) =>
          new T.Vector3(x * scale * side, 0.23 + (y - 0.23) * scale, z),
      ),
    );
    const geometry = new T.BufferGeometry(),
      v: number[] = [],
      faces: number[] = [];
    for (let k = 0; k <= 42; k++) {
      const a = path.getPointAt(k / 42),
        t = path.getTangentAt(k / 42);
      for (let q = 0; q <= 8; q++) {
        const f = q / 4 - 1,
          lift = 0.038 * (1 - f * f);
        v.push(a.x - t.y * lift, a.y + t.x * lift, a.z + f * 0.157 * scale);
        const ix = k * 9 + q;
        if (k && q) faces.push(ix - 10, ix - 1, ix, ix - 10, ix, ix - 9);
      }
    }
    geometry.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    const loop = mesh(lid, geometry, gold);
    loop.rotation.y = angle;
  }
  for (const s of [-1, 1]) {
    ribbon(s, 1, 0.18);
    ribbon(s, 0.78, -0.83);
    ribbon(s, 0.66, 1.15);
  }
  box(lid, 0.38, 0.32, 0.44, gold, 0, 0.379, 0, 0.111);

  // Fluted glass and spun-gold Christmas ornaments on independent pendulums.
  const orb = new T.SphereGeometry(1, 64, 32);
  const pos = orb.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = pos.getY(i);
    const w =
      1 + 0.045 * Math.cos(Math.atan2(x, z) * 16) * Math.sqrt(1 - y * y);
    pos.setXYZ(i, x * w, y * 1.1, z * w);
  }
  orb.computeVertexNormals();
  const cap = new T.CylinderGeometry(0.244, 0.278, 0.25, 20),
    loop = new T.TorusGeometry(0.14, 0.033, 8, 22);
  const thread = new T.CylinderGeometry(0.009, 0.009, 1, 6);
  const decorations = [green, pale, gold, green].map((mat, i) => {
    const hook = new T.Group(),
      charm = new T.Group();
    scene.add(hook);
    hook.add(charm);
    const cord = mesh(hook, thread, pale);
    if (i === 2) {
      mesh(charm, star, gold);
    } else {
      mesh(charm, orb, mat);
      mesh(charm, cap, pale, 0, 1.14);
      mesh(charm, loop, gold, 0, 1.36);
      const ring = mesh(
        charm,
        new T.TorusGeometry(0.98, 0.024, 6, 48),
        pale,
        0,
        0.36,
      );
      ring.rotation.x = pi / 2;
      const rim = mesh(charm, ring.geometry, pale, 0, -0.36);
      rim.rotation.x = pi / 2;
    }
    return { hook, charm, cord };
  });

  const count = innerWidth < 700 ? 78 : 144;
  const foil = new T.MeshStandardMaterial({
    metalness: 0.65,
    roughness: 0.3,
    side: T.DoubleSide,
  });
  const stars = new T.InstancedMesh(star, gold, Math.ceil(count / 4));
  const paper = new T.InstancedMesh(
    new T.BoxGeometry(0.55, 1, 0.075),
    foil,
    count,
  );
  scene.add(paper, stars);
  stars.frustumCulled = paper.frustumCulled = false;
  const palette = [0xf5bc47, 0x53d99c, 0xfff4c7, 0xf3d685, 0xbe4838];
  for (let i = 0; i < count; i++)
    paper.setColorAt(i, new T.Color(palette[i % 5]));
  const tmp = new T.Object3D();
  const vh = 18 * Math.tan((39 * pi) / 360);
  let vw = vh,
    xPointer = 0,
    offset = 0,
    frame = 0,
    last = 0,
    giftStart = -100,
    blast = -100,
    answer = false;
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    vw = vh * camera.aspect;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, innerWidth < 670 ? 1.65 : 1.35),
    );
    renderer.setSize(innerWidth, innerHeight, false);
  }
  resize();
  const move = (e: PointerEvent) => {
    xPointer = e.clientX / innerWidth - 0.5;
  };
  addEventListener("resize", resize);
  addEventListener("pointermove", move);
  function draw(ms: number) {
    frame = requestAnimationFrame(draw);
    if (document.hidden) return;
    const t = ms / 1000,
      age = t - giftStart,
      elapsed = t - blast;
    const fast = age < 2.4 || elapsed < 3.2;
    if (ms - last < (fast ? 15 : 30)) return;
    last = ms;
    offset += (xPointer - offset) * 0.06;
    const mobile = innerWidth <= 800,
      small = innerWidth < 500,
      open = opened();
    const layout = open
      ? [
          [0.015, 0.28, 0.026],
          [0.986, 0.38, 0.021],
          [0.9, 0.18, 0.016],
          [0.943, 0.24, 0.019],
        ]
      : mobile
        ? [
            [0.038, 0.266, 0.032],
            [0.083, 0.19, 0.019],
            [0.91, 0.13, 0.021],
            [0.98, 0.32, 0.017],
          ]
        : [
            [0.378, 0.155, 0.03],
            [0.43, 0.201, 0.022],
            [0.329, 0.121, 0.014],
            [0.031, 0.269, 0.026],
          ];
    const min = Math.min(vw, vh);
    decorations.forEach(({ hook, charm, cord }, i) => {
      const [u, v, size] = layout[i];
      hook.visible =
        !(open && (mobile || i === 2 || i === 3)) &&
        !(mobile && !open && (i === 2 || i === 3 || (!small && i === 1))) &&
        !(age > 0.26 && age < 1.82);
      const r = size * min * (mobile ? 1.08 : 1.24),
        h =
          vh *
          (mobile
            ? Math.min(
                v,
                (0.32 * innerWidth) / innerHeight + (i === 0 ? 0.04 : 0),
              )
            : v);
      hook.position.set((u - 0.5) * vw, vh * 0.5, 0);
      hook.rotation.z =
        (Math.sin(t * (1.08 + i * 0.11) + i * 2) * 0.054 + offset * 0.1) *
        (open ? 0.36 : 1);
      charm.scale.setScalar(r);
      charm.position.y = -h;
      charm.rotation.y = Math.sin(t * 0.98 + i) * 0.75 + t * 0.29;
      const l = h - r * (i === 2 ? 0.93 : 1.44);
      const gap = mobile ? Math.min(0.8 * h, (64 * vh) / innerHeight) : 0;
      const w = mobile ? 0.18 : 0.28;
      cord.scale.set(w, Math.max(0.01, l - gap), w);
      cord.position.y = -(l + gap) / 2;
    });
    gift.visible = age >= 0 && age <= 2.27;
    if (gift.visible) {
      const arrive = ease(age / 0.72),
        lift = ease((age - 0.94) / 0.64),
        out = sCurve((age - 1.47) / 0.74);
      const scale = min * 0.18 * (0.25 + 0.75 * arrive);
      gift.position.set(
        0,
        vh *
          (-0.95 * (1 - arrive) -
            0.08 +
            0.035 * Math.sin(arrive * pi) -
            out * 1.05),
        0.3 + 1.3 * arrive,
      );
      gift.rotation.set(
        0.22 + 0.13 * Math.sin(2 * age),
        -1.5 + 1.92 * arrive + 0.16 * age,
        0.11 * Math.sin(5.8 * age) * (1 - lift) - out * 0.28,
      );
      gift.scale.setScalar(
        scale * (1 - 0.07 * Math.sin(pi * clamp((age - 0.74) / 0.25))),
      );
      lid.position.set(0.65 * lift, 0.63 + lift * 4.9, -lift * 1.12);
      lid.rotation.set(-lift * 1.2, lift * 1.23, -lift * 0.68);
      spark.position.set(
        0.1,
        gift.position.y + 0.77 * scale,
        gift.position.z + 0.15,
      );
      spark.intensity = lift * (1 - sCurve((age - 1.08) / 0.68)) * 15;
    } else spark.intensity = 0;
    paper.visible = stars.visible = elapsed >= 0 && elapsed < 3.12;
    if (paper.visible) {
      let k = 0,
        j = 0;
      for (let i = 0; i < count; i++) {
        const s = elapsed - rand(i) * 0.26;
        if (s < 0) continue;
        const angle = rand(10 * i + 423),
          speed = rand(i + 582),
          rot = rand(i + 78);
        const side = i % 2 ? 1 : -1;
        let x, y, z;
        if (answer) {
          x = side * vw * (0.47 - s * (0.12 + 0.38 * angle));
          y = vh * (-0.37 + s * (0.93 + speed * 0.74) - 0.71 * s * s);
          z = rot * 2.4;
        } else {
          x = vw * (angle - 0.5) * 0.89 * (1 - Math.exp(-2.6 * s));
          y = vh * (0.04 + s * (0.53 + speed * 0.89) - 0.68 * s * s);
          z = 1.3 + (rot - 0.4) * 3.6 * s;
        }
        tmp.position.set(x, y, z);
        tmp.rotation.set(s * 6 + rot * 3, s * (1 + rot * 11), s * 3 + i);
        const isStar = i % 4 === 0;
        tmp.scale.setScalar(
          min *
            (isStar ? 0.017 : 0.015) *
            (0.5 + rot) *
            ease(s / 0.15) *
            (1 - sCurve((s - 2.25) / 0.49)),
        );
        tmp.updateMatrix();
        if (isStar) stars.setMatrixAt(k++, tmp.matrix);
        else paper.setMatrixAt(j++, tmp.matrix);
      }
      stars.count = k;
      paper.count = j;
      stars.instanceMatrix.needsUpdate =
        paper.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(draw);
  return {
    gift() {
      giftStart = performance.now() / 1000;
      answer = false;
      blast = giftStart + 1;
    },
    celebrate() {
      answer = true;
      blast = performance.now() / 1000;
    },
    dispose() {
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
      const geometries = new Set<T.BufferGeometry>(),
        mats = new Set<T.Material>();
      scene.traverse((n) => {
        if (n instanceof T.Mesh) {
          geometries.add(n.geometry);
          mats.add(n.material);
        }
      });
      geometries.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      stars.dispose();
      paper.dispose();
      studio.dispose();
      renderer.dispose();
    },
  };
}
