// Canvas painting for the hall: stone, verse walls, manuscript tablets, light.
// Everything is generated here; no image files are loaded.

const DEVA = '"Tiro Devanagari Sanskrit", serif';
const LATIN = '"Tiro Devanagari Sanskrit", Georgia, serif';

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}

// small deterministic random, so the hall looks the same every visit
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// weathered stone: layered blotches and grain, cool dark grey-blue
function stone(ctx, w, h, rand, base = [28, 33, 40], spread = 16) {
  ctx.fillStyle = `rgb(${base})`;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 900; i++) {
    const x = rand() * w, y = rand() * h, r = 4 + rand() * 38;
    const d = (rand() - 0.5) * spread;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${base[0] + d},${base[1] + d},${base[2] + d * 1.2},0.35)`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const img = ctx.getImageData(0, 0, w, h), px = img.data;
  for (let i = 0; i < px.length; i += 4) {
    const n = (rand() - 0.5) * 14;
    px[i] += n; px[i + 1] += n; px[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

// Walls: stone colour (RGB) and the carved verse mask (A), tiled round the ring.
export function wallTexture(verses, seed = 7) {
  const W = 2048, H = 1024, rand = rng(seed);
  const [c, ctx] = canvas(W, H);
  stone(ctx, W, H, rand, [22, 30, 46], 18);
  const [m, mx] = canvas(W, H);
  mx.fillStyle = "#000"; mx.fillRect(0, 0, W, H);
  mx.fillStyle = "#fff";
  mx.textBaseline = "middle";
  const lines = verses.flatMap((v) => v.deva);
  const rows = 14, rowH = H / rows;
  for (let r = 0; r < rows; r++) {
    const size = 30 + (r % 3) * 4;
    mx.font = `${size}px ${DEVA}`;
    let x = -rand() * 500, i = r * 3;
    while (x < W) {
      const t = lines[i++ % lines.length];
      mx.globalAlpha = 0.55 + rand() * 0.45;
      mx.fillText(t, x, rowH * (r + 0.5));
      x += mx.measureText(t).width + 60 + rand() * 60;
    }
  }
  // combine: colour in RGB, carving mask in A
  const ci = ctx.getImageData(0, 0, W, H), mi = mx.getImageData(0, 0, W, H);
  for (let i = 0; i < ci.data.length; i += 4) ci.data[i + 3] = mi.data[i];
  ctx.putImageData(ci, 0, 0);
  return c;
}

const titleCase = (s) => s.replace(/-/g, " ").replace(/^./, (a) => a.toUpperCase())
  .replace(/\b(ai|vp|prd|sop|swot)\b/gi, (a) => a.toUpperCase()).replace(/\bdevops\b/i, "DevOps").replace(/\bredteam\b/i, "red-team");
export { titleCase };

function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/), lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

// Tablets: one atlas for colour (stone with carved letters and gold inlay)
// and one for the masks (R = carved letters, G = gold inlay).
export const CELL_W = 340, CELL_H = 436, COLS = 6;
export function tabletAtlas(prompts, areaNames) {
  const rows = Math.ceil(prompts.length / COLS);
  const W = CELL_W * COLS, H = CELL_H * rows;
  const [c, ctx] = canvas(W, H), [m, mx] = canvas(W, H);
  mx.fillStyle = "#000"; mx.fillRect(0, 0, W, H);
  const rand = rng(31);
  prompts.forEach((p, i) => {
    const x0 = (i % COLS) * CELL_W, y0 = Math.floor(i / COLS) * CELL_H;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, CELL_W, CELL_H); ctx.clip();
    ctx.translate(x0, y0);
    stone(ctx, CELL_W, CELL_H, rand, [30, 34, 38], 22);
    // worn edges
    const v = ctx.createRadialGradient(CELL_W / 2, CELL_H / 2, CELL_W * 0.35, CELL_W / 2, CELL_H / 2, CELL_H * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, CELL_W, CELL_H);
    ctx.restore();

    mx.save(); mx.translate(x0, y0);
    const draw = (fn) => { ctx.save(); ctx.translate(x0, y0); fn(ctx, true); ctx.restore(); fn(mx, false); };
    // gold inlay: double border with lotus-bud corners
    draw((g, colour) => {
      g.strokeStyle = colour ? "#b58a3c" : "rgb(0,255,0)";
      g.lineWidth = 3; g.strokeRect(16, 16, CELL_W - 32, CELL_H - 32);
      g.lineWidth = 1.2; g.strokeRect(25, 25, CELL_W - 50, CELL_H - 50);
      g.fillStyle = colour ? "#c99a45" : "rgb(0,255,0)";
      [[16, 16], [CELL_W - 16, 16], [16, CELL_H - 16], [CELL_W - 16, CELL_H - 16]].forEach(([cx, cy]) => {
        g.beginPath(); g.ellipse(cx, cy, 6, 9, Math.PI / 4, 0, Math.PI * 2); g.fill();
      });
      g.font = `28px ${DEVA}`; g.textAlign = "center";
      g.fillText("॥", CELL_W / 2, 64);
    });
    // carved letters: area, title, role lines
    draw((g, colour) => {
      const ink = colour ? "rgba(8,10,12,0.85)" : "rgb(255,0,0)";
      g.fillStyle = ink; g.textAlign = "center";
      g.font = `17px ${LATIN}`;
      g.fillText(areaNames[p.area] || p.area, CELL_W / 2, 96);
      g.font = `34px ${LATIN}`;
      const title = wrap(g, titleCase(p.name), CELL_W - 72);
      title.forEach((t, k) => g.fillText(t, CELL_W / 2, 146 + k * 40));
      g.font = `16px ${LATIN}`;
      const body = wrap(g, p.role, CELL_W - 84).slice(0, 7);
      const top = 156 + title.length * 40 + 12;
      body.forEach((t, k) => g.fillText(t, CELL_W / 2, top + k * 24));
      g.font = `14px ${LATIN}`;
      g.fillText(p.status === "draft" ? "draft, not yet tested" : "tested", CELL_W / 2, CELL_H - 44);
    });
    // a faint highlight on carved edges, so idle letters read in lamplight
    mx.restore();
  });
  return { color: c, mask: m, rows };
}

// soft round light (lamp halo, glow sprites)
export function radial(size, stops) {
  const [c, ctx] = canvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  return c;
}

// a flame: teardrop with a hot core
export function flame() {
  const [c, ctx] = canvas(64, 128);
  const g = ctx.createRadialGradient(32, 92, 2, 32, 80, 52);
  g.addColorStop(0, "rgba(255,246,214,1)");
  g.addColorStop(0.25, "rgba(255,196,96,0.95)");
  g.addColorStop(0.6, "rgba(255,120,40,0.45)");
  g.addColorStop(1, "rgba(255,90,20,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(32, 6);
  ctx.bezierCurveTo(52, 50, 56, 82, 32, 118);
  ctx.bezierCurveTo(8, 82, 12, 50, 32, 6);
  ctx.fill();
  return c;
}

// marigold petal for the invitation
export function petal() {
  const [c, ctx] = canvas(64, 64);
  const g = ctx.createLinearGradient(0, 0, 64, 64);
  g.addColorStop(0, "#ffb238"); g.addColorStop(1, "#e2641c");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(32, 32, 26, 13, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(120,40,0,0.35)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(10, 42); ctx.lineTo(54, 22); ctx.stroke();
  return c;
}

// The gateway: a carved torana arch in gold on transparent, with an opening.
export function gateTexture() {
  const W = 1024, H = 1280;
  const [c, ctx] = canvas(W, H);
  const gold = ctx.createLinearGradient(0, 0, W, H);
  gold.addColorStop(0, "#7a5520"); gold.addColorStop(0.35, "#e7c06a"); gold.addColorStop(0.55, "#b07f30");
  gold.addColorStop(0.8, "#f2d48a"); gold.addColorStop(1, "#6d4a1b");
  const arch = (inset) => {
    ctx.beginPath();
    const l = 170 + inset, r = W - 170 - inset, b = H - 40, top = 210 + inset * 1.3;
    ctx.moveTo(l, b); ctx.lineTo(l, 640);
    ctx.bezierCurveTo(l, 400 + inset, W / 2 - 120, top + 70, W / 2, top);
    ctx.bezierCurveTo(W / 2 + 120, top + 70, r, 400 + inset, r, 640);
    ctx.lineTo(r, b);
  };
  ctx.strokeStyle = gold; ctx.lineCap = "round";
  ctx.lineWidth = 34; arch(0); ctx.stroke();
  ctx.lineWidth = 6; arch(46); ctx.stroke();
  ctx.lineWidth = 4; arch(-34); ctx.stroke();
  // beads along the arch
  ctx.fillStyle = gold;
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, a = Math.PI * (1 - t);
    const x = W / 2 + Math.cos(a) * 340, y = 640 - Math.sin(a) * 380;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  }
  // crown finial and lotus base
  ctx.beginPath(); ctx.moveTo(W / 2, 40); ctx.bezierCurveTo(W / 2 + 60, 120, W / 2 + 40, 190, W / 2, 200);
  ctx.bezierCurveTo(W / 2 - 40, 190, W / 2 - 60, 120, W / 2, 40); ctx.fill();
  [170, W - 170].forEach((x) => { ctx.fillRect(x - 40, H - 80, 80, 40); ctx.beginPath(); ctx.ellipse(x, H - 90, 52, 22, 0, Math.PI, 0); ctx.fill(); });
  ctx.font = `64px ${DEVA}`; ctx.textAlign = "center"; ctx.fillText("॥", W / 2, 300);
  return c;
}
