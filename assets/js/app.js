// Page renderers. Each HTML page sets <body data-page="..."> and this file
// fills <main id="main"> from the JSON files in /data.

import {
  loadJSON, esc, pad, lines,
  renderHeader, renderFooter, initReveal, initCursor, setTitle,
} from "./core.js";

const main = document.getElementById("main");

/* ----------------------------------------------------------------------- */
/* Shared fragments                                                        */
/* ----------------------------------------------------------------------- */

const sectionHead = (no, label, titleHtml) => `
  <div class="section-head" data-draw>
    <span class="mono"><span class="accent">(${pad(no, 3)})</span> ${label}</span>
    <h2 class="title-l">${lines(titleHtml)}</h2>
  </div>`;

const pageHead = ({ label, index, titleLines, sub, extra = "" }) => `
  <header class="page-head">
    <div class="wrap">
      <div class="page-head__meta">
        <span class="mono"><span class="accent">●</span> ${label}</span>
        <span class="mono muted">${index}</span>
      </div>
      <h1 class="title-xl">${lines(...titleLines)}</h1>
      ${sub || extra ? `<div class="page-head__sub" data-fade>${sub ? `<p>${sub}</p>` : ""}${extra}</div>` : ""}
    </div>
  </header>`;

const wip = (p) => p.status === "in-progress";
const tagsOf = (p) => [p.featured ? "featured" : "", wip(p) ? "wip" : "", p.category, p.type.toLowerCase()].filter(Boolean).join(" ");

const indexHead = `
  <div class="index__head mono" aria-hidden="true">
    <span>No.</span><span>Project</span><span>Description</span><span>Stack</span><span>Year</span><span></span>
  </div>`;

const indexRow = (p, i) => `
  <a class="index__row" href="project.html?id=${encodeURIComponent(p.id)}" data-cursor="View" data-tags="${esc(tagsOf(p))}">
    <span class="index__no mono">${pad(i + 1)}</span>
    <span class="index__title">${esc(p.title)}${wip(p) ? '<span class="badge mono">In progress</span>' : ""}</span>
    <span class="index__desc">${esc(p.summary)}</span>
    <span class="index__stack mono">${p.stack.slice(0, 3).map(esc).join(" / ")}</span>
    <span class="index__year mono">${esc(p.year)}</span>
    <span class="index__arrow" aria-hidden="true">→</span>
  </a>`;

const cta = (no, href, label, titleHtml, cursor) => `
  <a class="cta" href="${href}" data-cursor="${cursor}">
    <div class="wrap">
      <div>
        <span class="mono"><span class="accent">(${pad(no, 3)})</span> ${label}</span>
        <div class="title-xl" style="margin-top:20px">${lines(titleHtml)}</div>
      </div>
      <span class="cta__arrow" aria-hidden="true">→</span>
    </div>
  </a>`;

/* ----------------------------------------------------------------------- */
/* Pages                                                                   */
/* ----------------------------------------------------------------------- */

const pages = {
  async home(profile) {
    const [projects, resume, archive] = await Promise.all([
      loadJSON("projects"), loadJSON("resume"), loadJSON("archive"),
    ]);
    const featured = projects.filter((p) => p.featured);
    const [first, ...rest] = profile.name.en.toUpperCase().split(" ");
    const skillCount = resume.skills.reduce((n, g) => n + g.items.length, 0);

    main.innerHTML = `
      <section class="hero">
        <div class="wrap">
          <div class="hero__top" data-fade>
            <span class="mono"><span class="accent">(001)</span> Portfolio — ${new Date().getFullYear()}</span>
            <span class="mono">${esc(profile.role)}</span>
          </div>
          <h1 class="hero__name display" aria-label="${esc(profile.name.en)}">
            ${lines(esc(first), `${esc(rest.join(" "))}<em>.</em>`)}
          </h1>
          <div class="hero__bottom">
            <div class="hero__tagline" data-fade data-delay="300">
              <p>${esc(profile.tagline.en)}</p>
              <p>${esc(profile.tagline.ko)}</p>
            </div>
            <ul class="hero__status" data-fade data-delay="420">
              ${profile.status.map((s) => `<li><span class="mono">${esc(s.label)}</span><span class="mono">${esc(s.value)}</span></li>`).join("")}
            </ul>
            <div class="hero__scroll" data-fade data-delay="540">
              <a class="mono" href="#work">Scroll <span class="arrow">↓</span></a>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="work">
        <div class="wrap">
          ${sectionHead(2, "Selected work", 'Selected <span class="light">Projects</span>')}
          <div class="index">
            ${indexHead}
            ${featured.map(indexRow).join("")}
          </div>
          <div class="more" data-fade>
            <a class="btn" href="projects.html" data-cursor="All">All projects <span class="mono">(${pad(projects.length)}) →</span></a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          ${sectionHead(3, "About", 'Who <span class="light">I am</span>')}
          <div class="teaser">
            <p class="statement" data-fade>${profile.statement}</p>
            <a class="btn" href="about.html" data-fade data-cursor="Read">More about me <span class="mono">→</span></a>
          </div>
          <div class="numbers" data-fade>
            <div><span class="mono">Projects</span><strong>${pad(projects.length)}</strong></div>
            <div><span class="mono">Certifications</span><strong>${pad(resume.certifications.length)}</strong></div>
            <div><span class="mono">Awards</span><strong>${pad((resume.awards || []).length)}</strong></div>
            <div><span class="mono">Skills</span><strong>${pad(skillCount)}<sup>+</sup></strong></div>
          </div>
        </div>
      </section>

      ${cta(4, "contact.html", "Contact", 'Let’s <span class="light">talk.</span>', "Say hi")}`;
    return { flushFooter: true };
  },

  async about(profile) {
    const { about } = profile;
    main.innerHTML = `
      ${pageHead({
        label: "About",
        index: "01 / 04",
        titleLines: [`${esc(profile.name.ko)}<span class="light">,</span>`, `<span class="light">${esc(profile.role)}.</span>`],
        sub: esc(profile.summary),
      })}

      <section class="section">
        <div class="wrap about-grid">
          <figure class="about-photo" data-fade>
            ${about.photo
              ? `<img src="${esc(about.photo)}" alt="${esc(profile.name.ko)} 프로필 사진">`
              : `<figcaption class="mono muted">Photo — 준비 중</figcaption>`}
          </figure>
          <div class="about-text">
            ${about.intro.map((t, i) => `<p data-fade data-delay="${i * 120}">${esc(t)}</p>`).join("")}
            <div class="download" style="margin-top:40px" data-fade>
              <a class="btn btn--solid" href="resume.html" data-cursor="Resume">Resume <span class="mono">→</span></a>
              <a class="btn" href="projects.html" data-cursor="Work">Projects <span class="mono">→</span></a>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          ${sectionHead(2, "Strengths", 'What I <span class="light">bring</span>')}
          <ul class="strengths">
            ${about.strengths.map((s, i) => `
              <li data-fade data-delay="${i * 120}">
                <span class="mono accent">${pad(i + 1)}</span>
                <h3>${esc(s.title)}<span class="light">${esc(s.ko)}</span></h3>
                <p>${esc(s.desc)}</p>
              </li>`).join("")}
          </ul>
        </div>
      </section>

      ${about.episode ? `
      <section class="section">
        <div class="wrap">
          ${sectionHead(3, "Episode", 'How I <span class="light">work</span>')}
          <div class="detail-overview" style="padding-bottom:0">
            <span class="mono"><span class="accent">●</span> ${esc(about.episode.title)}</span>
            <p class="lead" data-fade>${esc(about.episode.body)}</p>
          </div>
        </div>
      </section>` : ""}`;
  },

  async projects() {
    const [projects, archive] = await Promise.all([loadJSON("projects"), loadJSON("archive")]);
    const filters = [
      ["all", "All"], ["featured", "Featured"], ["wip", "In progress"], ["web", "Web"], ["vision", "Vision"], ["network", "Network"],
      ["app", "App"], ["automation", "Automation"], ["work", "Work"], ["team", "Team"], ["personal", "Personal"],
    ]
      .map(([key, label]) => [key, label, key === "all" ? projects.length : projects.filter((p) => tagsOf(p).split(" ").includes(key)).length])
      .filter(([, , n]) => n > 0);

    main.innerHTML = `
      ${pageHead({
        label: "Projects",
        index: "02 / 04",
        titleLines: ["Projects", '<span class="light">&amp; Archive.</span>'],
        sub: "직접 기획하고 만든 프로젝트와 수업에서 진행한 실습을 모았습니다. 항목을 누르면 상세 페이지로 이동합니다.",
      })}

      <section class="section" style="padding-top:0">
        <div class="filters" role="toolbar" aria-label="프로젝트 필터">
          <div class="wrap" style="display:flex;flex-wrap:wrap">
            ${filters.map(([key, label, n], i) => `<button type="button" data-filter="${key}" aria-pressed="${i === 0}">${label}<sup>${pad(n)}</sup></button>`).join("")}
          </div>
        </div>
        <div class="wrap">
          <div class="index" id="project-index">
            ${indexHead}
            ${projects.map(indexRow).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          ${sectionHead(2, "Archive", 'Class <span class="light">&amp; Practice</span>')}
          <ul class="archive">
            ${archive.map((a, i) => `
              <li data-fade data-delay="${i * 60}">
                <${a.url ? `a href="${esc(a.url)}" target="_blank" rel="noopener" data-cursor="GitHub ↗"` : "div"}>
                  <span class="n mono accent">${pad(i + 1)}</span>
                  <span class="t">${esc(a.title)}</span>
                  <span class="d">${esc(a.desc)}</span>
                  <span class="s mono">${esc(a.stack)}</span>
                  <span class="y mono" style="text-align:right">${esc(a.year)}${a.url ? " ↗" : ""}</span>
                </${a.url ? "a" : "div"}>
              </li>`).join("")}
          </ul>
        </div>
      </section>`;

    // Filtering
    const toolbar = main.querySelector(".filters");
    const rows = [...main.querySelectorAll("#project-index .index__row")];
    toolbar.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      toolbar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const key = btn.dataset.filter;
      let shown = 0;
      rows.forEach((row) => {
        const match = key === "all" || row.dataset.tags.split(" ").includes(key);
        row.classList.toggle("is-hidden", !match);
        if (match) {
          row.querySelector(".index__no").textContent = pad(++shown);
          row.classList.remove("is-in");
          requestAnimationFrame(() => setTimeout(() => row.classList.add("is-in"), shown * 60));
        }
      });
    });
  },

  async project() {
    const projects = await loadJSON("projects");
    const id = new URLSearchParams(location.search).get("id");
    const i = projects.findIndex((p) => p.id === id);

    if (i < 0) {
      main.innerHTML = pageHead({
        label: "Project",
        index: "404",
        titleLines: ["Not", '<span class="light">found.</span>'],
        extra: `<p><a class="btn" href="projects.html">All projects <span class="mono">→</span></a></p>`,
      });
      return;
    }

    const p = projects[i];
    const prev = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];
    setTitle(`${p.title} — ${document.title}`);

    main.innerHTML = `
      ${pageHead({
        label: `<a class="link-u" href="projects.html">Projects</a> / ${esc(p.type)}${wip(p) ? " · In progress" : ""}`,
        index: `${pad(i + 1)} / ${pad(projects.length)}`,
        titleLines: [esc(p.title), `<span class="light">${esc(p.titleKo)}</span>`],
        sub: esc(p.summary),
      })}

      <div class="wrap">
        <dl class="meta-grid" data-fade>
          <div><dt class="mono">Period</dt><dd>${esc(p.period)}</dd></div>
          <div><dt class="mono">Role</dt><dd>${esc(p.role)}<br><span class="muted" style="font-weight:300">${esc(p.type)}</span></dd></div>
          <div><dt class="mono">Stack</dt><dd>${p.stack.map(esc).join(", ")}</dd></div>
          <div><dt class="mono">Links</dt><dd>${p.links.length ? p.links.map((l) => `<a class="link-u" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("") : `<span class="muted" style="font-weight:300">${esc(p.linkNote || "공개 링크 없음")}</span>`}</dd></div>
        </dl>

        <figure class="cover" data-fade>
          ${p.cover
            ? `<img src="${esc(p.cover)}" alt="${esc(p.title)} 대표 이미지" style="width:100%;height:100%;object-fit:cover">`
            : `<span aria-hidden="true">${esc(p.title)}</span><figcaption class="mono muted">Image — 준비 중</figcaption>`}
        </figure>

        <div class="detail-overview">
          <span class="mono"><span class="accent">(001)</span> Overview</span>
          <p class="lead" data-fade>${esc(p.overview)}</p>
        </div>

        ${p.metrics?.length ? `
          <dl class="metrics" style="--n:${p.metrics.length}">
            ${p.metrics.map((m) => `<div data-fade><dt class="mono">${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join("")}
          </dl>` : ""}

        ${p.demo ? `
          <section class="block detail-section demo-block">
            <div class="block__label">
              <span class="mono accent">(002)</span>
              <h2>Try it</h2>
            </div>
            <div class="block__body" id="demo" data-demo="${esc(p.demo)}"></div>
          </section>` : ""}

        ${p.sections.map((s, n) => `
          <section class="block detail-section">
            <div class="block__label">
              <span class="mono accent">(${pad(n + (p.demo ? 3 : 2), 3)})</span>
              <h2>${esc(s.title)}</h2>
            </div>
            <div class="block__body">
              <ul>${s.body.map((b) => `<li data-fade>${esc(b)}</li>`).join("")}</ul>
            </div>
          </section>`).join("")}

        <nav class="pager" aria-label="다른 프로젝트">
          <a href="project.html?id=${encodeURIComponent(prev.id)}" data-cursor="Prev">
            <span class="mono">← Previous</span>
            <div class="title-l">${esc(prev.title)}</div>
          </a>
          <a href="project.html?id=${encodeURIComponent(next.id)}" data-cursor="Next">
            <span class="mono">Next →</span>
            <div class="title-l">${esc(next.title)}</div>
          </a>
        </nav>
      </div>`;

    if (p.demo) {
      const { mount } = await import(`./demo-${p.demo}.js`);
      mount(document.getElementById("demo"));
    }
  },

  async resume(profile) {
    const resume = await loadJSON("resume");
    const entry = (e) => `
      <div class="entry" data-fade>
        <div><h3>${esc(e.title)}</h3><p class="entry__sub">${esc(e.sub)}</p></div>
        <span class="entry__period mono">${esc(e.period)}</span>
        ${Array.isArray(e.note)
          ? `<ul class="entry__note entry__list">${e.note.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`
          : e.note ? `<p class="entry__note">${esc(e.note)}</p>` : ""}
      </div>`;
    const block = (no, en, ko, body) => `
      <section class="block">
        <div class="block__label">
          <span class="mono"><span class="accent">(${pad(no, 3)})</span> ${ko}</span>
          <h2>${en}</h2>
        </div>
        <div class="block__body">${body}</div>
      </section>`;

    const pdf = profile.resumePdf
      ? `<a class="btn btn--solid" href="${esc(profile.resumePdf)}" download data-cursor="PDF">Download PDF <span class="mono">↓</span></a>`
      : `<span class="btn" aria-disabled="true">PDF 준비 중 <span class="mono">↓</span></span>`;

    main.innerHTML = `
      ${pageHead({
        label: "Resume",
        index: "03 / 04",
        titleLines: ['Resume<span class="accent">.</span>'],
        sub: "학력, 경력, 수상, 자격과 기술을 한눈에 볼 수 있도록 정리했습니다.",
        extra: `<div class="download" style="grid-column:7/13">${pdf}</div>`,
      })}
      <section class="section">
        <div class="wrap">
          ${[
            ["education", "Education", "학력"],
            ["experience", "Experience", "경력"],
            ["awards", "Awards", "수상"],
            ["certifications", "Certifications", "자격·어학"],
            ["etc", "Other", "기타 경험"],
          ]
            .filter(([key]) => resume[key]?.length)
            .map(([key, en, ko], i) => block(i + 1, en, ko, resume[key].map(entry).join("")))
            .join("")}
          ${block(6, "Skills", "기술", `
            <dl class="skills" data-fade>
              ${resume.skills.map((g) => `<dt class="mono">${esc(g.group)}</dt><dd>${g.items.map((s) => `<span>${esc(s)}</span>`).join("")}</dd>`).join("")}
            </dl>`)}
        </div>
      </section>`;
  },

  async contact(profile) {
    const { email, github, links } = profile.contact;
    const row = (k, v, href, light = false) =>
      href
        ? `<li data-fade><a href="${esc(href)}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""} data-cursor="Open">
             <span class="k mono">${k}</span><span class="v${light ? " light" : ""}">${esc(v)}</span><span class="arr" aria-hidden="true">↗</span></a></li>`
        : `<li data-fade><div class="row"><span class="k mono">${k}</span><span class="v light">${esc(v)}</span><span></span></div></li>`;

    main.innerHTML = `
      ${pageHead({
        label: "Contact",
        index: "04 / 04",
        titleLines: ["Let’s", '<span class="light">talk.</span>'],
        sub: "채용, 협업, 프로젝트에 관한 이야기라면 언제든 환영합니다.",
      })}
      <section class="section" style="padding-top:0">
        <div class="wrap">
          <ul class="contact-list">
            ${row("(01) Email", email || "준비 중", email ? `mailto:${email}` : null)}
            ${row("(02) GitHub", github.replace(/^https?:\/\//, ""), github)}
            ${links.map((l, i) => row(`(${pad(i + 3)}) ${esc(l.label)}`, l.text || l.url, l.url, true)).join("")}
          </ul>
        </div>
      </section>`;
  },

  async notfound() {
    main.innerHTML = `
      ${pageHead({
        label: "404",
        index: "— / —",
        titleLines: ["Page", '<span class="light">not found.</span>'],
        sub: "찾으시는 페이지가 없습니다. 주소를 확인하거나 홈으로 돌아가 주세요.",
      })}
      <section class="section">
        <div class="wrap">
          <a class="btn" href="index.html" data-cursor="Home">Back to home →</a>
        </div>
      </section>`;
  },
};

/* ----------------------------------------------------------------------- */
/* Boot                                                                    */
/* ----------------------------------------------------------------------- */

async function boot() {
  const page = document.body.dataset.page;
  try {
    const profile = await loadJSON("profile");
    renderHeader(profile, page);
    const opts = (await pages[page]?.(profile)) || {};
    renderFooter(profile, { flush: opts.flushFooter });
    initReveal();
    initCursor();
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="wrap" style="padding:80px 0">
      <p class="mono accent">Error</p>
      <p style="margin-top:12px">콘텐츠를 불러오지 못했습니다. 로컬에서 볼 때는 파일을 직접 열지 말고 로컬 서버로 열어주세요.</p>
    </div>`;
  }
}

boot();
