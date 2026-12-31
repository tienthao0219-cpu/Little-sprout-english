/* Khu giáo viên › 🀄 Tự học tiếng Trung (chỉ cô thấy)
   - Mỗi bài: từ vựng (chữ Hán, pinyin, nghĩa), câu mẫu, lý thuyết, giọng thầy đọc từng từ, các bộ bài tập, tiến độ ôn.
   - Gemini (qua Apps Script, khoá không lộ ra trình duyệt): đọc PDF bài học, nối giọng thầy với từng từ, chấm phát âm, soạn bài tập, trả lời câu hỏi.
   - Lưu trữ: Google Drive của cô (qua Apps Script). File âm thanh được nhớ tạm trong trình duyệt (IndexedDB) để lần sau mở nhanh.
   - Chế độ DEMO (chưa có apiUrl): lưu hết trong trình duyệt, không có Gemini. */
(function (L) {
  "use strict";
  const { h, toast, modal, confirmBox, uid, shuffle, fmtDate } = L;
  const isDemo = () => L.api.isDemo();
  const go = p => L.go("/teacher/zh" + (p ? "/" + p : ""));

  /* ============================================================
     1. IndexedDB nhỏ: files (bản sao file âm thanh/PDF) + lessons (chỉ dùng ở DEMO)
     ============================================================ */
  let dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise((res, rej) => {
      if (!window.indexedDB) { rej(new Error("Trình duyệt không hỗ trợ IndexedDB")); return; }
      const r = indexedDB.open("lse_zh", 1);
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains("files")) d.createObjectStore("files"); if (!d.objectStoreNames.contains("lessons")) d.createObjectStore("lessons"); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbP;
  }
  async function idb(store, mode, fn) {
    const d = await db();
    return new Promise((res, rej) => { const tx = d.transaction(store, mode), st = tx.objectStore(store); const r = fn(st); tx.oncomplete = () => res(r && "result" in r ? r.result : undefined); tx.onerror = () => rej(tx.error); });
  }
  const idbGet = (s, k) => idb(s, "readonly", st => st.get(k)).catch(() => undefined);
  const idbPut = (s, k, v) => idb(s, "readwrite", st => st.put(v, k)).catch(() => undefined);
  const idbDel = (s, k) => idb(s, "readwrite", st => st.delete(k)).catch(() => undefined);
  const idbAll = s => idb(s, "readonly", st => st.getAll()).catch(() => []);

  const b64ToBlob = (b64, mime) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: mime || "application/octet-stream" }); };

  /* ============================================================
     2. Lưu trữ bài học + file
     ============================================================ */
  const store = {
    async list() {
      if (isDemo()) return (await idbAll("lessons")).map(l => ({ id: l.id, title: l.title, updated: l.updated, meta: lessonMeta(l) }));
      return (await L.api.call("zhList")).list || [];
    },
    async get(id) {
      if (isDemo()) { const l = await idbGet("lessons", id); if (!l) throw new Error("Không tìm thấy bài này"); return l; }
      return (await L.api.call("zhGet", { id })).lesson;
    },
    async save(l) {
      l.updated = new Date().toISOString(); l.meta = Object.assign({}, l.meta, { known: knownCount(l) });
      if (isDemo()) { await idbPut("lessons", l.id, JSON.parse(JSON.stringify(l))); return; }
      await L.api.call("zhSave", { lesson: l });
    },
    async del(id) {
      if (isDemo()) { await idbDel("lessons", id); return; }
      await L.api.call("zhDelete", { id });
    },
    /** gửi 1 file lên Drive, trả về {id, name, mime, size} */
    async putFile(file) {
      let mime = file.type || (/\.pdf$/i.test(file.name) ? "application/pdf" : /\.(m4a|mp4)$/i.test(file.name) ? "audio/mp4" : /\.mp3$/i.test(file.name) ? "audio/mpeg" : /\.wav$/i.test(file.name) ? "audio/wav" : /\.aac$/i.test(file.name) ? "audio/aac" : /\.ogg$/i.test(file.name) ? "audio/ogg" : /\.(jpe?g)$/i.test(file.name) ? "image/jpeg" : /\.png$/i.test(file.name) ? "image/png" : "application/octet-stream");
      if (/^image\//.test(mime)) { file = await shrinkImage(file); mime = file.type; }   // ảnh chụp màn hình: thu nhỏ cho nhẹ
      if (file.size > 19 * 1024 * 1024) throw new Error("“" + file.name + "” nặng quá 19 MB. Cô cắt nhỏ file rồi gửi lại nhé.");
      const blob = new Blob([await file.arrayBuffer()], { type: mime });
      let id;
      if (isDemo()) id = uid("f");
      else { const r = await L.api.call("zhFilePut", { fileName: file.name, mimeType: mime, data: await L.fileToBase64(file) }); id = r.fileId; }
      await idbPut("files", id, blob);
      return { id, name: file.name, mime, size: file.size };
    },
    /** lấy file (ưu tiên bản đã nhớ trong trình duyệt) */
    async fileBlob(id) {
      const c = await idbGet("files", id);
      if (c) return c;
      if (isDemo()) throw new Error("Không còn file này trong trình duyệt.");
      const r = await L.api.call("zhFileGet", { fileId: id });
      const b = b64ToBlob(r.data, r.mimeType);
      await idbPut("files", id, b);
      return b;
    }
  };
  /** ảnh -> JPEG rộng tối đa 1000px (ảnh chụp màn hình điện thoại rất cao: giữ nguyên tỉ lệ, chữ vẫn đọc rõ) */
  async function shrinkImage(file) {
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const k = Math.min(1, 1000 / img.naturalWidth, 2400 / img.naturalHeight);
      const cv = document.createElement("canvas"); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      const blob = await new Promise(res => cv.toBlob(res, "image/jpeg", 0.85));
      if (!blob) return file;
      return new File([blob], String(file.name || "anh").replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
    } catch (e) { return file; }
  }
  async function ai(mode, payload) {
    if (isDemo()) throw new Error("Chế độ DEMO chưa nối Gemini. Cô cần dán địa chỉ Apps Script vào js/config.js.");
    const lim = mode === "pron" ? 75000 : 240000;
    let tm; const late = new Promise((_, rej) => { tm = setTimeout(() => rej(new Error("Gemini chưa trả lời sau " + Math.round(lim / 1000) + " giây. Bấm nộp chấm lại nhé.")), lim); });
    try { const r = await Promise.race([L.api.call("zhAi", Object.assign({ mode }, payload)), late]); return r.raw || {}; }
    finally { clearTimeout(tm); }
  }

  /* ============================================================
     3. Pinyin & thanh điệu
     ============================================================ */
  const TONE_CH = { "ā": ["a", 1], "á": ["a", 2], "ǎ": ["a", 3], "à": ["a", 4], "ē": ["e", 1], "é": ["e", 2], "ě": ["e", 3], "è": ["e", 4], "ī": ["i", 1], "í": ["i", 2], "ǐ": ["i", 3], "ì": ["i", 4], "ō": ["o", 1], "ó": ["o", 2], "ǒ": ["o", 3], "ò": ["o", 4], "ū": ["u", 1], "ú": ["u", 2], "ǔ": ["u", 3], "ù": ["u", 4], "ǖ": ["ü", 1], "ǘ": ["ü", 2], "ǚ": ["ü", 3], "ǜ": ["ü", 4], "ń": ["n", 2], "ň": ["n", 3], "ǹ": ["n", 4] };
  const MARKS = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", "ü": "ǖǘǚǜ" };
  /** "nǐ" -> {base:"ni", tone:3}; "ni3" -> tone 3 */
  function parseSyl(s) {
    s = String(s || "").normalize("NFC").toLowerCase();
    let tone = 0, base = "";
    for (const ch of s) { if (TONE_CH[ch]) { base += TONE_CH[ch][0]; tone = TONE_CH[ch][1]; } else base += ch; }
    const m = base.match(/^([a-zü:v]+)([0-5])$/); if (m) { base = m[1]; tone = +m[2] % 5; }
    return { base: base.replace(/v|u:/g, "ü"), tone };
  }
  /** đặt dấu thanh đúng nguyên âm: a/e trước, "ou" -> o, còn lại nguyên âm cuối */
  function markSyl(base, tone) {
    if (!tone || tone > 4) return base;
    let i = base.search(/[ae]/);
    if (i < 0) i = base.indexOf("ou");
    if (i < 0) { for (let k = base.length - 1; k >= 0; k--) if ("iouü".includes(base[k])) { i = k; break; } }
    if (i < 0) return base;
    const v = base[i]; return base.slice(0, i) + (MARKS[v] ? MARKS[v][tone - 1] : v) + base.slice(i + 1);
  }
  const sylls = py => String(py || "").normalize("NFC").replace(/[，。！？、,.!?;；：:“”"()（）]/g, " ").split(/[\s'’-]+/).filter(Boolean);
  const SYLX = /(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|ang|eng|ing|ong|ian|iao|uai|uan|üan|ai|ao|an|ei|en|er|ia|ie|in|iu|ou|ua|uo|ui|un|üe|ue|ün|a|o|e|i|u|ü)(?![aeiouü])/g;
  /** một từ viết liền -> các âm tiết, giữ dấu (xǐhuan -> xǐ, huan; huār, yǒudiǎnr: r dính vào âm cuối) */
  function cutSyl(word) {
    const cs = Array.from(word), b = cs.map(c => parseSyl(c).base).join(""), er = b.length > 2 && /[^e]r$/.test(b) ? 1 : 0, core = er ? b.slice(0, -1) : b, m = core.match(SYLX);
    if (!m || m.join("") !== core) return [word];
    const out = []; let k = 0; m.forEach(s => { out.push(cs.slice(k, k + s.length).join("")); k += s.length; });
    if (er) out[out.length - 1] += cs[cs.length - 1];
    return out;
  }
  /** viết rời từng âm cho dễ nhìn dấu và tô màu từng âm: zhīdào -> zhī dào */
  const spacedPy = py => String(py || "").normalize("NFC").replace(/[a-zA-ZüÜ\u00c0-\u024f]+/g, w => cutSyl(w).join(" "));
  const isHan = ch => /[\u3400-\u9fff\uf900-\ufaff]/.test(ch);
  /** chữ Hán tô màu theo thanh (khi số chữ khớp số âm tiết) */
  function toneHz(hz, py, cls) {
    const chars = Array.from(String(hz || "")), ss = sylls(py), hanN = chars.filter(isHan).length;
    const wrap = h("span.zh-hz" + (cls ? "." + cls : ""));
    if (!ss.length || hanN !== ss.length) { wrap.textContent = hz || ""; return wrap; }
    let k = 0;
    chars.forEach(ch => { if (isHan(ch)) { const t = parseSyl(ss[k++]).tone; wrap.append(h("span.zt" + t, ch)); } else wrap.append(ch); });
    return wrap;
  }
  function tonePy(py) { const w = h("span.zh-py"); sylls(py).forEach((s, i) => { if (i) w.append(" "); w.append(h("span.zt" + parseSyl(s).tone, s)); }); return w; }
  /** các cách viết pinyin sai thanh (để làm câu hỏi chọn thanh đúng) */
  function toneVariants(py, n) {
    /* tách từng âm THẬT của câu (zhīdào = zhī + dào), chỉ đổi dấu ở âm có dấu; đáp án đúng luôn là đúng nguyên chữ trong bài */
    const right = String(py || "").normalize("NFC").replace(/[!?.,，。！？]+\s*$/, ""), ss = [];
    const LET = /[a-zA-ZüÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈŌÓǑÒ]+/g, plain = c => { const b = parseSyl(c).base; return c === c.toLowerCase() ? b : b.toUpperCase(); };
    for (const m of right.matchAll(LET)) { let k = m.index; cutSyl(m[0]).forEach(x => { ss.push({ at: k, len: x.length, base: Array.from(x).map(plain).join(""), tone: parseSyl(x).tone }); k += x.length; }); }
    const can = ss.map((s, i) => i).filter(i => ss[i].tone); if (!can.length) return [];
    const put = (s, t) => { const lo = s.base.toLowerCase(), mk = Array.from(markSyl(lo, t)), a = Array.from(s.base), i = mk.findIndex((c, k) => c !== lo[k]); if (i >= 0) a[i] = a[i] === a[i].toLowerCase() ? mk[i] : mk[i].toUpperCase(); return a.join(""); };
    const make = ts => { let o = right; for (let i = ss.length - 1; i >= 0; i--) if (ts[i] !== ss[i].tone) o = o.slice(0, ss[i].at) + put(ss[i], ts[i]) + o.slice(ss[i].at + ss[i].len); return o; };
    const flat = s => s.toLowerCase().replace(/[^a-zü\u00c0-\u024f]/g, ""), B1 = L.zh && L.zh.B1, spoken = B1 && B1.sandhi && B1.sandhi(right);
    const out = new Set(), ban = new Set([flat(right), spoken ? flat(spoken) : ""]);   // cách đọc thật khi nói (nǐ hǎo đọc ní hǎo) cũng là đúng: không đưa ra làm đáp án sai
    for (let tries = 0; out.size < n && tries < 80; tries++) {
      const ts = ss.map(s => s.tone), chg = [can[Math.floor(Math.random() * can.length)]];
      if (can.length > 1 && Math.random() < .4) chg.push(can[Math.floor(Math.random() * can.length)]);
      chg.forEach(i => { let t; do { t = 1 + Math.floor(Math.random() * 4); } while (t === ss[i].tone); ts[i] = t; });
      const v = make(ts); if (!ban.has(flat(v))) out.add(v);
    }
    return [right, ...out];
  }

  /* ============================================================
     4. Âm thanh: phát đoạn giọng thầy, đọc máy (TTS), ghi âm, WAV, đường cao độ
     ============================================================ */
  let ctx = null;
  const AC = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) throw new Error("Trình duyệt chưa hỗ trợ âm thanh. Cô dùng Chrome hoặc Safari bản mới nhé."); ctx = new C(); } if (ctx.state !== "running" && ctx.state !== "closed") { try { ctx.resume(); } catch (e) { } } return ctx; };
  const bufCache = new Map();
  /* iPad/iPhone: sau khi ghi âm (đổi chế độ micro) hoặc khi máy khoá màn hình, AudioContext bị "treo" (interrupted/suspended)
     và chỉ chạy lại khi được gọi NGAY trong lúc chạm. Mỗi lần chạm trong góc tiếng Trung: mở lại âm thanh + mở khoá giọng đọc của máy. */
  let audioOk = false, ttsOk = false;
  const inZh = () => /^#\/teacher\/zh/.test(location.hash || "");
  function kick() {
    if (!ctx && !inZh()) return;
    try {
      const c = AC();
      if (c.state !== "running") { try { c.resume(); } catch (e) { } }
      if (!audioOk || c.state !== "running") { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); audioOk = true; }
    } catch (e) { }
    if (!ttsOk && window.speechSynthesis) { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "zh-CN"; speechSynthesis.speak(u); ttsOk = true; } catch (e) { } }
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(ev => document.addEventListener(ev, kick, true));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && ctx && ctx.state !== "running") { try { ctx.resume(); } catch (e) { } } });
  /* nút vừa bấm mà âm thanh cần tải: nhấp nháy viền để biết web đang lấy giọng, không phải bấm hụt */
  let lastBtn = null, lastAt = 0, waitT = null;
  document.addEventListener("pointerdown", e => { const b = e.target && e.target.closest && e.target.closest("button"); if (b) { lastBtn = b; lastAt = Date.now(); } }, true);
  function waitOn() { if (lastBtn && lastBtn.isConnected && Date.now() - lastAt < 1500) { lastBtn.classList.add("zh-wait"); clearTimeout(waitT); waitT = setTimeout(waitOff, 15000); } }
  function waitOff() { clearTimeout(waitT); document.querySelectorAll(".zh-wait").forEach(b => b.classList.remove("zh-wait")); }
  async function decodeBlob(blob) {
    const ab = await blob.arrayBuffer(), c = AC();
    try { return await new Promise((res, rej) => { const p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }); }
    catch (e) { throw new Error("Trình duyệt không đọc được âm thanh này (mã lỗi: " + ((e && e.name) || "?") + ", " + (blob.type || "không rõ loại") + "). Cô chụp màn hình gửi mình nhé."); }
  }
  async function fileBuf(id) {
    if (bufCache.has(id)) return bufCache.get(id);
    waitOn();
    const p = store.fileBlob(id).then(decodeBlob);
    bufCache.set(id, p); p.catch(() => { bufCache.delete(id); waitOff(); });
    return p;
  }
  let playing = null;
  function stopAudio() { if (playing) { try { playing.stop(); } catch (e) { } playing = null; } try { speechSynthesis.cancel(); } catch (e) { } }
  function playBuf(buf, s, e) {
    stopAudio(); waitOff();
    const rate = +L.zh.rate || 1;   // L.zh.rate < 1: đọc chậm lại (vd. Gấu Trúc hỏi), giữ nguyên độ cao giọng
    s = Math.max(0, s || 0); const end = e ? Math.min(buf.duration, e) : buf.duration, len = Math.max(0.05, end - s);
    if (rate !== 1) { try { return slowPlay(buf, s, len, rate); } catch (er) { console.warn(er); } }
    const c = AC(), src = c.createBufferSource(); src.buffer = buf;
    // vào và ra nhẹ vài chục mili giây để đoạn cắt không bị "bụp" hay rung ở cuối
    try {
      const g = c.createGain(), t0 = c.currentTime || 0, fi = Math.min(0.015, len / 4), fo = Math.min(0.06, len / 3);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + fi);
      g.gain.setValueAtTime(1, t0 + len - fo); g.gain.linearRampToValueAtTime(0, t0 + len);
      src.connect(g); g.connect(c.destination);
    } catch (er) { src.connect(c.destination); }
    src.start(0, s, len); playing = src;
    return new Promise(r => { src.onended = r; });
  }
  /** phát chậm mà KHÔNG làm giọng trầm xuống: cắt đoạn thành WAV rồi cho thẻ <audio> phát chậm (trình duyệt giữ cao độ) */
  function slowPlay(buf, s, len, rate) {
    const sr = buf.sampleRate, a0 = Math.floor(s * sr), n = Math.max(1, Math.floor(len * sr)), ch = buf.numberOfChannels, x = new Float32Array(n);
    for (let k = 0; k < ch; k++) { const d = buf.getChannelData(k); for (let i = 0; i < n && a0 + i < d.length; i++) x[i] += d[a0 + i] / ch; }
    const fi = Math.min(n >> 2, Math.floor(0.015 * sr)), fo = Math.min(n / 3 | 0, Math.floor(0.06 * sr));
    for (let i = 0; i < fi; i++) x[i] *= i / fi;
    for (let i = 0; i < fo; i++) x[n - 1 - i] *= i / fo;
    const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(wavB64(x, sr)), c => c.charCodeAt(0))], { type: "audio/wav" }));
    const a = new Audio(url); a.setAttribute("playsinline", "");
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (er) { }
    a.defaultPlaybackRate = rate; a.playbackRate = rate;
    let done; const p = new Promise(r => { done = r; });
    const fin = () => { URL.revokeObjectURL(url); done(); };
    a.onended = fin; a.onerror = fin;
    playing = { stop: () => { try { a.pause(); } catch (er) { } fin(); } };
    // iPad có thể chặn thẻ <audio> khi không đang chạm: lúc đó phát bằng Web Audio ở tốc độ thường cho chắc có tiếng
    a.play().catch(() => { URL.revokeObjectURL(url); const r = L.zh.rate; L.zh.rate = 1; try { playBuf(buf, s, s + len).then(done, done); } finally { L.zh.rate = r; } });
    return p;
  }
  const clipRange = (clip, dur) => ({ s: Math.max(0, (+clip.s || 0) - 0.08), e: clip.e ? Math.min(dur, +clip.e + 0.12) : dur });
  async function playClip(clip) { const b = await fileBuf(clip.f), r = clipRange(clip, b.duration); return playBuf(b, r.s, r.e); }
  let zhVoice = null;
  function pickVoice() {   // ưu tiên giọng nữ rõ (giọng nam máy đọc thường trầm, khó nghe)
    try { const vs = speechSynthesis.getVoices(), cn = vs.filter(v => /zh[-_]CN/i.test(v.lang)), fem = /ting|mei-?jia|xiaoxiao|xiaoyi|huihui|yaoyao|google|female|nữ/i;
      zhVoice = cn.find(v => fem.test(v.name) && !/li-?mu|yunxi|yunyang|kangkang|male/i.test(v.name)) || cn[0] || vs.find(v => /^zh/i.test(v.lang)) || null; } catch (e) { } }
  try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { }
  /* máy đọc. iPad/Safari: gọi speak() ngay sau cancel() thì câu mới hay bị bỏ mất (không ra tiếng).
     Nên: máy đang rảnh thì đọc luôn; đang đọc dở thì dừng rồi chờ một nhịp mới đọc; không thấy bắt đầu thì đọc lại một lần. */
  let ttsSeq = 0;
  function tts(text, rate) {
    return new Promise(res => {
      try {
        const busy = window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending);
        if (playing) { try { playing.stop(); } catch (e) { } playing = null; }
        if (busy) { try { speechSynthesis.cancel(); } catch (e) { } }
        waitOff(); if (!zhVoice) pickVoice();
        const my = ++ttsSeq;
        const mk = () => { const u = new SpeechSynthesisUtterance(text); u.lang = "zh-CN"; if (zhVoice) u.voice = zhVoice; u.rate = (rate || 0.8) * (+L.zh.rate || 1); return u; };
        let started = false, finished = false;
        const fin = () => { if (!finished) { finished = true; res(); } };
        const go = (again) => {
          if (my !== ttsSeq) return fin();
          const u = mk(); u.onstart = () => { started = true; }; u.onend = fin; u.onerror = e => { if (!again && !started && e && e.error !== "interrupted" && e.error !== "canceled") go(true); else fin(); };
          try { speechSynthesis.speak(u); } catch (e) { return fin(); }
          if (!again) setTimeout(() => { if (!started && !finished && my === ttsSeq && !speechSynthesis.speaking) { try { speechSynthesis.cancel(); } catch (e) { } setTimeout(() => go(true), 60); } }, 1300);
          else setTimeout(fin, 6000);
        };
        if (busy) setTimeout(() => go(false), 80); else go(false);
        if (!zhVoice) toast("Máy này chưa có giọng đọc tiếng Trung, có thể sẽ không nghe được 🙏", 3500);
      } catch (e) { res(); }
    });
  }
  /** nghe một từ: ưu tiên giọng thầy, không có thì máy đọc */
  /** giọng Gemini thường có khoảng lặng dài ở đầu và cuối: tìm đoạn có tiếng để phát ngay, không phải chờ */
  const voicedCache = new WeakMap();
  function voiced(buf) {
    if (voicedCache.has(buf)) return voicedCache.get(buf);
    let r = [0, buf.duration];
    try {
      const d = buf.getChannelData(0), sr = buf.sampleRate, n = d.length; let pk = 0;
      for (let i = 0; i < n; i += 4) { const a = Math.abs(d[i]); if (a > pk) pk = a; }
      const th = Math.max(0.01, pk * 0.06), win = Math.max(1, Math.floor(sr * 0.01));
      const loud = i => { let m = 0; for (let j = i; j < Math.min(n, i + win); j++) { const a = Math.abs(d[j]); if (a > m) m = a; } return m > th; };
      let a = 0; while (a < n && !loud(a)) a += win;
      let b = n - win; while (b > a && !loud(b)) b -= win;
      if (a < n) r = [Math.max(0, a / sr - 0.06), Math.min(buf.duration, (b + win) / sr + 0.12)];
    } catch (e) { }
    voicedCache.set(buf, r); return r;
  }
  /** chờ tải giọng tối đa ms; tải chậm (lần đầu trên máy mới) thì trả null để đọc tạm bằng giọng máy, file vẫn tải tiếp cho lần sau */
  const quick = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  async function sayWord(w, rate) {
    try {
      if (w && w.clip && w.clip.f) {
        const fresh = !bufCache.has(w.clip.f), b = fresh ? await quick(fileBuf(w.clip.f), 2500) : await fileBuf(w.clip.f);
        if (b) { const r = clipRange(w.clip, b.duration); return await playBuf(b, r.s, r.e); }
        return tts(w.hz || w.py, rate);
      }
    } catch (e) { toast(e.message, 3500); }
    try { if (w && w.ai) { const b = await fileBuf(w.ai), r = voiced(b); return await playBuf(b, r[0], r[1]); } } catch (e) { console.warn(e); }
    return tts(w.hz || w.py, rate);
  }
  /** nguồn âm thanh của một từ: giọng thầy > giọng Gemini đọc sẵn > máy đọc */
  const voiceKind = w => w && w.clip ? "teacher" : w && w.ai ? "ai" : "tts";
  /** AudioBuffer (đoạn s..e) -> mono 16 kHz Float32 */
  async function toMono16k(buf, s, e) {
    s = Math.max(0, s || 0); e = Math.min(buf.duration, e || buf.duration);
    const sr = 16000, len = Math.max(1, Math.ceil((e - s) * sr));
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = new O(1, len, sr);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start(0, s, e - s);
    // iPad đôi khi không bao giờ báo xong khi đang bận micro: chờ tối đa 8 giây rồi báo lỗi để chỗ gọi xử lý tiếp
    const r = await new Promise((res, rej) => { const tm = setTimeout(() => rej(new Error("Chưa xử lý được âm thanh, thử lại nhé.")), 8000); off.oncomplete = ev => { clearTimeout(tm); res(ev.renderedBuffer); }; const p = off.startRendering(); if (p && p.then) p.then(b => { clearTimeout(tm); res(b); }, e => { clearTimeout(tm); rej(e); }); });
    return r.getChannelData(0).slice(0);
  }
  function wavB64(x, sr) {
    const n = x.length, ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const s = Math.max(-1, Math.min(1, x[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
    const bytes = new Uint8Array(ab); let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  /** cắt bớt khoảng lặng đầu/cuối (mono 16 kHz) */
  function trimSilence(x) {
    const fr = 320, n = Math.floor(x.length / fr); if (n < 4) return x;
    const rms = []; for (let i = 0; i < n; i++) { let s = 0; for (let j = i * fr; j < (i + 1) * fr; j++) s += x[j] * x[j]; rms.push(Math.sqrt(s / fr)); }
    const mx = Math.max(...rms); if (mx < 0.01) return x;
    const th = Math.max(0.012, mx * 0.12); let a = rms.findIndex(r => r > th), b = n - 1 - rms.slice().reverse().findIndex(r => r > th);
    a = Math.max(0, a - 10); b = Math.min(n - 1, b + 14);
    return x.slice(a * fr, (b + 1) * fr);
  }
  const peak = x => { let m = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > m) m = a; } return m; };

  /** đường cao độ (bán âm so với giọng giữa của chính người nói), dùng để so hình dáng thanh điệu */
  function pitchTrack(x, sr) {
    const win = 640, hop = 160, minLag = Math.floor(sr / 420), maxLag = Math.floor(sr / 70), out = [];
    let maxE = 0; const es = [];
    for (let p = 0; p + win + maxLag < x.length; p += hop) { let e = 0; for (let i = 0; i < win; i++) e += x[p + i] * x[p + i]; es.push(e); if (e > maxE) maxE = e; }
    for (let k = 0, p = 0; p + win + maxLag < x.length; p += hop, k++) {
      if (es[k] < maxE * 0.03) { out.push(null); continue; }
      let best = 0, bestLag = 0;
      for (let lag = minLag; lag <= maxLag; lag++) {
        let num = 0, e1 = 0, e2 = 0;
        for (let i = 0; i < win; i++) { const a = x[p + i], b = x[p + i + lag]; num += a * b; e1 += a * a; e2 += b * b; }
        const r = num / Math.sqrt(e1 * e2 + 1e-12); if (r > best) { best = r; bestLag = lag; }
      }
      out.push(best > 0.62 ? sr / bestLag : null);
    }
    const f = out.slice(); for (let i = 2; i < f.length - 2; i++) { const w = out.slice(i - 2, i + 3).filter(Boolean); f[i] = out[i] && w.length >= 3 ? w.sort((a, b) => a - b)[Math.floor(w.length / 2)] : out[i]; }
    const voiced = f.filter(Boolean); if (voiced.length < 5) return null;
    const med = voiced.slice().sort((a, b) => a - b)[Math.floor(voiced.length / 2)];
    let st = f.map(v => v ? 12 * Math.log2(v / med) : null);
    st = st.map(v => v == null ? null : v > 9 ? v - 12 : v < -9 ? v + 12 : v);
    const a = st.findIndex(v => v != null), b = st.length - 1 - st.slice().reverse().findIndex(v => v != null);
    return st.slice(a, b + 1);
  }
  function drawPitch(canvas, tracks) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = canvas.clientWidth || 320, H = canvas.clientHeight || 150;
    canvas.width = W * dpr; canvas.height = H * dpr; const g = canvas.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
    const y = st => H / 2 - st / 9 * (H / 2 - 12);
    g.strokeStyle = "rgba(43,53,80,.08)"; g.lineWidth = 1; [-6, -3, 0, 3, 6].forEach(s => { g.beginPath(); g.moveTo(0, y(s)); g.lineTo(W, y(s)); g.stroke(); });
    g.fillStyle = "rgba(103,114,141,.8)"; g.font = "11px Nunito,sans-serif"; g.fillText("cao", 6, 13); g.fillText("thấp", 6, H - 5);
    tracks.forEach(t => {
      if (!t.data) return; const n = t.data.length; g.strokeStyle = t.color; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round";
      let pen = false; g.beginPath();
      t.data.forEach((v, i) => { const X = 30 + (W - 40) * (n < 2 ? 0 : i / (n - 1)); if (v == null) { pen = false; return; } const Y = y(Math.max(-9, Math.min(9, v))); if (pen) g.lineTo(X, Y); else g.moveTo(X, Y); pen = true; });
      g.stroke();
    });
  }

  /* Ghi âm bằng micro */
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  /** lời nhắn khi chưa mở được micro, đúng theo máy đang dùng */
  function micHelp(e) {
    const n = (e && e.name) || "", code = " (mã lỗi: " + (n || "không rõ") + (e && e.message ? ", " + String(e.message).slice(0, 80) : "") + ")";
    if (n === "NotFoundError" || n === "OverconstrainedError") return "Máy chưa tìm thấy micro. Cô kiểm tra tai nghe hoặc micro đã cắm chưa nhé." + code;
    if (n === "NotReadableError" || n === "AbortError") return "Micro đang bị ứng dụng khác dùng (Zoom, Meet, Zalo gọi…). Cô tắt micro ở ứng dụng đó rồi bấm Thu âm lại nhé." + code;
    if (n !== "NotAllowedError" && n !== "PermissionDeniedError" && n !== "SecurityError") return "Chưa mở được micro" + code + ". Cô đóng hẳn tab này, mở lại trang rồi thử lại. Nếu vẫn lỗi, cô chụp màn hình gửi mình nhé.";
    if (isIOS()) return "Safari đang chặn micro" + code + ". Cô bấm biểu tượng ngay bên trái địa chỉ web, chọn Cài đặt trang web, mục Micrô chọn Cho phép. Nếu đã là Cho phép rồi: đóng hẳn tab này (vuốt tab đi), mở lại trang, bấm Thu âm. Cũng kiểm tra Cài đặt › Thời gian sử dụng › Bạn có chặn Micrô không.";
    if (/Android/i.test(navigator.userAgent)) return "Trình duyệt đang chặn micro" + code + ". Cô bấm biểu tượng bên trái địa chỉ web, chọn Quyền, bật Micro, rồi tải lại trang.";
    if (isSafari()) return "Safari đang chặn micro" + code + ". Cô vào menu Safari › Cài đặt cho trang web này, mục Micro chọn Cho phép, rồi tải lại trang.";
    return "Trình duyệt đang chặn micro" + code + ". Cô bấm biểu tượng bên trái địa chỉ web (ổ khoá hoặc nút chỉnh), bật Micro, rồi tải lại trang.";
  }
  /** xin micro: gọi ngay trong lúc bấm (Safari khó tính), thử lại với yêu cầu đơn giản nhất nếu lần đầu lỗi */
  const micOn = () => { try { if (window.__lseMicOn) window.__lseMicOn(); else if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) { } };
  const micOff = () => { try { if (window.__lseMicOff) window.__lseMicOff(); } catch (e) { } };
  async function getMic() {
    micOn();
    const tries = [{ audio: { echoCancellation: true, noiseSuppression: true } }, { audio: true }];
    let last;
    for (const c of tries) {
      try { return await navigator.mediaDevices.getUserMedia(c); } catch (e) { last = e; }
    }
    micOff();
    throw last;
  }
  const rec = { stream: null, mr: null, chunks: [], timer: null };
  const isSafari = () => isIOS() || (/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|FxiOS/.test(navigator.userAgent));
  async function recStart(maxSec, onAuto) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new Error("Trình duyệt này chưa ghi âm được. Cô dùng Chrome hoặc Safari bản mới nhé.");
    let stream;
    try { stream = await getMic(); }   // xin micro trước, rồi mới đụng tới âm thanh đang phát
    catch (e) { throw new Error(micHelp(e)); }
    stopAudio();
    rec.stream = stream; rec.chunks = [];
    const order = isSafari() ? ["audio/mp4", "audio/aac", "audio/webm;codecs=opus", "audio/webm"] : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
    const mime = order.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } });
    try {
      try { rec.mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); } catch (e) { rec.mr = new MediaRecorder(stream); }
      rec.mr.ondataavailable = e => { if (e.data && e.data.size) rec.chunks.push(e.data); };
      rec.mr.start();
    } catch (e) {
      try { stream.getTracks().forEach(t => t.stop()); } catch (x) { }
      rec.mr = null; micOff();
      throw new Error("Máy mở được micro nhưng chưa ghi âm được (mã lỗi: " + (e.name || "?") + "). Cô chụp màn hình gửi mình nhé.");
    }
    rec.timer = setTimeout(() => onAuto && onAuto(), (maxSec || 8) * 1000);
  }
  function recStop() {
    clearTimeout(rec.timer);
    return new Promise(res => {
      if (!rec.mr || rec.mr.state === "inactive") { res(null); return; }
      rec.mr.onstop = () => { const b = new Blob(rec.chunks, { type: rec.mr.mimeType || "audio/webm" }); try { rec.stream.getTracks().forEach(t => t.stop()); } catch (e) { } rec.mr = null; setTimeout(micOff, 150); res(b); };
      rec.mr.stop();
    });
  }
  const recording = () => !!(rec.mr && rec.mr.state === "recording");

  /* ============================================================
     5. Tiến độ ôn (hộp Leitner) + chuỗi ngày học
     ============================================================ */
  const DAY = 86400000, GAPS = [0, 1, 2, 4, 7, 15, 30];
  const prog = (l, w) => { l.prog = l.prog || {}; return l.prog[w.id] || (l.prog[w.id] = { b: 0, d: 0, ok: 0, bad: 0 }); };
  function mark(l, w, good) {
    if (w && w._gen) return;   // câu máy ghép: rất nhiều, không lưu tiến độ từng câu vào bài
    const p = prog(l, w);
    if (good) { p.ok++; p.b = Math.min(6, p.b + 1); p.d = Date.now() + GAPS[p.b] * DAY - 3600000; }
    else { p.bad++; p.b = 0; p.d = Date.now() + 60000; }
    touchStreak(); dirty(l);
  }
  const knownCount = l => (l.words || []).filter(w => l.prog && l.prog[w.id] && l.prog[w.id].b >= 3).length;
  const lessonMeta = l => ({ words: (l.words || []).length, clips: (l.words || []).filter(w => w.clip).length, sets: (l.sets || []).length, known: knownCount(l), emoji: (l.meta || {}).emoji, starter: (l.meta || {}).starter });
  const SK = "lse_zh_streak_v1";
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  function streak() { try { const s = JSON.parse(localStorage.getItem(SK) || "{}"); const y = new Date(Date.now() - DAY); const yd = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate(); return s.last === today() || s.last === yd ? (s.n || 0) : 0; } catch (e) { return 0; } }
  function touchStreak() {
    try {
      const s = JSON.parse(localStorage.getItem(SK) || "{}"); if (s.last === today()) return;
      const y = new Date(Date.now() - DAY), yd = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
      s.n = s.last === yd ? (s.n || 0) + 1 : 1; s.last = today(); localStorage.setItem(SK, JSON.stringify(s));
    } catch (e) { }
  }
  /* lưu tiến độ chậm (gộp nhiều lần bấm thành 1 lần lưu) */
  let saveT = null, saveL = null;
  function dirty(l) { if (saveL && saveL !== l) { const p = saveL; store.save(p).catch(e => console.warn("zh save", e)); } saveL = l; clearTimeout(saveT); saveT = setTimeout(flush, 5000); }
  async function flush() { clearTimeout(saveT); saveT = null; const l = saveL; saveL = null; if (!l) return; try { await store.save(l); } catch (e) { console.warn("zh save", e); toast("Chưa lưu được tiến độ: " + e.message, 4000); } }
  window.addEventListener("hashchange", () => { stopAudio(); if (recording()) recStop(); flush(); });
  window.addEventListener("pagehide", () => { flush(); });

  /* ============================================================
     6. Vẻ ngoài dùng chung
     ============================================================ */
  const EMOJI = ["🐼", "🏮", "🥟", "🍵", "🐉", "🌸", "🎋", "🧧", "🐱", "🍜"];
  const busy = (text) => h("div.zh-busy", h("span.zh-panda.bob", "🐼"), h("div", h("b", text || "Gấu Trúc đang làm…"), h("div.small.muted", "Thường mất 10 đến 60 giây, cô chờ chút nhé")));
  function banner(sub) {
    const s = streak();
    return h("div.zh-banner",
      h("div.zh-lanterns", h("i"), h("i"), h("i")),
      h("div.zh-banner-in",
        h("div.zh-bigpanda", "🐼"),
        h("div.grow", h("div.zh-hello", "你好, Thảo! ", h("span", "Nǐ hǎo")), h("h2", sub || "Góc tự học tiếng Trung"), h("div.zh-sub", "Ôn từ của thầy · Nghe giọng thầy · Gấu Trúc chấm phát âm")),
        s ? h("div.zh-streak", h("b", "🔥 " + s), h("span", s > 1 ? "ngày liền" : "ngày")) : null));
  }
  function noKeyHint(box) {
    if (isDemo()) { box.append(h("div.hint", "Đang ở chế độ DEMO: bài học chỉ lưu trong trình duyệt này và chưa dùng được Gemini.")); return; }
    L.api.call("spgInfo").then(r => { if (r && r.hasKey === false) box.append(h("div.err", "Apps Script chưa có khoá Gemini nên chưa đọc PDF và chấm phát âm được. Xem HUONG-DAN.md, mục Tự học tiếng Trung.")); }).catch(() => { });
  }
  const VOICE_ICON = { teacher: "🔊", ai: "🔈", tts: "🤖" }, VOICE_TITLE = { teacher: "Nghe giọng thầy", ai: "Nghe giọng đọc chuẩn (Gemini đọc sẵn)", tts: "Máy đọc (chưa có giọng thầy)" };
  const btnPlay = (w, label) => h("button.zh-play.v-" + voiceKind(w), { title: VOICE_TITLE[voiceKind(w)], onclick: e => { e.stopPropagation(); sayWord(w); } }, label || VOICE_ICON[voiceKind(w)]);

  /* ============================================================
     7. Trang chính: danh sách bài
     ============================================================ */
  async function homeView(body) {
    body.append(banner());
    const hintBox = h("div"); body.append(hintBox); noKeyHint(hintBox);
    const grid = h("div.zh-lessons", h("div.empty", h("span.spinner"), " Đang tải các bài…"));
    body.append(h("div.row.space", { style: "margin:18px 0 10px" }, h("h3", "📚 Bài học của mình"), h("div.row", { style: "gap:8px" }, h("a.btn.rose", { href: "#/teacher/zh/cogiao" }, "👩‍🏫 Cô giáo Gemini"), h("a.btn.mint", { href: "#/teacher/zh/tonghop" }, "🔀 Luyện tổng hợp"), h("button.btn.rose", { onclick: () => go("edit/new") }, "➕ Thêm bài mới"))), grid);
    let list = [];
    try { list = await store.list(); } catch (e) { grid.innerHTML = ""; grid.append(h("div.err", e.message + (/Hành động không hợp lệ/.test(e.message) ? " (Apps Script chưa có phần tiếng Trung: cô dán Code.gs mới và triển khai phiên bản mới, xem HUONG-DAN.md)" : ""))); return; }
    grid.innerHTML = "";
    if (L.zh.STARTER && !list.some(x => x.meta && x.meta.starter === L.zh.STARTER.meta.starter)) {
      body.insertBefore(h("div.card.zh-starter", h("span.zh-starter-ico", "🎁"), h("div.grow", h("b", "Bài 1 · Ngữ âm (dựng sẵn)"), h("div.small.muted", "Bảng thanh mẫu có giọng thầy, luyện từng âm, từ mở rộng và bài luyện tập. Bấm Mở bài, web tự lấy giọng thầy từ Drive.")),
        h("button.btn.mint", { onclick: async e => { e.currentTarget.disabled = true; try { const l = await L.zh.makeStarter(); go("l/" + encodeURIComponent(l.id)); } catch (err) { toast(err.message, 4000); e.currentTarget.disabled = false; } } }, "Mở bài")), grid.previousSibling);
    }
    if (!list.length) {
      grid.append(h("div.zh-empty", h("div.zh-bigpanda.bob", "🐼"), h("h3", "Chưa có bài nào"), h("p.muted", "Cô bấm “Thêm bài mới”, gửi file PDF bài của thầy và file giọng thầy đọc. Gấu Trúc sẽ đọc PDF, lấy ra từ vựng và nối từng từ với giọng thầy."), h("button.btn.rose", { onclick: () => go("edit/new") }, "➕ Thêm bài đầu tiên")));
      return;
    }
    /* Bài 1 dựng sẵn: gộp các bài "Bài 1" cô tự tạo trước đó (chuyển tiến độ sang, cất bài cũ xuống dưới) */
    const OLD = " (bản cũ)", isOld = x => String(x.title || "").endsWith(OLD);
    let st = list.find(x => x.meta && x.meta.starter === "bai1-phien-am");
    const dups = st ? list.filter(x => x !== st && !isOld(x) && /^\s*bài\s*1(\D|$)/i.test(x.title || "")) : [];
    if (dups.length) {
      grid.append(h("div.empty", h("span.spinner"), " Đang gộp các bài “Bài 1” thành một…"));
      try { await mergeIntoStarter(st.id, dups.map(x => x.id)); list = await store.list(); st = list.find(x => x.meta && x.meta.starter === "bai1-phien-am"); }
      catch (e) { console.warn("zh merge", e); }
      grid.innerHTML = "";
    }
    list.sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
    const card = (x, i) => {
      const m = x.meta || {}, pct = m.words ? Math.round(100 * (m.known || 0) / m.words) : 0;
      return (h("a.zh-lcard.t" + (i % 6), { href: "#/teacher/zh/l/" + encodeURIComponent(x.id) },
        h("div.zh-ring", { style: "--p:" + pct }, h("span", m.emoji || EMOJI[i % EMOJI.length])),
        h("div.grow", h("b", x.title || "Bài chưa đặt tên"),
          h("div.row", { style: "gap:6px;margin-top:6px" }, h("span.pill.rose", (m.words || 0) + " từ"), m.clips ? h("span.pill.mint", "🔊 " + m.clips + " giọng thầy") : null, m.sets ? h("span.pill.butter", "📝 " + m.sets + " bộ bài tập") : null),
          h("div.small.muted", { style: "margin-top:6px" }, "Đã thuộc " + pct + "% · " + fmtDate(x.updated)))));
    };
    if (st) grid.before(starterCard(st));
    const rest = list.filter(x => x !== st && !isOld(x)), olds = list.filter(x => x !== st && isOld(x));
    rest.forEach((x, i) => grid.append(card(x, i + 1)));
    if (!rest.length) grid.remove();
    if (olds.length) body.append(h("details.zh-olds", h("summary", "📦 Bài cũ đã gộp vào Bài 1 (" + olds.length + ")"),
      h("p.small.muted", "Tiến độ của các bài này đã chuyển sang Bài 1. Cô vẫn mở lại được nếu cần."),
      h("div.zh-lessons", olds.map((x, i) => card(x, i + 2)))));
  }
  function starterCard(x) {
    const m = x.meta || {}, pct = m.words ? Math.round(100 * (m.known || 0) / m.words) : 0, base = "#/teacher/zh/l/" + encodeURIComponent(x.id) + "/";
    let last = 2; try { last = +localStorage.getItem("lse_zh_b1day") || 2; } catch (e) { }
    const days = (L.zh.B1 && L.zh.B1.DAYS) || [{ d: 1, name: "Thanh mẫu", demo: "b p m f…" }, { d: 2, name: "Vận mẫu", demo: "a o e ai…" }, { d: 3, name: "Thanh điệu", demo: "ā á ǎ à" }];
    return h("section.zh-b1card",
      h("div.zh-b1card-top",
        h("div.zh-ring", { style: "--p:" + pct }, h("span", m.emoji || "🐼")),
        h("div.grow", h("small", "Bài đang học"), h("b", x.title === "Bài 1 · Phiên âm và phát âm" ? "Bài 1 · Ngữ âm" : x.title || "Bài 1"), h("div.small.muted", "Học trong " + days.length + " ngày · đã thuộc " + pct + "% · " + fmtDate(x.updated))),
        h("a.btn.rose", { href: base + "hoc" + last }, "Học tiếp Ngày " + last + " →")),
      h("div.zh-b1card-days", days.map(d => h("a.zh-b1day" + (d.d === last ? ".on" : ""), { href: base + "hoc" + d.d },
        h("span", d.d), h("div", h("small", "Ngày " + d.d), h("b", d.name), h("i", d.demo))))),
      h("div.zh-b1card-more", h("a", { href: base + "ghep" }, "🧩 Bảng ghép âm"), h("a", { href: base + "flash" }, "📇 Flashcard"), h("a", { href: base + "luyen" }, "🎯 Luyện tập"), h("a", { href: base + "thucte" }, "🤝 Thực tế"), h("a", { href: "#/teacher/zh/cogiao" }, "👩‍🏫 Cô giáo Gemini"), h("a", { href: "#/teacher/zh/tonghop" }, "🔀 Luyện tổng hợp"), h("a", { href: base + "hoi" }, "💬 Hỏi gia sư")));
  }
  async function mergeIntoStarter(stId, ids) {
    const st = await store.get(stId); st.prog = st.prog || {};
    const pool = (st.words || []).filter(w => !w.key && w.hz).concat(st.sentences || []);
    for (const id of ids) {
      const o = await store.get(id), op = o.prog || {};
      (o.words || []).concat(o.sentences || []).forEach(w => {
        const p = op[w.id]; if (!p || !w.hz) return;
        const t = pool.find(x => x.hz === w.hz || x.hz.replace(/[！!。.？?，,\s]/g, "") === String(w.hz).replace(/[！!。.？?，,\s]/g, "")); if (!t) return;
        const q = st.prog[t.id];
        if (!q) st.prog[t.id] = Object.assign({}, p);
        else { q.b = Math.max(q.b || 0, p.b || 0); q.d = Math.max(q.d || 0, p.d || 0); q.ok = (q.ok || 0) + (p.ok || 0); q.bad = (q.bad || 0) + (p.bad || 0); if (p.ps != null) q.ps = Math.max(q.ps || 0, p.ps); if (p.pl != null && q.pl == null) q.pl = p.pl; }
      });
      o.title = String(o.title || "Bài 1") + OLD_TITLE;
      await store.save(o);
    }
    if (st.title === "Bài 1 · Phiên âm và phát âm") st.title = "Bài 1 · Ngữ âm";
    await store.save(st);
  }
  const OLD_TITLE = " (bản cũ)";

  L.zhTab = async function (body, rest) {
    rest = rest || [];
    body.classList.add("zh");
    if (rest[0] === "edit") return editView(body, rest[1] ? decodeURIComponent(rest[1]) : "new");
    if (rest[0] === "tonghop" && L.zh.mixView) return L.zh.mixView(body);
    if (rest[0] === "cogiao" && L.zh.cogiaoView) return L.zh.cogiaoView(body);
    if (rest[0] === "l" && rest[1]) return lessonView(body, decodeURIComponent(rest[1]), rest[2] || "cards");
    return homeView(body);
  };
  /* phần còn lại (sửa bài, học, bài tập) nằm ở js/zh-study.js */
  L.zh = { AC, store, ai, waitOn, waitOff, go, sayWord, voiceKind, VOICE_ICON, VOICE_TITLE, bufCache, playClip, playBuf, fileBuf, stopAudio, tts, toneHz, tonePy, parseSyl, markSyl, sylls, cutSyl, spacedPy, toneVariants, isHan, toMono16k, wavB64, trimSilence, peak, pitchTrack, drawPitch, recStart, recStop, recording, decodeBlob, mark, prog, dirty, flush, knownCount, busy, banner, btnPlay, noKeyHint, clipRange, EMOJI, DAY };
  function editView(b, id) { return L.zh.editView(b, id); }
  function lessonView(b, id, sub) { return L.zh.lessonView(b, id, sub); }
})(window.LSE);
