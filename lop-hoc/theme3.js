/* Test 3 · hiệu ứng 3D chiều sâu, Morph giữa các slide, thẻ nhập ảnh của cô */
(function () {
  const $ = id => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = $("stage"), host = $("slides");
  const img = n => (window.__IMG || {})["img/" + n + ".jpg"] || "";

  /* ---------- nhân vật thay máy bay ---------- */
  document.querySelectorAll("#sweep .pl, #trail .pl").forEach(p => { const im = document.createElement("img"); im.className = p.getAttribute("class"); im.src = img("c_lantern"); im.alt = ""; p.replaceWith(im); });

  /* ---------- 3D: các lớp cảnh lệch theo chuột, mở cảnh từng lớp ---------- */
  let mx = 0, my = 0;
  stage.addEventListener("mousemove", e => { const b = stage.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5; tilt(); });
  function tilt() { if (calm) return; const s = host.querySelector(".slide.on .scene3"); if (!s) return;
    s.querySelectorAll(".ly").forEach(l => { const z = +l.dataset.z; l.style.transform = `translate3d(${-mx * z * 14}px,${-my * z * 6}px,${z * 10}px)`; });
    const c = host.querySelector(".slide.on .ocard3,.slide.on .ctext"); if (c) c.style.transform = `rotateY(${mx * 8}deg) rotateX(${-my * 6}deg)`; }
  function build(el) { if (calm) return; const L = el.querySelectorAll(".scene3 .ly");
    L.forEach((l, k) => { const z = +l.dataset.z; l.animate([{ transform: `translate3d(0,${120 + z * 60}px,${-200 + z * 30}px) rotateX(${18 - z * 2}deg)`, opacity: z ? 0 : 1 }, { transform: "translate3d(0,0,0)", opacity: 1 }], { duration: 1100 + z * 120, delay: z * 110, easing: "cubic-bezier(.2,1,.3,1)", fill: "backwards" }); });
    el.querySelectorAll(".omascot,.kids").forEach(m => m.animate([{ transform: "translateY(260px) scale(.6) rotate(-10deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 1000, delay: 700, easing: "cubic-bezier(.34,1.4,.5,1)", fill: "backwards" }));
    el.querySelectorAll(".ocard3").forEach(c => c.animate([{ transform: "perspective(900px) rotateY(-70deg) translateX(-200px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 950, delay: 250, easing: "cubic-bezier(.2,1.2,.4,1)", fill: "backwards" }));
    el.querySelectorAll(".ocard3 li").forEach((x, n) => x.animate([{ opacity: 0, transform: "translateX(-30px)" }, { opacity: 1, transform: "none" }], { duration: 400, delay: 900 + n * 110, easing: "ease-out", fill: "backwards" }));
    el.querySelectorAll(".chips4 span").forEach((x, n) => x.animate([{ opacity: 0, transform: "translateY(50px) rotateX(60deg)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: 1500 + n * 120, easing: "cubic-bezier(.34,1.4,.5,1)", fill: "backwards" }));
  }

  /* ---------- MORPH: cùng data-morph ở hai slide liền nhau thì bay và co giãn sang chỗ mới ---------- */
  let last = null;
  const rect = n => { const a = n.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = s.width / 1280; return { x: (a.left - s.left) / k, y: (a.top - s.top) / k, w: a.width / k, h: a.height / k }; };
  function morph(from, to) { if (calm || !from) return;
    to.querySelectorAll("[data-morph]").forEach(b => { const a = from.querySelector(`[data-morph="${b.dataset.morph}"]`); if (!a) return; const p = rect(a), r = rect(b); if (!p.w || !r.w) return;
      b.animate([{ transformOrigin: "0 0", transform: `translate(${p.x - r.x}px,${p.y - r.y}px) scale(${p.w / r.w},${p.h / r.h})`, opacity: .9 }, { transformOrigin: "0 0", transform: "none", opacity: 1 }], { duration: 750, easing: "cubic-bezier(.3,1.1,.35,1)" }); });
  }
  new MutationObserver(() => { const on = host.querySelector(".slide.on"); if (!on || on === last) return; const prev = last; last = on;
    const pr = prev && prev.isConnected ? prev : null;
    if (pr) { const keep = pr.style.display; pr.style.display = "block"; morph(pr, on); pr.style.display = keep; } else morph(null, on);
    if (on.querySelector(".scene3")) { build(on); tilt(); }
  }).observe(host, { subtree: true, attributes: true, attributeFilter: ["class"] });

  /* ---------- thẻ nhập ảnh của cô (bấm phím I hoặc nút Ảnh) ---------- */
  const SLOTS = [
    ["Ảnh 1: từ vựng Part 1 + 2 (6 cột × 3 hàng)", 6, 3, ["g1_1", "g1_2", "g1_3", "g1_4", "g1_5", "g1_6", "g1_7", "g1_8", "g1_9", "g2_1", "g2_2", "g2_3", "g2_4", "g2_5", "g2_6", "g2_7", "g2_8", "g2_9"]],
    ["Ảnh 2: từ vựng Part 3 + 4 (6 cột × 3 hàng)", 6, 3, ["g3_1", "g3_2", "g3_3", "g3_4", "g3_5", "g3_6", "g3_7", "g3_8", "g3_9", "g4_1", "g4_2", "g4_3", "g4_4", "g4_5", "g4_6", "g4_7", "g4_8", "g4_9"]],
    ["Ảnh 3: từ vựng Part 5 (3 cột × 3 hàng)", 3, 3, ["g5_1", "g5_2", "g5_3", "g5_4", "g5_5", "g5_6", "g5_7", "g5_8", "g5_9"]]];
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open("f2t3-img", 1); r.onupgradeneeded = () => r.result.createObjectStore("v"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function put(map) { const db = await DB(); await new Promise(ok => { const tx = db.transaction("v", "readwrite"); Object.entries(map).forEach(([k, b]) => tx.objectStore("v").put(b, k)); tx.oncomplete = ok; }); }
  async function wipe() { const db = await DB(); await new Promise(ok => { const tx = db.transaction("v", "readwrite"); tx.objectStore("v").clear(); tx.oncomplete = ok; }); }
  function slice(file, C, R, keys) { return new Promise(ok => { const im = new Image(); im.onload = () => {
    const W = im.naturalWidth, Hh = im.naturalHeight, cv = document.createElement("canvas"), out = {}; let left = keys.length;
    const bg = (() => { const c = document.createElement("canvas"); c.width = c.height = 1; const g = c.getContext("2d"); g.drawImage(im, 2, 2, 1, 1, 0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data; })();
    keys.forEach((k, j) => { const cx = j % C, cy = Math.floor(j / C), x0 = Math.round(cx * W / C), y0 = Math.round(cy * Hh / R), w = Math.round(W / C), h = Math.round(Hh / R);
      const t = document.createElement("canvas"); t.width = w; t.height = h; const g = t.getContext("2d"); g.drawImage(im, x0, y0, w, h, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const i = (y * w + x) * 4; if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 60 && Math.min(d[i], d[i + 1], d[i + 2]) < 238) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > e) e = y; } }
      if (c <= a) { a = 0; b = 0; c = w - 1; e = h - 1; } const pad = 10, s = Math.max(c - a, e - b) + pad * 2, cxm = (a + c) / 2, cym = (b + e) / 2; cv.width = cv.height = 512; const G = cv.getContext("2d"); G.fillStyle = `rgb(${bg[0]},${bg[1]},${bg[2]})`; G.fillRect(0, 0, 512, 512);
      G.drawImage(t, cxm - s / 2, cym - s / 2, s, s, 0, 0, 512, 512); cv.toBlob(bl => { out[k] = bl; if (!--left) ok(out); }, "image/webp", .9); }); }; im.src = URL.createObjectURL(file); }); }
  const box = document.createElement("div"); box.id = "imgIn";
  box.innerHTML = `<button type="button" class="x3" aria-label="Đóng">✖</button><h2>Thay hình từ vựng bằng ảnh của cô</h2><p>Chọn ảnh đã tạo theo prompt. Máy tự cắt từng ô theo đúng thứ tự trong prompt, lưu trong trình duyệt này, rồi tải lại slide.</p><div class="row3">${SLOTS.map((s, j) => `<label><b>${s[0]}</b><input type="file" accept="image/*" data-j="${j}"></label>`).join("")}</div><button type="button" class="bigb" id="imgWipe">Xoá ảnh đã thay, dùng lại ảnh gốc</button><p class="st3" id="imgSt"></p>`;
  stage.appendChild(box);
  box.querySelector(".x3").onclick = () => box.classList.remove("on");
  box.querySelectorAll("input").forEach(inp => inp.onchange = async () => { const s = SLOTS[+inp.dataset.j], f = inp.files[0]; if (!f) return; $("imgSt").textContent = "Đang cắt ảnh…"; const m = await slice(f, s[1], s[2], s[3]); await put(m); $("imgSt").textContent = "Đã lưu " + Object.keys(m).length + " hình. Đang tải lại…"; setTimeout(() => location.reload(), 700); });
  $("imgWipe").onclick = async () => { await wipe(); $("imgSt").textContent = "Đã xoá. Đang tải lại…"; setTimeout(() => location.reload(), 600); };
  const bar = $("bar"); if (bar) { const b = document.createElement("button"); b.type = "button"; b.textContent = "🖼 Ảnh (I)"; b.onclick = () => box.classList.toggle("on"); bar.insertBefore(b, bar.querySelector(".sp")); }
  document.addEventListener("keydown", e => { if ((e.key === "i" || e.key === "I") && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { const on = host.querySelector(".slide.on .g-lantern"); if (on) return; e.stopPropagation(); box.classList.toggle("on"); } }, true);
})();
/* phần đêm (Speaking): chép số phần lên body để đổi màu chữ tiêu đề */
(() => { const w = document.getElementById("world"); if (!w) return; const up = () => { document.body.dataset.sec = w.dataset.sec || ""; }; new MutationObserver(up).observe(w, { attributes: true, attributeFilter: ["data-sec"] }); up(); })();
/* Writing: thanh 6 bước ở góc trên */
(() => { const ST = ["Look", "Ask", "Build", "Join", "Write", "Check"]; (window.SLIDES || []).forEach((s, i) => { if (!s.wstep) return; const el = document.querySelector(`.slide[data-i="${i}"]`); if (!el || el.querySelector(".wstep3")) return; const b = document.createElement("div"); b.className = "wstep3"; b.innerHTML = ST.map((t, j) => `<span class="${j + 1 === s.wstep ? "cur" : j + 1 < s.wstep ? "done" : ""}">${j + 1} ${t}</span>`).join(""); el.appendChild(b); }); })();
