/* Shelf: the portfolio as a minimal bookcase.
   Four shelves; each book is one part of the portfolio.
   Hover: only that book shows its colour and a short note appears under the shelf.
   Click: the spine widens into a full page you can scroll through.
   Deep link: shelf.html#<book-id>, e.g. #classroom-booking or #skills */

import { loadJSON, esc, pad } from "./core.js";

// Cover colour and title colour. Grey at rest, so each one reads as a different grey too.
const C = {
  navy: ["#1f4e9e", "#f1efe6"], green: ["#2f5d50", "#eee9d8"], oxblood: ["#7a2e2e", "#f1e6d6"],
  ochre: ["#c9a24a", "#1d1b16"], black: ["#1c1c1c", "#e8e4d8"], cream: ["#e7e0cc", "#1d1d1d"],
  slate: ["#56606b", "#f2f0ea"], terra: ["#b5562f", "#f6ede2"], sky: ["#9cb7d3", "#14213a"],
  olive: ["#6b6b3a", "#f1eedd"], plum: ["#3d3553", "#ece6f2"], stone: ["#d7d2c4", "#2a2a28"],
};

// How each project book looks on the shelf.
const PROJECT_LOOK = {
  "classroom-booking": { c: "navy", v: "cap" },
  posecorrection: { c: "ochre", v: "bands" },
  "fall-detection": { c: "black", v: "frame" },
  gongcheck: { c: "slate", v: "plain" },
  taskflow: { c: "sky", v: "dot" },
  "torrent-clone": { c: "olive", v: "cloth" },
  "yolo-rps": { c: "terra", v: "bands" },
  tripset: { c: "plum", v: "cap" },
};

const SECTION_KO = { Problem: "문제", Approach: "접근", Challenge: "어려움", Result: "결과" };

/* ---- Pieces of a reader page ---- */
const meta = (rows) => `<dl class="r-meta">${rows.filter(([, v]) => v).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
const list = (items) => `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const item = (x) => `
  <div class="r-item">
    <h3>${esc(x.title)}</h3><time>${esc(x.period || "")}</time>
    ${x.sub ? `<span class="sub">${esc(x.sub)}</span>` : ""}
    ${Array.isArray(x.note) ? list(x.note) : x.note ? `<p>${esc(x.note)}</p>` : ""}
  </div>`;
const link = (label, text, href, mark = "↗", ext = true) =>
  `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}><span>${esc(label)}</span><span>${esc(text)}</span><span>${mark}</span></a>`;

function projectBody(p) {
  return `
    <p class="r-lead">${esc(p.summary)}</p>
    ${meta([["Period", p.period], ["Role", p.role], ["Type", p.type], ["Stack", p.stack.join(" · ")]])}
    ${p.metrics?.length ? `<div class="r-metrics">${p.metrics.map((m) => `<div><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join("")}</div>` : ""}
    ${p.overview ? `<p>${esc(p.overview)}</p>` : ""}
    ${(p.sections || []).map((s) => `
      <section class="r-sec">
        <h3>${esc(s.title)}${SECTION_KO[s.title] ? `<small>${SECTION_KO[s.title]}</small>` : ""}</h3>
        ${list(s.body)}
      </section>`).join("")}
    ${p.links.length
      ? `<nav class="r-links">${p.links.map((l) => link(l.label, l.url.replace(/^https?:\/\//, ""), l.url)).join("")}</nav>`
      : `<p class="r-note">${esc(p.linkNote || "공개 링크 없음")}</p>`}`;
}

function buildShelves(profile, resume, projects) {
  const about = profile.about;
  const shelves = [
    {
      key: "about", title: "About",
      books: [
        {
          id: "profile", title: "Profile", c: "cream", v: "frame", w: 0.25, h: 0.9,
          note: "어떤 개발자인지, 지금 무엇을 하는지", sub: profile.tagline.ko,
          body: () => `
            ${about.photo ? `<img class="r-photo" src="${esc(about.photo)}" alt="김진혁 사진">` : ""}
            <p class="r-lead">${profile.statement}</p>
            ${about.intro.map((t) => `<p>${esc(t)}</p>`).join("")}
            ${meta(profile.status.map((s) => [s.label, s.value]))}`,
        },
        {
          id: "strengths", title: "Strengths", c: "green", v: "bands", w: 0.21, h: 0.8,
          note: about.strengths.map((s) => s.title).join(" · "), sub: "일하는 방식 세 가지",
          body: () => about.strengths.map((s) => `
            <section class="r-sec"><h3>${esc(s.title)}<small>${esc(s.ko)}</small></h3><p>${esc(s.desc)}</p></section>`).join(""),
        },
        {
          id: "episode", title: "Episode", c: "oxblood", v: "dot", w: 0.18, h: 0.7, lean: 8,
          note: about.episode.title, sub: about.episode.title,
          body: () => `<p class="r-lead">${esc(about.episode.body)}</p>`,
        },
      ],
    },
    {
      key: "projects", title: "Projects",
      books: projects.map((p) => {
        const look = PROJECT_LOOK[p.id] || { c: "stone", v: "plain" };
        const long = p.title.length > 12;
        return {
          id: p.id, title: p.title, c: look.c, v: look.v,
          w: p.featured ? 0.3 : long ? 0.26 : 0.21,
          h: p.featured ? 1 : 0.8 + (p.title.length % 4) * 0.03,
          fs: long ? 0.066 : 0.078,
          ribbon: p.status === "in-progress",
          note: p.summary, sub: p.titleKo, tag: p.status === "in-progress" ? "In progress" : p.featured ? "Featured" : p.type,
          body: () => projectBody(p),
        };
      }),
    },
    {
      key: "resume", title: "Resume",
      books: [
        {
          id: "experience", title: "Experience", c: "stone", v: "frame", w: 0.25, h: 0.93,
          note: resume.experience[0]?.title, sub: "경력",
          body: () => [...resume.experience, ...(resume.etc || [])].map(item).join(""),
        },
        {
          id: "awards", title: "Awards", c: "navy", v: "plain", w: 0.17, h: 0.76,
          note: resume.awards[0]?.title, sub: "수상",
          body: () => resume.awards.map(item).join(""),
        },
        {
          id: "education", title: "Education", c: "green", v: "cloth", w: 0.23, h: 0.86,
          note: resume.education[0]?.title, sub: "학력",
          body: () => resume.education.map(item).join(""),
        },
        {
          id: "certificates", title: "Certificates", c: "black", v: "bands", w: 0.22, h: 0.82,
          note: resume.certifications.map((x) => x.title).slice(0, 3).join(" · ") + " 외", sub: "자격증",
          body: () => resume.certifications.map(item).join(""),
        },
        {
          id: "skills", title: "Skills", c: "terra", v: "dot", w: 0.19, h: 0.7, lean: 7,
          note: resume.skills.map((s) => s.group).join(" · "), sub: "기술",
          body: () => resume.skills.map((s) => `
            <section class="r-sec"><h3>${esc(s.group)}</h3><div class="r-tags">${s.items.map((t) => `<span>${esc(t)}</span>`).join("")}</div></section>`).join(""),
        },
      ],
    },
    {
      key: "contact", title: "Contact",
      books: [
        {
          id: "contact", title: "Contact", c: "plum", v: "cap", w: 0.26, h: 0.84,
          note: "메일 · GitHub · 포트폴리오 사이트", sub: "Thank you for reading.",
          body: () => `
            <p class="r-lead">함께 일할 기회가 있다면 편하게 연락 주세요.</p>
            <nav class="r-links">
              ${link("Email", profile.contact.email, `mailto:${profile.contact.email}`, "→", false)}
              ${link("GitHub", profile.contact.github.replace(/^https?:\/\//, ""), profile.contact.github)}
              ${link("Site", "jinhyeok409.github.io", "index.html", "→", false)}
            </nav>`,
        },
        {
          id: "resume-pdf", title: "Resume PDF", c: "cream", v: "plain", w: 0.21, h: 0.74,
          note: "한 장짜리 이력서 PDF", sub: "A4 한 장으로 정리한 이력서",
          body: () => `
            <p class="r-lead">경력, 수상, 프로젝트, 자격증을 A4 한 장으로 정리했어요.</p>
            <nav class="r-links">
              ${link("Download", "이력서 PDF", profile.resumePdf, "↓")}
              ${link("Web", "웹에서 이력서 보기", "resume.html", "→", false)}
            </nav>`,
        },
      ],
    },
  ];
  shelves.forEach((s, si) => s.books.forEach((b, bi) => Object.assign(b, { shelf: s, si, bi })));
  return shelves;
}

function bookHTML(b) {
  const [c, t] = C[b.c];
  const style = `--c:${c};--t:${t};--w:${b.w};--h:${b.h};${b.fs ? `--fs:${b.fs};` : ""}${b.lean ? `--lean:${b.lean}deg;` : ""}`;
  return `
    <button type="button" class="book book--${b.v}${b.lean ? " is-leaning" : ""}" data-id="${esc(b.id)}" style="${style}" aria-label="${esc(b.title)} — ${esc(b.note || "")}">
      <span class="book__deco" aria-hidden="true"></span>
      ${b.ribbon ? '<span class="book__ribbon" aria-hidden="true"></span>' : ""}
      <span class="book__title">${esc(b.title)}</span>
      <span class="book__no" aria-hidden="true">${pad(b.bi + 1)}</span>
    </button>`;
}

function shelfHTML(s, i) {
  return `
    <section class="shelf" data-key="${s.key}">
      <h2 class="shelf__label"><span>${pad(i + 1)}</span><b>${s.title}</b></h2>
      <div class="shelf__row">
        <div class="books">${s.books.map(bookHTML).join("")}</div>
        <div class="shelf__note"><p class="note" aria-hidden="true"></p></div>
      </div>
    </section>`;
}

async function boot() {
  const [profile, resume, projects] = await Promise.all([loadJSON("profile"), loadJSON("resume"), loadJSON("projects")]);
  const shelves = buildShelves(profile, resume, projects);
  const books = shelves.flatMap((s) => s.books);
  const byId = new Map(books.map((b) => [b.id, b]));

  const kase = document.getElementById("case");
  kase.innerHTML = shelves.map(shelfHTML).join("");
  const el = (b) => kase.querySelector(`.book[data-id="${CSS.escape(b.id)}"]`);

  /* ---- Hover: one book in colour, a note under its shelf ---- */
  let hot = null;
  const showNote = (b) => {
    const row = el(b).closest(".shelf__row");
    const note = row.querySelector(".note");
    note.innerHTML = `<b>${esc(b.title)}</b><span>${esc(b.note || "")}</span>${b.tag ? `<i>${esc(b.tag)}</i>` : ""}`;
    const x = el(b).offsetLeft;
    note.style.setProperty("--nx", `${Math.max(0, Math.min(x, row.clientWidth - note.offsetWidth))}px`);
    note.classList.add("is-on");
  };
  const heat = (b) => {
    if (hot === b) return;
    cool();
    hot = b;
    kase.classList.add("is-picking");
    el(b).classList.add("is-hot");
    showNote(b);
  };
  const cool = () => {
    if (!hot) return;
    el(hot).classList.remove("is-hot");
    el(hot).closest(".shelf__row").querySelector(".note").classList.remove("is-on");
    kase.classList.remove("is-picking");
    hot = null;
  };
  kase.querySelectorAll(".book").forEach((node) => {
    const b = byId.get(node.dataset.id);
    node.addEventListener("pointerenter", () => heat(b));
    node.addEventListener("focus", () => heat(b));
    node.addEventListener("click", () => open(b));
  });
  kase.addEventListener("pointerleave", cool);
  kase.addEventListener("focusout", (e) => { if (!kase.contains(e.relatedTarget)) cool(); });

  /* ---- Reader: the spine widens into a page ---- */
  const reader = document.getElementById("reader");
  const scroll = document.getElementById("reader-scroll");
  let current = null, busy = false;

  const clipTo = (r) => {
    reader.style.setProperty("--ct", `${r.top}px`);
    reader.style.setProperty("--cl", `${r.left}px`);
    reader.style.setProperty("--cr", `${innerWidth - r.right}px`);
    reader.style.setProperty("--cb", `${innerHeight - r.bottom}px`);
  };
  const clipFull = () => ["--ct", "--cl", "--cr", "--cb"].forEach((p) => reader.style.setProperty(p, "0px"));

  const fill = (b) => {
    const [c, t] = C[b.c];
    reader.style.setProperty("--c", c);
    reader.style.setProperty("--t", t);
    reader.style.background = c;
    const next = books[(books.indexOf(b) + 1) % books.length];
    const inShelf = `${pad(b.bi + 1)} / ${pad(b.shelf.books.length)}`;
    scroll.innerHTML = `
      <header class="r-cover">
        <span class="r-kicker">${pad(b.si + 1)} — ${b.shelf.title} · ${inShelf}</span>
        ${b.ribbon ? '<span class="r-badge">In progress</span>' : ""}
        <h1 class="r-title" id="reader-title">${esc(b.title)}</h1>
        ${b.sub ? `<p class="r-sub">${esc(b.sub)}</p>` : ""}
      </header>
      <div class="r-paper" style="background:var(--paper)">
        <div class="r-body">${b.body()}</div>
        <footer class="r-next">
          <button type="button" class="back" data-act="back"><span>Back</span><b>← Shelf</b></button>
          <button type="button" data-act="next" data-id="${esc(next.id)}"><span>Next book · ${esc(next.shelf.title)}</span><b>${esc(next.title)} →</b></button>
        </footer>
      </div>`;
    scroll.scrollTop = 0;
    reader.classList.remove("is-scrolled");
    history.replaceState(null, "", `#${b.id}`);
    document.title = `${b.title} — Shelf — Jinhyeok Kim`;
  };

  const open = (b) => {
    if (busy || current) return;
    busy = true;
    current = b;
    const node = el(b);
    heat(b);
    clipTo(node.getBoundingClientRect());
    fill(b);
    reader.hidden = false;
    reader.classList.remove("is-open");
    document.body.classList.add("is-reading");
    reader.getBoundingClientRect(); // start from the spine
    requestAnimationFrame(() => {
      clipFull();
      node.classList.add("is-out");
      setTimeout(() => { reader.classList.add("is-open"); }, 380);
      setTimeout(() => { busy = false; document.getElementById("close").focus({ preventScroll: true }); }, 760);
    });
  };

  const close = () => {
    if (busy || !current) return;
    busy = true;
    const b = current, node = el(b);
    node.classList.remove("is-out");
    reader.classList.remove("is-open");
    clipTo(node.getBoundingClientRect());
    setTimeout(() => {
      reader.hidden = true;
      document.body.classList.remove("is-reading");
      scroll.innerHTML = "";
      current = null; busy = false;
      cool();
      history.replaceState(null, "", location.pathname);
      document.title = "Shelf — Jinhyeok Kim";
      node.focus({ preventScroll: true });
    }, 760);
  };

  // Next book: the page turns over in place.
  const swap = (b) => {
    if (busy) return;
    busy = true;
    reader.classList.remove("is-open");
    el(current).classList.remove("is-out", "is-hot");
    setTimeout(() => {
      current = b;
      el(b).classList.add("is-out");
      hot = b;
      fill(b);
      requestAnimationFrame(() => reader.classList.add("is-open"));
      busy = false;
    }, 260);
  };

  document.getElementById("close").addEventListener("click", close);
  scroll.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    if (btn.dataset.act === "back") close();
    if (btn.dataset.act === "next") swap(byId.get(btn.dataset.id));
  });
  scroll.addEventListener("scroll", () => {
    const cover = scroll.querySelector(".r-cover");
    reader.classList.toggle("is-scrolled", cover && scroll.scrollTop > cover.offsetHeight - 50);
  }, { passive: true });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  const start = byId.get(decodeURIComponent(location.hash.slice(1)));
  if (start) setTimeout(() => open(start), 500);
}

boot().catch((err) => {
  console.error(err);
  document.getElementById("case").innerHTML = `<p style="font-family:monospace">불러오지 못했습니다. <a href="index.html">기본 사이트로 이동</a></p>`;
});
