/* ================= CÁC SLIDE TƯƠNG TÁC: hỏi từng câu, game từ vựng, vận động ================= */
window.PLAY = function (K) {
  const { ic, calm, VOC, vocPic, WA, sfx, tone, music, SL } = K, SVGN = "http://www.w3.org/2000/svg";
  const H = h => { const d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; };
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pop = (n, o) => calm ? null : n.animate([{ opacity: 0, transform: (o && o.from) || "translateY(26px) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: (o && o.d) || 480, delay: (o && o.delay) || 0, easing: "cubic-bezier(.34,1.45,.5,1)", fill: "backwards" });
  const spkBtn = key => (WA[key] || /^tts:/.test(key || "")) ? `<button type="button" class="spk sm" data-au="${key}" aria-label="Nghe 1 lần" title="Nghe 1 lần">${ic("volume-2")}</button>` : "";
  const on = (box, sel, fn) => box.addEventListener("click", e => { const b = e.target.closest(sel); if (b && box.contains(b)) { e.stopPropagation(); b.blur && b.blur(); fn(b, e); } });
  const raf = f => { let live = true, last = performance.now(); const t = n => { if (!live) return; f(Math.min(40, n - last), n); last = n; requestAnimationFrame(t); }; requestAnimationFrame(t); return () => { live = false; }; };

  /* ---------- điểm các đội, giữ suốt buổi ---------- */
  const TN = ["Red", "Blue", "Green", "Yellow"], SC = (() => { try { return JSON.parse(localStorage.getItem("f2t3:teams")) || 0; } catch (e) { return 0; } })() || { n: 2, p: [0, 0, 0, 0] };
  const saveT = () => { try { localStorage.setItem("f2t3:teams", JSON.stringify(SC)); } catch (e) { } document.querySelectorAll(".teams").forEach(paintT); };
  function paintT(t) { t.innerHTML = TN.slice(0, SC.n).map((n, k) => `<span class="tm t${k}"><button type="button" data-t="${k}" title="Cộng 1 điểm cho ${n}">${n} <b>${SC.p[k]}</b></button><button type="button" class="mi" data-m="${k}" aria-label="Trừ 1 điểm ${n}">−</button></span>`).join("") + `<button type="button" class="tmn" data-n title="Đổi số đội (2, 3, 4)" aria-label="Đổi số đội">${ic("users")}${SC.n}</button><button type="button" class="tmn" data-z title="Xoá điểm" aria-label="Xoá điểm">0</button>`; }
  const score = (k, d) => { SC.p[k] = Math.max(0, SC.p[k] + d); saveT(); const b = document.querySelector(`.slide.on .tm.t${k}`); if (b && !calm) b.animate([{ transform: "scale(1.35) rotate(-4deg)" }, { transform: "none" }], { duration: 500, easing: "cubic-bezier(.34,1.45,.5,1)" }); };
  function teams(box) { const t = H(`<div class="teams"></div>`); box.appendChild(t); paintT(t); on(t, "button", b => { if (b.dataset.t != null) { score(+b.dataset.t, 1); sfx("win"); } else if (b.dataset.m != null) score(+b.dataset.m, -1); else if (b.dataset.z != null) { SC.p = [0, 0, 0, 0]; saveT(); } else { SC.n = SC.n > 3 ? 2 : SC.n + 1; saveT(); } }); return t; }

  /* ---------- đếm giờ tròn ---------- */
  function clock(box, sec, done) { const c = H(`<button type="button" class="clk"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="16" pathLength="1"/></svg><b></b></button>`); box.appendChild(c); let left = sec, iv = null;
    const p = () => { c.querySelector("b").textContent = left; c.querySelector("circle+circle").style.strokeDashoffset = 1 - left / sec; c.classList.toggle("hot", left <= 5 && left > 0); };
    const o = { el: c, start(s) { o.stop(); if (s) sec = s; left = sec; p(); iv = setInterval(() => { left--; p(); if (left <= 5 && left > 0) sfx("tick"); if (left <= 0) { o.stop(); sfx("bell"); done && done(); } }, 1000); }, stop() { clearInterval(iv); iv = null; }, reset(s) { o.stop(); if (s) sec = s; left = sec; p(); }, get run() { return !!iv; } };
    c.onclick = e => { e.stopPropagation(); c.blur(); o.run ? o.stop() : o.start(); }; p(); return o; }

  /* ---------- thẻ mở từ: hình + từ + IPA + loa ---------- */
  const wcard = (w, extra) => `<div class="rv"><div class="rvp">${vocPic(w)}</div><div><div class="vword"><b>${w.w}</b><button type="button" class="spk" data-au="${w.a}" aria-label="Nghe từ này 1 lần" title="Nghe 1 lần (P)">${ic("volume-2")}</button></div><p class="vipa">/${w.i}/</p>${extra || ""}</div></div>`;
  function reveal(box, w, extra, from) { close(box); const r = H(wcard(w, extra)); r.classList.toggle("long", w.w.length > 12); box.appendChild(r); pop(r, { from: from || "scale(.3) rotate(-8deg)", d: 560 }); return r; }
  const close = box => box.querySelectorAll(".rv").forEach(x => x.remove());

  const M = {};
  /* ================= HỎI TỪNG CÂU ================= */
  M.ask = (el, s) => {
    const n = s.items.length; let k = 0, open = false; const qs = el.querySelectorAll(".qa"), dots = el.querySelectorAll(".dots button"); let flew = null;
    const has = j => !!(s.items[j].a || s.items[j].s || s.items[j].x);
    function fly(g, instant) { // tên bay từ ngoài tranh vào người, kéo theo đường nối
      const p = g.querySelector(".mn"), h = g.querySelector(".halo"), t = g.querySelector(".tag"), L = p.getTotalLength(); [p, h].forEach(x => x.style.strokeDasharray = L + " " + L); cancelAnimationFrame(g._r);
      const at = u => { const q = p.getPointAtLength(L * u); [p, h].forEach(x => x.style.strokeDashoffset = L * (1 - u)); t.setAttribute("transform", `translate(${q.x} ${q.y}) scale(${1 + .35 * Math.sin(Math.PI * u)}) rotate(${-9 * Math.sin(Math.PI * u * 2)})`); };
      if (instant || calm) return at(1); const t0 = performance.now(), T = 1700; at(0); sfx("whoosh"); (function f(x) { const u = Math.min(1, (x - t0) / T), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; at(Math.max(0, e)); if (u < 1) g._r = requestAnimationFrame(f); else sfx("pop"); })(t0);
    }
    function paint(all) {
      qs.forEach((x, j) => { x.classList.toggle("cur", j === k); x.classList.toggle("open", (j === k && open) || !!all); });
      dots.forEach((x, j) => { x.classList.toggle("cur", j === k); x.classList.toggle("done", j < k || (j === k && open)); });
      el.querySelectorAll("[data-qp]").forEach(x => { const c = +x.dataset.qp === k; x.classList.toggle("cur", c); x.classList.toggle("open", c && open); });
      el.querySelectorAll("[data-q]").forEach(g => { const j = +g.dataset.q, v = (j === k && open) || (!s.solo && j < k), was = g.classList.contains("on"); if (g.classList.contains("ln")) { g.classList.toggle("on", v); g.classList.toggle("old", j < k); if (v && !was) fly(g, j < k); if (!v) cancelAnimationFrame(g._r); } else g.classList.toggle("on", v); });
      el.querySelectorAll("[data-qh]").forEach(g => g.classList.toggle("on", +g.dataset.qh === k));
      if (s.nums) { const m = /<b>(\d)<\/b>/.exec(s.items[k].q); el.querySelectorAll(".num").forEach(g => g.classList.toggle("hit", m && g.dataset.num === m[1])); }
    }
    dots.forEach((b, j) => b.onclick = e => { e.stopPropagation(); b.blur(); K.stop(); k = j; open = false; paint(); });
    return { enter(back) { k = back ? n - 1 : 0; open = !!back && has(k); paint(); }, next() { if (has(k) && !open) { open = true; paint(); return true; } if (k < n - 1) { K.stop(); k++; open = false; paint(); return true; } return false; }, reveal() { open = !open; paint(); }, max() { k = 0; paint(true); } };
  };

  /* ================= LỘ TRÌNH: bản đồ chuyến bay ================= */
  M.journey = (el, s) => {
    const box = el.querySelector(".game"), P = ["Draw lines", "Write", "Letters", "Tick", "Colour"], isl = [
      { x: 172, y: 345, t: "Listening", sec: 1, c: "#4c9fd0", im: "isl1", d: ["5 parts", "25 minutes"], ic: "headphones" }, { x: 452, y: 222, t: "Reading", sec: 2, c: "#5da04e", im: "isl2", d: ["6 parts", "40 minutes with Writing"], ic: "book-open" },
      { x: 737, y: 362, t: "Writing", sec: 3, c: "#3f8f86", im: "isl3", d: ["1 story", "20+ words"], ic: "pen-line" }, { x: 1024, y: 222, t: "Speaking", sec: 4, c: "#d9571f", im: "isl4", d: ["4 parts", "7–9 minutes"], ic: "messages-square" }];
    const path = "M-60 600C20 560 40 262 272 208C356 186 430 74 552 80C670 88 710 206 842 220C966 232 1010 84 1126 78";
    box.innerHTML = `<h2 class="jt">Today's journey</h2><svg class="jm" viewBox="0 0 1184 590"><path class="jd" d="${path}"/><path class="jp" pathLength="1" d="${path}"/></svg>` +
      isl.map((o, k) => `<button type="button" class="isl" data-k="${k}" style="left:${o.x}px;top:${o.y}px;--c:${o.c}"><img src="${K.img(o.im)}" alt=""><i>${k + 1}</i><b>${o.t}</b><span>${o.d.join("<br>")}</span></button>`).join("") +
      `<svg class="jpl" viewBox="0 0 100 100"><use href="#plane"/></svg><p class="jh">${ic("plane")} Ready for take-off?</p>`;
    const p = box.querySelector(".jp"), pl = box.querySelector(".jpl"), I = box.querySelectorAll(".isl"), stop = []; let k = -1, u = 0, r = 0;
    const L = () => p.getTotalLength(); const near = o => { const T = L(); let b = 0, d = 1e9; for (let i = 0; i <= 300; i++) { const q = p.getPointAtLength(T * i / 300), z = (q.x - o.x - 101) ** 2 + (q.y - o.y + 142) ** 2; if (z < d) { d = z; b = i / 300; } } return b; };
    const at = v => { u = v; const T = L(), q = p.getPointAtLength(T * v), w = p.getPointAtLength(Math.min(T, T * v + 3)); p.style.strokeDashoffset = 1 - v; pl.style.transform = `translate(${q.x - 48}px,${q.y - 66}px) rotate(${Math.atan2(w.y - q.y, w.x - q.x) * 57.3 * .45 + 6}deg)`; };
    function to(j, instant) { k = j; I.forEach((x, n) => { x.classList.toggle("up", n <= k); x.classList.toggle("cur", n === k); }); box.querySelector(".jh").classList.toggle("off", k >= 0); const v = k < 0 ? .05 : stop[k]; cancelAnimationFrame(r); if (calm || instant) return at(v); const a = u, t0 = performance.now(); sfx("whoosh"); (function f(t) { const z = Math.max(0, Math.min(1, (t - t0) / 1300)); at(a + (v - a) * (z < .5 ? 2 * z * z : 1 - Math.pow(-2 * z + 2, 2) / 2)); if (z < 1) r = requestAnimationFrame(f); })(t0); }
    on(box, ".isl", b => { const o = isl[+b.dataset.k]; K.go(SL.findIndex(x => x.opener === o.sec - 1)); });
    return { enter(back) { if (!stop.length) isl.forEach(o => stop.push(near(o))); u = 0; to(back ? 3 : -1, true); }, next() { if (k < 3) { to(k + 1); return true; } return false; }, reveal() { to(3); }, max() { to(3, true); } };
  };

  /* ================= WORKSHEET ================= */
  M.sheet = (el, s) => {
    const box = el.querySelector(".game"); box.innerHTML = `<div class="shl"><h2>${ic("sticky-note")}${s.t}</h2><p>${s.txt}</p><p><button type="button" class="bigb" data-w="dl">${ic("download")} Tải PDF để in</button></p><p><button type="button" class="bigb alt" data-w="op">${ic("printer")} Mở PDF và in</button></p><p class="wsm" role="status"></p></div><div class="thumbs">${(window.__WSTH || []).slice(...s.th).map((u, k) => `<img src="${u}" alt="Trang ${k + 1}" style="--k:${k}">`).join("")}</div>`;
    on(box, "[data-w]", b => K.sheet(b.dataset.w, box.querySelector(".wsm"), s.wk)); return { enter() { if (!calm) box.querySelectorAll(".thumbs img").forEach((x, k) => x.animate([{ transform: "translateX(500px) rotate(20deg)", opacity: 0 }, {}], { duration: 700, delay: 200 + k * 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" })); }, next: () => false };
  };

  /* ================= BẮN VỊT ================= */
  const opts = (W, k, n) => shuf([W[k], ...shuf(W.filter((x, j) => j !== k)).slice(0, n - 1)]);
  const defBar = (w, i, n, t) => `<div class="dbar"><b class="n">${i + 1}</b><p>${w.d}</p><span>${i + 1} / ${n}</span></div>`;
  /* ================= BĂNG CHUYỀN HÀNH LÝ: cả lớp giơ ngón tay chọn số va li ================= */
  const BG = [["#d9513a", "#b53c28"], ["#3f8fc4", "#2b6f9f"], ["#f0a93a", "#cf8720"], ["#4f9e6a", "#377c50"], ["#2f9c95", "#1f7a74"]];
  const bagSvg = (c, n) => `<svg viewBox="0 0 220 226"><path d="M78 52V26Q78 12 92 12H128Q142 12 142 26V52" fill="none" stroke="#5a4636" stroke-width="13" stroke-linejoin="round"/><circle cx="50" cy="212" r="12" fill="#2b3f55"/><circle cx="170" cy="212" r="12" fill="#2b3f55"/><rect x="8" y="48" width="204" height="160" rx="24" fill="${c[1]}"/><rect x="8" y="48" width="204" height="150" rx="24" fill="${c[0]}"/><path d="M8 118H212" stroke="${c[1]}" stroke-width="5"/><path d="M42 48H62V198H42ZM158 48H178V198H158Z" fill="#8a5a36"/><rect x="38" y="172" width="28" height="18" rx="4" fill="#f6cf6a"/><rect x="154" y="172" width="28" height="18" rx="4" fill="#f6cf6a"/><path d="M24 66Q24 58 34 58H80" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/><circle cx="110" cy="70" r="33" fill="#fffdf8" stroke="#143a5e" stroke-width="5"/><text x="110" y="85" text-anchor="middle" font-family="Mali" font-weight="700" font-size="42" fill="#143a5e">${n}</text></svg>`;
  M.belt = (el, s) => {
    const W = VOC[s.k], box = el.querySelector(".game"); box.innerHTML = `<div class="top"></div><div class="field"><div class="flap"><i></i><i></i><b></b></div><div class="bags"></div><div class="blt"><i></i></div><div class="tun"></div><div class="tun r"></div></div><div class="foot"></div>`;
    const F = box.querySelector(".field"), B = box.querySelector(".bags"), S = box.querySelector(".flap b"), BL = box.querySelector(".blt"); teams(box.querySelector(".foot"));
    let ord = [], i = 0, done = false, T = [];
    const kill = () => { T.forEach(clearTimeout); T = []; }, at = (t, f) => T.push(setTimeout(f, t));
    const sign = (t, c) => { S.textContent = t; S.parentNode.classList.toggle("hot", !!c); if (!calm) S.animate([{ transform: "rotateX(-90deg)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); };
    const roll = d => { if (calm) return; BL.classList.add("mov"); sfx("whoosh"); at(d, () => BL.classList.remove("mov")); };
    function round() { kill(); done = false; close(box); const w = W[ord[i]]; box.querySelector(".top").innerHTML = defBar(w, i, W.length);
      B.innerHTML = opts(W, ord[i], 5).map((x, k) => `<button type="button" class="bag" data-k="${k}" style="left:${62 + k * 234}px" aria-label="${k + 1}: ${x.w}">${bagSvg(BG[(k + i) % 5], k + 1)}<b>${x.w}</b></button>`).join(""); [...B.children].forEach(b => { b._w = W.find(x => x.w === b.querySelector("b").textContent); if (!calm) b.animate([{ transform: "translateX(-1300px)" }, { transform: "translateX(14px)", offset: .86 }, { transform: "none" }], { duration: 1700, easing: "cubic-bezier(.2,.6,.3,1)", fill: "backwards" }); });
      roll(1500); sign("Read and think!"); if (calm) return sign("Show your fingers!", 1); [3, 2, 1].forEach((n, k) => at(6200 + k * 900, () => { sign(n, 1); sfx("tick"); })); at(8900, () => { sign("Show your fingers!", 1); sfx("bell"); }); }
    function pick(b) { if (done || !b) return; if (b._w !== W[ord[i]]) { if (b.classList.contains("no")) return; b.classList.add("no"); sfx("wrong"); if (!calm) b.animate([{ transform: "translateX(-9px)" }, { transform: "translateX(9px)" }, { transform: "translateX(-6px)" }, { transform: "none" }], { duration: 340 }); return; }
      kill(); done = true; BL.classList.remove("mov"); sfx("win"); sign(`Number ${+b.dataset.k + 1}!`, 1); b.classList.add("ok"); const w = b._w, x = b.offsetLeft + 108; puff(F, x, 190, "#ffc94d"); if (!calm) b.animate([{ transform: "none" }, { transform: "translateY(-64px) rotate(-7deg) scale(1.12)", offset: .4 }, { transform: "translateY(0) rotate(4deg)", offset: .75 }, { transform: "none" }], { duration: 760, easing: "ease-out" }); at(calm ? 0 : 820, () => reveal(box, w, `<p class="vdef">${w.d}</p>`, `translate(${x - 640}px,60px) scale(.15)`)); }
    on(B, ".bag", pick);
    return { enter() { ord = shuf(W.map((x, k) => k)); i = 0; round(); }, leave() { kill(); BL.classList.remove("mov"); close(box); }, next() { if (!done) { pick([...B.children].find(b => b._w === W[ord[i]])); return true; } if (i < W.length - 1) { K.stop(); i++; round(); return true; } return false; }, key(x) { if (!/^[1-5]$/.test(x)) return; pick(B.children[+x - 1]); return true; }, word: () => done ? W[ord[i]].a : null };
  };
  function puff(F, x, y, c) { if (calm) return; for (let k = 0; k < 14; k++) { const p = H(`<i class="fe" style="left:${x}px;top:${y}px;background:${k % 3 ? c : "#fff"}"></i>`); F.appendChild(p); const a = k / 14 * 6.28, r = 70 + Math.random() * 90; p.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 70}px) rotate(${r * 5}deg)`, opacity: 0 }], { duration: 850, easing: "cubic-bezier(.1,.8,.4,1)" }).onfinish = () => p.remove(); } }

  /* ================= CHÚ KHỈ LẤY TRỘM: nhắm mắt, mở mắt, thiếu hình nào? ================= */
  const MONKEY = `<svg class="mky" viewBox="0 0 280 330" aria-hidden="true"><path class="tail" d="M62 290C4 280 0 206 34 196C58 190 66 220 46 226" fill="none" stroke="#7a4d2e" stroke-width="15" stroke-linecap="round"/><path d="M66 330C56 240 92 206 140 206S224 240 214 330Z" fill="#8f5d39"/><path d="M98 330C92 262 114 238 140 238S188 262 182 330Z" fill="#f3cda0"/><circle cx="46" cy="118" r="33" fill="#8f5d39"/><circle cx="46" cy="118" r="19" fill="#f0b98d"/><circle cx="234" cy="118" r="33" fill="#8f5d39"/><circle cx="234" cy="118" r="19" fill="#f0b98d"/><path d="M140 24C206 24 236 74 232 126C228 186 188 214 140 214S52 186 48 126C44 74 74 24 140 24Z" fill="#8f5d39"/><path d="M140 88C158 66 206 70 210 112C212 130 204 142 204 150C204 186 174 204 140 204S76 186 76 150C76 142 68 130 70 112C74 70 122 66 140 88Z" fill="#f8d9b2"/><g class="eye"><ellipse cx="108" cy="118" rx="13" ry="17" fill="#fff"/><ellipse cx="172" cy="118" rx="13" ry="17" fill="#fff"/><circle class="pu" cx="106" cy="121" r="9" fill="#143a5e"/><circle class="pu" cx="170" cy="121" r="9" fill="#143a5e"/><circle cx="103" cy="117" r="3" fill="#fff"/><circle cx="167" cy="117" r="3" fill="#fff"/></g><path d="M92 94Q106 84 122 94M158 94Q174 84 188 94" stroke="#6b4226" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="140" cy="146" rx="11" ry="7" fill="#7a4d2e"/><path d="M104 160Q140 200 176 160Q140 172 104 160Z" fill="#a6322a"/><circle cx="86" cy="152" r="10" fill="#f29c86" opacity=".7"/><circle cx="194" cy="152" r="10" fill="#f29c86" opacity=".7"/><path d="M66 68C78 12 202 12 214 68C178 50 102 50 66 68Z" fill="#cf3f35"/><path d="M62 74C102 48 178 48 218 74L214 58C178 38 102 38 66 58Z" fill="#a92d27"/><g fill="#b9e2f4" stroke="#7a4d2e" stroke-width="7"><ellipse cx="112" cy="42" rx="22" ry="15"/><ellipse cx="168" cy="42" rx="22" ry="15"/></g><g class="sack"><path d="M176 330C150 262 188 238 210 232L204 214H248L240 232C268 240 290 270 274 330Z" fill="#d8b076"/><path d="M204 232Q224 242 246 232" stroke="#9a6b38" stroke-width="8" fill="none" stroke-linecap="round"/><text x="226" y="302" text-anchor="middle" font-family="Mali" font-weight="700" font-size="58" fill="#8a5a2c">?</text></g><path d="M80 262C104 284 168 280 206 246" fill="none" stroke="#8f5d39" stroke-width="25" stroke-linecap="round"/><circle cx="210" cy="243" r="16" fill="#f3cda0"/></svg>`;
  M.missing = (el, s) => {
    const W = VOC[s.k], box = el.querySelector(".game"); box.innerHTML = `<div class="top"></div><div class="field"><div class="rug"></div><div class="mbx"><p class="say2">What did I take?</p>${MONKEY}</div></div><div class="foot"><button type="button" class="bigb" data-h>${ic("lightbulb")} Hint</button></div><div class="nite"><p class="nt1"></p><b></b><div class="tipm">${MONKEY}</div></div>`;
    const R = box.querySelector(".rug"), N = box.querySelector(".nite"), T0 = box.querySelector(".top"), ck = clock(box.querySelector(".field"), 12, () => steal()); teams(box.querySelector(".foot"));
    let ord = [], onb = [], pool = [], gone = [], cur = null, st = "look", T = [];
    const kill = () => { T.forEach(clearTimeout); T = []; ck.stop(); N.classList.remove("on"); }, at = (t, f) => T.push(setTimeout(f, t));
    const bar = (h, r) => { T0.innerHTML = `<div class="dbar"><b class="n">${gone.length + (st === "look" ? 1 : 0)}</b><p>${h}</p><span>${gone.length + (st === "look" ? 1 : 0)} / ${W.length}</span></div>`; };
    const lay = (L, a) => { const r1 = Math.ceil(L.length / 2), r2 = L.length - r1; R.innerHTML = L.map((w, k) => { const top = k < r1, n = top ? r1 : r2, c = top ? k : k - r1, x = 480 - n * 113 + c * 226 + 15, y = top ? 16 : 222; return `<div class="pc" style="left:${x}px;top:${y}px;rotate:${[-2, 1.5, -1, 2, 1, -2, 2, -1][k]}deg">${vocPic(w)}</div>`; }).join(""); if (a) [...R.children].forEach((x, k) => pop(x, { delay: k * 55, from: "translateY(-60px) scale(.6)" })); };
    const md = c => { box.classList.remove("look", "miss", "shown"); box.classList.add(c); st = c; };
    function look() { kill(); close(box); md("look"); onb = shuf(onb); lay(onb, true); bar("Look at the pictures. Remember them all!"); if (!calm) { ck.reset(12); at(900, () => ck.start(12)); } else ck.reset(12); }
    function steal() { if (st !== "look") return; kill(); K.stop(); cur = onb.find(w => !gone.includes(w)); gone.push(cur); st = "nite";
      const open = () => { N.classList.remove("on"); md("miss"); lay(shuf(onb.filter(w => w !== cur))); bar("One picture is missing. What is it?"); sfx("bell"); };
      if (calm) return open(); N.classList.add("on"); sfx("whoosh"); const n1 = N.querySelector(".nt1"), n2 = N.querySelector("b"); n1.textContent = "Close your eyes!"; n2.textContent = ""; [3, 2, 1].forEach((n, k) => at(1100 + k * 1000, () => { n2.textContent = n; n2.animate([{ transform: "scale(1.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "ease-out" }); sfx("pop"); })); at(4100, () => { n1.textContent = "Open your eyes!"; n2.textContent = ""; }); at(4800, open); }
    function show() { md("shown"); sfx("win"); K.stop(); reveal(box, cur, `<p class="vdef">${cur.d}</p>`, "translate(480px,150px) scale(.1) rotate(20deg)"); }
    function cont() { K.stop(); if (pool.length) onb[onb.indexOf(cur)] = pool.shift(); look(); }
    on(box, "[data-h]", () => { if (st === "miss") { bar(cur.d); pop(T0.firstChild, { from: "translateY(-20px)" }); sfx("flip"); } });
    return { enter() { ord = shuf(W); onb = ord.slice(0, 8); pool = ord.slice(8); gone = []; cur = null; look(); }, leave() { kill(); close(box); }, next() { if (st === "look") { steal(); return true; } if (st === "nite") return true; if (st === "miss") { show(); return true; } if (gone.length < W.length) { cont(); return true; } return false; }, word: () => st === "shown" ? cur.a : null, max() { kill(); cur = onb[0]; gone = [cur]; md("miss"); lay(onb.slice(1)); bar(cur.d); } };
  };

  /* ================= BOM CHUYỀN TAY ================= */
  M.bomb = (el, s) => {
    const W = VOC[s.k], box = el.querySelector(".game"); box.innerHTML = `<div class="bmb"><svg viewBox="0 0 320 360"><path class="fuse" d="M196 92C210 40 262 30 286 62" fill="none" stroke="#a9714b" stroke-width="10" stroke-linecap="round"/><g class="spark"><circle cx="288" cy="64" r="20" fill="#ffc94d"/><path d="M288 28V100M252 64H324M263 39L313 89M313 39L263 89" stroke="#d9571f" stroke-width="6" stroke-linecap="round"/></g><rect x="160" y="84" width="60" height="34" rx="6" fill="#2c6593" transform="rotate(14 190 100)"/><circle cx="160" cy="220" r="122" fill="#143a5e"/><path d="M74 176C88 138 118 122 148 120" stroke="#6fa9c0" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="122" cy="214" r="17" fill="#fff"/><circle cx="200" cy="214" r="17" fill="#fff"/><circle cx="126" cy="217" r="8" fill="#143a5e"/><circle cx="196" cy="217" r="8" fill="#143a5e"/><path d="M130 262Q161 288 192 262" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/></svg></div><div class="bmt"></div><div class="foot"></div><div class="boomx"><b>BOOM!</b><p>Who has got the ball? Your team loses 1 point.</p></div>`;
    const T = box.querySelector(".bmt"); teams(box.querySelector(".foot")); let ord = [], i = 0, st = "idle", seen = 0, to = null, tk = null, end = 0;
    const show = o => { const w = W[ord[i % W.length]]; T.innerHTML = o ? wcard(w) : `<p class="bdef">${w.d}</p><p class="muted">Say the word, then pass the ball!</p>`; pop(T.firstChild, { from: o ? "scale(.8)" : "translateX(60px)" }); };
    const kill = () => { clearTimeout(to); clearTimeout(tk); };
    function light() { box.classList.remove("bang"); box.classList.add("lit"); st = "def"; show(false); const T0 = 20000 + Math.random() * 20000; end = performance.now() + T0; kill(); to = setTimeout(boom, T0); (function t() { const l = end - performance.now(); if (l <= 0) return; sfx("tick"); box.querySelector(".bmb").style.setProperty("--sp", Math.max(.18, l / T0 * .9) + "s"); tk = setTimeout(t, Math.max(150, l / T0 * 1000)); })(); }
    function boom() { kill(); st = "boom"; box.classList.remove("lit"); box.classList.add("bang"); sfx("boom"); }
    return { enter() { kill(); ord = shuf(W.map((x, k) => k)); i = seen = 0; st = "idle"; box.classList.remove("lit", "bang"); T.innerHTML = ""; }, leave() { kill(); }, next() { if (st === "idle") { light(); return true; } if (st === "boom") { if (seen >= W.length) return false; i++; light(); return true; } if (st === "def") { st = "word"; seen++; show(true); return true; } K.stop(); if (seen >= W.length) { boom(); return true; } i++; st = "def"; show(false); return true; }, word: () => st === "word" ? W[ord[i % W.length]].a : null, max() { light(); kill(); st = "word"; show(true); }, _boom: boom };
  };

  /* ================= TIC-TAC-BOOM ================= */
  M.boom = (el, s) => {
    const W = VOC[s.k], box = el.querySelector(".game"); box.innerHTML = `<div class="ttt">${W.map((w, k) => `<button type="button" data-k="${k}"><i>${k + 1}</i></button>`).join("")}</div><div class="tts"><h2>Tic-Tac-BOOM!</h2><p class="turn"></p><p><b>3 in a row</b> = 3 points.<br>Be careful! 2 bombs are hiding.</p></div>`;
    const S = box.querySelector(".tts"); teams(S); const C = box.querySelectorAll(".ttt button"); let own = [], bombs = [], turn = 0, cur = -1, op = false, ord = [], lines = new Set();
    const tt = () => { box.querySelector(".turn").innerHTML = `<span class="tag2 t${turn}">${TN[turn]} team, say a number!</span>`; };
    const paint = () => C.forEach((b, k) => { b.className = own[k] == null ? "" : own[k] < 0 ? "bx" : "o t" + own[k]; b.innerHTML = own[k] == null ? `<i>${k + 1}</i>` : own[k] < 0 ? ic("bomb") : vocPic(W[ord[k]]) + `<span>${W[ord[k]].w}</span>`; });
    function open(k) { if (own[k] != null || cur >= 0) return; cur = k; op = false; sfx("flip"); const r = H(`<div class="rv qv"><b class="n">${k + 1}</b><p class="bdef">${W[ord[k]].d}</p><p class="muted">Teams, talk together. Then say the word!</p></div>`); box.appendChild(r); pop(r, { from: "scale(.4)" }); }
    const btns = () => `<p class="asg">${TN.slice(0, 2).map((n, k) => `<button type="button" class="bigb t${k}" data-give="${k}">${ic("check")} ${n}</button>`).join("")}<button type="button" class="bigb alt" data-give="-9">${ic("x")} Nobody</button></p>`;
    function give(t) { const k = cur; cur = -1; close(box); K.stop(); if (t === -9) { turn = 1 - turn; tt(); return; }
      if (bombs.includes(k)) { sfx("boom"); own[k] = -1; const r = k >> 2, c = k & 3;[[r, c - 1], [r, c + 1], [r - 1, c], [r + 1, c]].forEach(([a, b]) => { if (a >= 0 && a < 4 && b >= 0 && b < 4 && own[a * 4 + b] >= 0) own[a * 4 + b] = null; }); box.querySelector(".ttt").classList.add("sh"); setTimeout(() => box.querySelector(".ttt").classList.remove("sh"), 600); }
      else { own[k] = t; score(t, 1); sfx("win"); const g = (a, b) => a >= 0 && a < 4 && b >= 0 && b < 4 ? own[a * 4 + b] : null; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(([y, x]) => { const id = r + "," + c + "," + y + "," + x + "," + t; if ([0, 1, 2].every(n => g(r + y * n, c + x * n) === t) && !lines.has(id)) { lines.add(id); score(t, 3); setTimeout(() => [0, 1, 2].forEach(n => C[(r + y * n) * 4 + c + x * n].classList.add("row3")), 30); } }); }
      turn = 1 - turn; tt(); paint(); }
    on(box, ".ttt button", b => open(+b.dataset.k)); on(box, "[data-give]", b => give(+b.dataset.give));
    return { enter() { own = Array(16).fill(null); lines.clear(); ord = shuf(W.map((x, k) => k)); bombs = shuf([...Array(16).keys()]).slice(0, 2); turn = 0; cur = -1; close(box); paint(); tt(); }, leave() { close(box); cur = -1; }, next() { if (cur < 0) { const f = own.map((x, k) => x == null ? k : -1).filter(k => k >= 0); if (!f.length) return false; open(f[Math.floor(Math.random() * f.length)]); return true; } if (!op) { op = true; reveal(box, W[ord[cur]], btns()); return true; } give(turn); return true; }, word: () => op && cur >= 0 ? W[ord[cur]].a : null, max() { [0, 1, 5].forEach((k, j) => { own[k] = j % 2; }); paint(); } };
  };

  /* ================= LẬT THẺ ================= */
  M.memory = (el, s) => {
    const W = VOC[s.k], box = el.querySelector(".game"); box.innerHTML = `<div class="mem"></div><div class="foot"><span class="rnd"></span></div>`; const G = box.querySelector(".mem"); teams(box.querySelector(".foot")); let ord = [], r = 0, up = [], left = 8, lock = false;
    function deal() { left = 8; up = []; lock = false; const w = ord.slice(r * 8, r * 8 + 8); box.querySelector(".rnd").textContent = `Round ${r + 1} / 2`; G.innerHTML = ""; shuf(w.flatMap(k => [[k, 0], [k, 1]])).forEach(([k, t], j) => { const b = H(`<button type="button" class="mc" data-w="${k}"><span class="mi2"><span class="mf"><i>${j + 1}</i></span><span class="mb${t ? " tx" : ""}">${t ? `<b${W[k].w.length > 10 && !/ /.test(W[k].w) ? ' class="lo"' : ""}>${W[k].w}</b><em>/${W[k].i}/</em>` : vocPic(W[k])}</span></span></button>`); G.appendChild(b); pop(b, { from: "translateY(-300px) rotate(20deg)", delay: j * 35 }); }); }
    function ok(a, b) { [a, b].forEach(x => x.classList.add("open", "ok")); left--; sfx("win"); up = []; if (b.querySelector("em")) [a, b].forEach(x => { x._done = 1; }); }
    function flip(b) { if (lock || b._done || b.classList.contains("open")) return; b.classList.add("open"); sfx("flip"); up.push(b); if (up.length < 2) return; const [x, y] = up; if (x.dataset.w === y.dataset.w) { x._done = y._done = 1; ok(x, y); return; } lock = true; setTimeout(() => { sfx("wrong"); x.classList.remove("open"); y.classList.remove("open"); up = []; lock = false; }, 1500); }
    on(G, ".mc", b => { if (b._done) { K.wa(W[+b.dataset.w].a, b); return; } flip(b); });
    return { enter() { ord = shuf(W.map((x, k) => k)); r = 0; deal(); }, next() { if (left) { if (lock) return true; up.forEach(x => x.classList.remove("open")); const c = [...G.children].filter(x => !x._done), a = c[0], b = c.find(x => x !== a && x.dataset.w === a.dataset.w); a._done = b._done = 1; ok(a, b); return true; } if (r === 0) { r = 1; deal(); return true; } return false; }, max() { G.querySelectorAll(".mc").forEach((x, k) => k % 3 && x.classList.add("open")); } };
  };

  /* ================= GHI VÀO VỞ ================= */
  M.book = (el, s) => {
    const W = (Array.isArray(s.k) ? s.k.flatMap(k => VOC[k]) : VOC[s.k]).slice(...(s.part || [0])), n0 = s.part ? s.part[0] : 0, box = el.querySelector(".game"); box.innerHTML = `<div class="nb${W.length < 11 ? " few" : ""}" style="--r:${Math.ceil(W.length / 2)}"><div class="nbh"><h2>${s.t || "My new words"}</h2><span>${ic("pencil")} Copy into your notebook</span></div><div class="nbl">${W.map((w, k) => `<button type="button" data-au="${w.a}"><i>${n0 + k + 1}</i><b>${w.w}</b><em>/${w.i}/</em><span>${w.v}</span></button>`).join("")}</div></div>`; let hid = false, n = 0;
    return { enter() { hid = false; n = 0; box.firstChild.classList.remove("hid"); if (!calm) box.querySelectorAll(".nbl button").forEach((x, k) => pop(x, { from: "translateX(-20px)", delay: 200 + k * 45, d: 350 })); }, next() { if (n > 1) return false; n++; hid = !hid; box.firstChild.classList.toggle("hid", hid); sfx("flip"); return true; }, reveal() { hid = !hid; box.firstChild.classList.toggle("hid", hid); } };
  };

  /* ================= RÚT RA CÔNG THỨC ================= */
  M.formula = (el, s) => {
    const box = el.querySelector(".game"), n = s.rows.length; box.innerHTML = `<h2>${ic("lightbulb")}<span>${s.title}</span></h2><div class="fmr${s.rows[0][0] ? " pi" : ""}">${s.rows.map(r => `<div class="fr1">${r[0] ? `<img src="${K.img(r[0])}" alt="">` : ""}<p class="fx1">${r[1]}</p><p class="fx2"><b>${r[2]}</b><span>${r[3]}</span></p></div>`).join("")}</div>`; const R = box.querySelectorAll(".fr1"); let k = 0;
    const paint = () => R.forEach((r, j) => { r.classList.toggle("e", k > j); r.classList.toggle("f", k > n + j); }); // ví dụ hiện hết trước, công thức hiện sau
    return { enter(b) { k = b ? 2 * n : 1; paint(); }, next() { if (k < 2 * n) { k++; paint(); return true; } return false; }, reveal() { k = 2 * n; paint(); }, max() { k = 2 * n; paint(); } };
  };

  /* ================= CHỌN ĐÁP ÁN + VẬN ĐỘNG ================= */
  M.choose = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; box.innerHTML = `<h2>${ic("person-standing")}<span>${s.title}</span></h2><p class="cq"></p><div class="co"></div><div class="foot"></div>`; const ck = clock(box.querySelector(".foot"), 5); teams(box.querySelector(".foot")); let k = 0, op = false;
    function show(j) { k = j; op = false; const [t, o] = s.items[j]; const q = box.querySelector(".cq"); q.innerHTML = `<b class="n">${j + 1}</b> ` + t.replace("___", '<span class="bl">&nbsp;</span>'); pop(q); box.querySelector(".co").innerHTML = o.map((x, i) => `<button type="button" data-o="${i}"><b>${"ABC"[i]}</b><span>${x}</span>${s.mv ? `<em>${ic(s.mv[x][0])}${s.mv[x][1]}</em>` : ""}</button>`).join(""); box.querySelectorAll(".co button").forEach((b, i) => pop(b, { delay: 120 + i * 90 })); ck.reset(5); ck.start(5); }
    function ans() { op = true; ck.stop(); const [t, o, a] = s.items[k]; box.querySelectorAll(".co button").forEach((b, i) => b.classList.add(i === a ? "yes" : "dim")); const bl = box.querySelector(".bl"); bl.textContent = o[a]; bl.classList.add("in2"); pop(bl, { from: "translateY(120px)" }); box.querySelector(".cq").insertAdjacentHTML("beforeend", " " + spkBtn(`x_${s.au}_${k}`)); sfx("win"); }
    on(box, ".co button", b => { if (op) return; if (+b.dataset.o === s.items[k][2]) ans(); else { b.classList.add("no"); sfx("wrong"); } });
    return { enter() { show(0); }, leave() { ck.stop(); }, next() { if (!op) { ans(); return true; } if (k < n - 1) { K.stop(); show(k + 1); return true; } return false; }, reveal() { op ? show(k) : ans(); }, max() { ans(); } };
  };

  /* ================= BOARD RACE: CHỮ BAY ================= */
  M.race = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; box.innerHTML = `<div class="rch"><h2>${ic("puzzle")}<span>Make the sentence!</span></h2><span class="grow"></span><span class="rck"></span></div><div class="sky"></div><div class="bz"></div><div class="foot"><button type="button" class="bigb" data-r="ans">${ic("eye")} Show answer</button><button type="button" class="bigb alt" data-r="go">${ic("wind")} Keep flying</button></div>`;
    const F = box.querySelector(".sky"), B = box.querySelector(".bz"), ck = clock(box.querySelector(".rck"), 60); teams(box.querySelector(".foot")); let k = -1, st = "idle", D = [], halt = null, who = -1; const col = ["#d9571f", "#1f78c1", "#1f8057", "#b56d00", "#cb3f5c"];
    const bz = () => { B.innerHTML = TN.slice(0, SC.n).map((t, i) => `<button type="button" class="bzz t${i}${who === i ? " hit" : ""}" data-b="${i}">${ic("bell")} ${t}<kbd>${i + 1}</kbd></button>`).join(""); };
    const cn = m => { box.classList.remove("idle", "fly", "stop", "done"); box.classList.add(st = m); };
    function fly(j) { k = j; who = -1; cn("fly"); bz(); const w = s.items[j].split(" "); F.innerHTML = `<span class="rn">${j + 1} / ${n}</span>`; D = shuf(w.map((x, i) => [x, i])).map(([x, i], m) => { const e = H(`<span class="wd" style="--c:${col[m % 5]}">${x}</span>`); F.appendChild(e); const a = Math.random() * 6.28, v = .12 + Math.random() * .08, W = e.offsetWidth || 130, c = m % 4, r = Math.floor(m / 4); return { e, i, W, x: 40 + c * 285 + Math.random() * 60, y: 40 + r * 105 + Math.random() * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * .03 }; }); put(); ck.start(60); sfx("whoosh"); }
    const put = () => D.forEach(d => { d.e.style.transform = `translate(${d.x}px,${d.y}px) rotate(${Math.sin(d.r) * 9}deg)`; });
    const step = dt => { if (st !== "fly") return; D.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; d.r += dt * .0016; if (d.x < 6) d.vx = Math.abs(d.vx); if (d.x > 1178 - d.W) d.vx = -Math.abs(d.vx); if (d.y < 6) d.vy = Math.abs(d.vy); if (d.y > 268) d.vy = -Math.abs(d.vy); });
      for (let a = 0; a < D.length; a++) for (let b = a + 1; b < D.length; b++) { const p = D[a], q = D[b], ox = Math.min(p.x + p.W, q.x + q.W) - Math.max(p.x, q.x), oy = Math.min(p.y, q.y) + 74 - Math.max(p.y, q.y); if (ox > 0 && oy > 0) { const m = dt * .11, s = p.y < q.y ? 1 : -1, h = p.x < q.x ? 1 : -1; if (oy < ox) { p.y -= m * s; q.y += m * s; p.vy = -Math.abs(p.vy) * s; q.vy = Math.abs(q.vy) * s; } else { p.x -= m * h; q.x += m * h; p.vx = -Math.abs(p.vx) * h; q.vx = Math.abs(q.vx) * h; } } }
      D.forEach(d => { d.y = Math.max(0, Math.min(274, d.y)); d.x = Math.max(0, Math.min(1184 - d.W, d.x)); }); put(); };
    function buzz(i) { if (st !== "fly" || i >= SC.n) return; who = i; cn("stop"); ck.stop(); bz(); sfx("bell"); }
    function ans() { if (st !== "fly" && st !== "stop") return; cn("done"); ck.stop(); const L = D.slice().sort((a, b) => a.i - b.i); let rows = [[]], x = 0; L.forEach(d => { if (x + d.W > 1100) { rows.push([]); x = 0; } rows[rows.length - 1].push(d); x += d.W + 14; }); rows.forEach((r, m) => { let X = (1184 - r.reduce((a, d) => a + d.W + 14, -14)) / 2; r.forEach(d => { const o = d.e.style.transform; d.x = X; d.y = 130 - (rows.length - 1) * 50 + m * 100; d.r = 0; X += d.W + 14; put(); if (!calm) d.e.animate([{ transform: o }, { transform: d.e.style.transform }], { duration: 700, delay: d.i * 90, easing: "cubic-bezier(.34,1.25,.5,1)", fill: "backwards" }); }); }); F.insertAdjacentHTML("beforeend", `<span class="rs">${spkBtn(`x_${s.au}_${k}`)}</span>`); sfx("win"); }
    on(box, "[data-r]", b => { if (b.dataset.r === "ans") { if (st === "idle") fly(0); else ans(); } else if (st === "stop") { who = -1; cn("fly"); bz(); ck.start(30); } }); on(B, ".bzz", b => buzz(+b.dataset.b)); on(box, ".foot .tmn", () => bz());
    return { enter() { k = -1; who = -1; cn("idle"); ck.reset(60); bz(); F.innerHTML = `<ol class="rules"><li>The words fly around. Work <b>together</b>!</li><li>Run to the board. Every student writes <b>one word</b>.</li><li>Finished? <b>Shout your team name!</b></li></ol>`; halt && halt(); if (!calm) halt = raf(step); }, leave() { halt && halt(); halt = null; ck.stop(); }, next() { if (st === "idle") { fly(0); return true; } if (st !== "done") { ans(); return true; } if (k < n - 1) { K.stop(); fly(k + 1); return true; } return false; }, key(x) { if (/^[1-4]$/.test(x)) { buzz(+x - 1); return true; } }, reveal() { ans(); }, max() { fly(5); ck.stop(); } };
  };

  /* ================= LỆNH VẬN ĐỘNG, TỪNG CÂU ================= */
  M.cmd = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; box.innerHTML = `<h2>${ic("footprints")}<span>${s.title}</span></h2>${s.lead ? `<p class="lead2">${s.lead}</p>` : ""}<div class="cmd">${s.walls ? `<b class="wl">${ic("chevron-left")}${s.walls[0]}</b>` : ""}<div class="cmc"></div>${s.walls ? `<b class="wl">${s.walls[1]}${ic("chevron-right")}</b>` : ""}</div>${s.say ? `<p class="sayl">${s.say}</p>` : ""}<div class="foot"></div>`; const C = box.querySelector(".cmc"), ck = s.count ? clock(box.querySelector(".foot"), s.count) : null; teams(box.querySelector(".foot")); let k = 0, op = false;
    function show(j) { k = j; op = false; const t = s.items[j]; C.innerHTML = `${s.pics ? `<img src="${K.img(s.pics[j])}" alt="">` : ""}<div><p class="cmt">${t.t} ${s.au ? spkBtn(`x_${s.au}_${j}`) : ""}</p>${t.a ? `<p class="cma">${t.a}</p>` : ""}</div><small>${j + 1} / ${n}</small>`; C.classList.remove("open"); pop(C, { from: "translateX(200px) rotate(6deg)" }); if (ck) { ck.reset(s.count); if (j < n - 1 || s.count) ck.start(s.count); } }
    return { enter() { show(0); }, leave() { ck && ck.stop(); }, next() { if (s.items[k].a && !op) { op = true; C.classList.add("open"); return true; } if (k < n - 1) { K.stop(); show(k + 1); return true; } return false; }, reveal() { C.classList.toggle("open"); }, max() { C.classList.add("open"); ck && ck.stop(); } };
  };

  /* ================= NHẠC DỪNG THÌ HỎI ================= */
  M.mingle = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; box.innerHTML = `<div class="mgl"><div class="wv">${[0, 1, 2, 3, 4, 5, 6].map(k => `<i style="--k:${k}"></i>`).join("")}</div><h1></h1><div class="mq"></div></div>`; const h = box.querySelector("h1"), q = box.querySelector(".mq"); let k = -1, st = "idle", to = null;
    const kill = () => { clearTimeout(to); music(false); };
    function play(j) { k = j; st = "play"; box.classList.add("on2"); h.textContent = "Walk around!"; q.innerHTML = ""; music(true); to = setTimeout(stop, 8000 + Math.random() * 6000); }
    function stop() { kill(); st = "ask"; box.classList.remove("on2"); sfx("bell"); h.textContent = "Freeze! Ask a friend:"; q.innerHTML = `<p class="cmt">${s.items[k][0]}</p><p class="cma">${s.items[k][1]}</p><small>${k + 1} / ${n}</small>`; pop(q); }
    return { enter() { kill(); st = "idle"; k = -1; box.classList.remove("on2"); h.textContent = "Music stop!"; q.innerHTML = `<ol class="rules"><li>Stand up. Walk when you hear the <b>music</b>.</li><li>The music stops: <b>freeze</b>!</li><li>Ask the friend next to you.</li></ol>`; }, leave: kill, next() { if (st === "play") { stop(); return true; } if (k < n - 1) { play(k + 1); return true; } return false; }, max() { k = 0; stop(); } };
  };
  /* ================= LUẬT CHƠI: thẻ hướng dẫn trước mỗi trò ================= */
  M._how = (el, s, c) => {
    const box = el.querySelector(".game"), h = s.how; let up = true, on1 = false;
    const card = H(`<div class="how"><div class="howc"><p class="howt">How to play</p><h2>${h.t}</h2><ol>${h.s.map(([n, t]) => `<li><span class="big-ic">${ic(n)}</span><p>${t}</p></li>`).join("")}</ol>${h.p ? `<p class="howp">${ic("trophy")}<span>${h.p}</span></p>` : ""}<button type="button" class="bigb go">${ic("play")} Start</button></div></div>`), qb = H(`<button type="button" class="howq" aria-label="Xem lại luật chơi" title="Xem lại luật chơi">?</button>`);
    box.append(card, qb);
    const vis = v => { up = v; box.classList.toggle("wait", v); if (v) { card.querySelectorAll("li").forEach((x, k) => pop(x, { delay: 160 + k * 130 })); pop(card.firstElementChild, { from: "translateY(40px) scale(.94)", d: 420 }); } };
    const start = () => { vis(false); if (on1) return; on1 = true; c.enter(false); if (h.auto) c.next(); };
    card.querySelector(".go").onclick = e => { e.stopPropagation(); start(); }; qb.onclick = e => { e.stopPropagation(); qb.blur(); up ? start() : vis(true); };
    return { enter(b) { on1 = false; if (b) { vis(false); on1 = true; c.enter(true); } else vis(true); }, leave() { if (on1 && c.leave) c.leave(); on1 = false; }, next() { if (up) { start(); return true; } return c.next(); }, reveal() { up ? start() : c.reveal ? c.reveal() : c.next(); }, max() { if (up) start(); c.max && c.max(); }, word: () => !up && c.word ? c.word() : null, key: k => !up && c.key ? c.key(k) : undefined, _in: c, _up: () => up };
  };
  const cimg = (n, cls) => `<img class="${cls || ""}" src="${K.img("c_" + n)}" alt="">`;
  const badge = (a, b) => `<span class="rbad"><b>${a}</b>${b || ""}</span>`;

  /* ================= WARM-UP: diễn tả hành động, có hình ================= */
  M.charades = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; let k = -1, op = false;
    box.innerHTML = `<div class="chr"><div class="chc"><div class="cin"><div class="cf">${ic("eye-off")}<p>Guessers, turn around!</p></div><div class="cb"></div></div></div><div class="chs"><p class="chn"></p><p class="chq"></p><p class="cha"></p></div></div><div class="foot"></div>`;
    const ck = clock(box.querySelector(".foot"), 30), c = box.querySelector(".chc"), S = box.querySelector(".chs"); teams(box.querySelector(".foot"));
    function show(j) { k = j; op = false; const w = s.items[j]; c.classList.remove("open"); S.classList.remove("open"); box.querySelector(".chn").innerHTML = badge(`Action ${j + 1} / ${n}`); box.querySelector(".chq").innerHTML = "What are they doing?"; box.querySelector(".cha").innerHTML = `They're ${w[1]}!`;
      setTimeout(() => { box.querySelector(".cb").innerHTML = cimg(w[0]); c.classList.add("open"); sfx("flip"); }, calm || j === 0 ? 0 : 300); ck.start(30); }
    return { enter() { k = -1; c.classList.remove("open"); show(0); }, leave() { ck.stop(); }, next() { if (!op) { op = true; ck.stop(); S.classList.add("open"); sfx("win"); return true; } if (k < n - 1) { show(k + 1); return true; } return false; }, max() { ck.stop(); S.classList.add("open"); op = true; } };
  };

  /* ================= LIVING PHOTO: đội dựng ảnh, đội kia chấm ================= */
  M.living = (el, s) => {
    const box = el.querySelector(".game"), n = s.rounds.length; let r = 0, st = 0;
    box.innerHTML = `<div class="lvp"><img src="${K.img(s.pic)}" alt=""><div class="shut a"></div><div class="shut b"></div></div><div class="lvt"><div class="lvh"></div><h2></h2><p class="say1"></p><div class="lvc"></div><div class="lvj">${["Right places?", "Right actions?", "Nobody moves?"].map((t, k) => `<button type="button" data-j="${k}">${ic("check")}<span>${t}</span><b>+1</b></button>`).join("")}</div><div class="lvs"></div></div>`;
    const V = box.querySelector(".lvp"), im = V.querySelector("img"), J = box.querySelectorAll("[data-j]"), ck = clock(box.querySelector(".lvc"), 20, () => { if (st < 2) set(r, st + 1); }); teams(box.querySelector(".lvs"));
    function set(a, b) { r = a; st = b; const R = s.rounds[r], t = r % SC.n, [x, y, w, h] = R.v, z = Math.min(596 / w, 566 / h);
      im.style.cssText = `width:979px;height:1300px;transform:translate(${(596 - w * z) / 2 - x * z}px,${(566 - h * z) / 2 - y * z}px) scale(${z});clip-path:inset(${y}px ${979 - x - w}px ${1300 - y - h}px ${x}px)`;
      box.querySelector(".lvh").innerHTML = badge(`Round ${r + 1} / ${n}`) + `<span class="tag2 t${t}">${TN[t]} team</span>`; V.classList.toggle("closed", st === 1);
      box.querySelector("h2").innerHTML = ["Look!", "Build it!", "Freeze!"][st]; box.querySelector(".say1").innerHTML = [`You need <b>${R.n}</b>. Where is each person? What are they doing?`, "Stand up! Make the same photo with your <b>bodies</b>.", "Other teams: be the judges! Look at the photo and check."][st];
      box.classList.toggle("judge", st === 2); J.forEach(b => b.classList.remove("ok")); ck.el.style.display = st < 2 ? "" : "none"; if (st === 0) ck.start(20); else if (st === 1) { ck.start(60); sfx("shutter"); } else { ck.stop(); sfx("bell"); } }
    on(box, "[data-j]", b => { const v = b.classList.toggle("ok"); score(r % SC.n, v ? 1 : -1); sfx(v ? "win" : "pop"); });
    return { enter() { set(0, 0); }, leave() { ck.stop(); }, next() { if (st < 2) { set(r, st + 1); return true; } if (r < n - 1) { set(r + 1, 0); return true; } return false; }, max() { set(0, 2); ck.stop(); } };
  };

  /* ================= AIRPORT POLICE: 3 vụ án, loại dần nghi phạm ================= */
  M.thief = (el, s) => {
    const box = el.querySelector(".game"), P = s.people, C = s.cases; let c = 0, n = 0, out = new Set(), won = false;
    box.innerHTML = `<div class="tph"><span class="ph1"></span><span class="grow"></span><span class="ph2"></span></div><div class="line"></div><div class="clue"><span class="det">${ic("search")}</span><p></p><span class="cb2"></span></div>`; teams(box.querySelector(".tph")); const G = box.querySelector(".line");
    let sus = []; const dead = () => new Set(C[c].clues.slice(0, n).flatMap(x => x[1])), todo = () => [...dead()].filter(p => !out.has(p));
    function clue(h, au) { const p = box.querySelector(".clue p"); p.innerHTML = h; box.querySelector(".cb2").innerHTML = spkBtn(au); pop(p, { from: "translateX(60px)" }); }
    function head() { box.querySelector(".ph1").innerHTML = badge(`Case ${c + 1} / ${C.length}`, n ? `Clue ${n} / 4` : "Who is it?"); box.querySelector(".ph2").innerHTML = won ? "" : n ? badge(`${5 - n}`, "points for a correct number now") : ""; }
    function deal(j) { c = j; n = 0; won = false; out = new Set(); sus = shuf(P); G.innerHTML = sus.map((p, k) => `<button type="button" class="su" data-p="${p}">${cimg(p)}<b>${k + 1}</b></button>`).join(""); G.querySelectorAll(".su").forEach((x, k) => pop(x, { from: "translateY(60px)", delay: k * 45 })); head(); clue(C[c].story, `x_case${c}_0`); }
    const S = p => G.querySelector(`[data-p="${p}"]`);
    function drop(p) { out.add(p); S(p).classList.add("out"); }
    function check() { if (n === 4 && !todo().length && !won) { won = true; setTimeout(() => { if (won) { S(C[c].who).classList.add("win"); clue(C[c].end, `x_case${c}_5`); head(); sfx("win"); } }, calm ? 0 : 650); } }
    on(G, ".su", b => { const p = b.dataset.p; if (won || out.has(p) || !n) return; if (dead().has(p)) { drop(p); sfx("fall"); check(); } else { sfx("wrong"); if (!calm) b.animate([{ transform: "translateX(-10px)" }, { transform: "translateX(10px)" }, { transform: "translateX(-8px)" }, { transform: "none" }], { duration: 320 }); } });
    return { enter(b) { deal(b ? C.length - 1 : 0); }, next() { K.stop(); if (won) { if (c < C.length - 1) { deal(c + 1); return true; } return false; } const t = todo(); if (t.length) { t.forEach((p, k) => setTimeout(() => S(p) && S(p).classList.add("out"), calm ? 0 : k * 110)); t.forEach(p => out.add(p)); sfx("fall"); check(); return true; } n++; head(); clue(C[c].clues[n - 1][0], `x_case${c}_${n}`); if (WA[`x_case${c}_${n}`]) K.wa(`x_case${c}_${n}`, box.querySelector(".clue .spk")); return true; }, max() { n = 2; head(); clue(C[c].clues[1][0], `x_case${c}_2`); todo().forEach(drop); }, word: () => `x_case${c}_${won ? 5 : n}`, _st: () => ({ c, n, won, left: P.filter(p => !out.has(p)) }) };
  };

  /* ================= SPELLING RELAY: đọc từng chữ, có nghỉ, có chậm ================= */
  M.spell = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; box.innerHTML = `<h2>${ic("a-large-small")}<span>${s.title || "Listen and write the name"}</span></h2><div class="spb"></div><div class="spk2"><button type="button" class="bigb" data-s="1">${ic("volume-2")} Listen</button><button type="button" class="bigb alt" data-s="0">${ic("turtle")} Slowly</button></div><p class="spt">Say a number to hear that letter again.</p><div class="foot"></div>`; const B = box.querySelector(".spb"); teams(box.querySelector(".foot")); let k = 0, op = false;
    const keys = () => [...s.items[k]].map(c => "x_let_" + c), T = () => B.querySelectorAll(".tiles b"), lit = i => T().forEach((x, j) => x.classList.toggle("lit1", j === i));
    const play = g => K.seq(keys(), g, lit);
    function show(j) { k = j; op = false; const w = s.items[j]; B.innerHTML = `${badge(`${s.lab || "Name"} ${j + 1} / ${n}`)}<div class="tiles">${[...w].map((c, i) => `<b data-i="${i}" style="--j:${i}"><i>${i + 1}</i><u>${c}</u></b>`).join("")}</div>`; }
    on(box, "[data-s]", b => play(+b.dataset.s ? 420 : 1700)); on(B, ".tiles b", b => K.seq([keys()[+b.dataset.i]], 0, i => { if (i < 0) lit(-1); else lit(+b.dataset.i); }));
    return { enter() { show(0); }, leave() { K.stop(); }, next() { if (!op) { op = true; B.querySelector(".tiles").classList.add("open"); sfx("win"); return true; } if (k < n - 1) { K.stop(); show(k + 1); return true; } return false; }, reveal() { B.querySelector(".tiles").classList.toggle("open"); }, key(x) { if (x === "p" || x === "P") { play(420); return true; } }, max() { B.querySelector(".tiles").classList.add("open"); } };
  };

  /* ================= TRANH XÉ: định nghĩa, 3 gợi ý, đáp án ================= */
  M.jigsaw = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length, CX = 6, CY = 5, N = CX * CY, W = 470, HH = 276; let k = 0, h = 0, op = false, ord = [];
    box.innerHTML = `<div class="jgl"><svg viewBox="-55 -112 580 500"></svg></div><div class="jgr"><p class="jgn"></p><p class="bdef"></p><ol class="jgh"></ol><div class="jgb">${[1, 2, 3].map(j => `<button type="button" class="bigb alt" data-h="${j}">${ic("lightbulb")} Hint ${j}</button>`).join("")}<button type="button" class="bigb" data-h="a">${ic("eye")} Show answer</button></div><div class="jga"></div></div><div class="foot"></div>`; teams(box.querySelector(".foot")); const V = box.querySelector("svg");
    const rnd = a => (Math.random() * 2 - 1) * a;
    function cut(img) { // xé thành 30 mảnh nhỏ, mép răng cưa khớp nhau
      const vx = [...Array(CX + 1)].map((_, i) => [...Array(CY + 1)].map((_, j) => [i * W / CX + (i % CX ? rnd(13) : 0), j * HH / CY + (j % CY ? rnd(10) : 0)])), E = {};
      const edge = (a, b, flat, id) => { if (!E[id]) { const p = []; for (let t = 0; t < 6; t++) { const u = t / 6; p.push([a[0] + (b[0] - a[0]) * u + (flat || !t ? 0 : rnd(4)), a[1] + (b[1] - a[1]) * u + (flat || !t ? 0 : rnd(4))]); } p.push(b); E[id] = p; } return E[id]; };
      let defs = "", g = ""; for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { const A = vx[i][j], B = vx[i + 1][j], C = vx[i + 1][j + 1], D = vx[i][j + 1], P = [...edge(A, B, !j, `h${i},${j}`), ...edge(B, C, i === CX - 1, `v${i + 1},${j}`), ...edge(D, C, j === CY - 1, `h${i},${j + 1}`).slice().reverse(), ...edge(A, D, !i, `v${i},${j}`).slice().reverse()], d = "M" + P.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L") + "Z", id = `jg${k}_${j * CX + i}`;
        defs += `<clipPath id="${id}"><path d="${d}"/></clipPath>`; g += `<g class="pc" data-n="${j * CX + i}"><path d="${d}" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><image href="${img}" x="-10" y="-8" width="490" height="379" clip-path="url(#${id})"/></g>`; }
      V.innerHTML = `<defs>${defs}</defs>${g}`; // rải khắp khung: không mảnh nào nằm gần chỗ cũ, xoay đủ mọi chiều, lớp trên lớp dưới cũng ngẫu nhiên
      const far = (m, q) => Math.abs(m % CX - q % CX) + Math.abs((m / CX | 0) - (q / CX | 0)) > 2; let slot; do slot = shuf([...Array(N).keys()]); while (slot.filter((q, m) => !far(m, q)).length > 3);
      const P = [...V.querySelectorAll(".pc")]; shuf([...P]).forEach(p => V.appendChild(p)); P.forEach((p, m) => { const q = slot[m], cx = (m % CX + .5) * W / CX, cy = ((m / CX | 0) + .5) * HH / CY, tx = -14 + (q % CX + .5) * 498 / CX + rnd(16), ty = -86 + ((q / CX | 0) + .5) * 448 / CY + rnd(16); p.style.transformOrigin = `${cx}px ${cy}px`; p.style.transform = `translate(${tx - cx}px,${ty - cy}px) rotate(${rnd(170)}deg)`; }); ord = shuf([...Array(N).keys()]); }
    const fix = m => ord.slice(0, m).forEach(j => { const p = V.querySelector(`[data-n="${j}"]`); p.style.transform = "none"; p.classList.add("ok"); });
    function show(j) { k = j; h = 0; op = false; const t = s.items[j]; cut(K.img(t.p)); box.querySelector(".jgn").innerHTML = badge(`Picture ${j + 1} / ${n}`); box.querySelector(".bdef").textContent = t.d; box.querySelector(".jgh").innerHTML = t.h.map(x => `<li>${x}</li>`).join(""); box.querySelector(".jga").innerHTML = `<b>${t.w}</b> ${spkBtn(t.a)}`; box.classList.remove("done"); box.querySelectorAll("[data-h]").forEach(b => b.classList.remove("used")); }
    function hint(j) { while (h < j) { h++; const b = box.querySelector(`[data-h="${h}"]`); b.classList.add("used"); const li = box.querySelectorAll(".jgh li")[h - 1]; li.classList.add("on"); pop(li, { from: "translateX(60px)" }); } fix(h * 6); sfx("flip"); }
    function ans() { op = true; fix(N); box.classList.add("done"); sfx("win"); }
    on(box, "[data-h]", b => b.dataset.h === "a" ? ans() : hint(+b.dataset.h));
    return { enter() { show(0); }, next() { if (op) { if (k < n - 1) { K.stop(); show(k + 1); return true; } return false; } if (h < 3) hint(h + 1); else ans(); return true; }, reveal() { ans(); }, word: () => op ? s.items[k].a : null, max() { hint(2); } };
  };

  /* ================= 4 GÓC LỚP: đoán bóng ================= */
  M.corners = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length, I = s.icons || ["bird", "waves", "mountain", "bone"]; box.innerHTML = s.zones.map((z, k) => `<div class="zn z${k}">${ic(I[k])}<b>${z}</b></div>`).join("") + `<div class="ctr"></div>`; const C = box.querySelector(".ctr"), Z = box.querySelectorAll(".zn"), hold = H(`<div class="ck3"></div>`); box.appendChild(hold); const ck = clock(hold, 8); let k = 0, op = false;
    function show(j) { k = j; op = false; Z.forEach(z => z.classList.remove("yes", "dim")); const w = s.items[j]; C.className = s.plain ? "ctr" : "ctr sha"; C.innerHTML = `<small>${j + 1} / ${n}</small><img src="${K.img(w[0])}" alt=""><p><i>What is it? Run!</i><b>${w[1]} ${spkBtn("tts:" + w[1])}</b></p>`; pop(C, { from: "scale(.2) rotate(20deg)" }); ck.start(8); }
    return { enter() { show(0); }, leave() { ck.stop(); }, next() { if (!op) { op = true; ck.stop(); C.classList.remove("sha"); Z.forEach((z, i) => z.classList.add(s.items[k][2].includes(i) ? "yes" : "dim")); sfx("win"); return true; } if (k < n - 1) { K.stop(); show(k + 1); return true; } return false; }, max() { ck.stop(); }, word: () => op ? "tts:" + s.items[k][1] : null };
  };

  /* ================= LEAD-IN: CHUYỆN GÌ SẮP XẢY RA? ================= */
  M.scenes = (el) => {
    const box = el.querySelector(".game");
    const S = [["She <u>is going to</u> fall!", "op2", `<svg class="a rock" viewBox="0 0 150 90"><path d="M6 86C2 60 20 34 44 30C56 8 92 6 104 28C130 32 148 58 144 86Z" fill="#8b98a5"/><path d="M44 30C56 8 92 6 104 28C96 44 60 48 44 30Z" fill="#a9b5c0"/></svg><div class="a bike">${cimg("cycle")}</div><b class="a popt">Ouch!</b>`],
    ["The balloon <u>is going to</u> pop!", "wld2", `<div class="a girl h">${cimg("happy")}</div><div class="a girl v">${cimg("very_surprised")}</div><svg class="a bal" viewBox="-110 -130 220 280"><path d="M0 118Q14 130 0 150" stroke="#587089" stroke-width="5" fill="none"/><ellipse rx="98" ry="116" fill="#e0401f"/><path d="M-14 118L14 118L0 100Z" fill="#b3261e"/><ellipse cx="-36" cy="-46" rx="16" ry="30" fill="#fff" opacity=".45" transform="rotate(24 -36 -46)"/></svg><b class="a popt">POP!</b>`],
    ["He <u>is going to</u> eat a huge sandwich!", "", `<div class="a win3"></div><div class="a floor"></div><div class="a boy h">${cimg("hungry")}</div><div class="a boy v">${cimg("huge_sandwiches")}</div><div class="a food">${cimg("sandwiches")}</div>`],
    ["They <u>are going to</u> miss the train!", "op1", `<div class="a trn">${cimg("train")}</div><div class="a run1">${cimg("heavy_suitcase")}</div><div class="a run2">${cimg("hops")}</div><div class="a gate">Train leaves at 9:00 · Now it's 8:59!</div>`]];
    box.innerHTML = `<div class="scn"></div><div class="clue"><span class="det">${ic("circle-question-mark")}</span><p></p><span class="cb2"></span></div>`; let k = 0, st = 0; const F = box.querySelector(".scn"), c = box.querySelector(".clue");
    const say = (h, au) => { c.querySelector("p").innerHTML = h; c.querySelector(".cb2").innerHTML = spkBtn(au); pop(c); };
    function set(n, z) { k = n; st = z; if (z === 0) { F.className = "scn s" + n; F.style.backgroundImage = S[n][1] ? `url(${K.img(S[n][1])})` : ""; F.innerHTML = S[n][2] + `<span class="pz">${ic("pause")} ${n + 1} / 4</span>`; void F.offsetWidth; F.classList.add("go1"); say("What <b>is going to</b> happen?", "x_scn_0"); } if (z === 1) say(S[n][0], "x_scn_" + (n + 1)); if (z === 2) { F.classList.add("go2"); sfx(["fall", "boom", "win", "whoosh"][n]); } }
    return { enter() { set(0, 0); }, leave() { F.innerHTML = ""; }, next() { K.stop(); if (st < 2) { set(k, st + 1); return true; } if (k < 3) { set(k + 1, 0); return true; } return false; }, max() { set(0, 1); }, word: () => "x_scn_" + (st ? k + 1 : 0), _set: set };
  };

  /* ================= CÔNG THỨC BE GOING TO: ảnh + câu, rồi công thức chung ================= */
  M.going = (el, s) => {
    const box = el.querySelector(".game"), b = (c, t, u) => `<span class="fb ${c}"><b>${t}</b>${u ? `<small>${u}</small>` : ""}</span>`, pl = `<i class="pls">+</i>`;
    box.innerHTML = `<div class="gex">${s.ex.map(x => `<div class="gx" data-k><div>${cimg(x[0])}</div><p>${x[1]}</p></div>`).join("")}</div><div class="gfs">
      <div class="gf" data-k><i class="sg">+</i>${b("su", "Subject", "I, you, we, they, he, she, it")}${pl}${b("be", "to be", "am / is / are")}${pl}${b("gt", "going to")}${pl}${b("vb", "Verb-inf", "eat, buy, go…")}</div>
      <div class="gf ng" data-k><i class="sg">−</i>${b("su", "Subject")}${pl}${b("be", "am / is / are")}${pl}${b("nt", "not")}${pl}${b("gt", "going to")}${pl}${b("vb", "Verb-inf")}<p>He <u>isn't going to</u> come.</p></div>
      <div class="gf qs" data-k><i class="sg">?</i>${b("wh", "(Where)")}${pl}${b("be", "am / is / are")}${pl}${b("su", "Subject")}${pl}${b("gt", "going to")}${pl}${b("vb", "Verb-inf")}<p>Where <u>are</u> we <u>going to</u> go?</p></div></div>`;
    const X = box.querySelectorAll("[data-k]"); let k = 0; const paint = () => X.forEach((x, j) => x.classList.toggle("on", j < k));
    return { enter(v) { k = v ? X.length : 1; paint(); }, next() { if (k < X.length) { k++; paint(); if (k > 4) sfx("pop"); return true; } return false; }, reveal() { k = X.length; paint(); }, max() { k = X.length; paint(); } };
  };

  /* ================= PHÂN LOẠI TỪ: từng từ bay vào cột của nó ================= */
  M.cols = (el, s) => {
    const box = el.querySelector(".game"), W = s.words, n = W.length; let k = 0;
    box.innerHTML = `<h2>${ic("layers")}<span>${s.title}</span></h2><div class="wbk">${W.map((w, i) => `<span data-w="${i}">${w[0]}</span>`).join("")}</div><div class="cls" style="--n:${s.heads.length}">${s.heads.map((h, j) => `<div class="cl c${j}"><h3>${ic(h[1])}<span>${h[0]}</span></h3><ul>${W.map((w, i) => w[1] === j ? `<li data-l="${i}">${w[0]}</li>` : "").join("")}</ul></div>`).join("")}</div>`;
    const paint = fly => { W.forEach((w, i) => { const a = box.querySelector(`[data-w="${i}"]`), b = box.querySelector(`[data-l="${i}"]`); a.classList.toggle("cur", i === k); a.classList.toggle("gone", i < k); b.classList.toggle("on", i < k); if (fly && i === k - 1 && !calm) { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), z = box.getBoundingClientRect().width / 1184; b.animate([{ transform: `translate(${(p.left - q.left) / z}px,${(p.top - q.top) / z}px) scale(1.1)` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.34,1.2,.5,1)" }); } }); };
    return { enter(b) { k = b ? n : 0; paint(); }, next() { if (k < n) { k++; paint(true); sfx("pop"); return true; } return false; }, reveal() { k = n; paint(); }, max() { k = n; paint(); } };
  };

  /* ================= BÀI ĐỌC TRÊN ĐỀ: phóng to từng câu, gạch chân, đáp án đỏ =================
     panes: các khung nhìn vào trang đề · items: từng câu · st: từng lần Enter
     mark: {p: khung, t: u gạch chân xanh | a gạch chân đỏ (đáp án) | h tô vàng | r khoanh | w chữ đỏ viết vào chỗ trống | t dấu tick} */
  M.exam = (el, s) => {
    const box = el.querySelector(".game"), N = s.items.length, at = (b, i) => `style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px"`, SZ = {};
    let k = 0, j = 0, fr = new Set();
    const svg = m => m.t === "k" ? m.b.map(b => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="#fff"/>`).join("") : m.t === "w" ? `<text class="xw" x="${m.x}" y="${m.y}" font-size="${m.z || 30}">${m.s}</text>` : m.t === "t" ? `<path class="xt" pathLength="1" d="M${m.x - 20} ${m.y}L${m.x - 4} ${m.y + 18}L${m.x + 28} ${m.y - 30}"/>` : m.t === "r" ? (b => `<ellipse class="xr" pathLength="1" cx="${b[0] + b[2] / 2}" cy="${b[1] + b[3] / 2}" rx="${b[2] / 2 + 12}" ry="${b[3] / 2 + 9}"/>`)(m.b[0]) : m.b.map(b => m.t === "h" ? `<rect class="xh" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="6"/>` : `${m.t === "a" ? `<rect class="xb" x="${b[0] - 3}" y="${b[1] - 3}" width="${b[2] + 6}" height="${b[3] + 6}" rx="5"/>` : ""}<path class="x${m.t}" pathLength="1" d="M${b[0]} ${b[1] + b[3] + 5}L${b[0] + b[2]} ${b[1] + b[3] + 4}"/>`).join("");
    const vw = (it, p) => { const v = it.v[p]; return typeof v[0] === "string" ? v : [s.panes[p].pg, ...v]; };
    const pages = s.panes.map((P, p) => [...new Set(s.items.map(it => vw(it, p)[0]))]);
    box.innerHTML = (s.bank ? `<div class="wbk bk2" ${at(s.bbox || [0, 0, 1184, 96])}>${s.bank.map(w => `<span data-w="${w}">${w}</span>`).join("")}</div>` : "") + s.panes.map((P, p) => `<div class="xv" ${at(P.box)}>${pages[p].map(g => { const [W, HH] = s.size[g]; return `<div class="xp" data-pg="${g}" style="width:${W}px;height:${HH}px"><img src="${K.img(g)}" alt=""><svg viewBox="0 0 ${W} ${HH}">${s.items.map((it, i) => vw(it, p)[0] !== g ? "" : [{ m: it.base || [] }, ...it.st].map((t, n) => (t.m || []).filter(m => (m.p || 0) === p).map(m => `<g data-i="${i}" data-s="${n}"${m.keep ? " data-keep" : ""}>${svg(m)}</g>`).join("")).join("")).join("")}</svg>${s.items.map((it, i) => (it.hot || []).map((h, n) => `<button type="button" class="hot" data-hi="${i}" data-hn="${n + 1}" style="left:${h[0]}px;top:${h[1]}px" aria-label="Đáp án ${n + 1}">${n + 1}</button>`).join("")).join("")}</div>`; }).join("")}</div>`).join("") +
      (s.panel ? `<div class="xs ${s.pcls || ""}" ${at(s.panel)}>${s.items.map((it, i) => `<div class="xi" data-i="${i}">${it.q || ""}${it.st.map((t, n) => t.h ? `<div class="xq" data-s="${n + 1}">${t.h}</div>` : "").join("")}</div>`).join("")}</div>` : "") + (N > 1 ? `<div class="dots xd">${s.items.map((it, i) => `<button type="button" data-k="${i}">${it.n || i + 1}</button>`).join("")}</div>` : "");
    const it = () => s.items[k], shown = n => it().free ? fr.has(n) : n <= j;
    function paint() {
      s.panes.forEach((P, p) => { const [g, x, y, w, h] = vw((shown(it().st.length) && it().v2) ? { v: it().v2 } : it(), p), z = Math.min(P.box[2] / w, P.box[3] / h), V = box.querySelectorAll(".xv")[p]; V.querySelectorAll(".xp").forEach(e => { const c = e.dataset.pg === g; e.classList.toggle("cur", c); if (c) e.style.transform = `translate(${(P.box[2] - w * z) / 2 - x * z}px,${(P.box[3] - h * z) / 2 - y * z}px) scale(${z})`; }); });
      box.querySelectorAll("svg g[data-i]").forEach(g => { const i = +g.dataset.i, n = +g.dataset.s; g.classList.toggle("on", (i === k && (n === 0 || shown(n))) || (i < k && g.dataset.keep != null)); });
      box.querySelectorAll(".xi").forEach((x, i) => { x.classList.toggle("cur", i === k); if (i === k) x.querySelectorAll(".xq").forEach(q => q.classList.toggle("on", shown(+q.dataset.s))); });
      box.querySelectorAll(".xd button").forEach((b, i) => { b.classList.toggle("cur", i === k); b.classList.toggle("done", i < k || (i === k && j >= it().st.length)); });
      box.querySelectorAll(".hot").forEach(b => b.classList.toggle("ok", fr.has(+b.dataset.hn)));
      let pick = null; const x = new Set(), used = new Set(), keep = new Set(); s.items.forEach((q, i) => q.st.forEach((t, n) => { const v = i < k || (i === k && shown(n + 1)); if (!v) return; if (t.pick) { if (i === k) pick = t.pick; else used.add(t.pick); } if (i === k && t.cross) t.cross.forEach(w => x.add(w)); if (i === k && t.ring) t.ring.forEach(w => keep.add(w)); }));
      box.querySelectorAll(".bk2 [data-w]").forEach(b => { const w = b.dataset.w; b.classList.toggle("pick", w === pick); b.classList.toggle("crs", x.has(w)); b.classList.toggle("used", used.has(w) && w !== pick); b.classList.toggle("rg", keep.has(w) && w !== pick); });
      const o = box.querySelector(".xi.cur .opt3"), a = it().st.findIndex(t => t.opt != null); if (o) o.querySelectorAll("span").forEach((e, n) => { const v = a >= 0 && shown(a + 1); e.classList.toggle("yes", v && n === it().st[a].opt); e.classList.toggle("dim", v && n !== it().st[a].opt); });
    }
    const say1 = t => { if (t && (t.pick || t.opt != null || t.ok)) sfx("win"); else sfx("pop"); };
    on(box, ".xd button", b => { K.stop(); k = +b.dataset.k; j = 0; fr.clear(); paint(); }); on(box, ".hot", b => { const n = +b.dataset.hn; fr.has(n) ? fr.delete(n) : (fr.add(n), sfx("win")); paint(); });
    return { enter(b) { k = b ? N - 1 : 0; fr.clear(); j = b ? it().st.length : 0; paint(); }, next() { if (it().free) { const n = it().st.findIndex((t, i) => !fr.has(i + 1)); if (n >= 0) { fr.add(n + 1); say1(it().st[n]); paint(); return true; } } else if (j < it().st.length) { say1(it().st[j]); j++; paint(); return true; } if (k < N - 1) { K.stop(); k++; j = 0; fr.clear(); paint(); return true; } return false; }, reveal() { const L = it().st.length; if (it().free) { const f = fr.size >= L; fr.clear(); if (!f) it().st.forEach((t, i) => fr.add(i + 1)); } else j = j >= L ? 0 : L; paint(); }, max(i) { if (i != null) k = Math.min(i, N - 1); j = it().st.length; it().st.forEach((t, i) => fr.add(i + 1)); paint(); }, _n: N };
  };

  /* ================= VIẾT: câu hỏi → động từ → câu trả lời ================= */
  M.wr = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; let k = 0;
    box.innerHTML = `<figure class="wrp"><img src="${K.img(s.pic)}" alt=""></figure><div class="wrq">${s.items.map((x, i) => `<div class="wi" data-i="${i}"><p class="wq1"><b class="n">${s.from + i}</b><span>${x.q}</span></p><p class="wv">${ic("lightbulb")} ${x.v}</p><p class="wa">${x.a}</p></div>`).join("")}</div>`;
    const X = box.querySelectorAll(".wi"), paint = () => X.forEach((x, i) => { const v = k - i * 3; x.classList.toggle("s1", v > 0); x.classList.toggle("s2", v > 1); x.classList.toggle("s3", v > 2); x.classList.toggle("old", v > 3); });
    return { enter(b) { k = b ? n * 3 : 1; paint(); }, next() { if (k < n * 3) { k++; paint(); sfx(k % 3 ? "pop" : "win"); return true; } return false; }, reveal() { k = Math.ceil(k / 3) * 3; paint(); }, max() { k = n * 3; paint(); } };
  };
  /* ghép câu thành đoạn văn */
  M.para = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; let k = 0;
    box.innerHTML = `<div class="nb"><div class="nbh"><h2>${s.title || "Our story"}</h2><span>${s.links.map(w => `<b class="lk">${w}</b>`).join(" ")}</span></div><p class="pgr">${s.items.map((x, i) => `<span data-i="${i}">${x} </span>`).join("")}</p></div>`;
    const X = box.querySelectorAll("[data-i]"), paint = () => X.forEach((x, i) => { x.classList.toggle("on", i < k); x.classList.toggle("cur", i === k - 1); });
    return { enter(b) { k = b ? n : 0; paint(); }, next() { if (k < n) { k++; paint(); sfx("pop"); return true; } return false; }, reveal() { k = n; paint(); }, max() { k = n; paint(); } };
  };

  /* ================= NÓI 1: hai tranh song song ================= */
  M.ftd = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; let k = 0, op = false;
    const pic = (g, W, HH, side) => `<div class="fp"><div class="fpi"><img src="${K.img(g)}" alt=""><svg viewBox="0 0 ${W} ${HH}">${s.items.map((x, i) => { const r = x[side]; return `<g class="ink ring ${side ? "me" : ""}" data-i="${i}"><ellipse class="halo" pathLength="1" cx="${r[0]}" cy="${r[1]}" rx="${r[2]}" ry="${r[3]}"/><ellipse pathLength="1" cx="${r[0]}" cy="${r[1]}" rx="${r[2]}" ry="${r[3]}"/></g>`; }).join("")}</svg></div><b class="flb">${side ? "Your picture" : "Examiner's picture"}</b></div>`;
    box.innerHTML = `<div class="fpp">${pic(s.ex || "sp_ftd_ex", ...(s.exs || [1088, 771]), 0)}${pic(s.cand || "sp_ftd_cand", ...(s.cas || [1067, 753]), 1)}</div><div class="fts"><div class="bub ex"><span class="bh"></span><p></p></div><div class="bub me"><span class="bh">Student</span><p></p></div></div><div class="dots xd">${s.items.map((x, i) => `<button type="button" data-k="${i}">${x[4] || i}</button>`).join("")}</div>`;
    const L = box.querySelectorAll(".fp")[0].querySelectorAll("g"), R = box.querySelectorAll(".fp")[1].querySelectorAll("g"), B = box.querySelectorAll(".bub");
    function paint() { L.forEach((g, i) => g.classList.toggle("on", i === k)); R.forEach((g, i) => g.classList.toggle("on", i === k && op)); B[0].querySelector(".bh").innerHTML = `Examiner ${spkBtn(s.items[k][5] || "x_ftd_" + k)}`; B[0].querySelector("p").innerHTML = s.items[k][2]; B[1].classList.toggle("wt", !op); B[1].querySelector("p").innerHTML = op ? s.items[k][3] : "In my picture, …"; box.querySelectorAll(".xd button").forEach((b, i) => { b.classList.toggle("cur", i === k); b.classList.toggle("done", i < k || (i === k && op)); }); }
    on(box, ".xd button", b => { K.stop(); k = +b.dataset.k; op = false; paint(); });
    return { enter(b) { k = b ? n - 1 : 0; op = !!b; paint(); }, next() { if (!op) { op = true; paint(); pop(B[1]); sfx("win"); return true; } if (k < n - 1) { K.stop(); k++; op = false; paint(); pop(B[0], { from: "translateX(-60px)" }); return true; } return false; }, reveal() { op = !op; paint(); }, word: () => "x_ftd_" + k, max(i) { if (i != null) k = Math.min(i, n - 1); op = true; paint(); }, _n: n };
  };

  /* ================= NÓI 2: đặt câu hỏi ================= */
  M.qmake = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length; let k = 0, j = 0;
    box.innerHTML = `<div class="qmh"><h2>${ic("message-circle-question-mark")}<span>${s.title}</span></h2></div><div class="qmc"></div><div class="dots xd">${s.items.map((x, i) => `<button type="button" data-k="${i}">${i + 1}</button>`).join("")}</div>`; const C = box.querySelector(".qmc");
    const tok = q => q.map(([c, t]) => `<span class="fb ${c}"><b>${t}</b></span>`).join("");
    function show(i, z) { k = i; j = z || 0; const x = s.items[k]; C.innerHTML = `<div class="qcd">${x.card}</div><div class="qmt" data-s="1">${ic("lightbulb")} <span>${x.tip}</span></div><div class="qmq" data-s="2">${tok(x.q)}${x.au ? spkBtn(x.au) : ""}</div>${x.a ? `<div class="qma" data-s="3">${x.a}</div>` : ""}`; paint(); pop(C.firstElementChild, { from: "rotate(-6deg) scale(.8)" }); }
    const mx = () => s.items[k].a ? 3 : 2, paint = () => { C.querySelectorAll("[data-s]").forEach(e => e.classList.toggle("on", +e.dataset.s <= j)); box.querySelectorAll(".xd button").forEach((b, i) => { b.classList.toggle("cur", i === k); b.classList.toggle("done", i < k); }); };
    on(box, ".xd button", b => { K.stop(); show(+b.dataset.k); });
    return { enter(b) { show(b ? n - 1 : 0, b ? 3 : 0); }, next() { if (j < mx()) { j++; paint(); sfx(j === 2 ? "win" : "pop"); return true; } if (k < n - 1) { K.stop(); show(k + 1); return true; } return false; }, reveal() { j = j < mx() ? mx() : 0; paint(); }, max() { j = mx(); paint(); }, word: () => s.items[k].au };
  };

  /* ================= NÓI 4: vòng xoay 10 câu ================= */
  M.spin = (el, s) => {
    const box = el.querySelector(".game"), n = s.items.length, col = ["#e0533a", "#f2a33a", "#ffc94d", "#7dba6c", "#2f9c95", "#3f86b6", "#5ba6d3", "#cb3f5c", "#f08a5d", "#1f8057"], A = 360 / n; let rot = 0, cur = -1, used = new Set(), busy = 0, op = false;
    const P = a => [Math.sin(a * Math.PI / 180) * 240, -Math.cos(a * Math.PI / 180) * 240].map(v => v.toFixed(1)).join(" ");
    box.innerHTML = `<div class="spw"><svg viewBox="-260 -270 520 530"><g class="rt">${s.items.map((x, i) => `<g data-i="${i}"><path d="M0 0L${P(i * A - A / 2)}A240 240 0 0 1 ${P(i * A + A / 2)}Z" fill="${col[i % 10]}" stroke="#fff" stroke-width="5"/><text transform="rotate(${i * A}) translate(0 -178)">${i + 1}</text></g>`).join("")}</g><circle r="62" fill="#fffdf8" stroke="#143a5e" stroke-width="6"/><path d="M-24 -266H24L0 -218Z" fill="#143a5e" stroke="#fff" stroke-width="5"/></svg><button type="button" class="spb2">SPIN</button></div><div class="spr"><div class="spc"><div class="cin"><div class="cf"><p class="q0"></p></div><div class="cb"><small>Sample answer</small><p class="a0"></p><span class="s0"></span></div></div></div><div class="spa"><button type="button" class="bigb" data-x="flip">${ic("eye")} Sample answer</button><button type="button" class="bigb alt" data-x="spin">${ic("refresh-cw")} Next question</button></div><p class="spn"></p></div>`;
    const G = box.querySelector(".rt"), C = box.querySelector(".spc"), left = () => [...Array(n).keys()].filter(i => !used.has(i));
    const info = () => { box.querySelector(".spn").textContent = `${used.size} / ${n} questions`; G.querySelectorAll("g").forEach(g => g.classList.toggle("used", used.has(+g.dataset.i) && +g.dataset.i !== cur)); };
    const put = i => { cur = i; used.add(i); C.classList.remove("open"); op = false; box.querySelector(".q0").innerHTML = `<b class="n">${i + 1}</b>${s.items[i][0]} ${spkBtn("x_sp4_" + i)}`; box.querySelector(".a0").innerHTML = s.items[i][1]; box.classList.add("has"); info(); };
    function spin(force) { if (busy) return; K.stop(); let L = left(); if (!L.length) { used.clear(); L = left(); } const i = force != null ? force : L[Math.floor(Math.random() * L.length)], to = rot - (rot % 360) - 360 * 5 - i * A, o = rot; rot = to; box.classList.remove("has"); C.classList.remove("open"); G.style.transform = `rotate(${to}deg)`; if (calm) return put(i); busy = 1; let last = 0; const D = 2600, a = G.animate([{ transform: `rotate(${o}deg)` }, { transform: `rotate(${to}deg)` }], { duration: D, easing: "cubic-bezier(.12,.72,.12,1)" }); const t = setInterval(() => sfx("tick"), 150); setTimeout(() => clearInterval(t), 1300); const fin = () => { if (!busy) return; busy = 0; clearInterval(t); put(i); sfx("win"); pop(C, { from: "scale(.5) rotate(-6deg)" }); }; a.onfinish = fin; box._fin = () => { a.cancel(); fin(); }; }
    const flip = () => { if (cur < 0 || busy) return; op = !op; C.classList.toggle("open", op); sfx("flip"); };
    on(box, ".spb2", () => spin()); on(box, "[data-x]", b => b.dataset.x === "flip" ? flip() : spin()); on(box, ".spc", flip);
    return { enter() { used.clear(); cur = -1; busy = 0; op = false; box.classList.remove("has"); C.classList.remove("open"); info(); }, leave() { if (box._fin && busy) box._fin(); }, next() { if (busy) { box._fin(); return true; } if (cur < 0) { spin(); return true; } if (!op) { flip(); return true; } if (left().length) { spin(); return true; } return false; }, reveal: flip, word: () => cur >= 0 ? "x_sp4_" + cur : null, max() { put(3); flip(); } };
  };
  M.rules = (el, s) => {
    const box = el.querySelector(".game"), n = s.rows.length; let k = 0;
    box.innerHTML = `<h2>${ic("lightbulb")}<span>${s.title}</span></h2><div class="rls">${s.rows.map(r => `<div class="rl"><b class="rk">${r[0]}</b>${ic("arrow-right")}<div class="rq">${r[1].map(([c, t]) => `<span class="fb ${c}"><b>${t}</b></span>`).join("")}</div><p>${r[2]}</p></div>`).join("")}</div>`;
    const X = box.querySelectorAll(".rl"), paint = () => X.forEach((x, i) => { x.classList.toggle("e", k > i * 2); x.classList.toggle("f", k > i * 2 + 1); });
    return { enter(b) { k = b ? n * 2 : 1; paint(); }, next() { if (k < n * 2) { k++; paint(); sfx("pop"); return true; } return false; }, reveal() { k = n * 2; paint(); }, max() { k = n * 2; paint(); } };
  };
  M.__K = { H, shuf, pop, on, raf, teams, score, clock, reveal, close, wcard, spkBtn, SC, saveT, TN };
  return M;
};
