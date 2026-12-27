/* ================= Test 3 · trò chơi mới (không trùng bản 4) =================
   cube: khối lập phương 3D dạy từ · tug: kéo co · carousel: băng chuyền 3D tìm vật khác loại
   lantern: thắp đèn lồng chữ · hotseat: ghế nóng · stones: bước đá qua suối · mallow: nướng kẹo dẻo
   torch: soi đèn pin trong tranh · dice: bàn cờ xúc xắc 3D · trail: đường mòn buổi học
   pack: đoán bóng đồ vật trong ba lô · lights: thả đèn trời câu hỏi · flipq: thẻ lật 3D · truth: 2 thật 1 giả */
(function () {
  const base = window.PLAY;
  window.PLAY = function (K) {
    const M = base(K), X = M.__K, { ic, calm, VOC, sfx } = K, { H, shuf, pop, on, teams, score, clock, SC, TN } = X;
    const VI = window.__VOCIMG || {};
    const pic = w => VI[w.im] ? `<img src="${VI[w.im]}" alt="">` : `<span class="ph">${ic(w.ic || "image")}</span>`;
    const say = w => { if (w) K.wa("tts:" + w.w, null); };
    const hl = (t, w) => { const ws = w.w.split(/[ \/]+/).filter(x => !/^(a|an|the)$/i.test(x)); const k = (ws[0] || w.w).replace(/s$/, "").toLowerCase(); return t.replace(new RegExp("\\b(" + k.replace(/[^a-z-]/g, "") + "[a-z-]*)", "i"), "<mark>$1</mark>"); };
    const TCOL = ["#e4572e", "#2f86bd", "#3f9d5a", "#e8a317"];
    const cimg = n => K.img("c_" + n) || "";

    /* ---------- KHỐI LẬP PHƯƠNG 3D: định nghĩa → hình → từ ---------- */
    M.cube = (el, s) => {
      const box = el.querySelector(".game"), W = VOC[s.k], n = W.length; let k = 0, f = 0;
      box.innerHTML = `<div class="cb-stage"><div class="cb-shadow"></div><div class="cube"><div class="cf f0"></div><div class="cf f1"></div><div class="cf f2"></div><div class="cf f3"></div></div></div>
        <div class="cb-side"><p class="cb-step"></p><div class="cb-dots">${W.map((w, j) => `<button type="button" data-j="${j}">${j + 1}</button>`).join("")}</div><p class="cb-hint">Enter: next · P: listen</p></div>`;
      const cube = box.querySelector(".cube"), F = box.querySelectorAll(".cf"), st = box.querySelector(".cb-step"), dots = box.querySelectorAll(".cb-dots button");
      const LBL = ["Read the meaning. What is it?", "Look!", "Say it!"];
      function fill() { const w = W[k];
        F[0].innerHTML = `<div class="cfm"><p class="cfd">${w.d}</p></div>`;
        F[1].innerHTML = `<div class="cfp">${pic(w)}</div>`;
        F[2].innerHTML = `<div class="cfw"><b>${w.w}</b><p>/${w.i}/</p><button type="button" class="spk" aria-label="Nghe">${ic("volume-2")}</button></div>`;
        F[3].innerHTML = `<div class="cfp">${pic(w)}</div>`;
        F[2].querySelector(".spk").onclick = e => { e.stopPropagation(); say(w); };
      }
      function paint(spin) { cube.style.transform = `rotateX(-8deg) rotateY(${-90 * f + (spin ? -360 : 0)}deg)`; st.innerHTML = `<b>${k + 1}/${n}</b> ${LBL[f]}`; dots.forEach((d, j) => { d.classList.toggle("cur", j === k); d.classList.toggle("done", j < k); }); if (f === 2) say(W[k]); }
      function word(j) { k = j; f = 0; fill(); cube.style.transition = "none"; cube.style.transform = "rotateX(-8deg) rotateY(240deg) scale(.4)"; cube.offsetWidth; cube.style.transition = ""; paint(); sfx("whoosh"); }
      dots.forEach(d => d.onclick = e => { e.stopPropagation(); d.blur(); word(+d.dataset.j); });
      return { enter(b) { word(b ? n - 1 : 0); if (b) { f = 2; paint(); } }, next() { if (f < 2) { f++; paint(); sfx("flip"); return true; } if (k < n - 1) { word(k + 1); return true; } return false; }, reveal() { f = (f + 1) % 3; paint(); }, word: () => "tts:" + W[k].w };
    };

    /* ---------- KÉO CO: cáo đỏ (phím 1) và cú xanh (phím 2) ---------- */
    M.tug = (el, s) => {
      const box = el.querySelector(".game"), W = shuf(VOC[s.k]); let k = 0, pos = 0, shown = false, done = false;
      box.innerHTML = `<div class="tg-q"><div class="tg-pic"></div><div class="tg-txt"><p class="tg-d"></p><p class="tg-a"></p></div></div>
        <div class="tg-field"><div class="tg-mark"></div><div class="tg-flag"></div><div class="tg-rope"><img class="tg-fox" src="${cimg("fox")}" alt=""><img class="tg-owl" src="${cimg("owl")}" alt=""></div></div>
        <div class="tg-keys"><button type="button" data-t="0"><b>1</b> Fox team</button><span class="tg-n"></span><button type="button" data-t="1"><b>2</b> Owl team</button></div>`;
      const rope = box.querySelector(".tg-rope"), flag = box.querySelector(".tg-flag");
      function q() { const w = W[k % W.length]; shown = false; box.querySelector(".tg-pic").innerHTML = pic(w); box.querySelector(".tg-d").textContent = s.def ? w.d : "What is it? Say the word!"; box.querySelector(".tg-a").innerHTML = ""; box.querySelector(".tg-n").textContent = `Round ${k + 1}`; pop(box.querySelector(".tg-q"), { from: "translateY(-30px) scale(.95)" }); }
      function pull(t) { if (done) return; pos += t ? 1 : -1; sfx("whoosh"); rope.style.transform = `translateX(${pos * 70}px)`; flag.style.transform = `translateX(${pos * 70}px)`; rope.classList.remove("yank"); rope.offsetWidth; rope.classList.add("yank");
        if (!shown) reveal1(); if (Math.abs(pos) >= 4) { done = true; const win = pos < 0 ? 0 : 1; box.classList.add(win ? "owl" : "fox"); sfx("win"); score(win === 0 ? 0 : 1, 3); box.querySelector(".tg-n").textContent = (win ? "Owl" : "Fox") + " team wins! +3"; } }
      function reveal1() { const w = W[k % W.length]; shown = true; box.querySelector(".tg-a").innerHTML = `<b>${w.w}</b> /${w.i}/`; say(w); }
      on(box, "[data-t]", b => pull(+b.dataset.t));
      return { enter() { k = 0; pos = 0; done = false; box.classList.remove("fox", "owl"); rope.style.transform = flag.style.transform = ""; q(); },
        next() { if (!shown) { reveal1(); return true; } if (done) return false; k++; q(); return true; }, reveal: reveal1,
        key(c) { if (c === "1" || c === "2") { pull(c === "1" ? 0 : 1); return true; } }, word: () => "tts:" + W[k % W.length].w };
    };

    /* ---------- BĂNG CHUYỀN 3D: vật nào khác loại? ---------- */
    M.carousel = (el, s) => {
      const box = el.querySelector(".game"), n = s.sets.length; let k = 0, open = false, spin = null;
      box.innerHTML = `<p class="cr-q">Which one is <b>different</b>? Why?</p><div class="cr-stage"><div class="cr-ring"></div></div><p class="cr-why"></p><p class="cr-n"></p>`;
      const ring = box.querySelector(".cr-ring"), why = box.querySelector(".cr-why");
      const lay = c => ring.querySelectorAll(".cr-c").forEach((x, j) => { const m = s.sets[k][0].length; let d = j - c; d = ((d + m / 2) % m + m) % m - m / 2; x.style.transform = `translateX(${d * 270}px) translateZ(${-Math.abs(d) * 90}px) rotateY(${-d * 24}deg)`; x.style.zIndex = 10 - Math.round(Math.abs(d) * 2); });
      function set() { const [it] = s.sets[k]; open = false; why.innerHTML = ""; box.querySelector(".cr-n").textContent = `${k + 1} / ${n}`;
        ring.innerHTML = it.map(w => { const v = typeof w === "string" ? { w, ic: "image" } : w; return `<div class="cr-c"><div class="cr-p">${pic(v)}</div><b>${v.w}</b></div>`; }).join("");
        clearInterval(spin); let c = 0, t = 0; const m = it.length, end = (m - 1) / 2; if (calm) return lay(end); lay(-2); sfx("whoosh");
        spin = setInterval(() => { t++; c = -2 + t * .25; if (c >= end + m) { clearInterval(spin); lay(end); return; } lay(c); }, 40); }
      function show() { const [it, odd, r] = s.sets[k]; clearInterval(spin); lay((it.length - 1) / 2); open = true; ring.querySelectorAll(".cr-c").forEach((c, j) => c.classList.toggle("odd", j === odd)); why.innerHTML = r; pop(why); sfx("pop"); }
      return { enter() { k = 0; set(); }, leave() { clearInterval(spin); }, next() { if (!open) { show(); return true; } if (k < n - 1) { k++; set(); return true; } return false }, reveal: show };
    };

    /* ---------- ĐÈN LỒNG CHỮ: gõ chữ cái trên bàn phím ---------- */
    M.lantern = (el, s) => {
      const box = el.querySelector(".game"), n = s.words.length; let k = 0, got, bad, life;
      box.innerHTML = `<p class="ln-h"></p><div class="ln-row"></div><div class="ln-fire"><svg viewBox="-60 -110 120 120"><path class="lf1" d="M0 -100C30 -64 40 -32 26 -10C16 4 -16 4 -26 -10C-40 -32 -24 -58 0 -100Z"/><path class="lf2" d="M2 -64C18 -42 22 -24 14 -10C8 0 -8 0 -14 -10C-22 -26 -12 -42 2 -64Z"/><path d="M-44 2l88-14M-44-12l88 14" stroke="#8a5a3a" stroke-width="10" stroke-linecap="round"/></svg><b class="ln-life"></b></div><p class="ln-bad"></p><p class="ln-tip">Students say a letter · type it on the keyboard · Enter: show the word</p>`;
      const row = box.querySelector(".ln-row");
      function set() { const [w, h] = s.words[k]; got = new Set(); bad = []; life = 6; box.classList.remove("out", "win"); box.querySelector(".ln-h").innerHTML = `<b>${k + 1}/${n}</b> ${h}`;
        row.innerHTML = [...w].map(c => /[a-z]/i.test(c) ? `<span class="lt" data-c="${c.toLowerCase()}"><svg viewBox="0 0 60 80"><path d="M14 8h32M10 16c0-6 40-6 40 0l4 44c0 8-48 8-48 0z"/></svg><b>${c.toUpperCase()}</b></span>` : `<span class="gap">${c}</span>`).join(""); paint(); }
      function paint() { row.querySelectorAll(".lt").forEach(x => x.classList.toggle("lit", got.has(x.dataset.c))); box.querySelector(".ln-bad").innerHTML = bad.map(c => `<span>${c.toUpperCase()}</span>`).join(""); box.querySelector(".ln-life").textContent = life; box.querySelector(".ln-fire").style.setProperty("--s", .35 + life * .11); }
      function letter(c) { const [w] = s.words[k]; if (got.has(c) || bad.includes(c) || box.classList.contains("win")) return; if (w.toLowerCase().includes(c)) { got.add(c); sfx("pop"); } else { bad.push(c); life = Math.max(0, life - 1); sfx("tick"); if (!life) box.classList.add("out"); }
        paint(); if ([...w.toLowerCase()].filter(x => /[a-z]/.test(x)).every(x => got.has(x))) { box.classList.add("win"); sfx("win"); K.wa("tts:" + w); } }
      function all() { [...s.words[k][0].toLowerCase()].forEach(c => /[a-z]/.test(c) && got.add(c)); box.classList.add("win"); paint(); K.wa("tts:" + s.words[k][0]); }
      return { enter() { k = 0; set(); }, next() { if (!box.classList.contains("win")) { all(); return true; } if (k < n - 1) { k++; set(); return true; } return false; }, reveal: all, key(c) { if (/^[a-z]$/i.test(c)) { letter(c.toLowerCase()); return true; } } };
    };

    /* ---------- GHẾ NÓNG: cả đội tả, bạn ngồi quay lưng đoán ---------- */
    M.hotseat = (el, s) => {
      const box = el.querySelector(".game"), W = shuf(VOC[s.k]); let k = 0, got = 0;
      box.innerHTML = `<div class="hs-card"><p class="hs-l">Describe it! Don't say the word.</p><div class="hs-w"></div></div><div class="hs-side"><div class="hs-seat">${ic("armchair")}<span>HOT SEAT</span></div><p class="hs-got">Correct: <b>0</b></p><button type="button" class="bigb hs-ok">${ic("check")} Correct (Y)</button><button type="button" class="hs-skip">Skip (Enter)</button></div>`;
      const T = clock(box.querySelector(".hs-side"), s.sec || 60, () => box.classList.add("over"));
      function show() { const w = W[k % W.length]; box.querySelector(".hs-w").textContent = w.w; pop(box.querySelector(".hs-card"), { from: "rotateY(90deg)" }); }
      function ok() { got++; box.querySelector(".hs-got b").textContent = got; sfx("win"); k++; show(); }
      on(box, ".hs-ok", ok); on(box, ".hs-skip", () => { k++; show(); });
      return { enter() { k = 0; got = 0; box.classList.remove("over"); box.querySelector(".hs-got b").textContent = 0; T.reset(s.sec || 60); show(); }, leave() { T.stop(); }, next() { k++; show(); sfx("flip"); return true; }, key(c) { if (c === "y" || c === "Y") { ok(); return true; } } };
    };

    /* ---------- BƯỚC ĐÁ QUA SUỐI: đội trả lời đúng thì nhảy 1 viên ---------- */
    M.stones = (el, s) => {
      const box = el.querySelector(".game"), N = 7, n = s.qs.length; let k = 0, open = false, at = [0, 0], over = false;
      box.innerHTML = `<div class="st-q"><p class="st-t"></p><div class="st-o"></div></div><div class="st-river"><svg class="st-w" viewBox="0 0 1180 230" preserveAspectRatio="none"><path d="M0 60C200 20 380 110 600 70S1000 20 1180 60V230H0Z"/><path class="wv" d="M40 120c40-14 80 14 120 0M300 160c40-14 80 14 120 0M640 130c40-14 80 14 120 0M920 170c40-14 80 14 120 0"/></svg>
        ${Array.from({ length: N }, (_, j) => `<span class="sn" style="--x:${120 + j * 150}px;--y:${j % 2 ? 150 : 70}px"></span>`).join("")}<span class="bank l"></span><span class="bank r">${ic("flag")}</span>
        <img class="st-p p0" src="${cimg("fox")}" alt=""><img class="st-p p1" src="${cimg("owl")}" alt=""></div><div class="st-keys"><button type="button" data-t="0"><b>1</b> Fox jumps</button><button type="button" data-t="1"><b>2</b> Owl jumps</button></div>`;
      const P = box.querySelectorAll(".st-p");
      const place = () => P.forEach((p, t) => { const j = at[t]; const x = j === 0 ? 20 : j > N ? 1110 : 120 + (j - 1) * 150, y = j === 0 || j > N ? 100 : ((j - 1) % 2 ? 150 : 70); p.style.transform = `translate(${x - 40 + t * 26}px,${y - 92 - t * 10}px)`; });
      function q() { const [t, o] = s.qs[k % n]; open = false; box.querySelector(".st-t").innerHTML = `<b>${k % n + 1}.</b> ${t}`; box.querySelector(".st-o").innerHTML = o.map((x, j) => `<span><b>${"ABC"[j]}</b> ${x}</span>`).join(""); pop(box.querySelector(".st-q")); }
      function show() { open = true; box.querySelectorAll(".st-o span").forEach((x, j) => x.classList.toggle("ok", j === s.qs[k % n][2])); sfx("pop"); }
      function jump(t) { if (over) return; at[t]++; P[t].classList.remove("hop"); P[t].offsetWidth; P[t].classList.add("hop"); place(); sfx("whoosh"); if (!open) show(); if (at[t] > N) { over = true; sfx("win"); score(t, 3); box.classList.add("won"); } }
      on(box, "[data-t]", b => jump(+b.dataset.t));
      return { enter() { k = 0; at = [0, 0]; over = false; box.classList.remove("won"); place(); q(); }, next() { if (!open) { show(); return true; } if (over || k >= n - 1) return false; k++; q(); return true; }, reveal: show, key(c) { if (c === "1" || c === "2") { jump(c === "1" ? 0 : 1); return true; } } };
    };

    /* ---------- NƯỚNG KẸO DẺO: mỗi câu đúng kẹo vàng thêm một nấc ---------- */
    M.mallow = (el, s) => {
      const box = el.querySelector(".game"), n = s.qs.length; let k = 0, open = false, lv;
      const T = () => SC.n;
      box.innerHTML = `<div class="ml-q"><p class="ml-t"></p><p class="ml-a"></p></div><div class="ml-camp"><div class="ml-fire"></div><div class="ml-sticks"></div></div><p class="ml-tip">Correct answer: press the team number (1–4) to toast its marshmallow!</p>`;
      function sticks() { box.querySelector(".ml-sticks").innerHTML = Array.from({ length: T() }, (_, t) => `<button type="button" class="ml-s" data-t="${t}" style="--c:${TCOL[t]};--r:${(t - (T() - 1) / 2) * 16}deg"><img src="${cimg("mallow")}" alt=""><b>${t + 1}</b><span>${TN[t]}</span></button>`).join(""); paint(); }
      function paint() { box.querySelectorAll(".ml-s").forEach((b, t) => { b.style.setProperty("--lv", lv[t]); b.classList.toggle("done", lv[t] >= 5); }); }
      function q() { const [t] = s.qs[k]; open = false; box.querySelector(".ml-t").innerHTML = `<b>${k + 1}/${n}</b> ${t}`; box.querySelector(".ml-a").innerHTML = ""; pop(box.querySelector(".ml-q")); }
      function show() { open = true; box.querySelector(".ml-a").innerHTML = s.qs[k][1]; sfx("pop"); }
      function toast(t) { if (t >= T()) return; lv[t] = Math.min(5, lv[t] + 1); paint(); sfx(lv[t] >= 5 ? "win" : "pop"); score(t, 1); if (!open) show(); }
      on(box, ".ml-s", b => toast(+b.dataset.t));
      return { enter() { k = 0; lv = [0, 0, 0, 0]; sticks(); q(); }, next() { if (!open) { show(); return true; } if (k < n - 1) { k++; q(); return true; } return false; }, reveal: show, key(c) { if (/^[1-4]$/.test(c)) { toast(+c - 1); return true; } } };
    };

    /* ---------- SOI ĐÈN PIN: vệt sáng di theo chuột, Enter bay tới vật tiếp theo ---------- */
    M.torch = (el, s) => {
      const box = el.querySelector(".game"), n = s.items.length; let k = -1, open = false, x = .5, y = .5;
      box.innerHTML = `<div class="tc-wrap"><img class="tc-img" src="${K.img(s.pic)}" alt=""><div class="tc-dark"></div><div class="tc-lab"></div></div><div class="tc-side"><h2>${ic("lightbulb")}<span>${s.title || "Torch in the dark"}</span></h2><ol class="tc-list">${s.items.map(it => `<li>${it[4] || "What's this?"}</li>`).join("")}</ol><p class="tc-tip">Move the mouse to look around · Enter: next thing</p></div>`;
      const wrap = box.querySelector(".tc-wrap"), im = box.querySelector(".tc-img"), lab = box.querySelector(".tc-lab"), list = box.querySelectorAll(".tc-list li");
      const set = (a, b, r) => { x = a; y = b; wrap.style.setProperty("--x", (a * 100).toFixed(1) + "%"); wrap.style.setProperty("--y", (b * 100).toFixed(1) + "%"); if (r) wrap.style.setProperty("--r", r + "px"); };
      wrap.addEventListener("mousemove", e => { if (open) return; const b = wrap.getBoundingClientRect(); set((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); });
      function go1() { const [, ix, iy, r] = s.items[k]; const W = im.naturalWidth || 1000, Hh = im.naturalHeight || 1000; wrap.classList.add("glide"); set(ix / W, iy / Hh, Math.max(70, r * wrap.clientWidth / W * 1.25)); setTimeout(() => wrap.classList.remove("glide"), 900); lab.classList.remove("on"); list.forEach((l, j) => { l.classList.toggle("cur", j === k); l.classList.toggle("done", j < k); }); sfx("whoosh"); }
      function show() { const [w, ix, iy] = s.items[k]; const W = im.naturalWidth || 1000, Hh = im.naturalHeight || 1000; open = true; lab.textContent = w; lab.style.left = (ix / W * 100) + "%"; lab.style.top = (iy / Hh * 100) + "%"; lab.classList.add("on"); list[k].innerHTML = `<b>${w}</b>`; sfx("pop"); K.wa("tts:" + w); }
      return { enter() { k = -1; open = false; wrap.classList.remove("all"); set(.5, .5, 120); list.forEach((l, j) => { l.classList.remove("cur", "done"); l.innerHTML = s.items[j][4] || "What's this?"; }); lab.classList.remove("on"); },
        next() { if (k >= 0 && !open) { show(); return true; } if (k < n - 1) { k++; open = false; go1(); return true; } if (!wrap.classList.contains("all")) { wrap.classList.add("all"); sfx("win"); return true; } return false; },
        reveal() { wrap.classList.toggle("all"); }, key(c) { const d = .04; if (c === "ArrowUp") set(x, Math.max(0, y - d)); else if (c === "ArrowDown") set(x, Math.min(1, y + d)); else return; return true; } };
    };

    /* ---------- BÀN CỜ XÚC XẮC 3D ---------- */
    M.dice = (el, s) => {
      const box = el.querySelector(".game"), N = 16, cats = s.cats, CK = Object.keys(cats); let turn = 0, pos = [0, 0, 0, 0], card = null, rolling = false, used = {};
      const cell = j => { const per = [5, 3, 5, 3]; let r = j, side = 0; while (r >= per[side]) { r -= per[side]; side++; } return side === 0 ? [r, 0] : side === 1 ? [4, r + 1] : side === 2 ? [4 - r, 4] : [0, 3 - r]; };
      box.innerHTML = `<div class="dc-board">${Array.from({ length: N }, (_, j) => { const [c, r] = cell(j), t = CK[j % CK.length]; return `<div class="dc-cell ${j ? "" : "st"}" style="grid-column:${c + 1};grid-row:${r + 1};--c:${cats[t].c}">${j ? `${ic(cats[t].i)}<span>${t}</span>` : "START"}</div>`; }).join("")}
        <div class="dc-mid"><div class="dc-dice"><div class="die">${[1, 2, 3, 4, 5, 6].map(v => `<div class="df d${v}">${Array.from({ length: v }, () => "<i></i>").join("")}</div>`).join("")}</div></div><p class="dc-turn"></p><div class="dc-card"></div></div>
        ${[0, 1, 2, 3].map(t => `<span class="dc-tok t${t}" style="--c:${TCOL[t]}"></span>`).join("")}</div>`;
      const die = box.querySelector(".die"), cardEl = box.querySelector(".dc-card");
      const ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
      function place() { box.querySelectorAll(".dc-tok").forEach((t, j) => { t.style.display = j < SC.n ? "" : "none"; const [c, r] = cell(pos[j] % N); t.style.left = (c * 20 + 1.2 + j * 3.3) + "%"; t.style.top = (r * 20 + 13) + "%"; }); box.querySelector(".dc-turn").innerHTML = `<b style="color:${TCOL[turn]}">${TN[turn]}</b> team: press Enter to roll`; }
      function roll() { if (rolling) return; rolling = true; cardEl.className = "dc-card"; const v = 1 + Math.floor(Math.random() * 6), [a, b] = ROT[v]; const sp = 2 + Math.floor(Math.random() * 2); die.style.transform = `rotateX(${a + 360 * sp}deg) rotateY(${b + 360 * sp}deg)`; sfx("whoosh");
        setTimeout(() => { let step = 0; const iv = setInterval(() => { pos[turn]++; place(); sfx("tick"); if (++step >= v) { clearInterval(iv); land(); } }, 260); }, 1100); }
      function land() { const j = pos[turn] % N, t = j ? CK[j % CK.length] : CK[0], L = cats[t].q; used[t] = (used[t] || 0); const it = L[used[t]++ % L.length]; card = { it, open: false }; cardEl.innerHTML = `<p class="dt" style="color:${cats[t].c}">${ic(cats[t].i)} ${t}</p><p class="dq">${it[0]}</p><p class="da">${it[1] || ""}</p>`; cardEl.className = "dc-card on"; pop(cardEl, { from: "rotateX(80deg)" }); rolling = false; }
      return { enter() { pos = [0, 0, 0, 0]; turn = 0; card = null; cardEl.className = "dc-card"; die.style.transform = ""; place(); },
        next() { if (rolling) return true; if (card && !card.open) { card.open = true; cardEl.classList.add("open"); sfx("pop"); return true; } if (card) { card = null; cardEl.className = "dc-card"; turn = (turn + 1) % SC.n; place(); return true; } roll(); return true; }, reveal() { if (card) { card.open = true; cardEl.classList.add("open"); } } };
    };

    /* ---------- ĐƯỜNG MÒN BUỔI HỌC ---------- */
    M.trail = (el, s) => {
      const box = el.querySelector(".game"), n = s.stops.length; let k = 0;
      const P = s.stops.map((_, j) => [90 + j * (1000 / (n - 1)), j % 2 ? 380 : 170]);
      const d = P.map((p, j) => (j ? `S${p[0] - 60} ${p[1]} ` : `M${p[0]} ${p[1]} `) + `${p[0]} ${p[1]}`).join(" ");
      box.innerHTML = `<h2>${ic("map")}<span>${s.title || "Today's adventure trail"}</span></h2><div class="tr-map"><svg viewBox="0 0 1180 520"><path class="tr-path" d="${d}"/><path class="tr-done" d="${d}" pathLength="1"/></svg>
        ${s.stops.map(([t, sub, i2], j) => `<button type="button" class="tr-stop" data-j="${j}" style="left:${P[j][0]}px;top:${P[j][1]}px"><span class="tr-pin">${ic(i2 || "flag")}</span><b>${t}</b><small>${sub || ""}</small></button>`).join("")}<img class="tr-me" src="${cimg("explorers")}" alt=""></div>`;
      const me = box.querySelector(".tr-me"), done = box.querySelector(".tr-done");
      function paint() { const [x, y] = P[k]; me.style.transform = `translate(${x - 70}px,${y - 190}px)`; done.style.strokeDashoffset = 1 - k / (n - 1); box.querySelectorAll(".tr-stop").forEach((b, j) => { b.classList.toggle("cur", j === k); b.classList.toggle("past", j < k); }); }
      on(box, ".tr-stop", b => { const j = +b.dataset.j, nm = s.stops[j][3]; if (nm) { const i = K.SL.findIndex(x => (x.name || "").startsWith(nm)); if (i >= 0) K.go(i); } });
      return { enter(b) { k = b ? n - 1 : 0; paint(); }, next() { if (k < n - 1) { k++; paint(); sfx("whoosh"); return true; } return false; } };
    };

    /* ---------- ĐOÁN BÓNG ĐỒ VẬT TRONG BA LÔ ---------- */
    M.pack = (el, s) => {
      const box = el.querySelector(".game"), W = s.items.map(([kk, j]) => VOC[kk][j]), n = W.length; let k = 0, open = false;
      box.innerHTML = `<div class="pk-stage"><div class="pk-item"></div><div class="pk-bag"><img src="${cimg("explorers")}" alt=""></div></div><div class="pk-side"><h2>${ic("backpack")}<span>What's in my rucksack?</span></h2><p class="pk-q">Look at the shadow. What is it?</p><p class="pk-a"></p><div class="pk-got"></div></div>`;
      const it = box.querySelector(".pk-item");
      function q() { open = false; it.className = "pk-item"; it.innerHTML = pic(W[k]); box.querySelector(".pk-a").innerHTML = `<b>${k + 1}/${n}</b>`; pop(it, { from: "scale(.3)" }); }
      function show() { open = true; it.classList.add("on"); box.querySelector(".pk-a").innerHTML = `<b>${W[k].w}</b>`; say(W[k]); sfx("pop"); }
      function stash() { it.classList.add("in"); const g = H(`<span>${pic(W[k])}</span>`); box.querySelector(".pk-got").appendChild(g); pop(g); }
      return { enter() { k = 0; box.querySelector(".pk-got").innerHTML = ""; q(); }, next() { if (!open) { show(); return true; } stash(); if (k < n - 1) { k++; setTimeout(q, 420); return true; } return false; }, reveal: show };
    };

    /* ---------- THẢ ĐÈN TRỜI: mỗi chiếc mang một câu hỏi ---------- */
    M.lights = (el, s) => {
      const box = el.querySelector(".game"), n = s.qs.length; let k = -1, op = false;
      box.innerHTML = `<div class="lg-sky">${s.qs.map(([q], j) => `<div class="lg" style="--x:${8 + (j % 5) * 19}%;--d:${(j % 3) * .3}s"><img src="${cimg("lantern")}" alt=""><p>${q}</p></div>`).join("")}<div class="lg-ans"><small>Sample answer</small><p></p></div><span class="lg-n"></span></div><p class="lg-tip">Enter: let a lantern go. Ask your partner the question! · Enter again: sample answer</p>`;
      const L = box.querySelectorAll(".lg"), A = box.querySelector(".lg-ans");
      function paint() { L.forEach((l, j) => { l.classList.toggle("up", j < k); l.classList.toggle("cur", j === k); }); if (op) A.querySelector("p").innerHTML = s.qs[k][1]; A.classList.toggle("on", op); box.querySelector(".lg-n").textContent = `${k + 1} / ${n}`; }
      return { enter(b) { k = b ? n - 1 : -1; op = !!b; paint(); }, next() { if (k >= 0 && !op) { op = true; paint(); sfx("pop"); return true; } if (k < n - 1) { k++; op = false; paint(); sfx("whoosh"); return true; } return false; }, reveal() { if (k >= 0) { op = !op; paint(); } }, word: () => k >= 0 ? "tts:" + s.qs[k][0] : null };
    };

    /* ---------- THẺ LẬT 3D (bói tương lai / câu hỏi bí mật) ---------- */
    M.flipq = (el, s) => {
      const box = el.querySelector(".game"), n = s.cards.length; let k = 0;
      box.innerHTML = `${s.title ? `<h2>${ic(s.icon || "sparkles")}<span>${s.title}</span></h2>` : ""}${s.lead ? `<p class="fq-lead">${s.lead}</p>` : ""}<div class="fq-grid">${s.cards.map(([f, b], j) => `<button type="button" class="fq" data-j="${j}" style="--c:${TCOL[j % 4]}"><span class="fq-in"><span class="fq-f">${f}</span><span class="fq-b">${b}</span></span></button>`).join("")}</div>`;
      const C = box.querySelectorAll(".fq");
      on(box, ".fq", b => { b.classList.toggle("open"); sfx("flip"); });
      return { enter() { k = 0; C.forEach(c => c.classList.remove("open")); }, next() { if (k < n) { C[k++].classList.add("open"); sfx("flip"); return true; } return false; }, reveal() { C.forEach(c => c.classList.add("open")); } };
    };

    /* ---------- 2 CÂU THẬT, 1 CÂU GIẢ ---------- */
    M.truth = (el, s) => {
      const box = el.querySelector(".game"), n = s.rounds.length; let k = 0, open = false;
      box.innerHTML = `<h2>${ic("badge-question-mark")}<span>Two truths and a lie</span></h2><p class="tt-who"></p><div class="tt-row"></div><p class="tt-tip">Vote with your fingers: 1, 2 or 3! Then Enter.</p>`;
      function set() { const [who, L] = s.rounds[k]; open = !L.some(t => t[1]); box.querySelector(".tt-who").innerHTML = who; box.querySelector(".tt-row").innerHTML = L.map((t, j) => `<div class="tt" style="--c:${TCOL[j]}"><b>${j + 1}</b><p>${t[0]}</p><span class="tt-s"></span></div>`).join(""); box.querySelectorAll(".tt").forEach((x, j) => pop(x, { delay: j * 120 })); }
      function show() { open = true; box.querySelectorAll(".tt").forEach((x, j) => { const lie = s.rounds[k][1][j][1]; x.classList.add(lie ? "lie" : "true"); x.querySelector(".tt-s").textContent = lie ? "LIE!" : "TRUE"; }); sfx("win"); }
      return { enter() { k = 0; set(); }, next() { if (!open) { show(); return true; } if (k < n - 1) { k++; set(); return true; } return false; }, reveal() { if (!open) show(); } };
    };


    /* ================= BẢN 2 (cô góp ý 26/12): mỗi phần một cách dạy từ, trò chơi không lặp ================= */
    const slots = (w, open) => `<div class="vp-slots" style="--n:${w.w.length}">${[...w.w].map((c, j) => c === " " || c === "/" ? `<i class="sp"></i>` : `<span class="${j < open ? "on" : ""}">${j < open ? c : ""}</span>`).join("")}</div>`;
    const exm = w => hl(w.e, w);
    const gapS = w => { const ws = w.w.split(/[ \/]+/).filter(x => !/^(a|an|the)$/i.test(x)); const key = (ws[0] || w.w).replace(/s$/, "").toLowerCase().replace(/[^a-z-]/g, ""); return w.e.replace(new RegExp("\\b" + key + "[a-z-]*", "i"), m => `<span class="vp-gap" data-w="${m}">${m[0]}<i>${"_ ".repeat(Math.max(2, m.length - 1)).trim()}</i></span>`); };

    /* ---------- DẠY TỪ: 10 kiểu, mỗi phần một kiểu ----------
       clue: định nghĩa → hình → từ · tiles: lật ô ghép hình · zoom: phóng to rồi lùi dần · polaroid: ảnh rửa dần
       letters: chữ cái bay về đúng chỗ · gap: đoán từ trong câu · page: lật trang sách · act: cô diễn tả, cả lớp đoán
       listen: nghe trước, đoán từ · spot: tìm trong tranh kể chuyện */
    M.vp = (el, s) => {
      const box = el.querySelector(".game"), W = VOC[s.k], n = W.length, mode = s.mode;
      const FX = { clue: ["Look!"], tiles: ["Look under the tiles…", "More tiles…", "Look!"], zoom: ["Look closely!", "Zoom out…", "Now can you see?"], polaroid: ["The photo is coming…", "Clearer…", "Here it is!"],
        letters: ["Look! Catch the letters!"], slots: ["Look! How many letters?"], page: ["Turn the page!"], shutter: ["The camera opens…", "Look!"], coin: ["Flip the coin!"], spot: ["Find it in the story!"] }[mode];
      const L = ["Read the meaning. What is it?"].concat(FX, ["Say it!"]), NP = FX.length + 1, LST = ["float", "rain", "spin", "bounce", "zoom"]; let k = 0, f = 0, lstyle = "float";
      box.innerHTML = `<div class="vp m-${mode}"><div class="vp-stage"></div><div class="vp-side"><p class="vp-step"></p><div class="vp-word"><b></b><p class="vp-ipa"></p><button type="button" class="spk" aria-label="Nghe">${ic("volume-2")}</button></div><div class="cb-dots">${W.map((w, j) => `<button type="button" data-j="${j}">${j + 1}</button>`).join("")}</div><p class="cb-hint">Enter: next · P: listen</p></div></div>`;
      const V = box.querySelector(".vp"), S = box.querySelector(".vp-stage"), dots = box.querySelectorAll(".cb-dots button");
      box.querySelector(".vp-side .spk").onclick = e => { e.stopPropagation(); say(W[k]); };
      const SPOT = s.spots || [];
      const bare = w => w.w.replace(/^(a|an|the) /i, "");
      function build() { const w = W[k]; let fx = "";
        if (mode === "clue") fx = `<div class="vp-card vp-pic">${pic(w)}</div>`;
        else if (mode === "tiles") { const ord = shuf([0, 1, 2, 3, 4, 5, 6, 7, 8]); fx = `<div class="vp-card vp-tl">${pic(w)}<div class="tl-grid">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(j => `<span data-o="${ord.indexOf(j)}"><b>?</b></span>`).join("")}</div></div>`; }
        else if (mode === "zoom") { const ox = 30 + Math.random() * 40, oy = 30 + Math.random() * 40; fx = `<div class="vp-card vp-zm" style="--ox:${ox}%;--oy:${oy}%">${pic(w)}<span class="zm-lens">${ic("search")}</span></div>`; }
        else if (mode === "polaroid") fx = `<div class="vp-pola"><div class="pl-img">${pic(w)}</div><p class="pl-cap">…</p></div>`;
        else if (mode === "letters") { const ch = [...bare(w).replace(/[ \/]/g, "")]; lstyle = LST[k % LST.length]; fx = `<div class="vp-card vp-ic sm">${pic(w)}</div><div class="vp-fly st-${lstyle}">${ch.map((c, j) => `<span data-j="${j}" style="--d:${(Math.random() * 1.2).toFixed(2)}s">${c}</span>`).join("")}</div>`; }
        else if (mode === "slots") fx = `<div class="vp-card vp-ic">${pic(w)}${slots(w, 1)}</div>`;
        else if (mode === "shutter") fx = `<div class="vp-card vp-sh">${pic(w)}<svg class="sh-iris" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><mask id="shm${k}"><rect width="100" height="100" fill="#fff"/><circle class="sh-hole" cx="50" cy="50" r="0" fill="#000"/></mask></defs><rect width="100" height="100" fill="#21403b" mask="url(#shm${k})"/></svg></div>`;
        else if (mode === "coin") fx = `<div class="vp-coin"><div class="cn-in"><div class="cn-f"><b>?</b></div><div class="cn-b">${pic(w)}</div></div></div>`;
        else if (mode === "spot") { const [x, y, z] = SPOT[k] || [50, 50, 2]; fx = `<div class="vp-sp" style="--x:${x}%;--y:${y}%;--z:${z}"><img src="${K.img(s.pic)}" alt=""><span class="sp-ring"></span></div>`; }
        if (mode === "page") S.innerHTML = `<div class="vp-book"><div class="bk-l"><span>${ic("book-open")}</span><p>${w.d}</p></div><div class="bk-r">${pic(w)}<b>${w.w}</b></div><div class="bk-leaf"><div class="lf-f"><b>?</b><small>What is it?</small></div><div class="lf-b"><span>${ic("book-open")}</span><p>${w.d}</p></div></div></div>`;
        else S.innerHTML = `<div class="vp-def"><span>${ic("book-open")}</span><p>${w.d}</p></div><div class="vp-fx">${fx}</div>`;
        const b = V.querySelector(".vp-word"); b.querySelector("b").textContent = w.w; b.classList.toggle("lng", w.w.length > 12); b.querySelector(".vp-ipa").textContent = "/" + w.i + "/";
        if (mode === "letters") scatter();
      }
      function scatter() { const sp = S.querySelectorAll(".vp-fly span"), Wd = 600, Hd = 520; sp.forEach(t => { const x = 20 + Math.random() * (Wd - 90), y = 150 + Math.random() * (Hd - 230), r = Math.round(Math.random() * 80 - 40); t.style.setProperty("--x", x + "px"); t.style.setProperty("--y", y + "px"); t.style.setProperty("--r", r + "deg"); }); }
      function gather() { const sp = [...S.querySelectorAll(".vp-fly span")], m = sp.length, gap = Math.min(64, 560 / m), x0 = 300 - (m * gap) / 2; sp.forEach((t, j) => { t.style.setProperty("--x", (x0 + j * gap) + "px"); t.style.setProperty("--y", "455px"); t.style.setProperty("--r", "0deg"); t.style.setProperty("--d", (j * .07).toFixed(2) + "s"); }); S.querySelector(".vp-fly").classList.add("in"); }
      function paint() { if (!S.firstElementChild) build(); V.dataset.f = f; V.classList.toggle("said", f >= NP); const w = W[k], e = f - 1;
        box.querySelector(".vp-step").innerHTML = `<b>${k + 1}/${n}</b> ${L[f]}`; dots.forEach((d, j) => { d.classList.toggle("cur", j === k); d.classList.toggle("done", j < k); });
        if (mode === "tiles") { const open = [0, 2, 5, 9][Math.min(f, 3)]; S.querySelectorAll(".tl-grid span").forEach(t => t.classList.toggle("off", +t.dataset.o < open)); }
        if (mode === "zoom") S.querySelector(".vp-zm").style.setProperty("--z", [4.2, 4.2, 2.2, 1][Math.min(f, 3)]);
        if (mode === "polaroid") { S.querySelector(".vp-pola").dataset.f = Math.max(0, Math.min(e, 2)) + (f >= NP ? 1 : 0); if (f >= NP) S.querySelector(".pl-cap").textContent = w.w; }
        if (mode === "letters" && f >= NP) gather();
        if (mode === "slots" && f >= NP) { const sl = S.querySelector(".vp-slots"); if (sl && !sl.classList.contains("full")) { sl.outerHTML = slots(w, 99).replace('class="vp-slots"', 'class="vp-slots full"'); } }
        if (mode === "shutter") { const h = S.querySelector(".sh-hole"); if (h) h.setAttribute("r", [0, 0, 22, 75][Math.min(f, 3)]); }
        if (mode === "coin") S.querySelector(".vp-coin").classList.toggle("flip", f >= 1);
        if (mode === "page") S.querySelector(".vp-book").classList.toggle("open", f >= 1);
        if (mode === "spot") S.querySelector(".vp-sp").classList.toggle("in", f >= 1);
        if (f === NP) say(w);
      }
      function word(j) { k = j; f = 0; build(); paint(); pop(S, { from: "perspective(900px) rotateY(-40deg) translateX(-60px)", d: 620 }); sfx("whoosh"); }
      dots.forEach(d => d.onclick = e => { e.stopPropagation(); d.blur(); word(+d.dataset.j); });
      return { enter(b) { word(b ? n - 1 : 0); if (b) { f = L.length - 1; paint(); } }, next() { if (f < L.length - 1) { f++; paint(); sfx("flip"); return true; } if (k < n - 1) { word(k + 1); return true; } return false; }, reveal() { f = L.length - 1; paint(); }, word: () => "tts:" + W[k].w };
    };

    /* ---------- AI NHANH MẮT: hình lật úp rồi chạy qua chạy lại ---------- */
    M.eyes = (el, s) => {
      const box = el.querySelector(".game"), ALL = VOC[s.k], R = s.rounds || 6; let r = 0, st = 0, cards = [], tgt = 0, tm = [];
      box.innerHTML = `<div class="ey-top"><p class="ey-q"></p><span class="ey-r"></span></div><div class="ey-table"></div><p class="ey-tip">Enter: start · watch the cards · say the <b>number</b> · Enter: check</p>`;
      const T = box.querySelector(".ey-table"), Q = box.querySelector(".ey-q");
      const N = () => Math.min(6, 4 + Math.floor(r / 2));
      const xy = j => { const m = N(), cols = m <= 4 ? m : 3, row = Math.floor(j / cols), col = j % cols, rows = Math.ceil(m / cols); return [(col - (cols - 1) / 2) * 250, (row - (rows - 1) / 2) * 222]; };
      function lay() { cards.forEach((c, j) => { const [x, y] = xy(c.at); c.el.style.transform = `translate(${x}px,${y}px) rotateY(${c.up ? 0 : 180}deg)`; c.el.querySelector(".ey-n").textContent = c.at + 1; }); }
      function clear() { tm.forEach(clearTimeout); tm = []; }
      function round() { clear(); st = 0; const m = N(), pick = shuf(ALL).slice(0, m); tgt = Math.floor(Math.random() * m);
        T.innerHTML = pick.map((w, j) => { const [x, y] = xy(j); return `<span class="ey-slot" style="transform:translate(${x - 92}px,${y - 86}px)">${j + 1}</span>`; }).join("") + pick.map(w => `<div class="ey-c"><div class="ey-f">${pic(w)}<b>${w.w}</b></div><div class="ey-b">${ic("eye")}</div><span class="ey-n"></span></div>`).join("");
        cards = [...T.querySelectorAll(".ey-c")].map((el, j) => ({ el, at: j, up: true, w: pick[j] })); lay();
        Q.innerHTML = `Remember the pictures!`; box.querySelector(".ey-r").textContent = `Round ${r + 1}/${R}`; cards.forEach((c, j) => pop(c.el, { delay: j * 80 })); }
      function play() { st = 1; Q.innerHTML = `Watch the cards carefully!`; const sp = Math.max(130, 260 - r * 28), moves = 14 + r * 4; cards.forEach(c => c.up = false); lay(); sfx("flip");
        T.style.setProperty("--sp", sp + "ms"); let t = 700;
        for (let i = 0; i < moves; i++) { tm.push(setTimeout(() => { const o = shuf(cards.map((_, j) => j)), pairs = r > 0 ? [[o[0], o[1]], [o[2], o[3]]] : [[o[0], o[1]]]; /* từ vòng 2: hai cặp đổi chỗ cùng lúc */
          const mv = pairs.map(([a, b]) => [cards.find(c => c.at === a), cards.find(c => c.at === b), a, b]); mv.forEach(([ca, cb, a, b]) => { ca.at = b; cb.at = a; ca.el.classList.add("hop"); cb.el.classList.add("hop"); }); lay(); if (i % 2 === 0) sfx("whoosh"); tm.push(setTimeout(() => mv.forEach(([ca, cb]) => { ca.el.classList.remove("hop"); cb.el.classList.remove("hop"); }), sp)); }, t)); t += sp + 25; }
        tm.push(setTimeout(() => { st = 2; Q.innerHTML = `Where ${/[^s]s$/.test(cards[tgt].w.w) ? "are" : "is"} the <b>${cards[tgt].w.w}</b>? Say the number!`; say(cards[tgt].w); pop(Q); }, t + 200)); }
      function check() { st = 3; cards[tgt].up = true; cards[tgt].el.classList.add("win"); lay(); sfx("win"); setTimeout(() => { cards.forEach(c => c.up = true); lay(); }, 1100); }
      return { enter() { r = 0; round(); }, leave: clear, next() { if (st === 0) { play(); return true; } if (st === 1) return true; if (st === 2) { check(); return true; } if (r < R - 1) { r++; round(); return true; } return false; }, reveal() { if (st === 2) check(); } };
    };

    /* ---------- SƠ ĐỒ ĐỘNG NÃO: mỗi lần mở một gợi ý, đoán càng sớm càng nhiều điểm ---------- */
    M.mind = (el, s) => {
      const box = el.querySelector(".game"), n = s.words.length; let k = 0, f = 0;
      box.innerHTML = `<div class="md-map"><svg class="md-ln" viewBox="0 0 1180 520">${[[230, 120], [950, 120], [230, 400], [950, 400]].map(([x, y]) => `<path d="M590 260 Q ${(590 + x) / 2} ${y < 260 ? 260 : 260} ${x} ${y}"/>`).join("")}</svg><div class="md-c"><span class="md-q">?</span><div class="md-pic"></div><b class="md-w"></b></div>${[0, 1, 2, 3].map(j => `<div class="md-b b${j}"><i>${j + 1}</i><span></span></div>`).join("")}</div><div class="md-bar"><p class="md-n"></p><p class="md-pts"></p></div>`;
      const B = box.querySelectorAll(".md-b"), C = box.querySelector(".md-c");
      function set() { const [w, cl] = s.words[k]; f = 0; C.classList.remove("open"); C.querySelector(".md-pic").innerHTML = pic(w); C.querySelector(".md-w").textContent = w.w; B.forEach((b, j) => { b.classList.remove("on"); b.querySelector("span").textContent = cl[j]; }); paint(); pop(C, { from: "scale(.4) rotate(-20deg)" }); }
      function paint() { box.querySelector(".md-n").innerHTML = `<b>${k + 1}/${n}</b> ${f < 4 ? "Brainstorm! What's the word?" : "Here it is!"}`; box.querySelector(".md-pts").innerHTML = f && f < 4 ? `Guess now: <b>${Math.max(1, 4 - f + 1)}</b> points` : ""; }
      function clue() { B[f].classList.add("on"); pop(B[f], { from: "scale(.3)" }); f++; sfx("pop"); paint(); }
      function open() { f = 4; B.forEach(b => b.classList.add("on")); C.classList.add("open"); say(s.words[k][0]); sfx("win"); paint(); }
      return { enter() { k = 0; set(); }, next() { if (f < 4 && !C.classList.contains("open")) { if (f < 3) clue(); else { clue(); } return true; } if (!C.classList.contains("open")) { open(); return true; } if (k < n - 1) { k++; set(); return true; } return false; }, reveal: open };
    };

    /* ---------- NHỚ THỨ TỰ: từng thẻ đi ngang qua, nhớ trong 5 giây ---------- */
    M.parade = (el, s) => {
      const box = el.querySelector(".game"), ALL = VOC[s.k], R = s.rounds || 4; let r = 0, seq = [], st = 0, tm = [];
      box.innerHTML = `<div class="pr-top"><p class="pr-q"></p><span class="pr-r"></span></div><div class="pr-road"><div class="pr-go"></div></div><div class="pr-ans"></div><div class="pr-keys"><button type="button" class="bigb pr-again">${ic("rotate-ccw")} Again, faster (F)</button><button type="button" class="pr-show">${ic("eye")} Show the order (Enter)</button></div>`;
      const road = box.querySelector(".pr-go"), A = box.querySelector(".pr-ans"), Q = box.querySelector(".pr-q");
      const clear = () => { tm.forEach(clearTimeout); tm = []; };
      function round() { clear(); st = 0; seq = shuf(ALL).slice(0, 3 + r); A.innerHTML = ""; road.innerHTML = ""; Q.innerHTML = `Watch! <b>${seq.length}</b> things are coming. Remember the order!`; box.querySelector(".pr-r").textContent = `Round ${r + 1}/${R}`; pop(Q); }
      function go(fast) { clear(); st = 1; Q.innerHTML = fast ? `Again, faster!` : `Watch carefully! Remember the order.`; A.innerHTML = ""; road.innerHTML = ""; const gap = Math.round((fast ? 3000 : 5000) / seq.length), dur = fast ? 1500 : 2300; road.style.setProperty("--dur", dur + "ms");
        seq.forEach((w, j) => tm.push(setTimeout(() => { const c = H(`<div class="pr-c"><div class="pr-p">${pic(w)}</div><b>${w.w}</b><i>${j + 1}</i></div>`); road.appendChild(c); sfx("whoosh"); setTimeout(() => c.remove(), dur + 50); }, j * gap)));
        tm.push(setTimeout(() => { st = 2; Q.innerHTML = `What was the order? Say <b>1st, 2nd, 3rd…</b>`; pop(Q); }, (seq.length - 1) * gap + dur)); }
      function show() { clear(); st = 3; road.innerHTML = ""; A.classList.toggle("many", seq.length > 5); A.innerHTML = seq.map((w, j) => `<div class="pr-a"><i>${j + 1}</i><div class="pr-p">${pic(w)}</div><b>${w.w}</b></div>`).join(""); A.querySelectorAll(".pr-a").forEach((x, j) => pop(x, { delay: j * 160, from: "translateY(40px) rotateX(70deg)" })); sfx("win"); }
      on(box, ".pr-again", () => go(true)); on(box, ".pr-show", show);
      return { enter() { r = 0; round(); }, leave: clear, next() { if (st === 0) { go(false); return true; } if (st === 1) return true; if (st === 2) { show(); return true; } if (r < R - 1) { r++; round(); return true; } return false; }, reveal: show, key(c) { if (c === "f" || c === "F") { go(true); return true; } } };
    };

    /* ---------- RƯƠNG BÁU: đội chọn số rương, trả lời đúng mới mở phần thưởng ---------- */
    M.chests = (el, s) => {
      const box = el.querySelector(".game"), n = s.qs.length; let turn = 0, cur = -1, st = 0, used = new Set(), prize = [];
      box.innerHTML = `<div class="ch-l"><div class="ch-grid">${s.qs.map((_, j) => `<button type="button" class="ch" data-j="${j}"><span class="ch-lid"></span><span class="ch-box"><b>${j + 1}</b></span><span class="ch-pz"></span></button>`).join("")}</div></div><div class="ch-r"><p class="ch-turn"></p><div class="ch-card"><p class="ch-q">Choose a chest: say a number 1–${n}!</p><p class="ch-a"></p></div><div class="ch-btns"><button type="button" class="bigb ch-ok">${ic("check")} Correct (Y)</button><button type="button" class="ch-no">${ic("x")} Wrong (N)</button></div></div>`;
      const G = box.querySelectorAll(".ch"), card = box.querySelector(".ch-card");
      const PZ = [["+1", 1], ["+2", 2], ["+3", 3], ["+1", 1], ["+2", 2], ["Steal 1", "s"], ["Boom! −1", -1], ["+2", 2], ["Lucky +3", 3]];
      function who() { box.querySelector(".ch-turn").innerHTML = `<b style="color:${TCOL[turn]}">${TN[turn]}</b> team's turn`; }
      function pick(j) { if (st === 1 || used.has(j)) return; cur = j; st = 1; G.forEach((g, i) => g.classList.toggle("cur", i === j)); box.querySelector(".ch-q").innerHTML = `<b>Chest ${j + 1}</b> ${s.qs[j][0]}`; box.querySelector(".ch-a").innerHTML = ""; pop(card, { from: "rotateX(70deg)" }); sfx("pop"); }
      function ans() { box.querySelector(".ch-a").innerHTML = s.qs[cur][1]; }
      function judge(ok) { if (st !== 1) return; ans(); st = 2; used.add(cur); const g = G[cur]; g.classList.remove("cur"); g.classList.add("open");
        if (ok) { const [lab, v] = prize[cur]; g.querySelector(".ch-pz").textContent = lab; g.classList.add(v === -1 ? "bad" : "good");
          if (v === "s") { const o = (turn + 1) % SC.n; score(o, -1); score(turn, 1); } else score(turn, v); sfx(v === -1 ? "tick" : "win"); }
        else { g.querySelector(".ch-pz").textContent = "—"; sfx("tick"); } }
      function nextTurn() { st = 0; turn = (turn + 1) % SC.n; who(); box.querySelector(".ch-q").innerHTML = `Choose a chest: say a number!`; box.querySelector(".ch-a").innerHTML = ""; }
      on(box, ".ch", b => pick(+b.dataset.j)); on(box, ".ch-ok", () => judge(true)); on(box, ".ch-no", () => judge(false));
      return { enter() { turn = 0; st = 0; used = new Set(); prize = shuf(PZ.slice(0, n)); G.forEach(g => { g.className = "ch"; g.querySelector(".ch-pz").textContent = ""; }); who(); },
        next() { if (st === 1) { ans(); return true; } if (st === 2) { if (used.size >= n) return false; nextTurn(); return true; } return used.size < n; }, reveal() { if (st === 1) ans(); },
        key(c) { if (/^[1-9]$/.test(c) && st !== 1) { pick(+c - 1); return true; } if (c === "y" || c === "Y") { judge(true); return true; } if (c === "n" || c === "N") { judge(false); return true; } } };
    };

    /* ---------- GAME TRÊN WEBSITE CỦA CÔ: mở toàn màn hình, nạp sẵn từ + câu hỏi ---------- */
    M.site = (el, s) => {
      const box = el.querySelector(".game"); let ov = null;
      box.innerHTML = `<div class="st-card"><p class="st-k">Game · website Little Sprout</p><h3>${s.gname}</h3><p class="st-s">${s.gsub}</p><div class="st-chips"><span><b>${s.items.length}</b> words</span><span><b>${s.qs.length}</b> questions with <b>will</b></span></div><button type="button" class="st-go">${ic ? ic("play") : ""} Mở trò chơi</button><p class="st-h">Enter cũng mở được · nút X để quay lại bài</p></div>`;
      const data = () => ({ id: "custom", title: s.ptitle || s.gname, items: s.items.map(([w, d]) => ({ w, def: d, vi: d })), mcq: s.qs.map(([q, o, c]) => ({ q, o: [o[c], ...o.filter((_, j) => j !== c)] })) });
      function close() { if (!ov) return; ov.remove(); ov = null; document.removeEventListener("keydown", esc, true); }
      function esc(e) { if (e.key === "Escape") { e.preventDefault(); close(); } }
      function open() { if (ov) return; try { sessionStorage.setItem("lse_custom_set", JSON.stringify(data())); } catch (e) {}
        ov = document.createElement("div"); ov.className = "site-ov"; ov.innerHTML = `<iframe ${document.getElementById("isle") ? "" : `src="${s.src}?set=custom"`} title="${s.gname}" allow="autoplay; fullscreen"></iframe><button type="button" class="site-x" aria-label="Đóng trò chơi">✕</button>`;
        { const T = document.getElementById("isle"); if (T) ov.querySelector("iframe").srcdoc = JSON.parse(T.textContent).replace("/*SET*/", () => "window.__SET=" + JSON.stringify(data()).replace(/</g, "\\u003c") + ";"); } document.body.appendChild(ov); ov.querySelector(".site-x").onclick = close; document.addEventListener("keydown", esc, true); setTimeout(() => { try { ov && ov.querySelector("iframe").focus(); } catch (e) {} }, 300); }
      on(box, ".st-go", open);
      return { enter() {}, leave() { close(); }, next() { if (!ov) { open(); return true; } return false; } };
    };

    /* ---------- SÚT PHẠT ĐỀN: chọn A, B, C là sút ---------- */
    M.penalty = (el, s) => {
      const box = el.querySelector(".game"), n = s.qs.length; let k = 0, turn = 0, shot = false, goals = [0, 0, 0, 0];
      box.innerHTML = `<div class="pn-q"><p class="pn-t"></p><div class="pn-o"></div></div><div class="pn-pitch"><svg class="pn-goal" viewBox="0 0 700 260"><rect x="20" y="20" width="660" height="240" rx="6"/><path class="net" d="${Array.from({ length: 22 }, (_, j) => `M${20 + j * 30} 20V260`).join("")}${Array.from({ length: 8 }, (_, j) => `M20 ${20 + j * 30}H680`).join("")}"/></svg>
        <div class="pn-keeper"><span class="kp-h"></span><span class="kp-b"></span><span class="kp-a l"></span><span class="kp-a r"></span></div><div class="pn-ball"></div><div class="pn-msg"></div></div><div class="pn-score"></div>`;
      const ball = box.querySelector(".pn-ball"), kp = box.querySelector(".pn-keeper"), msg = box.querySelector(".pn-msg");
      function board() { box.querySelector(".pn-score").innerHTML = Array.from({ length: SC.n }, (_, t) => `<span class="${t === turn ? "cur" : ""}" style="--c:${TCOL[t]}"><b>${TN[t]}</b> ${"⚽".repeat(0)}<i>${goals[t]}</i></span>`).join(""); }
      function q() { const [t, o] = s.qs[k]; shot = false; ball.className = "pn-ball"; kp.className = "pn-keeper"; msg.className = "pn-msg"; msg.textContent = "";
        box.querySelector(".pn-t").innerHTML = `<b style="background:${TCOL[turn]}">${TN[turn]}</b> ${t}`; box.querySelector(".pn-o").innerHTML = o.map((x, j) => `<button type="button" data-j="${j}"><b>${"ABC"[j]}</b> ${x}</button>`).join(""); board(); pop(box.querySelector(".pn-q")); }
      function shoot(j) { if (shot) return; shot = true; const ok = j === s.qs[k][2], side = ["l", "c", "r"][j]; let dive = ok ? ["r", "l", "l"][j] : side; if (!ok && side === "c") dive = "c";
        ball.classList.add("go", side); kp.classList.add("d" + dive); sfx("whoosh");
        box.querySelectorAll(".pn-o button").forEach((b, i) => { b.classList.toggle("ok", i === s.qs[k][2]); b.classList.toggle("no", i === j && !ok); });
        setTimeout(() => { msg.textContent = ok ? "GOAL!" : "Saved!"; msg.classList.add("on", ok ? "goal" : "save"); if (ok) { goals[turn]++; score(turn, 1); sfx("win"); } else sfx("tick"); board(); }, 700); }
      on(box, ".pn-o button", b => shoot(+b.dataset.j));
      return { enter() { k = 0; turn = 0; goals = [0, 0, 0, 0]; q(); }, next() { if (!shot) { box.querySelectorAll(".pn-o button").forEach((b, i) => b.classList.toggle("ok", i === s.qs[k][2])); shot = true; return true; } if (k < n - 1) { k++; turn = (turn + 1) % SC.n; q(); return true; } return false; },
        key(c) { const j = "abc".indexOf((c || "").toLowerCase()); if (j >= 0 && c.length === 1) { shoot(j); return true; } } };
    };

    /* ---------- CẶP ĐÔI: lật 2 thẻ, từ khớp với nghĩa ---------- */
    M.pairs = (el, s) => {
      const box = el.querySelector(".game"), W = VOC[s.k]; let turn = 0, open = [], done = 0, lock = false, cards = [], NP = 0;
      box.innerHTML = `<div class="pa-top"><p class="pa-turn"></p><p class="pa-tip">Say two letters. Find a <b>word</b> and its <b>meaning</b>!</p></div><div class="pa-grid"></div>`;
      const Gd = box.querySelector(".pa-grid");
      function deal() { const pick = shuf(W).slice(0, 6); NP = pick.length; cards = shuf(pick.flatMap((w, j) => [{ j, t: `<b>${w.w}</b>`, kind: "w" }, { j, t: w.d, kind: "d" }])); done = 0; open = [];
        Gd.innerHTML = cards.map((c, i) => `<button type="button" class="pa" data-i="${i}"><span class="pa-in"><span class="pa-f">${"ABCDEFGHIJKL"[i]}</span><span class="pa-b ${c.kind}">${c.t}</span></span></button>`).join(""); Gd.querySelectorAll(".pa").forEach((x, i) => pop(x, { delay: i * 40 })); who(); }
      function who() { box.querySelector(".pa-turn").innerHTML = `<b style="color:${TCOL[turn]}">${TN[turn]}</b> team · pairs found: ${done}/${NP}`; }
      function flip(i) { if (lock) return; const el2 = Gd.children[i]; if (!el2 || el2.classList.contains("open")) return; el2.classList.add("open"); sfx("flip"); open.push(i);
        if (open.length === 2) { lock = true; const [a, b] = open, ok = cards[a].j === cards[b].j;
          setTimeout(() => { if (ok) { Gd.children[a].classList.add("got"); Gd.children[b].classList.add("got"); Gd.children[a].style.setProperty("--c", TCOL[turn]); Gd.children[b].style.setProperty("--c", TCOL[turn]); done++; score(turn, 1); sfx("win"); say(W[cards[a].j]); }
            else { Gd.children[a].classList.remove("open"); Gd.children[b].classList.remove("open"); turn = (turn + 1) % SC.n; sfx("tick"); } open = []; lock = false; who(); }, ok ? 500 : 1500); } }
      on(Gd, ".pa", b => flip(+b.dataset.i));
      return { enter() { turn = 0; deal(); }, next() { if (done < NP) return true; return false; }, reveal() { Gd.querySelectorAll(".pa").forEach(x => x.classList.add("open")); },
        key(c) { const i = "abcdefghijkl".indexOf((c || "").toLowerCase()); if (i >= 0 && c.length === 1) { flip(i); return true; } } };
    };

    /* ---------- BOM HẸN GIỜ: đọc câu đố trước khi dây cháy hết ---------- */
    M.fuse = (el, s) => {
      const box = el.querySelector(".game"), n = s.qs.length, SEC = s.sec || 12; let k = 0, st = 0, t0 = 0, raf = 0, left = SEC;
      box.innerHTML = `<div class="fu-card"><p class="fu-n"></p><p class="fu-q"></p><p class="fu-a"></p></div><div class="fu-bomb"><svg viewBox="0 0 900 140"><path class="fu-rope" d="M20 70 C 200 10, 320 130, 480 70 S 760 20, 820 70" pathLength="1"/><circle class="fu-body" cx="845" cy="80" r="50"/><text class="fu-t" x="845" y="95" text-anchor="middle"></text></svg><span class="fu-spark"></span></div><p class="fu-tip">Enter: light the fuse · team number (1–4): buzz in! · Enter: answer</p>`;
      const rope = box.querySelector(".fu-rope"), spark = box.querySelector(".fu-spark");
      function q() { st = 0; left = SEC; cancelAnimationFrame(raf); box.classList.remove("boom", "buzz"); box.querySelector(".fu-n").innerHTML = `<b>${k + 1}/${n}</b> Riddle`; box.querySelector(".fu-q").innerHTML = s.qs[k][0]; box.querySelector(".fu-a").innerHTML = ""; draw(0); pop(box.querySelector(".fu-card"), { from: "rotateY(80deg)" }); }
      function draw(p) { rope.style.strokeDashoffset = -p; const L = rope.getTotalLength(), pt = rope.getPointAtLength(L * p); const m = rope.ownerSVGElement, q0 = Math.min(m.clientWidth / 900, m.clientHeight / 140) || 1; spark.style.left = ((m.clientWidth - 900 * q0) / 2 + pt.x * q0) + "px"; spark.style.top = ((m.clientHeight - 140 * q0) / 2 + pt.y * q0) + "px"; box.querySelector(".fu-t").textContent = Math.ceil(left); }
      function light() { st = 1; t0 = performance.now(); sfx("whoosh"); const tick = now => { const e = (now - t0) / 1000; left = Math.max(0, SEC - e); draw(Math.min(1, e / SEC)); if (left <= 0) { st = 3; box.classList.add("boom"); sfx("bell"); show(); return; } raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
      function buzz(t) { if (st !== 1) return; cancelAnimationFrame(raf); st = 2; box.classList.add("buzz"); box.querySelector(".fu-n").innerHTML = t >= 0 ? `<b style="background:${TCOL[t]}">${TN[t]}</b> team answers!` : `<b>Stop!</b> Who knows?`; sfx("pop"); box.dataset.t = t; }
      function show() { box.querySelector(".fu-a").innerHTML = s.qs[k][1]; }
      return { enter() { k = 0; q(); }, leave() { cancelAnimationFrame(raf); }, next() { if (st === 0) { light(); return true; } if (st === 1) { buzz(-1); return true; } if (st === 2 && !box.querySelector(".fu-a").innerHTML) { show(); return true; } if (k < n - 1) { k++; q(); return true; } return false; }, reveal: show,
        key(c) { if (/^[1-4]$/.test(c) && st === 1) { buzz(+c - 1); return true; } } };
    };

    /* ---------- TÌM BẠN: đứng dậy, đi hỏi, ghi tên ---------- */
    M.mingle = (el, s) => {
      const box = el.querySelector(".game"); let f = 0;
      box.innerHTML = `<div class="mg-l"><h2>${ic("users")}<span>${s.title}</span></h2><p class="mg-lead">${s.lead}</p><div class="mg-grid">${s.cells.map((c, j) => `<div class="mg-c" style="--c:${TCOL[j % 4]}"><p>${c}</p><span>Name: ……</span></div>`).join("")}</div></div>
        <div class="mg-r"><div class="mg-talk"><p class="a"><b>A</b>${s.ask}</p><p class="b"><b>B</b>${s.yes}</p><p class="b"><b>B</b>${s.no}</p></div><div class="mg-rule"><p>${ic("footprints")} Stand up and walk around.</p><p>${ic("pencil")} Write a different name in each box.</p><p>${ic("trophy")} First with 6 names: shout <b>"Bingo!"</b></p></div><div class="mg-clk"></div><p class="mg-rep">${s.report}</p></div>`;
      const T = clock(box.querySelector(".mg-clk"), s.sec || 300), steps = [...box.querySelectorAll(".mg-talk p, .mg-rule p, .mg-rep")];
      function paint() { steps.forEach((x, j) => x.classList.toggle("on", j < f)); }
      return { enter() { f = 0; T.reset(s.sec || 300); paint(); }, leave() { T.stop(); }, next() { if (f < steps.length) { f++; paint(); pop(steps[f - 1]); if (f === steps.length - 1) T.start(); return true; } return false; }, reveal() { f = steps.length; paint(); } };
    };

    /* ---------- TRUYỆN TRANH 4 KHUNG: khung lật 3D, bóng thoại hiện dần ---------- */
    M.comic = (el, s) => {
      if (s.video) {
        const box = el.querySelector(".game"); let f = 0;
        box.innerHTML = `<h2>${ic("image")}<span>${s.title}</span></h2><div class="cm-vid"><video playsinline preload="metadata" poster="${__F(s.video + ".jpg")}"></video><button type="button" class="cm-pl" aria-label="Play">${ic("play")}</button></div><p class="cm-q">${s.q || ""}</p>`;
        const v = box.querySelector("video"), q = box.querySelector(".cm-q"), emb = document.getElementById("vid-comic");
        if (emb) { const o = JSON.parse(emb.textContent), b = atob(o.v), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); v.poster = "data:image/jpeg;base64," + o.p; v.src = URL.createObjectURL(new Blob([u], { type: "video/mp4" })); } else { const vs = __F(s.video + ".mp4"); if (vs) v.src = vs; }
        const pl = box.querySelector(".cm-pl"), tg = () => { if (v.paused) { if (!f) f = 1; const r = v.play(); if (r) r.catch(() => { }); } else v.pause(); }; [v, pl].forEach(x => x.addEventListener("click", e => { e.stopPropagation(); tg(); })); ["play", "pause", "ended"].forEach(e => v.addEventListener(e, () => { pl.hidden = !v.paused; })); const paint = () => q.classList.toggle("on", f > 1);
        return { enter(b) { f = b ? 2 : 0; v.pause(); try { v.currentTime = 0; } catch (e) { } paint(); }, leave() { v.pause(); }, next() { if (f === 0) { f = 1; const r = v.play(); if (r) r.catch(() => { }); return true; } if (f === 1) { f = 2; v.pause(); paint(); sfx("pop"); return true; } return false; }, reveal() { f = 2; paint(); } };
      }
      const box = el.querySelector(".game"), P = s.panels; let f = 0; const total = P.reduce((a, p) => a + 1 + p.say.length, 0);
      box.innerHTML = `<h2>${ic("image")}<span>${s.title}</span></h2><div class="cm-strip">${P.map((p, j) => `<div class="cm-p" style="--bg:${p.bg}"><span class="cm-n">${j + 1}</span>${VI[s.img + (j + 1)] ? `<img class="cm-full" src="${VI[s.img + (j + 1)]}" alt="">` : `${p.thing ? `<div class="cm-thing">${pic(VOC[p.thing[0]][p.thing[1]])}</div>` : ""}${p.who.map(([c, x]) => `<img class="cm-who" src="${cimg(c)}" alt="" style="left:${x}%">`).join("")}`}${p.say.map(([t, x, y]) => `<p class="cm-say" style="left:${x}%;top:${y}%">${t}</p>`).join("")}</div>`).join("")}</div><p class="cm-q">${s.q || ""}</p>`;
      const seq = []; box.querySelectorAll(".cm-p").forEach(p => { seq.push(p); p.querySelectorAll(".cm-say").forEach(b => seq.push(b)); }); seq.push(box.querySelector(".cm-q"));
      function paint() { seq.forEach((x, j) => x.classList.toggle("on", j < f)); }
      return { enter(b) { f = b ? seq.length : 0; paint(); }, next() { if (f < seq.length) { f++; paint(); sfx(seq[f - 1].classList.contains("cm-p") ? "flip" : "pop"); return true; } return false; }, reveal() { f = seq.length; paint(); } };
    };

    /* ---------- GHÉP CÂU TỪNG BƯỚC (Writing): mảnh từ xáo trộn bay về đúng chỗ ---------- */
    M.build = (el, s) => {
      const box = el.querySelector(".game"), n = s.rounds.length; let k = 0, f = 0;
      box.innerHTML = `<div class="bd-l"></div><div class="bd-r"><p class="bd-step"></p><p class="bd-q"></p><div class="bd-chips"></div><div class="bd-line"></div><p class="bd-tip"></p></div>`;
      const chips = box.querySelector(".bd-chips"), line = box.querySelector(".bd-line");
      function set() { const R = s.rounds[k]; f = 0; box.querySelector(".bd-l").innerHTML = `<div class="frame zoomable"><img src="${K.img(R.pic)}" alt=""></div>`; box.querySelector(".bd-q").innerHTML = R.q;
        chips.innerHTML = shuf(R.parts.map((p, j) => [p, j])).map(([p, j]) => `<span class="bd-c" data-j="${j}">${p}</span>`).join(""); line.innerHTML = R.parts.map((_, j) => `<span class="bd-s" data-j="${j}"></span>`).join("") + `<span class="bd-dot">.</span>`; paint(); pop(box.querySelector(".bd-r"), { from: "translateX(60px)" }); }
      function paint() { const R = s.rounds[k], m = R.parts.length;
        box.querySelector(".bd-step").innerHTML = `<b>Picture ${k + 1}</b> ${f === 0 ? "Read the question" : f <= m ? "Put the words in order" : f === m + 1 ? "Read it together" : "Make it better!"}`;
        line.querySelectorAll(".bd-s").forEach((sl, j) => { sl.textContent = j < f ? R.parts[j] : ""; sl.classList.toggle("on", j < f); });
        chips.querySelectorAll(".bd-c").forEach(c => c.classList.toggle("used", +c.dataset.j < f));
        box.querySelector(".bd-tip").innerHTML = f > m ? (R.tip || "") : "Enter: next word"; box.querySelector(".bd-tip").classList.toggle("good", f > m); }
      return { enter() { k = 0; set(); }, next() { const m = s.rounds[k].parts.length; if (f <= m) { f++; paint(); sfx(f > m ? "win" : "pop"); return true; } if (k < n - 1) { k++; set(); return true; } return false; }, reveal() { f = s.rounds[k].parts.length + 1; paint(); } };
    };

    /* ---------- bảng điểm gọn ở thanh tiêu đề cho các trò chơi chưa có nút đội ---------- */
    ["pack", "eyes", "mind", "parade", "chests", "torch", "truth", "hotseat", "fuse", "pairs", "lantern", "dice", "flipq"].forEach(m => { const f = M[m]; if (!f) return; M[m] = (el, s) => { const g = f(el, s), h = H(`<div class="tfix"></div>`); el.appendChild(h); teams(h); return g; }; });
    return M;
  };
})();
