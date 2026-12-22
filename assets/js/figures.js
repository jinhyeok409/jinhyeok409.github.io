// One small drawing per project, all on a 160×100 grid. .a = accent, .l = line, .f = faint.
const r = (x, y, w, h, c = "l") => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const l = (d, c = "l") => `<path class="${c}" d="${d}"/>`;
const c = (x, y, s, k = "l") => `<circle class="${k}" cx="${x}" cy="${y}" r="${s}"/>`;
const grid = (cols, rows, x0, y0, s, g, fn) =>
  Array.from({ length: cols * rows }, (_, i) => fn(x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g), s, i)).join("");

const FIG = {
  // 30 cells become one bar
  "classroom-booking": () => grid(6, 5, 10, 18, 9, 4, (x, y, s) => r(x, y, s, s, "f")) + l("M92 48H104M100 44l4 4-4 4") + r(112, 44, 38, 9, "af"),
  // Head and shoulders: tilted against level
  posecorrection: () => c(80, 34, 15) + l("M44 70H116", "f") + l("M46 80L114 60", "a") + c(46, 80, 3.5, "af") + c(114, 60, 3.5, "af") + c(80, 34, 2, "lf") + l("M80 49V70") + l("M36 92C38 84 41 81 46 80M124 92C123 74 120 64 114 60"),
  // Shoulder height dropping inside a short window
  "fall-detection": () => r(74, 12, 26, 76, "band") + l("M10 30H30L36 28 44 31 54 29 64 31 74 30", "l") + l("M74 30L100 76", "a") + l("M100 76H150") + c(74, 30, 3.5, "af") + c(100, 76, 3.5, "af"),
  // Scores per institution
  gongspec: () => [62, 44, 71, 30, 55].map((w, i) => r(18, 17 + i * 14, 124, 7, "f") + r(18, 17 + i * 14, w * 1.2, 7, i === 2 ? "af" : "lf")).join(""),
  // Calendar with one day marked
  gongcheck: () => r(34, 14, 92, 74) + l("M34 30H126") + grid(6, 4, 42, 37, 8, 5, (x, y, s, i) => r(x, y, s, s, i === 15 ? "af" : "f")),
  // Kanban columns, one card on its way
  taskflow: () => [16, 62, 108].map(x => r(x, 14, 36, 74, "f")).join("") + r(21, 20, 26, 14, "lf") + r(21, 38, 26, 14, "lf") + r(113, 20, 26, 14, "lf") + r(72, 42, 26, 14, "af") + l("M52 49H66M62 45l4 4-4 4"),
  // Pieces of one file from three peers
  "torrent-clone": () => [20, 50, 80].map((y, i) => c(24, y, 6) + l(`M31 ${y}H70L92 50`, i === 1 ? "a" : "l")).join("") + grid(4, 4, 98, 29, 9, 2.5, (x, y, s, i) => r(x, y, s, s, i % 3 === 1 ? "af" : "f")),
  // Bounding box around a hand sign
  "yolo-rps": () => l("M70 84V58L58 26M78 56L92 22M70 58H92L98 70 92 84H70") + l("M44 26V14H56M104 14H116V26M116 78V90H104M56 90H44V78", "a") + r(44, 6, 26, 5, "af"),
  // Route between two places
  tripset: () => l("M36 74C60 74 56 40 80 42S104 30 122 28", "l dash") + c(36, 74, 5, "lf") + l("M122 28C112 16 114 8 122 8S132 16 122 28Z", "a") + c(122, 15, 2.5, "af") + l("M70 72H124M70 80H108", "f"),
  // Half court
  "futsal-mate": () => r(14, 14, 132, 72) + l("M80 14V86") + c(80, 50, 14) + l("M14 34H30V66H14M146 34H130V66H146") + c(80, 50, 3, "af"),
};
export const fig = id => FIG[id] ? `<svg class="fig" viewBox="0 0 160 100" aria-hidden="true">${FIG[id]()}</svg>` : "";

export const DIAGRAMS = {
  "torrent-header": `<div class="wire" role="img" aria-label="조각 하나의 전송 형식. 인덱스 8바이트, 크기 8바이트, 그다음 조각 데이터">
    <div class="w8 on"><b>인덱스</b><span>8 byte</span></div><div class="w8 on"><b>크기</b><span>8 byte</span></div><div class="wd"><b>조각 데이터</b><span>크기에 적힌 만큼</span></div></div>
    <p class="wire-n">받는 쪽은 앞의 16바이트를 먼저 읽어 몇 번째 조각인지, 몇 바이트를 더 읽어야 하는지 알 수 있습니다.</p>`,
};
