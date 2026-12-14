/* Booking Ledger demo
   A simplified web version of the Excel tool's two core rules:
   period + weekdays -> every class date, and a conflict check before booking.
   The existing bookings below are sample data. */

import { esc } from "./core.js";

const ROOMS = ["강의실 101", "강의실 102", "강의실 201"];
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

// Sample bookings already in the ledger (another department).
const EXISTING = [
  { room: "강의실 101", day: 3, start: "11:00", end: "12:15", from: "2026-10-01", to: "2026-10-31", name: "타 학과 세미나" },
  { room: "강의실 102", day: 2, start: "09:00", end: "10:15", from: "2026-09-01", to: "2026-12-18", name: "타 학과 정규수업" },
];

const toUTC = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const fmt = (t) => { const d = new Date(t); return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${String(d.getUTCDate()).padStart(2, "0")}`; };
const mins = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
const DAY_MS = 86400000;

function generate({ room, from, to, days, start, end }) {
  const a = toUTC(from), b = Math.min(toUTC(to), a + 366 * DAY_MS);
  const rows = [];
  for (let t = a; t <= b; t += DAY_MS) {
    const day = new Date(t).getUTCDay();
    if (!days.has(day)) continue;
    const clash = EXISTING.find((e) =>
      e.room === room && e.day === day && t >= toUTC(e.from) && t <= toUTC(e.to) &&
      mins(start) < mins(e.end) && mins(e.start) < mins(end));
    rows.push({ t, day, clash });
  }
  return rows;
}

export function mount(el) {
  if (!el) return;
  el.innerHTML = `
    <div class="demo" data-fade>
      <div class="demo__form">
        <label><span class="mono">Room</span>
          <select name="room">${ROOMS.map((r) => `<option>${r}</option>`).join("")}</select></label>
        <label><span class="mono">From</span><input type="date" name="from" value="2026-09-01"></label>
        <label><span class="mono">To</span><input type="date" name="to" value="2026-12-18"></label>
        <label><span class="mono">Days</span>
          <span class="demo__days">${[1, 2, 3, 4, 5].map((d) => `<button type="button" data-day="${d}" aria-pressed="${d === 1 || d === 3}">${DAYS[d]}</button>`).join("")}</span></label>
        <label><span class="mono">Time</span>
          <span style="display:flex;gap:6px;align-items:center"><input type="time" name="start" value="10:30"><span class="muted">–</span><input type="time" name="end" value="11:45"></span></label>
      </div>
      <div class="demo__compare" aria-live="polite"></div>
      <div class="demo__list"></div>
      <p class="demo__note">실제 엑셀 도구의 핵심 규칙(기간·요일 → 날짜 자동 생성, 등록 전 중복 확인)을 웹으로 단순화한 데모입니다. 기존 예약은 예시 데이터입니다.</p>
    </div>`;

  const q = (s) => el.querySelector(s);
  const days = new Set([1, 3]);

  const update = () => {
    const v = {
      room: q('[name="room"]').value,
      from: q('[name="from"]').value,
      to: q('[name="to"]').value,
      start: q('[name="start"]').value,
      end: q('[name="end"]').value,
      days,
    };
    const valid = v.from && v.to && v.start && v.end && toUTC(v.from) <= toUTC(v.to) && mins(v.start) < mins(v.end);
    const rows = valid ? generate(v) : [];
    const clashes = rows.filter((r) => r.clash).length;

    q(".demo__compare").innerHTML = `
      <div><span class="mono">Before — 수기 입력</span><b>${rows.length}<span class="light">칸</span></b><small>날짜마다 한 칸씩 옮겨 적기</small></div>
      <div><span class="mono">After — 조건 입력</span><b>1<span class="light">줄</span></b><small>기간 · 요일 · 시간만 입력</small></div>
      <div class="${clashes ? "is-warn" : ""}"><span class="mono">Conflict check</span><b>${clashes}<span class="light">건</span></b><small>${clashes ? "등록 전에 겹치는 예약 발견" : "겹치는 예약 없음 · 바로 등록 가능"}</small></div>`;

    q(".demo__list").innerHTML = !valid
      ? `<p class="demo__note" style="border:0">기간과 시간을 확인해 주세요. 시작이 끝보다 앞서야 합니다.</p>`
      : rows.length === 0
        ? `<p class="demo__note" style="border:0">선택한 기간에 해당 요일이 없습니다.</p>`
        : `<table>
            <thead><tr><th class="mono">No.</th><th>날짜</th><th>강의실</th><th>시간</th><th>상태</th></tr></thead>
            <tbody>${rows.map((r, i) => `
              <tr class="${r.clash ? "is-conflict" : ""}">
                <td>${String(i + 1).padStart(2, "0")}</td>
                <td>${fmt(r.t)} (${DAYS[r.day]})</td>
                <td>${esc(v.room)}</td>
                <td>${v.start}–${v.end}</td>
                <td>${r.clash ? `중복<span class="demo__tag">${esc(r.clash.name)} ${r.clash.start}–${r.clash.end}</span>` : "등록 가능"}</td>
              </tr>`).join("")}</tbody>
          </table>`;
  };

  el.addEventListener("input", update);
  el.addEventListener("change", update);
  el.querySelectorAll(".demo__days button").forEach((b) =>
    b.addEventListener("click", () => {
      const d = Number(b.dataset.day);
      days.has(d) ? days.delete(d) : days.add(d);
      b.setAttribute("aria-pressed", days.has(d));
      update();
    }));
  update();
}
