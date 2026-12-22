// Fall rule from the team's final version (fall_detector.py), replayed on sample movement:
// keep the last 10 shoulder heights; if newest - oldest > 50px it is a fall; then ignore falls for 5 s.
const WINDOW = 10, LIMIT = 50, COOLDOWN = 5, FPS = 15, SHOWN = 90;
const STAND = 150, LOW = 330;
const ease = t => t * t * (3 - 2 * t);
const MOVES = {
  walk: { label: "걷기", sec: 3, y: t => STAND + Math.sin(t * Math.PI * 5) * 8, end: STAND },
  sit: { label: "천천히 앉기", sec: 5, y: t => STAND + (LOW - STAND) * ease(t), end: LOW },
  fall: { label: "넘어지기", sec: 1.6, y: t => STAND + (LOW - STAND) * Math.min(1, (t / 0.4) ** 2), end: LOW },
};

export function mount(el) {
  if (!el) return;
  el.innerHTML = `<div class="demo fd">
    <div class="fd__pick" role="group" aria-label="움직임 고르기">${Object.entries(MOVES).map(([k, m]) => `<button type="button" data-move="${k}">${m.label}</button>`).join("")}</div>
    <div class="fd__view">
      <svg class="fd__cam" viewBox="0 0 320 400" aria-hidden="true"><path class="floor" d="M20 372H300"/><g class="man"></g></svg>
      <div class="fd__plot"><span class="mono">어깨 높이 · 최근 6초</span><svg viewBox="0 0 540 260" preserveAspectRatio="none" aria-hidden="true"><rect class="win" y="0" height="260"/><path class="trace"/></svg>
        <div class="fd__meter"><div><span class="mono what"></span><b class="v">0px</b></div><div class="bar"><i></i><em></em></div><span class="mono lim">기준 50px</span></div></div>
    </div>
    <p class="fd__state" role="status">움직임을 고르면 판정을 시작합니다.</p>
    <p class="demo__note">팀 최종 버전의 판정 규칙(최근 10프레임 비교, 50px, 5초 간격)을 웹으로 옮긴 데모입니다. 사람의 움직임은 예시 데이터이고 카메라는 쓰지 않습니다.</p></div>`;
  const q = s => el.querySelector(s), root = q(".fd");
  let hist = Array(SHOWN).fill(STAND), recent = [], y = STAND, timer = 0, clock = 0, last = -Infinity, caught = false;

  const draw = (delta, done) => {
    q(".what").textContent = done ? "10프레임 동안 가장 크게 내려간 높이" : "10프레임 동안 내려간 높이";
    const low = (y - STAND) / (LOW - STAND), lying = root.dataset.move === "fall" ? Math.max(0, Math.min(1, low)) : 0;
    const hip = Math.min(352, y + 100 - lying * 78), foot = 372, dx = lying * 86;
    q(".man").innerHTML = `<circle cx="${160 - dx * 1.25}" cy="${y - 34 + lying * 14}" r="19"/><path d="M${160 - dx * .6} ${y}L${160 + dx * .3} ${hip}L${142 + dx * 1.2} ${foot}M${160 + dx * .3} ${hip}L${178 + dx * 1.3} ${foot}"/>
      <path class="sh" d="M${124 - dx * .6} ${y}H${196 - dx * .6}"/><circle class="kp" cx="${124 - dx * .6}" cy="${y}" r="6"/><circle class="kp" cx="${196 - dx * .6}" cy="${y}" r="6"/>`;
    const px = i => (i / (SHOWN - 1)) * 540, py = v => 30 + ((v - 130) / 210) * 200;
    q(".trace").setAttribute("d", "M" + hist.map((v, i) => `${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join("L"));
    q(".win").setAttribute("x", px(SHOWN - WINDOW)); q(".win").setAttribute("width", 540 - px(SHOWN - WINDOW));
    q(".v").textContent = `${Math.max(0, Math.round(delta))}px`;
    q(".bar i").style.width = `${Math.max(0, Math.min(100, delta / 1.5))}%`;
    root.classList.toggle("is-over", delta > LIMIT);
  };
  const step = () => {
    clock += 1 / FPS;
    hist = [...hist.slice(1), y]; recent = [...recent, y].slice(-WINDOW);
    const delta = recent.length === WINDOW ? recent.at(-1) - recent[0] : 0;
    if (delta > LIMIT && clock - last > COOLDOWN) { last = clock; caught = true; root.classList.add("is-fall"); q(".fd__state").textContent = "낙상으로 판정했습니다. 실제 장치는 이 순간의 사진을 저장합니다."; }
    draw(delta);
    return delta;
  };
  const play = k => {
    clearInterval(timer);
    const m = MOVES[k], frames = Math.round(m.sec * FPS), tail = WINDOW + 6; let i = 0, peak = 0;
    y = STAND; recent = []; hist = Array(SHOWN).fill(STAND); caught = false; clock = 0; last = -Infinity;
    root.dataset.move = k; root.classList.remove("is-fall");
    el.querySelectorAll("[data-move]").forEach(b => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", b.dataset.move === k));
    q(".fd__state").textContent = `${m.label} 확인 중`;
    timer = setInterval(() => {
      if (!el.isConnected) return clearInterval(timer);
      y = i < frames ? m.y((i + 1) / frames) : m.end;
      peak = Math.max(peak, step());
      if (++i >= frames + tail) { clearInterval(timer); draw(peak, true); if (!caught) q(".fd__state").textContent = `정상으로 판정했습니다. 가장 크게 내려간 값은 ${Math.round(peak)}px로 기준보다 작습니다.`; }
    }, 1000 / FPS);
  };
  el.addEventListener("click", e => { const b = e.target.closest("button[data-move]"); if (b) play(b.dataset.move); });
  draw(0);
}
