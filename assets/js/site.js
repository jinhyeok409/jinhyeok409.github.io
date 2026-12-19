export const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export async function load() {
  const get = n => fetch(`data/${n}.json`).then(r => r.json());
  const [profile, resume, p, posts] = await Promise.all([get("profile"), get("resume"), get("projects"), get("posts")]);
  return { profile, resume, projects: Array.isArray(p) ? p : p.projects, posts };
}

const SLUG = {
  Python: "python", TypeScript: "typescript", JavaScript: "javascript", Java: "openjdk", C: "c", Dart: "dart",
  React: "react", "Next.js": "nextdotjs", Flutter: "flutter", Electron: "electron",
  Supabase: "supabase", PostgreSQL: "postgresql", Prisma: "prisma", Flask: "flask", Docker: "docker",
  OpenCV: "opencv", MediaPipe: "mediapipe", YOLOv8: "yolo", PyTorch: "pytorch", "Raspberry Pi": "raspberrypi",
  Excel: "microsoftexcel", ChatGPT: "openai", "Tailwind CSS": "tailwindcss", Vitest: "vitest",
  "Cloudflare Workers": "cloudflareworkers", Playwright: "playwright", "React Query": "reactquery", Linux: "linux",
};
window.__icfb = img => {
  const b = document.createElement("b");
  b.className = "ic-fb";
  b.textContent = img.dataset.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2);
  img.replaceWith(b);
};
// mono: a hex colour without '#', or "" for the brand colour
export function icon(name, color = "") {
  const slug = SLUG[name];
  if (!slug) return `<b class="ic-fb">${esc(name.slice(0, 2))}</b>`;
  const src = `https://cdn.simpleicons.org/${slug}${color ? "/" + color : ""}`;
  return `<img class="ic" src="${src}" data-slug="${slug}" data-name="${esc(name)}" alt="" loading="lazy" onerror="__icfb(this)">`;
}
export const usedIn = (name, projects) =>
  projects.filter(p => (p.stack || []).some(s => s.toLowerCase() === name.toLowerCase()));

export const ph = (label = "PHOTO", ratio = "16/9") =>
  `<div class="ph" style="aspect-ratio:${ratio}"><span>${esc(label)}</span></div>`;

// Sample posts, written from facts already on the site. Marked as samples in every concept.
// Log posts live in data/posts.json and are edited with Pages CMS (.pages.yml).
// body is HTML written by the CMS rich-text editor; it comes from this repo, so it is trusted.
export const postBody = post => post.body || "";
export const showDate = d => String(d || "").replaceAll("-", ".");

export function route(render) {
  const go = () => { render((location.hash.slice(2) || "").split("/")); window.scrollTo(0, 0); };
  addEventListener("hashchange", go);
  go();
}
