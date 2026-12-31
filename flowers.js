/* Cute flowers drawn from scratch: round petals, soft shading, no photos. */
window.BLOOMS = (function () {
  const TAU = Math.PI * 2;

  // one plump petal pointing up from the middle
  function petal(g, len, wide, light, dark, rim) {
    const f = g.createRadialGradient(0, -len * 0.2, len * 0.05, 0, -len * 0.55, len * 0.75);
    f.addColorStop(0, dark);
    f.addColorStop(1, light);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-wide * 1.15, -len * 0.25, -wide * 0.95, -len * 1.08, 0, -len);
    g.bezierCurveTo(wide * 0.95, -len * 1.08, wide * 1.15, -len * 0.25, 0, 0);
    g.fillStyle = f;
    g.fill();
    g.lineWidth = len * 0.045;
    g.strokeStyle = rim;
    g.stroke();
  }
  function ring(g, n, len, wide, light, dark, rim, turn) {
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate(turn + (i / n) * TAU);
      g.shadowColor = 'rgba(150,20,80,.22)';
      g.shadowBlur = len * 0.12;
      petal(g, len, wide, light, dark, rim);
      g.restore();
    }
  }
  function middle(g, r, light, dark, seeds) {
    const f = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    f.addColorStop(0, light);
    f.addColorStop(1, dark);
    g.shadowColor = 'rgba(150,30,60,.3)';
    g.shadowBlur = r * 0.4;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = f; g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = seeds;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      g.beginPath(); g.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.1, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.beginPath(); g.ellipse(-r * 0.3, -r * 0.4, r * 0.22, r * 0.13, -0.6, 0, TAU); g.fill();
  }

  // five round petals
  function blossom(g, r, light, dark, rim, turn = 0) {
    ring(g, 5, r, r * 0.55, light, dark, rim, turn);
    middle(g, r * 0.27, '#fff3b8', '#ffc24d', '#e98a2b');
  }
  // a little rose made of swirls
  function rose(g, r) {
    ring(g, 6, r, r * 0.55, '#ff9cc0', '#e94f88', '#ffd0e1', 0.2);
    ring(g, 5, r * 0.68, r * 0.42, '#ffb3cd', '#e43f7c', '#ffd8e6', 0.8);
    ring(g, 4, r * 0.42, r * 0.3, '#ffc4d9', '#d93472', '#ffe1ec', 0.3);
    g.strokeStyle = '#c92865'; g.lineWidth = r * 0.05; g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = i * 0.27, d = r * 0.02 + (i / 40) * r * 0.16;
      g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d);
    }
    g.stroke();
  }
  function cluster(g, r) {
    [[-0.42, 0.2, 0.3], [0.45, 0.12, 1.1], [0.02, -0.42, 0.7], [0.06, 0.45, 0.1]].forEach(([x, y, t]) => {
      g.save(); g.translate(x * r, y * r);
      blossom(g, r * 0.52, '#ffffff', '#ffc9dc', '#ffffff', t);
      g.restore();
    });
  }
  function leaf(g, r, turn) {
    g.save();
    g.rotate(turn);
    const f = g.createLinearGradient(-r, -r * 0.4, r, r * 0.4);
    f.addColorStop(0, '#a9dc9b');
    f.addColorStop(1, '#4f9e6b');
    g.beginPath();
    g.moveTo(-r, 0);
    g.bezierCurveTo(-r * 0.45, -r * 0.68, r * 0.5, -r * 0.55, r, 0);
    g.bezierCurveTo(r * 0.5, r * 0.55, -r * 0.45, r * 0.68, -r, 0);
    g.fillStyle = f; g.fill();
    g.strokeStyle = 'rgba(232,255,222,.85)'; g.lineWidth = r * 0.055; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-r * 0.8, 0); g.quadraticCurveTo(0, -r * 0.1, r * 0.72, 0); g.stroke();
    g.restore();
  }
  function heart(g, r, light, dark) {
    const f = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.05, 0, 0, r * 1.2);
    f.addColorStop(0, light);
    f.addColorStop(1, dark);
    g.beginPath();
    g.moveTo(0, r * 0.85);
    g.bezierCurveTo(-r * 1.55, -r * 0.1, -r * 0.8, -r * 1.25, 0, -r * 0.42);
    g.bezierCurveTo(r * 0.8, -r * 1.25, r * 1.55, -r * 0.1, 0, r * 0.85);
    g.fillStyle = f; g.fill();
  }

  // nine squares: five blooms, two leaves, two hearts
  const DRAW = [
    (g) => blossom(g, 160, '#ffc3d9', '#ff5f97', '#ffe3ee', 0),
    (g) => rose(g, 160),
    (g) => { ring(g, 6, 160, 74, '#fff0f5', '#ff9dbf', '#ffffff', 0.3); middle(g, 42, '#fff3b8', '#ffc24d', '#e98a2b'); },
    (g) => { ring(g, 8, 160, 56, '#ffffff', '#ffe3b0', '#ffffff', 0.1); middle(g, 50, '#ffb3cd', '#ef5b90', '#fff0f5'); },
    (g) => cluster(g, 165),
    (g) => leaf(g, 165, -0.12),
    (g) => leaf(g, 165, 0.38),
    (g) => heart(g, 125, '#ffc1d8', '#f4578f'),
    (g) => heart(g, 125, '#ffe6ef', '#ff9fc0')
  ];
  function sheet() {
    const c = document.createElement('canvas');
    c.width = c.height = 1080;
    const g = c.getContext('2d');
    DRAW.forEach((draw, k) => {
      g.save();
      g.translate((k % 3) * 360 + 180, Math.floor(k / 3) * 360 + 180);
      draw(g);
      g.restore();
    });
    return c.toDataURL('image/png');
  }
  // Teddy's photo came holding photo flowers, so a drawn bunch goes right over them
  function teddy(img) {
    const c = document.createElement('canvas');
    c.width = 756; c.height = 900;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, 756, 900);
    const at = (x, y, fn) => { g.save(); g.translate(x, y); fn(); g.restore(); };
    at(520, 628, () => leaf(g, 68, -0.25));
    at(192, 650, () => leaf(g, 50, 0.45));
    at(455, 735, () => leaf(g, 60, 0.9));
    at(270, 728, () => leaf(g, 58, 2.3));
    at(304, 566, () => blossom(g, 94, '#ffc3d9', '#ff5f97', '#ffe3ee', 0.1));
    at(424, 578, () => { ring(g, 6, 90, 42, '#fff0f5', '#ff9dbf', '#ffffff', 0.5); middle(g, 24, '#fff3b8', '#ffc24d', '#e98a2b'); });
    at(262, 668, () => { ring(g, 8, 90, 32, '#ffffff', '#ffe3b0', '#ffffff', 0.2); middle(g, 29, '#ffb3cd', '#ef5b90', '#fff0f5'); });
    at(405, 688, () => rose(g, 102));
    at(346, 640, () => blossom(g, 62, '#ffffff', '#ffc9dc', '#ffffff', 0.6));
    at(322, 704, () => blossom(g, 52, '#ffd1e2', '#ff77a8', '#ffe9f1', 0.2));
    at(478, 648, () => blossom(g, 46, '#ffffff', '#ffc9dc', '#ffffff', 1.0));
    return c;
  }
  return { sheet, teddy };
})();
window.ART.flowers = window.BLOOMS.sheet();
