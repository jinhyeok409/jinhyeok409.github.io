/* Desk: four clipboards (About, Projects, Resume, Contact) in a loose pile
   on the reviewer's desk, among a mat, a mug, a pen and a sticky note.
   Hover a board for a short note; click to pick it up; flip its sheets;
   zoom (+/−, ctrl+wheel, pinch) and drag to read closely; Esc to put it down.
   Deep links: desk.html#projects or desk.html#projects/3 */

import { loadJSON, esc, pad } from "./core.js";
import {
  coverPage, profilePage, experiencePage, projectPage, indexPage, skillsPage, backPage, mountStack, onSwipe,
} from "./dossier-pages.js";

// Positions in units of the page size, so the pile keeps its shape at any size.
// x, y: offset from the desk centre (× page width / height); r: turn; z: pile order.
const LAYOUT = {
  wide: {
    boards: [
      { x: -0.8, y: -0.04, r: -8, z: 4 },
      { x: -0.27, y: 0.07, r: 4, z: 3 },
      { x: 0.25, y: -0.06, r: -3, z: 2 },
      { x: 0.77, y: 0.08, r: 10, z: 1 },
    ],
    props: {
      mat: { x: 0, y: 0.02, r: -1.5 },
      sheet: { x: -1.08, y: 0.2, r: 16 },
      ring: { x: -1.4, y: -0.34, r: 0 },
      mug: { x: 1.42, y: -0.3, r: 0 },
      pen: { x: -0.5, y: 0.47, r: -7 },
      note: { x: 1.18, y: 0.26, r: 7 },
      clips: { x: 1.0, y: -0.44, r: 22 },
    },
  },
  narrow: {
    boards: [
      { x: -0.3, y: -0.36, r: -6, z: 4 },
      { x: 0.27, y: -0.27, r: 5, z: 3 },
      { x: -0.26, y: 0.2, r: 4, z: 2 },
      { x: 0.29, y: 0.3, r: -7, z: 1 },
    ],
    props: {
      mat: { x: 0, y: 0, r: -2 },
      sheet: { x: 0.62, y: 0.05, r: 12 },
      ring: { x: -0.5, y: 0.74, r: 0 },
      mug: { x: 0.55, y: 0.74, r: 0 },
      pen: { x: -0.1, y: 0.66, r: -12 },
      note: { x: 0, y: 0, r: 0 },
      clips: { x: 0, y: 0, r: 0 },
    },
  },
};

const PROPS = `
  <div aria-hidden="true" class="on-desk prop prop--mat" data-prop="mat"></div>
  <div aria-hidden="true" class="on-desk prop prop--sheet" data-prop="sheet"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <div aria-hidden="true" class="on-desk prop prop--ring" data-prop="ring"></div>
  <div aria-hidden="true" class="on-desk prop prop--clips" data-prop="clips"><i></i><i></i></div>
  <div aria-hidden="true" class="on-desk prop prop--note" data-prop="note"><b>To review</b>김진혁 · SW Developer<br><s>About</s> → Projects<br>Resume · Contact</div>
  <div aria-hidden="true" class="on-desk prop prop--pen" data-prop="pen"></div>
  <div aria-hidden="true" class="on-desk prop prop--mug" data-prop="mug"></div>`;

function boardHTML(file, i) {
  return `
    <div class="board on-desk" data-key="${file.key}" role="button" tabindex="0" aria-label="${file.title} 클립보드 집어 들기" style="--tab-left:${[8, 30, 14, 40][i]}%">
      <div class="board__face"></div>
      <div class="board__edge" aria-hidden="true"></div>
      <div class="stack"></div>
      <div class="clip" aria-hidden="true"><span class="clip__lever"></span><span class="clip__body"><i></i><i></i></span></div>
      <span class="board__tab" aria-hidden="true"><span class="accent">${pad(i + 1)}</span><b>${file.title}</b></span>
    </div>`;
}

function peekHTML(file, i) {
  const n = file.pages.length;
  return `
    <div class="peek__head"><span>${pad(i + 1)}</span><b>${esc(file.title)}</b></div>
    <p>${esc(file.blurb)}</p>
    <ul>${file.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    <div class="peek__foot"><span>${pad(n)} ${n > 1 ? "sheets" : "sheet"}</span><em>Click to pick up</em></div>`;
}

const ZOOMS = [1, 1.5, 2, 2.6];
const ZMAX = ZOOMS[ZOOMS.length - 1];

async function boot() {
  const [profile, resume, projects] = await Promise.all([loadJSON("profile"), loadJSON("resume"), loadJSON("projects")]);
  const featured = projects.filter((p) => p.featured);

  const files = [
    {
      key: "about", title: "About",
      blurb: "어떤 개발자인지 한눈에 보는 표지와 프로필이에요.",
      points: ["사진 · 인적사항", "한 줄 소개", "강점 세 가지"],
      pages: [coverPage(profile, resume), profilePage(profile, 1)],
    },
    {
      key: "projects", title: "Projects",
      blurb: `프로젝트 ${projects.length}개 목록과 메인 프로젝트 ${featured.length}개의 상세 페이지예요.`,
      points: featured.map((p) => p.title),
      pages: [
        indexPage(projects, 1, { label: "Index", title: 'Selected <span class="light">work.</span>', note: false }),
        ...featured.map((p, i) => projectPage(p, i + 2)),
      ],
    },
    {
      key: "resume", title: "Resume",
      blurb: "경력 · 수상 · 학력과 자격증 · 기술 스택이에요.",
      points: [resume.experience[0]?.title, "자격증 · 기술 스택", "이력서 PDF"].filter(Boolean),
      pages: [experiencePage(resume, 1), skillsPage(resume, 2, profile.resumePdf)],
    },
    {
      key: "contact", title: "Contact",
      blurb: "연락처와 링크를 모은 마지막 장이에요.",
      points: ["이메일 · GitHub", "포트폴리오 사이트", "이력서 PDF"],
      pages: [backPage(profile)],
    },
  ];

  const stage = document.getElementById("stage");
  stage.innerHTML = PROPS + files.map(boardHTML).join("");
  // The veil sits inside the stage so the picked-up board can rise above it.
  stage.prepend(document.getElementById("veil"));
  const boards = [...stage.querySelectorAll(".board")];
  const props = [...stage.querySelectorAll("[data-prop]")];

  const body = document.body;
  const peek = document.getElementById("peek");
  const controls = document.getElementById("controls");
  const count = document.getElementById("count");
  const label = document.getElementById("label");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");
  const zoomOut = document.getElementById("zoom-out");
  const zoomIn = document.getElementById("zoom-in");
  const zoomVal = document.getElementById("zoom-val");

  let active = -1;
  let zoom = 1, panX = 0, panY = 0;

  /* ---- Zoom and pan of the board in hand ---- */
  const limits = () => {
    const b = boards[active];
    return {
      x: Math.max(0, (b.offsetWidth * zoom - innerWidth) / 2 + 40),
      y: Math.max(0, (b.offsetHeight * zoom - innerHeight) / 2 + 90),
    };
  };
  const applyZoom = () => {
    if (active < 0) return;
    const b = boards[active];
    const lim = limits();
    panX = Math.min(Math.max(panX, -lim.x), lim.x);
    panY = Math.min(Math.max(panY, -lim.y), lim.y);
    b.style.setProperty("--zoom", zoom);
    b.style.setProperty("--panx", `${panX}px`);
    b.style.setProperty("--pany", `${panY}px`);
    b.classList.toggle("is-zoomed", zoom > 1.001);
    zoomVal.textContent = `${Math.round(zoom * 100)}%`;
    zoomOut.disabled = zoom <= 1.001;
    zoomIn.disabled = zoom >= ZMAX - 0.001;
  };
  const setZoom = (z, keepTop = false) => {
    const prev = zoom;
    zoom = Math.min(Math.max(z, 1), ZMAX);
    // Keep the same spot in view; when first zooming in, start at the top of the sheet.
    panX *= zoom / prev; panY *= zoom / prev;
    if (keepTop || (prev <= 1.001 && zoom > 1.001)) { panX = 0; panY = limits().y; }
    applyZoom();
  };
  const step = (d) => {
    const i = ZOOMS.findIndex((z) => z > zoom + 0.001);
    const next = d > 0 ? ZOOMS[i < 0 ? ZOOMS.length - 1 : i] : [...ZOOMS].reverse().find((z) => z < zoom - 0.001) ?? 1;
    setZoom(next);
  };
  const resetZoom = () => {
    zoom = 1; panX = 0; panY = 0;
    if (active >= 0) {
      const b = boards[active];
      ["--zoom", "--panx", "--pany"].forEach((p) => b.style.removeProperty(p));
      b.classList.remove("is-zoomed");
    }
    zoomVal.textContent = "100%";
    zoomOut.disabled = true;
    zoomIn.disabled = false;
  };

  const sync = () => {
    if (active < 0) return;
    const s = files[active].stack;
    count.textContent = `${pad(s.idx + 1)} / ${pad(s.total)}`;
    label.textContent = `${files[active].title} · ${s.label()}`;
    prevBtn.disabled = s.idx === 0;
    nextBtn.disabled = s.idx === s.total - 1;
    history.replaceState(null, "", `#${files[active].key}${s.idx ? `/${s.idx + 1}` : ""}`);
    if (zoom > 1.001) setZoom(zoom, true); // a new sheet: back to its top
  };

  files.forEach((f, i) => {
    f.stack = mountStack(boards[i].querySelector(".stack"), f.pages, { run: f.title, onChange: sync });
  });

  /* ---- Lay everything on the desk ---- */
  const place = () => {
    const L = LAYOUT[innerWidth < 640 ? "narrow" : "wide"];
    const put = (el, p) => {
      el.style.setProperty("--x", `calc(var(--pw) * ${p.x})`);
      el.style.setProperty("--y", `calc(var(--ph) * ${p.y})`);
      el.style.setProperty("--r", `${p.r}deg`);
    };
    boards.forEach((b, i) => { put(b, L.boards[i]); b.style.zIndex = 2 + L.boards[i].z; });
    props.forEach((el) => { put(el, L.props[el.dataset.prop]); el.style.zIndex = el.dataset.prop === "mat" ? 0 : el.dataset.prop === "sheet" ? 1 : 7; });
  };

  /* ---- Hover note ---- */
  const fine = matchMedia("(pointer: fine)").matches;
  const movePeek = (e) => {
    const w = peek.offsetWidth, h = peek.offsetHeight;
    let x = e.clientX + 20, y = e.clientY + 20;
    if (x + w > innerWidth - 12) x = e.clientX - w - 20;
    if (y + h > innerHeight - 12) y = e.clientY - h - 20;
    peek.style.setProperty("--px", `${Math.max(12, x)}px`);
    peek.style.setProperty("--py", `${Math.max(12, y)}px`);
  };
  const hidePeek = () => peek.classList.remove("is-on");
  if (fine) {
    boards.forEach((b, i) => {
      b.addEventListener("pointerenter", (e) => {
        if (active >= 0) return;
        peek.innerHTML = peekHTML(files[i], i);
        movePeek(e);
        peek.classList.add("is-on");
      });
      b.addEventListener("pointermove", (e) => { if (active < 0) movePeek(e); });
      b.addEventListener("pointerleave", hidePeek);
    });
  }

  /* ---- Pick up / put down ---- */
  const pick = (i, page = 0) => {
    if (i === active) return;
    hidePeek();
    if (active >= 0) { resetZoom(); boards[active].classList.remove("is-active"); }
    active = i;
    resetZoom();
    files[i].stack.to(page);
    boards[i].classList.add("is-active");
    boards[i].setAttribute("aria-label", `${files[i].title} 클립보드`);
    body.classList.add("has-active");
    controls.hidden = false;
    sync();
  };

  const putDown = () => {
    if (active < 0) return;
    resetZoom();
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

  /* ---- Drag to move around a zoomed sheet ---- */
  let drag = null, dragged = false;
  boards.forEach((b) => {
    b.addEventListener("pointerdown", (e) => {
      dragged = false;
      if (b !== boards[active] || zoom <= 1.001 || e.target.closest("a")) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: panX, py: panY };
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!dragged && Math.hypot(dx, dy) < 4) return;
      dragged = true;
      b.classList.add("is-dragging");
      panX = drag.px + dx; panY = drag.py + dy;
      applyZoom();
    });
    const end = () => { drag = null; b.classList.remove("is-dragging"); };
    b.addEventListener("pointerup", end);
    b.addEventListener("pointercancel", end);
  });

  boards.forEach((b, i) => {
    b.addEventListener("click", (e) => {
      if (active !== i) { pick(i); return; }
      if (e.target.closest("a") || dragged) return;
      // While zoomed a click is for holding the sheet, not turning it.
      if (zoom <= 1.001 && e.target.closest(".stack")) files[i].stack.go(1);
    });
    b.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && active !== i) { e.preventDefault(); pick(i); }
    });
  });
  document.getElementById("veil").addEventListener("click", putDown);
  document.getElementById("down").addEventListener("click", putDown);
  prevBtn.addEventListener("click", () => active >= 0 && files[active].stack.go(-1));
  nextBtn.addEventListener("click", () => active >= 0 && files[active].stack.go(1));
  zoomIn.addEventListener("click", () => step(1));
  zoomOut.addEventListener("click", () => step(-1));

  addEventListener("keydown", (e) => {
    if (e.key === "Escape") return zoom > 1.001 ? resetZoom() : putDown();
    if (/^[1-4]$/.test(e.key)) return pick(Number(e.key) - 1);
    if (active < 0) return;
    if (e.key === "+" || e.key === "=") return step(1);
    if (e.key === "-" || e.key === "_") return step(-1);
    if (e.key === "0") return resetZoom();
    if (["ArrowRight", "PageDown", " "].includes(e.key) || (e.key === "ArrowDown" && zoom <= 1.001)) { e.preventDefault(); files[active].stack.go(1); }
    if (["ArrowLeft", "PageUp"].includes(e.key) || (e.key === "ArrowUp" && zoom <= 1.001)) { e.preventDefault(); files[active].stack.go(-1); }
    if (zoom > 1.001 && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); panY += e.key === "ArrowDown" ? -80 : 80; applyZoom(); }
  });

  // Trackpad pinch (ctrl + wheel) zooms; a plain wheel moves around a zoomed sheet.
  addEventListener("wheel", (e) => {
    if (active < 0) return;
    if (e.ctrlKey) { e.preventDefault(); setZoom(zoom * Math.exp(-e.deltaY * 0.01)); return; }
    if (zoom > 1.001) { e.preventDefault(); panX -= e.deltaX; panY -= e.deltaY; applyZoom(); }
  }, { passive: false });

  onSwipe(window, (d) => active >= 0 && zoom <= 1.001 && files[active].stack.go(d));

  // The board in hand follows the hand a little (not while zoomed).
  if (fine && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("pointermove", (e) => {
      if (active < 0 || zoom > 1.001) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      boards[active].style.setProperty("--ry", `${x * 6}deg`);
      boards[active].style.setProperty("--rx", `${12 - y * 5}deg`);
    });
  }

  place();
  resetZoom();
  const fitAll = () => files.forEach((f) => f.stack.fit());
  document.fonts.ready.then(fitAll);
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { place(); fitAll(); applyZoom(); }, 120); });

  // Deep link: #projects or #projects/3
  const [key, n] = location.hash.slice(1).split("/");
  const at = files.findIndex((f) => f.key === key);
  if (at >= 0) setTimeout(() => pick(at, (parseInt(n, 10) || 1) - 1), 350);
}

boot().catch((err) => {
  console.error(err);
  document.getElementById("stage").innerHTML = `<p style="padding:120px 24px;font-family:monospace">불러오지 못했습니다. <a href="index.html">기본 사이트로 이동</a></p>`;
});
