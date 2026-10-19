(() => {
  "use strict";

  /* ---------- storage ---------- */
  const KEY = "beanfree.v1";
  const blank = () => ({ v: 1, start: null, firstStart: null, checkins: {}, slips: [], streaks: [], best: 0, labs: [], unit: "mgdl" });
  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(blank(), JSON.parse(raw));
    } catch (e) { /* private mode or blocked storage */ }
    return blank();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  /* ---------- dates (local, YYYY-MM-DD) ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const today = () => fmt(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const nice = (s, opts = { month: "short", day: "numeric" }) => parse(s).toLocaleDateString("en-US", opts);
  const niceY = (s) => nice(s, { month: "short", day: "numeric", year: "numeric" });

  /* ---------- streak math ---------- */
  const current = () => (state.start ? Math.max(0, diffDays(state.start, today()) + 1) : 0);
  const slippedToday = () => state.slips.includes(today());
  const checkedToday = () => !!state.checkins[today()];
  const totalDays = () => state.streaks.reduce((s, x) => s + x.len, 0) + current();
  const bestStreak = () => Math.max(state.best, current());

  /* ---------- content ---------- */
  const MILESTONES = [
    { d: 1, e: "🌱", n: "First Drip of Freedom", q: "Every legend starts with a day one." },
    { d: 3, e: "🫘", n: "Bean There, Quit That", q: "Three days. The beans are getting nervous." },
    { d: 7, e: "🚂", n: "Espresso-less Express", q: "A full week! Choo choo, no brew." },
    { d: 14, e: "🧊", n: "Ice Ice, No Baby", q: "Two weeks. Cooler than your old iced V60." },
    { d: 21, e: "🧠", n: "Habit Hacker", q: "21 days. Your brain officially rewired the morning." },
    { d: 30, e: "🏆", n: "One Month Wonder", q: "A whole month. Baristas are holding a vigil." },
    { d: 45, e: "🦸", n: "Brew-tal Willpower", q: "45 days of pure, uncaffeinated audacity." },
    { d: 60, e: "🫀", n: "Heart's Favourite", q: "Two months. Your arteries wrote you a thank-you card." },
    { d: 90, e: "🧪", n: "Lab-Ready Legend", q: "90 days. Perfect time to check those numbers!" },
    { d: 120, e: "🧘", n: "Filter-Free Spirit", q: "Zen. Calm. Not jittery. Who even are you?" },
    { d: 180, e: "🚀", n: "Half-Year Hero", q: "Six months. You're basically a myth now." },
    { d: 365, e: "👑", n: "The Unbrewable", q: "One year. Coffee has written a sad song about you." },
  ];

  const DAY_LINES = {
    1: "Day one? Cute. Let's see how long this lasts. ☕",
    2: "Day two. I can smell the bluff from here.",
    3: "Three days?! Who ARE you?",
    4: "Day four. I've started leaving voicemails.",
    5: "Five days. I'm not crying, it's condensation.",
    6: "Six days. The V60 asked about you. I said you moved on.",
    7: "A WHOLE WEEK?! I'm calling my lawyer, Mr. Bean.",
    10: "Double digits. I've started journaling about you.",
    14: "Two weeks. I gave your mug to Herbal Tea. Happy now?",
    21: "21 days. They say that's a habit. I say that's cruel.",
    30: "A month. I've accepted it. Mostly. Not really.",
    45: "45 days. I've been ice-olated for so long.",
    60: "Two months. Fine. FINE. Your heart wins.",
    90: "90 days. Go get those labs. I'll be here. Melting.",
    100: "100 days. I'm framing this. Sadly.",
  };

  const CUP_LINES = [
    "I'm not crying. It's condensation.",
    "Remember our mornings? The bloom? The pour? No? Cool cool cool.",
    "You used to grind for me. Fresh. Every single day.",
    "Is it the cholesterol? It's the cholesterol, isn't it.",
    "I'm paper-filtered! I'm one of the good ones!",
    "Fine. Drink your water. Hope it's… hydrating.",
    "One sip. For old times' sake? …No? Respect.",
    "I've been ice-olated.",
    "Your arteries called. They said thanks. Rude.",
    "I'm melting. Emotionally AND literally.",
    "Who's that? Herbal tea?? Wow. Just wow.",
    "I could've been your cold brew forever.",
    "Every day you skip me, a barista sheds one tear.",
    "I'll just sit here. Being delicious. Alone.",
    "You look… less jittery. I hate it.",
    "Your heart's doing great. Mine's in pieces. Ice pieces.",
    "Okay, you're good at this. Annoyingly good.",
    "Do you even miss the aroma? Don't answer that.",
    "Stop poking me. Unless it's to drink me. Then poke away.",
    "I miss being your whole personality.",
    "Ethiopian, washed, notes of jasmine… and you said NO?",
    "Hey. Psst. 15g, 250ml, 93°C. Just saying.",
    "I put on extra ice for you. Nothing? Okay.",
    "My therapist says I need to let you go. I said no.",
    "Remember the gooseneck kettle? It remembers you.",
    "Water isn't even a drink. It's just… wet air.",
    "I've been practising my bloom. For no one apparently.",
    "If you loved me you'd at least sniff me.",
    "Don't look at me like that. I'm a SAFE coffee. Filtered!",
    "You're glowing. Is it hydration? Disgusting.",
    "The grinder misses you. It said so. Loudly. At 6am.",
    "I'm starting a support group: Beans Anonymous.",
  ];

  const SLIP_LINES = [
    "I knew you'd come back 😏 …don't get used to it.",
    "Welcome back, bestie. Tomorrow you'll dump me again, won't you?",
    "Ha! Gotcha. Okay, fine, reset and go again. I'll wait.",
  ];

  const SUB_LINES = [
    "days coffee-free", "days of pure willpower", "days your barista has been worried",
    "days without bean juice", "days the V60 has been gathering dust", "days of suspiciously calm hands",
    "days and the beans are nervous", "days of being unbrewable",
  ];

  const NUMBER_JOKES = [
    "That number is bigger than your patience before coffee used to be.",
    "Each digit was earned without a single drip. Respect.",
    "Fun fact: this number is 100% decaf.",
    "Scientists confirm: this number is cholesterol's least favourite.",
    "Tap all you want, it only goes up by not drinking coffee 😌",
    "This counter runs on spite and water.",
    "Your heart called. It wants this number framed.",
    "Bigger number, smaller LDL. That's the dream, anyway.",
  ];

  const CHECKIN_TOASTS = [
    "Checked in! Your LDL just high-fived you ✋",
    "Another day, zero mg of drama. ✅",
    "Nailed it. The beans are shaking. 🫘",
    "Logged! Your arteries are throwing a tiny party 🎉",
    "Coffee-free, powered by pure audacity ⚡",
    "Boom. Streak +1. Barista in shambles.",
    "Saved today. Absolute hero behaviour 🦸",
    "Today's brew: willpower, served cold 🧊",
    "Coffee: 0. You: undefeated 🥊",
    "The V60 has entered its villain era. You don't care. Iconic.",
    "Another day the beans lost. They're filing a complaint ☕📝",
    "Your cholesterol just felt a disturbance in the force ✨",
    "Proof that mornings exist without coffee. Who knew?!",
  ];

  const AGAIN_TOASTS = [
    "Already counted, champ. Go drink some water 💧",
    "Yes yes, we know. You're amazing. See you tomorrow!",
    "Double-tapping won't double the streak. Nice try 😄",
  ];

  const SLIP_TOASTS = [
    "Reset, not defeat. Your best streak is safe in the vault 🔐",
    "One coffee doesn't erase the work. Back at it tomorrow 💪",
    "Honest data = good science. Fresh start tomorrow 🌱",
  ];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const hashPick = (arr, seed) => {
    let h = 0;
    for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return arr[h % arr.length];
  };

  /* ---------- DOM ---------- */
  const $ = (id) => document.getElementById(id);
  const els = {
    dayLabel: $("dayLabel"), dayNum: $("dayNum"), daySub: $("daySub"), bubble: $("bubble"), cupBtn: $("cupBtn"),
    liquid: $("liquid"), face: $("face"), mouth: $("mouth"), browL: $("browL"), browR: $("browR"),
    nextEmoji: $("nextEmoji"), nextText: $("nextText"), barFill: $("barFill"),
    checkinBtn: $("checkinBtn"), checkinMain: $("checkinMain"), checkinSub: $("checkinSub"), slipBtn: $("slipBtn"),
    statBest: $("statBest"), statTotal: $("statTotal"), statCups: $("statCups"), toast: $("toast"), scrim: $("scrim"),
  };

  /* ---------- cup face ---------- */
  const MOODS = {
    pout:  { m: "M101 178 Q111 172 121 178", l: "M80 134 Q90 130 99 134", r: "M122 134 Q132 130 141 134", sad: false, fill: false },
    sad:   { m: "M98 182 Q111 170 124 182", l: "M80 137 L99 130", r: "M122 130 L141 137", sad: true, fill: false },
    shock: { m: "M103 176 Q111 164 119 176 Q111 190 103 176 Z", l: "M80 130 Q90 120 99 129", r: "M122 129 Q132 120 141 130", sad: false, fill: true },
    smug:  { m: "M98 174 Q115 184 126 168", l: "M80 130 Q90 124 99 131", r: "M122 136 L141 135", sad: false, fill: false },
    happy: { m: "M96 172 Q111 192 126 172 Z", l: "M80 132 Q90 126 99 132", r: "M122 132 Q132 126 141 132", sad: false, fill: true },
  };
  let moodTimer = null;
  function setMood(name, ms) {
    const md = MOODS[name];
    els.mouth.setAttribute("d", md.m);
    els.mouth.classList.toggle("filled", md.fill);
    els.browL.setAttribute("d", md.l);
    els.browR.setAttribute("d", md.r);
    els.face.classList.toggle("sad", md.sad);
    clearTimeout(moodTimer);
    if (ms) moodTimer = setTimeout(() => setMood(baseMood()), ms);
  }

  function milestoneInfo(n) {
    let prev = 0, next = MILESTONES[MILESTONES.length - 1];
    for (const m of MILESTONES) {
      if (m.d <= n) prev = m.d;
      else { next = m; break; }
    }
    if (n >= next.d) return { prev: n, next: null, progress: 1 };
    return { prev, next, progress: (n - prev) / (next.d - prev) };
  }

  function baseMood() {
    if (slippedToday()) return "smug";
    return milestoneInfo(current()).progress > 0.45 ? "sad" : "pout";
  }

  function setLevel(fullness) {
    // fullness 1 = brimming, 0 = nearly empty
    const y = 66 + (1 - fullness) * 168;
    els.liquid.style.transform = `translateY(${y}px)`;
  }

  function say(text) {
    els.bubble.textContent = text;
    els.bubble.classList.remove("new");
    void els.bubble.offsetWidth;
    els.bubble.classList.add("new");
  }

  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* ---------- render: home ---------- */
  function renderHome() {
    const n = current();
    const slipped = slippedToday();
    const mi = milestoneInfo(n);

    els.dayLabel.textContent = slipped ? "Fresh start" : "Day";
    els.dayNum.textContent = n;
    els.daySub.textContent = slipped ? "tomorrow. We go again." : n === 1 ? "coffee-free. It begins." : hashPick(SUB_LINES, today());

    if (slipped) {
      setLevel(1);
      els.nextEmoji.textContent = "🌱";
      els.nextText.innerHTML = `Tomorrow is <b>Day 1</b>. Your best is still <b>${bestStreak()}</b>.`;
      els.barFill.style.width = "0%";
    } else if (mi.next) {
      setLevel(1 - mi.progress);
      const left = mi.next.d - n;
      els.nextEmoji.textContent = mi.next.e;
      els.nextText.innerHTML = `<b>${left} day${left === 1 ? "" : "s"}</b> to “${mi.next.n}”`;
      els.barFill.style.width = `${Math.max(4, mi.progress * 100)}%`;
    } else {
      setLevel(0.05);
      els.nextEmoji.textContent = "👑";
      els.nextText.innerHTML = `Every badge unlocked. You are <b>The Unbrewable</b>.`;
      els.barFill.style.width = "100%";
    }

    const done = checkedToday();
    els.checkinBtn.classList.toggle("done", done || slipped);
    if (slipped) {
      els.checkinMain.textContent = "See you tomorrow ☀️";
      els.checkinSub.textContent = "Today's a reset day. That's allowed.";
    } else if (done) {
      els.checkinMain.textContent = "✓ Today's in the bag";
      els.checkinSub.textContent = "Come back tomorrow, legend";
    } else {
      els.checkinMain.textContent = "I stayed coffee-free today";
      els.checkinSub.textContent = "Tap to claim your bragging rights";
    }
    els.slipBtn.hidden = slipped;

    els.statBest.textContent = bestStreak();
    els.statTotal.textContent = totalDays();
    els.statCups.textContent = totalDays() * 15;

    setMood(baseMood());
    say(slipped ? hashPick(SLIP_LINES, today()) : DAY_LINES[n] || hashPick(CUP_LINES, today()));
  }

  /* ---------- actions ---------- */
  function checkin() {
    if (slippedToday()) { toast("Rest up. Tomorrow's a brand new Day 1 🌱"); return; }
    if (checkedToday()) { toast(pick(AGAIN_TOASTS)); replay(els.cupBtn, "wobble"); return; }
    state.checkins[today()] = true;
    state.best = bestStreak();
    save();

    const n = current();
    const hit = MILESTONES.find((m) => m.d === n);
    renderHome();
    replay(els.dayNum, "pop");
    replay(els.cupBtn, "shake");
    setMood("shock", 1400);
    if (hit) {
      confetti(220);
      say(`🏅 ${hit.n}! ${DAY_LINES[n] || "Ugh. Fine. You earned it."}`);
      toast(`${hit.e} Badge unlocked: ${hit.n}`);
      if (navigator.vibrate) navigator.vibrate([40, 60, 40, 60, 120]);
    } else {
      confetti(90);
      toast(pick(CHECKIN_TOASTS));
      if (navigator.vibrate) navigator.vibrate(40);
    }
  }

  function slip() {
    const t = today();
    if (!state.start || slippedToday()) return closeSheets();
    const len = Math.max(0, diffDays(state.start, t));
    if (len > 0) state.streaks.push({ start: state.start, end: addDays(t, -1), len });
    state.best = Math.max(0, ...state.streaks.map((x) => x.len));
    state.slips.push(t);
    delete state.checkins[t];
    state.start = addDays(t, 1);
    save();
    closeSheets();
    renderAll();
    replay(els.cupBtn, "wobble");
    setMood("smug");
    toast(pick(SLIP_TOASTS));
  }

  function poke() {
    replay(els.cupBtn, "wobble");
    if (slippedToday()) { say(pick(SLIP_LINES)); return; }
    let line;
    do { line = pick(CUP_LINES); } while (line === els.bubble.textContent && CUP_LINES.length > 1);
    say(line);
    setMood(Math.random() < 0.5 ? "shock" : "sad", 1200);
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2600);
  }

  /* ---------- confetti (beans + sprinkles) ---------- */
  const cv = $("confetti");
  const cx = cv.getContext("2d");
  let parts = [], raf = null;
  const COLORS = ["#1F9D74", "#C8763A", "#F06A8A", "#7FDDB9", "#F2C14E", "#8FD3F4", "#4A2614"];
  function confetti(count) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = 0; i < count; i++) {
      parts.push({
        x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.55,
        vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 16 - 6,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
        s: Math.random() * 6 + 5, bean: Math.random() < 0.35, c: pick(COLORS), life: 0,
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 260);
    for (const p of parts) {
      p.life++; p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      if (p.bean) {
        cx.fillStyle = "#5A2E17";
        cx.beginPath(); cx.ellipse(0, 0, p.s * 0.75, p.s * 1.05, 0, 0, Math.PI * 2); cx.fill();
        cx.strokeStyle = "#C8956A"; cx.lineWidth = 1.5;
        cx.beginPath(); cx.moveTo(0, -p.s * 0.8); cx.quadraticCurveTo(p.s * 0.3, 0, 0, p.s * 0.8); cx.stroke();
      } else {
        cx.fillStyle = p.c;
        cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : (cx.clearRect(0, 0, innerWidth, innerHeight), null);
  }

  /* ---------- labs ---------- */
  const FACTOR = { total: 38.67, ldl: 38.67, hdl: 38.67, tg: 88.57 };
  const METRICS = [
    { k: "ldl", n: "LDL", lowerBetter: true },
    { k: "hdl", n: "HDL", lowerBetter: false },
    { k: "total", n: "Total", lowerBetter: true },
    { k: "tg", n: "Triglycerides", lowerBetter: true },
  ];
  const unitLabel = () => (state.unit === "mmol" ? "mmol/L" : "mg/dL");
  const toUnit = (k, mg) => (state.unit === "mmol" ? mg / FACTOR[k] : mg);
  const fromUnit = (k, v) => (state.unit === "mmol" ? v * FACTOR[k] : v);
  const show = (k, mg) => {
    const v = toUnit(k, mg);
    return state.unit === "mmol" ? v.toFixed(2) : String(Math.round(v));
  };

  function category(k, mg) {
    if (mg == null) return "";
    if (k === "ldl") return mg < 100 ? "Optimal" : mg < 130 ? "Near optimal" : mg < 160 ? "Borderline" : mg < 190 ? "High" : "Very high";
    if (k === "total") return mg < 200 ? "Desirable" : mg < 240 ? "Borderline" : "High";
    if (k === "hdl") return mg < 40 ? "Low" : mg < 60 ? "OK" : "Great";
    if (k === "tg") return mg < 150 ? "Normal" : mg < 200 ? "Borderline" : mg < 500 ? "High" : "Very high";
    return "";
  }

  const sortedLabs = () => [...state.labs].sort((a, b) => a.date.localeCompare(b.date));

  function baselineLab(labs) {
    const quit = state.firstStart || state.start;
    const before = labs.filter((l) => quit && l.date <= quit);
    return before.length ? before[before.length - 1] : labs[0];
  }

  function renderLabs() {
    const labs = sortedLabs();
    const compare = $("compare");
    const quit = state.firstStart || state.start;

    if (!labs.length) {
      compare.innerHTML = `<div class="empty-labs"><div class="big-emoji">🩸📋</div><p><b>No numbers yet.</b><br>Add your latest test from before you quit. That's your “before” photo.</p></div>`;
    } else {
      const base = baselineLab(labs);
      const latest = labs[labs.length - 1];
      const same = base === latest;
      compare.innerHTML = METRICS.map((m) => {
        const v = latest[m.k];
        if (v == null) return "";
        let delta = `<div class="metric-delta flat">${same ? "Baseline 📌" : "—"}</div>`;
        if (!same && base[m.k] != null) {
          const d = v - base[m.k];
          const dv = toUnit(m.k, Math.abs(d));
          const txt = state.unit === "mmol" ? dv.toFixed(2) : Math.round(dv);
          const good = m.lowerBetter ? d < 0 : d > 0;
          const flat = Math.abs(d) < 0.5;
          delta = `<div class="metric-delta ${flat ? "flat" : good ? "good" : "bad"}">${flat ? "No change" : `${d < 0 ? "▼" : "▲"} ${txt} since baseline`}</div>`;
        }
        return `<div class="metric"><div class="metric-name">${m.n}<span class="tag">${category(m.k, v)}</span></div>
          <div class="metric-val">${show(m.k, v)} <small>${unitLabel()}</small></div>${delta}</div>`;
      }).join("");
    }

    renderChart(labs, quit);

    const retest = $("retest");
    if (quit) {
      const from = addDays(quit, 56), to = addDays(quit, 84);
      const until = diffDays(today(), from);
      const when = until > 0 ? `That's in about <b>${until} days</b>.` : diffDays(today(), to) >= 0 ? "<b>You're in the window now!</b> Book it 📅" : "Window reached. Time for your next check!";
      retest.innerHTML = `<div class="r-emoji">📅</div><div><strong>Retest window: ${nice(from)} – ${niceY(to)}</strong>
        <p>~8–12 weeks after quitting is a fair time to compare. ${when} Ask your doctor what timing suits you.</p></div>`;
      retest.hidden = false;
    } else retest.hidden = true;

    $("labList").innerHTML = labs.slice().reverse().map((l) => {
      const parts = METRICS.filter((m) => l[m.k] != null).map((m) => `${m.n} <b>${show(m.k, l[m.k])}</b>`);
      const tag = quit && l.date <= quit ? "before ☕" : quit ? `day ${diffDays(quit, l.date) + 1}` : "";
      return `<button class="lab-row" data-id="${l.id}"><div class="lab-date">${niceY(l.date)}<small>${tag}</small></div>
        <div class="lab-vals">${parts.join(" · ")}${l.note ? `<br><small>${escapeHtml(l.note)}</small>` : ""}</div><span aria-hidden="true">›</span></button>`;
    }).join("");
  }

  function renderChart(labs, quit) {
    const card = $("chartCard"), box = $("chart"), tip = $("chartTip");
    const pts = labs.filter((l) => l.ldl != null || l.hdl != null);
    if (pts.length < 2) {
      card.hidden = false;
      box.innerHTML = `<p class="chart-tip">Your chart appears after your second test. Your future self is waiting 📈</p>`;
      tip.hidden = true;
      return;
    }
    const W = 320, H = 190, L = 34, R = 40, T = 22, B = 26;
    let t0 = parse(pts[0].date).getTime(), t1 = parse(pts[pts.length - 1].date).getTime();
    if (quit) { const q = parse(quit).getTime(); t0 = Math.min(t0, q); t1 = Math.max(t1, q); }
    if (t1 === t0) t1 = t0 + 864e5;
    const vals = pts.flatMap((p) => [p.ldl, p.hdl]).filter((v) => v != null);
    const conv = (mg) => toUnit("ldl", mg);
    let y0 = Math.min(...vals.map(conv)), y1 = Math.max(...vals.map(conv));
    const padY = (y1 - y0) * 0.15 || 10;
    const raw = (y1 - y0 + 2 * padY) / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((s) => s >= raw);
    y0 = Math.max(0, Math.floor((y0 - padY) / step) * step);
    y1 = y0 + step * 4;
    while (y1 < Math.max(...vals.map(conv))) y1 += step;
    const X = (d) => L + ((parse(d).getTime() - t0) / (t1 - t0)) * (W - L - R);
    const Y = (mg) => T + (1 - (conv(mg) - y0) / (y1 - y0)) * (H - T - B);

    const ticks = Math.round((y1 - y0) / step);
    let g = "";
    for (let i = 0; i <= ticks; i++) {
      const v = y0 + ((y1 - y0) * i) / ticks;
      const y = T + (1 - i / ticks) * (H - T - B);
      g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="axis-lbl" x="${L - 6}" y="${y + 4}" text-anchor="end">${state.unit === "mmol" ? v.toFixed(1) : Math.round(v)}</text>`;
    }
    g += `<text class="axis-lbl" x="${L}" y="${H - 6}">${nice(fmt(new Date(t0)))}</text><text class="axis-lbl" x="${W - R}" y="${H - 6}" text-anchor="end">${nice(fmt(new Date(t1)))}</text>`;
    if (quit) {
      const qx = X(quit);
      g += `<line class="quit-line" x1="${qx}" x2="${qx}" y1="${T - 6}" y2="${H - B}"/><text class="quit-lbl" x="${qx}" y="${T - 10}" text-anchor="middle">☕ quit</text>`;
    }
    const line = (k, color) => {
      const s = pts.filter((p) => p[k] != null);
      if (!s.length) return "";
      const d = s.map((p, i) => `${i ? "L" : "M"}${X(p.date).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join(" ");
      const last = s[s.length - 1];
      return `<path class="series" d="${d}" stroke="${color}"/>` +
        s.map((p) => `<circle class="pt" cx="${X(p.date)}" cy="${Y(p[k])}" r="5" fill="${color}"/>`).join("") +
        `<text class="direct" x="${X(last.date) + 9}" y="${Y(last[k]) + 4}">${show(k, last[k])}</text>`;
    };
    const cs = getComputedStyle(document.documentElement);
    const hits = pts.map((p, i) => {
      const x = X(p.date);
      const prev = i ? X(pts[i - 1].date) : L, next = i < pts.length - 1 ? X(pts[i + 1].date) : W - R;
      const a = i ? (prev + x) / 2 : L - 10, b = i < pts.length - 1 ? (x + next) / 2 : W - R + 10;
      return `<rect class="hit" data-i="${i}" x="${a}" y="0" width="${b - a}" height="${H}"/>`;
    }).join("");
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="LDL and HDL over time">${g}<line class="cross" id="cross" y1="${T}" y2="${H - B}" visibility="hidden"/>
      ${line("ldl", cs.getPropertyValue("--ldl").trim())}${line("hdl", cs.getPropertyValue("--hdl").trim())}${hits}</svg>`;
    tip.hidden = false;
    tip.textContent = "Tap the chart to see each test";
    const cross = box.querySelector("#cross");
    const showTip = (i) => {
      const p = pts[i];
      cross.setAttribute("x1", X(p.date)); cross.setAttribute("x2", X(p.date)); cross.setAttribute("visibility", "visible");
      const bits = [p.ldl != null && `LDL ${show("ldl", p.ldl)}`, p.hdl != null && `HDL ${show("hdl", p.hdl)}`].filter(Boolean).join(" · ");
      tip.textContent = `${niceY(p.date)}: ${bits} ${unitLabel()}`;
    };
    box.querySelectorAll(".hit").forEach((r) => {
      r.addEventListener("pointerenter", () => showTip(+r.dataset.i));
      r.addEventListener("click", () => showTip(+r.dataset.i));
    });
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* lab sheet */
  let editingId = null;
  function openLab(id) {
    editingId = id || null;
    const l = id ? state.labs.find((x) => x.id === id) : null;
    $("labSheetTitle").textContent = l ? "Edit blood test" : "Add blood test";
    $("labDate").value = l ? l.date : today();
    $("labDate").max = today();
    for (const m of METRICS) {
      const inp = $("lab" + m.k[0].toUpperCase() + m.k.slice(1));
      inp.value = l && l[m.k] != null ? show(m.k, l[m.k]) : "";
      inp.placeholder = unitLabel();
    }
    $("labNote").value = l ? l.note || "" : "";
    $("labDelete").hidden = !l;
    syncUnitButtons();
    openSheet("lab");
  }

  function saveLab(e) {
    e.preventDefault();
    const rec = { id: editingId || String(Date.now()), date: $("labDate").value, note: $("labNote").value.trim() };
    let any = false;
    for (const m of METRICS) {
      const raw = $("lab" + m.k[0].toUpperCase() + m.k.slice(1)).value;
      const v = parseFloat(raw);
      rec[m.k] = isFinite(v) && v > 0 ? Math.round(fromUnit(m.k, v) * 10) / 10 : null;
      if (rec[m.k] != null) any = true;
    }
    if (!rec.date || !any) { toast("Add a date and at least one number 🙏"); return; }
    state.labs = state.labs.filter((l) => l.id !== rec.id).concat(rec);
    save();
    closeSheets();
    renderLabs();
    const base = baselineLab(sortedLabs());
    if (base && base !== rec && rec.ldl != null && base.ldl != null && rec.ldl < base.ldl) {
      confetti(200);
      toast("LDL is DOWN! Science says: nice 🧪🎉");
    } else toast(editingId ? "Updated ✔️" : "Saved! Data is beautiful 📊");
  }

  function syncUnitButtons() {
    document.querySelectorAll(".unit").forEach((b) => b.classList.toggle("on", b.dataset.unit === state.unit));
  }

  function setUnit(u) {
    if (u === state.unit) return;
    // keep whatever is typed in the lab form meaningful when switching
    const inputs = METRICS.map((m) => [m.k, $("lab" + m.k[0].toUpperCase() + m.k.slice(1))]);
    const mg = inputs.map(([k, inp]) => [k, inp, parseFloat(inp.value)]).map(([k, inp, v]) => [k, inp, isFinite(v) ? fromUnit(k, v) : null]);
    state.unit = u;
    save();
    mg.forEach(([k, inp, v]) => { inp.value = v != null ? show(k, v) : ""; inp.placeholder = unitLabel(); });
    syncUnitButtons();
    renderLabs();
  }

  /* ---------- badges ---------- */
  function renderBadges() {
    const best = bestStreak();
    const got = MILESTONES.filter((m) => m.d <= best).length;
    $("badgeLede").textContent = got ? `${got} of ${MILESTONES.length} unlocked. Coffee is furious.` : "Your shelf is empty… for now. Day 1 unlocks the first one!";
    $("badges").innerHTML = MILESTONES.map((m) => {
      const on = m.d <= best;
      return `<button class="badge ${on ? "got" : "locked"}" data-d="${m.d}"><span class="badge-ico">${on ? m.e : "🔒"}</span>
        <div class="badge-day">Day ${m.d}</div><div class="badge-name">${on ? m.n : "???"}</div></button>`;
    }).join("");
  }

  /* ---------- sheets & nav ---------- */
  function openSheet(name) {
    closeSheets(true);
    els.scrim.hidden = false;
    $("sheet-" + name).hidden = false;
  }
  function closeSheets(silent) {
    if (!state.start && !silent) return; // onboarding must be completed
    document.querySelectorAll(".sheet").forEach((s) => (s.hidden = true));
    els.scrim.hidden = true;
  }

  function showView(v) {
    document.querySelectorAll(".view").forEach((el) => (el.hidden = el.id !== "view-" + v));
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.view === v));
    if (v === "labs") renderLabs();
    if (v === "badges") renderBadges();
    if (v === "home") renderHome();
    window.scrollTo({ top: 0 });
    try { sessionStorage.setItem("beanfree.view", v); } catch (e) { /* ignore */ }
  }

  function renderAll() { renderHome(); renderLabs(); renderBadges(); }

  /* ---------- wire up ---------- */
  els.checkinBtn.addEventListener("click", checkin);
  els.slipBtn.addEventListener("click", () => openSheet("slip"));
  $("slipConfirm").addEventListener("click", slip);
  els.cupBtn.addEventListener("click", poke);
  els.dayNum.addEventListener("click", () => { replay(els.dayNum, "pop"); toast(pick(NUMBER_JOKES)); });
  els.scrim.addEventListener("click", () => closeSheets());
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeSheets()));
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => showView(t.dataset.view)));
  $("addLabBtn").addEventListener("click", () => openLab());
  $("labList").addEventListener("click", (e) => { const r = e.target.closest(".lab-row"); if (r) openLab(r.dataset.id); });
  $("labForm").addEventListener("submit", saveLab);
  $("labDelete").addEventListener("click", () => {
    if (!confirm("Delete this test?")) return;
    state.labs = state.labs.filter((l) => l.id !== editingId);
    save(); closeSheets(); renderLabs(); toast("Deleted 🗑️");
  });
  document.querySelectorAll(".unit").forEach((b) => b.addEventListener("click", () => setUnit(b.dataset.unit)));
  $("badges").addEventListener("click", (e) => {
    const b = e.target.closest(".badge"); if (!b) return;
    const m = MILESTONES.find((x) => x.d === +b.dataset.d);
    toast(m.d <= bestStreak() ? `${m.e} ${m.q}` : `🔒 Reach day ${m.d} to unlock. ${m.d - current()} to go!`);
  });

  $("onGo").addEventListener("click", () => {
    const v = $("onStart").value || today();
    if (v > today()) { toast("Time travel not supported (yet) ⏳"); return; }
    state.start = v; state.firstStart = v;
    save();
    closeSheets();
    renderAll();
    confetti(160);
    toast(current() > 1 ? `Day ${current()} already? Look at you go! 🎉` : "It begins. Coffee has been notified. 📣");
  });

  $("openSettings").addEventListener("click", () => {
    $("setStart").value = state.start && state.start <= today() ? state.start : "";
    $("setStart").max = today();
    syncUnitButtons();
    openSheet("settings");
  });
  $("setStart").addEventListener("change", (e) => {
    const v = e.target.value;
    if (!v || v > today()) return;
    state.start = v;
    if (!state.streaks.length) state.firstStart = v;
    state.slips = state.slips.filter((s) => s < v);
    state.best = Math.max(...state.streaks.map((s) => s.len), 0);
    save(); renderAll(); toast("Start date updated 🗓️");
  });
  $("exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `beanfree-backup-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data !== "object" || !("labs" in data) || !("checkins" in data)) throw new Error("bad");
      state = Object.assign(blank(), data);
      save(); closeSheets(); renderAll(); toast("Backup restored ♻️");
    } catch (err) { toast("That file doesn't look like a BeanFree backup 🤔"); }
    e.target.value = "";
  });
  $("resetBtn").addEventListener("click", () => {
    if (!confirm("Erase your streak, badges and lab results from this phone?")) return;
    state = blank(); save(); location.reload();
  });

  // re-render when the day rolls over or the app returns from background
  let lastDay = today();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && today() !== lastDay) { lastDay = today(); renderAll(); }
  });

  /* ---------- boot ---------- */
  renderAll();
  let startView = "home";
  try { startView = sessionStorage.getItem("beanfree.view") || "home"; } catch (e) { /* ignore */ }
  showView(startView);
  if (!state.start) {
    $("onStart").value = today();
    $("onStart").max = today();
    openSheet("onboard");
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
