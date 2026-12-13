// Index Lab: alternative Home concepts for comparison.
// Each variant page sets <body data-page="board|viewfinder|weight|lab">.

import {
  loadJSON, esc, pad, lines,
  renderHeader, renderFooter, initReveal, initCursor,
} from "./core.js";
import { VARIANTS, switcher } from "./lab-switcher.js";
import { morePages } from "./lab-more.js";

const main = document.getElementById("main");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const cta = (no) => `
  <a class="cta" href="contact.html" data-cursor="Say hi">
    <div class="wrap">
      <div>
        <span class="mono"><span class="red">(${pad(no, 3)})</span> Contact</span>
        <div class="title-xl" style="margin-top:20px">${lines('Let’s <span class="light">talk.</span>')}</div>
      </div>
      <span class="cta__arrow" aria-hidden="true">→</span>
    </div>
  </a>`;

/** Deterministic pseudo confidence 0.90–0.99 for a label. */
const confidence = (s) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (0.9 + (h % 10) / 100).toFixed(2);
};

/* ----------------------------------------------------------------------- */
/* Text scramble for the board                                             */
/* ----------------------------------------------------------------------- */

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·-";
const rand = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

function scramble(el, text, { steps = 18, speed = 60 } = {}) {
  if (reduced) { el.textContent = text; return; }
  clearInterval(el._t);
  let frame = 0;
  el._t = setInterval(() => {
    frame++;
    const settled = Math.floor((frame / steps) * text.length);
    el.textContent = [...text].map((c, i) => (i < settled || c === " " ? c : rand())).join("");
    if (settled >= text.length) clearInterval(el._t);
  }, speed);
}

function flipTile(tile, target, delay) {
  const span = tile.firstElementChild;
  if (reduced || target === " ") { span.textContent = target; return; }
  const flips = 4 + ((Math.random() * 4) | 0);
  setTimeout(() => {
    let n = 0;
    const tick = () => {
      tile.classList.remove("tick");
      void tile.offsetWidth;
      tile.classList.add("tick");
      span.textContent = ++n >= flips ? target : rand();
      if (n < flips) setTimeout(tick, 120);
    };
    tick();
  }, delay);
}

/* ----------------------------------------------------------------------- */
/* Variants                                                                */
/* ----------------------------------------------------------------------- */

const pages = {
  async lab() {
    main.innerHTML = `
      <header class="page-head">
        <div class="wrap">
          <div class="page-head__meta"><span class="mono"><span class="red">●</span> Index Lab</span><span class="mono muted">${pad(VARIANTS.length)} concepts</span></div>
          <h1 class="title-xl">${lines("Index", '<span class="light">Lab.</span>')}</h1>
          <div class="page-head__sub" data-fade><p>Home 화면의 다른 시안들입니다. 같은 데이터와 같은 톤 위에서 첫인상만 바꿔봤어요. 아래 전환 바로 바로 비교할 수 있습니다.</p></div>
        </div>
      </header>
      <section class="section" style="padding-top:0">
        <div class="wrap">
          <div class="index">
            ${VARIANTS.map((v) => `
              <a class="index__row" href="${v.file}" data-cursor="Open">
                <span class="index__no mono">${v.key}</span>
                <span class="index__title">${v.name}</span>
                <span class="index__desc"><b>${v.ko}</b> — ${v.desc}</span>
                <span class="index__stack mono">${v.file}</span>
                <span class="index__year mono"></span>
                <span class="index__arrow" aria-hidden="true">→</span>
              </a>`).join("")}
          </div>
        </div>
      </section>`;
  },

  /* A · Departure board ------------------------------------------------- */
  async board(profile) {
    const projects = await loadJSON("projects");
    const name = `${profile.name.en.toUpperCase()}.`;
    const now = () => new Date().toLocaleTimeString("en-GB", { hour12: false });

    main.innerHTML = `
      <section class="bd-hero">
        <div class="wrap">
          <div class="bd-meta" data-fade>
            <span class="mono"><span class="red">(001)</span> Departures — Portfolio ${new Date().getFullYear()}</span>
            <span class="mono">Local time <span id="clock">${now()}</span></span>
          </div>
          <h1 class="bd-title" aria-label="${esc(profile.name.en)}">
            ${[...name].map((c) => `<span class="flap${c === " " ? " space" : ""}${c === "." ? " dot" : ""}" aria-hidden="true"><span>${c === " " ? "" : rand()}</span></span>`).join("")}
          </h1>
          <div class="bd-sub" data-fade data-delay="2400">
            <p>${esc(profile.tagline.en)}<br><span class="muted" style="font-size:0.45em;letter-spacing:0">${esc(profile.tagline.ko)}</span></p>
            <p class="mono">${profile.status.map((s) => `${esc(s.label)} — ${esc(s.value)}`).join("<br>")}</p>
          </div>
        </div>
      </section>

      <section class="board" id="work">
        <div class="wrap">
          <div class="board__top">
            <h2>Departures <span class="light">/ Projects</span></h2>
            <span class="mono">${pad(projects.length)} flights</span>
          </div>
          <div class="board__head mono" aria-hidden="true"><span>Year</span><span>Destination</span><span>Via</span><span>Gate</span><span style="text-align:right">Status</span></div>
          ${projects.map((p, i) => {
            const live = /진행/.test(p.period);
            return `
            <a class="board__row" href="project.html?id=${encodeURIComponent(p.id)}" data-cursor="Board">
              <span class="board__time" data-text="${esc(p.year)}">${esc(p.year)}</span>
              <span class="board__dest" data-text="${esc(p.title)}">${esc(p.title)}</span>
              <span class="board__via" data-text="${esc(p.stack.slice(0, 3).join(" / ").toUpperCase())}">${esc(p.stack.slice(0, 3).join(" / "))}</span>
              <span class="board__gate">${String.fromCharCode(65 + (i % 4))}${pad(i + 1)}</span>
              <span class="board__status${live ? " live" : ""}">${live ? "Boarding" : "Arrived"}</span>
            </a>`;
          }).join("")}
          <div class="board__foot mono"><span>All times local · KST</span><a class="link-u" href="projects.html">All projects →</a></div>
        </div>
      </section>

      ${cta(3)}`;

    // Flip the title tiles one after another.
    main.querySelectorAll(".bd-title .flap").forEach((tile, i) => flipTile(tile, name[i], 300 + i * 160));

    // Scramble rows when they come into view, and again on hover.
    const rows = [...main.querySelectorAll(".board__row")];
    const run = (row) => row.querySelectorAll("[data-text]").forEach((el) => scramble(el, el.dataset.text, { steps: 20, speed: 65 }));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        setTimeout(() => run(e.target), rows.indexOf(e.target) * 260);
        io.unobserve(e.target);
      });
    }, { threshold: 0.4 });
    rows.forEach((r) => { r.querySelectorAll("[data-text]").forEach((el) => (el.textContent = el.dataset.text.replace(/\S/g, "·"))); io.observe(r); });
    rows.forEach((r) => r.addEventListener("mouseenter", () => scramble(r.querySelector(".board__dest"), r.querySelector(".board__dest").dataset.text, { steps: 12, speed: 55 })));

    const clock = document.getElementById("clock");
    setInterval(() => (clock.textContent = now()), 1000);
    return { flushFooter: true };
  },

  /* B · Viewfinder ------------------------------------------------------ */
  async viewfinder(profile) {
    const projects = await loadJSON("projects");
    const [first, ...rest] = profile.name.en.toUpperCase().split(" ");

    main.innerHTML = `
      <section class="vf" id="vf">
        <span class="vf__corner tl"></span><span class="vf__corner tr"></span>
        <span class="vf__corner bl"></span><span class="vf__corner br"></span>
        <div class="vf__hud tl"><span class="rec">Rec</span> <span id="tc">00:00:00</span><br>Portfolio ${new Date().getFullYear()}</div>
        <div class="vf__hud tr">ISO 400 · F2.8 · 1/60<br>${esc(profile.role)}</div>
        <div class="vf__hud bl">X <span id="mx">0000</span> · Y <span id="my">0000</span><br>Pose · OpenCV · MediaPipe</div>
        <div class="vf__hud br"><span id="obj">00</span> objects detected<br><a class="link-u" href="#work">Scroll ↓</a></div>
        <span class="xh h" id="xh"></span><span class="xh v" id="xv"></span>
        <div class="wrap">
          <h1 class="vf__name display" aria-label="${esc(profile.name.en)}">
            <span data-detect="first_name">${esc(first)}</span>
            <span data-detect="last_name">${esc(rest.join(" "))}<em>.</em></span>
          </h1>
          <p class="vf__tag" data-detect="tagline">${esc(profile.tagline.en)} <span class="muted" style="font-size:0.5em;letter-spacing:0">${esc(profile.tagline.ko)}</span></p>
        </div>
      </section>

      <section class="section" id="work">
        <div class="wrap">
          <div class="section-head" data-draw>
            <span class="mono"><span class="red">(002)</span> Captured frames</span>
            <h2 class="title-l">${lines('Selected <span class="light">Frames</span>')}</h2>
          </div>
          <div class="frames">
            ${projects.map((p, i) => `
              <a class="frame" href="project.html?id=${encodeURIComponent(p.id)}" data-detect="${esc(p.category)}_project" data-fade data-delay="${(i % 3) * 100}">
                <div class="frame__top mono"><span class="red">Frame ${pad(i + 1, 3)}</span><span>${esc(p.year)}</span></div>
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.summary)}</p>
                <span class="mono muted">${p.stack.slice(0, 3).map(esc).join(" / ")}</span>
              </a>`).join("")}
          </div>
        </div>
      </section>

      ${cta(3)}`;

    const vf = document.getElementById("vf");
    const statics = [...vf.querySelectorAll("[data-detect]")].map((target) => {
      const box = document.createElement("div");
      box.className = "det static";
      box.dataset.label = `${target.dataset.detect} ${confidence(target.dataset.detect)}`;
      document.body.appendChild(box);
      return { target, box };
    });
    const focus = document.createElement("div");
    focus.className = "det focus";
    document.body.appendChild(focus);

    const place = (box, el, padPx = 8) => {
      const r = el.getBoundingClientRect();
      Object.assign(box.style, {
        left: `${r.left + scrollX - padPx}px`, top: `${r.top + scrollY - padPx}px`,
        width: `${r.width + padPx * 2}px`, height: `${r.height + padPx * 2}px`,
      });
    };
    const layout = () => statics.forEach(({ target, box }) => place(box, target));
    await document.fonts.ready;
    layout();
    addEventListener("resize", layout);

    const objCount = document.getElementById("obj");
    statics.forEach(({ box }, i) => setTimeout(() => {
      box.classList.add("on");
      objCount.textContent = pad(i + 1);
    }, 1200 + i * 1000));

    // Focus box follows whatever detectable thing the pointer is over.
    let current = null;
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest?.(".frames [data-detect]");
      if (t === current) return;
      current = t;
      if (!t) { focus.classList.remove("on"); return; }
      focus.dataset.label = `${t.dataset.detect} ${confidence(t.querySelector("h3")?.textContent || "")}`;
      place(focus, t, 6);
      focus.classList.add("on");
    });
    addEventListener("scroll", () => current && place(focus, current, 6), { passive: true });

    // Crosshair + coordinates inside the hero.
    const xh = document.getElementById("xh"), xv = document.getElementById("xv");
    const mx = document.getElementById("mx"), my = document.getElementById("my");
    vf.addEventListener("pointermove", (e) => {
      const r = vf.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      xh.style.transform = `translateY(${y}px)`;
      xv.style.transform = `translateX(${x}px)`;
      mx.textContent = pad(Math.round(x), 4);
      my.textContent = pad(Math.round(y), 4);
      vf.classList.add("is-aiming");
    });
    vf.addEventListener("pointerleave", () => vf.classList.remove("is-aiming"));
    xh.style.top = "0"; xv.style.left = "0";

    // Running clock (seconds only, so the HUD stays calm).
    const tc = document.getElementById("tc");
    const t0 = Date.now();
    const tick = () => {
      const s = Math.floor((Date.now() - t0) / 1000);
      tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    };
    tick();
    setInterval(tick, 1000);
    return { flushFooter: true };
  },

  /* D · Holo cards ------------------------------------------------------ */
  async cards(profile) {
    const projects = await loadJSON("projects");
    const short = (s) => s.slice(0, 2).join(" / ");

    main.innerHTML = `
      <header class="page-head">
        <div class="wrap">
          <div class="page-head__meta">
            <span class="mono"><span class="red">(001)</span> ${esc(profile.name.en)} — Project deck</span>
            <span class="mono muted">${pad(projects.length)} cards</span>
          </div>
          <h1 class="title-xl">${lines("Pick", '<span class="light">a card.</span>')}</h1>
          <div class="page-head__sub" data-fade>
            <p>${esc(profile.tagline.en)} — 지금까지 만든 프로젝트를 카드로 모았습니다. 카드 위에 마우스를 올려보세요.</p>
          </div>
        </div>
      </header>

      <section class="section" id="work" style="padding-top:0">
        <div class="wrap">
          <div class="deck">
            ${projects.map((p, i) => `
              <a class="hcard" href="project.html?id=${encodeURIComponent(p.id)}" data-rarity="${p.featured ? "holo" : "plain"}"
                 data-fade data-delay="${(i % 3) * 180}" aria-label="${esc(p.title)} — ${esc(p.summary)}">
                <div class="hcard__inner">
                  <div class="hcard__face">
                    <div class="hcard__top mono"><span class="red">No.${pad(i + 1, 3)}</span><span>${esc(p.type)} · ${esc(p.category)}</span></div>
                    <div class="hcard__name"><h3>${esc(p.title)}</h3><span class="light">${esc(p.titleKo)}</span></div>
                    <div class="hcard__art" aria-hidden="true">${p.featured ? "<i></i>" : ""}<span>${esc(p.title[0])}</span></div>
                    <dl class="hcard__stats mono">
                      <dt>Stack</dt><dd>${esc(short(p.stack))}</dd>
                      <dt>Year</dt><dd>${esc(p.year)}</dd>
                    </dl>
                    <p class="hcard__flavor">${esc(p.summary)}</p>
                    <div class="hcard__foot mono"><span>${esc(profile.name.short)}</span><span class="${p.featured ? "rare" : ""}">${p.featured ? "★ Featured" : "◆ Common"}</span></div>
                  </div>
                  <div class="hcard__holo"></div>
                  <div class="hcard__glare"></div>
                </div>
              </a>`).join("")}
          </div>
        </div>
      </section>

      ${cta(2)}`;

    if (reduced || !finePointer) return { flushFooter: true };

    const MAX = 14; // degrees
    main.querySelectorAll(".hcard").forEach((card) => {
      const inner = card.querySelector(".hcard__inner");
      let raf = 0, px = 0.5, py = 0.5;
      const paint = () => {
        raf = 0;
        inner.style.setProperty("--ry", `${(px - 0.5) * 2 * MAX}deg`);
        inner.style.setProperty("--rx", `${(0.5 - py) * 2 * MAX}deg`);
        inner.style.setProperty("--mx", `${px * 100}%`);
        inner.style.setProperty("--my", `${py * 100}%`);
      };
      card.addEventListener("pointerenter", () => {
        card.classList.add("is-active");
        inner.style.setProperty("--o", "1");
      });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        if (!raf) raf = requestAnimationFrame(paint);
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-active");
        ["--rx", "--ry"].forEach((v) => inner.style.setProperty(v, "0deg"));
        inner.style.setProperty("--o", "0");
      });
    });
    return { flushFooter: true };
  },

  /* C · Weight ---------------------------------------------------------- */
  async weight(profile) {
    const projects = await loadJSON("projects");
    const [first, ...rest] = profile.name.en.toUpperCase().split(" ");
    const chars = (word) => [...word].map((c) => `<span class="ch">${esc(c)}</span>`).join("");
    const words = profile.tagline.en.split(" ");

    main.innerHTML = `
      <section class="wt" id="wt">
        <span class="wt__cell" id="cell"></span>
        <div class="wrap">
          <div class="wt__meta" data-fade>
            <span class="mono"><span class="red">(001)</span> Bold / Light — Portfolio ${new Date().getFullYear()}</span>
            <span class="mono">${finePointer ? "Move your cursor" : "Touch the name"}</span>
          </div>
          <h1 class="wt__name" aria-label="${esc(profile.name.en)}">
            <span class="row">${chars(first)}</span>
            <span class="row">${chars(rest.join(" "))}<span class="ch dot">.</span></span>
          </h1>
          <div class="wt__bottom" data-fade data-delay="200">
            <p class="wt__tag">${words.map((w) => `<span>${esc(w)}</span>`).join(" ")}<br><span class="muted" style="font-size:0.45em;letter-spacing:0;font-weight:300">${esc(profile.tagline.ko)}</span></p>
            <div class="wt__gauge">
              <div class="mono"><span>wght</span><span id="wv">200</span></div>
              <div class="wt__bar"><i id="wb"></i></div>
              <div class="mono muted" style="margin-top:6px"><span>Light 100</span><span>Black 900</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="work">
        <div class="wrap">
          <div class="section-head" data-draw>
            <span class="mono"><span class="red">(002)</span> Selected work</span>
            <h2 class="title-l">${lines('Light <span class="light">until you look.</span>')}</h2>
          </div>
          <ul class="wlist">
            ${projects.map((p, i) => `
              <li data-fade data-delay="${i * 60}">
                <a href="project.html?id=${encodeURIComponent(p.id)}" data-cursor="View">
                  <span class="n mono">${pad(i + 1)}</span>
                  <span class="t">${esc(p.title)}</span>
                  <span class="d">${esc(p.summary)}<span class="mono">${p.stack.slice(0, 3).map(esc).join(" / ")} · ${esc(p.year)}</span></span>
                </a>
              </li>`).join("")}
          </ul>
        </div>
      </section>

      ${cta(3)}`;

    const wt = document.getElementById("wt");
    const letters = [...wt.querySelectorAll(".ch")];
    const wv = document.getElementById("wv"), wb = document.getElementById("wb");
    const cell = document.getElementById("cell");
    let centers = [];
    const measure = () => {
      centers = letters.map((l) => {
        const r = l.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2 + scrollY];
      });
    };
    await document.fonts.ready;
    measure();
    addEventListener("resize", measure);

    const apply = (fn) => {
      let max = 100;
      letters.forEach((l, i) => {
        const w = Math.round(fn(i));
        l.style.fontWeight = w;
        max = Math.max(max, w);
      });
      wv.textContent = max;
      wb.style.width = `${((max - 100) / 800) * 100}%`;
    };

    let px = null, py = null, raf = 0, idle = true;
    const radius = () => Math.max(innerWidth * 0.28, 220);
    const fromPointer = () => {
      raf = 0;
      const R = radius();
      apply((i) => {
        const [cx, cy] = centers[i];
        const d = Math.hypot(cx - px, cy - (py + scrollY));
        return 100 + 800 * Math.max(0, 1 - d / R) ** 1.4;
      });
    };

    // Idle: a slow wave passes through the letters until the pointer arrives.
    let t = 0;
    const wave = () => {
      if (!idle) return;
      t += 0.035;
      apply((i) => 100 + 800 * (0.5 + 0.5 * Math.sin(t - i * 0.55)) ** 3);
      requestAnimationFrame(wave);
    };
    if (!reduced) wave(); else apply(() => 700);

    const cellSize = () => cell.getBoundingClientRect().width;
    wt.addEventListener("pointermove", (e) => {
      idle = false;
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(fromPointer);
      const r = wt.getBoundingClientRect();
      const s = cellSize();
      const padLeft = parseFloat(getComputedStyle(wt.querySelector(".wrap")).paddingLeft);
      const offset = Math.max(0, (r.width - wt.querySelector(".wrap").getBoundingClientRect().width) / 2) + padLeft;
      const cx = Math.floor((e.clientX - r.left - offset) / s);
      const cy = Math.floor((e.clientY - r.top) / s);
      cell.style.left = `${offset + cx * s}px`;
      cell.style.top = `${cy * s}px`;
      wt.classList.add("is-aiming");
    });
    wt.addEventListener("pointerleave", () => {
      wt.classList.remove("is-aiming");
      if (!idle && !reduced) { idle = true; wave(); }
    });
    return { flushFooter: true };
  },
};

Object.assign(pages, morePages({ main, cta, reduced, finePointer }));

/* ----------------------------------------------------------------------- */

async function boot() {
  const page = document.body.dataset.page;
  try {
    const profile = await loadJSON("profile");
    renderHeader(profile, "home");
    const opts = (await pages[page]?.(profile)) || {};
    renderFooter(profile, { flush: opts.flushFooter });
    main.insertAdjacentHTML("beforeend", switcher(page));
    initReveal();
    initCursor();
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="wrap" style="padding:80px 0"><p class="mono red">Error</p><p style="margin-top:12px">콘텐츠를 불러오지 못했습니다. 로컬 서버로 열어주세요.</p></div>`;
  }
}

boot();
