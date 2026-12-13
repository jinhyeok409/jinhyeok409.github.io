// Index Lab — variants E to H (gravity, zoom, blueprint, slot).

import { loadJSON, esc, pad, lines } from "./core.js";

export function morePages({ main, cta, reduced, finePointer }) {
  const year = new Date().getFullYear();

  const projectList = (projects, no, label, titleHtml) => `
    <section class="section" id="work">
      <div class="wrap">
        <div class="section-head" data-draw>
          <span class="mono"><span class="red">(${pad(no, 3)})</span> ${label}</span>
          <h2 class="title-l">${lines(titleHtml)}</h2>
        </div>
        <div class="index">
          ${projects.filter((p) => p.featured).map((p, i) => `
            <a class="index__row" href="project.html?id=${encodeURIComponent(p.id)}" data-cursor="View">
              <span class="index__no mono">${pad(i + 1)}</span>
              <span class="index__title">${esc(p.title)}</span>
              <span class="index__desc">${esc(p.summary)}</span>
              <span class="index__stack mono">${p.stack.slice(0, 3).map(esc).join(" / ")}</span>
              <span class="index__year mono">${esc(p.year)}</span>
              <span class="index__arrow" aria-hidden="true">→</span>
            </a>`).join("")}
        </div>
        <div class="more"><a class="btn" href="projects.html">All projects <span class="mono">(${pad(projects.length)}) →</span></a></div>
      </div>
    </section>`;

  return {
    /* E · Gravity ------------------------------------------------------- */
    async gravity(profile) {
      const projects = await loadJSON("projects");
      const [first, ...rest] = profile.name.en.toUpperCase().split(" ");
      const letters = [...first, " ", ...rest.join(" "), "."];

      main.innerHTML = `
        <section class="gv" id="gv">
          <div class="gv__meta">
            <span class="mono"><span class="red">(001)</span> Gravity — Portfolio ${year}</span>
            <span class="mono">${finePointer ? "Grab, drag and throw" : "Tap to shake"}</span>
          </div>
          <button class="btn gv__shake" type="button">Shake <span class="mono">↯</span></button>
          <p class="gv__hint"><strong>${esc(profile.tagline.en)}</strong><br><span class="mono muted">${esc(profile.tagline.ko)}</span></p>
          <h1 class="sr-only">${esc(profile.name.en)}</h1>
          ${letters.map((c) => (c === " " ? `<span class="gv__gap"></span>` : `<span class="gv__body letter${c === "." ? " dot" : ""}" data-kind="letter" aria-hidden="true">${esc(c)}</span>`)).join("")}
          ${projects.map((p) => `<span class="gv__body chip" data-kind="drop" aria-hidden="true">${esc(p.title)}</span>`).join("")}
          ${["Developer", "Vision", "Web", "KAIST"].map((w) => `<span class="gv__body word" data-kind="drop" aria-hidden="true">${w}</span>`).join("")}
          <span class="gv__body block" data-kind="drop" aria-hidden="true"></span>
          <span class="gv__body block ink" data-kind="drop" aria-hidden="true"></span>
          <span class="gv__body block ink" data-kind="drop" aria-hidden="true"></span>
          <div class="gv__ground"></div>
        </section>
        ${projectList(projects, 2, "Selected work", 'Selected <span class="light">Projects</span>')}
        ${cta(3)}`;

      const mod = await import("https://cdn.jsdelivr.net/npm/matter-js@0.19.0/+esm");
      const Matter = mod.default || mod;
      const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter;

      await document.fonts.ready;
      const gv = document.getElementById("gv");
      const W = () => gv.clientWidth;
      const H = () => gv.clientHeight;
      const engine = Engine.create({ enableSleeping: false });
      engine.gravity.y = 0;

      // Lay the name out like a headline first, then let it fall.
      const els = [...gv.querySelectorAll(".gv__body")];
      const padX = parseFloat(getComputedStyle(document.querySelector(".wrap")).paddingLeft) || 24;
      let x = padX, y = H() * 0.34, lineH = 0, dropIndex = 0;
      const items = els.map((el) => {
        const w = el.offsetWidth, h = el.offsetHeight;
        let px, py;
        if (el.dataset.kind === "letter") {
          if (el.previousElementSibling?.classList.contains("gv__gap")) { x = padX; y += lineH * 1.02; }
          lineH = Math.max(lineH, h);
          px = x + w / 2; py = y + h / 2; x += w;
        } else {
          px = padX + Math.random() * (W() - padX * 2);
          py = -120 - dropIndex++ * 90;
        }
        const body = Bodies.rectangle(px, py, w, h, {
          restitution: 0.25, friction: 0.5, frictionAir: 0.012, density: 0.002,
          angle: el.dataset.kind === "letter" ? 0 : (Math.random() - 0.5) * 0.6,
        });
        Composite.add(engine.world, body);
        return { el, body, w, h };
      });

      const T = 200;
      const walls = [
        Bodies.rectangle(W() / 2, H() + T / 2, W() * 3, T, { isStatic: true }),
        Bodies.rectangle(-T / 2, H() / 2 - 1000, T, H() * 2 + 2000, { isStatic: true }),
        Bodies.rectangle(W() + T / 2, H() / 2 - 1000, T, H() * 2 + 2000, { isStatic: true }),
      ];
      Composite.add(engine.world, walls);
      addEventListener("resize", () => {
        Body.setPosition(walls[0], { x: W() / 2, y: H() + T / 2 });
        Body.setPosition(walls[2], { x: W() + T / 2, y: H() / 2 - 1000 });
      });

      const shake = () => {
        gv.classList.add("is-touched");
        items.forEach(({ body }) => Body.setVelocity(body, { x: (Math.random() - 0.5) * 18, y: -8 - Math.random() * 14 }));
      };
      gv.querySelector(".gv__shake").addEventListener("click", shake);

      if (finePointer) {
        const mouse = Mouse.create(gv);
        mouse.element.removeEventListener("mousewheel", mouse.mousewheel);
        mouse.element.removeEventListener("DOMMouseScroll", mouse.mousewheel);
        mouse.element.removeEventListener("wheel", mouse.mousewheel);
        const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, damping: 0.1 } });
        Composite.add(engine.world, mc);
        gv.addEventListener("pointerdown", () => gv.classList.add("is-touched"));
      } else {
        gv.addEventListener("click", (e) => { if (!e.target.closest(".gv__shake")) shake(); });
      }

      // Hold the headline for a moment, then drop everything.
      setTimeout(() => { engine.gravity.y = reduced ? 0.6 : 1; }, 1400);

      let visible = true;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(gv);
      const loop = () => {
        if (visible) {
          Engine.update(engine, 1000 / 60);
          items.forEach(({ el, body, w, h }) => {
            el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
          });
        }
        requestAnimationFrame(loop);
      };
      loop();
      return { flushFooter: true };
    },

    /* F · Zoom through the dot ----------------------------------------- */
    async zoom(profile) {
      const projects = await loadJSON("projects");
      const [first, ...rest] = profile.name.en.toUpperCase().split(" ");

      main.innerHTML = `
        <section class="zm" id="zm">
          <div class="zm__stage">
            <div class="zm__meta" id="zmeta">
              <span class="mono"><span class="red">(001)</span> Zoom — Portfolio ${year}</span>
              <span class="mono">${esc(profile.role)}</span>
            </div>
            <h1 class="zm__name display" id="zname">${esc(first)}<br>${esc(rest.join(" "))}<span class="dotc" id="zdot">.</span></h1>
            <div class="zm__hud mono" id="zhud">Scroll into the dot ↓<br>× <span id="zx">1.0</span></div>
            <div class="zm__red" id="zred">
              <span class="mono reveal">(002) Inside the dot</span>
              <h2 class="reveal">${profile.tagline.en.split(" ").map((w, i) => (i === 1 ? `<span class="light">${esc(w)}</span>` : esc(w))).join("<br>")}</h2>
              <p class="reveal">${esc(profile.summary)}</p>
            </div>
            <div class="zm__bar" id="zbar"></div>
          </div>
        </section>
        ${projectList(projects, 3, "Selected work", 'Selected <span class="light">Projects</span>')}
        ${cta(4)}`;

      await document.fonts.ready;
      const zm = document.getElementById("zm");
      const name = document.getElementById("zname");
      const dot = document.getElementById("zdot");
      const red = document.getElementById("zred");
      const meta = document.getElementById("zmeta");
      const hud = document.getElementById("zhud");
      const zx = document.getElementById("zx");
      const bar = document.getElementById("zbar");
      const stage = zm.querySelector(".zm__stage");
      let target = 200;

      const measure = () => {
        name.style.transform = "none";
        const n = name.getBoundingClientRect();
        const d = dot.getBoundingClientRect();
        // The period's ink sits low in its box; aim at its visual centre.
        const cx = d.left - n.left + d.width * 0.5;
        const cy = d.top - n.top + d.height * 0.78;
        name.style.transformOrigin = `${cx}px ${cy}px`;
        const s = stage.getBoundingClientRect();
        target = (Math.hypot(s.width, s.height) * 2.4) / (d.width * 0.45);
        update();
      };

      const ease = (t) => t * t * (3 - 2 * t);
      const update = () => {
        const r = zm.getBoundingClientRect();
        const travel = r.height - stage.offsetHeight;
        const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
        const p = Math.min(1, Math.max(0, (stickyTop - r.top) / travel));
        const zp = Math.min(1, p / 0.7);
        const scale = Math.exp(Math.log(target) * ease(zp) ** 1.6);
        name.style.transform = `scale(${scale})`;
        zx.textContent = scale < 10 ? scale.toFixed(1) : Math.round(scale);
        meta.style.opacity = String(Math.max(0, 1 - p * 6));
        hud.style.opacity = p > 0.62 ? "0" : "1";
        red.style.opacity = String(Math.min(1, Math.max(0, (p - 0.6) / 0.08)));
        red.classList.toggle("show", p > 0.7);
        bar.style.width = `${p * 100}%`;
      };

      measure();
      addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
      addEventListener("resize", measure);
      return {};
    },

    /* G · Blueprint ----------------------------------------------------- */
    async blueprint(profile) {
      const projects = await loadJSON("projects");
      const [first, ...rest] = profile.name.en.toUpperCase().split(" ");

      main.innerHTML = `
        <section class="bp-hero">
          <div class="wrap">
            <div class="page-head__meta" style="margin:0">
              <span class="mono"><span class="red">(001)</span> Blueprint — Portfolio ${year}</span>
              <span class="mono muted">Rev. 01 / Spec sheet</span>
            </div>
            <div class="title-block">
              <h1 class="display">${lines(esc(first), `${esc(rest.join(" "))}<em>.</em>`)}</h1>
              <dl class="spec mono" data-fade>
                <dt class="muted">Typeface</dt><dd>Pretendard / JetBrains Mono</dd>
                <dt class="muted" style="margin-top:8px">Weights</dt><dd>200 Light · 800 ExtraBold</dd>
                <dt class="muted" style="margin-top:8px">Grid</dt><dd>12 columns · 24px gutter</dd>
                <dt class="muted" style="margin-top:8px">Accent</dt><dd><span class="red">■</span> #E63312</dd>
              </dl>
              <p class="tag" data-fade>${esc(profile.tagline.en)}<br><span class="muted" style="font-size:0.45em;letter-spacing:0">${esc(profile.tagline.ko)} 이 페이지의 모든 요소에 마우스를 올려 치수를 확인해 보세요.</span></p>
            </div>
            <div class="bp-legend mono" data-fade>
              <span class="a">Hovered element</span><span class="b">Column grid</span><span>W × H in CSS px</span>
            </div>
          </div>
        </section>
        ${projectList(projects, 2, "Selected work", 'Selected <span class="light">Projects</span>')}
        ${cta(3)}`;

      document.body.insertAdjacentHTML("beforeend", `
        <div class="bp-cols" aria-hidden="true"><div class="wrap">${"<span></span>".repeat(12)}</div></div>
        <div class="bp-box" aria-hidden="true"><span class="bp-w"><b></b></span><span class="bp-h"><b></b></span><span class="bp-info"></span></div>
        <button class="btn bp-toggle" type="button" aria-pressed="true">Spec mode <span class="mono">On</span></button>`);
      document.body.classList.add("bp-on");

      const box = document.querySelector(".bp-box");
      const wl = box.querySelector(".bp-w b"), hl = box.querySelector(".bp-h b"), info = box.querySelector(".bp-info");
      const toggle = document.querySelector(".bp-toggle");
      toggle.addEventListener("click", () => {
        const on = document.body.classList.toggle("bp-on");
        toggle.setAttribute("aria-pressed", String(on));
        toggle.querySelector(".mono").textContent = on ? "On" : "Off";
      });

      const hex = (rgb) => {
        const m = rgb.match(/\d+/g);
        return m ? `#${m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`.toUpperCase() : rgb;
      };
      let current = null;
      const draw = () => {
        if (!current) return;
        const r = current.getBoundingClientRect();
        Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        wl.textContent = Math.round(r.width);
        hl.textContent = Math.round(r.height);
        const cs = getComputedStyle(current);
        const fam = cs.fontFamily.split(",")[0].replace(/["']/g, "").replace(" Variable", "");
        const cls = [...current.classList].filter((c) => !c.startsWith("is-"))[0];
        info.innerHTML = `<i>&lt;${current.tagName.toLowerCase()}${cls ? `.${esc(cls)}` : ""}&gt;</i> ${esc(fam)} ${cs.fontWeight} / ${Math.round(parseFloat(cs.fontSize))}px · ${hex(cs.color)}`;
        // Keep the info tag on screen near the bottom edge.
        info.style.top = r.bottom > innerHeight - 60 ? "auto" : "";
        info.style.bottom = r.bottom > innerHeight - 60 ? "calc(100% + 26px)" : "";
      };
      document.addEventListener("pointermove", (e) => {
        const t = e.target;
        if (!t || t === current || t.closest(".bp-toggle, .switcher") || t === document.body || t === document.documentElement) return;
        current = t;
        box.classList.add("on");
        draw();
      });
      document.addEventListener("pointerleave", () => box.classList.remove("on"));
      addEventListener("scroll", draw, { passive: true });
      return { flushFooter: true };
    },

    /* H · Slot machine -------------------------------------------------- */
    async slot(profile) {
      const projects = await loadJSON("projects");
      const n = projects.length;
      const REPS = 14;
      const strip = (fn) => Array.from({ length: REPS }, () => projects.map((p) => `<div class="reel__item">${fn(p)}</div>`).join("")).join("");

      main.innerHTML = `
        <section class="sl">
          <div class="wrap">
            <div class="sl__head">
              <span class="mono"><span class="red">(001)</span> Slot — Portfolio ${year}</span>
              <span class="mono">${esc(profile.name.en)} · ${esc(profile.role)}</span>
            </div>
            <div class="sl__title">
              <h1 class="title-xl">${lines("Feeling", '<span class="light">lucky?</span>')}</h1>
              <p data-fade>레버를 당겨 프로젝트를 하나 뽑아보세요. ${pad(n)}개의 프로젝트가 들어 있습니다. <span class="mono muted">Space 키로도 돌릴 수 있어요.</span></p>
            </div>
            <div class="sl__machine" data-fade>
              <div class="sl__reels">
                <div class="reel reel--title"><span class="reel__label mono muted">Project</span><div class="reel__win"></div><div class="reel__strip">${strip((p) => esc(p.title))}</div></div>
                <div class="reel reel--stack"><span class="reel__label mono muted">Stack</span><div class="reel__win"></div><div class="reel__strip">${strip((p) => esc(p.stack[0]))}</div></div>
                <div class="reel reel--year"><span class="reel__label mono muted">Year</span><div class="reel__win"></div><div class="reel__strip">${strip((p) => esc(p.year))}</div></div>
              </div>
              <button class="lever" type="button" aria-label="레버 당기기">
                <span class="lever__track"></span><span class="lever__knob"></span><span class="lever__lbl mono">Pull</span>
              </button>
            </div>
            <div class="sl__result" id="result" aria-live="polite"></div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:14px;border-top:var(--line)">
              <span class="mono">Collected <span id="got">00</span> / ${pad(n)}</span>
              <span class="sl__count">${projects.map(() => "<i></i>").join("")}</span>
            </div>
          </div>
        </section>
        ${cta(2)}`;

      const reels = [...main.querySelectorAll(".reel")];
      const strips = reels.map((r) => r.querySelector(".reel__strip"));
      const lever = main.querySelector(".lever");
      const result = document.getElementById("result");
      const marks = [...main.querySelectorAll(".sl__count i")];
      const seen = new Set();
      const pos = strips.map(() => n); // absolute index shown in each window
      let spinning = false, last = -1;

      const itemH = (i) => strips[i].firstElementChild.offsetHeight;
      const place = (i, animate, dur = 0) => {
        strips[i].style.transition = animate ? `transform ${dur}ms cubic-bezier(0.12, 0.8, 0.2, 1)` : "none";
        strips[i].style.transform = `translateY(${-pos[i] * itemH(i)}px)`;
      };
      strips.forEach((_, i) => place(i, false));
      addEventListener("resize", () => strips.forEach((_, i) => place(i, false)));

      const spin = () => {
        if (spinning) return;
        spinning = true;
        result.classList.remove("show");
        lever.style.setProperty("--pull", `${lever.offsetHeight - 36 - 36 - 36}px`);
        lever.classList.add("pull");
        setTimeout(() => lever.classList.remove("pull"), 450);

        const pool = projects.map((_, i) => i).filter((i) => i !== last && !seen.has(i));
        const choices = pool.length ? pool : projects.map((_, i) => i).filter((i) => i !== last);
        const t = choices[(Math.random() * choices.length) | 0];
        last = t;

        const durs = reduced ? [300, 300, 300] : [1800, 2500, 3200];
        strips.forEach((_, i) => {
          pos[i] = pos[i] % n; // jump back to the top copy without animation
          place(i, false);
          void strips[i].offsetHeight;
          pos[i] = (7 + i * 2) * n + t;
          place(i, true, durs[i]);
        });

        setTimeout(() => {
          const p = projects[t];
          seen.add(t);
          marks[t].classList.add("on");
          document.getElementById("got").textContent = pad(seen.size);
          result.innerHTML = `
            <span class="mono"><span class="red">${seen.size === n ? "Jackpot — all collected" : "You got"}</span><br>${esc(p.type)} · ${esc(p.period)}</span>
            <p>${esc(p.summary)}</p>
            <a class="btn btn--solid" href="project.html?id=${encodeURIComponent(p.id)}">View ${esc(p.title)} <span class="mono">→</span></a>`;
          result.classList.add("show");
          spinning = false;
        }, durs[2] + 100);
      };

      lever.addEventListener("click", spin);
      addEventListener("keydown", (e) => {
        if (e.code === "Space" && !e.target.closest("input, textarea, button, a")) { e.preventDefault(); spin(); }
      });
      return { flushFooter: true };
    },
  };
}
