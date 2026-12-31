/* Khu giáo viên › 🀄 Tự học tiếng Trung › Bài 1 · Ngữ âm
   Trang học riêng cho người mới bắt đầu:
     Học bài:  ① bảng thanh mẫu bấm được (giọng thầy) → ② luyện từng âm, thu âm, nộp Gemini nhận xét từng âm → ③ từ mở rộng và câu.
     Luyện tập: Trung → Việt, Việt → Trung, nghe chọn từ, chọn pinyin đúng, gõ pinyin, nghe đoán thanh mẫu, ghép cặp.
   Giọng thầy là chuẩn: mỗi file nhóm ("B,P,M, F.aac") được tự cắt thành từng âm theo khoảng lặng. */
(function (L) {
  "use strict";
  const { h, toast, shuffle } = L;
  const Z = L.zh;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- dữ liệu thanh mẫu ---------- */
  const S = (i, hz, py, clip, like, tip, mix, asp) => ({ i, hz, py, clip, like, tip, mix: mix || [], asp: !!asp });
  const SOUNDS = [
    S("b", "玻", "bō", "bpmf", "gần “p” tiếng Việt (như “pin”), không phải “b”", "Hai môi khép lại rồi mở ra nhẹ, không phụt hơi.", ["p"]),
    S("p", "坡", "pō", "bpmf", "như b nhưng phụt mạnh một luồng hơi", "Hai môi khép, mở ra thật dứt khoát cho hơi bật mạnh ra ngoài.", ["b"], 1),
    S("m", "摸", "mō", "bpmf", "giống “m” tiếng Việt", "Hai môi khép, hơi đi qua mũi.", []),
    S("f", "佛", "fó", "bpmf", "giống “ph” tiếng Việt", "Răng trên chạm nhẹ môi dưới, thổi hơi qua khe.", []),
    S("d", "得", "dé", "dtnl", "gần “t” tiếng Việt, không phải “đ”", "Đầu lưỡi chạm lợi sau răng cửa trên, bật ra nhẹ, không phụt hơi.", ["t"]),
    S("t", "特", "tè", "dtnl", "gần “th” tiếng Việt", "Đầu lưỡi đặt như d, bật ra kèm luồng hơi mạnh.", ["d"], 1),
    S("n", "讷", "nè", "dtnl", "giống “n” tiếng Việt", "Đầu lưỡi chạm lợi trên, hơi đi qua mũi.", ["l"]),
    S("l", "勒", "lè", "dtnl", "giống “l” tiếng Việt", "Đầu lưỡi chạm lợi trên, hơi đi ra hai bên lưỡi.", ["n"]),
    S("g", "哥", "gē", "gkh", "gần “c/k” tiếng Việt (như “ca”)", "Cuống lưỡi nâng lên chạm vòm miệng mềm rồi bật nhẹ, không phụt hơi.", ["k"]),
    S("k", "科", "kē", "gkh", "như g nhưng phụt mạnh hơi", "Lưỡi đặt như g, bật ra kèm luồng hơi mạnh.", ["g", "h"], 1),
    S("h", "喝", "hē", "gkh", "gần “kh” tiếng Việt nhưng nhẹ hơn", "Cuống lưỡi nâng gần vòm miệng mềm, để hơi cọ xát đi ra.", ["k"]),
    S("j", "鸡", "jī", "jqx", "gần “ch” tiếng Việt (như “chi”)", "Mặt lưỡi áp lên vòm miệng cứng, đầu lưỡi để sau răng dưới, không phụt hơi.", ["q", "zh", "z"]),
    S("q", "欺", "qī", "jqx", "như j nhưng phụt mạnh hơi", "Lưỡi đặt như j, bật ra kèm luồng hơi mạnh.", ["j", "ch", "c"], 1),
    S("x", "西", "xī", "jqx", "gần “x” tiếng Việt, môi kéo dẹt sang hai bên", "Mặt lưỡi sát vòm miệng cứng, để hơi xát ra như đang cười.", ["s", "sh"]),
    S("zh", "知", "zhī", "zhchsh", "gần “tr” khi uốn lưỡi; zhī nghe như “trư”", "Đầu lưỡi cong lên chạm vòm miệng cứng, bật ra nhẹ, không phụt hơi. Chữ i ở đây đọc như “ư”.", ["ch", "z", "j"]),
    S("ch", "吃", "chī", "zhchsh", "như zh nhưng phụt mạnh hơi", "Lưỡi cong như zh, bật ra kèm luồng hơi mạnh. i đọc như “ư”.", ["zh", "c", "q"], 1),
    S("sh", "诗", "shī", "zhchsh", "gần “s” uốn lưỡi tiếng Việt; shī nghe như “sư”", "Lưỡi cong lên gần vòm miệng, để hơi xát ra. i đọc như “ư”.", ["s", "x", "r"]),
    S("r", "日", "rì", "r", "gần “r” nhẹ, không rung đầu lưỡi", "Lưỡi cong như sh nhưng có tiếng rung trong cổ. i đọc như “ư”.", ["sh"]),
    S("z", "资", "zī", "zcs", "gần “ch” đọc với lưỡi thẳng, kiểu “tư” bật nhẹ", "Đầu lưỡi thẳng, chạm sau răng cửa, bật ra nhẹ, không phụt hơi. i đọc như “ư”.", ["c", "zh", "j"]),
    S("c", "刺", "cì", "zcs", "như z nhưng phụt mạnh hơi (giống “ts” bật hơi)", "Lưỡi đặt như z, bật ra kèm luồng hơi mạnh. i đọc như “ư”.", ["z", "ch", "q"], 1),
    S("s", "思", "sī", "zcs", "giống “x” tiếng Việt; sī nghe như “xư”", "Đầu lưỡi thẳng sau răng cửa, để hơi xát ra. i đọc như “ư”.", ["sh", "x"]),
    S("y", "衣", "yī", "yw", "đọc như “i”", "Môi dẹt, kéo nhẹ sang hai bên.", ["w"]),
    S("w", "乌", "wū", "yw", "đọc như “u”", "Môi tròn, chu ra phía trước.", ["y"])
  ];
  const BY = Object.fromEntries(SOUNDS.map(s => [s.i, s]));
  const ROWS = [
    { name: "Âm môi", how: "Dùng hai môi; riêng f là răng trên chạm môi dưới.", ii: ["b", "p", "m", "f"] },
    { name: "Âm đầu lưỡi", how: "Đầu lưỡi chạm phần lợi phía sau răng cửa trên.", ii: ["d", "t", "n", "l"] },
    { name: "Âm cuống lưỡi", how: "Phần cuống lưỡi nâng lên sát vòm miệng mềm.", ii: ["g", "k", "h"] },
    { name: "Âm mặt lưỡi", how: "Mặt lưỡi áp vòm miệng cứng, đầu lưỡi để sau răng dưới.", ii: ["j", "q", "x"] },
    { name: "Âm cong lưỡi", how: "Đầu lưỡi cong lên chạm vòm miệng cứng.", ii: ["zh", "ch", "sh", "r"] },
    { name: "Âm thẳng lưỡi", how: "Đầu lưỡi để thẳng, chạm sau răng cửa.", ii: ["z", "c", "s"] },
    { name: "Bán nguyên âm", how: "Đọc như nguyên âm i và u.", ii: ["y", "w"] }
  ];
  const TONES = [[1, "ā", "cao, đều, kéo ngang"], [2, "á", "đi lên, như dấu sắc"], [3, "ǎ", "xuống thấp rồi hơi lên"], [4, "à", "rơi mạnh từ cao xuống"], [0, "a", "thanh nhẹ: ngắn và nhẹ"]];

  /* ---------- giọng thầy: tìm file nhóm và cắt thành từng âm ---------- */
  /** tên file -> khoá nhóm: "zh, ch, sh.aac" -> "zhchsh", "Y,W.aac" -> "yw" */
  const fileKey = f => String(f.name || "").replace(/\.\w+$/, "").toLowerCase().replace(/[^a-zü]/g, "");
  /** file giọng thầy của một nhóm: ưu tiên file đúng tên trong thư mục, không phụ thuộc bài đã lưu kiểu cũ */
  function groupWord(l, key) {
    const w = l.words.find(w => w.key === key && w.clip && w.clip.f);
    const f = (l.files || []).find(f => f.kind !== "doc" && fileKey(f) === key);
    if (f && (!w || w.clip.f !== f.id)) return { key, clip: { f: f.id, s: 0, e: null } };
    return w || null;
  }
  const segCache = new Map();
  /** cắt file nhóm thành n đoạn theo khoảng lặng; trả [{s,e}] (giây trong file) */
  function splitVoiced(x, sr, n, off) {
    const fr = Math.round(sr / 100), N = Math.floor(x.length / fr), rms = [];
    for (let k = 0; k < N; k++) { let q = 0; for (let j = k * fr; j < (k + 1) * fr; j++) q += x[j] * x[j]; rms.push(Math.sqrt(q / fr)); }
    const mx = Math.max(0, ...rms); if (!mx) return null;
    const th = Math.max(0.008, mx * 0.1);
    let runs = [], a = -1;
    rms.forEach((r, k) => { if (r > th && a < 0) a = k; if ((r <= th || k === N - 1) && a >= 0) { runs.push([a, k]); a = -1; } });
    runs = runs.filter(([p, q]) => q - p >= 5);   // bỏ tiếng động ngắn hơn 50 ms
    const merged = []; runs.forEach(r => { const last = merged[merged.length - 1]; if (last && r[0] - last[1] < 12) last[1] = r[1]; else merged.push(r.slice()); });
    runs = merged;
    while (runs.length > n) { let bi = 0, bg = Infinity; for (let k = 0; k < runs.length - 1; k++) { const g = runs[k + 1][0] - runs[k][1]; if (g < bg) { bg = g; bi = k; } } runs.splice(bi, 2, [runs[bi][0], runs[bi + 1][1]]); }
    if (!runs.length) return null;
    while (runs.length < n) {   // ít đoạn hơn số âm: chia đôi đoạn dài nhất ở chỗ nhỏ tiếng nhất
      let bi = 0; runs.forEach((r, k) => { if (r[1] - r[0] > runs[bi][1] - runs[bi][0]) bi = k; });
      const [p, q] = runs[bi], lo = p + Math.round((q - p) * .3), hi = p + Math.round((q - p) * .7);
      let cut = Math.round((p + q) / 2); for (let k = lo; k < hi; k++) if (rms[k] < rms[cut]) cut = k;
      runs.splice(bi, 1, [p, cut], [cut, q]);
    }
    return runs.map(([p, q]) => ({ s: Math.max(0, off + p / 100 - 0.06), e: off + q / 100 + 0.12 }));
  }
  async function groupSegs(l, key) {
    const w = groupWord(l, key); if (!w) return null;
    const ck = key + "|" + w.clip.f + "|" + w.clip.s + "|" + w.clip.e;
    if (segCache.has(ck)) return segCache.get(ck);
    const p = (async () => {
      const buf = await Z.fileBuf(w.clip.f), r = Z.clipRange(w.clip, buf.duration);
      const n = SOUNDS.filter(s => s.clip === key).length;
      const x = await Z.toMono16k(buf, r.s, r.e);
      const segs = splitVoiced(x, 16000, n, r.s) || [{ s: r.s, e: r.e }];
      return { buf, segs: SOUNDS.filter(s => s.clip === key).map((s, k) => segs[Math.min(k, segs.length - 1)]) };
    })();
    segCache.set(ck, p); p.catch(() => segCache.delete(ck));
    return p;
  }
  /** đoạn giọng thầy của một thanh mẫu: {buf, s, e} hoặc null */
  async function soundClip(l, snd) {
    const g = await groupSegs(l, snd.clip); if (!g) return null;
    const k = SOUNDS.filter(s => s.clip === snd.clip).indexOf(snd), sg = g.segs[k];
    return { buf: g.buf, s: sg.s, e: Math.min(g.buf.duration, sg.e) };
  }
  async function playSound(l, snd) {
    try { const c = await soundClip(l, snd); if (c) return await Z.playBuf(c.buf, c.s, c.e); }
    catch (e) { console.warn(e); toast("Chưa phát được giọng thầy âm " + snd.i + ": " + e.message, 4000); }
    return Z.tts(snd.hz, 0.7);
  }
  async function playGroup(l, key) { const w = groupWord(l, key); if (w) return Z.playClip(w.clip).catch(e => toast(e.message, 3500)); }
  /** từ trùng chữ ví dụ của thanh mẫu (哥 = g) thì dùng luôn giọng thầy */
  const soundOfWord = w => SOUNDS.find(s => s.hz === w.hz);
  const making = new Map();
  const tagSrc = w => document.querySelectorAll('[data-src="' + w.id + '"]').forEach(e => e.textContent = "giọng Gemini");
  /** nhờ Gemini đọc một lần rồi lưu vào bài (chạy ngầm, không bắt chờ) */
  function makeVoice(l, w) {
    if (w.clip || w.ai || L.api.isDemo() || !Z.makeAiVoice) return Promise.resolve();
    if (!making.has(w)) making.set(w, Z.makeAiVoice(w).then(() => { Z.store.save(l).catch(() => {}); tagSrc(w); if (Z.fileBuf && w.ai) Z.fileBuf(w.ai).catch(() => {}); }).finally(() => making.delete(w)));
    return making.get(w);
  }
  let quotaOut = false;
  async function sayItem(l, w) {
    if (!w.clip) { const s = soundOfWord(w); if (s && groupWord(l, s.clip)) return playSound(l, s); }
    if (!w.clip && !w.ai) {   // thầy chưa ghi âm, Gemini chưa đọc: máy đọc ngay, Gemini đọc ngầm cho lần sau
      if (!quotaOut) makeVoice(l, w).catch(e => { if (/hết lượt|429|quota/i.test(e && e.message || "")) quotaOut = true; console.warn(e); });
      return Z.tts(w.hz || w.py, 0.8);
    }
    return Z.sayWord(w);
  }
  /** tạo sẵn giọng Gemini cho các từ thầy chưa ghi âm trong bảng đang mở (từng từ một, dừng khi lỗi) */
  const voicing = new WeakSet();
  async function voiceMissing(l, list, anchor) {
    if (L.api.isDemo() || !Z.makeAiVoice || quotaOut) return;
    for (const w of list) {
      if (anchor && !anchor.isConnected) return;
      if (w.clip || w.ai || voicing.has(w) || hasTeacher(l, w)) continue;
      voicing.add(w);
      const wo = Z.waitOn; Z.waitOn = () => { }; let p; try { p = makeVoice(l, w); } finally { Z.waitOn = wo; }
      try { await p; } catch (e) { if (/hết lượt|429|quota/i.test(e && e.message || "")) quotaOut = true; return; }
    }
  }
  const hasTeacher = (l, w) => !!(w.clip || (soundOfWord(w) && groupWord(l, soundOfWord(w).clip)));

  /** chưa có giọng thầy thì tự lấy từ thư mục Drive của bài (1 lần), rồi lưu */
  async function ensureTeacher(l, note) {
    const keys = [...new Set(SOUNDS.map(s => s.clip))];
    const drive = l.meta.drive || (Z.STARTER && Z.STARTER.meta.drive);
    if (keys.every(k => groupWord(l, k)) || L.api.isDemo() || !drive) return;
    note.innerHTML = ""; note.append(h("div.b1-note", h("span.spinner"), " Đang lấy giọng thầy từ thư mục Google Drive…"));
    try {
      const r = await L.api.call("zhImportDrive", { folder: drive });
      const have = new Set(l.files.map(f => f.name + "|" + f.size));
      (r.files || []).forEach(f => {
        if (have.has(f.name + "|" + f.size)) return;
        const audio = /^(audio|video)\//.test(f.mime) || /\.(m4a|mp3|aac|wav|ogg|amr|opus)$/i.test(f.name);
        l.files.push({ id: f.id, name: f.name, mime: f.mime, size: f.size, kind: audio ? "audio" : "doc" });
      });
      Z.autoByNameL(l);
      await Z.store.save(l);
      const got = keys.filter(k => groupWord(l, k)).length;
      note.innerHTML = "";
      if (got < keys.length) note.append(h("div.b1-note.warn", "Mới tìm thấy giọng thầy cho " + got + "/" + keys.length + " nhóm âm. Các âm còn lại tạm dùng máy đọc."));
      return true;
    } catch (e) {
      note.innerHTML = "";
      note.append(h("div.b1-note.warn", "Chưa lấy được giọng thầy từ Drive: " + e.message + " ", h("button.b1-link", { onclick: () => ensureTeacher(l, note).then(ok => ok && L.zh.go("l/" + encodeURIComponent(l.id))) }, "Thử lại")));
    }
  }

  /* ---------- thu âm + nộp Gemini nhận xét ---------- */
  const scoreTone = s => s >= 85 ? "good" : s >= 60 ? "mid" : "bad";
  const scoreWord = s => s >= 90 ? "Rất chuẩn" : s >= 75 ? "Tốt" : s >= 60 ? "Gần đúng" : "Cần luyện thêm";
  /** một dòng luyện: nghe thầy, thu âm, nghe lại, kết quả. t = {id, hz, py, vi, ref:()=>Promise<{buf,s,e}|null>, play:()=>void} */
  function practiceRow(l, t, head) {
    const st = { blob: null, url: null, mine: null, graded: false, busy: false, refP: null };
    const refReady = () => st.refP || (st.refP = Promise.resolve().then(() => Promise.race([t.ref(), new Promise(r => setTimeout(() => r(null), 15000))])).then(async c => c ? Z.trimSilence(await Z.toMono16k(c.buf, c.s, c.e)) : null).catch(() => { st.refP = null; return null; }));
    const res = h("div.b1-res"), recB = h("button.b1-btn.rec", { onclick: toggle }, "🎙 Thu âm"), meB = h("button.b1-btn.me", { disabled: true, onclick: playMine }, "▶ Nghe lại");
    const p = l.prog[t.id];
    const badge = h("span.b1-score" + (p && p.ps != null ? "." + scoreTone(p.pl) : ""), p && p.pl != null ? String(p.pl) : "");
    const star = Z.B1.starBtn && t.hz && t.vi && (/^(tr|sv)_/.test(t.id) || l.words.concat(l.sentences).some(w => w.id === t.id && !w.key)) ? Z.B1.starBtn(l, t) : null;   // ⭐ lưu từ khó để ôn trong Từ điển
    const sd = Z.B1.sandhi && t.py && !head.querySelector(".zh-sandhi") ? Z.B1.sandhi(t.py) : null;   // biến điệu: hiện cách đọc thật ngay dưới dòng
    if (sd) { const tgt = head.querySelector(".b1-wtxt, .b1-vpy") || head; tgt.append(h("small.zh-sandhi", "🔁 khi nói đọc: ", Z.tonePy(sd))); }
    const row = h("div.b1-row", h("div.b1-row-top", head, h("div.b1-acts", h("button.b1-btn.teach", { onclick: t.play }, "🔊 Nghe"), recB, meB), badge, star), res);
    /** nghe lại bản vừa thu: phát đúng file đã ghi (iPad phát ổn hơn), lỗi thì phát bằng Web Audio */
    async function playMine() {
      if (!st.mine) return;
      Z.stopAudio();
      if (st.url) {
        try { const a = new Audio(st.url); a.setAttribute("playsinline", ""); await a.play(); return; } catch (e) { }
      }
      try { await playF32(st.mine); } catch (e) { L.toast("Chưa phát lại được bản thu: " + e.message); }
    }
    /** khung sau khi thu: nghe lại / thu lại, rồi mới nộp */
    function takeBox(quiet) {
      return h("div.b1-take",
        h("span.b1-take-ok", quiet ? "Đã thu, nhưng tiếng hơi nhỏ" : "✓ Đã thu xong"),
        h("button.b1-btn.me", { onclick: playMine }, "▶ Nghe lại giọng mình"),
        h("button.b1-btn.rec", { onclick: toggle }, "🎙 Thu lại"),
        h("button.b1-btn.send", { onclick: gradeNow }, "📤 Nộp chấm"),
        h("span.b1-take-tip", quiet ? "Cô nghe lại thử; nếu nhỏ quá thì thu lại gần micro hơn, ổn rồi thì bấm Nộp chấm." : "Nghe lại thấy ổn thì bấm “Nộp chấm”, Gemini nhận xét ngay dưới dòng này. Chưa ổn thì thu lại, web chỉ giữ bản mới nhất."));
    }
    /** nộp riêng dòng này, xong cập nhật nút nộp chung của nhóm */
    async function gradeNow() {
      if (st.busy || !st.mine) return;
      try { await row._b1.grade(); } catch (e) { }
      row.dispatchEvent(new CustomEvent("b1rec", { bubbles: true }));
    }
    async function toggle() {
      if (st.busy) return;
      if (Z.recording()) { if (row._stop) row._stop(); return; }
      try {
        await Z.recStart(t.hz.length > 4 ? 10 : 5, () => row._stop && row._stop());
        recB.classList.add("on"); recB.textContent = "■ Dừng"; res.innerHTML = "";
        res.append(h("div.b1-msg.recing", h("span.b1-dot"), "Đang thu… đọc xong bấm ■ Dừng"));
        row._stop = async () => {
          row._stop = null; const blob = await Z.recStop(); recB.classList.remove("on"); recB.textContent = "🎙 Thu lại"; res.innerHTML = ""; if (!blob) return;
          try {
            const buf = await Z.decodeBlob(blob), x = Z.trimSilence(await Z.toMono16k(buf)), pk = Z.peak(x);
            if (pk < 0.006 || x.length < 16000 * 0.15) { res.append(h("div.b1-msg.bad", "Chưa nghe thấy tiếng. Cô nói to và gần micro hơn rồi bấm 🎙 Thu lại nhé.")); return; }
            if (pk < 0.3) { const g = Math.min(8, 0.6 / pk); for (let i = 0; i < x.length; i++) x[i] *= g; }   // tiếng nhỏ: tăng âm lượng để Gemini nghe rõ
            if (st.url) try { URL.revokeObjectURL(st.url); } catch (e) { }
            st.blob = blob; st.url = null; try { st.url = URL.createObjectURL(blob); } catch (e) { }
            st.mine = x; refReady(); st.graded = false; meB.disabled = false; row.classList.add("ready");
            res.append(takeBox(pk < 0.03));
            row.dispatchEvent(new CustomEvent("b1rec", { bubbles: true }));
          } catch (e) { res.append(h("div.b1-msg.bad", e.message)); }
        };
      } catch (e) { res.innerHTML = ""; res.append(h("div.b1-msg.bad.mic", "🎙 " + e.message)); }
    }
    row._b1 = {
      ready: () => !!st.mine && !st.graded,
      async grade() {
        st.busy = true; recB.disabled = true; res.innerHTML = ""; res.append(h("div.b1-msg", h("span.spinner"), " Gemini đang nghe…"));
        try {
          const ref = await refReady();
          const r = await Z.ai("pron", { target: { hz: t.hz, py: t.py, vi: t.vi }, audio: { mimeType: "audio/wav", data: Z.wavB64(st.mine, 16000) }, ref: ref ? { mimeType: "audio/wav", data: Z.wavB64(ref, 16000) } : null });
          const s = Math.max(0, Math.min(100, Math.round(+r.score || 0)));
          const pr = l.prog[t.id] || (l.prog[t.id] = { b: 0, d: 0, ok: 0, bad: 0 }); pr.pl = s; pr.ps = Math.max(pr.ps || 0, s); Z.dirty(l);
          badge.className = "b1-score " + scoreTone(s); badge.textContent = s;
          res.innerHTML = ""; res.append(feedback(r, s, l, t.py), h("div.b1-again", h("button.b1-btn.me", { onclick: playMine }, "▶ Nghe lại giọng mình"), h("button.b1-btn.rec", { onclick: toggle }, "🎙 Thu lại để chấm lần nữa"))); st.graded = true; row.classList.remove("ready");
          return s;
        } catch (e) { res.innerHTML = ""; res.append(h("div.b1-msg.bad", e.message), takeBox(false)); throw e; }
        finally { st.busy = false; recB.disabled = false; }
      }
    };
    return row;
  }
  function feedback(r, s, l, py) {
    const sy = Array.isArray(r.syllables) ? r.syllables : [];
    const bad = k => sy.some(x => x[k] === false);
    const mark = (k, label) => h("span.b1-mk" + (bad(k) ? ".no" : ".ok"), (bad(k) ? "✗ " : "✓ ") + label);
    return h("div.b1-fb." + scoreTone(s),
      h("div.b1-fb-head", h("b", scoreWord(s)), sy.length ? h("span.b1-mks", mark("initialOk", "phụ âm đầu"), mark("finalOk", "vần"), mark("toneOk", "thanh điệu")) : null),
      r.verdict ? h("div.b1-fb-line", r.verdict) : null,
      r.heard ? h("div.b1-fb-line.muted", "Gemini nghe thành: ", h("b", r.heard)) : null,
      l && py && Z.B1.spellBox && (s < 90 || sy.some(x => x.toneOk === false || x.initialOk === false || x.finalOk === false)) ? spellBtn(l, py) : null);
  }
  /** nút mở phần đánh vần ngay dưới nhận xét */
  function spellBtn(l, py) {
    const hold = h("div.b1-fb-sp");
    const b = h("button.b1-link", { onclick: () => { if (hold.firstChild) { hold.firstChild._stop(); hold.innerHTML = ""; b.textContent = "🔤 Đánh vần từng bước"; return; } const w = l.words.concat(l.sentences).find(x => x.py === py); const bx = Z.B1.spellBox(l, py, w); hold.append(bx); b.textContent = "✕ Đóng phần đánh vần"; const go = bx.querySelector(".b1-btn.teach"); if (go) go.click(); } }, "🔤 Đánh vần từng bước");
    return h("div.b1-fb-spw", b, hold);
  }
  /** phát mảng âm 16 kHz qua AudioContext chung của trang (iPad không thích tạo AudioContext mới mỗi lần) */
  function playF32(x) { const c = Z.AC ? Z.AC() : new (window.AudioContext || window.webkitAudioContext)(), b = c.createBuffer(1, x.length, 16000); b.getChannelData(0).set(x); return Z.playBuf(b); }
  /** khung một nhóm luyện + nút nộp chung */
  function practiceGroup(title, sub, rows, extra) {
    const btn = h("button.b1-submit", { disabled: true, onclick: submit }, "📤 Nộp cho Gemini nhận xét");
    const box = h("div.b1-group", h("div.b1-group-h", h("div", h("h4", title), sub ? h("div.b1-sub", sub) : null), extra || null), h("div.b1-rows", rows), h("div.b1-group-f", h("span.b1-sub", "Mỗi dòng thu xong có thể bấm Nộp chấm ngay, hoặc thu nhiều dòng rồi nộp một lần ở đây. Gemini nhận xét riêng từng dòng."), btn));
    const refresh = () => { const n = rows.filter(r => r._b1.ready()).length; btn.disabled = !n; btn.textContent = n ? "📤 Nộp " + n + " bản thu cho Gemini" : "📤 Nộp cho Gemini nhận xét"; };
    box.addEventListener("b1rec", refresh);
    async function submit() {
      const todo = rows.filter(r => r._b1.ready()); if (!todo.length) return;
      btn.disabled = true; let n = 0, sum = 0;
      for (const r of todo) { btn.textContent = "Đang chấm " + (++n) + "/" + todo.length + "…"; try { sum += await r._b1.grade(); } catch (e) { if (/hết lượt|429|quota/i.test(e.message)) break; } }
      refresh(); Z.flush();
      if (n && sum / n >= 85 && L.confetti) L.confetti(50);
    }
    return box;
  }

  /* ---------- 📋 Bảng từ vựng: STT · Hình · Pinyin · Nghĩa · Nghe/thu âm ----------
     Hình do Gemini vẽ (một lần), lưu vào thư mục Drive của bài, nên iPad, iPhone, Mac đều thấy. */
  const picURL = new Map();
  async function picSrc(id) {
    if (picURL.has(id)) return picURL.get(id);
    const p = Z.store.fileBlob(id).then(b => URL.createObjectURL(b));
    picURL.set(id, p); p.catch(() => picURL.delete(id));
    return p;
  }
  /** ảnh base64 -> JPEG nhỏ (360px) cho nhẹ */
  async function smallJpg(b64, mime) {
    const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const raw = new Blob([u8], { type: mime || "image/png" });
    try {
      const url = URL.createObjectURL(raw);
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; setTimeout(() => rej(new Error("timeout")), 8000); i.src = url; });
      const k = Math.min(1, 360 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      const out = await new Promise(res => cv.toBlob(res, "image/jpeg", 0.85));
      if (out) return new File([out], "hinh.jpg", { type: "image/jpeg" });
    } catch (e) { }
    return new File([raw], "hinh.png", { type: raw.type });
  }
  const drawing = new Map();
  /** nhờ Gemini vẽ hình cho một từ, lưu vào bài */
  function drawPic(l, w) {
    if (w.img) return Promise.resolve(w.img);
    if (drawing.has(w)) return drawing.get(w);
    if (L.api.isDemo()) return Promise.reject(new Error("Bản thử chưa nối Gemini nên chưa vẽ hình được."));
    const p = (async () => {
      const r = await L.api.call("vocabImg", { word: w.vi, vi: w.vi, def: "", context: "Chinese word " + w.py + " for Vietnamese learners", style: "cute, clean flat illustration with soft pastel colors and a thin outline, like a children's picture dictionary" });
      const f = await smallJpg(r.data, r.mimeType), put = await Z.store.putFile(f);
      w.img = put.id; Z.dirty(l);
      document.querySelectorAll('[data-pic="' + w.id + '"]').forEach(el => fillPic(l, w, el));
      document.dispatchEvent(new CustomEvent("b1pic"));
      return w.img;
    })().finally(() => drawing.delete(w));
    drawing.set(w, p); return p;
  }
  function fillPic(l, w, cell) {
    cell.innerHTML = "";
    if (w.img) {
      const im = h("img", { alt: w.vi, loading: "lazy" }); cell.append(im); cell.classList.remove("empty");
      picSrc(w.img).then(u => { im.src = u; }).catch(() => { cell.innerHTML = ""; cell.append(h("span", "🖼")); });
      return;
    }
    cell.classList.add("empty");
    cell.append(h("button", { title: "Nhờ Gemini vẽ hình cho từ này", onclick: async e => {
      const b = e.currentTarget; b.disabled = true; b.textContent = "…";
      try { await drawPic(l, w); Z.flush(); } catch (er) { b.disabled = false; b.textContent = "🎨"; toast(er.message, 5000); }
    } }, "🎨"));
  }
  function picCell(l, w) { const c = h("span.b1-vpic", { "data-pic": w.id }); fillPic(l, w, c); return c; }
  /** bảng từ vựng (vẫn nghe thầy, thu âm, Gemini chấm như cũ) */
  function vocabGroup(l, title, sub, list) {
    const rows = list.map((w, i) => practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => refOf(l, w), play: () => sayItem(l, w) },
      h("div.b1-vcells",
        h("span.b1-vn", i + 1), picCell(l, w),
        h("span.b1-vpy", Z.tonePy(w.py), hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm từ này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy")),
        h("span.b1-vvi", w.vi, w.note ? h("small", w.note) : null))));
    const missing = () => list.filter(w => !w.img);
    const btn = h("button.b1-btn.ghost", { onclick: async () => {
      const todo = missing(); if (!todo.length) return;
      btn.disabled = true; let n = 0;
      for (const w of todo) {
        btn.textContent = "🎨 Gemini đang vẽ " + (++n) + "/" + todo.length + "…";
        try { await drawPic(l, w); } catch (e) { toast(e.message, 6000); break; }
      }
      Z.flush(); btn.disabled = false; paintBtn();
    } });
    const paintBtn = () => { const m = missing().length; btn.textContent = m ? "🎨 Nhờ Gemini vẽ hình (" + m + " từ)" : "✓ Đủ hình"; btn.disabled = !m; };
    paintBtn();
    const onPic = () => { if (!btn.isConnected) { document.removeEventListener("b1pic", onPic); return; } if (!btn.disabled || !missing().length) paintBtn(); };
    document.addEventListener("b1pic", onPic);
    const g = practiceGroup(title, sub, rows, btn);
    g.classList.add("vt");
    setTimeout(() => voiceMissing(l, list, g), 2500);
    g.querySelector(".b1-rows").prepend(h("div.b1-vhead", h("span", "STT"), h("span", "Hình"), h("span", "Pinyin"), h("span", "Nghĩa"), h("span", "Nghe · thu âm"), h("span", "Điểm"), h("span")));
    return g;
  }

  /** cùng một chữ có nhiều dòng (bài cũ gộp vào, từ thêm theo ngày): dòng nào chưa có giọng thầy thì dùng giọng thầy của dòng kia */
  function shareClips(l) {
    const key = t => String(t || "").replace(/[！!。.？?，,、\s]/g, ""), all = l.words.concat(l.sentences).filter(w => !w.key && w.hz), by = new Map();
    all.forEach(w => { if (w.clip && w.clip.f && !by.has(key(w.hz))) by.set(key(w.hz), w.clip); });
    let changed = false;
    all.forEach(w => { if (w.clip && w.clip.f) return; const c = by.get(key(w.hz)); if (c) { w.clip = Object.assign({}, c); changed = true; } });
    return changed;
  }
  /* ---------- trang bài ---------- */
  const TABS = [["hoc", "📘 Học bài"], ["flash", "📇 Flashcard"], ["luyen", "🎯 Luyện tập"], ["dich", "🗣 Nói & dịch"], ["thucte", "🤝 Thực tế"], ["nguphap", "📖 Ngữ pháp"], ["chude", "👪 Theo chủ đề"], ["tudien", "⭐ Từ điển"], ["hoi", "💬 Hỏi gia sư"]];
  const NEWTABS = { flash: "flashView", dich: "dichView", thucte: "thucteView", nguphap: "nguphapView", chude: "chudeView", tudien: "tudienView" };
  const DAYKEY = "lse_zh_b1day";
  Z.bai1View = async function (body, l, sub) {
    try { speedPill(); } catch (e) { }
    const B = Z.B1, m = /^hoc([1-9])$/.exec(sub || "");
    let day = m ? +m[1] : 0;
    const mL = /^luyen([1-9])$/.exec(sub || ""), pday = mL && B.DAYS && B.DAYS.some(x => x.d === +mL[1]) ? +mL[1] : 0;
    if (mL) sub = "luyen";
    const mT = /^thucte([1-9])$/.exec(sub || ""), tday = mT ? +mT[1] : 0;
    if (mT) sub = "thucte";
    sub = sub === "luyen" || sub === "hoi" || sub === "ghep" || (NEWTABS[sub] && Z.B1[NEWTABS[sub]]) ? sub : "hoc";
    if (sub === "hoc") { if (!day) { try { day = +localStorage.getItem(DAYKEY) || 2; } catch (e) { day = 2; } } try { localStorage.setItem(DAYKEY, day); } catch (e) { } }
    if ([B.addDays && B.addDays(l), B.link3 && B.link3(l), shareClips(l)].some(Boolean)) Z.store.save(l).catch(() => { });
    body.classList.add("b1");
    const prog = B.DAYS ? B.DAYS.map(d => B.dayProgress(l, d.d)) : [];
    const got = prog.reduce((a, p) => a + p.got, 0), all = prog.reduce((a, p) => a + p.all, 0);
    const vocab = l.words.filter(w => !w.key);
    const tabHref = k => "#/teacher/zh/l/" + encodeURIComponent(l.id) + "/" + (k === "hoc" ? "hoc" + (day || pday || 1) : k);
    body.append(h("div.b1-head",
      h("a.b1-back", { href: "#/teacher/zh" }, "← Các bài"),
      h("div.b1-head-in", h("span.b1-mascot", { "aria-hidden": "true" }, "🐼"), h("div.grow", h("div.b1-kicker", "Bài 1 · học trong " + (B.DAYS ? B.DAYS.length : 3) + " ngày"), h("h2", "Ngữ âm"), h("div.b1-sub", "23 thanh mẫu · 36 vận mẫu · 4 thanh điệu · " + vocab.length + " từ · " + l.sentences.length + " câu")),
        h("div.b1-meter", { style: "--p:" + Math.round(100 * got / (all || 1)) }, h("b", got + "/" + all), h("span", "âm đã đạt"))),
      h("div.b1-tabs", TABS.map(([k, t]) => h("a" + (k === (pday ? "hoc" : sub) ? ".on" : ""), { href: tabHref(k) }, t)))));
    /** trong mỗi ngày: hai tab con Học / Luyện tập của riêng ngày đó */
    const dayTabs = d => h("div.b1-daytabs", h("a" + (pday ? "" : ".on"), { href: "#/teacher/zh/l/" + encodeURIComponent(l.id) + "/hoc" + d }, "📘 Học"), h("a" + (pday ? ".on" : ""), { href: "#/teacher/zh/l/" + encodeURIComponent(l.id) + "/luyen" + d }, "🎯 Luyện tập"), B.thucteView ? h("a", { href: "#/teacher/zh/l/" + encodeURIComponent(l.id) + "/thucte" + d }, "🤝 Thực tế") : null);
    const note = h("div"); body.append(note);
    const box = h("div"); body.append(box);
    if (sub === "hoi") { Z.askView(box, l); return; }
    const warmAll = () => { if (B.warm) B.warm(l); };
    if (NEWTABS[sub]) { B[NEWTABS[sub]](box, l, tday); Promise.all([ensureTeacher(l, note), B.ensureDay(l, 2), B.ensureDay(l, 3), B.ensureDay(l, 4)]).then(warmAll).catch(() => { }); return; }
    if (sub === "luyen") { if (pday) { body.insertBefore(dayNav(l, pday, prog, false, true), note); body.insertBefore(dayTabs(pday), note); } practiceTab(box, l, pday); Promise.all([ensureTeacher(l, note), B.ensureDay(l, 2), B.ensureDay(l, 3), B.ensureDay(l, 4)]).then(warmAll); return; }
    if (sub === "ghep") {
      body.insertBefore(dayNav(l, 0, prog, true), note);
      const drawG = () => { box.innerHTML = ""; B.ghepView(box, l); };
      drawG();
      Promise.all([ensureTeacher(l, note), B.ensureDay(l, 2, note), B.ensureDay(l, 3, note), B.ensureDay(l, 4)]).then(r => { if (r.some(Boolean)) drawG(); warmAll(); });
      return;
    }
    body.insertBefore(dayNav(l, day, prog), note);
    body.insertBefore(dayTabs(day), note);
    const draw = () => { box.innerHTML = ""; if (day >= 4 && B["learnDay" + day]) B["learnDay" + day](box, l); else { box.append(intro(day)); if (day === 2) B.learnDay2(box, l); else if (day === 3) B.learnDay3(box, l); else learnTab(box, l); } tabify(box, day); };
    draw();
    /* giọng thầy Ngày 3 có cả từ của Ngày 1, Ngày 2 nên lấy về luôn (chạy ngầm) */
    Promise.all([day === 1 ? ensureTeacher(l, note) : B.ensureDay(l, day, note)].concat((B.DAYS || []).map(x => x.d).filter(d => d >= 3 && d !== day).map(d => B.ensureDay(l, d)))).then(r => { if (r.some(Boolean)) draw(); warmAll(); });
  };
  /** thanh chọn ngày: 3 ngày nối nhau thành một bài */
  function dayNav(l, day, prog, ghep, prac) {
    setTimeout(() => { const on = document.querySelector(".b1-days .b1-day.on"), nav = on && on.parentNode; if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2; }, 0);
    return h("nav.b1-days", Z.B1.DAYS.map((d, k) => h("a.b1-day" + (d.d === day ? ".on" : "") + (prog[k].got === prog[k].all ? ".done" : ""), { href: "#/teacher/zh/l/" + encodeURIComponent(l.id) + "/" + (prac ? "luyen" : "hoc") + d.d },
      h("span.b1-day-n", d.d), h("span.b1-day-t", h("small", "Ngày " + d.d), h("b", d.name), h("i", d.demo)),
      h("span.b1-day-p", h("i", { style: "width:" + Math.round(100 * prog[k].got / prog[k].all) + "%" }), h("small", prog[k].got + "/" + prog[k].all)))).concat(
      Z.B1.ghepView ? [h("a.b1-day.ghep" + (ghep ? ".on" : ""), { href: "#/teacher/zh/l/" + encodeURIComponent(l.id) + "/ghep" },
        h("span.b1-day-n", "🧩"), h("span.b1-day-t", h("small", "Tổng hợp"), h("b", "Bảng ghép âm"), h("i", "b + a → bā bá bǎ bà")))] : []));
  }
  /** mở đầu chung của cả bài: một âm tiết = thanh mẫu + vận mẫu + thanh điệu; ngày nào học phần nào thì phần đó sáng lên */
  /* ===== Trang học dạng app: mỗi phần (từ vựng, ngữ pháp, câu mẫu…) là một tab, Phần trước / Phần sau, nhớ tab đang học ===== */
  const TABKEY = "lse_zh_tab_d";
  const TABICO = [[/từ vựng|từ mới|từ có thanh nhẹ|từ mở rộng/i, "📚"], [/quy tắc/i, "📏"], [/luyện/i, "🎙"], [/viết/i, "✍️"], [/ngữ pháp|từ, câu và ngữ pháp/i, "📖"], [/trả lời/i, "✅"], [/câu mẫu|câu/i, "💬"], [/quy tắc/i, "📏"], [/thanh mẫu|vận mẫu|bảng/i, "🔤"], [/thanh điệu|thanh nhẹ|thanh/i, "🎵"], [/đánh vần|ghép/i, "🧩"]];
  const shortLab = t => String(t || "").replace(/\s*Ngày \d+\s*/g, " ").replace(/:.*$/, "").replace(/\s+/g, " ").trim();
  function tabify(box, day) {
    const kids = [...box.children];
    const intro = kids.find(el => el.classList.contains("b1-intro")), foot = kids.find(el => el.classList.contains("b1-foot"));
    const secs = [];
    kids.forEach(el => {
      if (el === intro || el === foot || !el.matches("section")) return;
      const last = secs[secs.length - 1];
      if (last && last.headOnly) { last.els.push(el); last.headOnly = false; return; }
      const h3 = el.querySelector("h3"), onlyHead = el.children.length === 1 && el.firstElementChild.classList.contains("b1-step");
      secs.push({ els: [el], t: shortLab(h3 && h3.textContent) || "Phần " + (secs.length + 1), headOnly: onlyHead });
    });
    if (secs.length < 2) return;
    const key = TABKEY + day;
    let cur = 0; try { cur = Math.min(secs.length - 1, Math.max(0, +localStorage.getItem(key) || 0)); } catch (e) { }
    const bar = h("div.ap-tabs", { role: "tablist" }), stage = h("div.ap-stage"), nav = h("div.ap-nav");
    secs.forEach((s, k) => {
      const ico = (TABICO.find(([re]) => re.test(s.t)) || [0, "•"])[1];
      s.btn = h("button.ap-tab", { role: "tab", onclick: () => show(k, true) }, h("span.ap-ico", ico), h("span.ap-lab", s.t));
      bar.append(s.btn);
      s.pane = h("div.ap-pane", s.els); stage.append(s.pane);
    });
    const prev = h("button.b1-btn.ghost", { onclick: () => show(cur - 1, true) }, "◀ Phần trước"), next = h("button.b1-btn", { onclick: () => show(cur + 1, true) }, "Phần sau ▶"), pos = h("span.ap-pos");
    nav.append(prev, pos, next);
    function show(k, scroll) {
      if (k < 0 || k >= secs.length) return;
      Z.stopAudio(); cur = k; try { localStorage.setItem(key, String(k)); } catch (e) { }
      secs.forEach((s, j) => { s.pane.hidden = j !== k; s.btn.classList.toggle("on", j === k); s.btn.setAttribute("aria-selected", j === k ? "true" : "false"); });
      prev.disabled = k === 0; next.disabled = k === secs.length - 1; pos.textContent = (k + 1) + " / " + secs.length;
      if (scroll) { const y = bar.getBoundingClientRect().top + (window.scrollY || 0) - 140; if (y < (window.scrollY || 0)) window.scrollTo(0, Math.max(0, y)); }
    }
    const head = intro ? h("details.ap-intro", h("summary", "💡 Một chữ = một âm tiết (bấm để xem)"), intro) : null;
    box.innerHTML = "";
    box.append(...[head, bar, stage, nav, foot].filter(Boolean));
    show(cur);
  }
  function intro(day) {
    const part = (cls, d, big, lab) => h("span." + cls + (d === day ? ".now" : ""), h("b", big), h("small", lab), h("em", "Ngày " + d));
    const say = { 1: ["Ngày 1 học phần đầu: ", "thanh mẫu", " (phụ âm đầu)."], 2: ["Ngày 2 học phần giữa: ", "vận mẫu", " (phần vần), nối tiếp thanh mẫu của Ngày 1."], 3: ["Ngày 3 học phần cuối: ", "thanh điệu", ", ghép với thanh mẫu và vận mẫu là đọc được trọn một âm tiết."] }[day];
    return h("section.b1-card.b1-intro",
      h("div.b1-intro-l",
        h("h3", "Một chữ = một âm tiết"),
        h("p", "Mỗi chữ Hán đọc thành một âm tiết, ghép từ 3 phần. Bài 1 học mỗi ngày một phần. ", say[0], h("b", say[1]), say[2]),
        h("div.b1-formula", part("f-i", 1, "sh", "thanh mẫu"), h("i", "+"), part("f-f", 2, "uai", "vận mẫu"), h("i", "+"), part("f-t", 3, "ˋ", "thanh 4"), h("i", "="), h("span.f-r", h("b", "shuài"), h("small", "帅 đẹp trai")))),
      h("div.b1-tones", h("div.b1-tones-h", "4 thanh điệu và thanh nhẹ"), TONES.map(([n, m, d]) => h("div.b1-tone.zt" + n, h("b", m), h("span", d)))));
  }

  /* ===== Tab Học bài ===== */
  function learnTab(box, l) {
    /* ① bảng thanh mẫu */
    const panel = h("div.b1-detail"); let openI = null;
    const grid = h("div.b1-chart");
    ROWS.forEach(r => {
      grid.append(h("div.b1-chart-row",
        h("div.b1-chart-lab", h("b", r.name), h("span", r.how)),
        h("div.b1-chart-cells", r.ii.map(i => { const s = BY[i]; return h("button.b1-cell" + (s.asp ? ".asp" : ""), { "data-i": i, onclick: () => openSound(i) }, h("b", s.i), h("span.zh-hz", s.hz), h("small", s.py), s.asp ? h("em", "bật hơi") : null); }))));
    });
    function openSound(i) {
      const s = BY[i]; openI = i; grid.querySelectorAll(".b1-cell").forEach(c => c.classList.toggle("on", c.dataset.i === i));
      playSound(l, s);
      panel.innerHTML = "";
      const src = groupWord(l, s.clip) ? null : h("div.b1-nosrc", "Chưa tìm thấy file giọng thầy cho âm này nên đang dùng máy đọc.");
      panel.append(src || "", h("div.b1-detail-in",
        h("div.b1-detail-big", h("b", s.i), h("span.zh-hz", s.hz), h("small", s.py)),
        h("div.grow",
          h("div.b1-detail-row", h("span.b1-lab", "Đặt miệng"), h("span", s.tip)),
          h("div.b1-detail-row", h("span.b1-lab", "Giống tiếng Việt"), h("span", s.like)),
          s.mix.length ? h("div.b1-detail-row", h("span.b1-lab", "Dễ nhầm với"), h("span.b1-mix", s.mix.map(m => h("button.b1-chip", { onclick: () => playSound(l, BY[m]) }, "🔊 " + m + " " + BY[m].hz)))) : null,
          h("div.b1-detail-acts", h("button.b1-btn.teach", { onclick: () => playSound(l, s) }, "🔊 Nghe thầy đọc"), h("button.b1-btn", { onclick: () => { const el = box.querySelector('[data-snd="' + i + '"]'); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1200); } } }, "🎙 Luyện âm này")))));
    }
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "1"), h("div", h("h3", "Bảng thanh mẫu"), h("p.b1-sub", "Bấm vào từng ô để nghe thầy đọc và xem cách đặt miệng. Ô có chữ “bật hơi” thì phụt mạnh hơi ra."))),
      grid, panel,
      h("div.b1-hint", "💡 Mẹo bật hơi: để tờ giấy trước miệng. Đọc p, t, k, q, ch, c thì giấy rung; đọc b, d, g, j, zh, z thì giấy gần như đứng yên.")));
    openSound("b"); Z.stopAudio();

    /* ② luyện từng âm */
    const groups = ROWS.map(r => {
      const rows = r.ii.map(i => {
        const s = BY[i];
        const row = practiceRow(l, { id: "snd_" + i, hz: s.hz, py: s.py, vi: "thanh mẫu " + i + (s.asp ? " (bật hơi)" : ""), ref: () => soundClip(l, s), play: () => playSound(l, s) },
          h("div.b1-item", h("b.b1-ini", s.i), h("span.zh-hz", s.hz), h("span.b1-py", s.py), s.asp ? h("em.b1-asp", "bật hơi") : null));
        row.dataset.snd = i; return row;
      });
      const keys = [...new Set(r.ii.map(i => BY[i].clip))];
      return practiceGroup(r.name, r.how, rows, h("button.b1-btn.ghost", { onclick: async () => { for (const k of keys) { await playGroup(l, k); await wait(250); } } }, "▶ Nghe cả nhóm"));
    });
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "2"), h("div", h("h3", "Luyện từng âm theo giọng thầy"), h("p.b1-sub", "Nghe thầy đọc, bấm 🎙 Thu âm và đọc theo, bấm ■ Dừng. Thu xong cả nhóm thì bấm Nộp, Gemini so với giọng thầy và nhận xét từng âm."))),
      h("div.b1-groups", groups)));

    /* ③ từ mở rộng và câu */
    const wRows = l.words.filter(w => !w.key && (w.day || 1) === 1).map(w => practiceRow(l, { id: w.id, hz: w.hz, py: w.py, vi: w.vi, ref: () => refOf(l, w), play: () => sayItem(l, w) },
      h("div.b1-item.word", Z.toneHz(w.hz, w.py), h("div.b1-wtxt", Z.tonePy(w.py), h("span.b1-vi", w.vi), w.note ? h("span.b1-wnote", w.note) : null), hasTeacher(l, w) ? null : h("em.b1-src", { title: "Thầy chưa ghi âm từ này", "data-src": w.id }, w.ai ? "giọng Gemini" : "giọng máy"))));
    const sRows = l.sentences.filter(s => (s.day || 1) === 1).map(s => practiceRow(l, { id: s.id, hz: s.hz, py: s.py, vi: s.vi, ref: () => refOf(l, s), play: () => sayItem(l, s) },
      h("div.b1-item.word", Z.toneHz(s.hz, s.py, "sent"), h("div.b1-wtxt", Z.tonePy(s.py), h("span.b1-vi", s.vi)), s.clip ? null : h("em.b1-src", { title: "Thầy chưa ghi âm câu này", "data-src": s.id }, s.ai ? "giọng Gemini" : "giọng máy"))));
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "3"), h("div", h("h3", "Từ mở rộng và câu mẫu"), h("p.b1-sub", "Màu chữ cho biết thanh điệu: ", TONES.slice(0, 4).map(([n, m]) => h("span.b1-tdot.zt" + n, "● thanh " + n + " ")), h("span.b1-tdot.zt0", "● thanh nhẹ")))),
      wRows.length ? vocabGroup(l, "Từ vựng", "Thầy mở rộng thêm các từ này", l.words.filter(w => !w.key && (w.day || 1) === 1)) : null,
      sRows.length ? practiceGroup("Câu mẫu", "Thêm 了 le cuối câu để nói việc đã xảy ra", sRows) : null,
      h("div.b1-hint", "💡 Hai thanh 3 đứng liền nhau thì chữ đầu đọc thành thanh 2: 你好 viết nǐ hǎo nhưng đọc ní hǎo. Từ nào thầy chưa ghi âm thì có nhãn nhỏ bên cạnh, web tạm dùng giọng Gemini đọc.")));
    box.append(Z.B1.dayFoot(l, 1));
  }
  /** giọng chuẩn để Gemini so: thầy > giọng Gemini > không có */
  async function refOf(l, w) {
    if (w.clip && w.clip.f) { const b = await Z.fileBuf(w.clip.f), r = Z.clipRange(w.clip, b.duration); return { buf: b, s: r.s, e: r.e }; }
    const s = soundOfWord(w); if (s) { const c = await soundClip(l, s); if (c) return c; }
    if (w.ai) { const b = await Z.fileBuf(w.ai); return { buf: b, s: 0, e: b.duration }; }
    return null;
  }

  /* ===== Tab Luyện tập ===== */
  const MODES = [
    ["mix", "🎲", "Trộn tất cả", "Mỗi câu một dạng"],
    ["hz2vi", "🀄", "Trung → Việt", "Nhìn pinyin, chọn nghĩa"],
    ["vi2hz", "🇻🇳", "Việt → Trung", "Nhìn nghĩa, chọn pinyin"],
    ["listen", "🎧", "Nghe chọn từ", "Nghe, chọn pinyin đúng"],
    ["py", "🎵", "Chọn đúng thanh", "Nghe và chọn dấu thanh đúng"],
    ["type", "⌨️", "Gõ pinyin", "Nhìn nghĩa, gõ cách đọc"],
    ["typel", "✍️", "Nghe, gõ pinyin", "Nghe từ, gõ cách đọc"],
    ["typec", "🧩", "Gõ câu theo cụm", "Nghe câu, gõ pinyin từng cụm như thầy giao"],
    ["dichvi", "🇻🇳", "Dịch Việt → Trung", "10 câu mỗi lượt, gõ pinyin có dấu hoặc nói. Câu sai quay lại lượt sau"],
    ["rule", "📏", "Luyện quy tắc viết pinyin", "5 câu: ghép âm, bắt lỗi, đúng hay sai, nghe rồi viết"],
    ["traloi", "💬", "Trả lời: đúng, sai hay đồng ý?", "Nghe câu hỏi, chọn shì / duì, bú shì hay hǎo de (Ngày 6)"],
    ["thucte", "🤝", "Chọn câu đúng người", "Nói với bạn bè hay với người lớn thì dùng câu nào"],
    ["ini", "👂", "Nghe đoán thanh mẫu", "Nghe thầy, chọn âm đầu"],
    ["fin", "🎵", "Nghe đoán vận mẫu", "Nghe thầy, chọn phần vần"],
    ["syl", "🔤", "Nghe ghép âm tiết", "Nghe một tiếng, chọn thanh mẫu, vận mẫu và thanh"],
    ["dien", "🕳️", "Điền từ vào câu", "Câu mới ghép từ từ đã học, chọn từ còn thiếu"],
    ["nghecau", "🎬", "Nghe cả câu, chọn nghĩa", "Các đáp án chỉ khác nhau một chút, nghe thật kỹ"],
    ["dapcau", "🙋", "Nghe hỏi, chọn câu trả lời", "Như đang nói chuyện thật, câu hỏi luôn đổi"],
    ["timsai", "🔍", "Tìm từ khác với câu nghe", "Nghe câu, bấm từ viết sai"],
    ["phudinh", "🚫", "Nói “không” cho đúng", "bù, méi hay méiyǒu"],
    ["match", "🧩", "Ghép cặp", "Nối chữ với nghĩa"]
  ];
  /* các ngày học của bài (lấy từ B.DAYS: thêm ngày mới là tự có) và từ, câu của từng ngày */
  const PTDAYS = "lse_zh_pt_days";
  const allDays = () => (Z.B1.DAYS || [{ d: 1 }, { d: 2 }, { d: 3 }]).map(x => x.d);
  const dayOfIt = w => w.day || 1;
  const dayItems = (l, days) => { const ds = new Set(days); const inDs = w => ds.has(dayOfIt(w)) || (w.also || []).some(d => ds.has(d)); return l.words.filter(w => !w.key && w.hz && w.vi && inDs(w)).concat(l.sentences.filter(s => s.hz && s.vi && ds.has(dayOfIt(s)))); };
  const allItems = l => dayItems(l, allDays());
  /** dạng nghe âm chỉ có khi đã chọn ngày học phần đó: thanh mẫu (Ngày 1), vận mẫu (Ngày 2), ghép âm tiết (Ngày 3) */
  const SOUNDDAY = { ini: 1, fin: 2, syl: 3, rule: 5, traloi: 6 };
  const cauOk = (k, days) => Z.B1.cauBank && (k === "dapcau" ? Z.B1.cauQA(null, days).length >= 8 : Z.B1.cauBank(null, days).length >= 20);   // Ngày 1, 2 còn ít từ, chưa đủ ghép câu
  const modesFor = (days, items) => MODES.filter(([k]) => (Z.B1.CAU_KINDS || []).includes(k) ? cauOk(k, days) : SOUNDDAY[k] ? days.includes(SOUNDDAY[k]) : items.length >= 2);
  const mixKinds = (days, items) => modesFor(days, items).map(m => m[0]).filter(k => k !== "mix" && k !== "typel").concat(items.length >= 4 ? ["match"] : []);
  const loadDays = () => { const ad = allDays(); let v = null; try { v = JSON.parse(localStorage.getItem(PTDAYS) || "null"); } catch (e) { } const ds = Array.isArray(v) ? v.filter(d => ad.includes(d)) : []; return ds.length ? ds : ad; };
  const dayName = d => { const x = (Z.B1.DAYS || []).find(y => y.d === d); return x ? x.name : ""; };
  /** tab Luyện tập: không có d = trộn các ngày bạn chọn; có d = chỉ luyện Ngày d */
  function practiceTab(box, l, d) {
    const back = () => { box.innerHTML = ""; practiceTab(box, l, d); };
    const days = d ? [d] : loadDays(), ad = allDays();
    const items = dayItems(l, days), pool = allItems(l);
    const lid = encodeURIComponent(l.id), href = k => "#/teacher/zh/l/" + lid + "/" + k;
    if (d) {
      box.append(h("section.b1-card.pt-head",
        h("div.b1-step", h("span.b1-num", String(d)), h("div", h("h3", "Luyện tập Ngày " + d + (dayName(d) ? " · " + dayName(d) : "")),
          h("p.b1-sub", "Chỉ dùng từ, câu" + (SOUNDDAY.ini === d ? " và thanh mẫu" : SOUNDDAY.fin === d ? " và vận mẫu" : d === 3 ? " và thanh điệu" : SOUNDDAY.rule === d ? " và quy tắc viết pinyin" : SOUNDDAY.traloi === d ? " (cả từ cũ Ngày 6 dùng lại) và bài trả lời đúng, sai hay đồng ý" : "") + " của Ngày " + d + " (" + items.length + " từ và câu). Muốn trộn nhiều ngày thì bấm “🔀 Trộn nhiều ngày”."))),
        h("div.pt-days", h("a.zg-chip.pt-mix", { href: href("luyen") }, "🔀 Trộn nhiều ngày"))));
    } else {
      const sel = new Set(days);
      const chips = ad.map(x => h("button.zg-chip" + (sel.has(x) ? ".on" : ""), { onclick: () => { if (sel.has(x)) { if (sel.size > 1) sel.delete(x); } else sel.add(x); save(); } }, "Ngày " + x));
      const save = () => { try { localStorage.setItem(PTDAYS, JSON.stringify([...sel].sort())); } catch (e) { } back(); };
      box.append(h("section.b1-card.pt-head",
        h("div.b1-step", h("span.b1-num", "🔀"), h("div", h("h3", "Trộn nhiều ngày"),
          h("p.b1-sub", "Tick các ngày muốn ôn, mọi bài bên dưới chỉ lấy từ và câu của những ngày đó (" + items.length + " từ và câu). Luyện riêng một ngày thì bấm nút Ngày ở dòng dưới."))),
        h("div.pt-days", chips, h("button.zg-chip.pt-all", { onclick: () => { ad.forEach(x => sel.add(x)); save(); } }, "Chọn cả " + ad.length + " ngày")),
        h("div.pt-days.pt-one", h("span.b1-lab", "Luyện riêng:"), ad.map(x => h("a.b1-link", { href: href("luyen" + x) }, "🎯 Ngày " + x)))));
    }
    box.append(Z.B1.drillSetup(box, l, back, { days }));
    const modes = modesFor(days, items);
    box.append(h("section.b1-card",
      h("div.b1-step", h("span.b1-num", "🎯"), h("div", h("h3", "Chọn dạng bài"), h("p.b1-sub", "Mỗi lượt 10 câu, chỉ dùng phiên âm, không cần đọc chữ Hán. Sai câu nào, web hiện đáp án và đọc lại cho mình nghe."))),
      h("div.b1-modes", modes.map(([k, ico, t, dd]) => h("button.b1-mode", { onclick: () => run(k) }, h("span.b1-mode-ico", ico), h("b", t), h("small", dd))))));
    if (d) { box.append(h("div.b1-foot", h("a.b1-btn.ghost", { href: href("hoc" + d) }, "← Về bài học Ngày " + d), d < ad.length ? h("a.b1-btn.ghost", { href: href("luyen" + (d + 1)) }, "Luyện Ngày " + (d + 1) + " →") : null, h("a.b1-btn", { href: href("luyen") }, "🔀 Trộn nhiều ngày"))); return; }
    const sets = Z.B1.topicSets ? Z.B1.topicSets(l) : [];
    if (sets.length && Z.B1.multiPick) {
      const key = Z.B1.CD_SHOWKEY, sel = Z.B1.loadSet(key); [...sel].forEach(k => { if (!sets.some(st => st.k === k)) sel.delete(k); });
      const go = h("button.b1-submit", { onclick: () => {
        const seen = new Set(), its = [], chosen = sets.filter(st => sel.has(st.k));
        chosen.forEach(st => st.items.forEach(x => { const id = String(x.hz).replace(/[！!。.？?，,、\s]/g, ""); if (!seen.has(id)) { seen.add(id); its.push(x); } }));
        /* thêm câu ghép có từ của chủ đề đang luyện */
        const th = new Set(its.map(x => String(x.hz).replace(/[！!。.？?，,、\s]/g, "")).filter(k => !/^(我|你|好|的|了)$/.test(k))), tb = Z.B1.cauBank ? Z.B1.cauBank(l, ad).filter(x => x.t.some(z => th.has(z))) : [];
        Z.B1.cauNow = tb; Z.B1.ttDays = ad; its.push(...Z.B1.cauPick(tb, 40));
        box.innerHTML = ""; quiz(box, l, its, "mix", back, { kinds: ["hz2vi", "vi2hz", "listen", "py", "type"].concat(tb.length >= 8 ? ["dien", "nghecau", "timsai", "xep"] : []), title: chosen.length === 1 ? [chosen[0].ico, chosen[0].t] : ["🧩", "Luyện chủ đề: " + chosen.map(st => st.t).join(", ")] });
      } }, "🧩 Luyện chủ đề đã chọn");
      const refresh = () => { go.disabled = !sets.some(st => sel.has(st.k)); };
      box.append(h("section.b1-card",
        h("div.b1-step", h("span.b1-num", "🧩"), h("div", h("h3", "Luyện theo chủ đề"), h("p.b1-sub", "Chọn chủ đề trong danh sách, rồi luyện nghe, chọn nghĩa, gõ pinyin."))),
        Z.B1.multiPick({ items: sets.map(st => ({ k: st.k, label: st.ico + " " + st.t, sub: st.items.length + " từ và câu" })), sel, ico: "📂", title: "Chủ đề", placeholder: "Chọn chủ đề", noun: "chủ đề",
          onchange: () => { Z.B1.saveSet(key, sel); refresh(); } }),
        h("div.b1-acts", go)));
      refresh();
    }
    function run(mode) {
      box.innerHTML = "";
      const tt = MODES.find(m => m[0] === mode), lab = d ? " · Ngày " + d : days.length < ad.length ? " · Ngày " + days.join(", ") : "";
      Z.B1.cauNow = null; Z.B1.ttDays = days;
      /* câu máy ghép từ vốn từ của các ngày đang chọn: mỗi lượt lấy một nhóm câu khác */
      const gen = Z.B1.cauBank ? Z.B1.cauPick(Z.B1.cauBank(l, days), 160) : [];
      if (mode === "dichvi") {
        /* bài dịch: câu của các ngày đã chọn + câu ghép từ mọi từ đã học tới ngày đó (kho câu), 10 câu mỗi lượt */
        const upTo = new Set(ad.filter(x => x <= Math.max(...days))), bank = Z.B1.crossDay ? Z.B1.crossDay(l, d ? upTo : new Set(days), 1).filter(x => !d || x._days.includes(d)) : [];
        const its = items.concat(bank, gen);
        quiz(box, l, its, "dichvi", back, { n: 10, pool, title: [tt[1], tt[2] + lab], say: (w, lw) => w._bank && Z.B1.trSay ? Z.B1.trSay(lw, w) : sayItem(lw, w) });
        return;
      }
      Z.B1.ttDays = days;   // bài "Chọn câu đúng người" chỉ lấy tình huống của các ngày đang chọn
      const mixed = days.length > 1 && Z.B1.crossDay && !["ini", "fin", "syl", "rule", "traloi", "thucte"].includes(mode) ? Z.B1.crossDay(l, new Set(days)) : [];
      mixed.push(...gen);
      const groups = days.length > 1 || mixed.length ? days.map(dd => dayItems(l, [dd])) : null;
      if (mixed.length) { groups.push(mixed); if (["xep", "typec", "speak"].includes(mode) || days.length === 1) groups.push(mixed); }
      const its = mixed.length ? items.concat(mixed) : items;
      quiz(box, l, its, mode, back, Object.assign({ pool, groups, say: (w, lw) => w._bank && Z.B1.trSay ? Z.B1.trSay(lw, w) : sayItem(lw, w), title: [tt[1], tt[2] + lab] }, mode === "mix" ? { kinds: mixKinds(days, its) } : mode === "rule" ? { n: 5 } : mode === "traloi" ? { n: 6 } : mode === "thucte" ? { n: 8 } : {}));
    }
  }
  const NOTONE = "lse_zh_type_notone";
  const typeNoTone = () => { try { return localStorage.getItem(NOTONE) === "1"; } catch (e) { return false; } };
  const SYLB = /(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|ang|eng|ing|ong|ian|iao|uai|uan|üan|ai|ao|an|ei|en|er|ia|ie|in|iu|ou|ua|uo|ui|un|üe|ue|ün|a|o|e|i|u|ü)(?![aeiouü])/g;
  /** tách một từ không dấu cách thành âm tiết, giữ dấu thanh và số thanh (xǐhuan -> xǐ huan, ni3hao3 -> ni3 hao3) */
  function splitSyl(word) {
    const out = [];
    const plain = word.normalize("NFC").replace(/[0-5]/g, "");
    const b = Array.from(plain).map(ch => Z.parseSyl(ch).base).join(""), m = b.match(SYLB);
    if (!m || m.join("") !== b) return [word];
    // cắt lại theo độ dài từng âm trên chữ gốc (dấu thanh không đổi độ dài)
    const chars = Array.from(word.normalize("NFC")); let k = 0;
    for (const sy of m) { let take = "", n = 0; while (k < chars.length && n < sy.length) { take += chars[k]; if (!/[0-5]/.test(chars[k])) n++; k++; } while (k < chars.length && /[0-5]/.test(chars[k])) take += chars[k++]; out.push(take); }
    return out;
  }
  /** pinyin bất kỳ (có dấu, có số, liền hay rời, hoa hay thường) -> danh sách âm {base, tone} */
  const sylOf = py => Z.sylls(String(py || "").normalize("NFC").toLowerCase().replace(/v/g, "ü").replace(/([a-zü])([1-5])(?=[a-zü])/g, "$1$2 ")).reduce((a, wd) => a.concat(splitSyl(wd)), []).map(Z.parseSyl).filter(x => x.base);
  /** đổi số thanh sang dấu để hiện cho bạn xem */
  const toMarks = v => String(v || "").replace(/([a-zA-ZüÜv]+)([1-5])/g, (m, b, t) => Z.markSyl(b.toLowerCase().replace(/v/g, "ü"), +t % 5));
  const pyToks = py => String(py || "").replace(/[!?.,，。！？]/g, " ").trim().split(/\s+/).filter(Boolean);
  const normT = t => String(t).normalize("NFC").toLowerCase();
  /** chia câu thành cụm để gõ (thầy cho gõ "wǒ xǐhuan" rồi "chī yú"): dùng cụm thầy đánh dấu (ck), không có thì 2 từ một cụm, ma / le / de đi với cụm trước */
  function chunksOf(w) {
    if (w.ck) return w.ck.split("|").map(c => c.trim()).filter(Boolean);
    const t = pyToks(w.py), out = [];
    t.forEach(x => { const last = out[out.length - 1]; if (last && (/^(ma|le|de|ba|ne)$/i.test(x) || last.split(" ").length < 2)) out[out.length - 1] = last + " " + x; else out.push(x); });
    return out;
  }
  const dvRecent = [];   // dịch Việt → pinyin: không lặp câu vừa ra
  /* bài dịch: mỗi lượt 10 câu khác lượt trước, câu sai (hoặc có dùng gợi ý) quay lại ở lượt sau. Web nhớ trên máy này */
  const DVKEY = "lse_zh_dvst", DVMODE = "lse_zh_dv_mode";
  const dvMode = () => { try { return localStorage.getItem(DVMODE) === "say" ? "say" : "type"; } catch (e) { return "type"; } };
  const dvSetMode = m => { try { localStorage.setItem(DVMODE, m); } catch (e) { } };
  const dvState = () => { try { const v = JSON.parse(localStorage.getItem(DVKEY) || "{}"); return { seen: v.seen || {}, wrong: v.wrong || [] }; } catch (e) { return { seen: {}, wrong: [] }; } };
  const dvSave = st => { try { const ids = Object.keys(st.seen); if (ids.length > 1500) ids.sort((a, b) => st.seen[a] - st.seen[b]).slice(0, ids.length - 1500).forEach(k => delete st.seen[k]); localStorage.setItem(DVKEY, JSON.stringify(st)); } catch (e) { } };
  function dvMark(id, ok) { const st = dvState(); st.seen[id] = Date.now(); st.wrong = st.wrong.filter(x => x !== id); if (!ok) st.wrong.push(id); dvSave(st); }
  function dvPick(items, n) {
    const st = dvState(), seen = new Set(), its = items.filter(x => x && x.py && pyToks(x.py).length >= 2 && !seen.has(x.id) && seen.add(x.id));
    const pool = its.length >= 3 ? its : items.filter(x => x && x.py);
    const wrong = st.wrong.map(id => pool.find(x => x.id === id)).filter(Boolean).slice(0, Math.max(1, Math.round(n * 0.4)));
    const rest = shuffle(pool.filter(x => !wrong.includes(x))).sort((a, b) => (st.seen[a.id] || 0) - (st.seen[b.id] || 0));
    return shuffle(wrong.concat(rest.slice(0, Math.max(0, n - wrong.length))));
  }
  function makeQ(l, items, mode, focus, pool) {
    const src = focus && focus.length ? focus : items, one = shuffle(src)[0];
    /* đáp án nhiễu: ưu tiên từ cùng phần đang luyện, thiếu thì lấy thêm từ cả bài */
    /* từ đọc giống hệt (tā / tā, hǎo / hǎo!) hoặc nghĩa giống hệt thì không làm đáp án nhiễu: nghe không phân biệt được */
    const nk = s => String(s || "").normalize("NFC").toLowerCase().replace(/[!?.,，。！？;:\s'’]/g, ""), near = (x, w) => nk(x.py) === nk(w.py) || nk(x.vi) === nk(w.vi);
    const pick = (w, k, f) => { const ok = x => x !== w && f(x) && !near(x, w), a = []; shuffle(items.filter(ok)).sort((x, y) => (x._gen ? 1 : 0) - (y._gen ? 1 : 0) ? ((w._gen ? -1 : 1) * ((x._gen ? 1 : 0) - (y._gen ? 1 : 0))) : 0).some(x => { if (!a.some(y => near(x, y))) a.push(x); return a.length >= k; }); if (a.length < k && pool) shuffle(pool.filter(x => ok(x) && !items.includes(x) && !a.some(y => near(x, y)))).slice(0, k - a.length).forEach(x => a.push(x)); return a; };
    switch (mode) {
      case "hz2vi": return { k: mode, w: one, opts: shuffle([one, ...pick(one, 3, x => x.vi)]), show: o => o.vi };
      case "vi2hz": return { k: mode, w: one, opts: shuffle([one, ...pick(one, 3, x => x.py)]) };
      case "listen": return { k: mode, w: one, opts: shuffle([one, ...pick(one, 3, x => x.py)]) };
      case "py": { const ok = x => sylOf(x.py).length <= 4 && sylOf(x.py).some(s => s.tone), w = shuffle(src.filter(ok))[0] || shuffle(items.filter(ok))[0]; if (!w) return makeQ(l, items, "listen", focus, pool); const v = Z.toneVariants(w.py, 3); return { k: mode, w, opts: shuffle(v.map(p => ({ py: p, ok: p === v[0] }))), show: o => o.py }; }
      case "type": case "typel": { const w = shuffle(src.filter(x => sylOf(x.py).length <= 4))[0] || one; return { k: mode, w }; }
      case "speak": return { k: mode, w: one };
      case "numl": case "nums": return { k: mode, w: Z.B1.numItem() };
      case "numt": { const w = Z.B1.numItem(["n", "n", "age", "price"][Math.floor(Math.random() * 4)]); return { k: "type", w, numt: true }; }
      case "xep": { const w = shuffle(src.filter(x => pyToks(x.py).length >= 3))[0]; return w ? { k: mode, w } : makeQ(l, items, "vi2hz", focus, pool); }
      case "ini": { const s = shuffle(SOUNDS)[0], d = shuffle(s.mix.length ? s.mix : SOUNDS.filter(x => x !== s).map(x => x.i)).slice(0, 3); while (d.length < 3) { const x = shuffle(SOUNDS)[0].i; if (x !== s.i && !d.includes(x)) d.push(x); } return { k: mode, s, opts: shuffle([s.i, ...d]) }; }
      case "fin": { const F = Z.B1.FINALS.filter(x => x.clip), s = shuffle(F)[0], d = shuffle(s.mix.filter(m => m !== s.f)).slice(0, 3); while (d.length < 3) { const x = shuffle(F)[0].f; if (x !== s.f && !d.includes(x)) d.push(x); } return { k: mode, s, opts: shuffle([s.f, ...d]) }; }
      case "syl": return Z.B1.sylQ(l);
      case "rule": return Z.B1.ruleQ ? Z.B1.ruleQ() : makeQ(l, items, "vi2hz", focus, pool);
      case "thucte": return Z.B1.thucteQ ? Z.B1.thucteQ(Z.B1.ttDays) : makeQ(l, items, "vi2hz", focus, pool);
      case "traloi": return Z.B1.traloiQ ? Z.B1.traloiQ() : makeQ(l, items, "vi2hz", focus, pool);
      case "dichvi": { const c3 = src.filter(x => pyToks(x.py).length >= 3), c2 = src.filter(x => pyToks(x.py).length >= 2), c = c3.length >= 3 ? c3 : c2.length ? c2 : src, fresh = c.filter(x => !dvRecent.includes(x)), w = shuffle((fresh.length ? fresh : c).slice())[0]; dvRecent.push(w); if (dvRecent.length > Math.min(8, c.length - 1)) dvRecent.shift(); return { k: mode, w }; }
      case "typec": { const w = shuffle(src.filter(x => pyToks(x.py).length >= 3))[0]; return w ? { k: mode, w, ck: chunksOf(w) } : makeQ(l, items, "type", focus, pool); }
      case "dien": case "nghecau": case "dapcau": case "timsai": case "phudinh": { let q = null; for (let t = 0; t < 6 && !q && Z.B1.cauQ; t++) q = Z.B1.cauQ(mode, l); return q || makeQ(l, items, "vi2hz", focus, pool); }
      case "match": { const seen = new Set(); return { k: mode, ws: shuffle(items.filter(x => x.hz.length <= 4)).filter(x => !seen.has(x.py) && seen.add(x.py)).slice(0, 4) }; }
    }
  }
  /** opt: { n, kinds, title } — Luyện tổng hợp truyền nhiều bài (Z.LOF: từ -> bài của nó) */
  function quiz(box, l, items, mode, back, opt) {
    opt = opt || {};
    /* xáo thứ tự dạng bài mỗi lượt, xen kẽ dạng luyện câu và dạng luyện từ, âm: lượt nào cũng khác */
    const SENT = ["dien", "nghecau", "dapcau", "timsai", "phudinh", "xep", "dichvi", "typec", "thucte", "traloi"];
    const N = opt.n || 10, kinds0 = shuffle((opt.kinds || ["hz2vi", "vi2hz", "listen", "py", "type", "ini", "fin", "syl"]).filter(k => k !== "match" || !opt.kinds));
    const kA = kinds0.filter(k => SENT.includes(k)), kB = kinds0.filter(k => !SENT.includes(k)), kinds = [];
    if (kA.length && kB.length) for (let i = 0; i < Math.max(N, kinds0.length); i++) kinds.push(i % 2 ? kB[(i >> 1) % kB.length] : kA[(i >> 1) % kA.length]); else kinds.push(...kinds0);
    const used = new Set(), qkey = q => q && (q.w ? (q.w.hz || q.w.id) : q.k === "syl" ? q.s + q.t : q.s ? q.k + (q.s.i || q.s.f) : null);
    /** câu không trùng với câu đã có trong lượt này, và ưu tiên câu chưa gặp ở các lượt gần đây */
    const freshQ = mk => { let best = null; for (let t = 0; t < 14; t++) { const q = mk(), k = qkey(q); if (!k) return q; if (used.has(k)) { best = best || q; continue; } if (t < 7 && !opt.focus && q.w && Z.B1.cauSeen && Z.B1.cauSeen(q.w)) { best = q; continue; } used.add(k); return q; } used.add(qkey(best)); return best; };
    /* opt.groups: chia đều câu hỏi cho từng nhóm (mỗi ngày học một nhóm), lượt nào cũng đủ các ngày đã chọn */
    const groups = !opt.focus && Array.isArray(opt.groups) ? opt.groups.filter(g => g && g.length) : [];
    const gseq = []; while (groups.length > 1 && gseq.length < N) shuffle(groups.map((g, k) => k)).forEach(k => gseq.push(k));
    const qs = [];
    if (mode === "dichvi") (opt.focus && opt.focus.length ? shuffle(opt.focus.slice()) : dvPick(items, N)).slice(0, N).forEach(w => qs.push({ k: "dichvi", w }));
    else for (let i = 0; i < N; i++) { const its = gseq.length ? groups[gseq[i]] : items; qs.push(freshQ(() => makeQ(l, its, mode === "mix" ? kinds[i % kinds.length] : mode, opt.focus, gseq.length ? items : opt.pool))); }
    if (mode === "mix") { qs.sort(() => Math.random() - .5); if (!opt.kinds || opt.kinds.includes("match")) qs.push(makeQ(l, items, "match", null, opt.pool)); }
    if (mode === "match") qs.splice(5);
    if (Z.B1.prefetch) Z.B1.prefetch(l, qs);
    let i = 0, right = 0, tries = 0, cur = null;
    const hist = [], missed = [], missedR = [];
    const title = opt.title || MODES.find(m => m[0] === mode).slice(1);
    /** chấm một câu (mỗi câu chỉ tính một lần). Sai: câu đó quay lại sau ít nhất 3 câu khác (tối đa 2 lần) */
    function result(q, ok) {
      if (q._done) return; q._done = true; tries++;
      if (q.k === "dichvi" && q.w && q.w.id) dvMark(q.w.id, ok);
      if (ok) { right++; return; }
      if (q.w && !q.w.key && !missed.includes(q.w)) missed.push(q.w);
      if (q.k === "rule" && !missedR.some(x => x.ans === q.ans)) missedR.push(q);
      if (q.k !== "match" && q.k !== "dichvi" && (q._again || 0) < 2) qs.splice(Math.min(qs.length, i + 4), 0, Object.assign({}, q, { _again: (q._again || 0) + 1, _done: false }));
    }
    const stage = h("div.b1-quiz");
    box.append(h("div.b1-qtop", h("button.b1-link", { onclick: back }, opt.kinds ? "← Chọn lại" : "← Các dạng bài"), h("b", title[0] + " " + title[1])), h("section.b1-card", stage));
    const lo = w => (Z.LOF && w && Z.LOF.get(w)) || l;
    const say = opt.say ? w => opt.say(w, lo(w)) : w => sayItem(lo(w), w);
    function leave() { Z.stopAudio(); if (cur && cur._leave) cur._leave(); cur = null; }
    function draw() {
      leave(); stage.innerHTML = "";
      [qs[i], qs[i + 1]].forEach(q => { if (q && q.w && q.w.clip && q.w.clip.f && Z.fileBuf) Z.fileBuf(q.w.clip.f).catch(() => { }); });   // tải trước giọng thầy câu này và câu sau
      if (i >= qs.length) {
        const pct = tries ? Math.round(100 * right / tries) : 0; if (pct >= 80 && L.confetti) L.confetti(70); Z.flush();
        const st = Z.B1.starBtn, canSave = st && Z.B1.toggleSave && Z.B1.isSaved;
        const saveAll = canSave && missed.length ? h("button.b1-btn", { onclick: e => { let n = 0; missed.forEach(w => { if (!Z.B1.isSaved(lo(w), w)) { Z.B1.toggleSave(lo(w), w); n++; } }); Z.flush(); e.currentTarget.disabled = true; e.currentTarget.textContent = "★ Đã lưu vào Từ điển"; stage.querySelectorAll(".b1-miss .tr-star").forEach(b => { b.textContent = "★"; b.classList.add("on"); }); toast(n ? "Đã lưu " + n + " từ vào ⭐ Từ điển" : "Các từ này đã có trong Từ điển", 2200); } }, "⭐ Lưu cả " + missed.length + " vào Từ điển") : null;
        stage.append(h("div.b1-done", h("div.b1-done-n", right + "/" + tries), h("p", pct >= 80 ? "Giỏi quá! 加油 jiāyóu!" : pct >= 50 ? "Ổn rồi, làm thêm một lượt cho chắc nhé." : "Không sao, mình ôn lại phần Học bài rồi thử lại nhé."),
          missed.length ? h("div.b1-miss", h("div.b1-qq", "Các từ, câu bạn còn sai (" + missed.length + ")"), missed.map(w => h("div.b1-missrow", h("button.b1-play", { onclick: () => say(w) }, "🔊"), h("div.grow", Z.tonePy(w.py), h("small", w.vi)), canSave && !w.key ? st(lo(w), w) : null)), saveAll) : null,
          missedR.length ? h("div.b1-miss", h("div.b1-qq", "Âm viết sai, ôn lại câu thần chú (" + missedR.length + ")"), missedR.map(q => h("div.b1-missrow", h("button.b1-play", { onclick: () => Z.B1.sayRuleSyl(l, q.ans) }, "🔊"), h("div.grow", h("b", q.ans), h("small", q.it.show + " · Quy tắc #" + q.r.n + " · câu thần chú " + q.r.m))))) : null,
          h("div.b1-acts.center", h("button.b1-submit", { onclick: () => { box.innerHTML = ""; quiz(box, l, items, mode, back, Object.assign({}, opt, { focus: null })); } }, "🔁 Làm lượt mới"),
            missed.length ? h("button.b1-btn.teach", { onclick: () => { box.innerHTML = ""; quiz(box, l, items, mode, back, Object.assign({}, opt, { focus: missed.slice(), n: Math.max(5, Math.min(10, missed.length * 2)) })); } }, "🎯 Luyện lại các từ sai") : null,
            h("button.b1-btn", { onclick: back }, "Chọn dạng khác"))));
        return;
      }
      const q = qs[i], foot = h("div.b1-qfoot");
      if (q.w && Z.B1.cauSaw && q.k !== "numl" && q.k !== "nums") Z.B1.cauSaw(q.w);
      if (hist[hist.length - 1] !== i) hist.push(i);
      stage.append(h("div.b1-qbar", h("i", { style: "width:" + Math.round(100 * i / qs.length) + "%" })),
        h("div.tr-nav", h("button.b1-link", { disabled: hist.length < 2, onclick: () => { hist.pop(); i = hist[hist.length - 1]; draw(); } }, "◀ Câu trước"), h("span.b1-qcount", (i + 1) + " / " + qs.length), h("button.b1-link", { onclick: () => { i++; draw(); } }, "Bỏ qua ▶")));
      const next = () => h("button.b1-submit", { onclick: () => { i++; draw(); } }, i + 1 < qs.length ? "Câu tiếp →" : "Xem kết quả");
      const reveal = w => { const sd = Z.B1.sandhi ? Z.B1.sandhi(w.py) : null; return h("div.b1-reveal", h("div.tr-revrow", Z.tonePy(w.py), Z.B1.starBtn && !w.key ? Z.B1.starBtn(lo(w), w) : null), sd ? h("small.zh-sandhi", "🔁 khi nói đọc: ", Z.tonePy(sd)) : null, h("span", w.vi), w.note ? h("small", "💡 " + w.note) : null); };
      const choose = (opts, show, isOk, onDone, cls) => {
        let picked = false;
        const wrap = h("div.b1-opts" + (cls ? "." + cls : ""), opts.map(o => h("button.b1-opt", { onclick: e => {
          if (picked) return; picked = true; const ok = isOk(o); result(q, ok);
          e.currentTarget.classList.add(ok ? "ok" : "no");
          [...wrap.children].forEach((b, k) => { if (isOk(opts[k])) b.classList.add("ok"); b.disabled = true; });
          onDone(ok);
        } }, show(o))));
        return wrap;
      };
      if (q.k === "hz2vi" || q.k === "vi2hz" || q.k === "listen") {
        const prompt = q.k === "hz2vi" ? h("div.b1-qbig", h("div.b1-qpy", Z.tonePy(q.w.py)), h("button.b1-play", { onclick: () => say(q.w) }, "🔊"))
          : q.k === "vi2hz" ? h("div.b1-qbig", h("div.b1-qvi", q.w.vi))
          : h("div.b1-qbig", h("button.b1-play.big", { onclick: () => say(q.w) }, "🔊"), h("small", "Bấm để nghe lại"));
        stage.append(h("div.b1-qq", { hz2vi: "Từ này nghĩa là gì?", vi2hz: "Nói câu này thế nào?", listen: "Nghe và chọn phiên âm đúng" }[q.k]), prompt,
          choose(q.opts, o => q.k === "hz2vi" ? o.vi : Z.tonePy(o.py), o => o === q.w, ok => { Z.mark(lo(q.w), q.w, ok); if (q.k !== "listen") say(q.w); foot.append(reveal(q.w), next()); }, q.k === "hz2vi" ? "" : "py"), foot);
        if (q.k === "listen") setTimeout(() => say(q.w), 300);
      } else if (q.k === "py") {
        stage.append(h("div.b1-qq", "Nghe rồi chọn phiên âm đúng thanh điệu"), h("div.b1-qbig", h("button.b1-play.big", { onclick: () => say(q.w) }, "🔊"), h("small", q.w.vi), h("button.b1-link", { title: "Nghe cùng từ này bằng giọng máy để so", onclick: () => Z.tts(q.w.hz || q.w.py, 0.7) }, "🤖 Nghe thêm giọng máy")),
          choose(q.opts, o => Z.tonePy(Z.spacedPy(o.py)), o => o.ok, ok => { Z.mark(lo(q.w), q.w, ok); foot.append(reveal(q.w), next()); }, "py"), foot);
        setTimeout(() => say(q.w), 300);
      } else if (q.k === "type" || q.k === "typel") {
        const listenQ = q.k === "typel", w = q.w;
        const inp = h("input.b1-type", { placeholder: "ví dụ: ni3 hao3 hoặc nǐ hǎo", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: false });
        const prev = h("div.b1-typeprev");
        const paintPrev = () => { const v = toMarks(inp.value); prev.innerHTML = ""; if (v.trim()) prev.append(h("span", "Bạn gõ: "), Z.tonePy(v)); };
        inp.addEventListener("input", paintPrev);
        /* nút dấu thanh: đặt dấu cho âm cuối vừa gõ (gõ trên iPad khỏi phải đổi bàn phím) */
        const putTone = t => { const v = inp.value.replace(/\s+$/, ""), m = v.match(/([a-zA-ZüÜvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+)$/); if (!m) return; const word = m[1], ss = splitSyl(word.normalize("NFC").toLowerCase()); const last = ss.pop(), p = Z.parseSyl(last); inp.value = v.slice(0, v.length - word.length) + ss.join("") + Z.markSyl(p.base, t) + " "; paintPrev(); inp.focus(); };
        const keys = h("div.b1-tonekeys", [[1, "ā"], [2, "á"], [3, "ǎ"], [4, "à"]].map(([t, c]) => h("button.b1-tk", { type: "button", title: "Thanh " + t, onclick: () => putTone(t) }, c, h("small", "thanh " + t))),
          h("button.b1-tk", { type: "button", onclick: () => { inp.value += "ü"; paintPrev(); inp.focus(); } }, "ü"), h("button.b1-tk", { type: "button", onclick: () => { inp.value = inp.value.replace(/\S*\s*$/, ""); paintPrev(); inp.focus(); } }, "⌫"));
        const noTone = h("label.b1-notone", h("input", { type: "checkbox", checked: typeNoTone(), onchange: e => { try { localStorage.setItem(NOTONE, e.target.checked ? "1" : ""); } catch (er) { } } }), " Bỏ qua thanh điệu (luyện dễ hơn)");
        const chk = h("button.b1-submit", { onclick: check }, "Kiểm tra");
        let done = false;
        function check() {
          if (done) return; const v = toMarks(inp.value).trim(); if (!v) { inp.focus(); return; } done = true;
          const want = sylOf(w.py), got = sylOf(v), loose = typeNoTone();
          const sameBase = want.map(x => x.base).join("") === got.map(x => x.base).join("");
          const toneGiven = got.some(x => x.tone), toneOk = got.length === want.length && got.every((x, k) => x.tone === want[k].tone || (want[k].tone === 0 && !x.tone));
          const ok = sameBase && (loose || (toneGiven && toneOk)); result(q, ok);
          Z.mark(lo(w), w, ok); say(w); inp.disabled = true; chk.disabled = true; keys.remove();
          /* từng âm: đúng chữ / đúng thanh */
          const rows = want.map((x, k) => { const g = got[k], bOk = g && g.base === x.base, tOk = bOk && (g.tone === x.tone || (x.tone === 0 && !g.tone));
            return h("span.b1-sylchk." + (bOk && (tOk || loose) ? "ok" : bOk ? "mid" : "bad"), h("b", Z.tonePy(Z.markSyl(x.base, x.tone))), h("small", !g ? "thiếu âm" : !bOk ? "bạn gõ " + Z.markSyl(g.base, g.tone) : tOk || loose ? "✓" : "sai thanh: bạn gõ " + (g.tone ? "thanh " + g.tone : "không dấu"))); });
          foot.append(h("div.b1-msg" + (ok ? ".good" : sameBase ? ".mid" : ".bad"), ok ? "✓ Chính xác!" : sameBase ? (toneGiven ? "Đúng chữ, sai thanh điệu." : "Đúng chữ rồi, nhớ thêm thanh điệu (bấm nút dấu, hoặc gõ số 1 đến 4 sau mỗi âm).") : "Chưa đúng."),
            sameBase && ok ? null : h("div.b1-sylchks", rows), reveal(w), next());
        }
        inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
        stage.append(h("div.b1-qq", listenQ ? "Nghe rồi gõ pinyin" : q.numt ? "Gõ pinyin cho số này" : "Gõ pinyin của từ này"),
          listenQ ? h("div.b1-qbig", h("button.b1-play.big", { onclick: () => say(w) }, "🔊"), h("small", "Bấm để nghe lại"))
            : q.numt ? h("div.b1-qbig", h("div.b1-numbig", w.show), h("small", w.ctx), h("button.b1-play", { onclick: () => say(w) }, "🔊 gợi ý"))
            : h("div.b1-qbig", h("div.b1-qvi", w.vi), h("button.b1-play", { onclick: () => say(w) }, "🔊 gợi ý")),
          h("div.b1-typerow", inp, chk), keys, prev, h("div.b1-sub", "Gõ số thanh sau mỗi âm (ni3 hao3), hoặc gõ chữ rồi bấm nút dấu. Không cần dấu cách, chữ hoa hay chữ thường đều được."), noTone, foot);
        if (listenQ) setTimeout(() => say(w), 300);
        setTimeout(() => inp.focus(), 50);
      } else if (q.k === "dichvi") {
        /* dịch Việt → tiếng Trung: chọn ⌨️ gõ pinyin (có dấu thanh) hoặc 🎙 nói (Gemini chấm). Bấm từng từ gợi ý để xem pinyin; câu có gợi ý, câu sai quay lại lượt sau */
        const w = q.w, lw = lo(w), tk = pyToks(w.py), hinted = new Set();
        let modeA = dvMode();
        const gl = t => { const g = Z.B1.glossOf ? Z.B1.glossOf(lw, t) : ""; return g || "?"; };
        const chips = h("div.dv-chips", tk.map((t, k) => h("button.dv-chip", { type: "button", onclick: e => { const b = e.currentTarget; if (b.classList.contains("open")) return; b.classList.add("open"); hinted.add(k); b.querySelector(".dv-py").replaceChildren(Z.tonePy(t)); } },
          h("span.dv-vi", gl(t)), h("span.dv-py", "?"))));
        const openAll = () => chips.querySelectorAll(".dv-chip").forEach((b, k) => { if (!b.classList.contains("open")) { b.classList.add("open", "late"); b.querySelector(".dv-py").replaceChildren(Z.tonePy(tk[k])); } });
        const seg = h("div.dv-mode", [["type", "⌨️ Gõ pinyin"], ["say", "🎙 Nói"]].map(([k, t]) => h("button" + (k === modeA ? ".on" : ""), { type: "button", onclick: () => { if (q._done || k === modeA) return; modeA = k; dvSetMode(k); seg.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.textContent === t)); paintAns(); } }, t)));
        const ans = h("div.dv-ans");
        const finish = (ok, right, msg) => {
          result(q, ok); Z.mark(lw, w, ok); openAll(); say(w);
          if (!foot.querySelector(".b1-submit")) foot.append(msg || h("div.b1-msg" + (ok ? ".good" : ".mid"), ok ? "✓ Chính xác!" : right ? "Đúng rồi, nhưng có dùng " + hinted.size + " gợi ý nên câu này sẽ quay lại ở lượt sau." : "Câu này sẽ quay lại ở lượt sau."), reveal(w), next());
          seg.querySelectorAll("button").forEach(b => b.disabled = true);
        };
        function paintAns() {
          if (cur && cur._leave) cur._leave(); cur = null; ans.innerHTML = "";
          qq.textContent = modeA === "say" ? "Dịch sang tiếng Trung rồi bấm 🎙 nói" : "Dịch sang tiếng Trung, gõ pinyin có dấu thanh";
          if (modeA === "say" && Z.B1.speakBox) {
            cur = Z.B1.speakBox(lw, { target: { hz: w.hz, py: w.py, vi: w.vi }, ref: () => (w.clip ? refOf(lw, w) : null), maxSec: 9,
              onResult: (r, sc, res) => { const right = sc >= 75, ok = right && !hinted.size; res.append(h("div.b1-dscore." + scoreTone(sc), h("b", sc), h("span", right ? (hinted.size ? "Đạt, nhưng có dùng gợi ý" : "Đạt rồi!") : "Chưa đạt")), feedback(r, sc, lw, w.py)); finish(ok, right); },
              onSkip: () => finish(false, false) });
            ans.append(cur, h("div.tr-hidden", h("button.b1-link", { onclick: () => finish(false, false, h("div.b1-msg.mid", "Câu này sẽ quay lại ở lượt sau.")) }, "🤔 Chưa nghĩ ra? Xem đáp án")));
            return;
          }
          const inp = h("input.b1-type", { placeholder: "gõ cả câu, ví dụ: wo3 shi4 Yue4nan2ren2", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: false });
          const prev = h("div.b1-typeprev");
          const paintPrev = () => { const v = toMarks(inp.value); prev.innerHTML = ""; if (v.trim()) prev.append(h("span", "Bạn gõ: "), Z.tonePy(v)); };
          inp.addEventListener("input", paintPrev);
          const putTone = t => { const v = inp.value.replace(/\s+$/, ""), m = v.match(/([a-zA-ZüÜvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+)$/); if (!m) return; const word = m[1], ss = splitSyl(word.normalize("NFC").toLowerCase()); const last = ss.pop(), p = Z.parseSyl(last); inp.value = v.slice(0, v.length - word.length) + ss.join("") + Z.markSyl(p.base, t) + " "; paintPrev(); inp.focus(); };
          const keys = h("div.b1-tonekeys", [[1, "ā"], [2, "á"], [3, "ǎ"], [4, "à"]].map(([t, c]) => h("button.b1-tk", { type: "button", title: "Thanh " + t, onclick: () => putTone(t) }, c, h("small", "thanh " + t))),
            h("button.b1-tk", { type: "button", onclick: () => { inp.value += "ü"; paintPrev(); inp.focus(); } }, "ü"), h("button.b1-tk", { type: "button", onclick: () => { inp.value = inp.value.replace(/\S*\s*$/, ""); paintPrev(); inp.focus(); } }, "⌫"));
          const chk = h("button.b1-submit", { onclick: check }, "Kiểm tra");
          let done = false;
          function check() {
            if (done) return; const v = toMarks(inp.value).trim(); if (!v) { inp.focus(); return; } done = true;
            const want = sylOf(w.py), got = sylOf(v);
            const sameBase = want.map(x => x.base).join("") === got.map(x => x.base).join("");
            const toneOk = got.length === want.length && got.every((x, k) => x.tone === want[k].tone || (want[k].tone === 0 && !x.tone));
            const right = sameBase && toneOk, ok = right && !hinted.size;
            inp.disabled = true; chk.disabled = true; keys.remove();
            const rows = want.map((x, k) => { const g = got[k], bOk = g && g.base === x.base, tOk = bOk && (g.tone === x.tone || (x.tone === 0 && !g.tone));
              return h("span.b1-sylchk." + (bOk && tOk ? "ok" : bOk ? "mid" : "bad"), h("b", Z.tonePy(Z.markSyl(x.base, x.tone))), h("small", !g ? "thiếu âm" : !bOk ? "bạn gõ " + Z.markSyl(g.base, g.tone) : tOk ? "✓" : "sai thanh: bạn gõ " + (g.tone ? "thanh " + g.tone : "không dấu"))); });
            finish(ok, right, [h("div.b1-msg" + (ok ? ".good" : right || sameBase ? ".mid" : ".bad"),
              ok ? "✓ Chính xác, đúng cả thanh điệu!" : right ? "Đúng rồi, nhưng có dùng " + hinted.size + " gợi ý nên câu này sẽ quay lại ở lượt sau." : sameBase ? "Đúng chữ, còn sai thanh điệu. Câu này sẽ quay lại ở lượt sau." : "Chưa đúng. Câu này sẽ quay lại ở lượt sau."),
              right ? null : h("div.b1-sylchks", rows)]);
          }
          inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
          ans.append(h("div.b1-typerow", inp, chk), keys, prev, h("div.b1-sub", "Gõ số thanh sau mỗi âm (wo3 shi4), hoặc gõ chữ rồi bấm nút dấu. Thanh nhẹ không cần số. Có dấu cách hay không đều được."));
          setTimeout(() => inp.focus(), 50);
        }
        const qq = h("div.b1-qq");
        stage.append(seg, qq,
          h("div.b1-qbig", h("div.b1-qvi", w.vi)),
          h("div.dv-hint", "Quên từ nào thì bấm vào từ đó để xem pinyin (xếp theo thứ tự câu tiếng Trung)"), chips, ans, foot);
        paintAns();
      } else if (q.k === "typec") {
        /* gõ câu theo cụm: nghe câu, gõ từng cụm; sai cụm nào thì hiện đáp án cụm đó rồi gõ tiếp */
        const w = q.w, cks = q.ck; let ci = 0, allOk = true;
        const inp = h("input.b1-type", { placeholder: "gõ cụm này, ví dụ: wo3 xi3huan", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: false });
        const prev = h("div.b1-typeprev"), slots = h("div.tc-slots"), msg = h("div.tc-msg");
        const paintPrev = () => { const v = toMarks(inp.value); prev.innerHTML = ""; if (v.trim()) prev.append(h("span", "Bạn gõ: "), Z.tonePy(v)); };
        inp.addEventListener("input", paintPrev);
        const putTone = t => { const v = inp.value.replace(/\s+$/, ""), m = v.match(/([a-zA-ZüÜvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+)$/); if (!m) return; const word = m[1], ss = splitSyl(word.normalize("NFC").toLowerCase()); const last = ss.pop(), p = Z.parseSyl(last); inp.value = v.slice(0, v.length - word.length) + ss.join("") + Z.markSyl(p.base, t) + " "; paintPrev(); inp.focus(); };
        const keys = h("div.b1-tonekeys", [[1, "ā"], [2, "á"], [3, "ǎ"], [4, "à"]].map(([t, c]) => h("button.b1-tk", { type: "button", title: "Thanh " + t, onclick: () => putTone(t) }, c, h("small", "thanh " + t))),
          h("button.b1-tk", { type: "button", onclick: () => { inp.value += "ü"; paintPrev(); inp.focus(); } }, "ü"), h("button.b1-tk", { type: "button", onclick: () => { inp.value = inp.value.replace(/\S*\s*$/, ""); paintPrev(); inp.focus(); } }, "⌫"));
        const noTone = h("label.b1-notone", h("input", { type: "checkbox", checked: typeNoTone(), onchange: e => { try { localStorage.setItem(NOTONE, e.target.checked ? "1" : ""); } catch (er) { } } }), " Bỏ qua thanh điệu (luyện dễ hơn)");
        const chk = h("button.b1-submit", { onclick: check }, "Kiểm tra cụm");
        const paintSlots = () => { slots.innerHTML = ""; cks.forEach((c, k) => slots.append(h("span.tc-slot" + (k < ci ? ".done" : k === ci ? ".now" : ""), k < ci ? Z.tonePy(c) : k === ci ? "cụm " + (k + 1) + " ?" : "…"))); };
        function check() {
          const v = toMarks(inp.value).trim(); if (!v) { inp.focus(); return; }
          const want = sylOf(cks[ci]), got = sylOf(v), loose = typeNoTone();
          const sameBase = want.map(x => x.base).join("") === got.map(x => x.base).join("");
          const toneOk = got.length === want.length && got.every((x, k) => x.tone === want[k].tone || (want[k].tone === 0 && !x.tone));
          const ok = sameBase && (loose || toneOk);
          msg.innerHTML = "";
          if (!ok) { allOk = false; msg.append(h("div.b1-msg" + (sameBase ? ".mid" : ".bad"), sameBase ? "Đúng chữ, sai thanh. Cụm đúng: " : "Chưa đúng. Cụm đúng: ", Z.tonePy(cks[ci]))); }
          ci++; inp.value = ""; paintPrev(); paintSlots();
          if (ci >= cks.length) {
            inp.disabled = true; chk.disabled = true; keys.remove(); result(q, allOk); Z.mark(lo(w), w, allOk); say(w);
            foot.append(h("div.b1-msg" + (allOk ? ".good" : ".mid"), allOk ? "✓ Gõ đúng cả câu!" : "Xong câu. Cụm sai sẽ quay lại sau vài câu nữa."), reveal(w), next());
          } else { chk.textContent = "Kiểm tra cụm " + (ci + 1); inp.focus(); }
        }
        inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
        paintSlots();
        stage.append(h("div.b1-qq", "Nghe câu, gõ pinyin từng cụm"),
          h("div.b1-qbig", h("div.b1-qvi", w.vi), h("button.b1-play", { onclick: () => say(w) }, "🔊 nghe câu")),
          slots, h("div.b1-typerow", inp, chk), keys, prev, msg, h("div.b1-sub", "Gõ số thanh sau mỗi âm (wo3 xi3huan), hoặc gõ chữ rồi bấm nút dấu. Gõ xong một cụm bấm Enter."), noTone, foot);
        setTimeout(() => say(w), 300); setTimeout(() => inp.focus(), 50);
      } else if (Z.B1.CAU_KINDS && Z.B1.CAU_KINDS.includes(q.k)) {
        Z.B1.cauDraw(stage, q, lo(q.w), foot, ok => { result(q, ok); foot.append(next()); });
      } else if (q.k === "thucte") {
        Z.B1.thucteDraw(stage, q, l, foot, ok => { result(q, ok); foot.append(next()); });
      } else if (q.k === "traloi") {
        Z.B1.traloiDraw(stage, q, l, foot, ok => { result(q, ok); foot.append(next()); });
      } else if (q.k === "rule") {
        /* quy tắc viết phiên âm (Ngày 5): 4 dạng ghép âm, bắt lỗi, đúng hay sai, nghe rồi viết */
        Z.B1.ruleDraw(stage, q, l, foot, ok => { result(q, ok); foot.append(next()); });
      } else if (q.k === "ini") {
        stage.append(h("div.b1-qq", "Thầy đọc âm nào?"), h("div.b1-qbig", h("button.b1-play.big", { onclick: () => playSound(l, q.s) }, "🔊"), h("small", "Bấm để nghe lại")),
          choose(q.opts, o => o, o => o === q.s.i, ok => { const p = l.prog["ini_" + q.s.i] || (l.prog["ini_" + q.s.i] = { ok: 0, bad: 0 }); ok ? p.ok++ : p.bad++; Z.dirty(l);
            foot.append(h("div.b1-reveal", h("b.b1-ini", q.s.i), h("span", q.s.py), h("small", q.s.like)), next()); }, "ini"), foot);
        setTimeout(() => playSound(l, q.s), 300);
      } else if (q.k === "fin") {
        stage.append(h("div.b1-qq", "Thầy đọc vần nào?"), h("div.b1-qbig", h("button.b1-play.big", { onclick: () => Z.B1.playFinal(l, q.s) }, "🔊"), h("small", "Bấm để nghe lại")),
          choose(q.opts, o => o, o => o === q.s.f, ok => { const p = l.prog["fq_" + q.s.f] || (l.prog["fq_" + q.s.f] = { ok: 0, bad: 0 }); ok ? p.ok++ : p.bad++; Z.dirty(l);
            foot.append(h("div.b1-reveal", h("b.b1-ini", q.s.f), h("span", q.s.solo), h("small", q.s.like)), next()); }, "ini"), foot);
        setTimeout(() => Z.B1.playFinal(l, q.s), 300);
      } else if (q.k === "syl") {
        Z.B1.sylDraw(stage, q, l, foot, ok => { result(q, ok); foot.append(next()); });
      } else if (q.k === "numl") {
        const w = q.w, inp = h("input.b1-type.num", { placeholder: "gõ chữ số, ví dụ 35", inputmode: "numeric", autocomplete: "off" });
        const chk = h("button.b1-submit", { onclick: check }, "Kiểm tra"); let done = false;
        function check() {
          if (done) return; const v = inp.value.replace(/\D/g, ""); if (!v) { inp.focus(); return; } done = true;
          const ok = v === w.digits; result(q, ok); inp.disabled = true; chk.disabled = true; say(w);
          foot.append(h("div.b1-msg" + (ok ? ".good" : ".bad"), ok ? "✓ Chính xác!" : "Chưa đúng, bạn gõ " + v + "."), h("div.b1-reveal", h("div.tr-revrow", h("b.b1-numbig", w.show), Z.tonePy(w.py)), h("span", w.vi)), next());
        }
        inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
        stage.append(h("div.b1-qq", "Nghe rồi gõ bằng chữ số"), h("div.b1-qbig", h("button.b1-play.big", { onclick: () => say(w) }, "🔊"), h("small", w.ctx === "Đọc số này" ? "Bấm để nghe lại" : w.ctx.replace(/^(Nói|Đọc) /, "").replace(/:.*$/, ""))),
          h("div.b1-typerow", inp, chk), foot);
        setTimeout(() => say(w), 300); setTimeout(() => inp.focus(), 50);
      } else if (q.k === "nums") {
        const w = q.w, lw = l;
        const fin = () => { if (!foot.querySelector(".b1-submit")) foot.append(h("div.b1-reveal", h("div.tr-revrow", Z.tonePy(w.py), h("button.b1-play", { onclick: () => say(w) }, "🔊")), h("span", w.vi)), next()); };
        cur = Z.B1.speakBox(lw, { target: { hz: w.hz, py: w.py, vi: w.vi }, maxSec: 8,
          onResult: (r, sc, res) => { const ok = sc >= 75; result(q, ok); res.append(h("div.b1-dscore." + scoreTone(sc), h("b", sc), h("span", ok ? "Đạt rồi!" : "Chưa đạt, câu này sẽ quay lại sau.")), feedback(r, sc, lw, w.py)); fin(); },
          onSkip: () => { result(q, false); fin(); } });
        stage.append(h("div.b1-qq", w.ctx), h("div.b1-qbig", h("div.b1-numbig", w.show)),
          h("div.b1-peek", h("button.b1-link", { onclick: e => { e.currentTarget.parentNode.replaceWith(h("div.b1-qpy", Z.tonePy(w.py))); say(w); } }, "👀 Chưa nhớ? Xem pinyin và nghe mẫu")), cur, foot);
      } else if (q.k === "speak") {
        const w = q.w, lw = lo(w);
        const show = () => { const p = stage.querySelector(".b1-peek"); if (p) p.replaceWith(h("div.b1-qpy", Z.tonePy(w.py))); };
        const fin = () => { show(); if (!foot.querySelector(".b1-submit")) foot.append(reveal(w), next()); };
        cur = Z.B1.speakBox(lw, { target: { hz: w.hz, py: w.py, vi: w.vi }, ref: () => refOf(lw, w), maxSec: 7,
          onResult: (r, sc, res) => { const ok = sc >= 75; result(q, ok); Z.mark(lw, w, ok); res.append(h("div.b1-dscore." + scoreTone(sc), h("b", sc), h("span", ok ? "Đạt rồi!" : "Chưa đạt, từ này sẽ quay lại sau.")), feedback(r, sc, lw, w.py)); fin(); },
          onSkip: () => { result(q, false); fin(); } });
        stage.append(h("div.b1-qq", "Nói từ này bằng tiếng Trung"), h("div.b1-qbig", h("div.b1-qvi", w.vi)),
          h("div.b1-peek", h("button.b1-link", { onclick: () => { show(); say(w); } }, "👀 Chưa nhớ? Xem pinyin và nghe mẫu")), cur, foot);
      } else if (q.k === "xep") {
        const w = q.w, want = pyToks(w.py), extra = ["bù", "méi", "ma", "le", "wǒ", "nǐ", "de", "xǐhuan", "yǒu", "hǎo"].filter(t => !want.map(normT).includes(t));
        const tiles = shuffle(want.concat(shuffle(extra).slice(0, 2)).map((t, k) => ({ t, k })));
        const ans = h("div.tr-ans"), bank = h("div.tr-tiles"); let picked = [], checked = false;
        const chk = h("button.b1-submit", { onclick: () => {
          if (checked) return; checked = true; const ok = picked.map(p => normT(p.t)).join(" ") === want.map(normT).join(" ");
          result(q, ok); Z.mark(lo(w), w, ok); paint(); say(w);
          foot.append(h("div.b1-msg" + (ok ? ".good" : ".bad"), ok ? "✓ Chính xác!" : "Chưa đúng. Câu đúng là:"), reveal(w), next());
        } }, "Kiểm tra");
        const paint = () => {
          ans.innerHTML = ""; bank.innerHTML = "";
          if (!picked.length) ans.append(h("span.tr-ph", "Bấm các thẻ bên dưới theo đúng thứ tự"));
          picked.forEach((p, n) => ans.append(h("button.tr-tile.in", { disabled: checked, onclick: () => { picked.splice(n, 1); paint(); } }, Z.tonePy(p.t))));
          tiles.forEach(p => bank.append(h("button.tr-tile", { disabled: checked || picked.includes(p), onclick: () => { picked.push(p); paint(); } }, Z.tonePy(p.t))));
          chk.disabled = checked || !picked.length;
        };
        stage.append(h("div.b1-qq", "Xếp thẻ thành câu tiếng Trung"), h("div.b1-qbig", h("div.b1-qvi", w.vi)), ans, bank, h("div.b1-acts", chk, h("button.b1-link", { onclick: () => { if (!checked) { picked = []; paint(); } } }, "↺ Xếp lại")), foot);
        paint();
      } else if (q.k === "match") {
        const left = shuffle(q.ws.slice()), rightC = shuffle(q.ws.slice()); let selL = null, selR = null, got = 0, miss = 0;
        const colL = h("div.b1-mcol"), colR = h("div.b1-mcol");
        const tryPair = () => {
          if (!selL || !selR) return;
          const a = selL, b = selR; selL = selR = null;
          if (a._w === b._w) { a.classList.add("done"); b.classList.add("done"); a.disabled = b.disabled = true; got++; say(a._w); if (got === q.ws.length) { result(q, !miss); foot.append(h("div.b1-msg" + (miss ? ".mid" : ".good"), miss ? "Xong, sai " + miss + " lần." : "✓ Ghép đúng hết!"), next()); } }
          else { miss++; a.classList.add("no"); b.classList.add("no"); setTimeout(() => { a.classList.remove("no", "sel"); b.classList.remove("no", "sel"); }, 500); }
          a.classList.remove("sel"); b.classList.remove("sel");
        };
        left.forEach(w => { const b = h("button.b1-opt.pyo", { onclick: () => { if (selL) selL.classList.remove("sel"); selL = b; b.classList.add("sel"); tryPair(); } }, Z.tonePy(w.py)); b._w = w; colL.append(b); });
        rightC.forEach(w => { const b = h("button.b1-opt", { onclick: () => { if (selR) selR.classList.remove("sel"); selR = b; b.classList.add("sel"); tryPair(); } }, w.vi); b._w = w; colR.append(b); });
        stage.append(h("div.b1-qq", "Nối phiên âm với nghĩa đúng"), h("div.b1-match", colL, colR), foot);
      }
    }
    draw();
  }
  /* ===== Tốc độ đọc chung (🐢 chậm cho người mới): áp dụng cho giọng thầy, giọng Gemini và máy đọc, web nhớ lựa chọn ===== */
  const RATEKEY = "lse_zh_rate", RATES = [["🐢 Chậm", 0.7], ["Vừa", 0.85], ["Thường", 1]];
  Z.baseRate = () => { try { const v = +localStorage.getItem(RATEKEY); return RATES.some(r => r[1] === v) ? v : 0.85; } catch (e) { return 0.85; } };
  Z.rate = Z.baseRate();
  let pill = null;
  function speedPill() {
    if (!pill) {
      pill = h("div.zh-speedpill", { title: "Tốc độ đọc" }, h("span.zh-sp-lab", "Tốc độ đọc"));
      RATES.forEach(([t, v]) => pill.append(h("button", { "data-v": v, onclick: () => { try { localStorage.setItem(RATEKEY, v); } catch (e) { } Z.rate = v; paint(); toast(t.replace("🐢 ", "") + ": " + (v === 1 ? "tốc độ thường" : "đọc chậm lại " + Math.round(100 - v * 100) + "%"), 1500); } }, t)));
      document.body.append(pill);
      window.addEventListener("hashchange", () => { pill.hidden = !/^#\/teacher\/zh/.test(location.hash); });
    }
    const paint = () => { const cur = Z.baseRate(); pill.querySelectorAll("button").forEach(b => b.classList.toggle("on", +b.dataset.v === cur)); };
    pill.hidden = !/^#\/teacher\/zh/.test(location.hash); paint();
  }
  Z.B1 = { tabify, speedPill, quiz, ensureTeacher, SOUNDS, ROWS, BY, splitVoiced, practiceRow, practiceGroup, feedback, scoreTone, sayItem, refOf, hasTeacher, playSound, soundClip, playF32, vocabGroup, picCell, drawPic, voiceMissing };
})(window.LSE);
