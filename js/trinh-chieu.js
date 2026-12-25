/* Trình chiếu Flyers · engine dùng chung (không có nội dung sách trong file này) */
(function () {
function startDeck() {
  const $ = id => document.getElementById(id);
  const KEY = (window.DECK_ID || "deck") + ":";
  const SL = window.SLIDES || [];
  const TR = window.TRANSCRIPT || {};
  let cur = 0;

  /* ---------- dựng slide ---------- */
  const host = $("slides");
  SL.forEach((s, i) => {
    const el = document.createElement("section");
    const kind = (s.tag || "INFO").split(/[ ·:]/)[0];
    el.className = "slide hideans k-" + kind; el.dataset.i = i;
    el.innerHTML = `<div class="head">${s.tag ? `<span class="tag ${kind}">${s.tag}</span>` : ""}<span class="ptitle">${s.ptitle || ""}</span><span class="grow"></span>` +
      (s.audio ? `<span class="abar">
          <button type="button" data-act="play">▶ Nghe cả Part</button>
          <select data-act="rate" title="Tốc độ"><option value="1">1×</option><option value="0.9">0.9×</option><option value="0.8">0.8×</option><option value="0.7">0.7×</option></select>
          <button type="button" data-act="list">📋 Từng câu</button></span>` : "") +
      (s.timer ? `<span class="timer" data-min="${s.timer}">${s.timer}:00</span>` : "") +
      `</div><div class="body" style="height:100%">${s.html}</div>`;
    el.querySelectorAll(".say").forEach(sp => {
      const p = sp.dataset.p || s.part, ii = +sp.dataset.i;
      [["▶", 1], ["🐢", 0.75], ["🐌", 0.55]].forEach(([t, r]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.title = r === 1 ? "Nghe câu này" : "Nghe chậm"; b.onclick = e => { e.stopPropagation(); playLine(p, ii, r, b); }; sp.appendChild(b); });
    });
    host.appendChild(el);
  });
  const slides = Array.from(host.children);

  function fit() {
    const sc = Math.min(innerWidth / 1280, innerHeight / 720);
    $("stage").style.transform = `scale(${sc})`;
  }
  addEventListener("resize", fit); fit();
  let idleT = null; const wake = () => { $("stage").classList.remove("idle"); clearTimeout(idleT); idleT = setTimeout(() => $("stage").classList.add("idle"), 2500); };
  addEventListener("mousemove", wake); addEventListener("touchstart", wake); wake();

  function steps(el) { return Array.from(el.querySelectorAll(".step")); }
  function go(i, back) {
    if (i < 0 || i >= slides.length) return;
    stopAudio(); stopTimer();
    slides[cur].classList.remove("on", "zoom");
    cur = i; const el = slides[cur];
    el.classList.add("on"); el.classList.add("hideans");
    steps(el).forEach(s => s.classList.toggle("shown", !!back));
    if (back) el.classList.remove("hideans");
    resetTimer(el);
    $("num").textContent = (cur + 1) + " / " + slides.length;
    $("notes").innerHTML = SL[cur].note ? "📝 " + SL[cur].note : "📝 (Slide này không có ghi chú.)";
    $("bList").style.display = partOf() ? "" : "none";
    if ($("drawer").classList.contains("open")) { if (partOf()) openDrawer(); else closeDrawer(); }
    try { localStorage.setItem(KEY + "slide", cur); } catch (e) { }
    location.hash = "#" + (cur + 1);
  }
  function next() {
    const el = slides[cur]; const st = steps(el).find(s => !s.classList.contains("shown"));
    if (st) { st.classList.add("shown"); return; }
    go(cur + 1);
  }
  function nextSlide() { go(cur + 1); }
  function prev() { go(cur - 1, false); }
  function revealAll() {
    const el = slides[cur]; const hidden = el.classList.contains("hideans");
    el.classList.toggle("hideans", !hidden);
    steps(el).forEach(s => s.classList.toggle("shown", hidden));
    if ($("drawer").classList.contains("open")) $("drawer").classList.toggle("showA", hidden || showA);
  }

  /* ---------- đồng hồ ---------- */
  let tm = null;
  function resetTimer(el) {
    const t = el.querySelector(".timer"); if (!t) return;
    t.dataset.left = (+t.dataset.min) * 60; t.classList.remove("run", "done"); paintT(t);
  }
  function paintT(t) { const s = Math.max(0, +t.dataset.left); t.textContent = "⏱ " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function toggleTimer() {
    const t = slides[cur].querySelector(".timer"); if (!t) return;
    if (tm) { stopTimer(); return; }
    if (+t.dataset.left <= 0) resetTimer(slides[cur]);
    t.classList.add("run");
    tm = setInterval(() => { t.dataset.left = +t.dataset.left - 1; paintT(t); if (+t.dataset.left <= 0) { stopTimer(); t.classList.add("done"); beep(); } }, 1000);
  }
  function stopTimer() { clearInterval(tm); tm = null; slides.forEach(s => { const t = s.querySelector(".timer"); if (t) t.classList.remove("run"); }); }
  function beep() { try { const ac = new AudioContext(); [0, .35, .7].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.25, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d + .3); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .3); }); } catch (e) { } }

  /* ---------- âm thanh ---------- */
  /* Cô chọn file MP3 cho từng Part: file được lưu trong trình duyệt (IndexedDB) để lần sau mở lại không phải chọn nữa.
     Nếu chưa có file: máy tự đọc câu (giọng máy) để cô thử. */
  const A = {}; // part -> {url, segs:[{t0,t1}], dur}
  const audio = new Audio(); audio.preload = "auto";
  try { audio.preservesPitch = true; audio.mozPreservesPitch = true; audio.webkitPreservesPitch = true; } catch (e) { }
  let playing = null; // {kind, part, i, btn, t1, iv}

  function idb() { return new Promise((res, rej) => { const r = indexedDB.open("little-sprout-decks", 2); r.onupgradeneeded = () => { ["audio", "packs"].forEach(n => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function idbGet(k) { const db = await idb(); return new Promise(res => { const q = db.transaction("audio").objectStore("audio").get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); }
  async function idbPut(k, v) { const db = await idb(); return new Promise(res => { const tx = db.transaction("audio", "readwrite"); tx.objectStore("audio").put(v, k); tx.oncomplete = () => res(true); tx.onerror = () => res(false); }); }

  function seqOf(p) { // toàn bộ lời trong file nghe theo thứ tự (Cambridge phát mỗi Part 2 lần)
    const T = TR[p]; const seq = [];
    T.intro.forEach(l => seq.push({ who: l[0], text: l[1], body: -1 }));
    T.lines.forEach((l, i) => seq.push({ who: l[0], text: l[1], body: i, pass: 1 }));
    seq.push({ who: "N", text: T.again, body: -1 });
    T.lines.forEach((l, i) => seq.push({ who: l[0], text: l[1], body: i, pass: 2 }));
    seq.push({ who: "N", text: T.end, body: -1 });
    return seq;
  }
  async function loadPart(p) {
    if (A[p] && A[p].url) return A[p];
    let segs = null; try { segs = JSON.parse(localStorage.getItem(KEY + p + ":segs") || "null"); } catch (e) { }
    const blob = await idbGet(KEY + p).catch(() => null);
    A[p] = { url: blob ? URL.createObjectURL(blob) : null, blob, segs, name: blob && blob.name };
    return A[p];
  }
  function saveSegs(p) { try { localStorage.setItem(KEY + p + ":segs", JSON.stringify(A[p].segs)); } catch (e) { } }

  function stopAudio() {
    if (playing) { clearInterval(playing.iv); if (playing.btn) playing.btn.classList.remove("on"); }
    playing = null;
    try { audio.pause(); } catch (e) { }
    try { speechSynthesis.cancel(); } catch (e) { }
    document.querySelectorAll(".ln.cur").forEach(x => x.classList.remove("cur"));
  }
  function speak(text, who, rate, onEnd) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g, "")); u.lang = "en-GB"; u.rate = 0.92 * rate;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    const female = /W|G|N/.test(who); const pick = vs.find(v => female ? /female|zira|hazel|susan|libby|sonia|jenny|aria/i.test(v.name) : /male|david|george|ryan|guy|mark/i.test(v.name) && !/female/i.test(v.name));
    if (pick || vs[0]) u.voice = pick || vs[0];
    if (/G|B/.test(who)) u.pitch = 1.35;
    u.onend = onEnd; speechSynthesis.speak(u);
  }
  async function playLine(p, i, rate, btn) {
    const same = playing && playing.btn === btn; stopAudio(); if (same) return;
    const a = await loadPart(p); const line = TR[p].lines[i];
    const row = document.querySelector(`.ln[data-i="${i}"]`); if (row) row.classList.add("cur");
    playing = { kind: "line", p, i, btn }; if (btn) btn.classList.add("on");
    if (!a.url || !a.segs || !a.segs[i]) { speak(line[1], line[0], rate, () => { if (playing && playing.btn === btn) stopAudio(); }); return; }
    const s = a.segs[i];
    if (audio.src !== a.url) audio.src = a.url;
    audio.playbackRate = rate; audio.defaultPlaybackRate = rate;
    audio.currentTime = s.t0; audio.play().catch(() => { });
    const me = playing;
    me.iv = setInterval(() => { if (playing !== me) return; audio.playbackRate = rate; if (audio.currentTime >= s.t1 || audio.ended) stopAudio(); }, 25);
  }
  async function playAll(p, rate, btn) {
    const same = playing && playing.kind === "all" && playing.btn === btn; stopAudio(); if (same) return;
    const a = await loadPart(p);
    playing = { kind: "all", p, btn }; if (btn) btn.classList.add("on");
    if (!a.url) { // chưa có file: máy đọc lần lượt
      const L = TR[p].lines; let k = 0; const me = playing;
      const nxt = () => { if (playing !== me || k >= L.length) { if (playing === me) stopAudio(); return; } const l = L[k++]; speak(l[1], l[0], rate, nxt); };
      nxt(); return;
    }
    if (audio.src !== a.url) audio.src = a.url;
    audio.playbackRate = rate; audio.currentTime = 0; audio.play().catch(() => { });
    const me = playing; me.iv = setInterval(() => { if (playing !== me) return; audio.playbackRate = rate; if (audio.ended) stopAudio(); }, 100);
  }

  /* ---------- tự cắt câu (dò chỗ ngắt trong file nghe rồi ghép với lời bài) ----------
     Cách dò lấy từ tính năng Nghe chép chính tả của website cô. */
  function analyze(chans, sr) {
    const hop = Math.max(1, Math.round(sr * 0.01)), win = hop * 2, len = chans[0].length;
    const n = Math.max(1, Math.floor(Math.max(0, len - win) / hop) + 1), db = new Float32Array(n);
    for (let f = 0; f < n; f++) { let s = 0; const a = f * hop, b = Math.min(len, a + win); for (const ch of chans) for (let i = a; i < b; i++) s += ch[i] * ch[i]; db[f] = 10 * Math.log10(s / Math.max(1, (b - a) * chans.length) + 1e-10); }
    const sm = new Float32Array(n); for (let f = 0; f < n; f++) { let s = 0, c = 0; for (let k = f - 1; k <= f + 1; k++) if (k >= 0 && k < n) { s += db[k]; c++; } sm[f] = s / c; }
    return { step: hop / sr, db: sm, dur: len / sr };
  }
  const pct = (arr, p) => { const a = Array.from(arr).sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.max(0, Math.floor(p * (a.length - 1))))]; };
  function findPauses(an) {
    const { db, step } = an, n = db.length;
    const live = Array.from(db).filter(x => x > -95);
    const lo = live.length > 20 ? pct(live, 0.08) : pct(db, 0.05), hi = pct(db, 0.95);
    const thr = Math.max(lo + 5, Math.min(lo + 0.35 * (hi - lo), hi - 12));
    let s0 = 0, s1 = n - 1; while (s0 < n && db[s0] < thr) s0++; while (s1 > 0 && db[s1] < thr) s1--;
    if (s0 >= s1) return { thr, s0: 0, s1: an.dur, pauses: [] };
    const pauses = []; let i = s0;
    while (i <= s1) { if (db[i] < thr) { let j = i, sum = 0; while (j <= s1 && db[j] < thr) { sum += thr - db[j]; j++; } const len = j - i; if (len * step >= 0.07) pauses.push({ s: i * step, e: j * step, dur: len * step, depth: sum / len, str: 1 }); i = j; } else i++; }
    pauses.sort((a, b) => a.s - b.s);
    return { thr, s0: s0 * step, s1: (s1 + 1) * step, pauses };
  }
  const weightOf = s => Math.max(3, s.replace(/\(.*?\)/g, "").replace(/[^A-Za-z0-9]/g, "").length);
  function align(sentences, an) {
    const pz = findPauses(an); const N = sentences.length;
    const { s0, s1 } = pz, span = Math.max(0.5, s1 - s0);
    const W = sentences.map(weightOf), sumW = W.reduce((a, b) => a + b, 0);
    const V0 = { s: s0, e: s0, dur: 0, str: 0, v: 1 }, V1 = { s: s1, e: s1, dur: 0, str: 0, v: 1 };
    const C = [V0].concat(pz.pauses.filter(p => p.s > s0 + 0.05 && p.e < s1 - 0.05)).concat([V1]);
    const M = C.length, last = M - 1, BETA = 1.3, OVER = 0.35;
    const reward = p => BETA * Math.min(p.dur, 1.6) + 0.02 * Math.min(p.depth || 0, 20);
    let rho = Math.max(0.02, (span - (N - 1) * 0.5) / sumW), best = null;
    for (let iter = 0; iter < 3; iter++) {
      const segCost = (k, a, b) => { const d = b - a; if (d <= 0.12) return Infinity; const ex = rho * W[k] + OVER; const r = Math.log(d / ex); return r * r * (1 + Math.min(1, W[k] / 40)); };
      const bk = []; let prev = new Float64Array(M).fill(Infinity); prev[0] = 0;
      for (let k = 0; k < N; k++) {
        const curr = new Float64Array(M).fill(Infinity), from = new Int32Array(M).fill(-1);
        const maxD = Math.max(10, rho * W[k] * 4 + 4);
        for (let j = 1; j < M; j++) {
          if (k < N - 1 && j === last) continue;
          const pj = C[j]; const endCost = k === N - 1 ? (j === last ? 0 : Infinity) : -reward(pj);
          if (endCost === Infinity) continue;
          for (let i = j - 1; i >= 0; i--) { if (prev[i] === Infinity) continue; const d = pj.s - C[i].e; if (d > maxD) break; const c = prev[i] + segCost(k, C[i].e, pj.s) + endCost; if (c < curr[j]) { curr[j] = c; from[j] = i; } }
        }
        bk.push(from); prev = curr;
      }
      if (prev[last] === Infinity) break;
      const ends = new Array(N); let j = last; for (let k = N - 1; k >= 0; k--) { ends[k] = j; j = bk[k][j]; }
      const starts = [j].concat(ends.slice(0, -1)); best = starts.map((a, k) => [a, ends[k]]);
      const nr = best.reduce((a, [x, y], k) => a + Math.max(0.05, C[y].s - C[x].e - OVER), 0) / sumW;
      if (Math.abs(nr - rho) / rho < 0.02) break; rho = nr;
    }
    if (!best) { let t = s0; return W.map(w => { const d = span * w / sumW; const sg = { t0: t, t1: t + d }; t += d; return sg; }); }
    return best.map(([a, b]) => { const P = C[a], Q = C[b]; const t0 = P.v ? Math.max(0, P.s - 0.15) : Math.max(P.s, P.e - 0.12); const t1 = Q.v ? Math.min(an.dur, Q.s + 0.3) : Math.min(Q.e, Q.s + 0.25); return { t0: +t0.toFixed(2), t1: +Math.max(t1, t0 + 0.2).toFixed(2) }; });
  }
  async function autoCut(p) {
    const a = await loadPart(p); if (!a.blob) { status("Cô chọn file MP3 của " + TR[p].title + " trước nhé."); return; }
    status("Đang dò chỗ ngắt trong file…");
    const AC = window.AudioContext || window.webkitAudioContext; const ac = new AC();
    const ab = await ac.decodeAudioData(await a.blob.arrayBuffer()); ac.close();
    const chans = []; for (let c = 0; c < Math.min(2, ab.numberOfChannels); c++) chans.push(ab.getChannelData(c));
    const an = analyze(chans, ab.sampleRate);
    const seq = seqOf(p); const segs = align(seq.map(s => s.text), an);
    const out = TR[p].lines.map(() => null);
    seq.forEach((s, k) => { if (s.body >= 0 && s.pass === 1) out[s.body] = segs[k]; });
    a.segs = out; a.dur = ab.duration; saveSegs(p); drawList(p);
    status("Đã cắt " + out.length + " câu. Cô bấm ▶ vài câu để nghe thử; câu nào lệch thì bấm ✏️ Chỉnh hoặc ⌨️ Đánh dấu tay.");
  }

  /* đánh dấu tay: phát file từ đầu, đến đầu mỗi câu thì cô bấm phím M */
  let mk = null;
  async function startMark(p) {
    const a = await loadPart(p); if (!a.url) { status("Cô chọn file MP3 trước nhé."); return; }
    stopAudio(); const L = TR[p].lines; mk = { p, k: 0, segs: L.map(() => null) };
    audio.src = a.url; audio.playbackRate = 1; audio.currentTime = 0; audio.play();
    paintMark();
  }
  function paintMark() {
    const L = TR[mk.p].lines; const box = $("markBox"); box.classList.add("open");
    box.innerHTML = mk.k < L.length ? `<div style="opacity:.7;font-size:20px">Bấm <kbd style="color:#24304a">M</kbd> đúng lúc câu này BẮT ĐẦU (bỏ qua phần giới thiệu). <kbd style="color:#24304a">Esc</kbd> để dừng.</div><p><b>${mk.k + 1}/${L.length}</b> · ${L[mk.k][1]}</p>`
      : `<p>Xong rồi! Đang lưu…</p>`;
  }
  function markHit() {
    const L = TR[mk.p].lines, t = audio.currentTime;
    if (mk.k > 0 && mk.segs[mk.k - 1]) mk.segs[mk.k - 1].t1 = +(t - 0.05).toFixed(2);
    if (mk.k < L.length) { mk.segs[mk.k] = { t0: +Math.max(0, t - 0.2).toFixed(2), t1: +(t + 6).toFixed(2) }; mk.k++; }
    if (mk.k >= L.length) { paintMark(); setTimeout(() => endMark(true), 300); } else paintMark();
  }
  function endMark(save) {
    if (!mk) return; const p = mk.p;
    if (save || mk.k > 0) { const a = A[p]; a.segs = (a.segs || []).slice(); mk.segs.forEach((s, i) => { if (s) a.segs[i] = s; }); saveSegs(p); }
    audio.pause(); mk = null; $("markBox").classList.remove("open"); drawList(p);
    status("Đã lưu chỗ cắt. Câu cuối kéo dài 6 giây, cô chỉnh lại nếu cần.");
  }

  /* ---------- khung danh sách câu ---------- */
  let showA = false, editing = false;
  function partOf() { return SL[cur] && SL[cur].part; }
  const WHO = { N: "", M: "Man", W: "Woman", G: "Girl", B: "Boy" };
  function status(t) { $("drStatus").textContent = t; }
  async function openDrawer() {
    const p = partOf(); if (!p) return;
    $("drawer").classList.add("open"); $("drTitle").textContent = "📋 " + TR[p].title + " · từng câu";
    const a = await loadPart(p);
    status(a.url ? (a.segs ? "Đã có file nghe" + (a.name ? " (" + a.name + ")" : "") + " và chỗ cắt câu." : "Đã có file nghe. Bấm ✂️ Tự cắt câu.") : "Chưa có file nghe: máy sẽ tự đọc câu. Bấm 🎵 Chọn file MP3 để dùng audio của sách.");
    $("drawer").classList.toggle("showA", showA || !slides[cur].classList.contains("hideans"));
    drawList(p);
  }
  function closeDrawer() { $("drawer").classList.remove("open"); }
  function drawList(p) {
    const L = TR[p].lines, a = A[p] || {}; const box = $("drList"); box.innerHTML = "";
    L.forEach((l, i) => {
      const row = document.createElement("div");
      const m = l[2] || ""; row.className = "ln " + l[0] + (m.startsWith("a") ? " ans" + m.slice(1) : "") + (m === "x" ? " trapl" : "");
      row.dataset.i = i;
      const sg = a.segs && a.segs[i];
      row.innerHTML = `<span class="who">${WHO[l[0]]}</span><span class="tx">${m.startsWith("a") ? `<span class="q">Q${m.slice(1)}</span>` : m === "ex" ? `<span class="q" style="background:#9aa3b8">Ex</span>` : ""}${l[1]}
        <span class="tw">${sg ? `${sg.t0.toFixed(1)}s <button data-tw="t0,-0.2">◀</button><button data-tw="t0,0.2">▶</button> → ${sg.t1.toFixed(1)}s <button data-tw="t1,-0.2">◀</button><button data-tw="t1,0.2">▶</button>` : "(chưa cắt)"}</span></span>
        <span class="bt"><button data-r="1" title="Bình thường">▶</button><button data-r="0.75" title="Chậm">🐢</button><button data-r="0.55" title="Rất chậm">🐌</button></span>`;
      row.querySelectorAll("[data-r]").forEach(b => b.onclick = () => playLine(p, i, +b.dataset.r, b));
      row.querySelectorAll("[data-tw]").forEach(b => b.onclick = () => { const [k, d] = b.dataset.tw.split(","); sg[k] = +Math.max(0, sg[k] + +d).toFixed(2); saveSegs(p); drawList(p); });
      box.appendChild(row);
    });
    $("drawer").classList.toggle("edit", editing);
  }
  $("drClose").onclick = closeDrawer;
  $("drAns").onclick = () => { showA = !showA; $("drawer").classList.toggle("showA", showA); };
  $("drEdit").onclick = () => { editing = !editing; $("drawer").classList.toggle("edit", editing); };
  $("drCut").onclick = () => autoCut(partOf()).catch(e => status("Không đọc được file: " + e.message));
  $("drMark").onclick = () => startMark(partOf());
  $("pick").onchange = async e => {
    const f = e.target.files[0]; if (!f) return; const p = partOf();
    try { await idbPut(KEY + p, f); } catch (x) { } if (A[p] && A[p].url) URL.revokeObjectURL(A[p].url);
    A[p] = { url: URL.createObjectURL(f), blob: f, segs: null, name: f.name }; try { localStorage.removeItem(KEY + p + ":segs"); } catch (x) { }
    e.target.value = ""; await autoCut(p).catch(er => status("Không đọc được file: " + er.message));
  };

  /* ---------- nút trên slide ---------- */
  host.addEventListener("click", e => {
    const b = e.target.closest("[data-act]");
    if (b) {
      e.stopPropagation(); const p = SL[cur].part; const rate = +(slides[cur].querySelector('[data-act="rate"]') || { value: 1 }).value;
      if (b.dataset.act === "play") playAll(p, rate, b);
      if (b.dataset.act === "list") openDrawer();
      return;
    }
    if (e.target.closest(".timer")) { toggleTimer(); return; }
    if (e.target.closest("select,button,a,input")) return;
    next();
  });
  $("bPrev").onclick = prev; $("bNext").onclick = nextSlide;
  $("bReveal").onclick = revealAll; $("bList").onclick = () => $("drawer").classList.contains("open") ? closeDrawer() : openDrawer();
  $("bNotes").onclick = () => $("notes").classList.toggle("open");
  $("bOv").onclick = toggleOv; $("bFull").onclick = full; $("bHelp").onclick = () => $("help").classList.toggle("open");
  function full() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { }); }
  function toggleOv() {
    const ov = $("ov"); if (ov.classList.contains("open")) { ov.classList.remove("open"); return; }
    ov.innerHTML = SL.map((s, i) => `<div class="it" data-g="${i}"><b>${i + 1} · ${s.tag || ""}</b>${s.name || ""}</div>`).join("");
    ov.querySelectorAll("[data-g]").forEach(d => d.onclick = () => { ov.classList.remove("open"); go(+d.dataset.g); });
    ov.classList.add("open");
  }
  document.addEventListener("keydown", e => {
    if (e.target.matches("input,select,textarea")) return;
    if (mk) { if (e.key === "m" || e.key === "M") { e.preventDefault(); markHit(); } if (e.key === "Escape") endMark(false); return; }
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); nextSlide(); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); prev(); }
    else if (k === " " || k === "Enter") { e.preventDefault(); next(); }
    else if (k === "r" || k === "R") revealAll();
    else if (k === "t" || k === "T") toggleTimer();
    else if (k === "f" || k === "F") full();
    else if (k === "g" || k === "G") toggleOv();
    else if (k === "n" || k === "N") $("notes").classList.toggle("open");
    else if (k === "s" || k === "S") $("bList").click();
    else if (k === "h" || k === "H" || k === "?") $("help").classList.toggle("open");
    else if (k === "p" || k === "P") { const b = slides[cur].querySelector('[data-act="play"]'); if (b) b.click(); }
    else if (k === "z" || k === "Z") slides[cur].classList.toggle("zoom");
    else if ((k === "ArrowDown" || k === "ArrowUp") && slides[cur].classList.contains("zoom")) { e.preventDefault(); const z = slides[cur].querySelector(".zoomable"); if (z) z.scrollBy({ top: k === "ArrowDown" ? 260 : -260, behavior: "smooth" }); }
    else if (k === "Escape") { $("help").classList.remove("open"); $("ov").classList.remove("open"); closeDrawer(); stopAudio(); }
  });
  if (window.speechSynthesis) speechSynthesis.getVoices();
  const start = parseInt((location.hash || "").slice(1)) - 1;
  go(start >= 0 && start < slides.length ? start : 0);
  window.DECK = { go, next, prev, revealAll, A, autoCut, align, analyze, seqOf, TR, loadPart, playLine, cur: () => cur };
}
window.startDeck = startDeck;
if (window.SLIDES) startDeck();
})();
