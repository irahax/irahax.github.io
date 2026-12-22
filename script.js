(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.querySelector("#living-canvas");
  const ctx = canvas?.getContext("2d");
  let width = 0, height = 0, points = [], frame = 0;
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + "px"; canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = width < 700 ? 34 : 43;
    points = [];
    for (let y = 18; y < height; y += step) {
      for (let x = 18; x < width; x += step) {
        points.push({ x, y, phase: Math.random() * Math.PI * 2, size: Math.random() * 1.2 + .35 });
      }
    }
  }

  function draw() {
    if (!ctx || reduceMotion) return;
    ctx.clearRect(0, 0, width, height);
    frame += .008;
    for (const p of points) {
      const dx = pointer.x - p.x, dy = pointer.y - p.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const influence = Math.max(0, 1 - distance / 190);
      const wave = (Math.sin(frame + p.phase) + 1) * .5;
      const radius = p.size + wave * .75 + influence * 2.1;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(frame + p.phase) * 2, p.y + Math.cos(frame * .8 + p.phase) * 2, radius, 0, Math.PI * 2);
      ctx.fillStyle = influence > .05 ? `rgba(49,92,255,${.16 + influence * .48})` : `rgba(225,225,220,${.08 + wave * .12})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  if (canvas && ctx && !reduceMotion) {
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    draw();
  }

  const dot = document.querySelector(".cursor--dot");
  const ring = document.querySelector(".cursor--ring");
  if (window.matchMedia("(pointer:fine)").matches && !reduceMotion) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener("pointermove", e => {
      mx = e.clientX; my = e.clientY; pointer.x = mx; pointer.y = my;
      dot.style.opacity = ring.style.opacity = "1";
      dot.style.left = mx + "px"; dot.style.top = my + "px";
    }, { passive: true });
    const follow = () => {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(follow);
    };
    follow();
    document.querySelectorAll("a,button").forEach(el => {
      el.addEventListener("pointerenter", () => ring.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => ring.classList.remove("is-hover"));
    });
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  menuButton?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  }));

  document.querySelectorAll(".magnetic").forEach(el => {
    if (!window.matchMedia("(pointer:fine)").matches || reduceMotion) return;
    el.addEventListener("pointermove", e => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * .08}px,${y * .12}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
})();