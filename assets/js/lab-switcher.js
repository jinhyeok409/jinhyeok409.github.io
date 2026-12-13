// Variant list and the fixed switcher bar used by the Index Lab pages.

export const VARIANTS = [
  { page: "home", file: "index.html?lab", key: "0", name: "Current", ko: "현재안", desc: "대형 이름 + 인덱스 표. 지금 적용된 Home." },
  { page: "board", file: "index-board.html", key: "A", name: "Departure Board", ko: "출발 안내판", desc: "공항 출발 안내판처럼 글자가 촤르륵 넘어가며 이름과 프로젝트가 나타납니다. 프로젝트는 목적지, 기술은 경유지." },
  { page: "viewfinder", file: "index-viewfinder.html", key: "B", name: "Viewfinder", ko: "뷰파인더", desc: "컴퓨터 비전 경험을 화면 자체로. 커서가 조준선이 되고, 가리키는 요소마다 객체 감지 박스와 신뢰도가 붙습니다." },
  { page: "weight", file: "index-weight.html", key: "C", name: "Weight", ko: "굵기 반응", desc: "볼드와 라이트를 인터랙션으로. 커서에 가까운 글자는 굵어지고 먼 글자는 가늘어지며, 빨간 칸이 격자를 따라 움직입니다." },
  { page: "cards", file: "index-cards.html", key: "D", name: "Holo Cards", ko: "홀로 카드", desc: "프로젝트를 수집 카드처럼. 마우스를 올리면 카드가 3D로 기울고 빛 반사와 홀로그램 광택이 따라 움직입니다. 대표 프로젝트는 레어 카드." },
];

export const switcher = (current) => `
  <nav class="switcher" aria-label="시안 전환">
    <a href="lab.html"${current === "lab" ? ' aria-current="page"' : ""}><b>≡</b><span class="lbl">Lab</span></a>
    ${VARIANTS.map((v) => `<a href="${v.file}"${v.page === current ? ' aria-current="page"' : ""}><b>${v.key}</b><span class="lbl">${v.name}</span></a>`).join("")}
  </nav>`;

