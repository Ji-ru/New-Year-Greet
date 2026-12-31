/* Teddy as a real 3D plush bear: soft fur, blinking eyes, and arms, legs and head that move. */
window.makeBear = function (T, { C, flower, girl = false }) {
  const FUR = C(girl ? 0xf7b6c4 : 0xc98d62), CREAM = C(0xfff0e0), PINK = C(girl ? 0xffe3ea : 0xffb0c6), BLUSH = C(girl ? 0xff6f92 : 0xff8a9c);
  const SHELLS = 12;
  // colours that melt into each other at the edge
  const melt = (d, inside, wide = 0.16) => FUR.clone().lerp(inside, Math.max(0, Math.min(1, (1 - d) / wide + 0.5)));
  const furs = [];

  // soft round pieces joined into one shape: [x, y, z, rx, ry, rz, colour or colour(point)]
  function lump(parts) {
    const pos = [], nor = [], col = [], idx = [], len = [];
    for (const [x, y, z, rx, ry, rz, paint, seg = 26, plushness = 1] of parts) {
      const g = new T.SphereGeometry(1, seg, Math.round(seg * 0.7)), p = g.attributes.position, base = pos.length / 3;
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = new T.Vector3(a / rx, b / ry, c / rz).normalize();
        pos.push(x + a * rx, y + b * ry, z + c * rz); nor.push(n.x, n.y, n.z);
        const k = typeof paint === 'function' ? paint(a, b, c) : paint;
        col.push(k.r, k.g, k.b); len.push(typeof plushness === 'function' ? plushness(x + a * rx, y + b * ry, c) : plushness);
      }
      for (const i of g.index.array) idx.push(base + i);
    }
    return { pos, nor, col, idx, len };
  }

  const NOISE = `
    float h3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
  const skin = new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color(0.86, 0.8, 0.78), roughness: 1, envMapIntensity: 0.4, transparent: true });
  const furMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.62, transparent: true });
  furMat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float shell; attribute float len; varying float vShell; varying vec3 vRoot;' + NOISE)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vShell = shell; vRoot = position;
        vec3 comb = vec3(n3(position*4.)-.5, -.4, n3(position*4.+9.)-.5);
        transformed += (normal * shell * .062 + comb * shell * shell * .022) * len;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vShell; varying vec3 vRoot;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float soft = n3(vRoot*7.), hair = n3(vRoot*62.)*.62 + n3(vRoot*31.+4.)*.38;
        float a = 1. - smoothstep(hair*1.15 - .12, hair*1.15 + .2, vShell);   // each hair thins out softly
        if (a < .06) discard;
        diffuseColor.a = a;
        diffuseColor.rgb *= mix(.8, 1.1, vShell) * (.95 + soft*.1);`)
      .replace('#include <output_fragment>', '').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
        float edge = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 2.4);
        outgoingLight += diffuseColor.rgb * edge * vec3(.62, .42, .5);        // light caught in the fluff around him
        gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
  };

  function plush(parent, parts) {
    const { pos, nor, col, idx, len } = lump(parts);
    const fill = (g) => {
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setAttribute('len', new T.Float32BufferAttribute(len, 1));
      g.setIndex(idx);
      return g;
    };
    const under = new T.Mesh(fill(new T.BufferGeometry()), skin);
    under.castShadow = true; under.renderOrder = 5;
    const g = fill(new T.InstancedBufferGeometry());
    g.instanceCount = SHELLS;
    g.setAttribute('shell', new T.InstancedBufferAttribute(Float32Array.from({ length: SHELLS }, (_, i) => (i + 1) / SHELLS), 1));
    const fur = new T.Mesh(g, furMat);
    fur.frustumCulled = false; fur.receiveShadow = true; fur.renderOrder = 5.1;
    parent.add(under, fur);
    furs.push(g);
  }
  const joint = (parent, x, y, z) => { const j = new T.Group(); j.position.set(x, y, z); parent.add(j); return j; };
  const shiny = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color: C(color), roughness: 0.25, transparent: true }, extra));
  const bit = (parent, geo, mat, x, y, z, order = 5.2) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.renderOrder = order; parent.add(m); return m; };
  const ball = new T.SphereGeometry(1, 24, 18);

  /* ---- the body ---- */
  const root = new T.Group();          // stands on y = 0, about 2.6 tall
  const body = joint(root, 0, 0, 0);
  plush(body, [[0, 0.84, 0, 0.53, 0.53, 0.46, (a, b, c) => (c > 0.1 ? melt(Math.hypot(a / 0.64, (b + 0.08) / 0.7), CREAM) : FUR), 56]]);

  // his fur is trimmed short around the eyes and mouth
  const trim = (x, y, c) => { if (c < 0) return 1; const d = Math.min(Math.hypot(Math.abs(x) - 0.295, y - 0.475) / 0.2, Math.hypot(x / 1.35, y - 0.31) / 0.25); return Math.max(0.08, Math.min(1, (d - 0.7) * 1.8)); };
  const head = joint(body, 0, 1.2, 0.03);
  const cheeks = (a, b, c) => { const d = Math.hypot(Math.abs(a) - 0.6, (b + 0.25) * 1.25); return c > 0.1 && d < 0.3 ? FUR.clone().lerp(BLUSH, Math.min(0.85, 1.5 * (1 - d / 0.3))) : FUR; };
  plush(head, [
    [0, 0.5, 0, 0.75, 0.63, 0.6, cheeks, 72, trim],
    [0, 0.31, 0.49, 0.245, 0.175, 0.17, CREAM, 36, 0.35],
    ...[-1, 1].map((d) => [d * 0.55, 0.98, -0.04, 0.225, 0.225, 0.14, (a, b, c) => (c > 0 ? melt(Math.hypot(a, b) / 0.72, PINK, 0.3) : FUR), 36, 0.8])
  ]);
  const eyes = [-1, 1].map((d) => {
    const e = joint(head, d * 0.295, 0.475, 0.588);
    const eye = bit(e, ball, shiny(0x1d0d12, { roughness: 0.08, envMapIntensity: 1.6 }), 0, 0, 0); eye.scale.set(0.108, 0.122, 0.055); e.rotation.y = d * 0.36;
    const white = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false });
    bit(e, ball, white, -0.034, 0.044, 0.044, 5.3).scale.set(0.036, 0.036, 0.014);
    bit(e, ball, white, 0.036, -0.044, 0.044, 5.3).scale.set(0.018, 0.018, 0.01);
    return e;
  });
  // happy closed eyes, and cheeks that glow when he is kilig
  const glad = [-1, 1].map((d) => { const m = bit(head, new T.TorusGeometry(0.085, 0.017, 8, 20, Math.PI), shiny(0x1d0d12), d * 0.285, 0.455, 0.645, 5.35); m.rotation.y = d * 0.36; m.visible = false; return m; });
  const soft = document.createElement('canvas'); soft.width = soft.height = 64;
  { const g = soft.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(255,70,125,.95)'); f.addColorStop(0.5, 'rgba(255,80,135,.5)'); f.addColorStop(1, 'rgba(255,90,140,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); }
  const softTex = new T.CanvasTexture(soft); softTex.encoding = T.sRGBEncoding;
  const glowing = [-1, 1].map((d) => { const m = bit(head, new T.PlaneGeometry(0.46, 0.36), new T.MeshBasicMaterial({ map: softTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), d * 0.5, 0.3, 0.56, 5.3); m.rotation.y = d * 0.62; return m; });
  bit(head, ball, shiny(0x5a2f22, { roughness: 0.35 }), 0, 0.385, 0.67).scale.set(0.078, 0.055, 0.045);
  const onMuzzle = (x, y) => new T.Vector3(x, y, 0.49 + 0.195 * Math.sqrt(Math.max(0, 1 - (x / 0.285) ** 2 - ((y - 0.31) / 0.215) ** 2)));
  const smile = [-1, 1].map((d) => new T.CatmullRomCurve3([[0, 0.35], [0, 0.295], [0.035, 0.252], [0.08, 0.25], [0.115, 0.29]].map(([x, y]) => onMuzzle(d * x, y))));
  smile.forEach((c) => bit(head, new T.TubeGeometry(c, 24, 0.0115, 6), shiny(0x4a231c, { roughness: 0.7 }), 0, 0, 0));

  if (girl) {
    // a big satin ribbon, long lashes and a small bow at her neck
    const satin = shiny(0xee3f80, { roughness: 0.32 }), deep = shiny(0xc9245f, { roughness: 0.4 });
    const ribbon = (parent, x, y, z, size, tilt) => {
      const b = joint(parent, x, y, z); b.scale.setScalar(size); b.rotation.z = tilt;
      [-1, 1].forEach((d) => {
        const g = new T.SphereGeometry(1, 32, 24), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 1) / 2; p.setXYZ(i, p.getX(i), p.getY(i) * (0.42 + 0.75 * u) * (1 + Math.sin(p.getZ(i) * 5) * 0.05), p.getZ(i) * (0.55 + 0.45 * u)); }
        g.computeVertexNormals();
        const loop = bit(b, g, satin, d * 0.27, 0.03, 0); loop.scale.set(d * 0.27, 0.2, 0.12); loop.rotation.z = d * 0.22; loop.castShadow = true;
        if (d < 0) loop.material = Object.assign(satin.clone(), { side: T.DoubleSide });
        const dip = bit(b, ball, deep, d * 0.3, 0.05, 0.085, 5.3); dip.scale.set(0.13, 0.055, 0.045); dip.rotation.z = d * 0.25;
        const tail = bit(b, ball, satin, d * 0.15, -0.2, -0.01); tail.scale.set(0.075, 0.19, 0.03); tail.rotation.z = d * 0.5;
      });
      bit(b, ball, satin, 0, 0.02, 0.07, 5.4).scale.set(0.095, 0.1, 0.085);
      return b;
    };
    ribbon(head, 0.47, 1.02, 0.2, 0.9, -0.5);      // to one side, leaving room for her crown
    ribbon(body, 0, 1.13, 0.5, 0.5, 0);
    eyes.forEach((e, i) => [0.5, 0.95, 1.4].forEach((a) => { const d = i ? 1 : -1, l = bit(e, ball, shiny(0x1d0d12), d * Math.cos(a) * 0.125, Math.sin(a) * 0.138, 0.01); l.scale.set(0.034, 0.01, 0.01); l.rotation.z = d > 0 ? a : Math.PI - a; }));
  } else {
  // his pink hat with a soft knot on top
  const hat = joint(head, -0.1, 1.06, 0.04); hat.rotation.z = 0.16; hat.scale.setScalar(0.95);
  const cloth = shiny(0xf583ad, { roughness: 0.8, side: T.DoubleSide }), hem = shiny(0xffb3cd, { roughness: 0.75 });
  const dome = bit(hat, new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), cloth, 0, 0.03, 0); dome.scale.set(0.36, 0.27, 0.34); dome.castShadow = true;
  const roll = bit(hat, new T.TorusGeometry(0.345, 0.062, 12, 40), hem, 0, 0.045, 0); roll.rotation.x = Math.PI / 2; roll.scale.y = 0.96;
  [-1, 1].forEach((d) => { const p = bit(hat, ball, cloth, d * 0.115, 0.385, 0); p.scale.set(0.15, 0.075, 0.09); p.rotation.z = d * 0.6; });
  bit(hat, ball, hem, 0, 0.315, 0.01).scale.set(0.07, 0.065, 0.075);

  }

  const legs = [-1, 1].map((d) => {
    const l = joint(root, d * 0.26, 0.42, 0);
    plush(l, [[0, -0.1, 0, 0.24, 0.29, 0.25, FUR, 32], [d * 0.03, -0.25, 0.11, 0.225, 0.165, 0.28, FUR, 32]]);
    return l;
  });
  const arms = [-1, 1].map((d) => {
    const a = joint(body, d * 0.46, 1.06, 0.08);
    plush(a, [[0, -0.25, 0, 0.165, 0.36, 0.175, FUR, 32], [0, -0.52, 0.02, 0.19, 0.185, 0.185, FUR, 32], [0, -0.53, 0.165, 0.12, 0.12, 0.1, CREAM, 28, 0.7]]);
    return a;
  });
  const paws = arms.map((a) => joint(a, 0, -0.56, 0.12));
  const posy = new T.Group();            // the bouquet is its own thing, so it can change paws
  if (!girl) {
  // a wrapped bouquet in his other paw: ruffled paper, a satin bow, and a dome of flowers
  const bunch = joint(posy, 0, 0, 0); bunch.rotation.set(-0.12, 0, 0); bunch.position.set(0, -0.1, 0.12);
  const wrap = (r, h, y, color, waves, order) => {
    const g = new T.CylinderGeometry(r, 0.06, h, 72, 10, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = (p.getY(i) + h / 2) / h, a = Math.atan2(p.getZ(i), p.getX(i));
      const k = 1 + Math.sin(a * waves) * 0.075 * u * u + u * u * u * 0.12;       // folds that open toward the top
      p.setXYZ(i, p.getX(i) * k, p.getY(i) + Math.cos(a * waves) * 0.035 * u * u, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    const m = bit(bunch, g, shiny(color, { roughness: 0.7, side: T.DoubleSide, envMapIntensity: 0.7, emissive: C(color).multiplyScalar(0.32) }), 0, y, 0, order);
    m.castShadow = true;
    return m;
  };
  wrap(0.33, 0.66, 0.09, 0xfff3f6, 9, 5.4);                       // white tissue inside
  wrap(0.31, 0.56, 0.02, 0xffb0ca, 7, 5.5).rotation.y = 0.3;      // pink paper outside
  const satin = shiny(0xe8437c, { roughness: 0.3, side: T.DoubleSide });
  const tie = bit(bunch, new T.TorusGeometry(0.115, 0.024, 10, 28), satin, 0, -0.12, 0, 5.6); tie.rotation.x = Math.PI / 2;
  [-1, 1].forEach((d) => {
    const loop = bit(bunch, new T.TorusGeometry(0.075, 0.026, 10, 24), satin, d * 0.085, -0.1, 0.15, 5.7); loop.scale.set(1.15, 0.8, 0.8); loop.rotation.z = d * 0.35;
    const end = bit(bunch, new T.BoxGeometry(0.045, 0.2, 0.012), satin, d * 0.055, -0.22, 0.15, 5.7); end.rotation.z = d * 0.32;
  });
  bit(bunch, ball, satin, 0, -0.105, 0.17, 5.8).scale.set(0.038, 0.036, 0.03);
  [ // kind, x, y, z, size: leaves first, the biggest blooms in front
    [5, -0.33, 0.42, -0.08, 0.34], [6, 0.33, 0.42, -0.08, 0.34], [5, 0, 0.66, -0.12, 0.3],
    [2, -0.17, 0.58, -0.06, 0.32], [3, 0.16, 0.59, -0.06, 0.32], [4, 0, 0.62, 0, 0.27],
    [1, -0.27, 0.43, 0.06, 0.32], [0, 0.27, 0.43, 0.06, 0.33], [3, -0.12, 0.44, 0.16, 0.31], [2, 0.12, 0.47, 0.14, 0.3],
    [4, -0.2, 0.33, 0.24, 0.24], [0, 0.01, 0.35, 0.28, 0.36], [4, 0.21, 0.33, 0.24, 0.24]
  ].forEach(([k, x, y, z, size], i) => {
    const f = flower(k, size); f.position.set(x, y, z); f.renderOrder = 6 + i * 0.02; bunch.add(f);
  });
  }

  /* ---- what he is doing right now; every value goes from 0 to 1 ---- */
  const act = { cheer: 0, wave: 0, swing: 0, reach: 0, peek: 0, look: 0, squash: 0, step: 0, air: 0, give: 0, hold: 0, kiss: 0, blow: 0, grab: 0, push: 0, hug: 0, kilig: 0, happy: 0, sniff: 0, pair: 0, sleep: 0 };
  const mix = (a, b, t) => a + (b - a) * t;
  function update(now) {
    const A = act, breath = Math.sin(now * 2.2), sway = Math.sin(now * 1.1);
    body.scale.set(1 + breath * 0.008, 1 + breath * 0.014, 1 + breath * 0.016);
    body.rotation.set(0.05 * A.peek, 0, sway * 0.025 - A.wave * 0.05 - A.reach * 0.2 + A.step * 0.09);
    // he looks around, and tips his head when he says hello
    head.rotation.set(-0.1 * A.cheer - 0.05 * A.wave + breath * 0.012, Math.sin(now * 0.63) * 0.16 * (1 - A.wave) + A.look * 0.55 + A.reach * 0.35, Math.sin(now * 0.9) * 0.05 + A.wave * 0.17 - A.reach * 0.1 + A.step * 0.07);
    // free arm (on the right): down, then hello, or up for joy, or reaching for the calendar
    const swing = Math.sin(A.swing * Math.PI * 6) * 0.34;
    let z = mix(0.3 + breath * 0.03, 2.02 + swing, A.wave); z = mix(z, 2.2 + Math.sin(now * 11) * 0.18, A.cheer); z = mix(z, 1.3, A.reach); z = mix(z, 0.25, A.peek);
    arms[1].rotation.set(mix(mix(-0.12 - 0.35 * A.wave, -0.55, A.reach), -1.5, A.peek), 0, z);
    posy.scale.setScalar(Math.max(0.001, 1.02 * (1 - A.peek)));
    // the other arm: holds the bouquet, or hangs down once it is given away
    const left = arms[0].rotation, right = arms[1].rotation, holds = girl ? 0 : 1 - A.hold;
    let q = mix(-0.32 - breath * 0.03, 0.16 + breath * 0.02, holds); q = mix(q, girl ? -2.2 - Math.sin(now * 11 + 1) * 0.18 : -1.75 - Math.sin(now * 11 + 1) * 0.16, A.cheer); q = mix(q, 0, A.peek);
    left.set(mix(mix(mix(-0.2, -0.82, holds), -0.55, A.cheer), -1.5, A.peek), 0, q);
    const pose = (e, k, x, z) => { e.x = mix(e.x, x, k); e.z = mix(e.z, z, k); };
    const flutter = Math.sin(now * 26) * 0.05 * A.kilig;
    pose(left, A.give, -1.45, 0.25);
    if (girl) pose(right, A.hold, -1.2 + breath * 0.02, -0.1);      // now she is the one holding the flowers
    pose(left, A.kiss, -2.25, 0.62); pose(left, A.blow, -1.65, -0.15);
    pose(right, A.grab, -2.0, 0.5); pose(right, A.hug, -1.35, -0.75); pose(left, A.hug, -1.35, 0.75);
    pose(right, A.kilig, -1.95 + flutter, 0.3); pose(left, A.kilig, -1.95 - flutter, -0.3);
    arms[0].position.set(-0.46, 1.06 + 0.1 * A.kiss, 0.08 + 0.24 * Math.max(A.kiss, A.kilig) + 0.1 * A.hug);
    arms[1].position.set(0.46, 1.06, 0.08 + 0.24 * A.kilig + 0.1 * A.hug);
    pose(right, A.push, -2.75, 0.12); pose(left, A.push, -2.75, -0.12);      // both paws up, pushing the lid
    // holding hands: his right paw and her left one meet above the calendar and swing a little
    const together = A.pair * (1 - A.wave), sway2 = Math.sin(now * 1.6) * 0.07 * (1 - A.sleep);
    if (girl) { pose(left, A.wave * A.hold, -0.45, -2.1 - swing); pose(left, together, -0.62, -2.08 - sway2); }
    else pose(right, together, -0.62, 2.08 + sway2);
    arms[girl ? 0 : 1].position.z += 0.2 * together; arms[girl ? 0 : 1].position.y += 0.05 * together;
    const inward = girl ? 1 : -1, slow = Math.sin(now * 1.25);
    head.rotation.z += inward * (0.07 * A.pair * (1 - A.sleep) + 0.3 * A.sleep);
    head.rotation.y *= 1 - 0.9 * A.sleep;
    head.rotation.x += (0.13 + slow * 0.035) * A.sleep;
    body.rotation.z += inward * 0.09 * A.sleep;
    body.scale.y += slow * 0.018 * A.sleep;
    // kilig: he cannot keep still
    body.rotation.z += Math.sin(now * 15) * 0.075 * A.kilig; body.rotation.y = Math.sin(now * 7.5) * 0.13 * A.kilig;
    head.rotation.z += Math.sin(now * 15 - 0.7) * 0.1 * A.kilig + 0.12 * A.kiss;
    head.rotation.x += 0.24 * A.sniff - 0.1 * A.grab + 0.1 * A.kilig;
    glowing.forEach((m) => { m.material.opacity = Math.max(A.kilig, A.happy * 0.35) * (0.85 + Math.sin(now * 9) * 0.15); });
    legs[0].rotation.set(A.air * 0.5 - A.step * 0.5, 0, -A.air * 0.22); legs[1].rotation.set(-A.air * 0.35 + A.step * 0.5, 0, A.air * 0.22);
    legs[0].position.y = 0.42 + Math.max(0, A.step) * 0.1; legs[1].position.y = 0.42 + Math.max(0, -A.step) * 0.1;
    // blinking, and happy closed eyes for a moment
    const c = now % 3.7, shut = c < 0.16 ? Math.sin((c / 0.16) * Math.PI) : now % 7.4 > 7.1 ? Math.sin(((now % 7.4) - 7.1) / 0.3 * Math.PI) : 0;
    eyes.forEach((e) => { e.scale.y = Math.max(0.1, 1 - shut); e.visible = A.happy < 0.5 && A.sleep < 0.6; if (A.sleep) e.scale.y = Math.max(0.1, e.scale.y * (1 - A.sleep * 1.4)); });
    glad.forEach((m) => { m.visible = A.happy >= 0.5 || A.sleep >= 0.6; m.rotation.z = A.sleep >= 0.6 ? Math.PI : 0; m.position.y = A.sleep >= 0.6 ? 0.505 : 0.455; });
    root.scale.set(1 + A.squash * 0.13, 1 - A.squash * 0.2, 1 + A.squash * 0.13);
  }
  update(0);
  return { root, act, paws, head, bouquet: posy, update, calm() { for (const k in act) act[k] = 0; }, lite() { furs.forEach((g) => { g.instanceCount = SHELLS / 2; g.attributes.shell.array.set(Array.from({ length: SHELLS / 2 }, (_, i) => (i + 1) / (SHELLS / 2))); g.attributes.shell.needsUpdate = true; }); } };
};
