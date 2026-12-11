/* ============================================================
   🎧 NGHE CHÉP CHÍNH TẢ (dictation) — một dạng bài tập mới.
   - Cô tải file nghe + dán lời (tapescript) → hệ thống tự cắt thành từng câu (dựa vào chỗ ngắt nghỉ trong file nghe),
     cô chỉnh điểm cắt nếu cần, bấm vào từ để đục lỗ.
   - Học sinh: mỗi câu có 3 nút nghe (Normal 1.0 · Medium 0.8 · Slow 0.6, giữ nguyên giọng), gõ từ còn thiếu.
   - Chấm như dạng Điền từ (không phân biệt hoa thường, bỏ dấu câu), kết quả lưu như các bài tập khác.
   Cú pháp (mỗi dòng 1 câu):
     AUDIO: assets/listening/unit-1-ab12.mp3
     [0:01.20 - 0:04.80] Hello, my name is [[Mai]].
   Nối vào engine.js qua L.gx (nạp file này SAU games.js và TRƯỚC engine.js).
   ============================================================ */
window.LSE = window.LSE || {};
(function (L) {
  const h = (...a) => L.h(...a);

  /* ---------------------------------------------------------------
     1. TIỆN ÍCH CHUNG (hàm thuần, chạy được cả ngoài trình duyệt để kiểm thử)
     --------------------------------------------------------------- */
  const SPEEDS = [
    { r: 1, icon: "▶", en: "Normal", vi: "Bình thường" },
    { r: 0.8, icon: "▶", en: "Medium", vi: "Vừa" },
    { r: 0.6, icon: "🐢", en: "Slow", vi: "Chậm" }
  ];
  const STR = {
    en: { hint: "Listen and type the missing word(s).", noaudio: "Can't play the audio. Please try again." },
    vi: { hint: "Nghe rồi gõ từ còn thiếu vào ô trống.", noaudio: "Chưa phát được file nghe, em thử lại nhé." }
  };
  const RE = {
    audio: /^\s*(?:AUDIO|MP3|ÂM THANH|AM THANH)\s*[:：]\s*(.+?)\s*$/i,
    topic: /^\s*(?:TOPIC|CHỦ ĐIỂM|CHU DIEM)\s*[:：]\s*(.+?)\s*$/i,
    expl: /^\s*(?:EXP|EXPL|EXPLAIN|GIẢI THÍCH|GIAI THICH)\s*[:：]\s*(.+?)\s*$/i,
    task: /^\s*(?:TASK|YÊU CẦU|YEU CAU)\s*[:：]\s*(.+?)\s*$/i,
    time: /^\s*\[\s*([0-9]+(?::[0-9]+)*(?:[.,][0-9]+)?)\s*(?:-|–|—|->|→|to)\s*([0-9]+(?::[0-9]+)*(?:[.,][0-9]+)?)\s*\]\s*(.*)$/i
  };
  const toSec = s => { const p = String(s).replace(",", ".").split(":").map(Number); return p.some(isNaN) ? NaN : p.reduce((a, x) => a * 60 + x, 0); };
  const fmt = t => { t = Math.max(0, Math.round((+t || 0) * 100) / 100); const m = Math.floor(t / 60), s = t - m * 60; return m + ":" + (s < 10 ? "0" : "") + s.toFixed(2); };
  /* nhãn người nói ở đầu câu (Mai: / Mr Long: / A:) — không tính là lời đọc, không đục lỗ */
  const SPEAKER = /^\s*([A-Z][A-Za-z.'’ ]{0,18}?)\s*:\s+/;
  const spoken = t => String(t || "").replace(/\[\[(.*?)\]\]/g, (_, a) => a.split("/")[0]).replace(SPEAKER, "");
  const plainText = t => String(t || "").replace(/\[\[(.*?)\]\]/g, (_, a) => a.split("/")[0]);

  const STOP = new Set(("a an the and or but so if as to of in on at by for with from up down out off about into over under after before than then " +
    "this that these those there here is are was were be been being am do does did done have has had having will would can could should shall may might must " +
    "not no yes it its it's he she they we you me him her them us my your his our their mine yours what which who whom whose when where why how " +
    "all any some each every very too also just only really well get got go goes went make made let lets i'm you're we're they're isn't aren't don't doesn't " +
    "didn't can't won't i'll i've i'd that's there's what's let's oh ok okay hi hello bye mr mrs ms dr").split(/\s+/));
  const WORD = /[A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z]/g;

  /** chọn từ đục lỗ tự động (khi cô không đánh dấu [[ ]]): từ có nghĩa dài nhất, không phải tên riêng; câu dài (từ 12 từ) lấy 2 từ */
  function autoParts(text) {
    const s = String(text || ""), lab = s.match(SPEAKER), from = lab ? lab[0].length : 0;
    const toks = []; let m; WORD.lastIndex = 0;
    while ((m = WORD.exec(s))) toks.push({ w: m[0], i: m.index, ok: false });
    const words = toks.filter(t => t.i >= from);
    words.forEach(t => {
      const lw = t.w.toLowerCase().replace(/’/g, "'");
      t.ok = t.w.length >= 3 && !STOP.has(lw) && !/^[A-Z]/.test(t.w);
    });
    const n = words.length >= 12 ? 2 : 1;
    const cand = words.map((t, k) => ({ t, k })).filter(x => x.t.ok).sort((a, b) => b.t.w.length - a.t.w.length || a.k - b.k);
    const pick = [];
    for (const c of cand) { if (pick.length >= n) break; if (pick.some(p => Math.abs(p.k - c.k) < 2)) continue; pick.push(c); }
    pick.sort((a, b) => a.t.i - b.t.i);
    const parts = []; let at = 0;
    pick.forEach(p => { if (p.t.i > at) parts.push({ k: "t", s: s.slice(at, p.t.i) }); parts.push({ k: "b", answers: [p.t.w] }); at = p.t.i + p.t.w.length; });
    if (at < s.length) parts.push({ k: "t", s: s.slice(at) });
    return parts;
  }
  /** câu có [[đáp án]] → parts; nhiều đáp án chấp nhận ngăn bằng / */
  function markedParts(text) {
    const parts = []; let last = 0, m; const re = /\[\[(.+?)\]\]/g;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push({ k: "t", s: text.slice(last, m.index) });
      const answers = m[1].split("/").map(x => x.trim()).filter(Boolean);
      if (answers.length) parts.push({ k: "b", answers }); else parts.push({ k: "t", s: m[0] });
      last = re.lastIndex;
    }
    if (last < text.length) parts.push({ k: "t", s: text.slice(last) });
    return parts;
  }
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const TENS = { thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
  /** đáp án là số: chấp nhận cả chữ và số (five = 5) */
  function withNumbers(answers) {
    const out = answers.slice();
    answers.forEach(a => {
      const k = String(a).trim().toLowerCase();
      const i = NUMW.indexOf(k); if (i >= 0) out.push(String(i));
      if (TENS[k]) out.push(String(TENS[k]));
      if (/^\d+$/.test(k)) { const n = +k; if (n <= 20) out.push(NUMW[n]); Object.keys(TENS).forEach(w => { if (TENS[w] === n) out.push(w); }); }
    });
    return out;
  }

  /** đọc cú pháp → {questions, errors} */
  function parse(raw) {
    const questions = [], errors = [];
    let audio = "", topic = "";
    String(raw || "").replace(/\r/g, "").split("\n").forEach((l, i) => {
      if (!l.trim()) return;
      let m;
      if ((m = l.match(RE.audio))) { audio = m[1].trim(); return; }
      if ((m = l.match(RE.topic))) { topic = m[1]; return; }
      if ((m = l.match(RE.expl))) { if (questions.length) questions[questions.length - 1].expl = m[1]; return; }
      if (RE.task.test(l)) return;
      let t0 = null, t1 = null, text = l;
      if ((m = l.match(RE.time))) {
        t0 = toSec(m[1]); t1 = toSec(m[2]); text = m[3];
        if (isNaN(t0) || isNaN(t1) || t1 <= t0) { errors.push("Dòng " + (i + 1) + ": thời gian chưa đúng (ví dụ [0:01.20 - 0:04.80], số sau phải lớn hơn số trước)"); return; }
      } else if (/^\s*\[\s*\d/.test(l)) { errors.push("Dòng " + (i + 1) + ": khung thời gian viết chưa đúng (ví dụ [0:01.20 - 0:04.80])"); return; }
      text = text.trim();
      if (!text) { errors.push("Dòng " + (i + 1) + ": chưa có câu sau khung thời gian"); return; }
      if ((text.match(/\[\[/g) || []).length !== (text.match(/\]\]/g) || []).length) { errors.push("Dòng " + (i + 1) + ": thiếu dấu [[ hoặc ]]"); return; }
      let parts = markedParts(text), auto = false;
      if (!parts.some(p => p.k === "b")) { parts = autoParts(text); auto = true; }
      if (!parts.some(p => p.k === "b")) { errors.push("Dòng " + (i + 1) + ": câu ngắn quá, chưa tự chọn được từ để đục lỗ. Cô đánh dấu [[từ]] nhé"); return; }
      questions.push({ type: "dict", stem: "", audio, t0, t1, parts, auto, say: spoken(text), topic, expl: "" });
    });
    if (!questions.length && !errors.length && String(raw || "").trim()) errors.push("Chưa có câu nào");
    return { questions, errors };
  }

  /* ---------------------------------------------------------------
     2. CHẤM ĐIỂM
     --------------------------------------------------------------- */
  const blanks = q => q.parts.filter(p => p.k === "b");
  function init(q) { return { v: blanks(q).map(() => "") }; }
  function key(q, st) { st.v = blanks(q).map(b => b.answers[0]); }
  function grade(q, st) {
    const bs = blanks(q), v = st.v || [];
    const ctx = i => {
      let bi = -1, out = "";
      q.parts.forEach(p => { if (p.k === "t") out += p.s; else { bi++; out += bi === i ? "___" : p.answers[0]; } });
      out = out.replace(/\s+/g, " ").trim();
      return out.length > 88 ? out.slice(0, 88).replace(/\s\S*$/, "") + "…" : out;
    };
    const items = bs.map((b, i) => ({
      ok: !!v[i] && L.ansOk(withNumbers(b.answers), v[i]),
      label: "🎧 " + ctx(i) + " → " + b.answers[0],
      ans: v[i] ? String(v[i]) : "(bỏ trống)", key: b.answers.join(" / ")
    }));
    return { got: items.filter(x => x.ok).length, max: items.length, items };
  }

  /* ---------------------------------------------------------------
     3. PHÁT TỪNG CÂU (giữ nguyên giọng khi nghe chậm)
     --------------------------------------------------------------- */
  const local = {};                    // đường dẫn vừa tải lên → bản trên máy (để nghe ngay, chưa cần đợi GitHub Pages)
  const cache = {};
  let cur = null;
  const srcOf = p => local[p] || p;
  function getAudio(src) {
    let a = cache[src];
    if (!a) { a = new Audio(); a.preload = "auto"; a.src = src; cache[src] = a; }
    return a;
  }
  function stop() {
    if (!cur) return;
    const c = cur; cur = null;
    clearInterval(c.iv); clearTimeout(c.to);
    if (c.a) { try { c.a.pause(); c.a.muted = false; } catch (e) { } }
    if (c.tts) { try { speechSynthesis.cancel(); } catch (e) { } }
    if (c.btn) c.btn.classList.remove("on");
    if (c.onEnd) c.onEnd();
  }
  function ttsPlay(text, rate, me) {
    if (!window.speechSynthesis) { L.toast(STR[lang()].noaudio); stop(); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = 0.95 * rate;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); const v = vs.find(x => /en-(US|GB)/i.test(x.lang)) || vs[0]; if (v) u.voice = v;
    me.tts = true; u.onend = () => { if (cur === me) stop(); };
    speechSynthesis.speak(u);
  }
  /** phát đoạn [t0, t1] của src với tốc độ rate. Bấm lại đúng nút đang phát = dừng. */
  function play(seg, rate, btn, onEnd) {
    const same = cur && btn && cur.btn === btn; stop(); if (same) return;
    const me = { btn, onEnd }; cur = me;
    if (btn) btn.classList.add("on");
    if (!seg.audio) { ttsPlay(seg.say || "", rate, me); return; }
    const a = getAudio(srcOf(seg.audio)); me.a = a;
    const t0 = Math.max(0, seg.t0 || 0), t1 = seg.t1 == null ? null : seg.t1;
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) { }
    a.defaultPlaybackRate = rate; a.playbackRate = rate;
    let ready = false;
    const go = () => { if (cur !== me || ready) return; ready = true; a.muted = false; };
    const seek = () => { if (cur !== me) return; a.addEventListener("seeked", go, { once: true }); try { a.currentTime = t0; } catch (e) { } me.to = setTimeout(() => { if (Math.abs(a.currentTime - t0) < 0.4) go(); }, 700); };
    a.muted = true;                                         // tắt tiếng tới khi nhảy đúng chỗ (tránh nghe lọt đầu file)
    if (a.readyState >= 1) seek(); else a.addEventListener("loadedmetadata", seek, { once: true });
    const p = a.play();
    if (p && p.catch) p.catch(() => { if (cur === me) { stop(); L.toast(STR[lang()].noaudio); } });
    me.iv = setInterval(() => {
      if (cur !== me) return;
      a.playbackRate = rate;
      if (!ready) return;
      if ((t1 != null && a.currentTime >= t1) || a.ended) stop();
    }, 25);
  }

  /* ---------------------------------------------------------------
     4. GIAO DIỆN HỌC SINH (tiếng Anh, có nút đổi sang tiếng Việt)
     --------------------------------------------------------------- */
  const LANG_KEY = "lse_dict_lang";
  const lang = () => { try { return localStorage.getItem(LANG_KEY) === "vi" ? "vi" : "en"; } catch (e) { return "en"; } };
  function paintLang() {
    const lg = lang();
    document.querySelectorAll("[data-dspd]").forEach(b => { const s = SPEEDS[+b.getAttribute("data-dspd")]; b.lastChild.textContent = " " + s[lg]; });
    document.querySelectorAll("[data-dhint]").forEach(x => { x.textContent = STR[lg].hint; });
    document.querySelectorAll("[data-dlang]").forEach(x => { x.textContent = lg === "en" ? "VI" : "EN"; x.title = lg === "en" ? "Hiện tiếng Việt" : "Show English"; });
  }
  function speedBtns(seg) {
    const lg = lang();
    return SPEEDS.map((s, k) => {
      const b = h("button.dspd.s" + k, { type: "button", "data-dspd": String(k), title: "×" + s.r, onclick: e => play(seg, s.r, e.currentTarget) }, h("span.di", s.icon), " " + s[lg]);
      return b;
    });
  }
  function view(q, st, ctx, g) {
    const review = ctx.mode === "review", lg = lang();
    let bi = -1;
    const kids = q.parts.map(p => {
      if (p.k === "t") return document.createTextNode(p.s);
      bi++; const i = bi;
      const ok = review ? g.items[i].ok : null;
      const w = Math.max(84, Math.min(260, p.answers[0].length * 12 + 34));
      const inp = h("input.blank.dblank" + (review ? (ok ? ".k-right" : ".k-wrong") : ""), {
        type: "text", style: "width:" + w + "px", value: st.v[i] || "", disabled: review, autocomplete: "off", autocapitalize: "none", spellcheck: "false", autocorrect: "off",
        oninput: e => { st.v[i] = e.target.value; },
        onkeydown: e => { if (e.key !== "Enter") return; e.preventDefault(); const all = [...document.querySelectorAll("input.dblank:not([disabled])")]; const nx = all[all.indexOf(e.target) + 1]; if (nx) nx.focus(); else e.target.blur(); }
      });
      return h("span.fillbox", inp, review && ctx.showAns && !ok ? h("span.small", { style: "color:var(--good);font-weight:800" }, "→ " + p.answers[0]) : null);
    });
    return h("div.dict",
      h("div.drow", speedBtns(q), h("span.grow"),
        h("button.dlang", { type: "button", "data-dlang": "1", title: lg === "en" ? "Hiện tiếng Việt" : "Show English", onclick: () => { try { localStorage.setItem(LANG_KEY, lang() === "en" ? "vi" : "en"); } catch (e) { } paintLang(); } }, lg === "en" ? "VI" : "EN")),
      review ? null : h("div.dhint", { "data-dhint": "1" }, STR[lg].hint),
      h("div.dsent", kids));
  }

  /* ---------------------------------------------------------------
     5. TỰ CẮT CÂU: tìm chỗ ngắt nghỉ trong file nghe rồi ghép với từng câu của lời bài nghe
     --------------------------------------------------------------- */
  /** tách lời bài nghe thành câu. perLine = mỗi dòng là một câu (không tách thêm) */
  function splitTranscript(text, perLine) {
    const out = [];
    String(text || "").replace(/\r/g, "").split("\n").forEach(line => {
      const l = line.replace(/\s+/g, " ").trim();
      if (!l) return;
      if (perLine) { out.push(l); return; }
      const lab = (l.match(SPEAKER) || [""])[0];
      const body = l.slice(lab.length);
      /* tách sau . ! ? (không tách sau Mr. Mrs. Dr. a.m. p.m. hay số thập phân) */
      const sents = []; let start = 0;
      const re = /[.!?]+["'”’)]*\s+(?=["'“‘(]?[A-Z0-9])/g; let m;
      while ((m = re.exec(body))) {
        const before = body.slice(Math.max(0, m.index - 4), m.index + 1);
        if (/\b(Mr|Mrs|Ms|Dr|St|Jr|Sr|vs|etc)\.$/i.test(before) || /\b[ap]\.m\.$/i.test(body.slice(Math.max(0, m.index - 3), m.index + 1))) continue;
        sents.push(body.slice(start, m.index + m[0].length).trim()); start = m.index + m[0].length;
      }
      if (start < body.length) sents.push(body.slice(start).trim());
      /* câu quá ngắn (1–2 từ, ví dụ "Yes." "Hi, Mai.") gộp vào câu sau cho dễ nghe */
      const merged = [];
      sents.forEach(s => { const prev = merged[merged.length - 1]; if (prev != null && spoken(prev).split(/\s+/).filter(Boolean).length < 3) merged[merged.length - 1] = prev + " " + s; else merged.push(s); });
      if (merged.length > 1 && spoken(merged[merged.length - 1]).split(/\s+/).length < 3) { const last = merged.pop(); merged[merged.length - 1] += " " + last; }
      merged.forEach((s, k) => out.push(k === 0 ? lab + s : s));
    });
    return out;
  }
  const weightOf = s => Math.max(3, spoken(s).replace(/[^A-Za-z0-9]/g, "").length);

  /** năng lượng theo từng khung 10 ms (dB). ch: mảng các kênh (Float32Array) */
  function analyze(chans, sr) {
    const hop = Math.max(1, Math.round(sr * 0.01)), win = hop * 2, len = chans[0].length;
    const n = Math.max(1, Math.floor(Math.max(0, len - win) / hop) + 1), db = new Float32Array(n);
    for (let f = 0; f < n; f++) {
      let s = 0; const a = f * hop, b = Math.min(len, a + win);
      for (const ch of chans) for (let i = a; i < b; i++) s += ch[i] * ch[i];
      db[f] = 10 * Math.log10(s / Math.max(1, (b - a) * chans.length) + 1e-10);
    }
    const sm = new Float32Array(n);                         // làm mượt 30 ms
    for (let f = 0; f < n; f++) { let s = 0, c = 0; for (let k = f - 1; k <= f + 1; k++) if (k >= 0 && k < n) { s += db[k]; c++; } sm[f] = s / c; }
    return { step: hop / sr, db: sm, dur: len / sr };
  }
  const pct = (arr, p) => { const a = Array.from(arr).sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.max(0, Math.floor(p * (a.length - 1))))]; };

  /** các chỗ lặng (pause) và chỗ âm nhỏ nhất (dip) */
  function findPauses(an) {
    const { db, step } = an, n = db.length;
    /* bỏ các khung im lặng tuyệt đối (số 0) khi ước lượng tiếng nền */
    const live = Array.from(db).filter(x => x > -95);
    const lo = live.length > 20 ? pct(live, 0.08) : pct(db, 0.05), hi = pct(db, 0.95);
    const thr = Math.max(lo + 5, Math.min(lo + 0.35 * (hi - lo), hi - 12));
    let s0 = 0, s1 = n - 1;
    while (s0 < n && db[s0] < thr) s0++;
    while (s1 > 0 && db[s1] < thr) s1--;
    if (s0 >= s1) return { thr, s0: 0, s1: an.dur, pauses: [] };
    const pauses = []; let i = s0;
    while (i <= s1) {
      if (db[i] < thr) {
        let j = i; let sum = 0; while (j <= s1 && db[j] < thr) { sum += thr - db[j]; j++; }
        const len = j - i;
        if (len * step >= 0.07) pauses.push({ s: i * step, e: j * step, dur: len * step, depth: sum / len, str: 1 });
        i = j;
      } else i++;
    }
    /* chỗ âm nhỏ nhất giữa các âm (dự phòng khi người đọc nói liền, không ngắt) */
    const W = Math.round(0.12 / step), gap = Math.round(0.25 / step); let lastDip = -1e9;
    for (let f = s0 + W; f < s1 - W; f++) {
      if (db[f] >= thr + 0.5 * (hi - thr)) continue;
      let isMin = true; for (let k = f - W; k <= f + W; k++) if (db[k] < db[f]) { isMin = false; break; }
      if (!isMin || f - lastDip < gap) continue;
      const t = f * step; if (pauses.some(p => t >= p.s - 0.05 && t <= p.e + 0.05)) continue;
      pauses.push({ s: t, e: t, dur: 0, depth: 0, str: 0 }); lastDip = f;
    }
    pauses.sort((a, b) => a.s - b.s);
    return { thr, s0: s0 * step, s1: (s1 + 1) * step, pauses };
  }

  /** ghép N câu với các chỗ ngắt: quy hoạch động, mỗi câu dài tỉ lệ với số chữ; chỗ ngắt càng dài càng được ưu tiên */
  function align(sentences, an, pz) {
    const N = sentences.length; if (!N) return [];
    pz = pz || findPauses(an);
    const { s0, s1 } = pz, span = Math.max(0.5, s1 - s0);
    const W = sentences.map(weightOf), sumW = W.reduce((a, b) => a + b, 0);
    const V0 = { s: s0, e: s0, dur: 0, str: 0, v: 1 }, V1 = { s: s1, e: s1, dur: 0, str: 0, v: 1 };
    const C = [V0].concat(pz.pauses.filter(p => p.s > s0 + 0.05 && p.e < s1 - 0.05)).concat([V1]);
    const M = C.length, last = M - 1;
    const ALPHA = 0.05, BETA = 1.3, OVER = 0.35;
    const reward = p => BETA * Math.min(p.dur, 1.6) + 0.02 * Math.min(p.depth || 0, 20);
    if (N === 1) return [pad(V0, V1, an)];
    let rho = Math.max(0.02, (span - (N - 1) * 0.5) / sumW), best = null;
    for (let iter = 0; iter < 3; iter++) {
      const segCost = (k, a, b) => { const d = b - a; if (d <= 0.12) return Infinity; const ex = rho * W[k] + OVER; const r = Math.log(d / ex); return r * r * (1 + Math.min(1, W[k] / 40)); };
      /* dp[k][j]: câu k kết thúc ở chỗ ngắt j */
      const dp = [], bk = [];
      /* bắt đầu: V0 hoặc bỏ qua phần đầu (lời giới thiệu bài, nhạc) tới một chỗ ngắt */
      let start = new Float64Array(M).fill(Infinity);
      for (let j = 0; j < last; j++) { const p = C[j]; if (j === 0) start[j] = 0; else if (p.str > 0 && p.e - s0 < 0.45 * span) start[j] = ALPHA * (p.e - s0); }
      let prev = start;
      for (let k = 0; k < N; k++) {
        const curr = new Float64Array(M).fill(Infinity), from = new Int32Array(M).fill(-1);
        const maxD = Math.max(8, rho * W[k] * 4 + 2);
        for (let j = 1; j < M; j++) {
          if (k < N - 1 && j === last) continue;
          const pj = C[j];
          const endCost = k === N - 1 ? (j === last ? 0 : (pj.str > 0 ? ALPHA * (s1 - pj.s) : Infinity)) : -reward(pj);
          if (endCost === Infinity) continue;
          for (let i = j - 1; i >= 0; i--) {
            if (prev[i] === Infinity) continue;
            const d = pj.s - C[i].e; if (d > maxD) break;
            const c = prev[i] + segCost(k, C[i].e, pj.s) + endCost;
            if (c < curr[j]) { curr[j] = c; from[j] = i; }
          }
        }
        dp.push(curr); bk.push(from); prev = curr;
      }
      let jEnd = -1, bestC = Infinity; for (let j = 0; j < M; j++) if (prev[j] < bestC) { bestC = prev[j]; jEnd = j; }
      if (jEnd < 0) break;
      const ends = new Array(N); let j = jEnd;
      for (let k = N - 1; k >= 0; k--) { ends[k] = j; j = bk[k][j]; }
      const starts = [j].concat(ends.slice(0, -1));
      best = starts.map((a, k) => [a, ends[k]]);
      const durs = best.map(([a, b]) => C[b].s - C[a].e);
      const nr = durs.reduce((a, d, k) => a + Math.max(0.05, d - OVER), 0) / sumW;
      if (Math.abs(nr - rho) / rho < 0.02) { rho = nr; break; }
      rho = nr;
    }
    if (!best) {                                         // không ghép được: chia đều theo số chữ
      let t = s0; return W.map(w => { const d = span * w / sumW; const seg = { t0: t, t1: t + d }; t += d; return seg; });
    }
    return best.map(([a, b]) => pad(C[a], C[b], an));
  }
  function pad(A, B, an) {
    const t0 = A.v ? Math.max(0, A.s - 0.15) : Math.max(A.s, A.e - 0.12);
    const t1 = B.v ? Math.min(an.dur, B.s + 0.3) : Math.min(B.e, B.s + 0.25);
    return { t0: Math.round(t0 * 100) / 100, t1: Math.round(Math.max(t1, t0 + 0.2) * 100) / 100 };
  }
  /** đỉnh sóng âm để vẽ (bins cột) */
  function peaks(chans, bins) {
    const len = chans[0].length, out = new Float32Array(bins), per = Math.max(1, Math.floor(len / bins));
    for (let b = 0; b < bins; b++) { let m = 0; const a = b * per, e = Math.min(len, a + per); for (const ch of chans) for (let i = a; i < e; i += 4) { const v = Math.abs(ch[i]); if (v > m) m = v; } out[b] = m; }
    return out;
  }
  /** dựng lại cú pháp từ danh sách câu đã cắt */
  function buildRaw(audio, segs) {
    return (audio ? "AUDIO: " + audio + "\n" : "") + segs.map(s => "[" + fmt(s.t0) + " - " + fmt(s.t1) + "] " + s.text.trim()).join("\n");
  }

  async function decodeFile(buf) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error("Trình duyệt này chưa đọc được file âm thanh. Cô dùng Chrome hoặc Edge trên máy tính nhé.");
    const ac = new AC();
    try {
      const ab = await new Promise((res, rej) => { const p = ac.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
      const chans = []; for (let c = 0; c < Math.min(2, ab.numberOfChannels); c++) chans.push(ab.getChannelData(c));
      return { chans, sr: ab.sampleRate, dur: ab.duration };
    } finally { try { ac.close(); } catch (e) { } }
  }

  /* ---------------------------------------------------------------
     6. CÔNG CỤ CỦA CÔ: tải file nghe + dán lời → tự cắt → chỉnh → lưu
     opts = { raw, upload: async(File) => đường dẫn | null, onSave(raw), onChange(raw), inline: true }
     --------------------------------------------------------------- */
  function cutTool(opts) {
    opts = opts || {};
    const S = { file: null, src: "", path: "", an: null, pz: null, pk: null, transcript: "", perLine: false, segs: [], busy: false, sel: -1, err: "" };
    /* mở lại bài đã có: lấy lại file nghe + các câu */
    (function restore() {
      const ls = String(opts.raw || "").replace(/\r/g, "").split("\n"); let m;
      ls.forEach(l => {
        if ((m = l.match(RE.audio))) { if (!S.path) { S.path = m[1].trim(); S.src = srcOf(S.path); } return; }
        if ((m = l.match(RE.time))) S.segs.push({ t0: toSec(m[1]), t1: toSec(m[2]), text: m[3].trim() });
      });
      S.transcript = S.segs.map(s => s.text).join("\n"); if (S.segs.length) S.perLine = true;
    })();
    const root = h("div.dcut");
    const msg = h("div");
    const say = (t, bad) => { msg.innerHTML = ""; if (t) msg.append(h(bad ? "div.err" : "div.hint", { style: "margin-top:8px" }, t)); };
    const changed = () => { if (opts.onChange) opts.onChange(currentRaw()); };
    const currentRaw = () => buildRaw(S.path || S.src, S.segs);

    async function loadWave(bufP) {
      try {
        const buf = await bufP;
        const d = await decodeFile(buf);
        S.an = analyze(d.chans, d.sr); S.pz = findPauses(S.an); S.pk = peaks(d.chans, 1600);
        return true;
      } catch (e) { S.an = null; say("Chưa đọc được file nghe này: " + (e.message || e) + ". Cô thử file MP3 khác nhé.", true); return false; }
    }
    if (S.src && S.segs.length) {                       // bài cũ: vẽ lại sóng âm (không bắt buộc)
      loadWave(fetch(S.src).then(r => { if (!r.ok) throw new Error("file chưa có trên web (đợi 1–3 phút sau khi lưu)"); return r.arrayBuffer(); })).then(() => draw());
    }

    const fileIn = h("input", { type: "file", accept: "audio/*,.mp3,.m4a,.wav,.ogg", class: "hidden", onchange: async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      if (f.size > 40 * 1024 * 1024) { say("File lớn quá (" + Math.round(f.size / 1048576) + " MB). Cô dùng file MP3 dưới 40 MB nhé (cắt bớt hoặc nén lại).", true); return; }
      S.file = f; S.path = ""; if (S.src && S.src.startsWith("blob:")) URL.revokeObjectURL(S.src);
      S.src = URL.createObjectURL(f); S.an = null; S.busy = true; draw();
      await loadWave(f.arrayBuffer()); S.busy = false;
      if (S.an && S.segs.length && S.transcript.trim()) say("Đã đổi file nghe. Bấm ✂️ Tự cắt câu để cắt lại theo file mới.");
      draw();
    } });
    const ta = h("textarea", { style: "min-height:150px;font-family:var(--bfont)", placeholder: "Dán lời bài nghe (tapescript) vào đây. Ví dụ:\nMai: Hi, Nam. Where are you going?\nNam: I'm going to the [[library]].\n\nMuốn tự chọn từ đục lỗ thì bọc từ đó bằng [[ ]] (hoặc bấm vào từ sau khi cắt). Câu nào không đánh dấu thì hệ thống tự chọn.", oninput: e => { S.transcript = e.target.value; } }, S.transcript);
    const perLine = h("input", { type: "checkbox", style: "width:20px;height:20px", checked: S.perLine, onchange: e => { S.perLine = e.target.checked; } });

    async function runCut() {
      say("");
      if (!S.src) { say("Cô chọn file nghe trước nhé.", true); return; }
      const sents = splitTranscript(S.transcript, S.perLine);
      if (!sents.length) { say("Cô dán lời bài nghe vào ô bên trên nhé.", true); return; }
      if (!S.an) { S.busy = true; draw(); await loadWave(fetch(S.src).then(r => r.arrayBuffer())); S.busy = false; if (!S.an) { draw(); return; } }
      const segs = align(sents, S.an, S.pz);
      S.segs = sents.map((t, i) => ({ t0: segs[i].t0, t1: segs[i].t1, text: t }));
      S.sel = -1; changed(); draw();
      say("Đã cắt thành " + S.segs.length + " câu. Cô bấm ▶ nghe thử vài câu; câu nào lệch thì kéo vạch trên sóng âm hoặc bấm −/+ để chỉnh.");
    }

    /* sóng âm: kéo vạch đầu/cuối câu để chỉnh, bấm vào một câu để nghe */
    const cv = h("canvas.dwave", { height: 96 });
    function paintWave() {
      const W = cv.clientWidth || 800, H = 96, dpr = window.devicePixelRatio || 1;
      cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
      const dur = S.an ? S.an.dur : Math.max(1, ...S.segs.map(s => s.t1)) ;
      const X = t => t / dur * W;
      S.segs.forEach((s, i) => { g.fillStyle = i === S.sel ? "rgba(255,196,90,.45)" : (i % 2 ? "rgba(155,224,196,.35)" : "rgba(185,168,240,.32)"); g.fillRect(X(s.t0), 0, Math.max(1, X(s.t1) - X(s.t0)), H); });
      if (S.pk) { g.fillStyle = "#7B61D1"; const n = S.pk.length; for (let x = 0; x < W; x++) { const v = S.pk[Math.min(n - 1, Math.floor(x / W * n))]; const hh = Math.max(1, v * (H - 8)); g.fillRect(x, (H - hh) / 2, 1, hh); } }
      else { g.fillStyle = "#999"; g.font = "13px sans-serif"; g.fillText(S.busy ? "Đang đọc file nghe…" : "(chưa vẽ được sóng âm, vẫn chỉnh bằng nút −/+ được)", 8, 50); }
      S.segs.forEach((s, i) => {
        g.fillStyle = "#E0567A"; g.fillRect(X(s.t0), 0, 2, H); g.fillStyle = "#3BA776"; g.fillRect(X(s.t1) - 2, 0, 2, H);
        g.fillStyle = "#333"; g.font = "bold 11px sans-serif"; g.fillText(String(i + 1), X(s.t0) + 4, 12);
      });
      if (playPos != null) { g.fillStyle = "#222"; g.fillRect(X(playPos), 0, 1.5, H); }
    }
    let playPos = null, posTimer = null;
    const trackPos = () => { clearInterval(posTimer); posTimer = setInterval(() => { if (!cur || !cur.a) { playPos = null; clearInterval(posTimer); if (cv.isConnected) paintWave(); return; } playPos = cur.a.currentTime; if (cv.isConnected) paintWave(); else clearInterval(posTimer); }, 60); };
    const seg = i => ({ audio: S.src, t0: S.segs[i].t0, t1: S.segs[i].t1, say: spoken(S.segs[i].text) });
    const playSeg = (i, btn, rate) => { S.sel = i; play(seg(i), rate || 1, btn, () => { playPos = null; if (cv.isConnected) paintWave(); }); trackPos(); paintWave(); };
    (function waveEvents() {
      let drag = null;
      const tAt = ev => { const r = cv.getBoundingClientRect(); const dur = S.an ? S.an.dur : Math.max(1, ...S.segs.map(s => s.t1)); return Math.max(0, Math.min(dur, (ev.clientX - r.left) / r.width * dur)); };
      const pxPerSec = () => cv.getBoundingClientRect().width / (S.an ? S.an.dur : Math.max(1, ...S.segs.map(s => s.t1)));
      cv.addEventListener("pointerdown", ev => {
        if (!S.segs.length) return;
        const t = tAt(ev), tol = 7 / pxPerSec(); let bestD = tol, hit = null;
        S.segs.forEach((s, i) => { ["t0", "t1"].forEach(k => { const d = Math.abs(s[k] - t); if (d < bestD) { bestD = d; hit = { i, k }; } }); });
        if (hit) { drag = hit; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
        const i = S.segs.findIndex(s => t >= s.t0 && t <= s.t1); if (i >= 0) { playSeg(i, null); drawList(); }
      });
      cv.addEventListener("pointermove", ev => {
        if (!drag) { if (!S.segs.length) return; const t = tAt(ev), tol = 7 / pxPerSec(); cv.style.cursor = S.segs.some(s => Math.abs(s.t0 - t) < tol || Math.abs(s.t1 - t) < tol) ? "ew-resize" : "pointer"; return; }
        const s = S.segs[drag.i]; let t = Math.round(tAt(ev) * 100) / 100;
        if (drag.k === "t0") t = Math.min(t, s.t1 - 0.2); else t = Math.max(t, s.t0 + 0.2);
        s[drag.k] = t; S.sel = drag.i; paintWave();
      });
      const up = () => { if (!drag) return; drag = null; changed(); drawList(); };
      cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    })();

    /* danh sách câu: nghe, chỉnh giờ, bấm từ để đục lỗ */
    const list = h("div.dlist");
    function toggleWord(s, k) {
      /* bấm từ thứ k (tính trên câu đã bỏ [[ ]]) → bật/tắt [[ ]] quanh từ đó */
      const raw = s.text; const toks = []; let m; const re = /\[\[(.+?)\]\]|[A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z0-9]+/g;
      while ((m = re.exec(raw))) toks.push({ i: m.index, len: m[0].length, mark: !!m[1], w: m[1] || m[0] });
      const t = toks[k]; if (!t) return;
      s.text = raw.slice(0, t.i) + (t.mark ? t.w : "[[" + t.w + "]]") + raw.slice(t.i + t.len);
      changed(); drawList(); paintWave();
    }
    function wordChips(s) {
      const raw = s.text, out = []; let m, at = 0, k = 0; const re = /\[\[(.+?)\]\]|[A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z0-9]+/g;
      const hasMark = /\[\[/.test(raw);
      const autoSet = new Set(); if (!hasMark) autoParts(raw).filter(p => p.k === "b").forEach(p => autoSet.add(p.answers[0]));
      while ((m = re.exec(raw))) {
        if (m.index > at) out.push(document.createTextNode(raw.slice(at, m.index)));
        const idx = k++, w = m[1] || m[0], auto = !m[1] && autoSet.has(w);
        if (auto) autoSet.delete(w);
        out.push(h("span.dw" + (m[1] ? ".mk" : auto ? ".au" : ""), { title: m[1] ? "Bấm để bỏ đục lỗ" : auto ? "Hệ thống tự chọn từ này (bấm từ khác để tự chọn)" : "Bấm để đục lỗ từ này", onclick: () => toggleWord(s, idx) }, m[1] ? w.split("/")[0] : w));
        at = re.lastIndex;
      }
      if (at < raw.length) out.push(document.createTextNode(raw.slice(at)));
      return out;
    }
    const nudge = (s, k, d) => { s[k] = Math.round(Math.max(0, s[k] + d) * 100) / 100; if (s.t1 - s.t0 < 0.2) { if (k === "t0") s.t0 = s.t1 - 0.2; else s.t1 = s.t0 + 0.2; } changed(); drawList(); paintWave(); };
    function drawList() {
      list.innerHTML = "";
      S.segs.forEach((s, i) => {
        const tm = (k, label) => h("span.dtm", h("span.small.muted", label + " "),
          h("button.btn.sm.ghost", { type: "button", title: "Sớm hơn 0,1 giây", onclick: () => nudge(s, k, -0.1) }, "−"),
          h("b", fmt(s[k])),
          h("button.btn.sm.ghost", { type: "button", title: "Muộn hơn 0,1 giây", onclick: () => nudge(s, k, 0.1) }, "+"));
        list.append(h("div.drowc" + (i === S.sel ? ".sel" : ""),
          h("div.row", { style: "gap:6px;align-items:center" }, h("span.pill", String(i + 1)),
            h("button.btn.sm.sky", { type: "button", title: "Nghe câu này", onclick: e => { playSeg(i, e.currentTarget); drawList(); } }, "▶"),
            h("button.btn.sm.ghost", { type: "button", title: "Nghe chậm (×0.6)", onclick: e => playSeg(i, e.currentTarget, 0.6) }, "🐢"),
            tm("t0", "Đầu"), tm("t1", "Cuối"), h("span.grow"),
            h("button.btn.sm.ghost", { type: "button", title: "Xoá câu này", onclick: () => { S.segs.splice(i, 1); changed(); drawList(); paintWave(); } }, "✕")),
          h("div.dwords", wordChips(s))));
      });
    }

    async function save() {
      if (!S.segs.length) { say("Cô bấm ✂️ Tự cắt câu trước nhé.", true); return; }
      const bad = S.segs.findIndex(s => !parse("[" + fmt(s.t0) + " - " + fmt(s.t1) + "] " + s.text).questions.length);
      if (bad >= 0) { say("Câu " + (bad + 1) + " chưa có từ để đục lỗ. Cô bấm vào một từ của câu đó nhé.", true); return; }
      if (S.file && !S.path) {
        if (opts.upload) {
          saveBtn.disabled = true; saveBtn.textContent = "Đang tải file nghe lên…";
          try { S.path = await opts.upload(S.file); local[S.path] = S.src; }
          catch (e) { saveBtn.disabled = false; saveBtn.textContent = "💾 Lưu vào bài"; say(e.message || String(e), true); return; }
        } else S.path = S.src;
      }
      saveBtn.disabled = false; saveBtn.textContent = "💾 Lưu vào bài";
      if (opts.onSave) opts.onSave(currentRaw());
    }
    const saveBtn = h("button.btn.mint", { type: "button", onclick: save }, opts.saveLabel || "💾 Lưu vào bài");

    function draw() {
      root.innerHTML = "";
      const name = S.file ? S.file.name : S.path ? S.path.split("/").pop() : "";
      root.append(
        h("div.dstep", h("b", "1. File nghe "), h("span.small.muted", "(MP3 của giáo trình, dưới 40 MB)")),
        h("div.row", { style: "gap:8px;align-items:center" }, fileIn, h("button.btn.sm.sky", { type: "button", onclick: () => fileIn.click() }, name ? "Đổi file" : "📂 Chọn file nghe"), name ? h("span.pill.mint", "🎵 " + name) : h("span.small.muted", "Chưa chọn file"), S.busy ? h("span.small", h("span.spinner"), " Đang đọc file…") : null),
        h("div.dstep", { style: "margin-top:12px" }, h("b", "2. Lời bài nghe "), h("span.small.muted", "(dán nguyên tapescript; dòng tiêu đề như \"Track 12\" thì xoá đi)")),
        ta,
        h("label.row", { style: "gap:8px;cursor:pointer;margin-top:6px" }, perLine, h("span.small", "Mỗi dòng đã là một câu (không tự tách câu)")),
        h("div.row", { style: "margin-top:10px;gap:8px" }, h("button.btn", { type: "button", disabled: S.busy, onclick: runCut }, S.segs.length ? "✂️ Cắt lại từ đầu" : "✂️ Tự cắt câu")),
        msg,
        S.segs.length ? h("div", { style: "margin-top:14px" },
          h("div.dstep", h("b", "3. Nghe thử và chỉnh "), h("span.small.muted", "Kéo vạch hồng (đầu câu) / xanh (cuối câu) trên sóng âm. Bấm vào từ để đục lỗ (tím) hoặc bỏ; từ vàng là từ hệ thống tự chọn.")),
          cv, list,
          h("div.row", { style: "margin-top:12px;gap:8px" }, saveBtn, opts.extra ? opts.extra() : null)) : null);
      if (S.segs.length) { drawList(); requestAnimationFrame(paintWave); }
    }
    draw();
    root.getRaw = currentRaw;
    return root;
  }

  /** mở công cụ trong hộp thoại (dùng ở trang soạn bài tập) */
  function openCutTool(opts) {
    L.modal(close => h("div",
      h("div.row", h("h3", { style: "margin:0" }, "🎧 Nghe chép chính tả: tải file nghe và cắt câu"), h("span.grow"), h("button.btn.sm.ghost", { onclick: () => { stop(); close(); } }, "Đóng")),
      h("p.small.muted", { style: "margin:6px 0 10px" }, "Hệ thống tìm chỗ người đọc ngắt nghỉ để cắt từng câu theo lời cô dán. Cô nghe thử và chỉnh lại nếu lệch."),
      cutTool(Object.assign({}, opts, { onSave: raw => { stop(); close(); opts.onSave && opts.onSave(raw); } }))), { wide: true, sticky: true });
  }

  /* ---------------------------------------------------------------
     7. NỐI VÀO BỘ MÁY BÀI TẬP (L.gx)
     --------------------------------------------------------------- */
  const TYPE = {
    id: "dict", label: "Nghe chép chính tả", emoji: "🎧", color: "sky",
    rule: "Cách nhanh nhất: bấm nút 🎧 Tải file nghe & tự cắt câu ngay trên ô nội dung, chọn file MP3, dán lời bài nghe, hệ thống tự cắt từng câu. " +
      "Cú pháp: dòng AUDIO: đường-dẫn-file-nghe, rồi mỗi câu một dòng dạng [phút:giây - phút:giây] câu. Từ cần đục lỗ bọc trong [[ ]] (nhiều đáp án chấp nhận ngăn bằng /). " +
      "Câu không có [[ ]] thì hệ thống tự chọn từ (1 từ, câu dài từ 12 từ thì 2 từ). Không có dòng AUDIO thì máy tự đọc câu bằng giọng đọc của trình duyệt. " +
      "Học sinh có 3 nút nghe: Normal (×1), Medium (×0.8), Slow (×0.6). Chấm không phân biệt hoa thường, bỏ dấu câu; đáp án là số thì gõ chữ hay số đều được.",
    sample: "[0:00.00 - 0:03.00] Hello, my name is Mai and I live in a small [[village]].\n[0:03.00 - 0:06.00] Every morning I [[ride]] my bike to school.\n[0:06.00 - 0:09.00] My favourite subject is [[science]] because I love experiments."
  };
  function attach() {
    const gx = L.gx; if (!gx || gx.__dict) return !!gx;
    gx.TYPES.push(TYPE); gx.VIEW.dict = view;
    const { parse: p0, init: i0, key: k0, grade: g0, has: h0, hasQ: q0 } = gx;
    gx.parse = (t, raw) => t === "dict" ? parse(raw) : p0(t, raw);
    gx.init = q => q.type === "dict" ? init(q) : i0(q);
    gx.key = (q, st) => q.type === "dict" ? key(q, st) : k0(q, st);
    gx.grade = (q, st) => q.type === "dict" ? grade(q, st) : g0(q, st);
    gx.has = t => t === "dict" || h0(t);
    gx.hasQ = t => t === "dict" || q0(t);
    gx.__dict = true;
    return true;
  }
  attach();

  L.dict = { TYPE, SPEEDS, parse, autoParts, splitTranscript, analyze, findPauses, align, buildRaw, fmt, toSec, grade, init, key, view, play, stop, local, cutTool, openCutTool, withNumbers, attach };
})(window.LSE);
