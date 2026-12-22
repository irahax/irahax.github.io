(() => {
  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOT = "#ff1020";

  // Find real contour points in the picture: cells where brightness changes sharply.
  function contour(img, w, h) {
    const c = document.createElement("canvas");
    const step = 9;
    c.width = Math.ceil(w / step);
    c.height = Math.ceil(h / step);
    const g = c.getContext("2d", { willReadFrequently: true });
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const [px, py] = getComputedStyle(img).objectPosition.split(" ").map(v => parseFloat(v) / 100);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    g.drawImage(img, (w - dw) * px / step, (h - dh) * py / step, dw / step, dh / step);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const lum = (x, y) => d[(y * c.width + x) * 4];
    const found = [];
    for (let y = 2; y < c.height - 2; y++)
      for (let x = 2; x < c.width - 2; x++) {
        const e = Math.abs(lum(x + 1, y) - lum(x - 1, y)) + Math.abs(lum(x, y + 1) - lum(x, y - 1));
        if (e > 90) found.push({ x: x * step, y: y * step, e });
      }
    found.sort((a, b) => b.e - a.e);
    return found;
  }

  document.querySelectorAll("[data-track]").forEach(fig => {
    const img = fig.querySelector("img");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    fig.appendChild(canvas);
    const g = canvas.getContext("2d");
    const hero = fig.dataset.track === "hero";
    let pts = [], w = 0, h = 0, visible = false, raf = 0, last = 0;

    function build() {
      if (!img.naturalWidth) return;
      w = fig.clientWidth; h = fig.clientHeight;
      const r = Math.min(devicePixelRatio || 1, 2);
      canvas.width = w * r; canvas.height = h * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      const all = contour(img, w, h);
      const limit = hero ? 162 : 60;
      const stride = Math.max(1, all.length / limit);
      pts = [];
      for (let i = 0; i < all.length && pts.length < limit; i += stride) pts.push(all[Math.floor(i)]);
      const out = document.querySelector("[data-count]");
      if (hero && out) out.textContent = String(pts.length).padStart(3, "0");
      draw(0);
    }

    function draw(t) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = HOT; g.strokeStyle = HOT; g.lineWidth = 1;
      pts.forEach((p, i) => {
        if (!still && Math.sin(t / 420 + i * 7.3) < -0.85) return;
        const size = i % 9 === 0 ? 5 : 3;
        g.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      });
      if (!pts.length || !hero) return;
      // Two thin tracking rays that lock onto a new point every few seconds.
      const k = still ? 0 : Math.floor(t / 2600);
      [[w, h * 0.12, 3], [0, h * 0.58, 11]].forEach(([x, y, seed]) => {
        const p = pts[(k * 37 + seed) % pts.length];
        g.beginPath(); g.moveTo(x, y); g.lineTo(p.x, p.y); g.stroke();
        g.strokeRect(p.x - 7, p.y - 7, 14, 14);
        const label = "PT · 0." + (874 + (k * 29 + seed * 7) % 120);
        const lx = Math.min(p.x + 12, w - 84);
        g.fillStyle = "#000"; g.fillRect(lx, p.y + 10, 80, 18);
        g.fillStyle = HOT; g.font = "10px 'DM Mono', monospace"; g.fillText(label, lx + 6, p.y + 22);
      });
    }

    function loop(t) {
      if (t - last > 80) { draw(t); last = t; }
      raf = visible ? requestAnimationFrame(loop) : 0;
    }

    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !still && !raf) raf = requestAnimationFrame(loop);
    }).observe(fig);
    new ResizeObserver(build).observe(fig);
    img.addEventListener("load", build);
  });
})();

(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // FA / EN switch. English lives in the markup, Persian in data-fa.
  const button = document.querySelector(".lang");
  const items = [...document.querySelectorAll("[data-fa]")].map(el => [el, el.innerHTML]);
  const setLang = lang => {
    document.documentElement.lang = lang;
    items.forEach(([el, en]) => { el.innerHTML = lang === "fa" ? el.dataset.fa : en; });
    button.textContent = lang === "fa" ? "EN" : "فا";
    button.lang = lang === "fa" ? "en" : "fa";
    button.setAttribute("aria-label", lang === "fa" ? "Switch to English" : "تغییر زبان به فارسی");
    try { localStorage.setItem("lang", lang); } catch {}
  };
  button.addEventListener("click", () => setLang(document.documentElement.lang === "fa" ? "en" : "fa"));
  try { if (localStorage.getItem("lang") === "fa") setLang("fa"); } catch {}

  if (still) return;

  // Scan-in reveal. The wrapper is observed because a fully clipped element never intersects.
  document.querySelectorAll(".block img, .subject figure img, .sky img").forEach(el => {
    el.classList.add("reveal");
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { el.classList.add("on"); o.disconnect(); }
    }).observe(el.closest(".block, .subject, .sky"));
  });

  const cross = document.createElement("div");
  cross.className = "cross";
  cross.setAttribute("aria-hidden", "true");
  cross.innerHTML = "<i></i><b></b><span></span>";
  document.body.appendChild(cross);
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    cross.classList.add("on");
    cross.style.setProperty("--x", e.clientX + "px");
    cross.style.setProperty("--y", e.clientY + "px");
    cross.lastElementChild.textContent = "X " + e.clientX + " · Y " + e.clientY;
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => cross.classList.remove("on"));
})();
