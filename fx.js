/* Sound and fireworks. Every sound is made right here, so there are no audio files to load. */

/* ---------------- sound ---------------- */
window.SFX = (function () {
  let ac = null, out = null, bus = null, hiss = null, muted = false;

  function setup(context) {
    ac = context;
    const squash = ac.createDynamicsCompressor();
    out = ac.createGain();
    out.gain.value = muted ? 0 : 1.5;
    out.connect(squash);
    squash.connect(ac.destination);
    bus = ac.createGain();
    bus.connect(out);
    hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // phones only allow sound after a tap, so this is called from every tap
  function unlock() {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!ac && A) setup(new A());
    if (ac && ac.state === 'suspended' && ac.resume) ac.resume().catch(() => {});
  }

  function env(t, dur, gain, attack) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(bus);
    return g;
  }
  function tone(f, { at = 0, dur = 0.5, gain = 0.2, type = 'sine', attack = 0.008, to = null } = {}) {
    if (!ac) return;
    const t = ac.currentTime + at, o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    o.connect(env(t, dur, gain, attack));
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function noise({ at = 0, dur = 0.5, gain = 0.2, type = 'bandpass', f = 1000, to = null, q = 1, attack = 0.008 } = {}) {
    if (!ac) return;
    const t = ac.currentTime + at, s = ac.createBufferSource(), flt = ac.createBiquadFilter();
    s.buffer = hiss;
    s.loop = true;
    flt.type = type;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(f, t);
    if (to) flt.frequency.exponentialRampToValueAtTime(to, t + dur);
    s.connect(flt);
    flt.connect(env(t, dur, gain, attack));
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.05);
  }
  const bell = (f, at, gain = 0.16, dur = 1.4) => {
    tone(f, { at, dur, gain });
    tone(f * 2.01, { at, dur: dur * 0.6, gain: gain * 0.4 });
    tone(f * 3.02, { at, dur: dur * 0.35, gain: gain * 0.18 });
  };
  const box = (f, at, dur) => { // a music box note
    tone(f, { at, dur: Math.max(0.5, dur * 1.7), gain: 0.15, type: 'triangle' });
    tone(f * 2, { at, dur: 0.5, gain: 0.05 });
    tone(f * 4.02, { at, dur: 0.14, gain: 0.025 });
  };

  return {
    unlock,
    setup, // used to check the sounds without speakers
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      if (out) out.gain.setTargetAtTime(muted ? 0 : 1.5, ac.currentTime, 0.02);
      return muted;
    },
    stop() { // cut anything still playing or waiting to play
      if (!ac) return;
      const old = bus;
      old.gain.setTargetAtTime(0, ac.currentTime, 0.03);
      setTimeout(() => old.disconnect(), 250);
      bus = ac.createGain();
      bus.connect(out);
    },
    ribbon() {
      noise({ dur: 1.1, gain: 0.09, f: 700, to: 3200, q: 0.9, attack: 0.45 });
      [784, 988, 1175, 1568].forEach((f, i) => bell(f, 0.55 + i * 0.16, 0.1, 1.1));
    },
    lid() {
      tone(520, { dur: 0.22, gain: 0.55, to: 90 });
      noise({ dur: 0.08, gain: 0.3, type: 'highpass', f: 1800 });
      for (let i = 0; i < 16; i++) tone(1600 + i * 130 + Math.random() * 200, { at: 0.25 + i * 0.06, dur: 0.35, gain: 0.045 });
    },
    suspense() { // a drum roll, then midnight strikes
      for (let i = 0; i < 20; i++) noise({ at: i * 0.043, dur: 0.07, gain: 0.05 + i * 0.012, type: 'lowpass', f: 900 });
      [0.1, 0.4, 0.7].forEach((at) => bell(523, at, 0.2, 0.9));
    },
    wow(at = 0) {
      tone(150, { at, dur: 0.6, gain: 0.55, to: 45 });
      noise({ at, dur: 1.2, gain: 0.3, type: 'highpass', f: 5000 }); // cymbal
      // ta-da
      [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.33]].forEach(([f, d]) => {
        tone(f, { at: at + d, dur: 1.3 - d, gain: 0.11, type: 'triangle' });
        tone(f, { at: at + d, dur: 0.5, gain: 0.03, type: 'sawtooth' });
      });
      // two party horns
      [[370, 0.55], [466, 0.62]].forEach(([f, d]) => tone(f, { at: at + d, dur: 0.55, gain: 0.07, type: 'sawtooth', to: f * 1.18, attack: 0.04 }));
      // a little crowd cheer
      noise({ at: at + 0.2, dur: 2.6, gain: 0.12, f: 1100, to: 1700, q: 0.8, attack: 0.5 });
    },
    song(at = 0) { // Auld Lang Syne on a music box (an old traditional tune)
      const n = { C4: 261.6, D4: 293.7, F4: 349.2, G4: 392, A4: 440, C5: 523.3, D5: 587.3 };
      const tune = 'C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:4';
      let t = at;
      tune.split(' ').forEach((s) => {
        const [name, beats] = s.split(':');
        box(n[name] * 2, t, beats * 0.46);
        if (+beats >= 1.5) box(n[name] / 2, t, beats * 0.46);
        t += beats * 0.46;
      });
    },
    rise(at = 0) { tone(500 + Math.random() * 200, { at, dur: 0.6, gain: 0.035, to: 1700, attack: 0.1 }); },
    boom(size = 1) {
      noise({ dur: 1.1, gain: 0.34 * size, type: 'lowpass', f: 1400, to: 90 });
      tone(120, { dur: 0.45, gain: 0.3 * size, to: 40 });
    },
    crackle(at = 0.3) {
      for (let i = 0; i < 26; i++) noise({ at: at + Math.random() * 0.9, dur: 0.03, gain: 0.04 + Math.random() * 0.07, type: 'highpass', f: 3500, attack: 0.002 });
    },
    letters(n, gap) { // a tiny chime as the greeting writes itself
      const notes = [1047, 1175, 1319, 1568, 1760, 2093];
      for (let i = 0; i < n; i += 2) tone(notes[(i / 2) % notes.length], { at: i * gap, dur: 0.3, gain: 0.05 });
    },
    paper() {
      noise({ dur: 0.35, gain: 0.14, type: 'highpass', f: 2500, attack: 0.1 });
      noise({ at: 0.22, dur: 0.4, gain: 0.1, type: 'highpass', f: 3200, attack: 0.12 });
      [659, 880, 1319].forEach((f, i) => bell(f, 0.45 + i * 0.16, 0.08, 1.2));
    },
    snap() { // a little camera click
      noise({ dur: 0.05, gain: 0.3, type: 'highpass', f: 2400, attack: 0.002 });
      noise({ at: 0.09, dur: 0.07, gain: 0.22, type: 'highpass', f: 1700, attack: 0.002 });
    },
    whoosh() { noise({ dur: 0.4, gain: 0.1, type: 'bandpass', f: 1400, attack: 0.14 }); },
    knock() { tone(210, { dur: 0.1, gain: 0.4, to: 120 }); noise({ dur: 0.05, gain: 0.2, type: 'lowpass', f: 1100 }); },
    wish() { [1319, 1568, 1976, 2637, 3136].forEach((n, i) => bell(n, i * 0.1, 0.09, 1.6)); },
    beat() { tone(150, { dur: 0.13, gain: 0.3, to: 80 }); tone(120, { at: 0.14, dur: 0.14, gain: 0.2, to: 70 }); },
    kiss() { tone(700, { dur: 0.09, gain: 0.2, to: 1500 }); noise({ at: 0.07, dur: 0.05, gain: 0.22, type: 'highpass', f: 3000, attack: 0.002 }); tone(900, { at: 0.3, dur: 0.9, gain: 0.05, to: 1700 }); },
    kilig() { [784, 988, 1175, 1568, 1319, 1568, 1976, 2349].forEach((n, i) => bell(n, i * 0.13, 0.1, 0.8)); },
    toy(name) { // each toy answers with its own little sound
      if (name === 'clock') { bell(523, 0, 0.2, 1.6); bell(659, 0.28, 0.16, 1.4); }
      else if (name === 'cal') { noise({ dur: 0.22, gain: 0.12, type: 'highpass', f: 2600, attack: 0.06 }); tone(700, { at: 0.05, dur: 0.18, gain: 0.08, to: 1000 }); }
      else if (name === 'lamp' || name === 'tree') [1319, 1760, 2093].forEach((f, i) => bell(f, i * 0.08, 0.08, 0.9));
      else { tone(420, { dur: 0.16, gain: 0.16, to: 820 }); tone(560, { at: 0.18, dur: 0.18, gain: 0.13, to: 1040 }); }
    },
    tick() { tone(880, { dur: 0.12, gain: 0.12, to: 440 }); }
  };
})();

/* ---------------- fireworks and confetti ---------------- */
window.FX = (function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const layer = (id) => {
    const c = document.createElement('canvas');
    c.id = id;
    c.setAttribute('aria-hidden', 'true');
    // both go under the 3D picture, so nothing flies in front of the gift or Teddy
    document.getElementById('stage').prepend(c);
    return [c, c.getContext('2d')];
  };
  const [sky, g] = layer('fx');
  const [front, cg] = layer('confetti');
  const flashEl = document.getElementById('flash');

  let W = 0, H = 0, D = 1;
  function size() {
    D = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    for (const c of [sky, front]) { c.width = W * D; c.height = H * D; }
  }
  addEventListener('resize', size);
  size();

  const COLORS = ['#ff4f9a', '#ffd45e', '#6fe3ff', '#ffffff', '#b78bff', '#ff7a5c', '#86f7a0'];
  const glows = {};
  const glow = (color) => glows[color] || (glows[color] = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 40;
    const x = c.getContext('2d'), r = x.createRadialGradient(20, 20, 0, 20, 20, 20);
    r.addColorStop(0, '#fff'); r.addColorStop(0.18, color); r.addColorStop(0.45, color + '55'); r.addColorStop(1, color + '00');
    x.fillStyle = r; x.fillRect(0, 0, 40, 40);
    return c;
  })());

  // the dots that spell 2027
  const yearDots = (function () {
    const c = document.createElement('canvas');
    c.width = 260; c.height = 90;
    const x = c.getContext('2d');
    x.font = '900 92px Arial Black, Arial, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.strokeStyle = '#000'; x.lineWidth = 2;
    x.fillText('2027', 130, 48, 250);
    const a = x.getImageData(0, 0, 260, 90).data, out = [];
    for (let j = 3; j < 90; j += 6) for (let i = 3; i < 260; i += 6) if (a[(j * 260 + i) * 4 + 3] > 128) out.push([(i - 130) / 130, (j - 45) / 130]);
    return out;
  })();

  let parts = [], rockets = [], bits = [], queue = [];
  let now = 0, last = 0, running = false, show = false, hush = false, nextShow = 0, paused = false, dirty = false;

  function spark(x, y, vx, vy, color, extra) {
    if (parts.length > 2200) return;
    parts.push(Object.assign({ x, y, px: x, py: y, vx, vy, color, drag: 2.6, fall: 60, life: rand(1.3, 1.8), age: 0, w: 2, flicker: false }, extra));
  }
  const radius = () => Math.min(W * 0.34, H * 0.19, 240);

  // a shape: every spark flies out to its own spot and hangs there
  function shape(x, y, pts, color, extra) {
    const k = 3.4;
    pts.forEach(([dx, dy]) => spark(x, y, dx * k, dy * k, color, Object.assign({ drag: k, fall: 22, life: rand(2, 2.4), w: 2.4 }, extra)));
  }

  function burst(type, x, y, color, small = 1) {
    const R = radius(), other = pick(COLORS.filter((c) => c !== color));
    if (type === 'heart' || type === 'star') {
      const pts = [];
      for (let i = 0; i < 80; i++) {
        const t = (i / 80) * Math.PI * 2;
        if (type === 'heart') pts.push([16 * Math.sin(t) ** 3 * R / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * R / 17]);
        else {
          const u = (i / 80) * 10, k = Math.floor(u), f = u - k;
          const at = (n) => { const a = (n * Math.PI) / 5 - Math.PI / 2, d = n % 2 ? 0.45 : 1.05; return [Math.cos(a) * d * R, Math.sin(a) * d * R]; };
          const p = at(k), q = at(k + 1);
          pts.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
        }
      }
      shape(x, y, pts, color);
      shape(x, y, pts.filter((_, i) => i % 3 === 0).map(([a, b]) => [a * 0.55, b * 0.55]), '#ffffff');
    } else if (type === 'year') {
      const s = Math.min(W * 0.46, H * 0.25, 300);
      shape(W / 2, y, yearDots.map(([a, b]) => [a * s, b * s]), color, { life: 2.9, w: 2.6, fall: 14 });
    } else if (type === 'ring') {
      const tilt = rand(-0.6, 0.6), pts = [];
      for (let i = 0; i < 60; i++) {
        const t = (i / 60) * Math.PI * 2, a = Math.cos(t) * R, b = Math.sin(t) * R * 0.38;
        pts.push([a * Math.cos(tilt) - b * Math.sin(tilt), a * Math.sin(tilt) + b * Math.cos(tilt)]);
      }
      shape(x, y, pts, color, { fall: 40, life: 1.8 });
      burst('peony', x, y, other, 0.42);
    } else if (type === 'willow') {
      for (let i = 0; i < 110; i++) {
        const a = rand(0, 6.29), v = Math.sqrt(Math.random()) * R * 1.9;
        spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 30, i % 5 ? '#ffd45e' : '#ffffff', { drag: 1.5, fall: 110, life: rand(2.2, 3), w: 1.5, flicker: i % 3 === 0 });
      }
    } else {
      const n = Math.round((type === 'crackle' ? 90 : 130) * small);
      for (let i = 0; i < n; i++) { // a round burst, like the real thing
        const z = rand(-1, 1), a = rand(0, 6.29), r = Math.sqrt(1 - z * z);
        const v = R * 2.7 * small * rand(0.88, 1.05);
        spark(x, y, Math.cos(a) * r * v, Math.sin(a) * r * v, i % 4 === 0 ? '#ffffff' : color, { flicker: type === 'crackle' });
      }
    }
  }

  function launch(type, x, y, color) {
    color = color || (type === 'willow' ? '#ffd45e' : type === 'heart' ? '#ff4f9a' : type === 'year' ? '#ffd45e' : pick(COLORS));
    rockets.push({ type, x0: x + rand(-40, 40), x, y0: H + 10, y, color, t: 0, dur: 0.62, px: 0, py: H + 10 });
    if (window.SFX) window.SFX.rise();
  }

  function confettiCannon() {
    const tones = ['#ff4f9a', '#ffd45e', '#6fe3ff', '#ffffff', '#b78bff', '#ffb3cd'];
    for (let i = 0; i < 170; i++) {
      const left = i % 2 === 0;
      bits.push({
        x: left ? -8 : W + 8, y: H * rand(0.66, 0.8),
        vx: (left ? 1 : -1) * rand(0.2, 1.7) * W, vy: -rand(0.45, 1.5) * H,
        w: rand(6, 11), h: rand(9, 17), a: rand(0, 6.29), sp: rand(-9, 9), flip: rand(4, 11), color: pick(tones), heart: i % 7 === 0, age: 0
      });
    }
  }

  function sparkle(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.29), v = rand(40, 340);
      spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 60, color || pick(['#ffd45e', '#ffffff', '#ff9ac8']), { drag: 2.8, fall: 120, life: rand(0.7, 1.4), w: 1.6, flicker: true });
    }
  }

  function step(dt) {
    now += dt;
    for (let i = queue.length - 1; i >= 0; i--) if (now >= queue[i].at) queue.splice(i, 1)[0].fn();
    if (show && !paused && !hush && now > nextShow) {
      const type = pick(['peony', 'peony', 'heart', 'willow', 'ring', 'crackle', 'star', 'peony', 'heart']);
      launch(type, rand(W * 0.2, W * 0.8), rand(H * 0.18, H * 0.44));
      nextShow = now + rand(0.7, 1.4);
    }

    // fade what was there, so each spark leaves a tail
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 11)})`;
    g.fillRect(0, 0, sky.width, sky.height);
    g.globalCompositeOperation = 'lighter';
    g.setTransform(D, 0, 0, D, 0, 0);
    g.lineCap = 'round';

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      const k = Math.min(1, r.t / r.dur), e = 1 - (1 - k) * (1 - k);
      const x = r.x0 + (r.x - r.x0) * e, y = r.y0 + (r.y - r.y0) * e;
      g.strokeStyle = '#ffe3b0'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(r.px || x, r.py); g.lineTo(x, y); g.stroke();
      g.drawImage(glow(r.color), x - 9, y - 9, 18, 18);
      r.px = x; r.py = y;
      if (k >= 1) {
        rockets.splice(i, 1);
        burst(r.type, r.x, r.y, r.color);
        g.drawImage(glow(r.color), r.x - 60, r.y - 60, 120, 120);
        if (window.SFX) { window.SFX.boom(r.type === 'year' ? 1.1 : 0.75); if (r.type === 'crackle' || r.type === 'willow') window.SFX.crackle(); }
      }
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) { parts.splice(i, 1); continue; }
      const slow = Math.exp(-p.drag * dt);
      p.px = p.x; p.py = p.y;
      p.vx *= slow; p.vy = p.vy * slow + p.fall * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      let a = Math.min(1, (1 - p.age / p.life) * 2.2);
      if (p.flicker && p.age > p.life * 0.4) a *= Math.random() < 0.45 ? 0.15 : 1;
      g.globalAlpha = a;
      g.strokeStyle = p.color; g.lineWidth = p.w;
      g.beginPath(); g.moveTo(p.px, p.py); g.lineTo(p.x, p.y); g.stroke();
      const s = p.w * 4.6;
      g.drawImage(glow(p.color), p.x - s / 2, p.y - s / 2, s, s);
    }
    g.globalAlpha = 1;

    cg.setTransform(1, 0, 0, 1, 0, 0);
    cg.clearRect(0, 0, front.width, front.height);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.age += dt;
      const slow = Math.exp(-2.3 * dt);
      b.vx *= slow; b.vy = b.vy * slow + 330 * dt;
      b.x += (b.vx + Math.sin(b.age * 3 + b.a) * 26) * dt; b.y += b.vy * dt; b.a += b.sp * dt;
      if (b.y > H + 30 || b.age > 7) { bits.splice(i, 1); continue; }
      cg.setTransform(D, 0, 0, D, b.x * D, b.y * D);
      cg.rotate(b.a * 0.4);
      cg.scale(1, Math.cos(b.age * b.flip));
      cg.fillStyle = b.color;
      if (b.heart) {
        const s = b.w * 0.8;
        cg.beginPath(); cg.moveTo(0, s);
        cg.bezierCurveTo(-s * 1.7, -s * 0.1, -s * 0.9, -s * 1.5, 0, -s * 0.5);
        cg.bezierCurveTo(s * 0.9, -s * 1.5, s * 1.7, -s * 0.1, 0, s);
        cg.fill();
      } else cg.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    }
  }

  function loop(ms) {
    const dt = last ? Math.min((ms - last) / 1000, 0.05) : 0.016;
    last = ms;
    step(dt);
    if (parts.length || rockets.length || bits.length || queue.length || show) { dirty = true; requestAnimationFrame(loop); }
    else { running = false; wipe(); }
  }
  function wake() {
    if (running || still) return;
    running = true; last = 0;
    requestAnimationFrame(loop);
  }
  function wipe() {
    for (const [c, x] of [[sky, g], [front, cg]]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); }
    dirty = false;
  }
  const later = (sec, fn) => { if (still) return; queue.push({ at: now + sec, fn }); wake(); };

  return {
    sparkle(x, y, n, color) { if (still) return; sparkle(x, y, n, color); wake(); },
    // the big midnight moment
    midnight() {
      if (still) return;
      flashEl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], { duration: 900, easing: 'ease-out' });
      confettiCannon();
      sparkle(W / 2, H * 0.5, 90);
      later(0.05, () => launch('heart', W * 0.5, H * 0.29, '#ff4f9a'));
      later(0.45, () => { launch('peony', W * 0.2, H * 0.24, '#6fe3ff'); launch('peony', W * 0.8, H * 0.27, '#ffd45e'); });
      later(2.7, () => { launch('star', W * 0.24, H * 0.25, '#ffd45e'); launch('ring', W * 0.76, H * 0.36, '#b78bff'); });
      later(3.5, () => { launch('heart', W * 0.22, H * 0.38, '#ff4f9a'); launch('heart', W * 0.76, H * 0.24, '#ff7a5c'); });
      later(4.3, () => { launch('willow', W * 0.5, H * 0.29); launch('crackle', W * 0.2, H * 0.36, '#86f7a0'); launch('peony', W * 0.8, H * 0.4, '#ff4f9a'); confettiCannon(); });
      later(6, () => { show = true; nextShow = Math.max(nextShow, now); });
      wake();
    },
    // the page comes off: a small puff of confetti there, and 2027 in the sky
    tear(x, y) {
      if (still) return;
      hush = false;
      const tones = ['#ff4f9a', '#ffd45e', '#6fe3ff', '#ffffff', '#b78bff', '#ffb3cd'];
      later(0.35, () => {
        for (let i = 0; i < 80; i++) {
          bits.push({ x: x + rand(-30, 30), y: y - 20, vx: rand(-260, 260), vy: rand(-520, -160), w: rand(5, 9), h: rand(7, 13), a: rand(0, 6.29), sp: rand(-9, 9), flip: rand(4, 11), color: pick(tones), heart: i % 6 === 0, age: 0 });
        }
        sparkle(x, y, 50);
      });
      nextShow = now + 4.4;   // the sky keeps clear while it says 2027
      later(0.5, () => launch('year', W / 2, H * 0.24));
    },
    quiet(on) { hush = on; },
    pause(on) { paused = on; sky.style.visibility = front.style.visibility = on ? 'hidden' : ''; },
    clear() { parts = []; rockets = []; bits = []; queue = []; show = false; hush = false; wipe(); }
  };
})();
