(() => {
  const canvas = document.getElementById('cta-pattern');
  const ctx = canvas.getContext('2d');
  const section = canvas.parentElement;

  // Figma values (1440 x 594 section)
  const SECTION_W = 1440;
  const SECTION_H = 594;
  const PATTERN_OFFSET_Y = 70; // pattern frame y inside section
  const DASH_HEIGHT = 24;
  const DASH_WIDTH = 1.6;
  const ROW_SPACING = 39;

  // Each row: { containerX, count, spacing }  (positions taken from Figma metadata)
  // Top cluster — rows 0..5
  const TOP_ROWS = [
    { x: 0, count: 21, spacing: 30.525 }, // y=0
    { x: 0, count: 21, spacing: 30.525 }, // y=39
    { x: 0, count: 21, spacing: 30.525 }, // y=78
    { x: 0, count: 23, spacing: 30.5217 }, // y=117
    { x: 0, count: 23, spacing: 30.5217 }, // y=156
    { x: 0, count: 34, spacing: 30.5294 }, // y=195
  ];
  // Bottom cluster — rows 6..11 (starts at pattern y=234)
  const BOTTOM_OFFSET_Y = 234;
  const BOTTOM_ROWS = [
    { x: 920.99,  count: 18, spacing: 30.397 },  // y=234
    { x: 829.5,   count: 21, spacing: 30.2625 }, // y=273
    { x: 829.5,   count: 21, spacing: 30.2625 }, // y=312
    { x: 829.5,   count: 18, spacing: 30.353 },  // y=351
    { x: 1011.75, count: 12, spacing: 30.818 },  // y=390
    { x: 918,     count: 9,  spacing: 31.406 },  // y=429
  ];

  // Deterministic seeded "random" for blue assignment
  function rand(seed) {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  }

  let dashes = [];
  let scale = 1;        // CSS scale (section width / 1440)
  let renderW = 0, renderH = 0;

  function buildDashes() {
    dashes = [];
    // Centering offset used at draw time — extend pattern beyond 1440 on each side
    const offsetX = Math.round((renderW - SECTION_W) / 2);
    const extendLeft = Math.max(0, -offsetX) + 200;   // extra padding so left edge is filled
    const extendRight = Math.max(0, renderW - SECTION_W - offsetX) + 200;

    const addRow = (row, rowIndex, yBase) => {
      const y = yBase + PATTERN_OFFSET_Y;
      const startX = row.x - extendLeft;
      const endX = row.x + (row.count - 1) * row.spacing + extendRight;
      // Anchor on row.x so original Figma blue positions stay aligned
      const firstIdx = Math.floor((startX - row.x) / row.spacing);
      const lastIdx = Math.ceil((endX - row.x) / row.spacing);
      for (let i = firstIdx; i <= lastIdx; i++) {
        const x = row.x + i * row.spacing;
        const seed = rowIndex * 137 + (i + 1000) * 53;
        const r = rand(seed);
        const isBlue = r < 0.15;
        const grayAlpha = 0.14 + rand(seed + 1) * 0.10;
        dashes.push({
          x, y,
          isBlue,
          baseAlpha: isBlue ? 1.0 : grayAlpha,
        });
      }
    };
    TOP_ROWS.forEach((r, i) => addRow(r, i, i * ROW_SPACING));
    BOTTOM_ROWS.forEach((r, i) => addRow(r, i + TOP_ROWS.length, BOTTOM_OFFSET_Y + i * ROW_SPACING));
  }

  const mouse = { x: -9999, y: -9999, active: false };

  function resize() {
    const rect = section.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    renderW = rect.width;
    renderH = rect.height;
    canvas.width = renderW * dpr;
    canvas.height = renderH * dpr;
    canvas.style.width = renderW + 'px';
    canvas.style.height = renderH + 'px';
    // Pattern stays at 1:1 Figma scale, centered horizontally — bleeds beyond 1440 on wider viewports
    scale = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildDashes();
    drawOnce();
  }

  section.addEventListener('mousemove', (e) => {
    const rect = section.getBoundingClientRect();
    const offsetX = (renderW - SECTION_W) / 2;
    mouse.x = (e.clientX - rect.left) - offsetX;
    mouse.y = (e.clientY - rect.top);
    mouse.active = true;
    requestDraw();
  });
  section.addEventListener('mouseleave', () => {
    mouse.active = false;
    mouse.x = -9999;
    mouse.y = -9999;
    requestDraw();
  });

  const INFLUENCE_RADIUS = 220; // in Figma units

  function drawOnce() {
    ctx.clearRect(0, 0, renderW, renderH);
    // Center the 1440-wide pattern in the viewport
    const offsetX = Math.round((renderW - SECTION_W) / 2);
    ctx.save();
    ctx.translate(offsetX, 0);

    for (const d of dashes) {
      let glow = 0;
      if (mouse.active) {
        const dx = d.x - mouse.x;
        const dy = d.y + DASH_HEIGHT / 2 - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < INFLUENCE_RADIUS) {
          glow = 1 - dist / INFLUENCE_RADIUS;
          glow = glow * glow;
        }
      }

      let color;
      if (d.isBlue) {
        const a = Math.min(1, d.baseAlpha + glow * 0.3);
        color = `rgba(30, 139, 255, ${a})`;
      } else {
        if (glow > 0.05) {
          const blueMix = Math.min(1, glow * 1.2);
          const r = Math.round(255 * (1 - blueMix) + 30 * blueMix);
          const g = Math.round(255 * (1 - blueMix) + 139 * blueMix);
          const b = Math.round(255 * (1 - blueMix) + 255 * blueMix);
          const a = Math.min(1, d.baseAlpha + glow * 0.85);
          color = `rgba(${r}, ${g}, ${b}, ${a})`;
        } else {
          color = `rgba(255, 255, 255, ${d.baseAlpha})`;
        }
      }

      ctx.fillStyle = color;
      ctx.fillRect(d.x - DASH_WIDTH / 2, d.y, DASH_WIDTH, DASH_HEIGHT);
    }
    ctx.restore();
  }

  // rAF-throttled redraw
  let pending = false;
  function requestDraw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      drawOnce();
    });
  }

  window.addEventListener('resize', resize);
  resize();
})();
