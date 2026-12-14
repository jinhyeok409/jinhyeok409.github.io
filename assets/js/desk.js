/* Desk: four clipboards (About, Projects, Resume, Contact) on the desk.
   Click one to pick it up; flip its sheets; Esc or click outside to put it down.
   Deep links: desk.html#projects or desk.html#projects/3 */

import { loadJSON, pad } from "./core.js";
import {
  coverPage, profilePage, experiencePage, projectPage, indexPage, skillsPage, backPage, mountStack, onSwipe,
} from "./dossier-pages.js";

// Where each board lies on the desk (offset from the centre, rotation).
const SPOTS = {
  wide: [
    { x: "-31vw", y: "-2vh", r: "-6deg" },
    { x: "-10vw", y: "6vh", r: "3deg" },
    { x: "11vw", y: "-4vh", r: "-2deg" },
    { x: "31vw", y: "5vh", r: "5deg" },
  ],
  narrow: [
    { x: "-23vw", y: "-15vh", r: "-5deg" },
    { x: "23vw", y: "-12vh", r: "4deg" },
    { x: "-22vw", y: "17vh", r: "3deg" },
    { x: "24vw", y: "20vh", r: "-4deg" },
  ],
};

function boardHTML(file, i) {
  return `
    <div class="board" data-key="${file.key}" role="button" tabindex="0" aria-label="${file.title} 클립보드 집어 들기">
      <div class="board__face"></div>
      <div class="board__edge" aria-hidden="true"></div>
      <div class="stack"></div>
      <div class="clip" aria-hidden="true"><span class="clip__lever"></span><span class="clip__body"><i></i><i></i></span></div>
      <span class="board__tag"><span class="accent">${pad(i + 1)}</span><b>${file.title}</b><em>${pad(file.pages.length)} ${file.pages.length > 1 ? "sheets" : "sheet"}</em></span>
    </div>`;
}

async function boot() {
  const [profile, resume, projects] = await Promise.all([loadJSON("profile"), loadJSON("resume"), loadJSON("projects")]);
  const featured = projects.filter((p) => p.featured);

  const files = [
    { key: "about", title: "About", pages: [coverPage(profile, resume), profilePage(profile, 1)] },
    {
      key: "projects", title: "Projects",
      pages: [
        indexPage(projects, 1, { label: "Index", title: 'Selected <span class="light">work.</span>', note: false }),
        ...featured.map((p, i) => projectPage(p, i + 2)),
      ],
    },
    { key: "resume", title: "Resume", pages: [experiencePage(resume, 1), skillsPage(resume, 2, profile.resumePdf)] },
    { key: "contact", title: "Contact", pages: [backPage(profile)] },
  ];

  const stage = document.getElementById("stage");
  stage.innerHTML = files.map(boardHTML).join("");
  // The veil sits inside the stage so the picked-up board can rise above it.
  stage.prepend(document.getElementById("veil"));
  const boards = [...stage.querySelectorAll(".board")];

  const body = document.body;
  const controls = document.getElementById("controls");
  const count = document.getElementById("count");
  const label = document.getElementById("label");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");

  let active = -1;

  const sync = () => {
    if (active < 0) return;
    const s = files[active].stack;
    count.textContent = `${pad(s.idx + 1)} / ${pad(s.total)}`;
    label.textContent = `${files[active].title} · ${s.label()}`;
    prevBtn.disabled = s.idx === 0;
    nextBtn.disabled = s.idx === s.total - 1;
    history.replaceState(null, "", `#${files[active].key}${s.idx ? `/${s.idx + 1}` : ""}`);
  };

  files.forEach((f, i) => {
    f.stack = mountStack(boards[i].querySelector(".stack"), f.pages, { run: f.title, onChange: sync });
  });

  const place = () => {
    const spots = SPOTS[innerWidth < 640 ? "narrow" : "wide"];
    boards.forEach((b, i) => {
      b.style.setProperty("--x", spots[i].x);
      b.style.setProperty("--y", spots[i].y);
      b.style.setProperty("--r", spots[i].r);
    });
  };

  const pick = (i, page = 0) => {
    if (i === active) return;
    if (active >= 0) boards[active].classList.remove("is-active");
    active = i;
    files[i].stack.to(page);
    boards[i].classList.add("is-active");
    boards[i].setAttribute("aria-label", `${files[i].title} 클립보드`);
    body.classList.add("has-active");
    controls.hidden = false;
    sync();
  };

  const putDown = () => {
    if (active < 0) return;
    const b = boards[active];
    b.classList.remove("is-active");
    b.style.removeProperty("--rx");
    b.style.removeProperty("--ry");
    b.setAttribute("aria-label", `${files[active].title} 클립보드 집어 들기`);
    active = -1;
    body.classList.remove("has-active");
    controls.hidden = true;
    history.replaceState(null, "", location.pathname);
  };

  boards.forEach((b, i) => {
    b.addEventListener("click", (e) => {
      if (active !== i) { pick(i); return; }
      if (e.target.closest("a")) return;
      if (e.target.closest(".stack")) files[i].stack.go(1);
    });
    b.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && active !== i) { e.preventDefault(); pick(i); }
    });
  });
  document.getElementById("veil").addEventListener("click", putDown);
  document.getElementById("down").addEventListener("click", putDown);
  prevBtn.addEventListener("click", () => active >= 0 && files[active].stack.go(-1));
  nextBtn.addEventListener("click", () => active >= 0 && files[active].stack.go(1));

  addEventListener("keydown", (e) => {
    if (e.key === "Escape") return putDown();
    if (/^[1-4]$/.test(e.key)) return pick(Number(e.key) - 1);
    if (active < 0) return;
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); files[active].stack.go(1); }
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); files[active].stack.go(-1); }
  });
  onSwipe(window, (d) => active >= 0 && files[active].stack.go(d));

  // The picked-up board follows the hand a little.
  if (matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("pointermove", (e) => {
      if (active < 0) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      boards[active].style.setProperty("--ry", `${x * 6}deg`);
      boards[active].style.setProperty("--rx", `${14 - y * 5}deg`);
    });
  }

  place();
  const fitAll = () => files.forEach((f) => f.stack.fit());
  document.fonts.ready.then(fitAll);
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { place(); fitAll(); }, 120); });

  // Deep link: #projects or #projects/3
  const [key, n] = location.hash.slice(1).split("/");
  const at = files.findIndex((f) => f.key === key);
  if (at >= 0) setTimeout(() => pick(at, (parseInt(n, 10) || 1) - 1), 350);
}

boot().catch((err) => {
  console.error(err);
  document.getElementById("stage").innerHTML = `<p style="padding:120px 24px;font-family:monospace">불러오지 못했습니다. <a href="index.html">기본 사이트로 이동</a></p>`;
});
