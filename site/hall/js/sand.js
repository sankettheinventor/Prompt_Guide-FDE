// Text to sand: the visible letters of an element break into grains that
// drift down and away, then the text returns. Clipboard work happens before this.
export function dissolve(el, { colour = "#7a5a2e", seconds = 1.3, reduced = false } = {}) {
  return new Promise((resolve) => {
    if (reduced) {
      el.style.transition = "opacity 200ms"; el.style.opacity = "0.15";
      setTimeout(() => { el.style.opacity = ""; setTimeout(resolve, 220); }, 260);
      return;
    }
    const view = el.closest("[data-sand-view]")?.getBoundingClientRect() || el.getBoundingClientRect();
    const grains = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node, budget = 14000;
    while ((node = walker.nextNode()) && budget > 0) {
      const s = node.textContent;
      for (let i = 0; i < s.length && budget > 0; i++) {
        if (/\s/.test(s[i])) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getClientRects()[0];
        if (!r || r.bottom < view.top || r.top > view.bottom) continue;
        for (let k = 0; k < 3; k++) {
          grains.push({ x: r.left + Math.random() * r.width, y: r.top + r.height * (0.25 + Math.random() * 0.6),
            vx: -10 + Math.random() * 45, vy: -20 + Math.random() * 20, size: 0.8 + Math.random() * 1.6,
            delay: ((r.left - view.left) / Math.max(1, view.width)) * 0.45 + Math.random() * 0.15 });
          budget--;
        }
      }
    }
    const c = document.createElement("canvas"), dpr = Math.min(devicePixelRatio, 2);
    c.className = "sand-canvas"; c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    document.body.appendChild(c);
    const ctx = c.getContext("2d"); ctx.scale(dpr, dpr); ctx.fillStyle = colour;
    el.style.transition = "opacity 120ms"; el.style.opacity = "0";
    const t0 = performance.now();
    const step = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let alive = 0;
      for (const g of grains) {
        const lt = t - g.delay;
        if (lt < 0) { ctx.globalAlpha = 1; ctx.fillRect(g.x, g.y, g.size, g.size); alive++; continue; }
        const life = lt / (seconds - g.delay * 0.6);
        if (life >= 1) continue;
        alive++;
        const x = g.x + g.vx * lt + Math.sin(lt * 6 + g.y) * 3 + 22 * lt * lt;
        const y = g.y + g.vy * lt + 160 * lt * lt;
        ctx.globalAlpha = 1 - life;
        ctx.fillRect(x, y, g.size, g.size);
      }
      if (alive && t < seconds + 0.6) requestAnimationFrame(step);
      else {
        c.remove();
        el.style.transition = "opacity 700ms ease"; el.style.opacity = "";
        setTimeout(resolve, 700);
      }
    };
    requestAnimationFrame(step);
  });
}
