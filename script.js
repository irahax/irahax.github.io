(() => {
  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  const bar = document.querySelector(".progress");
  let queued = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
    queued = false;
  };
  addEventListener("scroll", () => {
    if (!queued) { requestAnimationFrame(update); queued = true; }
  }, { passive: true });
  update();
  const analysis = document.querySelector(".analysis");
  if (analysis) {
    const seed = [[.12,.08],[.31,.22],[.58,.16],[.78,.31],[.22,.52],[.46,.48],[.69,.56],[.38,.74],[.61,.82],[.84,.63],[.18,.86],[.52,.27],[.73,.91],[.27,.38],[.9,.2],[.42,.61],[.56,.4],[.12,.7]];
    seed.forEach(([x,y]) => {
      const dot = document.createElement("span");
      dot.className = "pt";
      dot.style.left = (x * 100) + "%";
      dot.style.top = (y * 100) + "%";
      dot.style.animationDelay = (-(x * y) * 3.2) + "s";
      analysis.appendChild(dot);
    });
  }
  const button = document.querySelector(".menu-button");
  const nav = document.querySelector("#navigation");
  if (button && nav) {
    button.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
    }));
  }
})();