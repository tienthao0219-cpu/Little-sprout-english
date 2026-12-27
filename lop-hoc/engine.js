/* Trình chiếu Flyers · engine dùng chung (không có nội dung sách trong file này) */
(function () {
function startDeck() {
  const $ = id => document.getElementById(id);
  const KEY = (window.DECK_ID || "deck") + ":v3:";
  const SL = window.SLIDES || [];
  const TR = window.TRANSCRIPT || {};
  let cur = 0;

  /* ---------- biểu tượng: thay emoji trong nội dung bằng icon vẽ nét ---------- */
  const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const EMO = window.__EMOJI, EMR = new RegExp(Object.keys(EMO).sort((a, b) => b.length - a.length).join("|"), "gu");
  const E = h => h.replace(/<h2>([\s\S]*?)<\/h2>/g, (m, t) => { let x = ""; t = t.replace(EMR, k => { x = x || EMO[k]; return ""; }); return `<h2>${x ? ic(x) : ""}<span>${t.trim()}</span></h2>`; }).replace(EMR, k => EMO[k] ? ic(EMO[k]) : "");
  ["drawer", "bar", "help"].forEach(id => $(id).querySelectorAll("button,td").forEach(b => { b.innerHTML = E(b.innerHTML); }));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- dựng slide ---------- */
  const host = $("slides"), VOC = window.VOCAB || {}, WA = window.__WA || {}, VI = window.__VOCIMG || {};
  const vs = {}; // trạng thái slide từ vựng: {k: từ đang xem, open: đã lật chưa, max}
  const PH = { PRE: ["Pre", "While", "Post"], PPP: ["Present", "Practice", "Produce"] };
  function phase(s, kind) {
    const L = kind === "PPP" ? PH.PPP : /PRE|WHILE|POST/.test(kind) ? PH.PRE : null; if (!L) return "";
    const p = kind === "PPP" ? L.indexOf(s.tag.split("· ")[1]) : ["PRE", "WHILE", "POST"].indexOf(kind);
    return `<span class="phase" data-set="${kind === "PPP" ? 1 : 0}" data-p="${p}"><i style="--p:${p}"></i>${L.map((x, k) => `<span class="${k === p ? "cur" : ""}">${x}</span>`).join("")}</span>`;
  }
  function mkSlide(s, i) {
    const el = document.createElement("section");
    const kind = (s.tag || "INFO").split(/[ ·:]/)[0]; s.kind = kind;
    el.className = "slide hideans k-" + kind + (s.cls ? " " + s.cls : ""); el.dataset.i = i;
    el.innerHTML = (s.cls ? "" : `<div class="head">${phase(s, kind)}<span class="ptitle">${s.ptitle || (kind === "WARM" ? "Warm-up" : "")}</span><span class="grow"></span>` +
      (s.audio ? `<span class="abar">
          <button type="button" data-act="play">${ic("play")}<span class="pzi">${ic("pause")}</span><span class="lb"> ${/Nghe lần 2/.test(s.name) ? "Nghe lần 2" : /Nghe lần 1/.test(s.name) ? "Nghe lần 1" : /câu 1–2/.test(s.name) ? "Nghe câu 1–2" : /câu 3–5/.test(s.name) ? "Nghe câu 3–5" : "Nghe cả Part"}</span></button>
          <span class="sk"><button type="button" data-act="back" title="Lùi 5 giây" aria-label="Lùi 5 giây">${ic("undo-2")} 5s</button><input type="range" min="0" max="100" step="0.1" value="0" title="Tua" aria-label="Tua"><i class="tm">0:00</i></span>
          <select data-act="rate" title="Tốc độ" aria-label="Tốc độ"><option value="1">1×</option><option value="0.9">0.9×</option><option value="0.8">0.8×</option><option value="0.7">0.7×</option></select>
          <button type="button" data-act="list">${ic("list")} Từng câu</button></span>` : "") +
      (s.ws ? `<button type="button" class="wsb" data-act="ws" title="Tải worksheet PDF để in" aria-label="Tải worksheet PDF để in">${ic("download")} Worksheet</button>` : "") +
      (s.timer ? `<span class="timer" data-min="${s.timer}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14"/><circle cx="18" cy="18" r="14" pathLength="1"/></svg><span></span></span>` : "") + `</div>`) +
      `<div class="body"><div class="in">${s.vocab ? "" : E(s.html)}</div></div>`;
    if (s.fix) el.classList.add("fixed");
    el.querySelectorAll(".say").forEach(sp => {
      const p = sp.dataset.p || s.part, ii = +sp.dataset.i;
      [["play", 1], ["turtle", 0.75], ["snail", 0.55]].forEach(([t, r]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = ic(t); b.title = r === 1 ? "Nghe câu này" : r === 0.75 ? "Nghe chậm" : "Nghe rất chậm"; b.setAttribute("aria-label", b.title); b.onclick = e => { e.stopPropagation(); playLine(p, ii, r, b); }; sp.appendChild(b); });
    });
    if (s.vocab) buildVoc(el, i);
    return el;
  }
  SL.forEach((s, i) => host.appendChild(mkSlide(s, i)));
  const slides = Array.from(host.children);
  const CT = {}; // slide tương tác: bộ điều khiển riêng
  const M = window.PLAY({ ic, calm, VOC, vocPic, WA, sfx, music, SL, img: n => window.__IMG["img/" + n + ".jpg"], go: i => go(i), stop: () => stopAudio(), wa: (k, b) => playKey(k, b), sheet, seq: playSeq, tone: (...a) => tone(...a) });
    SL.forEach((s, i) => { if (s.m) { const c = M[s.m](slides[i], s); CT[i] = s.how ? M._how(slides[i], s, c) : c; } });
  host.addEventListener("click", e => { const b = e.target.closest("[data-au]"); if (b) { e.stopPropagation(); b.blur(); playKey(b.dataset.au, b); } }, true);
  let saver = null; if (window.__WEB && window.claude && claude.use) claude.use("downloads").then(d => { saver = d; }, () => { });
  const WSF = { l: ["worksheets.pdf", "Flyers 2 - Test 3 - Listening worksheets.pdf"], w: ["writing.pdf", "Flyers 2 - Test 3 - Writing worksheet.pdf"] };
  async function webSheet(st, f) { const say = t => st ? st.textContent = t : toast(t); if (!saver) return say("Ở đây chưa tải được PDF. Bạn lấy file worksheet trong dự án nhé."); try { say("Đang chuẩn bị file…"); const b = await (await fetch(f[0])).blob(); await saver.save({ filename: f[1], data: b }); say("Đã gửi file worksheet để lưu."); } catch (e) { say("Chưa lưu được file. Bạn bấm lại nhé."); } }
  function sheet(act, st, k) {
    const f = WSF[k === "w" ? "w" : "l"]; if (window.__WEB) return void webSheet(st, f);
    const b = k === "w" ? window.__WSW : window.__WS; if (!b) return; const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: "application/pdf" }));
    if (act === "op") { const w = window.open(u, "_blank"); if (st) st.textContent = w ? "PDF đã mở ở tab mới, bấm Ctrl/Cmd + P để in." : "Trình duyệt chặn tab mới. Bấm Tải PDF rồi mở file để in."; }
    else { const a = document.createElement("a"); a.href = u; a.download = f[1]; document.body.appendChild(a); a.click(); a.remove(); if (st) st.textContent = "File nằm trong thư mục Downloads."; }
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }

  /* ---------- từ vựng: định nghĩa trước, rồi lật ra hình + từ + IPA + loa ---------- */
  function buildVoc(el, i) {
    const W = VOC[SL[i].vocab]; vs[i] = { k: 0, open: false, max: -1 };
    el.querySelector(".in").innerHTML = `<div class="voc v${/^L\d/.test(SL[i].vocab) ? SL[i].vocab[1] : 1}"><div class="vcard"><div class="vin"><div class="vf fr">${ic("search")}</div><div class="vf bk"></div></div></div>
      <div><p class="vdef"></p><div class="vans"><div class="vword" style="--n:0"><b></b><button type="button" class="spk" title="Nghe từ này (P)" aria-label="Nghe từ này">${ic("volume-2")}</button></div><p class="vipa" style="--n:1"></p></div></div>
      <div class="vstrip" style="--w:${Math.min(58, Math.floor(1140 / W.length) - 6)}px">${W.map((w, k) => `<button type="button" data-k="${k}">${k + 1}</button>`).join("")}</div></div>`;
    el.querySelector(".spk").onclick = e => { e.stopPropagation(); e.currentTarget.blur(); sayWord(i); };
    el.querySelectorAll(".vstrip button").forEach(b => b.onclick = e => { e.stopPropagation(); b.blur(); vs[i].k = +b.dataset.k; vs[i].open = false; paintVoc(i, true); });
  }
  function vocPic(w) { return VI[w.im] ? `<img src="${VI[w.im]}" alt="">` : `<span class="ph">${ic(w.ic || "image")}</span>`; }
  function paintVoc(i, fresh) {
    const el = slides[i], v = vs[i], W = VOC[SL[i].vocab], w = W[v.k], box = el.querySelector(".voc");
    if (fresh) {
      stopAudio(); box.classList.add("snap"); box.classList.remove("open"); void box.offsetWidth;
      el.querySelector(".vdef").textContent = w.d; el.querySelector(".bk").innerHTML = vocPic(w);
      const vw = el.querySelector(".vword"); vw.classList.toggle("long", w.w.length > 13); vw.querySelector("b").textContent = w.w;
      el.querySelector(".vipa").textContent = "/" + w.i + "/"; void box.offsetWidth; box.classList.remove("snap");
      if (!calm) { const o = { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" }; el.querySelector(".vcard").animate([{ transform: "translate(90px,0) rotate(7deg)", opacity: 0 }, { transform: "none", opacity: 1 }], o); el.querySelector(".vdef").animate([{ transform: "translateY(22px)", opacity: 0 }, { transform: "none", opacity: 1 }], o); }
    }
    box.classList.toggle("open", v.open); if (v.open) v.max = Math.max(v.max, v.k);
    el.querySelectorAll(".vstrip button").forEach((b, k) => { b.classList.toggle("cur", k === v.k); if (k === v.k && v.open && !b.dataset.d) { b.dataset.d = 1; b.title = W[k].w; if (VI[W[k].im]) { b.textContent = ""; b.style.backgroundImage = `url(${VI[W[k].im]})`; } else b.innerHTML = ic(W[k].ic || "image"); } });
  }
  /* ---------- phát âm thanh nhúng sẵn ----------
     Cách 1: Web Audio (không bị khoá media của trình xem trước chặn). Cách 2: thẻ audio với blob. Cách 3: giọng máy. */
  let AC = null, waBtn = null, waSrc = null, waEl = null, waId = 0; const BUF = {}; let waEnd = null, EL = null, elUrl = "";
  function ctx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state !== "running") { try { const p = AC.resume(); p && p.catch && p.catch(() => { }); } catch (e) { } } return AC; }
  ["pointerdown", "keydown"].forEach(t => document.addEventListener(t, () => { try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { } renew(); ctx(); }, true));
  // iPhone, iPad: sau khi khoá máy, chụp màn hình hay đổi ứng dụng, bộ phát cũ có thể câm mà vẫn báo đang chạy, nên tạo bộ mới ở lần chạm kế tiếp
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); let stale = false, seen = null;
  const away = () => { stale = true; }; document.addEventListener("visibilitychange", away); window.addEventListener("pageshow", e => { if (e.persisted) away(); });
  function renew() { if (!AC || (TK.on && TK.src) || waSrc) return; const now = Date.now(), froze = seen && seen.a === AC && now - seen.t > 700 && AC.state === "running" && AC.currentTime === seen.c; if ((IOS && stale) || AC.state === "interrupted" || AC.state === "closed" || froze) { const old = AC; AC = null; seen = null; try { old.close && old.state !== "closed" && old.close().catch(() => { }); } catch (e) { } } stale = false; if (AC) seen = { a: AC, t: now, c: AC.currentTime }; }
  const isUrl = u => /^audio\//.test(u || ""), TB = {}, trkBlob = k => TB[k] || (TB[k] = fetch(WA[k]).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => { TB[k].b = b; return b; }).catch(e => { delete TB[k]; throw e; }));
  const bytes = u => Uint8Array.from(atob(u.slice(u.indexOf(",") + 1)), c => c.charCodeAt(0));
  const decode = k => BUF[k] || (BUF[k] = new Promise((res, rej) => { const a = ctx(); if (!a) return rej(); const d = b => { const p = a.decodeAudioData(b, res, rej); p && p.catch && p.catch(rej); }; if (isUrl(WA[k])) trkBlob(k).then(b => d(b.slice(0)), rej); else d(bytes(WA[k]).buffer); }));
  function waOff() { waId++; if (waBtn) waBtn.classList.remove("on"); waBtn = null; if (waSrc) { try { waSrc.onended = null; waSrc.stop(); } catch (e) { } waSrc = null; } if (waEl) { try { waEl.onended = null; waEl.pause(); } catch (e) { } waEl = null; } }
  function rawPlay(k, rate, end, words) { // đọc đúng 1 lần
    waOff(); const id = ++waId; let over = false; const fin = () => { if (over || id !== waId) return; over = true; if (waBtn) waBtn.classList.remove("on"); waBtn = null; waSrc = null; end && end(); };
    const say3 = () => { if (id !== waId) return; if (window.speechSynthesis && words) speakTTS(words, "W", rate || 1, fin); else { noSound(); fin(); } };
    // thẻ audio dùng lại một thẻ duy nhất: iPhone chỉ cho phát thẻ đã được chạm mở; nếu không chạy thật thì đổi sang cách khác
    const say2 = () => { if (id !== waId) return; const other = () => { if (id !== waId || over) return; if (waEl) { waEl.onended = null; try { waEl.pause(); } catch (e) { } waEl = null; } tried ? say3() : say1(); };
      try { const a = EL || (EL = new Audio()); if (elUrl) URL.revokeObjectURL(elUrl); elUrl = URL.createObjectURL(new Blob([bytes(WA[k])], { type: "audio/mpeg" })); a.src = elUrl; a.preservesPitch = a.webkitPreservesPitch = true; a.defaultPlaybackRate = a.playbackRate = rate || 1; a.muted = false; a.volume = 1; a.onended = fin; waEl = a; const p = a.play(); setTimeout(() => { if (id === waId && !over && waEl === a && a.currentTime < .02) other(); }, 1500); p && p.catch && p.catch(other); } catch (e) { other(); } };
    let tried = false, t2 = false; const say2t = () => { if (t2) return say3(); t2 = true; say2(); };
    const say1 = () => { tried = true; decode(k).then(b => { if (id !== waId) return; const a = ctx(), go1 = () => { if (id !== waId) return; const n = a.createBufferSource(), g = a.createGain(); n.buffer = b; n.playbackRate.value = rate || 1; g.gain.value = 1.15; n.connect(g); g.connect(a.destination); n.onended = fin; waSrc = n; n.start(); const c0 = a.currentTime; setTimeout(() => { if (id === waId && waSrc === n && a.currentTime === c0) { n.onended = null; try { n.stop(); } catch (e) { } waSrc = null; say2t(); } }, 450); }; if (a.state === "running") go1(); else { let w = 0; const t = setInterval(() => { if (id !== waId) return clearInterval(t); if (a.state === "running") { clearInterval(t); go1(); } else if (++w > 12) { clearInterval(t); say2t(); } }, 50); } }).catch(say2t); };
    if (IOS || (rate && rate !== 1)) say2t(); else say1(); // iPhone gạt im lặng vẫn nghe được thẻ audio; đọc chậm cần giữ cao độ
  }
  function toast(t) { let x = $("toast"); if (!x) { x = document.createElement("div"); x.id = "toast"; x.setAttribute("role", "status"); $("stage").appendChild(x); } x.textContent = t; x.classList.add("on"); clearTimeout(x._t); x._t = setTimeout(() => x.classList.remove("on"), 6000); }
  function noSound() { toast(window.__WEB ? "Chưa phát được âm thanh. Bạn kiểm tra mạng, âm lượng và nút gạt im lặng rồi bấm lại nhé." : "Máy chưa phát được âm thanh. Bạn kiểm tra âm lượng và nút gạt im lặng, rồi bấm loa lại nhé."); }
  function playKey(k, b, words) { if (/^tts:/.test(k || "") && WA[k]) words = words || k.slice(4); else if (/^tts:/.test(k || "")) { stopAudio(); if (b) b.classList.add("on"); waBtn = b || null; speakTTS(k.slice(4).replace(/ \/ /g, ", "), "W", 1, () => { if (waBtn) waBtn.classList.remove("on"); waBtn = null; }); return; } if (!WA[k] && !words) return; stopAudio(); if (b) { b.classList.add("on"); } rawPlay(k, 1, null, words); waBtn = b || null; }
  function playSeq(keys, gap, step, end) { // doc lan luot tung tieng, nghi giua cac tieng
    stopAudio(); let k = -1; const id = {}; playSeq.id = id;
    const go1 = () => { if (playSeq.id !== id) return; k++; if (k >= keys.length) { step && step(-1); end && end(); return; } step && step(k); rawPlay(keys[k], 1, () => { if (playSeq.id === id) playSeq.t = setTimeout(go1, gap); }, String(keys[k]).replace(/^(tts:|x_let_)/, "")); };
    go1();
  }
  const tone = (f, t, d, type, v, f2) => { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), T = a.currentTime + t; o.type = type || "sine"; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d); g.gain.setValueAtTime(v || .16, T); g.gain.exponentialRampToValueAtTime(.001, T + d); o.connect(g); g.connect(a.destination); o.start(T); o.stop(T + d); };
  const noise = (d, v, f, f2) => { const a = ctx(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length); const s = a.createBufferSource(), g = a.createGain(), q = a.createBiquadFilter(); q.type = "lowpass"; q.frequency.setValueAtTime(f, a.currentTime); if (f2) q.frequency.exponentialRampToValueAtTime(f2, a.currentTime + d); g.gain.value = v; s.buffer = b; s.connect(q); q.connect(g); g.connect(a.destination); s.start(); };
  function sfx(n) { try { ({ tick: () => tone(1100, 0, .05, "square", .05), flip: () => noise(.12, .18, 3000, 600), whoosh: () => noise(.7, .16, 500, 3500), pop: () => tone(420, 0, .12, "sine", .22, 900), win: () => [523, 659, 784].forEach((f, i) => tone(f, i * .08, .28, "triangle", .16)), wrong: () => tone(220, 0, .3, "sawtooth", .07, 120), quack: () => { tone(320, 0, .12, "sawtooth", .1, 210); tone(300, .15, .14, "sawtooth", .1, 190); }, shoot: () => { noise(.18, .4, 4000, 300); tone(700, .08, .5, "sine", .12, 140); }, slice: () => { noise(.16, .3, 7000, 1500); tone(1500, 0, .12, "sine", .08, 400); }, boom: () => { noise(1.4, .9, 900, 60); tone(110, 0, .9, "sine", .4, 30); }, bell: () => [0, .16, .32].forEach(t => tone(1320, t, .3, "triangle", .2)), shutter: () => { noise(.05, .3, 6000); }, fall: () => tone(900, 0, .7, "sine", .16, 120) }[n] || (() => { }))(); } catch (e) { } }
  let mus = null; function music(on) { clearInterval(mus); mus = null; if (!on) return; const N = [392, 440, 523, 587, 659, 587, 523, 440, 349, 440, 523, 698, 659, 523, 440, 392]; let i = 0; const st = () => { const f = N[i % 16]; tone(f, 0, .3, "triangle", .17); if (i % 2 === 0) tone(f / 2, 0, .22, "sine", .16); if (i % 4 === 2) noise(.05, .08, 7000); if (i % 8 === 0) tone([98, 87.3][(i >> 3) % 2], 0, .5, "sine", .22); i++; }; st(); mus = setInterval(st, 205); }
  function sayWord(i) { const w = VOC[SL[i].vocab][vs[i].k]; if (!vs[i].open) { stopAudio(); return; } playKey(w.a, slides[i].querySelector(".spk"), w.w); }

  /* ---------- tự co hình và chữ cho vừa slide ---------- */
  const H = 590, W0 = 1184;
  function layout(el) {
    if (el.dataset.ok || el.querySelector(".voc,.game") || el.classList.contains("cover") || el.classList.contains("opener")) return;
    const body = el.querySelector(".body"), inn = el.querySelector(".in");
    el.querySelectorAll(".pic").forEach(c => { const sh = +c.dataset.share; c._mw = (W0 - 36) * sh / (sh + 1); });
    el.querySelectorAll(".frame").forEach(f => {
      const im = f.querySelector("img"), pad = f.classList.contains("photo") ? [24, 26] : [16, 16]; const pic = f.closest(".pic");
      const mw = (pic && !f.closest(".trio") ? pic._mw : f.closest(".pair2") ? 570 : f.closest(".five") ? 384 : f.closest(".three") ? 583 : f.parentElement.clientWidth || 580) - pad[0], mh = +f.dataset.mh;
      const k = Math.min(mw / im.naturalWidth, mh / im.naturalHeight); f.style.width = Math.round(im.naturalWidth * k) + pad[0] + "px"; f.style.height = Math.round(im.naturalHeight * k) + pad[1] + "px";
    });
    let f = el.querySelector(".row") ? 1.16 : 1.3;
    for (; f > .7; f -= .03) { body.style.setProperty("--f", f.toFixed(2)); if (inn.offsetHeight <= H && inn.scrollWidth <= inn.clientWidth + 2) break; }
    const ak = el.querySelector('.ask'); if (ak) { const Rs = [...el.querySelectorAll('.qa')].map(qa => [qa, qa.querySelector('.qr')]).filter(x => x[1]); const fitq = () => { el.classList.add('mq'); const ok1 = inn.offsetHeight <= H && inn.scrollWidth <= inn.clientWidth + 2; const tx = ak.closest('.txt') || inn; const base = tx.offsetHeight - ak.offsetHeight; el.classList.remove('mq'); if (!ok1) return 0; const room = H - base; let mn = 1; Rs.forEach(([qa, r]) => { let z = 1; r.style.fontSize = ''; while (qa.offsetHeight > room && z > .5) { z -= .05; r.style.fontSize = z.toFixed(2) + 'em'; } mn = Math.min(mn, z); }); return mn; }; for (f = el.querySelector('.row') ? 1.16 : 1.3; f > .7; f -= .03) { body.style.setProperty('--f', f.toFixed(2)); if (fitq() >= .78) break; } } el.dataset.f = f.toFixed(2); el.dataset.ok = 1;
    let n = 0; el.querySelectorAll("h2,.pic,.pair2,.txt>*:not(h2),.in>*:not(h2):not(.row):not(.grid):not(.trip):not(.ways):not(.story):not(.a4):not(.three),.in>.grid>*,.trip>*,.way,.panel,.a4>*,.three>*").forEach(x => { if (x.classList.contains("step")) return; x.classList.add("rise"); x.style.setProperty("--n", Math.min(n++, 9)); });
    el.querySelectorAll(".ans").forEach((x, k) => x.style.setProperty("--d", (k * .09).toFixed(2) + "s"));
    el.querySelectorAll(".ink").forEach((x, k) => x.style.setProperty("--d", x.dataset.auto ? (.5 + k * .5) + "s" : x.dataset.a ? (x.dataset.a * .35).toFixed(2) + "s" : "0s"));
  }
  /* mực vẽ trên hình đi theo đáp án và các ý */
  function sync(el) {
    const A = el.querySelectorAll(".ans"), T = steps(el), hid = el.classList.contains("hideans");
    if (CT[slides.indexOf(el)]) return;
    el.querySelectorAll(".ink").forEach(x => x.classList.toggle("on", x.dataset.auto ? el.classList.contains("on") : x.dataset.s ? !!(T[x.dataset.s - 1] && T[x.dataset.s - 1].classList.contains("shown")) : !hid || !!(A[x.dataset.a] && A[x.dataset.a].classList.contains("open"))));
  }

  /* ---------- phong cảnh + đường bay ---------- */
  const secs = []; { let c = 0; SL.forEach((s, i) => { if (s.opener != null) c = s.opener + 1; if (/\bend\b/.test(s.cls || "")) c = 0; secs[i] = c; }); }
  const stops = []; { let last = null; SL.forEach((s, i) => { const t = s.cls ? s.name.split(" · ")[0] : s.ptitle; if (t && t !== last) { stops.push([i, t]); last = t; } }); }
  const trail = $("trail"), at = i => i / (slides.length - 1) * 100;
  trail.innerHTML = stops.map(([i, t]) => `<button type="button" data-g="${i}" title="${t.replace(/"/g, "&quot;")}" aria-label="${t.replace(/"/g, "&quot;")}" style="left:${at(i)}%"></button>`).join("") + `<svg class="pl" viewBox="0 0 100 100"><use href="#plane"/></svg>`;
  trail.querySelectorAll("button").forEach(b => b.onclick = e => { e.stopPropagation(); b.blur(); go(+b.dataset.g); });
  const WL = Array.from($("world").querySelectorAll(".wl")); WL.forEach(l => { l.style.backgroundImage = `url(${window.__IMG["img/wld" + l.dataset.for + ".jpg"]})`; });
  function scene(i) {
    $("world").dataset.sec = secs[i];
    WL.forEach((l, k) => { l.classList.toggle("up", k === secs[i]); l.style.transform = `translateX(${-(i / slides.length) * 120}px)`; });
    $("stage").classList.toggle("oncover", /cover/.test(SL[i].cls || "")); $("stage").classList.toggle("fxs", !!CT[i]); $("stage").classList.toggle("onopener", SL[i].opener != null);
    trail.querySelector(".pl").style.left = at(i) + "%"; trail.querySelectorAll("button").forEach(b => b.classList.toggle("past", +b.dataset.g <= i));
  }

  /* ---------- chuyển cảnh ---------- */
  let sw = null; // màn giấy đang chạy
  function sweep(big, mid) {
    const box = $("sweep"), T = big ? 1500 : 1150, sh = box.querySelectorAll(".sh"), pl = box.querySelector(".pl"); box.style.display = "block";
    box.dataset.sec = secs[cur]; const an = [];
    sh.forEach((x, k) => an.push(x.animate([{ transform: "translateX(1380px)", easing: "cubic-bezier(.5,0,.3,1)" }, { transform: "translateX(-190px)", offset: .44 }, { transform: "translateX(-210px)", offset: .54, easing: "cubic-bezier(.6,0,.4,1)" }, { transform: "translateX(-1800px)" }], { duration: T - 160, delay: (sh.length - 1 - k) * 0 + k * 115, fill: "both" })));
    an.push(pl.animate([{ transform: "translate(1330px,470px) rotate(-8deg)" }, { transform: "translate(700px,190px) rotate(-14deg)", offset: .32 }, { transform: "translate(420px,250px) rotate(4deg)", offset: .52 }, { transform: "translate(-260px,40px) rotate(-10deg)" }], { duration: T, easing: "cubic-bezier(.45,.05,.5,.95)", fill: "both" }));
    const me = sw = { done: false, mid: () => { if (!me.done) { me.done = true; mid(); } }, end: () => { clearTimeout(me.t1); clearTimeout(me.t2); me.mid(); an.forEach(a => a.cancel()); box.style.display = "none"; if (sw === me) sw = null; } };
    me.t1 = setTimeout(me.mid, T * .47); me.t2 = setTimeout(me.end, T + 60);
  }
  const box = (n, st) => { const a = n.getBoundingClientRect(), s = st.getBoundingClientRect(), k = s.width / 1280; return { x: (a.left - s.left) / k, y: (a.top - s.top) / k, w: a.width / k, h: a.height / k }; };
  function morph(from, to) { // cùng một hình ở hai slide: hình bay và co giãn sang chỗ mới
    const st = $("stage"); let any = false;
    to.querySelectorAll(".frame[data-fig]").forEach(b => { const a = from.querySelector(`.frame[data-fig="${b.dataset.fig}"]`); if (!a) return; any = true;
      const p = box(a, st), r = box(b, st), hold = b.closest(".pic,.pair2,.a4>div,.three>*,.five>*"); if (hold) hold.style.animation = "none"; b.style.animation = "none"; a.style.visibility = "hidden"; setTimeout(() => { a.style.visibility = ""; }, 200);
      b.animate([{ transformOrigin: "0 0", transform: `translate(${p.x - r.x}px,${p.y - r.y}px) scale(${p.w / r.w},${p.h / r.h})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 620, easing: "cubic-bezier(.3,1.12,.4,1)" });
      b.style.zIndex = 2; });
    const f = from.querySelector(".phase"), t = to.querySelector(".phase"); if (f && t && f.dataset.set === t.dataset.set && f.dataset.p !== t.dataset.p) t.querySelector("i").animate([{ transform: `translateX(${f.dataset.p * 100}%)` }, { transform: `translateX(${t.dataset.p * 100}%)` }], { duration: 480, easing: "cubic-bezier(.34,1.3,.5,1)" });
    return any;
  }
  function openFx(el, i) {
    if (SL[i].opener == null || calm || el.classList.contains("op3")) return;
    el.querySelector(".obg").animate([{ transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 2600, easing: "cubic-bezier(.16,1,.3,1)" });
    el.querySelectorAll(".oc").forEach((x, n) => { const f = x.dataset.f || "up"; x.animate([{ opacity: 0, transform: f === "up" ? "translateY(320px) scale(.7)" : f === "left" ? "translateX(-700px)" : f === "right" ? "translateX(700px)" : "translateY(-420px) rotate(-20deg)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: 350 + n * 170, easing: "cubic-bezier(.34,1.3,.5,1)", fill: "backwards" }); });
    const c = el.querySelector(".ocard"); c.animate([{ opacity: 0, transform: "translateY(-60px) rotate(-7deg) scale(.8)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 150, easing: "cubic-bezier(.34,1.45,.5,1)", fill: "backwards" });
    el.querySelectorAll(".ocard li").forEach((x, n) => x.animate([{ opacity: 0, transform: "translateY(20px) scale(.8)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 800 + n * 100, easing: "cubic-bezier(.34,1.45,.5,1)", fill: "backwards" }));
  }
  function coverFx(el, i) {
    if (!/cover/.test(SL[i].cls || "") || calm) return; const end = /end/.test(SL[i].cls), pop = "cubic-bezier(.34,1.5,.5,1)";
    const h = el.querySelector(".hero"); h && h.animate([{ translate: "-1250px 330px", rotate: "-16deg", scale: .6 }, { translate: "-120px -40px", rotate: "-8deg", scale: 1.02, offset: .7 }, { translate: "0 0", rotate: "0deg", scale: 1 }], { duration: 2100, delay: 100, easing: "cubic-bezier(.3,.1,.2,1)", fill: "backwards" });
    el.querySelectorAll(".cexam,.osub").forEach(x => x.animate([{ opacity: 0, translate: "0 26px" }, { opacity: 1, translate: "0 0" }], { duration: 600, delay: end ? 1300 : 700, easing: "ease-out", fill: "backwards" }));
    el.querySelectorAll("h1 i,.huge i").forEach((x, n) => x.animate([{ opacity: 0, transform: "translateY(-70px) rotate(-14deg) scale(.5)" }, { opacity: 1, transform: "none" }], { duration: 620, delay: (end ? 500 : 850) + n * 60, easing: pop, fill: "backwards" }));
    el.querySelectorAll(".cv4 .chip").forEach((x, n) => x.animate([{ opacity: 0, translate: "0 60px" }, { opacity: 1, translate: "0 0" }], { duration: 560, delay: 1800 + n * 110, easing: pop, fill: "backwards" }));
    if (end) confetti(el);
  }
  function confetti(el) { // giấy vụn rơi khi kết thúc
    const c = document.createElement("canvas"); c.id = "conf"; c.width = 1280; c.height = 720; el.querySelectorAll("canvas").forEach(x => x.remove()); el.appendChild(c); const g = c.getContext("2d"), col = ["#d9481f", "#1f78c1", "#ffc94d", "#1f8057", "#f8b78a", "#97cae9"];
    const P = Array.from({ length: 170 }, (_, k) => ({ x: k % 2 ? 1290 : -10, y: 640, vx: (k % 2 ? -1 : 1) * (5 + Math.random() * 15), vy: -(11 + Math.random() * 15), r: Math.random() * 6, w: 9 + Math.random() * 11, h: 6 + Math.random() * 12, s: .05 + Math.random() * .2, c: col[k % 6], tri: k % 5 === 0 }));
    const t0 = performance.now(); let last = t0; (function f(t) { if (!c.isConnected || !el.classList.contains("on")) return c.remove(); const d = Math.min(3, (t - last) / 16.7) || 0; last = t; g.clearRect(0, 0, 1280, 720); let live = false;
      P.forEach(p => { if (t - t0 < 700) return void (live = true); p.vy += .32 * d; p.vx *= .985 ** d; if (p.vy > 3.4) p.vy = 3.4; p.x += p.vx * d + Math.sin(t / 300 + p.r) * .8; p.y += p.vy * d; p.r += p.s * d; if (p.y < 740) live = true; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.r * 1.7)); g.fillStyle = p.c; if (p.tri) { g.beginPath(); g.moveTo(0, -p.w); g.lineTo(p.w, p.w); g.lineTo(-p.w, p.w); g.fill(); } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
      if (live) requestAnimationFrame(f); else c.remove(); })(t0);
  }

  function fit() {
    if (window.__SHELL) { const r = $("wrap").getBoundingClientRect(); $("stage").style.transform = `scale(${Math.min(r.width / 1280, r.height / 720)})`; return; }
    const W = innerWidth, H = innerHeight, T = document.body.classList.contains("touch"), S = Math.min((W - 136) / 1280, H / 720), B = Math.min(W / 1280, (H - 72) / 720), side = T && H < 560 && W > H && S > B;
    document.body.classList.toggle("dock-s", side); document.body.classList.toggle("dock-b", T && !side); document.body.classList.toggle("tall", T && H > W);
    $("stage").style.transform = `scale(${T ? Math.max(S, B) : Math.min(W / 1280, H / 720)})`;
  }
  const D = { prev: () => prev(), ov: () => toggleOv(), notes: () => $("notes").classList.toggle("open"), step: () => next(), nextS: () => nextSlide(), rev: () => revealAll(), full: () => full() };
  const dock = document.createElement("nav"); dock.id = "dock"; dock.setAttribute("aria-label", "Điều khiển slide"); const db = (k, i, t) => `<button type="button" data-d="${k}">${ic(i)}<span>${t}</span></button>`;
  dock.innerHTML = `<div>${db("prev", "chevron-left", "Trước")}${db("ov", "layers", "Mục lục")}${db("notes", "sticky-note", "Ghi chú")}</div><b id="dnum"></b><p>Xoay ngang máy để xem slide to hơn. Chạm vào slide để hiện tiếp.</p><div>${db("rev", "eye", "Đáp án")}${db("nextS", "chevron-right", "Sau")}${db("step", "play", "Tiếp")}</div>`; if (document.fullscreenEnabled && !window.__WEB) { dock.classList.add("fs"); dock.firstElementChild.insertAdjacentHTML("beforeend", db("full", "maximize", "Toàn màn hình")); }
  document.body.appendChild(dock); dock.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) { b.blur(); D[b.dataset.d](); } });
  if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome\/|Chromium|Android/.test(navigator.userAgent)) document.body.classList.add("wk"); // Safari vẽ sai tường ảnh 3D nên dùng bản phẳng
  const touchOn = () => { if (document.body.classList.contains("touch")) return; document.body.classList.add("touch"); ["ov", "notes", "drawer"].forEach(k => document.body.appendChild($(k))); fit(); };
  if (!window.__SHELL) touchOn();
  addEventListener("resize", fit); addEventListener("orientationchange", () => setTimeout(fit, 250)); fit();
  document.addEventListener("mousemove", e => { const r = $("stage").getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 720; $("stage").classList.toggle("near", y > 678 || !!e.target.closest("#bar")); });
  let idleT = null; const wake = () => { $("stage").classList.remove("idle"); clearTimeout(idleT); idleT = setTimeout(() => $("stage").classList.add("idle"), 2500); };
  addEventListener("mousemove", wake); addEventListener("touchstart", wake); wake();

  function steps(el) { return Array.from(el.querySelectorAll(".step")); }
  function go(i, back) {
    if (i < 0 || i >= slides.length) return;
    if (sw) sw.end();
    stopAudio(); stopTimer();
    window.dispatchEvent(new CustomEvent("deck:go", { detail: i }));
    const from = slides[cur], old = cur, first = !from.classList.contains("on"); cur = i; const el = slides[cur];
    if (!first && old === i) return;
    if (CT[old] && CT[old].leave && !first) CT[old].leave();
    const same = !SL[i].cls && !SL[old].cls && SL[i].ptitle === SL[old].ptitle && secs[i] === secs[old];
    const swap = () => {
      slides.forEach(s => s.classList.remove("on", "zoom", "out", "enter"));
      el.classList.add("on", "hideans"); el.querySelectorAll(".ans.open").forEach(a => a.classList.remove("open"));
      steps(el).forEach(s => s.classList.toggle("shown", !!back)); if (back) el.classList.remove("hideans");
      el.querySelectorAll(".ink").forEach(x => x.classList.remove("on")); el.querySelectorAll(".pic,.pair2,.frame,.a4>div").forEach(x => { x.style.animation = ""; });
      layout(el); resetTimer(el);
      if (vs[i]) paintVoc(i, true);
      if (CT[i]) CT[i].enter(!!back);
      if (same && !calm) { from.classList.add("out"); morph(from, el); setTimeout(() => from.classList.remove("out"), 170); }
      if (!calm) { el.style.setProperty("--wait", same ? "60ms" : "120ms"); void el.offsetWidth; el.classList.add("enter"); }
      openFx(el, i); coverFx(el, i); void el.offsetWidth; sync(el); scene(i);
    };
    if (first || same || calm) swap(); else sweep(!!SL[i].cls, swap);
    $("num").textContent = $("dnum").textContent = (cur + 1) + " / " + slides.length;
    $("notes").innerHTML = SL[cur].note ? E(SL[cur].note) : "(Slide này không có ghi chú.)";
    $("bList").style.display = partOf() ? "" : "none";
    if ($("drawer").classList.contains("open")) { if (partOf()) openDrawer(); else closeDrawer(); }
    if (window.__WEB && SL[cur].audio && isUrl(WA["trk_" + SL[cur].part])) trkBlob("trk_" + SL[cur].part).catch(() => { });
    try { localStorage.setItem(KEY + "slide", cur); } catch (e) { }
    try { history.replaceState(null, "", "#" + (cur + 1)); } catch (e) { location.hash = "#" + (cur + 1); }
  }
  function next() {
    if (sw) sw.end(); const v = vs[cur];
    if (v) { if (!v.open) { v.open = true; paintVoc(cur); return; } if (v.k < VOC[SL[cur].vocab].length - 1) { v.k++; v.open = false; paintVoc(cur, true); return; } go(cur + 1); return; }
    if (CT[cur]) { if (!CT[cur].next()) go(cur + 1); return; }
    const el = slides[cur]; const st = steps(el).find(s => !s.classList.contains("shown"));
    if (st) { st.classList.add("shown"); sync(el); return; }
    go(cur + 1);
  }
  function nextSlide() { go(cur + 1); }
  function prev() { go(cur - 1, false); }
  function revealAll() {
    if (sw) sw.end(); if (vs[cur]) { vs[cur].open = !vs[cur].open; paintVoc(cur); return; }
    if (CT[cur]) { CT[cur].reveal ? CT[cur].reveal() : CT[cur].next(); return; }
    const el = slides[cur]; const hidden = el.classList.contains("hideans");
    el.classList.toggle("hideans", !hidden);
    steps(el).forEach(s => s.classList.toggle("shown", hidden)); el.querySelectorAll(".ans.open").forEach(a => a.classList.remove("open")); sync(el);
    if ($("drawer").classList.contains("open")) $("drawer").classList.toggle("showA", hidden || showA);
  }

  /* ---------- đồng hồ ---------- */
  let tm = null;
  function resetTimer(el) {
    const t = el.querySelector(".timer"); if (!t) return;
    t.dataset.left = (+t.dataset.min) * 60; t.classList.remove("run", "done"); paintT(t);
  }
  function paintT(t) { const s = Math.max(0, +t.dataset.left); t.lastElementChild.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); t.querySelector("circle+circle").style.strokeDashoffset = 1 - s / (t.dataset.min * 60); }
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
    playing = null; if (playSeq.id) { playSeq.id = null; clearTimeout(playSeq.t); document.querySelectorAll(".lit1").forEach(x => x.classList.remove("lit1")); } waOff(); tkHalt();
    try { audio.pause(); } catch (e) { }
    try { speechSynthesis.cancel(); } catch (e) { }
    document.querySelectorAll(".ln.cur").forEach(x => x.classList.remove("cur"));
  }
  function speakTTS(text, who, rate, onEnd) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g, "")); u.lang = "en-GB"; u.rate = 0.92 * rate;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    const female = /W|G|N/.test(who); const pick = vs.find(v => female ? /female|zira|hazel|susan|libby|sonia|jenny|aria/i.test(v.name) : /male|david|george|ryan|guy|mark/i.test(v.name) && !/female/i.test(v.name));
    if (pick || vs[0]) u.voice = pick || vs[0];
    if (/G|B/.test(who)) u.pitch = 1.35;
    u.onend = onEnd; speechSynthesis.speak(u);
  }
  const speak = (text, who, rate, onEnd, key) => WA[key] ? rawPlay(key, rate, onEnd, text) : speakTTS(text, who, rate, onEnd);
  async function playLine(p, i, rate, btn) {
    const same = playing && playing.btn === btn; stopAudio(); if (same) return;
    const a = await loadPart(p); const line = TR[p].lines[i];
    const row = document.querySelector(`.ln[data-i="${i}"]`); if (row) row.classList.add("cur");
    playing = { kind: "line", p, i, btn }; if (btn) btn.classList.add("on");
    if (!a.url || !a.segs || !a.segs[i]) { speak(line[1], line[0], rate, () => { if (playing && playing.btn === btn) stopAudio(); }, "t_" + p + "_" + i); return; }
    const s = a.segs[i];
    if (audio.src !== a.url) audio.src = a.url;
    audio.playbackRate = rate; audio.defaultPlaybackRate = rate;
    audio.currentTime = s.t0; audio.play().catch(() => { });
    const me = playing;
    me.iv = setInterval(() => { if (playing !== me) return; audio.playbackRate = rate; if (audio.currentTime >= s.t1 || audio.ended) stopAudio(); }, 25);
  }
  const TRK = window.TRACKS || {}; const TK = { i: -1, p: "", el: null, buf: null, src: null, t: 0, at: 0, on: false, rate: 1, lo: 0, hi: 0, iv: 0, id: 0, pos: {} };
  const mmss = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function tkRange(p, i) { const k = TRK[p], n = SL[i].name; return /Nghe lần 1/.test(n) ? [k.s, k.g] : /Nghe lần 2/.test(n) ? [k.g, k.e] : /câu 1–2/.test(n) ? [k.s, k.q3] : /câu 3–5/.test(n) ? [k.q3, k.g] : [k.s, k.e]; }
  function tkNow() { if (!TK.on) return TK.t; return TK.el ? TK.el.currentTime : TK.src ? TK.t + (AC.currentTime - TK.at) * TK.rate : TK.t; }
  function tkHalt() { TK.id++; if (TK.on) TK.t = tkNow(); TK.on = false; clearInterval(TK.iv); if (TK.el) try { TK.el.pause(); } catch (e) { } if (TK.src) { try { TK.src.onended = null; TK.src.stop(); } catch (e) { } TK.src = null; } if (TK.i >= 0) TK.pos[TK.i] = TK.t; tkPaint(); }
  function tkPaint() { if (TK.i < 0) return; const h = slides[TK.i].querySelector(".head"), b = h.querySelector('[data-act="play"]'), r = h.querySelector(".sk input"); if (!b) return; const t = Math.min(TK.hi, Math.max(TK.lo, tkNow())); h.classList.add("live"); b.classList.toggle("on", TK.on); b.title = TK.on ? "Tạm dừng (P)" : "Nghe tiếp (P)"; r.min = TK.lo; r.max = TK.hi; if (document.activeElement !== r) r.value = t; h.querySelector(".tm").textContent = mmss(t - TK.lo) + " / " + mmss(TK.hi - TK.lo);
    const G = (TRK[TK.p] || {}).segs; if (G && $("drawer").classList.contains("open")) { const k = TK.on ? G.findIndex(s => s && t >= s[0] && t < s[1]) : -1; document.querySelectorAll("#drList .ln").forEach((x, n) => { const c = n === k; if (c && !x.classList.contains("cur")) x.scrollIntoView({ block: "nearest", behavior: "smooth" }); x.classList.toggle("cur", c); }); } }
  function tkGo(t) { // phát tiếp từ giây t
    const id = ++TK.id, p = TK.p; TK.t = t; const run = () => { TK.on = true; clearInterval(TK.iv); TK.iv = setInterval(() => { if (id !== TK.id) return; if (tkNow() >= TK.hi - .02 || (TK.el && TK.el.ended)) { tkHalt(); TK.t = TK.pos[TK.i] = TK.lo; playing = null; tkPaint(); return; } tkPaint(); }, 120); tkPaint(); };
    const wa = () => { if (id !== TK.id) return; TK.on = false; clearInterval(TK.iv); if (!WA["trk_" + p]) { noSound(); return; } TK.el = null; const old = Object.keys(BUF).find(k => /^trk_/.test(k) && k !== "trk_" + p); if (old) delete BUF[old]; decode("trk_" + p).then(b => { if (id !== TK.id) return; TK.buf = b; const a = ctx(), n = a.createBufferSource(); n.buffer = b; n.playbackRate.value = TK.rate; n.connect(a.destination); n.start(0, Math.min(t, b.duration - .1)); TK.src = n; TK.at = a.currentTime; run(); }).catch(() => { delete BUF["trk_" + p]; if (id === TK.id) noSound(); }); };
    if (!TK.el) return wa(); const el = TK.el; el.preservesPitch = el.webkitPreservesPitch = true; el.defaultPlaybackRate = el.playbackRate = TK.rate;
    try { el.currentTime = t; } catch (e) { } const q = el.play(); if (q && q.then) q.then(() => { if (id !== TK.id) { if (!TK.on) el.pause(); return; } run(); setTimeout(() => { if (id === TK.id && TK.el === el && el.currentTime < t + .05) { el.pause(); wa(); } }, 1800); }).catch(() => { if (id === TK.id) wa(); }); else run();
  }
  async function playAll(p, rate, btn) {
    const i = cur, was = TK.on && TK.i === i, seen = TK.i === i; stopAudio(); if (was) return; // đang phát thì tạm dừng
    const a = await loadPart(p), k = TRK[p]; if (cur !== i) return;
    if (!a.url && !(k && WA["trk_" + p])) { noSound(); return; }
    if (!seen || TK.p !== p || TK.own !== a.url) { TK.i = i; TK.p = p; TK.own = a.url; TK.src = null; TK.buf = null; if (TK.url) URL.revokeObjectURL(TK.url); const wk = WA["trk_" + p]; TK.url = a.url || (isUrl(wk) && !(TB["trk_" + p] || {}).b) ? null : URL.createObjectURL(new Blob([isUrl(wk) ? TB["trk_" + p].b : bytes(wk)], { type: "audio/mpeg" })); TK.el = new Audio(); TK.el.preload = "auto"; TK.el.src = a.url || TK.url || wk; [TK.lo, TK.hi] = a.url ? [0, 1e9] : tkRange(p, i); if (a.url) TK.el.onloadedmetadata = () => { TK.hi = TK.el.duration; }; TK.t = TK.pos[i] || TK.lo; }
    TK.rate = rate; playing = { kind: "all", p, btn }; tkGo(TK.t >= TK.hi - .3 ? TK.lo : TK.t);
  }
  function tkSeek(t) { if (TK.i !== cur) return; t = Math.max(TK.lo, Math.min(TK.hi - .2, t)); const on = TK.on || !!(playing && playing.kind === "all"); tkHalt(); TK.t = TK.pos[TK.i] = t; if (on) { playing = { kind: "all", p: TK.p }; tkGo(t); } else tkPaint(); }
  host.addEventListener("input", e => { if (e.target.closest(".sk")) { e.target.parentNode.querySelector(".tm").textContent = mmss(e.target.value - TK.lo) + " / " + mmss(TK.hi - TK.lo); } });
  host.addEventListener("change", e => { if (e.target.closest(".sk")) { e.target.blur(); tkSeek(+e.target.value); } else if (e.target.dataset && e.target.dataset.act === "rate") { e.target.blur(); if (TK.on || (playing && playing.kind === "all")) { const t = tkNow(); tkHalt(); TK.rate = +e.target.value; playing = { kind: "all", p: TK.p }; tkGo(t); } } });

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
    status("Đã cắt " + out.length + " câu. Cô bấm nút nghe vài câu để thử; câu nào lệch thì bấm Chỉnh hoặc Đánh dấu tay.");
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
    $("drawer").classList.add("open"); $("drTitle").textContent = TR[p].title + " · từng câu";
    const a = await loadPart(p);
    status(a.url ? "Đang dùng file cô tự chọn" + (a.name ? " (" + a.name + ")" : "") + "." : "Đang dùng audio thật của sách, đã cắt sẵn từng câu. Bấm nút nghe ở câu nào thì đọc câu đó.");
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
        <span class="tw">${sg ? `${sg.t0.toFixed(1)}s <button data-tw="t0,-0.2">−</button><button data-tw="t0,0.2">+</button> → ${sg.t1.toFixed(1)}s <button data-tw="t1,-0.2">−</button><button data-tw="t1,0.2">+</button>` : "(chưa cắt)"}</span></span>
        <span class="bt"${WA["t_" + p + "_" + i] ? "" : " hidden"}><button data-r="1" title="Bình thường">${ic("play")}</button><button data-r="0.75" title="Chậm">${ic("turtle")}</button><button data-r="0.55" title="Rất chậm">${ic("snail")}</button></span>`;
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
      if (b.dataset.act === "play") { b.blur(); playAll(p, rate, b); }
      if (b.dataset.act === "back") { b.blur(); tkSeek(tkNow() - 5); }
      if (b.dataset.act === "ws") sheet("dl", null, SL[cur].ws);
      if (b.dataset.act === "list") openDrawer();
      return;
    }
    if (e.target.closest(".timer")) { toggleTimer(); return; }
    if (e.target.closest("select,button,a,input")) return;
    const an = e.target.closest(".ans"); // bấm vào băng giấy: chỉ mở đáp án đó
    if (an && slides[cur].classList.contains("hideans") && !an.classList.contains("open")) { an.style.setProperty("--d", "0s"); an.classList.add("open"); sync(slides[cur]); return; }
    next();
  });
  $("bPrev").onclick = prev; $("bNext").onclick = nextSlide;
  $("bReveal").onclick = revealAll; $("bList").onclick = () => $("drawer").classList.contains("open") ? closeDrawer() : openDrawer();
  $("bNotes").onclick = () => $("notes").classList.toggle("open");
  $("bOv").onclick = toggleOv; $("bFull").onclick = full; $("bHelp").onclick = () => $("help").classList.toggle("open");
  function full() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { }); }
  function toggleOv() {
    const ov = $("ov"); if (ov.classList.contains("open")) { ov.classList.remove("open"); return; }
    const AC = { PRE: "pre", WHILE: "while", POST: "post", PPP: "ppp", SPK: "spk", WARM: "while" }; let grp = null, h = "";
    SL.forEach((s, i) => { const g = s.cls ? (s.opener != null ? s.name.split(" · ")[0] : "Flyers 2 · Test 3") : s.ptitle || grp; if (g !== grp) { h += (h ? "</div>" : "") + `<h3>${g}</h3><div class="its">`; grp = g; } h += `<button type="button" class="it${i === cur ? " cur" : ""}" data-g="${i}" style="--ac:var(--${AC[s.kind] || "info"})"><b>${i + 1}${s.kind === "INFO" ? "" : " · " + (s.kind === "SPK" ? "Speaking" : s.tag)}</b>${s.name || ""}</button>`; });
    ov.innerHTML = h + "</div>";
    ov.querySelectorAll("[data-g]").forEach(d => d.onclick = () => { ov.classList.remove("open"); go(+d.dataset.g); });
    ov.classList.add("open");
  }
  document.addEventListener("keydown", e => {
    if (e.target.matches("input,select,textarea") || e.target.isContentEditable || (window.__SHELL && window.__SHELL.keyBlock && window.__SHELL.keyBlock(e))) return;
    if (mk) { if (e.key === "m" || e.key === "M") { e.preventDefault(); markHit(); } if (e.key === "Escape") endMark(false); return; }
    const k = e.key;
    if (CT[cur] && CT[cur].key && CT[cur].key(k)) { e.preventDefault(); return; }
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
    else if ((k === "p" || k === "P") && vs[cur]) sayWord(cur);
    else if ((k === "p" || k === "P") && CT[cur] && CT[cur].word) { const w = CT[cur].word(); if (w) playKey(w, slides[cur].querySelector(".rv .spk,.spb .spk")); }
    else if (k === "p" || k === "P") { const b = slides[cur].querySelector('[data-act="play"]'); if (b) b.click(); }
    else if (k === "z" || k === "Z") slides[cur].classList.toggle("zoom");
    else if ((k === "ArrowDown" || k === "ArrowUp") && slides[cur].classList.contains("zoom")) { e.preventDefault(); slides[cur].querySelectorAll(".zoomable").forEach(z => z.scrollBy({ top: k === "ArrowDown" ? 260 : -260, behavior: "smooth" })); }
    else if (k === "Escape") { $("help").classList.remove("open"); $("ov").classList.remove("open"); closeDrawer(); stopAudio(); }
  });
  if (window.speechSynthesis) speechSynthesis.getVoices();
  const start = parseInt((location.hash || "").slice(1)) - 1;
  const boot = () => { go(start >= 0 && start < slides.length ? start : 0); };
  Promise.race([Promise.all([document.fonts.load("700 30px Mali"), document.fonts.load("600 30px Mali"), document.fonts.load("600 30px Quicksand")].concat([...(window.__WEB ? slides[0].querySelectorAll("img") : document.images)].map(m => m.decode ? m.decode().catch(() => { }) : 0))), new Promise(r => setTimeout(r, 2500))]).then(boot, boot);
  const rebuild = i => { const s = SL[i]; if (CT[i] && CT[i].leave) try { CT[i].leave(); } catch (x) { } const el = mkSlide(s, i); host.replaceChild(el, slides[i]); slides[i] = el; if (s.m) { const c = M[s.m](el, s); CT[i] = s.how ? M._how(el, s, c) : c; } else delete CT[i]; if (cur === i) { el.classList.add("on"); try { layout(el); } catch (x) { } if (CT[i] && CT[i].enter) try { CT[i].enter(); } catch (x) { } } };
  window.DECK = { rebuild, M, CT, slides, playKey, AUD: () => ({ st: AC && AC.state, on: !!waSrc || !!waEl }), vs, layout, sync, finish: () => sw && sw.end(), go, next, prev, revealAll, A, autoCut, align, analyze, seqOf, TR, loadPart, playLine, cur: () => cur };
}
window.startDeck = startDeck;
if (window.SLIDES) startDeck();
})();
