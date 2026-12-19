export const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export async function load() {
  const get = n => fetch(`data/${n}.json`).then(r => r.json());
  const [profile, resume, p] = await Promise.all([get("profile"), get("resume"), get("projects")]);
  return { profile, resume, projects: Array.isArray(p) ? p : p.projects };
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
export const POSTS = [
  {
    id: "gongspec-data", date: "2026.12.15", tag: "개발 일지", cover: null,
    title: "12개 기관 배점표를 데이터로 옮기기",
    excerpt: "기관마다 모양이 다른 서류전형 배점표를 한 형식의 데이터로 정리하고, 계산 규칙을 자동 테스트로 묶었습니다.",
    body: [
      { p: "공스펙은 자격증과 어학 점수를 넣으면 기관별 서류전형 점수를 계산해 주는 서비스입니다. 처음 부딪힌 문제는 기관마다 배점표의 모양이 전부 다르다는 점이었습니다." },
      { h: "한 형식으로 맞추기" },
      { p: "12개 기관, 45개 모집단위의 배점을 같은 구조의 데이터로 옮겼습니다." },
      { p: "계산 규칙은 53개의 자동 테스트로 묶어 두었습니다." },
    ],
  },
  {
    id: "award", date: "2026.11.28", tag: "수상", cover: null,
    title: "KAIST 행정 AI 공모전 우수상",
    excerpt: "강의실 예약 통합관리대장 사례로 KAIST 행정발전센터 공모전에서 우수상을 받았습니다.",
    body: [
      { p: "「AI 기술 행정업무 적용 사례 공모전」에서 강의실 예약관리 업무 효율화 사례로 우수상을 받았습니다." },
    ],
  },
  {
    id: "booking-ledger", date: "2026.11.10", tag: "업무 개선", cover: null,
    title: "강의실 예약 30칸을 한 줄로",
    excerpt: "정규수업 한 건을 등록하려고 20~30칸에 같은 내용을 옮겨 적던 일을, 기간과 요일 입력 한 번으로 바꿨습니다.",
    body: [
      { p: "정규수업 예약 한 건을 등록하려면 학기 동안 수업이 있는 날짜마다 같은 내용을 한 칸씩 옮겨 적어야 했습니다. 한 건에 5~10분이 걸렸습니다." },
      { h: "기간과 요일만 입력하게" },
      { p: "시작일, 종료일, 요일만 입력하면 해당하는 날짜가 자동으로 채워지도록 바꿨습니다. 쓰면서 불편한 점이 보일 때마다 중복 확인과 시간표 출력 기능을 더했습니다." },
    ],
  },
  {
    id: "posecorrection-proto", date: "2025.04.02", tag: "개발 일지", cover: "https://raw.githubusercontent.com/Kimchi-Bokeumbab/PoseCorrection-back/main/img/%EC%8A%A4%ED%81%AC%EB%A6%B0%EC%83%B7%202025-04-02%20%EC%98%A4%ED%9B%84%201.30.52.png",
    title: "자세 교정 프로토타입 첫 화면",
    excerpt: "웹캠 영상에서 얼굴과 어깨 관절을 잡아, 바른 자세와 나쁜 자세를 화면에서 바로 구분해 본 첫 프로토타입.",
    body: [
      { p: "PoseCorrection의 첫 프로토타입입니다. MediaPipe로 눈·코·귀·어깨 위치를 잡고, 어깨선과 얼굴 기울기를 화면 위에 선으로 그렸습니다." },
      { img: { src: "https://raw.githubusercontent.com/Kimchi-Bokeumbab/PoseCorrection-back/main/img/%EC%8A%A4%ED%81%AC%EB%A6%B0%EC%83%B7%202025-04-02%20%EC%98%A4%ED%9B%84%201.30.52.png", caption: "바른 자세로 판정된 화면" } },
      { p: "자세가 무너지면 화면 전체에 빨간 경고가 덮이도록 했습니다." },
      { img: { src: "https://raw.githubusercontent.com/Kimchi-Bokeumbab/PoseCorrection-back/main/img/%EC%8A%A4%ED%81%AC%EB%A6%B0%EC%83%B7%202025-04-02%20%EC%98%A4%ED%9B%84%201.31.01.png", caption: "나쁜 자세로 판정되어 경고가 표시된 화면" } },
    ],
  },
  {
    id: "sqld-adsp", date: "2026.06.30", tag: "자격증", cover: null,
    title: "SQLD와 ADsP, 같은 달에 합격",
    excerpt: "SQLD와 ADsP를 2026년 6월에 함께 취득했습니다.",
    body: [
      { p: "SQLD와 ADsP를 같은 달에 취득했습니다." },
      { p: "빅데이터분석기사는 필기에 합격했습니다." },
    ],
  },
];

// Images render only when a real file is given ({ img: { src, caption } }); no placeholders.
export function postBody(post) {
  return post.body.map(b =>
    b.p ? `<p>${esc(b.p)}</p>` :
    b.h ? `<h3>${esc(b.h)}</h3>` :
    b.img?.src ? `<figure><img src="${esc(b.img.src)}" alt="${esc(b.img.caption || "")}" loading="lazy"><figcaption>${esc(b.img.caption || "")}</figcaption></figure>` : "").join("");
}

export function route(render) {
  const go = () => { render((location.hash.slice(2) || "").split("/")); window.scrollTo(0, 0); };
  addEventListener("hashchange", go);
  go();
}
