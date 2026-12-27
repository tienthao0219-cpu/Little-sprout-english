/* Lớp học · vỏ app quanh bộ bài: danh sách hoạt động, công cụ dạy, khung sửa bài (chạy sau slides.js, trước engine.js) */
(function () {
  const SH = window.__SHELL; if (!SH || !SH.lesson) return;
  const LID = SH.lesson.id, IMG = window.__IMG, VIMG = window.__VOCIMG, VOCAB = window.VOCAB || {};
  SH.media = {};
  /* ---------- đổi đường dẫn ảnh tạm (blob:) sang mã ảnh để lưu được ---------- */
  const R = {}; for (const k in IMG) R[IMG[k]] = "i:" + k; for (const k in VIMG) R[VIMG[k]] = "v:" + k;
  const tok = s => s.replace(/blob:[^"'\s)\\]+/g, u => R[u] ? "⟦" + R[u] + "⟧" : u);
  const untok = s => s.replace(/⟦([iv]):([^⟧]+)⟧/g, (m, t, k) => (t === "i" ? IMG : VIMG)[k] || m);
  (window.SLIDES || []).forEach((s, i) => { s._id = "b" + i; });
  const BASE = tok(JSON.stringify({ slides: window.SLIDES, vocab: VOCAB }));
  const setVocab = v => { Object.keys(VOCAB).forEach(k => delete VOCAB[k]); Object.assign(VOCAB, v); };
  window.__SHELL_READY = (async () => {
    let saved = null; try { saved = await SH.load(LID); } catch (e) { }
    if (saved && saved.data) {
      try {
        SH.media = saved.media || {};
        for (const k in SH.media) { const [t, key] = [k.slice(0, 1), k.slice(2)]; (t === "i" ? IMG : VIMG)[key] = SH.media[k]; }
        const d = JSON.parse(untok(saved.data)); window.SLIDES = d.slides; setVocab(d.vocab); SH.savedAt = saved.at;
      } catch (e) { console.error(e); }
    }
    SH.all = window.SLIDES; window.SLIDES = SH.all.filter(s => !s._hide);
  })();

  /* ---------- tiện ích ---------- */
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const H = h => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const plain = s => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const short = n => n.replace(/^[A-Z]{1,3}\d?\s*(\(\d\/\d\))?\s*·\s*/, "");
  const PHASE = { PRE: ["Pre", "pre"], WHILE: ["While", "while"], POST: ["Post", "post"], "PPP · Present": ["Present", "ppp"], "PPP · Practice": ["Practice", "ppp"], "PPP · Produce": ["Produce", "ppp"], SPK: ["Speaking", "spk"], WARM: ["Warm-up", "warm"], INFO: ["", "info"] };
  const iconOf = s => s.cls ? "flag" : /^(cube|vp)$/.test(s.m) ? "book-open" : s.m === "book" ? "pencil" : s.m === "site" ? "globe" : s.m === "exam" ? "scan-search" : s.m === "ask" ? (s.audio ? "headphones" : "message-circle-question-mark") : /^(wr|para|build|qmake|rules|formula)$/.test(s.m) ? "pen-line" : s.m === "ftd" ? "eye" : s.how || /^(mind|parade|eyes|chests|torch|lantern|lights|dice|truth|flipq|fuse|pairs|hotseat|pack|race|spell|corners|choose|mingle)$/.test(s.m) ? "gamepad-2" : s.m === "comic" ? "film" : s.audio ? "headphones" : s.timer ? "timer" : "file-text";
  const idxOf = s => window.SLIDES.indexOf(s);
  const reveal = (box, el, mid) => { if (!box || !el) return; const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(); if (mid) box.scrollTop += r.top - b.top - b.height / 2 + r.height / 2; else if (r.top < b.top) box.scrollTop += r.top - b.top - 8; else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 8; };
  const SECS = [["L", "Listening", "headphones"], ["R", "Reading & Writing", "book-open"], ["S", "Speaking", "speech"], ["X", "Mở đầu & kết thúc", "flag"]];
  const secOf = s => { const t = s.ptitle || s.name || ""; return /^Listening/.test(t) ? "L" : /^(Reading|Writing)/.test(t) ? "R" : /^Speaking/.test(t) ? "S" : "X"; };
  const partOf = s => { const m = /Part (\d+)/.exec(s.ptitle || ""); return m ? +m[1] : 0; };
  const partName = (sec, n) => { if (sec === "X") return "Mở đầu & kết thúc"; if (!n) return "Mở phần, tổng quan, ôn tập"; const s = SH.all.find(x => secOf(x) === sec && partOf(x) === n); return (s && s.ptitle ? s.ptitle.replace(/^(Listening|Reading|Writing|Speaking)\s*·\s*/, "") : "Part " + n); };

  /* ---------- lưu ---------- */
  let saveT = null;
  const state = (k, msg) => { const c = $("#asave"); if (!c) return; c.dataset.s = k; c.innerHTML = k === "local" ? `${ic("check")} Đã lưu trên ${SH.Remote ? "máy, đang chờ gửi Drive" : "máy này"}` : k === "syncing" ? `${ic("refresh-cw")} Đang lưu vào Drive…` : k === "remote" ? `${ic("circle-check")} Đã lưu vào Drive` : k === "err" ? `${ic("triangle-alert")} Chưa lưu được vào Drive` : k === "dirty" ? `${ic("pencil")} Đang sửa…` : ""; if (msg) c.title = msg; };
  const pack = () => ({ data: tok(JSON.stringify({ slides: SH.all, vocab: VOCAB })), media: SH.media, v: 1 });
  SH.persist = now => { SH.dirty = true; state("dirty"); clearTimeout(saveT); const go = () => SH.save(LID, pack(), state).then(() => { SH.dirty = false; }, e => state("err", e.message)); if (now) return go(); saveT = setTimeout(go, 900); };
  const reloadAt = (s, mode) => { sessionStorage.setItem("lop:back", JSON.stringify({ id: LID, mode: mode || SH.mode })); const i = s ? SH.all.filter(x => !x._hide).indexOf(s) : -1; location.hash = i >= 0 ? "#" + (i + 1) : ""; location.reload(); };
  const structural = async (s, mode) => { await SH.persist(true); reloadAt(s, mode); };

  /* ---------- ảnh tải lên: thu nhỏ thành webp ---------- */
  const pickImage = () => new Promise(ok => { const f = H(`<input type="file" accept="image/*" hidden>`); document.body.appendChild(f); f.onchange = async () => { const file = f.files[0]; f.remove(); if (!file) return ok(null); const bm = await createImageBitmap(file); const k = Math.min(1, 1200 / Math.max(bm.width, bm.height)); const c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height); ok(c.toDataURL("image/webp", .82)); }; f.click(); });

  /* ================= sau khi bộ bài chạy: dựng app ================= */
  window.__SHELL_AFTER = () => {
    const D = window.DECK; if (!D) return;
    document.body.classList.add("shell");
    const app = H(`<div id="app">
      <header id="atop">
        <button type="button" class="tb" id="aHome" title="Về thư viện bài">${ic("layout-grid")}<span>Thư viện</span></button>
        <button type="button" class="tb" id="aSide" title="Ẩn / hiện danh sách">${ic("list")}</button>
        <div class="ttl"><b>${esc(SH.lesson.title)}</b><span id="acur"></span></div>
        <div class="ap-seg" role="tablist"><button type="button" data-mode="teach">${ic("play")} Dạy</button><button type="button" data-mode="edit">${ic("pencil")} Sửa bài</button></div>
        <span class="ap-grow"></span>
        <span id="asave"></span>
        <div class="tools">
          <button type="button" class="tb" data-t="prev" title="Hoạt động trước (←)">${ic("chevron-left")}</button>
          <button type="button" class="tb main" data-t="next" title="Hiện tiếp (Enter)">${ic("play")}<span>Tiếp</span></button>
          <button type="button" class="tb" data-t="nextS" title="Hoạt động sau (→)">${ic("chevron-right")}</button>
          <i class="sep"></i>
          <button type="button" class="tb" data-t="rev" title="Hiện hết đáp án (R)">${ic("eye")}<span>Đáp án</span></button>
          <button type="button" class="tb" data-t="lines" title="Nghe từng câu (S)">${ic("headphones")}<span>Từng câu</span></button>
          <button type="button" class="tb" data-t="timer" title="Đồng hồ">${ic("timer")}</button>
          <button type="button" class="tb" data-t="pick" title="Gọi tên ngẫu nhiên">${ic("dices")}</button>
          <button type="button" class="tb" data-t="pen" title="Bút vẽ lên màn hình">${ic("pen-tool")}</button>
          <button type="button" class="tb" data-t="note" title="Ghi chú cho cô (N)">${ic("sticky-note")}</button>
          <button type="button" class="tb" data-t="full" title="Toàn màn hình (F)">${ic("maximize")}</button>
        </div>
      </header>
      <nav id="asec"></nav>
      <aside id="aside"><div class="srch">${ic("search")}<input type="search" id="aq" placeholder="Tìm hoạt động…"></div><nav id="atree"></nav></aside>
      <main id="amain"><div id="anote" hidden></div><canvas id="apen" hidden></canvas><div id="aclock" hidden></div><div id="aname" hidden></div></main>
      <aside id="aedit"></aside>
      <div id="apop" hidden></div><div id="ashade"></div>
    </div>`);
    document.body.appendChild(app);
    $("#amain").prepend($("#wrap"));
    const A = { cur: 0 };
    const phone = () => matchMedia("(max-width: 900px)").matches;
    const cur = () => window.SLIDES[D.cur()];

    /* ---------- danh sách hoạt động ---------- */
    function tree() {
      const ed = SH.mode === "edit", q = plain($("#aq").value).toLowerCase(); let h = "", sec = "", part = "";
      if (!q && A.sec) { const S = SECS.find(x => x[0] === A.sec); h += `<div class="ptop"><small>${ic(S[2])} ${esc(S[1])}</small><b>${esc(partName(A.sec, A.part))}</b></div>`; }
      SH.all.forEach((s, k) => {
        if (s._hide && !ed) return;
        if (q && !plain(s.name).toLowerCase().includes(q)) return;
        if (!q && A.sec && (secOf(s) !== A.sec || (A.sec !== "X" && partOf(s) !== A.part))) return;
        if (s.cls) { if (s.opener != null || /Bìa|Kết thúc/.test(s.name)) { sec = s.name.split(" · ")[0]; part = ""; if (q) h += `<h3>${esc(sec)}</h3>`; } }
        const pt = s.ptitle || ""; if (q && !s.cls && pt && pt !== part) { part = pt; h += `<h4>${esc(pt.replace(/^(Listening|Reading|Speaking|Writing)\s*·\s*/, ""))}</h4>`; }
        const ph = PHASE[s.tag] || PHASE.INFO, i = idxOf(s);
        h += `<button type="button" class="it${s._hide ? " hid" : ""}${i === D.cur() ? " cur" : ""}" data-k="${k}">${ic(iconOf(s))}<span>${esc(short(s.name))}</span>${ph[0] ? `<em class="ap-ph ${ph[1]}">${ph[0]}</em>` : ""}${s._hide ? `<em class="ap-ph off">Ẩn</em>` : ""}</button>`;
      });
      $("#atree").innerHTML = h || `<p class="empty">Không có hoạt động nào.</p>`;
      reveal($("#atree"), $("#atree .ap-cur"));
    }
    $("#atree").addEventListener("click", e => { const b = e.target.closest(".it"); if (!b) return; const s = SH.all[+b.dataset.k], i = idxOf(s); if (i >= 0) { D.go(i); } else { A.hidden = s; editor(); } b.blur(); document.body.classList.remove("sideopen"); });
    $("#aq").addEventListener("input", tree);

    function secBar() {
      $("#asec").innerHTML = SECS.map(([k, t, i]) => { const on = A.sec === k, parts = [...new Set(SH.all.filter(x => secOf(x) === k && (!x._hide || SH.mode === "edit")).map(partOf))]; return `<button type="button" class="sb${on ? " ap-on" : ""}${k === "X" ? " x" : ""}" data-sec="${k}">${ic(i)}<span><b>${t}</b>${on && k !== "X" ? `<small>${esc(A.part ? "Part " + A.part : "Tổng quan")}</small>` : k !== "X" ? `<small>${parts.filter(Boolean).length} parts</small>` : ""}</span>${k !== "X" ? ic("chevron-right") : ""}</button>`; }).join("");
    }
    $("#asec").addEventListener("click", e => { const b = e.target.closest("[data-sec]"); if (!b) return; b.blur(); const k = b.dataset.sec;
      const parts = [...new Set(SH.all.filter(x => secOf(x) === k && (!x._hide || SH.mode === "edit")).map(partOf))].sort((a, c) => a - c);
      if (k === "X") return openPart(k, 0);
      pop(b, p => { p.innerHTML = `<h5>${esc(SECS.find(x => x[0] === k)[1])}</h5><div class="plist">${parts.map(n => { const c = SH.all.filter(x => secOf(x) === k && partOf(x) === n && (!x._hide || SH.mode === "edit")).length; return `<button type="button" data-part="${n}" class="${A.sec === k && A.part === n ? "ap-on" : ""}"><b>${n ? "Part " + n : "Chung"}</b><span>${esc(n ? partName(k, n).replace(/^Part \d+\s*·?\s*/, "") || "" : "Mở phần, tổng quan, ôn tập")}</span><small>${c}</small></button>`; }).join("")}</div>`; p.onclick = ev => { const x = ev.target.closest("[data-part]"); if (x) { p.hidden = true; openPart(k, +x.dataset.part); } }; }, "sec" + k);
    });
    function openPart(k, n) { document.body.classList.remove("sideopen"); const s = SH.all.find(x => secOf(x) === k && (k === "X" || partOf(x) === n) && !x._hide); A.sec = k; A.part = n; secBar(); tree(); if (s) { const i = idxOf(s); if (i !== D.cur()) D.go(i); } }
    function onGo() {
      A.hidden = null; const s = cur(); if (!s) return;
      const nk = secOf(s), np = nk === "X" ? 0 : partOf(s); if (nk !== A.sec || np !== A.part) { A.sec = nk; A.part = np; tree(); } secBar();
      $("#acur").textContent = short(s.name);
      $$("#atree .it").forEach(b => b.classList.toggle("ap-cur", SH.all[+b.dataset.k] === s));
      reveal($("#atree"), $("#atree .ap-cur"));
      const n = $("#anote"); n.innerHTML = s.note ? `${ic("sticky-note")}<p>${s.note}</p>` : ""; if (!s.note) n.hidden = true; else if (phone()) n.hidden = SH.mode === "edit";
      penClear(); if (SH.mode === "edit") editor();
    }
    addEventListener("deck:go", () => setTimeout(onGo, 0));

    /* ---------- chế độ Dạy / Sửa ---------- */
    function setMode(m) {
      SH.mode = m; document.body.classList.toggle("m-edit", m === "edit"); document.body.classList.toggle("m-teach", m !== "edit");
      $$("#atop .ap-seg button").forEach(b => b.classList.toggle("ap-on", b.dataset.mode === m));
      secBar(); tree(); if (m === "edit") editor(); setTimeout(() => dispatchEvent(new Event("resize")), 260);
    }
    $("#atop .ap-seg").addEventListener("click", e => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
    $("#aHome").onclick = async () => { if (SH.dirty) await SH.persist(true); location.hash = ""; location.reload(); };
    $("#aSide").onclick = () => { if (phone()) { document.body.classList.toggle("sideopen"); return; } document.body.classList.toggle("noside"); setTimeout(() => dispatchEvent(new Event("resize")), 260); };
    $("#ashade").onclick = () => document.body.classList.remove("sideopen");

    /* ---------- công cụ dạy ---------- */
    const key = k => document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
    const T = {
      prev: () => D.prev(), next: () => D.next(), nextS: () => key("ArrowRight"), rev: () => D.revealAll(),
      lines: () => { const b = document.getElementById("bList"); if (b) b.click(); },
      note: () => { const n = $("#anote"); if (n.innerHTML) n.hidden = !n.hidden; setTimeout(() => dispatchEvent(new Event("resize")), 50); },
      full: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }),
      timer: b => pop(b, timerPop), pick: b => pop(b, pickPop), pen: () => penToggle()
    };
    $("#atop .tools").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; b.blur(); T[b.dataset.t](b); });
    function pop(b, fill, key) { const p = $("#apop"), id = key || b.dataset.t; if (!p.hidden && p.dataset.for === id) { p.hidden = true; return; } p.dataset.for = id; p.innerHTML = ""; p.onclick = null; fill(p); const r = b.getBoundingClientRect(); p.style.top = r.bottom + 8 + "px"; if (key) { p.style.left = Math.min(r.left, innerWidth - 340) + "px"; p.style.right = "auto"; } else { p.style.left = "auto"; p.style.right = Math.max(8, innerWidth - r.right) + "px"; } p.hidden = false; }
    document.addEventListener("pointerdown", e => { const p = $("#apop"); if (!p.hidden && !e.target.closest("#apop,[data-t],[data-sec]")) p.hidden = true; });
    /* đồng hồ */
    let ck = null, left = 0, total = 0;
    const tone = (f, d) => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.value = .15; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d); } catch (e) { } };
    const paintClock = () => { const c = $("#aclock"); c.hidden = left <= 0 && !ck; const m = Math.floor(left / 60), s = left % 60; c.innerHTML = `<b>${m}:${String(s).padStart(2, "0")}</b><i style="--p:${total ? left / total : 0}"></i><button type="button" data-c="pause">${ic(ck ? "pause" : "play")}</button><button type="button" data-c="stop">${ic("x")}</button>`; c.classList.toggle("hot", left <= 10 && left > 0); };
    const runClock = sec => { clearInterval(ck); if (sec) { left = total = sec; } ck = setInterval(() => { left--; if (left <= 0) { left = 0; clearInterval(ck); ck = null; tone(880, .25); setTimeout(() => tone(660, .5), 300); $("#aclock").classList.add("done"); } paintClock(); }, 1000); $("#aclock").classList.remove("done"); paintClock(); };
    $("#aclock").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; if (b.dataset.c === "stop") { clearInterval(ck); ck = null; left = 0; paintClock(); } else if (ck) { clearInterval(ck); ck = null; paintClock(); } else if (left > 0) runClock(); });
    function timerPop(p) { p.innerHTML = `<h5>Đồng hồ đếm ngược</h5><div class="ap-chips">${[[30, "30 giây"], [60, "1 phút"], [120, "2 phút"], [180, "3 phút"], [300, "5 phút"], [480, "8 phút"]].map(([s, t]) => `<button type="button" data-s="${s}">${t}</button>`).join("")}</div><label class="ap-row">Số phút khác <input type="number" min="1" max="60" value="10" id="amin"><button type="button" data-s="x">Bắt đầu</button></label>`; p.onclick = e => { const b = e.target.closest("[data-s]"); if (!b) return; runClock(b.dataset.s === "x" ? Math.max(1, +$("#amin").value || 1) * 60 : +b.dataset.s); p.hidden = true; }; }
    /* gọi tên */
    const NK = "lop:names", DK = "lop:named";
    function pickPop(p) {
      const names = localStorage.getItem(NK) || "", done = JSON.parse(localStorage.getItem(DK) || "[]");
      p.innerHTML = `<h5>Gọi tên ngẫu nhiên</h5><textarea id="anames" rows="7" placeholder="Mỗi dòng một tên học sinh">${esc(names)}</textarea><p class="sm">Đã gọi ${done.length} bạn. Bạn đã gọi sẽ không bị gọi lại cho tới khi bấm Làm lại.</p><div class="ap-chips"><button type="button" data-p="go" class="main">${ic("dices")} Gọi một bạn</button><button type="button" data-p="team">Chọn đội</button><button type="button" data-p="reset">Làm lại</button></div>`;
      $("#anames", p).oninput = e => localStorage.setItem(NK, e.target.value);
      p.onclick = e => { const b = e.target.closest("[data-p]"); if (!b) return; const k = b.dataset.p;
        if (k === "reset") { localStorage.setItem(DK, "[]"); pickPop(p); return; }
        let pool, who; if (k === "team") { pool = ["Red", "Blue", "Green", "Yellow"].slice(0, 2 + ((+localStorage.getItem("lop:teams")) || 0)); who = pool[Math.floor(Math.random() * pool.length)]; }
        else { const all = (localStorage.getItem(NK) || "").split("\n").map(x => x.trim()).filter(Boolean), dn = JSON.parse(localStorage.getItem(DK) || "[]"); pool = all.filter(x => !dn.includes(x)); if (!all.length) { $("#anames", p).focus(); return; } if (!pool.length) { localStorage.setItem(DK, "[]"); pool = all; } who = pool[Math.floor(Math.random() * pool.length)]; localStorage.setItem(DK, JSON.stringify([...(pool === all ? [] : JSON.parse(localStorage.getItem(DK) || "[]")), who])); }
        p.hidden = true; showName(pool, who); };
    }
    function showName(pool, who) { const n = $("#aname"); n.hidden = false; let t = 0; const spin = setInterval(() => { n.innerHTML = `<b>${esc(pool[t++ % pool.length])}</b>`; }, 70); setTimeout(() => { clearInterval(spin); n.innerHTML = `<b class="win">${esc(who)}</b><small>Bấm để đóng</small>`; tone(740, .2); }, 1400); n.onclick = () => { n.hidden = true; }; }
    /* bút vẽ */
    const cv = $("#apen"), cx = cv.getContext("2d"); let pen = { on: false, c: "#e8432f", w: 6 }, drawing = false;
    function penToggle() { pen.on = !pen.on; cv.hidden = !pen.on; $('[data-t="pen"]').classList.toggle("ap-on", pen.on); if (pen.on) { sizePen(); penBar(); } else { const b = $("#apenbar"); if (b) b.remove(); } }
    function sizePen() { const r = $("#amain").getBoundingClientRect(); cv.width = r.width; cv.height = r.height; }
    function penClear() { if (pen.on) cx.clearRect(0, 0, cv.width, cv.height); }
    function penBar() { const b = H(`<div id="apenbar">${["#e8432f", "#1f6fd1", "#1f8a5b", "#222"].map(c => `<button type="button" data-c="${c}" style="--c:${c}"${c === pen.c ? ' class="ap-on"' : ""}></button>`).join("")}<button type="button" data-c="clear">${ic("rotate-ccw")} Xoá</button><button type="button" data-c="off">${ic("x")}</button></div>`); $("#amain").appendChild(b); b.onclick = e => { const x = e.target.closest("[data-c]"); if (!x) return; const c = x.dataset.c; if (c === "clear") penClear(); else if (c === "off") penToggle(); else { pen.c = c; $$("button", b).forEach(y => y.classList.toggle("ap-on", y === x)); } }; }
    cv.addEventListener("pointerdown", e => { drawing = true; cx.strokeStyle = pen.c; cx.lineWidth = pen.w; cx.lineCap = cx.lineJoin = "round"; cx.beginPath(); cx.moveTo(e.offsetX, e.offsetY); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (!drawing) return; cx.lineTo(e.offsetX, e.offsetY); cx.stroke(); });
    cv.addEventListener("pointerup", () => { drawing = false; });
    addEventListener("resize", () => { if (pen.on) sizePen(); });

    /* ---------- chặn phím của bộ bài khi đang gõ trong khung sửa ---------- */
    SH.keyBlock = e => !!(e.target.closest && e.target.closest("#aedit,#apop,#aside"));

    /* ================= khung sửa bài ================= */
    const LBL = { q: "Câu hỏi", a: "Đáp án", title: "Tiêu đề", lead: "Lời dẫn", items: "Các câu", words: "Từ", qs: "Câu hỏi", rows: "Các dòng", cards: "Các thẻ", rounds: "Các vòng", panels: "Các khung tranh", how: "Luật chơi", t: "Tên trò chơi", s: "Các bước", p: "Cách tính điểm", tip: "Mẹo", h: "Hiện ra", note: "Ghi chú", name: "Tên", say: "Lời thoại", zones: "Các góc", cells: "Các ô", ask: "Câu hỏi mẫu", yes: "Câu trả lời Có", no: "Câu trả lời Không", report: "Câu báo cáo", links: "Từ nối", parts: "Các mảnh câu", card: "Thẻ", gname: "Tên game", gsub: "Mô tả game", why: "Vì sao", x: "Thêm", lab: "Nhãn", cats: "Các chủ đề", bank: "Khung từ", pick: "Đáp án trong khung từ", v: "Vùng phóng to", st: "Các bước hiện", base: "Gạch chân sẵn", n: "Số", opt: "Đáp án đúng" };
    const SKIP = new Set(["m", "fix", "kind", "k", "morph", "mode", "size", "panes", "bbox", "panel", "pcls", "cls", "opener", "wstep", "solo", "part", "audio", "nums", "exs", "cas", "spots", "src", "video", "_id", "_hide", "tag", "name", "note", "ptitle", "html", "plain", "icons", "icon", "sec", "from", "stops", "gpic", "mv", "timer", "b", "m_", "ok", "keep", "p_"]);
    const IMGK = new Set(["pic", "img", "pg", "ex", "cand"]);
    const ICONS = new Set($$("symbol[id^=i-]").map(x => x.id.slice(2)));
    const isImgVal = v => typeof v === "string" && !!IMG["img/" + v + ".jpg"];
    let live = null; // {s, rebuildAll}
    const touch = (s, all) => { clearTimeout(touch.t); touch.t = setTimeout(() => { const i = idxOf(s); if (all) window.SLIDES.forEach((x, j) => { if (x.k && x.k === all) D.rebuild(j); }); else if (i >= 0) D.rebuild(i); tree(); }, 450); SH.persist(); };

    function rich(val, onChange, cls) {
      const d = H(`<div class="rf ${cls || ""}" contenteditable="true" spellcheck="false"></div>`); d.innerHTML = val;
      d.addEventListener("input", () => { let h = d.innerHTML.replace(/&nbsp;/g, " ").replace(/<br>$/, "").replace(/<div>/g, "<br>").replace(/<\/div>/g, ""); onChange(h); });
      d.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); } });
      return d;
    }
    function imgField(get, set, label) {
      const w = H(`<div class="imf"><img alt=""><div><b>${label}</b><button type="button">${ic("image")} Đổi hình</button></div></div>`);
      const paint = () => { $("img", w).src = get() || ""; }; paint();
      $("button", w).onclick = async () => { const u = await pickImage(); if (!u) return; set(u); paint(); };
      return w;
    }
    const lab = (k, n) => LBL[k] || (/^\d+$/.test(k) ? "Mục " + (+k + 1) : k);
    function node(o, k, s, depth, path) {
      const v = o[k];
      if (SKIP.has(k) && depth === 0) return null;
      if (v == null || typeof v === "number" || typeof v === "boolean") return null;
      if (typeof v === "string") {
        if (IMGK.has(k) || (isImgVal(v) && !/\s/.test(v))) return imgField(() => IMG["img/" + o[k] + ".jpg"], u => { const key = "up_" + Date.now().toString(36); IMG["img/" + key + ".jpg"] = u; SH.media["i:img/" + key + ".jpg"] = u; R[u] = "i:img/" + key + ".jpg"; o[k] = key; touch(s); }, lab(k));
        if (ICONS.has(v) || (v.length <= 2 && !/\w{2}/.test(v)) || /^(tts:|x_|#|https?:)/.test(v) || /^[a-z]$/.test(v)) return null;
        if (["t", "p"].includes(k) && depth > 1 && v.length <= 2) return null;
        const f = H(`<label class="fld"><span>${esc(lab(k))}</span></label>`); f.appendChild(rich(v, h => { o[k] = h; touch(s); })); f.dataset.txt = plain(v); return f;
      }
      if (Array.isArray(v)) {
        const box = H(`<div class="arr"><div class="ah"><b>${esc(lab(k))}</b><small>${v.length}</small></div><div class="al"></div></div>`); const L = $(".al", box);
        const objy = v.some(x => x && typeof x === "object");
        v.forEach((x, j) => {
          if (x && typeof x === "object") {
            const card = H(`<div class="ent"><div class="eh"><b>${j + 1}</b><span class="ap-grow"></span><button type="button" data-a="up" title="Lên">${ic("chevron-left")}</button><button type="button" data-a="down" title="Xuống">${ic("chevron-right")}</button><button type="button" data-a="dup" title="Nhân đôi">${ic("copy")}</button><button type="button" data-a="del" title="Xoá">${ic("x")}</button></div></div>`);
            let any = 0; Object.keys(x).forEach(kk => { const c = node(x, kk, s, depth + 1, path + "." + k + "." + j); if (c) { card.appendChild(c); any++; } });
            if (!any) return; card.querySelector(".eh").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
              if (a === "del") { if (!b.classList.contains("sure")) { b.classList.add("sure"); b.innerHTML = "Xoá?"; return; } v.splice(j, 1); }
              else if (a === "dup") v.splice(j + 1, 0, JSON.parse(JSON.stringify(x)));
              else if (a === "up" && j > 0) v.splice(j - 1, 0, v.splice(j, 1)[0]); else if (a === "down" && j < v.length - 1) v.splice(j + 1, 0, v.splice(j, 1)[0]); else return;
              touch(s); editor(true); });
            L.appendChild(card);
          } else if (typeof x === "string") { const c = node(v, String(j), s, depth + 1, path); if (c) L.appendChild(c); }
        });
        if (!L.children.length) return null;
        if (objy && depth === 0) { const add = H(`<button type="button" class="addb">${ic("copy")} Thêm một mục (chép mục cuối)</button>`); add.onclick = () => { v.push(JSON.parse(JSON.stringify(v[v.length - 1]))); touch(s); editor(true); }; box.appendChild(add); }
        return box;
      }
      if (typeof v === "object") { const box = H(`<div class="arr obj"><div class="ah"><b>${esc(lab(k))}</b></div></div>`); let any = 0; Object.keys(v).forEach(kk => { const c = node(v, kk, s, depth + 1, path + "." + k); if (c) { box.appendChild(c); any++; } }); return any ? box : null; }
      return null;
    }
    /* chữ trong slide dạng thẻ (html): mỗi đoạn chữ là một ô sửa */
    const INLINE = /^(B|I|U|EM|STRONG|SMALL|BR|SUP|SUB|MARK|SPAN|A|CODE|S)$/;
    function htmlEditor(s) {
      const t = document.createElement("template"); t.innerHTML = s.html; const out = H(`<div class="hed"></div>`); const save = () => { s.html = t.innerHTML; touch(s); };
      const walk = el => {
        let run = [];
        const flush = () => { const txt = run.map(n => n.textContent).join(""); if (txt.trim() && run.length && !/^[\d\W_]{0,3}$/.test(txt.trim())) { const nodes = run.slice(), wrap = document.createElement("div"); nodes.forEach(n => wrap.appendChild(n.cloneNode(true))); const f = H(`<label class="fld"><span>${el.tagName === "H2" || el.tagName === "H3" ? "Tiêu đề" : el.classList.contains("ans") ? "Đáp án" : el.classList.contains("tip") ? "Mẹo" : "Chữ"}</span></label>`); f.dataset.txt = plain(txt);
          let cur = nodes; f.appendChild(rich(wrap.innerHTML, h => { const tmp = document.createElement("div"); tmp.innerHTML = h; const fresh = Array.from(tmp.childNodes); const par = cur[0].parentNode; if (!par) return; fresh.forEach(n => par.insertBefore(n, cur[0])); cur.forEach(n => n.remove()); cur = fresh.length ? fresh : [par.appendChild(document.createTextNode(""))]; save(); })); out.appendChild(f); } run = []; };
        Array.from(el.childNodes).forEach(n => {
          if (n.nodeType === 3) run.push(n);
          else if (n.nodeType === 1 && n.tagName === "IMG") { flush(); const im = n; out.appendChild(imgField(() => im.getAttribute("src"), u => { im.setAttribute("src", u); save(); }, "Hình")); }
          else if (n.nodeType === 1 && /^(SVG|svg|SCRIPT|STYLE|BUTTON)$/.test(n.tagName)) flush();
          else if (n.nodeType === 1 && INLINE.test(n.tagName) && !n.querySelector("div,p,h2,h3,li,figure,img,table") && !n.classList.contains("ans") && !n.classList.contains("say") && !n.classList.contains("chip")) run.push(n);
          else if (n.nodeType === 1) { flush(); walk(n); }
        });
        flush();
      };
      walk(t.content); return out.children.length ? out : null;
    }
    function vocabEditor(s) {
      const W = VOCAB[s.k]; if (!Array.isArray(W)) return null;
      const box = H(`<div class="arr ap-voc"><div class="ah"><b>Từ vựng của phần này</b><small>${W.length} từ · dùng chung cho các hoạt động ${esc(s.k)}</small></div><div class="al"></div></div>`), L = $(".al", box);
      W.forEach((w, j) => {
        const card = H(`<div class="ent vw"><div class="eh"><b>${j + 1}</b><span class="ap-grow"></span><button type="button" data-a="up">${ic("chevron-left")}</button><button type="button" data-a="down">${ic("chevron-right")}</button><button type="button" data-a="dup">${ic("copy")}</button><button type="button" data-a="del">${ic("x")}</button></div></div>`);
        card.appendChild(imgField(() => VIMG[w.im], u => { const key = "up_" + Date.now().toString(36); VIMG[key] = u; SH.media["v:" + key] = u; R[u] = "v:" + key; w.im = key; touch(s, s.k); }, "Hình"));
        [["w", "Từ"], ["i", "Phiên âm"], ["d", "Định nghĩa (hiện trước)"], ["v", "Nghĩa tiếng Việt"]].forEach(([k, l]) => { const f = H(`<label class="fld"><span>${l}</span></label>`); f.dataset.txt = plain(w[k] || ""); f.appendChild(rich(w[k] || "", h => { w[k] = plain(h); if (k === "w") w.a = "tts:" + w.w; touch(s, s.k); })); card.appendChild(f); });
        card.querySelector(".eh").onclick = e => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a; if (a === "del") { if (!b.classList.contains("sure")) { b.classList.add("sure"); b.innerHTML = "Xoá?"; return; } W.splice(j, 1); } else if (a === "dup") W.splice(j + 1, 0, Object.assign({}, w)); else if (a === "up" && j > 0) W.splice(j - 1, 0, W.splice(j, 1)[0]); else if (a === "down" && j < W.length - 1) W.splice(j + 1, 0, W.splice(j, 1)[0]); else return; touch(s, s.k); editor(true); };
        L.appendChild(card);
      });
      return box;
    }
    /* mẫu hoạt động mới */
    const TPL = [
      ["text", "file-text", "Thẻ nội dung", "Tiêu đề, câu hỏi hiện từng ý, mẹo", s => ({ tag: s.tag || "INFO", name: (s.name.split(" · ")[0] || "") + " · Hoạt động mới", ptitle: s.ptitle, note: "", html: `<h2>New activity</h2><div class="txt"><div class="step"><div class="qcard"><b class="n">1</b><div class="ap-tx">Write the first idea here.</div></div></div><div class="step"><div class="qcard"><b class="n">2</b><div class="ap-tx">Write the second idea here.</div></div></div><div class="tip step">Add a tip here.</div></div>` })],
      ["timer", "timer", "Hoạt động có bấm giờ", "Thẻ nội dung kèm đồng hồ trên slide", s => ({ tag: s.tag || "INFO", name: (s.name.split(" · ")[0] || "") + " · Làm bài", ptitle: s.ptitle, timer: 5, note: "Bấm vào đồng hồ để bắt đầu.", html: `<h2>Now you try! ✏️</h2><div class="txt"><div class="qcard"><b class="n">1</b><div class="ap-tx">Read the instructions.</div></div><div class="qcard"><b class="n">2</b><div class="ap-tx">Work with your partner.</div></div></div>` })],
      ["choose", "person-standing", "Trắc nghiệm A, B, C", "Cả lớp chọn bằng động tác", null],
      ["site", "globe", "Game trên website của cô", "Treasure Island với từ và câu của bài", null],
      ["ask", "message-circle-question-mark", "Hỏi đáp trên tranh", "Chép hoạt động hỏi đáp gần nhất", null]
    ];
    function addAfter(s, kind) {
      let n; const t = TPL.find(x => x[0] === kind);
      if (t && t[4]) n = t[4](s); else { const src = SH.all.find(x => x.m === kind); if (!src) return; n = JSON.parse(JSON.stringify(src)); n.ptitle = s.ptitle; n.name = (s.name.split(" · ")[0] || "") + " · " + short(src.name) + " (mới)"; }
      n._id = "n" + Date.now().toString(36); delete n._hide; SH.all.splice(SH.all.indexOf(s) + 1, 0, n); structural(n, "edit");
    }

    function editor(keep) {
      const E = $("#aedit"); if (SH.mode !== "edit") return; const s = A.hidden || cur(); if (!s) return;
      const top = keep ? E.scrollTop : 0; E.innerHTML = "";
      const ph = Object.keys(PHASE);
      const head = H(`<div class="eh0"><p class="ap-kick">${ic(iconOf(s))} ${s._hide ? "Hoạt động đang ẩn" : "Đang sửa hoạt động"}</p>
        <label class="fld"><span>Tên hoạt động (hiện trong danh sách)</span><input type="text" id="eName" value="${esc(s.name)}"></label>
        <div class="two"><label class="fld"><span>Giai đoạn</span><select id="eTag">${ph.map(p => `<option value="${p}"${p === s.tag ? " selected" : ""}>${p === "INFO" ? "Thông tin" : PHASE[p][0]}</option>`).join("")}${ph.includes(s.tag) ? "" : `<option selected value="${esc(s.tag || "")}">${esc(s.tag || "")}</option>`}</select></label>
        <label class="fld"><span>Thuộc phần</span><input type="text" id="ePt" value="${esc(s.ptitle || "")}"></label></div>
        <div class="ap-acts"><button type="button" data-e="up">${ic("chevron-left")} Lên</button><button type="button" data-e="down">${ic("chevron-right")} Xuống</button><button type="button" data-e="dup">${ic("copy")} Nhân đôi</button><button type="button" data-e="hide">${ic(s._hide ? "eye" : "eye-off")} ${s._hide ? "Hiện lại" : "Ẩn khi dạy"}</button><button type="button" data-e="del" class="warn">${ic("x")} Xoá</button></div></div>`);
      E.appendChild(head);
      $("#eName", head).oninput = e => { s.name = e.target.value; $("#acur").textContent = short(s.name); tree(); SH.persist(); };
      $("#eTag", head).onchange = e => { s.tag = e.target.value; touch(s); };
      $("#ePt", head).oninput = e => { s.ptitle = e.target.value; touch(s); };
      $(".ap-acts", head).onclick = e => { const b = e.target.closest("[data-e]"); if (!b) return; const a = b.dataset.e, k = SH.all.indexOf(s);
        if (a === "del") { if (!b.classList.contains("sure")) { b.classList.add("sure"); b.innerHTML = `${ic("triangle-alert")} Bấm lần nữa để xoá`; return; } SH.all.splice(k, 1); structural(SH.all[Math.min(k, SH.all.length - 1)]); }
        else if (a === "dup") { const n = JSON.parse(JSON.stringify(s)); n._id = "n" + Date.now().toString(36); n.name += " (bản sao)"; SH.all.splice(k + 1, 0, n); structural(n); }
        else if (a === "hide") { s._hide = !s._hide; structural(s._hide ? SH.all.slice(k + 1).find(x => !x._hide) || s : s); }
        else if (a === "up" && k > 0) { SH.all.splice(k - 1, 0, SH.all.splice(k, 1)[0]); structural(s); }
        else if (a === "down" && k < SH.all.length - 1) { SH.all.splice(k + 1, 0, SH.all.splice(k, 1)[0]); structural(s); } };
      if (s._hide) { E.appendChild(H(`<p class="hint">Hoạt động này không hiện khi dạy. Bấm "Hiện lại" để dùng.</p>`)); return; }
      const nt = H(`<label class="fld note"><span>${ic("sticky-note")} Ghi chú cho cô (học sinh không thấy)</span></label>`); nt.appendChild(rich(s.note || "", h => { s.note = h; $("#anote").innerHTML = h ? `${ic("sticky-note")}<p>${h}</p>` : ""; SH.persist(); }, "big")); E.appendChild(nt);
      if (s.video) {
        const vn = String(s.video).split("/").pop() + ".mp4", has = !!(window.__F && __F(vn));
        const vb = H(`<div class="fld evid"><span>${ic("film")} Video của hoạt động</span><div class="ap-row"><b>${has ? "Đang dùng: " + esc(vn) : "Chưa có video"}</b><button type="button">${ic("film")} ${has ? "Đổi video" : "Chọn video"}</button></div><p class="hint">${SH.web ? "Video MP4 trên máy cô, tối đa 20 MB. Video lưu vào Drive của cô, mở bài ở máy nào cũng có." : "Đổi video làm được trên website."}</p></div>`);
        $("button", vb).onclick = () => { const f = H(`<input type="file" accept="video/mp4,video/webm,video/quicktime" hidden>`); document.body.appendChild(f);
          f.onchange = async () => { const file = f.files[0]; f.remove(); if (!file) return; const hb = $(".ap-row b", vb), bt = $("button", vb); bt.disabled = true; hb.textContent = "Đang gửi video lên Drive…";
            try { await SH.putFile(vn, file.type || "video/mp4", file); hb.textContent = "Đang dùng: " + vn; window.DECK.rebuild(SH.all.filter(x => !x._hide).indexOf(s)); } catch (x) { hb.textContent = x.message; } bt.disabled = false; };
          f.click(); };
        E.appendChild(vb);
      }
      const body = H(`<div class="ebody"><h5>${ic("pencil")} Nội dung trên màn hình</h5><p class="hint">Bấm vào chữ trên màn hình để nhảy tới ô sửa. Ctrl + B để in đậm. Sửa tới đâu màn hình đổi tới đó.</p></div>`);
      let n = 0;
      if (s.k && VOCAB[s.k] && /^(cube|vp|book|eyes|parade|pairs|hotseat)$/.test(s.m)) { const v = vocabEditor(s); if (v) { body.appendChild(v); n++; } }
      if (s.html && s.html.length > 40) { const h = htmlEditor(s); if (h) { body.appendChild(h); n++; } }
      Object.keys(s).forEach(k => { if (k === "how") return; const c = node(s, k, s, 0, ""); if (c) { body.appendChild(c); n++; } });
      if (s.how) { const c = node(s, "how", s, 0, ""); if (c) { c.classList.add("ap-how"); body.appendChild(c); n++; } }
      if (!n) body.appendChild(H(`<p class="hint">Hoạt động này lấy nội dung từ phần từ vựng hoặc từ hình của sách, nên không có chữ riêng để sửa ở đây.</p>`));
      E.appendChild(body);
      const add = H(`<div class="eadd"><h5>${ic("copy")} Thêm hoạt động ngay sau hoạt động này</h5><div class="tpl">${TPL.filter(t => t[4] || SH.all.some(x => x.m === t[0])).map(t => `<button type="button" data-add="${t[0]}">${ic(t[1])}<b>${t[2]}</b><small>${t[3]}</small></button>`).join("")}</div></div>`);
      add.onclick = e => { const b = e.target.closest("[data-add]"); if (b) addAfter(s, b.dataset.add); }; E.appendChild(add);
      const rs = H(`<div class="ereset"><button type="button">${ic("rotate-ccw")} Bỏ hết chỗ đã sửa, quay về bài gốc</button></div>`);
      $("button", rs).onclick = async e => { const b = e.currentTarget; if (!b.classList.contains("sure")) { b.classList.add("sure"); b.innerHTML = `${ic("triangle-alert")} Bấm lần nữa: mọi chỗ đã sửa của bài này sẽ mất`; return; } await SH.save(LID, { data: BASE, media: {}, v: 1 }, state); reloadAt(null, "edit"); };
      E.appendChild(rs); E.scrollTop = top;
    }
    /* bấm chữ trên màn hình → nhảy tới ô sửa */
    $("#amain").addEventListener("click", e => {
      if (SH.mode !== "edit" || e.target.closest("button,input,#apenbar")) return;
      const el = e.target.closest("p,h2,h3,li,span,b,div,td,figcaption"); if (!el) return; const t = plain(el.textContent).slice(0, 60); if (t.length < 2) return;
      const f = $$("#aedit .fld").find(x => x.dataset.txt && (x.dataset.txt.includes(t) || t.includes(x.dataset.txt.slice(0, 40)))); if (!f) return;
      reveal($("#aedit"), f, 1); f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash"); const r = $(".rf,input", f); if (r) setTimeout(() => r.focus({ preventScroll: true }), 350);
    }, true);

    /* ---------- bắt đầu ---------- */
    setMode(SH.mode || "teach");
    onGo(); state(SH.savedAt ? (SH.Remote ? "remote" : "local") : "");
    dispatchEvent(new Event("resize"));
  };
})();
