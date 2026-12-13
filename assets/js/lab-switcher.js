// Variant list and the fixed switcher bar used by the Index Lab pages.

export const VARIANTS = [
  { page: "home", file: "index.html?lab", key: "0", name: "Current", ko: "현재안", desc: "대형 이름 + 인덱스 표. 지금 적용된 Home." },
  { page: "board", file: "index-board.html", key: "A", name: "Departure Board", ko: "출발 안내판", desc: "공항 출발 안내판처럼 글자가 촤르륵 넘어가며 이름과 프로젝트가 나타납니다. 프로젝트는 목적지, 기술은 경유지." },
  { page: "viewfinder", file: "index-viewfinder.html", key: "B", name: "Viewfinder", ko: "뷰파인더", desc: "컴퓨터 비전 경험을 화면 자체로. 커서가 조준선이 되고, 가리키는 요소마다 객체 감지 박스와 신뢰도가 붙습니다." },
  { page: "weight", file: "index-weight.html", key: "C", name: "Weight", ko: "굵기 반응", desc: "볼드와 라이트를 인터랙션으로. 커서에 가까운 글자는 굵어지고 먼 글자는 가늘어지며, 빨간 칸이 격자를 따라 움직입니다." },
  { page: "cards", file: "index-cards.html", key: "D", name: "Holo Cards", ko: "홀로 카드", desc: "프로젝트를 수집 카드처럼. 마우스를 올리면 카드가 3D로 기울고 빛 반사와 홀로그램 광택이 따라 움직입니다. 대표 프로젝트는 레어 카드." },
  { page: "gravity", file: "index-gravity.html", key: "E", name: "Gravity", ko: "중력", desc: "이름 글자가 바닥으로 우르르 떨어집니다. 잡아서 던지고 쌓을 수 있어요. 흔들기 버튼도 있습니다." },
  { page: "zoom", file: "index-zoom.html", key: "F", name: "Zoom", ko: "점 속으로", desc: "스크롤하면 이름 끝의 빨간 점으로 계속 확대되어 들어가고, 점이 화면을 덮으면 다음 이야기가 시작됩니다." },
  { page: "blueprint", file: "index-blueprint.html", key: "G", name: "Blueprint", ko: "설계도", desc: "디자인 시안 검수 화면처럼. 아무 요소에나 마우스를 올리면 너비·높이 치수선과 폰트 정보가 표시됩니다." },
  { page: "slot", file: "index-slot.html", key: "H", name: "Slot", ko: "슬롯머신", desc: "레버를 당기면 세 개의 릴이 돌아가며 프로젝트 하나를 뽑아줍니다. 스페이스바로도 돌릴 수 있어요." },
];

export const switcher = (current) => `
  <nav class="switcher" aria-label="시안 전환">
    <a href="lab.html"${current === "lab" ? ' aria-current="page"' : ""}><b>≡</b><span class="lbl">Lab</span></a>
    ${VARIANTS.map((v) => `<a href="${v.file}"${v.page === current ? ' aria-current="page"' : ""}><b>${v.key}</b><span class="lbl">${v.name}</span></a>`).join("")}
  </nav>`;

