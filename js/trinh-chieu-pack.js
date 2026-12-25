/* Trình chiếu: mở gói bài .zip của cô ngay trong trình duyệt (không tải lên website).
   Gói bài gồm slides.js, transcript.js và thư mục img/. Gói được lưu trong IndexedDB của máy này. */
(function () {
  const $ = id => document.getElementById(id);
  function db() { return new Promise((res, rej) => { const r = indexedDB.open("little-sprout-decks", 2); r.onupgradeneeded = () => { ["audio", "packs"].forEach(n => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function tx(mode, fn) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction("packs", mode); const st = t.objectStore("packs"); const out = fn(st); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); }
  const listPacks = async () => { const d = await db(); return new Promise(res => { const q = d.transaction("packs").objectStore("packs").getAllKeys(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); };
  const getPack = async k => { const d = await db(); return new Promise(res => { const q = d.transaction("packs").objectStore("packs").get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); };
  const nameOf = f => f.name.replace(/\.zip$/i, "");
  const msg = t => { $("pkMsg").textContent = t; };

  async function drawList() {
    const keys = await listPacks(); const box = $("pkList"); box.innerHTML = "";
    if (!keys.length) { box.innerHTML = '<p class="muted" style="font-size:24px">Chưa có gói bài nào trên máy này.</p>'; return; }
    keys.sort().forEach(k => {
      const it = document.createElement("div"); it.className = "pk-item";
      it.innerHTML = `<span>▶</span><span class="sp"></span><button type="button" class="del">Xoá khỏi máy</button>`;
      it.querySelector(".sp").textContent = k;
      it.onclick = e => { if (e.target.closest(".del")) return; location.search = "?pack=" + encodeURIComponent(k); };
      it.querySelector(".del").onclick = async () => { if (!confirm("Xoá gói " + k + " khỏi máy này? (File .zip của cô vẫn còn.)")) return; await tx("readwrite", st => st.delete(k)); drawList(); };
      box.appendChild(it);
    });
  }
  $("pkAdd").onclick = () => $("pkFile").click();
  $("pkFile").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const zip = await JSZip.loadAsync(f);
      if (!Object.keys(zip.files).some(p => /(^|\/)slides\.js$/.test(p))) throw new Error("Không thấy slides.js trong file này. Cô chọn đúng gói bài trình chiếu nhé.");
      await tx("readwrite", st => st.put(f, nameOf(f)));
      location.search = "?pack=" + encodeURIComponent(nameOf(f));
    } catch (er) { msg("Không mở được: " + er.message); }
    e.target.value = "";
  };

  function runScript(code) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = URL.createObjectURL(new Blob([code], { type: "text/javascript" })); s.onload = res; s.onerror = rej; document.body.appendChild(s); }); }
  async function openPack(k) {
    const blob = await getPack(k); if (!blob) { msg("Máy này chưa có gói " + k + ". Cô thêm lại file .zip nhé."); return false; }
    const zip = await JSZip.loadAsync(blob); const files = Object.keys(zip.files);
    const find = n => files.find(p => p === n || p.endsWith("/" + n));
    const urls = {};
    for (const p of files) { const m = p.match(/(?:^|\/)(img\/[^/]+\.(?:jpe?g|png|webp|gif))$/i); if (m) urls[m[1]] = URL.createObjectURL(await zip.file(p).async("blob")); }
    const tr = find("transcript.js"); if (tr) await runScript(await zip.file(tr).async("string"));
    await runScript(await zip.file(find("slides.js")).async("string"));
    (window.SLIDES || []).forEach(s => { s.html = s.html.replace(/img\/[^"')\s]+\.(?:jpe?g|png|webp|gif)/gi, m => urls[m] || m); });
    document.title = k + " · Trình chiếu";
    window.startDeck(); return true;
  }
  const k = new URLSearchParams(location.search).get("pack");
  (async () => {
    if (k && await openPack(k).catch(er => { msg("Không mở được: " + er.message); return false; })) return;
    $("pk").classList.add("open"); drawList();
  })();
})();
