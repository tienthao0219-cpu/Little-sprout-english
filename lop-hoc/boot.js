/* Tải ảnh, tiếng và nội dung bài (có thanh tiến độ), rồi mới chạy bộ slide.
   Bản xem trước: lấy từ thư mục pack/. Website (window.__LOP_WEB): lấy từ Drive của cô qua Apps Script. */
window.__WEB = true; window.__IMG = {}; window.__VOCIMG = {}; window.__WA = {}; window.__WSTH = []; window.__FILE = window.__FILE || {};
window.__F = n => (window.__FILE[n] || window.__FILE[String(n).split("/").pop()]) || (window.__LOP_WEB ? "" : n);
{
  const WEB = !!window.__LOP_WEB, BASE = WEB ? "lop-hoc/" : "app/";
  const PACKS = [["pack/img1.json", 2761566], ["pack/img2.json", 2319700], ["pack/voc1.json", 1465523], ["pack/aud1.json", 2576313], ["pack/aud2.json", 1556468], ["pack/voc2.json", 1022143], ["pack/aud3.json", 571987]];
  const box = document.getElementById("load"), bar = box.querySelector("i"), msg = document.getElementById("loadt");
  const total = PACKS.reduce((a, p) => a + p[1], 0), got = PACKS.map(() => 0);
  const show = f => { f = Math.min(1, f); bar.style.width = f * 100 + "%"; msg.textContent = (WEB ? "Đang lấy bài từ Drive của cô… " : "Đang tải ảnh và âm thanh… ") + Math.round(f * 100) + "%"; };
  const paint = () => show(got.reduce((a, b) => a + b, 0) / total);
  const url = (b, t) => URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: t }));
  function take(list) { for (const x of list) { if (x.g === "aud") __WA[x.k] = "," + x.b; else if (x.g === "voc") __VOCIMG[x.k] = url(x.b, "image/webp"); else __IMG[x.k] = url(x.b, x.t || "image/webp"); } }
  async function read(k) {
    if (window.__PK) { got[k] = PACKS[k][1]; paint(); take(JSON.parse(document.getElementById("pk" + k).textContent)); return; }
    const r = await fetch(PACKS[k][0]); if (!r.ok) throw new Error(r.status);
    let text;
    if (r.body && r.body.getReader) { const rd = r.body.getReader(), parts = []; got[k] = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got[k] += value.length; paint(); } text = await new Blob(parts).text(); }
    else text = await r.text();
    got[k] = PACKS[k][1]; paint(); take(JSON.parse(text));
  }
  /* ảnh từ vựng cô đã thay (lưu trong trình duyệt) */
  const mine = () => new Promise(ok => { try { const r = indexedDB.open("f2t3-img", 1); r.onupgradeneeded = () => r.result.createObjectStore("v"); r.onerror = () => ok();
    r.onsuccess = () => { try { const st = r.result.transaction("v").objectStore("v"), q = st.openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return ok(); __VOCIMG[c.key] = URL.createObjectURL(c.value); c.continue(); }; q.onerror = () => ok(); } catch (e) { ok(); } }; } catch (e) { ok(); } });
  const tries = async k => { for (let n = 0; ; n++) try { return await read(k); } catch (e) { if (n > 1) throw e; await new Promise(r => setTimeout(r, 800)); } };
  const script = s => new Promise((ok, no) => { const e = document.createElement("script"); e.src = s; e.onload = ok; e.onerror = () => no(new Error("Không tải được " + s)); document.body.appendChild(e); });
  async function start() {
    try {
      if (WEB) await window.__SHELL.fetchLesson(show, take);
      else { let k = 0; await Promise.all([0, 1, 2].map(async () => { while (k < PACKS.length) await tries(k++); })); }
      await mine();
      if (!WEB) for (const p of ["p1", "p2", "p3", "p4", "p5"]) if (!__WA["trk_" + p]) __WA["trk_" + p] = "audio/trk_" + p + ".mp3";
      if (window.__APP) { for (const s of ["content", "slides", "play", "play3", "engine", "theme3"]) (0, eval)(window.__APP[s]); }
      else {
        const T = WEB ? window.__SHELL.texts : null;
        for (const s of ["content", "slides", "shell", "play", "play3", "engine", "theme3"]) {
          if (WEB && T[s + ".js"] != null) await script(URL.createObjectURL(new Blob([T[s + ".js"]], { type: "text/javascript" })));
          else if (!WEB || !/^(content|slides)$/.test(s)) await script(BASE + s + ".js");
          if (s === "shell" && window.__SHELL_READY) await window.__SHELL_READY;
        }
      }
      if (window.__SHELL_AFTER) window.__SHELL_AFTER();
      setTimeout(() => { box.classList.add("off"); setTimeout(() => box.remove(), 500); }, 350);
    } catch (e) {
      console.error(e); msg.textContent = WEB ? (e.message || "Mạng bị ngắt giữa chừng nên chưa tải xong.") : "Mạng bị ngắt giữa chừng nên chưa tải xong."; const b = document.createElement("button"); b.type = "button"; b.textContent = "Tải lại"; b.onclick = () => location.reload(); box.appendChild(b);
    }
  }
  window.__START = start; if (!window.__SHELL) start();
}
