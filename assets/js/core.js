// Shared helpers: data loading, header/footer, motion, cursor label.

const cache = new Map();

export function loadJSON(name) {
  if (!cache.has(name)) {
    cache.set(
      name,
      fetch(new URL(`../../data/${name}.json`, import.meta.url)).then((res) => {
        if (!res.ok) throw new Error(`data/${name}.json: ${res.status}`);
        return res.json();
      })
    );
  }
  return cache.get(name);
}

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const pad = (n, len = 2) => String(n).padStart(len, "0");

/** Wrap each item in slide-up line markup. */
export const lines = (...parts) =>
  parts.map((p) => `<span class="line"><span>${p}</span></span>`).join("");

export const NAV = [
  { href: "about.html", label: "About", page: "about" },
  { href: "projects.html", label: "Projects", page: "projects" },
  { href: "resume.html", label: "Resume", page: "resume" },
  { href: "contact.html", label: "Contact", page: "contact" },
];

export function renderHeader(profile, current) {
  const el = document.getElementById("site-header");
  if (!el) return;
  const active = current === "project" ? "projects" : current;
  el.className = "site-header";
  el.innerHTML = `
    <div class="wrap">
      <a class="logo" href="index.html" aria-label="Home">${esc(profile.name.short)}<span>.</span></a>
      <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="nav">
        <span class="bars"></span>
      </button>
      <nav class="nav" id="nav" aria-label="Main">
        ${NAV.map(
          (item, i) => `
          <a href="${item.href}"${item.page === active ? ' aria-current="page"' : ""}>
            <span class="mono">${pad(i + 1)}</span>${item.label}
          </a>`
        ).join("")}
      </nav>
    </div>`;

  const btn = el.querySelector(".menu-btn");
  btn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });
}

export function renderFooter(profile, { flush = false } = {}) {
  const el = document.getElementById("site-footer");
  if (!el) return;
  el.className = `site-footer${flush ? " flush" : ""}`;
  const year = new Date().getFullYear();
  const email = profile.contact.email;
  el.innerHTML = `
    <div class="wrap">
      <div class="mono">${esc(profile.name.en)}<br><span class="muted">${esc(profile.role)}</span></div>
      <div class="mono">
        ${email ? `<a class="link-u" href="mailto:${esc(email)}">${esc(email)}</a><br>` : ""}
        <a class="link-u" href="${esc(profile.contact.github)}" target="_blank" rel="noopener">GitHub ↗</a>
      </div>
      <div class="mono muted">© ${year}<br>Built with HTML/CSS/JS</div>
      <div class="mono"><a class="link-u" href="#top">Back to top ↑</a></div>
      <div class="big" aria-hidden="true">${esc(profile.name.en.split(" ")[0])}<span class="light">${esc(
    profile.name.en.split(" ").slice(1).join(" ")
  )}</span></div>
    </div>`;
}

/* ----------------------------------------------------------------------- */
/* Motion: reveal elements when they enter the viewport.                   */
/* ----------------------------------------------------------------------- */

const REVEAL = "[data-reveal], [data-fade], [data-draw], .index__row, .grid-lines, .line";

let observer;
export function initReveal(root = document) {
  const targets = root.querySelectorAll(REVEAL);
  if (!("IntersectionObserver" in window)) {
    targets.forEach((t) => t.classList.add("is-in"));
    return;
  }
  observer ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.dataset.delay || 0);
        setTimeout(() => el.classList.add("is-in"), delay);
        observer.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );

  // Stagger sibling rows so lists cascade in.
  root.querySelectorAll(".index").forEach((list) => {
    list.querySelectorAll(".index__row").forEach((row, i) => {
      row.dataset.delay ||= String(Math.min(i, 8) * 70);
    });
  });

  targets.forEach((t) => {
    if (!t.classList.contains("is-in")) observer.observe(t);
  });
}

/* ----------------------------------------------------------------------- */
/* Cursor label: elements with data-cursor="Label" show a red tag.         */
/* ----------------------------------------------------------------------- */

export function initCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const tag = document.createElement("div");
  tag.className = "cursor";
  tag.setAttribute("aria-hidden", "true");
  document.body.appendChild(tag);

  let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
  const loop = () => {
    tx += (x - tx) * 0.22;
    ty += (y - ty) * 0.22;
    tag.style.transform = `translate3d(${tx + 16}px, ${ty + 16}px, 0)`;
    raf = Math.abs(x - tx) + Math.abs(y - ty) > 0.3 ? requestAnimationFrame(loop) : 0;
  };

  document.addEventListener("pointermove", (e) => {
    x = e.clientX;
    y = e.clientY;
    if (!raf) raf = requestAnimationFrame(loop);
    const target = e.target.closest?.("[data-cursor]");
    if (target) {
      tag.textContent = target.dataset.cursor;
      tag.classList.add("is-on");
    } else {
      tag.classList.remove("is-on");
    }
  });
  document.addEventListener("pointerleave", () => tag.classList.remove("is-on"));
}

export function setTitle(text) {
  document.title = text;
}
