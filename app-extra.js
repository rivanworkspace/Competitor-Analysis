/* Tindak lanjut (bisa diedit + simpan) dan Dokumen berdampingan */
(() => {
  const $ = (q, el = document) => el.querySelector(q);
  const ES = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };

  // ================= TINDAK LANJUT =================
  const REPO = "rivanworkspace/Competitor-Analysis", FILE = "data/todo.json";
  const K_DRAFT = "ca_todo_draft_v2", K_TOKEN = "ca_gh_token";
  const STL = { belum: ["Belum", "st-no"], proses: ["Proses", "st-part"], selesai: ["Selesai", "st-ok"], batal: ["Batal", "st-cancel"] };
  const DOCS = ["About Us", "S&K", "Privasi", "AML", "Lainnya"], PRIO = ["Tinggi", "Sedang", "Rendah"];
  let serverItems = JSON.parse(JSON.stringify(TODO)), dirty = false, lastSaved = "";
  const root = document.getElementById("todo");

  const b64 = str => btoa(unescape(encodeURIComponent(str)));
  const unb64 = str => decodeURIComponent(escape(atob(str.replace(/\n/g, ""))));
  const cnt = k => TODO.filter(t => t.status === k).length;

  function render() {
    const tok = store.get(K_TOKEN);
    const act = TODO.length - cnt("batal"), pct = act ? Math.round(cnt("selesai") / act * 100) : 0;
    root.innerHTML = `<h2>Tindak lanjut Panen</h2>
      <div class="todo-sum"><span class="pill st-no">Belum ${cnt("belum")}</span><span class="pill st-part">Proses ${cnt("proses")}</span><span class="pill st-ok">Selesai ${cnt("selesai")}</span>${cnt("batal") ? `<span class="pill st-cancel">Batal ${cnt("batal")}</span>` : ""}
      <div class="bar big"><i style="width:${pct}%"></i></div></div>
      <div class="te-bar">
        <button type="button" class="act act-link te-add">＋ Tambah baris</button>
        <button type="button" class="act act-word te-save">💾 Simpan</button>
        <button type="button" class="act act-word xls-btn">⬇ Export Excel</button>
        <span class="sp"></span><span class="te-st"></span>
      </div>
      <div class="te-legend"><span class="tl tl-tinggi">● Tinggi</span><span class="tl tl-sedang">● Sedang</span><span class="tl tl-rendah">● Rendah</span><span class="tl tl-done">Selesai / Batal = abu-abu</span><span class="tl tl-done">🗑 = hapus baris (bisa diurungkan)</span></div>
      <div class="tscroll"><table class="todo"><tr><th>#</th><th>Tindak lanjut</th><th>Dokumen</th><th>Prioritas</th><th>PIC</th><th>Tenggat</th><th>Status</th></tr>
      ${TODO.map((t, i) => `<tr data-i="${i}" class="s-${t.status}"><td class="pb pb-${(t.prio || "").toLowerCase()}"><div class="rn">${i + 1}</div><button type="button" class="del" title="Hapus baris ${i + 1}" aria-label="Hapus baris ${i + 1}">🗑</button></td>
        <td><div contenteditable="true" data-f="item">${ES(t.item)}</div></td>
        <td><select data-f="doc">${DOCS.map(d => `<option${d === t.doc ? " selected" : ""}>${ES(d)}</option>`).join("")}</select></td>
        <td><select data-f="prio" class="prio prio-${(t.prio || "").toLowerCase()}">${PRIO.map(d => `<option${d === t.prio ? " selected" : ""}>${d}</option>`).join("")}</select></td>
        <td><input type="text" data-f="pic" value="${ES(t.pic)}" placeholder="nama"></td>
        <td><input type="date" data-f="due" value="${ES(t.due)}"></td>
        <td><select data-f="status" class="stsel st-${t.status}">${Object.entries(STL).map(([k, v]) => `<option value="${k}"${k === t.status ? " selected" : ""}>${v[0]}</option>`).join("")}</select></td>
</tr>`).join("")}</table></div>
      <div class="gh-box">
        <b>Simpan untuk semua orang (GitHub).</b> Perubahan otomatis tersimpan di browser ini. Klik <b>Simpan</b> untuk menyimpan ke GitHub agar tim melihat versi yang sama.
        ${tok ? `<div style="margin-top:6px">Token GitHub tersimpan di browser ini. <button type="button" class="act act-link te-tok-del">Hapus token</button></div>`
        : `<div style="margin-top:6px">Sekali saja: tempel <i>fine-grained token</i> GitHub (akses hanya repo Competitor-Analysis, izin <i>Contents: Read and write</i>).<br>
          <input type="password" class="te-tok" placeholder="github_pat_…" autocomplete="off"> <button type="button" class="act act-link te-tok-set">Pakai token</button></div>`}
        <div class="te-ghmsg" style="margin-top:6px"></div>
      </div>`;
    status();
  }
  function status(msg, cls) {
    const el = $(".te-st", root); if (!el) return;
    el.className = "te-st " + (cls || (dirty ? "dirty" : "ok"));
    el.textContent = msg || (dirty ? "Ada perubahan belum disimpan ke GitHub (sudah tersimpan di browser ini)" : (lastSaved ? "Tersimpan ✓ " + lastSaved : "Sesuai versi GitHub ✓"));
  }
  function saveDraft() {
    dirty = JSON.stringify(TODO) !== JSON.stringify(serverItems);
    if (dirty) store.set(K_DRAFT, JSON.stringify({ at: Date.now(), base: JSON.stringify(serverItems), items: TODO }));
    else store.del(K_DRAFT);
    status();
  }
  function summary() {
    const s = root.querySelector(".todo-sum");
    if (!s) return;
    const act = TODO.length - cnt("batal"), pct = act ? Math.round(cnt("selesai") / act * 100) : 0;
    s.innerHTML = `<span class="pill st-no">Belum ${cnt("belum")}</span><span class="pill st-part">Proses ${cnt("proses")}</span><span class="pill st-ok">Selesai ${cnt("selesai")}</span>${cnt("batal") ? `<span class="pill st-cancel">Batal ${cnt("batal")}</span>` : ""}<div class="bar big"><i style="width:${pct}%"></i></div>`;
  }
  root.addEventListener("input", e => {
    const f = e.target.dataset.f, tr = e.target.closest("tr[data-i]"); if (!f || !tr) return;
    const t = TODO[+tr.dataset.i];
    t[f] = f === "item" ? e.target.innerText.trim() : e.target.value;
    if (f === "status") { tr.className = "s-" + t.status; e.target.className = "stsel st-" + t.status; summary(); }
    if (f === "prio") { e.target.className = "prio prio-" + t.prio.toLowerCase(); tr.querySelector("td").className = "pb pb-" + t.prio.toLowerCase(); }
    saveDraft();
  });
  root.addEventListener("keydown", e => { if (e.target.matches("[contenteditable]") && e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
  root.addEventListener("paste", e => {
    if (!e.target.matches("[contenteditable]")) return;
    e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text").replace(/\s+/g, " "));
  });
  root.addEventListener("click", async e => {
    if (e.target.closest(".te-add")) {
      TODO.push({ item: "Tindak lanjut baru", doc: "Lainnya", prio: "Sedang", pic: "", due: "", status: "belum" });
      saveDraft(); render();
      const last = root.querySelectorAll("[contenteditable]"); const el = last[last.length - 1];
      el.focus(); document.getSelection().selectAllChildren(el);
    } else if (e.target.closest(".del")) {
      const i = +e.target.closest("tr").dataset.i;
      const [gone] = TODO.splice(i, 1); saveDraft(); render();
      toast(`Baris ${i + 1} dihapus: “${gone.item.slice(0, 60)}${gone.item.length > 60 ? "…" : ""}”`, () => { TODO.splice(i, 0, gone); saveDraft(); render(); });
    } else if (e.target.closest(".te-tok-set")) {
      const v = $(".te-tok", root).value.trim(); if (!v) return;
      store.set(K_TOKEN, v); render();
    } else if (e.target.closest(".te-tok-del")) {
      store.del(K_TOKEN); render();
    } else if (e.target.closest(".te-save")) {
      saveGitHub();
    }
  });

  function toast(msg, undo) {
    document.querySelector(".te-toast")?.remove();
    const d = document.createElement("div"); d.className = "te-toast"; d.setAttribute("role", "status");
    d.innerHTML = `<span>${ES(msg)}</span><button type="button">Urungkan</button>`;
    d.querySelector("button").onclick = () => { undo(); d.remove(); };
    document.body.appendChild(d); setTimeout(() => d.remove(), 8000);
  }
  async function gh(method, body) {
    const tok = store.get(K_TOKEN);
    const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE}`, {
      method, cache: "no-store",
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${tok}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!r.ok) throw new Error(r.status === 401 ? "Token tidak valid" : r.status === 403 || r.status === 404 ? "Token tidak punya akses tulis ke repo ini" : "GitHub error " + r.status);
    return r.json();
  }
  async function saveGitHub() {
    const msg = $(".te-ghmsg", root);
    if (!store.get(K_TOKEN)) { msg.textContent = "Tersimpan di browser ini. Untuk menyimpan ke GitHub, tempel token dulu di kotak ini."; $(".te-tok", root)?.focus(); return; }
    status("Menyimpan ke GitHub…", "");
    try {
      const cur = await gh("GET");
      const json = JSON.stringify({ savedAt: new Date().toISOString(), items: TODO }, null, 1) + "\n";
      await gh("PUT", { message: "Update tindak lanjut Panen (dari halaman)", content: b64(json), sha: cur.sha });
      serverItems = JSON.parse(JSON.stringify(TODO)); dirty = false; store.del(K_DRAFT);
      lastSaved = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      msg.textContent = "Tersimpan ke GitHub. Halaman publik ikut berubah dalam 1–2 menit.";
      status();
    } catch (err) { msg.textContent = "Gagal menyimpan ke GitHub: " + err.message + ". Perubahan tetap tersimpan di browser ini."; status(); }
  }

  async function load() {
    // 1) versi terbaru dari GitHub (API kalau ada token, kalau tidak file di website)
    try {
      let data;
      if (store.get(K_TOKEN)) data = JSON.parse(unb64((await gh("GET")).content));
      else if (location.protocol.startsWith("http")) { const r = await fetch(FILE + "?t=" + Date.now(), { cache: "no-store" }); if (r.ok) data = await r.json(); }
      if (data && Array.isArray(data.items)) { serverItems = data.items; TODO = JSON.parse(JSON.stringify(data.items)); }
    } catch (e) { }
    // 2) draft lokal yang belum disimpan
    try {
      const d = JSON.parse(store.get(K_DRAFT) || "null");
      if (d && Array.isArray(d.items)) { TODO = d.items; }
    } catch (e) { }
    dirty = JSON.stringify(TODO) !== JSON.stringify(serverItems);
    render();
  }
  render(); load();
  window.addEventListener("beforeunload", e => { if (dirty && store.get(K_TOKEN)) { e.preventDefault(); e.returnValue = ""; } });

  // ================= DOKUMEN BERDAMPINGAN =================
  const S = window.SBS; const box = document.getElementById("sbs");
  if (!S || !box) return;
  const COLS = [
    { id: "panen_now", logo: "panen", label: "Sekarang" },
    { id: "panen_rev", logo: "panen", label: "Revisi" },
    { id: "finex", logo: "finex", label: "Finex" },
    { id: "mifx", logo: "mifx", label: "MIFX" }
  ];
  const DOCL = { "Privasi": "Kebijakan Privasi", "S&K": "Syarat & Ketentuan", "AML": "Kebijakan AML", "About Us": "Tentang Perusahaan" };
  const K_SBS = "ca_sbs_v1";
  let st = Object.assign({ doc: "Privasi", z: 1, cw: 360, sync: false, only: false, order: COLS.map(c => c.id), hide: [] }, JSON.parse(store.get(K_SBS) || "{}"));
  const keep = () => store.set(K_SBS, JSON.stringify(st));

  const blockH = b => {
    const mk = b.m ? ` mk ${b.m}` : "", nt = b.n ? `<span class="nt">✎ ${ES(b.n)}</span>` : "";
    if (b.k === "table") return `<table${mk ? ` class="${mk.trim()}"` : ""}>${b.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
    if (b.k === "li") return `<ul class="${mk.trim()}"><li>${b.h}${nt}</li></ul>`;
    const tag = b.k === "h1" ? "h1" : b.k === "h2" ? "h2" : "p";
    return `<${tag} class="${mk.trim()}">${b.h}${nt}</${tag}>`;
  };
  const ICON = { "Privasi": "🔒", "S&K": "📄", "AML": "🛡️", "About Us": "🏢" };
  const SUB = { panen_now: "Sekarang", panen_rev: "Revisi", finex: "Kompetitor", mifx: "Kompetitor" };
  const NAME = { panen_now: "Panen sekarang", panen_rev: "Panen revisi", finex: "Finex", mifx: "MIFX" };
  const OFFICIAL = {
    finex: { "Privasi": [["Kebijakan Privasi Finex", "https://finex.co.id/about/privacy-policy"]], "S&K": [["Pernyataan Menerima Kondisi Default (PDF)", "https://finex.co.id/docs/default-conditions.pdf"], ["Trading Rules (PDF)", "https://finex.co.id/docs/trading-rules-finex.pdf"]], "AML": [["Kebijakan Privasi Finex (bag. 3 & 10 soal AML)", "https://finex.co.id/about/privacy-policy"], ["Help Center: CDD Standar", "https://www.finex.co.id/help-center/verifikasi-akun/verifikasi-tambahan-untuk-cdd-standar"]], "About Us": [["Website Finex", "https://www.finex.co.id/"]] },
    mifx: { "Privasi": [["Kebijakan Privasi MIFX", "https://mifx.com/about-us/kebijakan-privasi"]], "S&K": [["Pop-up S&K saat buka akun", "https://client.mifx.com/open-live-account"]], "AML": [["Support Center: Pembukaan Akun", "https://support.mifx.com/hc/id/sections/360011592674-Pembukaan-Akun"]], "About Us": [["Tentang MIFX", "https://mifx.com/about-us"]] }
  };
  const NOPAGE = { finex: { "AML": "Finex tidak punya dokumen Kebijakan AML tersendiri." }, mifx: { "S&K": "MIFX tidak punya halaman S&K publik; teksnya hanya muncul sebagai pop-up saat buka akun.", "AML": "MIFX tidak punya dokumen Kebijakan AML tersendiri." } };
  const official = (id, bl) => {
    const L = (OFFICIAL[id] || {})[st.doc] || [], np = (NOPAGE[id] || {})[st.doc];
    return `<div class="off">${np ? `<p class="off-np">${ES(np)}</p>` : ""}
      <p class="off-t">Teks asli ${id === "finex" ? "Finex" : "MIFX"} tidak dimuat di halaman ini (milik kompetitor, dan situsnya menolak ditampilkan di dalam halaman lain). Buka dokumen asli di jendela samping:</p>
      ${L.map(([l, u]) => `<button type="button" class="off-btn" data-u="${ES(u)}">↗ ${ES(l)}</button>`).join("")}
      ${bl.length ? `<details class="off-sum"><summary>Lihat poin catatan kita (bukan teks asli)</summary>${bl.map(blockH).join("")}</details>` : ""}</div>`;
  };
  const col = (d, id) => { const c = (S[d] || {})[id] || {}; return Array.isArray(c) ? { blocks: c, meta: {} } : c; };
  function draw() {
    const cols = st.order.map(id => COLS.find(c => c.id === id)).filter(c => !st.hide.includes(c.id));
    const need = d => col(d, "panen_now").blocks.filter(b => b.m).length;
    box.innerHTML = `<div class="sbs-top"><h2>Dokumen berdampingan</h2>
        <div class="sbs-legend"><span class="lg lg-b">Garis biru = perlu diganti</span><span class="lg lg-y">Garis kuning = placeholder</span></div></div>
      <div class="sbs-bar">
        <div class="docbar sbs-docbar"><span class="docbar-l">Pilih dokumen</span><div class="tabs">${Object.keys(DOCL).map(d => `<button type="button" class="tab sbs-doc${d === st.doc ? " on" : ""}" data-d="${ES(d)}"><span class="ti">${ICON[d]}</span>${ES(DOCL[d])}${need(d) ? `<span class="tn">${need(d)}</span>` : ""}</button>`).join("")}</div></div>
        <div class="sbs-tools">
          <div class="tg"><span class="tg-l">Zoom</span><button type="button" class="tb sbs-z" data-z="-1" aria-label="Perkecil">−</button><span class="sbs-zv">${Math.round(st.z * 100)}%</span><button type="button" class="tb sbs-z" data-z="1" aria-label="Perbesar">+</button></div>
          <div class="tg tg-w"><span class="tg-l">Lebar kolom</span><button type="button" class="tb sbs-w" data-w="-1" aria-label="Kolom lebih sempit">−</button><button type="button" class="tb sbs-w" data-w="1" aria-label="Kolom lebih lebar">+</button><button type="button" class="tb sbs-z" data-z="0" title="Kembalikan zoom dan lebar">Reset</button></div>
          <button type="button" class="tt sbs-sync" aria-pressed="${st.sync}">⇅ Scroll bareng</button>
          <button type="button" class="tt sbs-only" aria-pressed="${st.only}">🖍 Sorot yang perlu diganti</button>
          <button type="button" class="tt tt-go sbs-next">↓ Lompat ke yang perlu diganti</button>
          <div class="tg tg-cols"><span class="tg-l">Kolom</span>${COLS.map(c => `<button type="button" class="tc sbs-show" data-c="${c.id}" aria-pressed="${!st.hide.includes(c.id)}">${NAME[c.id]}</button>`).join("")}</div>
        </div>
      </div>
      <div class="sbs-wrap"><div class="sbs-grid${st.cwSet ? " fixed" : ""}" style="--cw:${st.cw}px">
      ${cols.map((c, i) => {
        const C = col(st.doc, c.id), bl = C.blocks || [], M = C.meta || {}, nb = bl.filter(b => b.m === "blue").length, ny = bl.filter(b => b.m === "yellow").length;
        const comp = c.id === "finex" || c.id === "mifx";
        const info = (comp ? ["Dokumen asli di situs resmi", ...(M.status || [])] : [M.type]).filter(Boolean).join(" · ");
        return `<div class="sbs-col" data-c="${c.id}">
          <div class="sbs-h">${i ? `<button type="button" class="mv l" data-c="${c.id}" title="Pindah kolom ke kiri" aria-label="Pindah kolom ke kiri">◀</button>` : `<span class="mv-sp"></span>`}
            <div class="thc"><span class="thlogo"><img src="assets/logos/${c.logo}.png" alt="${c.logo}"></span><span class="thsub">${SUB[c.id]}</span></div>
            ${i < cols.length - 1 ? `<button type="button" class="mv r" data-c="${c.id}" title="Pindah kolom ke kanan" aria-label="Pindah kolom ke kanan">▶</button>` : `<span class="mv-sp"></span>`}</div>
          <div class="sbs-meta">
            <div class="sbs-cnt">${nb ? `<span class="cn cn-b">✎ ${nb} perlu diganti</span>` : ""}${ny ? `<span class="cn cn-y">! ${ny} placeholder</span>` : ""}${nb || ny ? "" : `<span class="cn">Tidak ada tanda</span>`}</div>
            <div class="sbs-info">${ES(info)}${!comp && (M.notes || []).length ? ` <button type="button" class="nfo" aria-expanded="false" title="Keterangan dokumen">ⓘ Keterangan</button>` : ""}${(comp ? [] : M.links || []).map(([l, u]) => ` <a class="lk" href="${ES(u)}" target="_blank" rel="noopener">🔗 ${ES(l)}</a>`).join("")}</div>
            <div class="sbs-notes" hidden>${(M.notes || []).map(n => `<p>${ES(n)}</p>`).join("")}</div>
          </div>
          <div class="sbs-body${st.only ? " only-mk" : ""}" style="--z:${st.z}">${c.id === "finex" || c.id === "mifx" ? official(c.id, bl) : bl.length ? bl.map(blockH).join("") : '<p class="empty">Tidak ada dokumen.</p>'}</div></div>`;
      }).join("")}</div></div>`;
    fit(); bindScroll();
  }
  function fit() {
    const g = $(".sbs-grid", box), w = $(".sbs-wrap", box); if (!g || !w) return;
    if (!st.cwSet) g.style.removeProperty("--cw");
    // tinggi kolom = sisa layar di bawah toolbar
    const metas = [...box.querySelectorAll(".sbs-meta")]; metas.forEach(m => m.style.minHeight = "");
    const mh = Math.max(...metas.map(m => m.offsetHeight), 0); metas.forEach(m => m.style.minHeight = mh + "px");
    const navH = document.querySelector("nav")?.offsetHeight || 0, barH = $(".sbs-bar", box).offsetHeight;
    const headH = Math.max(...[...box.querySelectorAll(".sbs-col")].map(c => c.querySelector(".sbs-h").offsetHeight + c.querySelector(".sbs-meta").offsetHeight), 0);
    const h = Math.max(320, innerHeight - navH - barH - headH - 34);
    box.querySelectorAll(".sbs-body").forEach(b => b.style.height = h + "px");
  }
  window.addEventListener("resize", () => fit());
  let syncing = false;
  function bindScroll() {
    box.querySelectorAll(".sbs-body").forEach(el => el.addEventListener("scroll", () => {
      if (!st.sync || syncing) return; syncing = true;
      const r = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
      box.querySelectorAll(".sbs-body").forEach(o => { if (o !== el) o.scrollTop = r * (o.scrollHeight - o.clientHeight); });
      requestAnimationFrame(() => syncing = false);
    }));
  }
  const setZ = z => { st.z = Math.min(2, Math.max(.6, Math.round(z * 10) / 10)); keep(); box.querySelectorAll(".sbs-body").forEach(b => b.style.setProperty("--z", st.z)); $(".sbs-zv", box).textContent = Math.round(st.z * 100) + "%"; };
  let nextIdx = -1;
  box.addEventListener("click", e => {
    if (!e.target.closest(".nfo, .sbs-notes")) box.querySelectorAll(".sbs-notes").forEach(x => x.hidden = true);
    const t = e.target.closest("button"); if (!t) return;
    if (t.classList.contains("sbs-doc")) { st.doc = t.dataset.d; nextIdx = -1; keep(); draw(); toBar(); }
    else if (t.classList.contains("sbs-z")) { if (+t.dataset.z === 0) { st.cwSet = false; keep(); $(".sbs-grid", box).classList.remove("fixed"); fit(); } setZ(+t.dataset.z === 0 ? 1 : st.z + +t.dataset.z * .1); }
    else if (t.classList.contains("sbs-w")) { const g = $(".sbs-grid", box), cur = st.cwSet ? st.cw : Math.round(g.querySelector(".sbs-col").getBoundingClientRect().width); st.cw = Math.min(900, Math.max(260, cur + +t.dataset.w * 60)); st.cwSet = true; keep(); g.classList.add("fixed"); g.style.setProperty("--cw", st.cw + "px"); }
    else if (t.classList.contains("mv")) {
      const vis = st.order.filter(id => !st.hide.includes(id)), i = vis.indexOf(t.dataset.c), j = i + (t.classList.contains("l") ? -1 : 1);
      if (j < 0 || j >= vis.length) return;
      const a = st.order.indexOf(vis[i]), b = st.order.indexOf(vis[j]);[st.order[a], st.order[b]] = [st.order[b], st.order[a]]; keep(); draw();
    } else if (t.classList.contains("sbs-sync")) { st.sync = !st.sync; keep(); t.setAttribute("aria-pressed", st.sync);
    } else if (t.classList.contains("sbs-only")) { st.only = !st.only; keep(); t.setAttribute("aria-pressed", st.only); box.querySelectorAll(".sbs-body").forEach(b => b.classList.toggle("only-mk", st.only));
    } else if (t.classList.contains("sbs-show")) {
      const c = t.dataset.c; st.hide = st.hide.includes(c) ? st.hide.filter(x => x !== c) : [...st.hide, c];
      if (st.hide.length >= COLS.length) st.hide = st.hide.filter(x => x !== c);
      keep(); draw();
    } else if (t.classList.contains("nfo")) {
      const n = t.closest(".sbs-meta").querySelector(".sbs-notes"); box.querySelectorAll(".sbs-notes").forEach(x => { if (x !== n) x.hidden = true; }); n.hidden = !n.hidden; t.setAttribute("aria-expanded", !n.hidden);
    } else if (t.classList.contains("off-btn")) {
      const W = screen.availWidth, H = screen.availHeight;
      const w = window.open(t.dataset.u, "dok_asli", `width=${Math.round(W / 2)},height=${H},left=${Math.round(W / 2)},top=0,noopener`);
      if (!w) window.open(t.dataset.u, "_blank", "noopener");
    } else if (t.classList.contains("sbs-next")) {
      const cb = box.querySelector('.sbs-col[data-c="panen_now"] .sbs-body') || box.querySelector(".sbs-body");
      const mks = [...cb.querySelectorAll(".mk")]; if (!mks.length) return;
      nextIdx = (nextIdx + 1) % mks.length; const m = mks[nextIdx];
      cb.scrollTo({ top: m.offsetTop - cb.offsetTop - 20, behavior: "smooth" }); toBar();
      box.querySelectorAll(".sbs-flash").forEach(x => x.classList.remove("sbs-flash")); m.classList.add("sbs-flash"); setTimeout(() => m.classList.remove("sbs-flash"), 1500);
    }
  });
  // ctrl/cmd + scroll = zoom
  box.addEventListener("wheel", e => { if ((e.ctrlKey || e.metaKey) && e.target.closest(".sbs-wrap")) { e.preventDefault(); setZ(st.z + (e.deltaY < 0 ? .1 : -.1)); } }, { passive: false });
  // drag kosong (header / sela) untuk geser kiri-kanan
  let drag = null;
  box.addEventListener("pointerdown", e => {
    const w = e.target.closest(".sbs-wrap"); if (!w || e.target.closest(".sbs-body, button, a") || e.button !== 0) return;
    drag = { w, x: e.clientX, l: w.scrollLeft }; w.classList.add("drag"); w.setPointerCapture?.(e.pointerId);
  });
  box.addEventListener("pointermove", e => { if (drag) drag.w.scrollLeft = drag.l - (e.clientX - drag.x); });
  const end = () => { if (drag) { drag.w.classList.remove("drag"); drag = null; } };
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  const toBar = () => { const b = $(".sbs-bar", box); if (b && b.getBoundingClientRect().top > 140) window.scrollTo({ top: b.getBoundingClientRect().top + scrollY - (document.querySelector("nav")?.offsetHeight || 0) - 8, behavior: "smooth" }); };
  const wide = () => { document.getElementById("main").classList.toggle("wide", location.hash === "#sbs"); requestAnimationFrame(fit); };
  window.addEventListener("hashchange", () => { wide(); if (location.hash === "#sbs") setTimeout(toBar, 60); }); wide();
  const navh = () => document.documentElement.style.setProperty("--navh", (document.querySelector("nav")?.offsetHeight || 0) + "px");
  window.addEventListener("resize", navh); navh();
  draw();
})();
