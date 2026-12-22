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