/* Dossier: the portfolio as a stack of A4 sheets on one clipboard.
   Click, arrow keys or swipe to flip the top sheet over the clip. */

import { loadJSON, pad } from "./core.js";
import {
  coverPage, profilePage, experiencePage, projectPage, indexPage, skillsPage, backPage, mountStack, onSwipe,
} from "./dossier-pages.js";

async function boot() {
  const [profile, resume, projects] = await Promise.all([loadJSON("profile"), loadJSON("resume"), loadJSON("projects")]);
  const featured = projects.filter((p) => p.featured);
  const others = projects.filter((p) => !p.featured);

  let n = 3;
  const pages = [
    coverPage(profile, resume),
    profilePage(profile, 1),
    experiencePage(resume, 2),
    ...featured.map((p) => projectPage(p, n++)),
    indexPage(others, n++),
    skillsPage(resume, n++),
    backPage(profile),
  ];

  const board = document.getElementById("board");
  const count = document.getElementById("count");
  const label = document.getElementById("label");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");
  const focusBtn = document.getElementById("focus");

  const stack = mountStack(document.getElementById("stack"), pages, {
    onChange: (c) => {
      count.textContent = `${pad(c.idx + 1)} / ${pad(c.total)}`;
      label.textContent = c.label();
      prevBtn.disabled = c.idx === 0;
      nextBtn.disabled = c.idx === c.total - 1;
      history.replaceState(null, "", c.idx ? `#${c.idx + 1}` : location.pathname);
    },
  });
  stack.to((parseInt(location.hash.slice(1), 10) || 1) - 1);
  document.fonts.ready.then(stack.fit);
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(stack.fit, 120); });

  document.getElementById("stack").addEventListener("click", (e) => { if (!e.target.closest("a")) stack.go(1); });
  prevBtn.addEventListener("click", () => stack.go(-1));
  nextBtn.addEventListener("click", () => stack.go(1));
  focusBtn.addEventListener("click", () => {
    const on = board.classList.toggle("is-flat");
    focusBtn.setAttribute("aria-pressed", on);
    if (on) { board.style.removeProperty("--rx"); board.style.removeProperty("--ry"); }
  });

  addEventListener("keydown", (e) => {
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); stack.go(1); }
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); stack.go(-1); }
    if (e.key === "Home") stack.to(0);
    if (e.key === "End") stack.to(stack.total - 1);
    if (e.key.toLowerCase() === "f") focusBtn.click();
  });
  onSwipe(window, (d) => stack.go(d));

  // The reviewer's hand: the board tilts a little with the pointer.
  if (matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("pointermove", (e) => {
      if (board.classList.contains("is-flat")) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      board.style.setProperty("--ry", `${x * 7}deg`);
      board.style.setProperty("--rx", `calc(var(--tilt) + ${y * -5}deg)`);
    });
  }
}

boot().catch((err) => {
  console.error(err);
  document.getElementById("stage").innerHTML = `<p style="font-family:monospace">불러오지 못했습니다. <a href="index.html">기본 사이트로 이동</a></p>`;
});
