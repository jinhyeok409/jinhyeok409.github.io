/* Shared pieces for the dossier pages: page builders and a sheet stack. */

import { esc, pad } from "./core.js";

export const SITE = "jinhyeok409.github.io";

/* ---------------------------------------------------------------- pages */

export const page = (label, body, cls = "") => ({ label, body, cls });

export function coverPage(profile, resume) {
  const edu = resume.education[0];
  const now = resume.experience[0];
  return page("Cover", `
    <span class="mono kicker">Applicant dossier — ${new Date().getFullYear()}</span>
    <div class="cover">
      <div>
        <h1 class="h1">Jinhyeok<br><span class="light">Kim</span><span class="accent">.</span></h1>
        <p class="cover__ko">${esc(profile.name.ko)}<span>${esc(profile.role)}</span></p>
      </div>
      ${profile.about.photo ? `<img class="cover__photo" src="${esc(profile.about.photo)}" alt="${esc(profile.name.ko)} 사진">` : ""}
    </div>
    <dl class="fields">
      <div><dt class="mono">Name</dt><dd>${esc(profile.name.ko)} · ${esc(profile.name.en)}</dd></div>
      <div><dt class="mono">Role</dt><dd>${esc(profile.role)}</dd></div>
      <div><dt class="mono">Education</dt><dd>${esc(edu.title)} <span class="sub">${esc(edu.period)}</span></dd></div>
      <div><dt class="mono">Now</dt><dd>${esc(now.title)} <span class="sub">${esc(now.period)}</span></dd></div>
      <div><dt class="mono">Contact</dt><dd>${esc(profile.contact.email)}</dd></div>
    </dl>
    <span class="stamp">For review</span>
    <p class="hint">클릭하거나 → 키를 눌러 다음 장으로 넘기세요.</p>`, "cover-page");
}

export function profilePage(profile, n = 1) {
  const { about } = profile;
  return page("Profile", `
    <span class="mono kicker">${pad(n)} — Profile</span>
    <h2 class="h2">Seeing, building,<br><span class="light">refining.</span></h2>
    <p class="lead" style="margin-top:4cqw">${profile.statement}</p>
    <hr class="rule">
    <p class="sub" style="font-size:2cqw">${esc(about.intro[0])}</p>
    <div class="cols3" style="margin-top:5cqw">
      ${about.strengths.map((s, i) => `
        <div>
          <span class="mono accent">${pad(i + 1)}</span>
          <h3 class="h3">${esc(s.title)}</h3>
          <span class="mono" style="color:var(--gray)">${esc(s.ko)}</span>
          <p style="margin-top:1.2cqw">${esc(s.desc)}</p>
        </div>`).join("")}
    </div>`);
}

export function experiencePage(resume, n = 2) {
  const block = (kicker, items, withNotes) => `
    <span class="mono kicker" style="margin-top:4.4cqw">${kicker}</span>
    ${items.map((e) => `
      <div style="padding:1.6cqw 0;border-top:0.2cqw solid var(--ink)">
        <div class="row"><h3 class="h3">${esc(e.title)}</h3><span class="mono">${esc(e.period || "")}</span></div>
        <p class="sub" style="font-size:1.9cqw">${esc(e.sub || "")}</p>
        ${withNotes && Array.isArray(e.note) ? `<ul class="list list--tight" style="margin-top:1.2cqw;font-size:1.95cqw">${e.note.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
        ${withNotes && typeof e.note === "string" ? `<p style="font-size:1.9cqw;margin-top:1cqw">${esc(e.note)}</p>` : ""}
      </div>`).join("")}`;
  return page("Experience", `
    <span class="mono kicker">${pad(n)} — Experience</span>
    <h2 class="h2">Work &amp; <span class="light">education.</span></h2>
    ${block("Experience", resume.experience, true)}
    ${block("Award", resume.awards, false)}
    ${block("Education", resume.education, true)}`);
}

export function projectPage(p, n) {
  const order = ["Problem", "Approach", "Challenge", "Result"];
  const secs = [...p.sections].sort((a, b) => order.indexOf(a.title) - order.indexOf(b.title));
  return page(p.title, `
    <span class="mono kicker">${pad(n)} — Selected project · ${esc(p.type)}</span>
    <h2 class="h2">${esc(p.title)}<br><span class="light">${esc(p.titleKo)}</span></h2>
    <dl class="meta">
      <div><dt class="mono">Period</dt><dd>${esc(p.period)}</dd></div>
      <div><dt class="mono">Role</dt><dd>${esc(p.role)}</dd></div>
      <div><dt class="mono">Type</dt><dd>${esc(p.type)}</dd></div>
      <div><dt class="mono">Stack</dt><dd>${p.stack.slice(0, 4).map(esc).join(", ")}</dd></div>
    </dl>
    <p style="margin-top:3cqw;font-size:2.2cqw;font-weight:300;line-height:1.6">${esc(p.overview)}</p>
    ${p.metrics?.length ? `<dl class="metrics" style="--n:${p.metrics.length}">${p.metrics.map((m) => `<div><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join("")}</dl>` : ""}
    ${secs.map((s) => `
      <div class="sec">
        <h4>${esc(s.title)}</h4>
        <ul class="list list--tight">${s.body.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      </div>`).join("")}`);
}

export function indexPage(others, n, opts = {}) {
  const { label = "More projects", title = 'Also <span class="light">built.</span>', note = true } = opts;
  return page(label, `
    <span class="mono kicker">${pad(n)} — ${label}</span>
    <h2 class="h2">${title}</h2>
    <table class="index">
      <thead><tr><th class="mono">No.</th><th class="mono">Project</th><th class="mono">Stack</th><th class="mono">Year</th></tr></thead>
      <tbody>${others.map((p, i) => `
        <tr>
          <td class="mono">${pad(i + 1)}</td>
          <td><span class="h3">${esc(p.title)}</span>${p.status === "in-progress" ? '<span class="badge">In progress</span>' : ""}<p>${esc(p.summary)}</p></td>
          <td class="mono" style="color:var(--gray)">${p.stack.slice(0, 2).map(esc).join(" / ")}</td>
          <td class="mono" style="color:var(--gray)">${esc(p.year)}</td>
        </tr>`).join("")}</tbody>
    </table>
    ${note ? `<p class="hint">자세한 내용은 ${SITE}/projects.html</p>` : ""}`);
}

export function skillsPage(resume, n, pdf = null) {
  return page("Skills", `
    <span class="mono kicker">${pad(n)} — Skills &amp; certifications</span>
    <h2 class="h2">Tools &amp; <span class="light">credentials.</span></h2>
    <span class="mono kicker" style="margin-top:5cqw">Certifications</span>
    <div class="certs">${resume.certifications.map((c) => `<div>${esc(c.title)}<span>${esc(c.period || "")}</span></div>`).join("")}</div>
    <span class="mono kicker" style="margin-top:5cqw">Skills</span>
    <dl class="skills">${resume.skills.map((s) => `<dt class="mono">${esc(s.group)}</dt><dd>${s.items.map(esc).join(" · ")}</dd>`).join("")}</dl>
    ${pdf ? `<nav class="links" style="margin-top:auto"><a href="${esc(pdf)}" target="_blank" rel="noopener"><span class="mono">Resume</span>이력서 PDF 내려받기<span>↓</span></a></nav>` : ""}`);
}

export function backPage(profile) {
  const gh = profile.contact.github;
  return page("Contact", `
    <span class="mono kicker">End of dossier</span>
    <h2 class="h1">Thank you<br><span class="light">for reviewing.</span></h2>
    <p class="lead" style="margin-top:4cqw">검토해 주셔서 감사합니다. 더 궁금한 점은 아래로 연락 주세요.</p>
    <nav class="links">
      <a href="mailto:${esc(profile.contact.email)}"><span class="mono">Email</span>${esc(profile.contact.email)}<span>↗</span></a>
      <a href="${esc(gh)}" target="_blank" rel="noopener"><span class="mono">GitHub</span>${esc(gh.replace(/^https?:\/\//, ""))}<span>↗</span></a>
      <a href="index.html"><span class="mono">Website</span>${SITE}<span>↗</span></a>
      ${profile.resumePdf ? `<a href="${esc(profile.resumePdf)}" target="_blank" rel="noopener"><span class="mono">Resume</span>이력서 PDF<span>↓</span></a>` : ""}
    </nav>
    <p class="mono" style="margin-top:auto;padding-top:8cqw;color:var(--gray)">${esc(profile.tagline.en)} — ${esc(profile.tagline.ko)}</p>`, "back");
}

/* ---------------------------------------------------------------- build */

export function sheetHTML(p, i, total, run = "Portfolio") {
  return `
    <article class="sheet" data-i="${i}" aria-label="${esc(p.label)}">
      <div class="sheet__front">
        <div class="pg ${p.cls}">
          <div class="pg__run"><span>Jinhyeok Kim — ${esc(run)}</span><span>${pad(i + 1)} / ${pad(total)}</span></div>
          <div class="pg__body"><div class="fit">${p.body}</div></div>
          <div class="pg__foot"><span>${esc(p.label)}</span><span>${SITE}</span></div>
        </div>
      </div>
      <div class="sheet__back"></div>
    </article>`;
}


/* A stack of sheets on one board. Returns a small controller. */
export function mountStack(stackEl, pages, { run = "Portfolio", onChange = () => {} } = {}) {
  stackEl.innerHTML = pages.map((p, i) => sheetHTML(p, i, pages.length, run)).join("");
  const sheets = [...stackEl.querySelectorAll(".sheet")];
  const ctl = { idx: 0, total: pages.length, label: () => pages[ctl.idx].label };

  ctl.layout = () => {
    sheets.forEach((s, i) => {
      const depth = i - ctl.idx;
      s.classList.toggle("is-flipped", depth < 0);
      s.classList.toggle("is-hidden", depth > 6);
      s.style.zIndex = String(pages.length - i);
      s.style.setProperty("--z", `${(pages.length - i) * 0.6}px`);
      s.style.setProperty("--y", `${Math.min(Math.max(depth, 0), 5) * 1.5}px`);
      s.setAttribute("aria-hidden", depth !== 0);
    });
    onChange(ctl);
  };
  ctl.go = (d) => {
    const to = Math.min(Math.max(ctl.idx + d, 0), pages.length - 1);
    if (to === ctl.idx) return false;
    const turning = sheets[d > 0 ? ctl.idx : to];
    turning.classList.add("is-turning");
    setTimeout(() => turning.classList.remove("is-turning"), 1000);
    ctl.idx = to;
    ctl.layout();
    return true;
  };
  ctl.to = (i) => { ctl.idx = Math.min(Math.max(i, 0), pages.length - 1); ctl.layout(); };
  // Shrink a sheet's content only when it does not fit the page.
  ctl.fit = () => stackEl.querySelectorAll(".pg__body").forEach((b) => {
    const f = b.firstElementChild;
    f.style.zoom = "";
    if (f.scrollHeight > b.clientHeight + 1) f.style.zoom = String(Math.floor((b.clientHeight / f.scrollHeight) * 100) / 100);
  });
  ctl.layout();
  return ctl;
}

/* Swipe helper: up or left = next, down or right = previous. */
export function onSwipe(target, cb) {
  let sx = 0, sy = 0;
  target.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  target.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
    cb((Math.abs(dy) > Math.abs(dx) ? dy : dx) < 0 ? 1 : -1);
  }, { passive: true });
}
