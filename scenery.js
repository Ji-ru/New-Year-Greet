/* A pink snowy night behind everything: far trees, soft lights and a snow field, painted here. */
(function () {
  const stage = document.getElementById('stage');
  const sky = document.createElement('canvas');
  sky.id = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  stage.prepend(sky);

  // the same "random" every time, so the trees do not jump when the screen changes size
  let seed = 1;
  const rand = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

  function pine(g, x, base, h, color, snow) {
    const w = h * 0.52;
    for (let i = 0; i < 4; i++) {
      const top = base - h + i * h * 0.2, bottom = top + h * (0.34 + i * 0.035), half = (w / 2) * (0.45 + i * 0.19);
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(x, top);
      g.quadraticCurveTo(x + half * 0.35, bottom - h * 0.09, x + half, bottom);
      g.quadraticCurveTo(x, bottom + h * 0.05, x - half, bottom);
      g.quadraticCurveTo(x - half * 0.35, bottom - h * 0.09, x, top);
      g.fill();
      g.strokeStyle = snow;
      g.lineWidth = h * 0.022;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - half * 0.75, bottom - h * 0.02);
      g.quadraticCurveTo(x, bottom + h * 0.035, x + half * 0.75, bottom - h * 0.02);
      g.stroke();
    }
  }
  function hill(g, w, h, y, bump, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(w * 0.22, y - bump, w * 0.4, y + bump * 0.7, w * 0.62, y);
    g.bezierCurveTo(w * 0.8, y - bump * 0.8, w * 0.92, y + bump * 0.2, w, y - bump * 0.4);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.fill();
  }

  // paint one layer small, then stretch it up: that is what gives the soft, far-away blur
  function layer(g, W, H, soft, draw) {
    const c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(W / soft));
    c.height = Math.max(2, Math.round(H / soft));
    const x = c.getContext('2d');
    x.scale(c.width / W, c.height / H);
    draw(x);
    g.drawImage(c, 0, 0, W, H);
  }

  function paint() {
    const W = window.innerWidth, H = window.innerHeight, D = Math.min(window.devicePixelRatio || 1, 2);
    sky.width = W * D;
    sky.height = H * D;
    const g = sky.getContext('2d');
    g.setTransform(D, 0, 0, D, 0, 0);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    seed = 7;

    const horizon = H * 0.56;
    const night = g.createLinearGradient(0, 0, 0, horizon);
    night.addColorStop(0, '#240a35');
    night.addColorStop(0.42, '#4c1650');
    night.addColorStop(0.78, '#96356f');
    night.addColorStop(1, '#e27aa8');
    g.fillStyle = night;
    g.fillRect(0, 0, W, H);

    const unit = Math.min(H, W * 1.9);
    // the farthest woods, very soft
    layer(g, W, H, 7, (x) => {
      for (let px = -20; px < W + 30; px += unit * 0.052) pine(x, px + rand(-8, 8), horizon + rand(-6, 8), unit * rand(0.08, 0.14), '#a9477f', '#f3b4d0');
      hill(x, W, H, horizon, unit * 0.022, '#c9709f');
    });
    // nearer trees, mostly to the sides so the gift has room
    layer(g, W, H, 3.5, (x) => {
      [[0.02, 0.27], [0.13, 0.19], [0.24, 0.12], [0.78, 0.13], [0.89, 0.2], [0.99, 0.26]].forEach(([px, size]) => {
        pine(x, W * px, horizon + unit * 0.045 + rand(-6, 10), unit * size * rand(0.92, 1.06), '#7a2763', '#ffd3e4');
      });
    });
    // little lights far away
    for (let i = 0; i < 44; i++) {
      const px = rand(0, W), py = horizon + rand(-unit * 0.12, unit * 0.035), r = rand(3, 11);
      const f = g.createRadialGradient(px, py, 0, px, py, r);
      const tone = i % 4 === 0 ? '255,170,205' : '255,218,150';
      f.addColorStop(0, `rgba(${tone},${rand(0.55, 0.9)})`);
      f.addColorStop(0.45, `rgba(${tone},.28)`);
      f.addColorStop(1, `rgba(${tone},0)`);
      g.fillStyle = f;
      g.beginPath();
      g.arc(px, py, r, 0, 7);
      g.fill();
    }
    // the snow field, in soft drifts that get darker toward the buttons
    layer(g, W, H, 4, (x) => {
      const near = (from, a, b) => { const f = x.createLinearGradient(0, from, 0, H); f.addColorStop(0, a); f.addColorStop(1, b); return f; };
      hill(x, W, H, horizon + unit * 0.035, unit * 0.028, near(horizon, '#d98ab3', '#6d2b66'));
      hill(x, W, H, horizon + (H - horizon) * 0.42, unit * 0.035, near(horizon + (H - horizon) * 0.4, '#b25f95', '#4d1a50'));
      hill(x, W, H, horizon + (H - horizon) * 0.74, unit * 0.03, near(horizon + (H - horizon) * 0.7, '#84397a', '#35103c'));
    });
    // a warm pool of light where the gift stands
    const pool = g.createRadialGradient(W / 2, H * 0.66, 0, W / 2, H * 0.66, unit * 0.34);
    pool.addColorStop(0, 'rgba(255,196,218,.30)');
    pool.addColorStop(1, 'rgba(255,196,218,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
  }

  addEventListener('resize', paint);
  paint();
})();
