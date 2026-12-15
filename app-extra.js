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
  const STL = { belum: ["Belum", "st-no"], proses: ["Proses", "st-part"], selesai: ["Selesai", "st-ok"] };
  const DOCS = ["About Us", "S&K", "Privasi", "AML", "Lainnya"], PRIO = ["Tinggi", "Sedang", "Rendah"];
  let serverItems = JSON.parse(JSON.stringify(TODO)), dirty = false, lastSaved = "";
  const root = document.getElementById("todo");

  const b64 = str => btoa(unescape(encodeURIComponent(str)));
  const unb64 = str => decodeURIComponent(escape(atob(str.replace(/\n/g, ""))));
  const cnt = k => TODO.filter(t => t.status === k).length;

  function render() {
    const tok = store.get(K_TOKEN);
    const pct = TODO.length ? Math.round(cnt("selesai") / TODO.length * 100) : 0;
    root.innerHTML = `<h2>Tindak lanjut Panen</h2>
      <div class="todo-sum"><span class="pill st-no">Belum ${cnt("belum")}</span><span class="pill st-part">Proses ${cnt("proses")}</span><span class="pill st-ok">Selesai ${cnt("selesai")}</span>
      <div class="bar big"><i style="width:${pct}%"></i></div></div>
      <div class="te-bar">
        <button type="button" class="act act-link te-add">＋ Tambah baris</button>
        <button type="button" class="act act-word te-save">💾 Simpan</button>
        <button type="button" class="act act-word xls-btn">⬇ Export Excel</button>
        <span class="sp"></span><span class="te-st"></span>
      </div>
      <div class="tscroll"><table class="todo"><tr><th>#</th><th>Tindak lanjut</th><th>Dokumen</th><th>Prioritas</th><th>PIC</th><th>Tenggat</th><th>Status</th><th></th></tr>
      ${TODO.map((t, i) => `<tr data-i="${i}" class="s-${t.status}"><td>${i + 1}</td>
        <td><div contenteditable="true" data-f="item">${ES(t.item)}</div></td>
        <td><select data-f="doc">${DOCS.map(d => `<option${d === t.doc ? " selected" : ""}>${ES(d)}</option>`).join("")}</select></td>
        <td><select data-f="prio">${PRIO.map(d => `<option${d === t.prio ? " selected" : ""}>${d}</option>`).join("")}</select></td>
        <td><input type="text" data-f="pic" value="${ES(t.pic)}" placeholder="nama"></td>
        <td><input type="date" data-f="due" value="${ES(t.due)}"></td>
        <td><select data-f="status">${Object.entries(STL).map(([k, v]) => `<option value="${k}"${k === t.status ? " selected" : ""}>${v[0]}</option>`).join("")}</select></td>
        <td><button type="button" class="del" title="Hapus baris" aria-label="Hapus baris">✕</button></td></tr>`).join("")}</table></div>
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
    const pct = TODO.length ? Math.round(cnt("selesai") / TODO.length * 100) : 0;
    s.innerHTML = `<span class="pill st-no">Belum ${cnt("belum")}</span><span class="pill st-part">Proses ${cnt("proses")}</span><span class="pill st-ok">Selesai ${cnt("selesai")}</span><div class="bar big"><i style="width:${pct}%"></i></div>`;
  }
  root.addEventListener("input", e => {
    const f = e.target.dataset.f, tr = e.target.closest("tr[data-i]"); if (!f || !tr) return;
    const t = TODO[+tr.dataset.i];
    t[f] = f === "item" ? e.target.innerText.trim() : e.target.value;
    if (f === "status") { tr.className = "s-" + t.status; summary(); }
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
      if (!confirm(`Hapus baris ${i + 1}?`)) return;
      TODO.splice(i, 1); saveDraft(); render();
    } else if (e.target.closest(".te-tok-set")) {
      const v = $(".te-tok", root).value.trim(); if (!v) return;
      store.set(K_TOKEN, v); render();
    } else if (e.target.closest(".te-tok-del")) {
      store.del(K_TOKEN); render();
    } else if (e.target.closest(".te-save")) {
      saveGitHub();
    }
  });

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
  function draw() {
    const D = S[st.doc];
    const cols = st.order.map(id => COLS.find(c => c.id === id)).filter(c => !st.hide.includes(c.id));
    box.innerHTML = `<h2>Dokumen berdampingan</h2>
      <p class="sub2">Baca dokumen Panen dan kompetitor berdampingan. Tiap kolom bisa di-scroll sendiri; geser tabel ke kiri/kanan dengan drag atau scroll. Garis <b style="color:#2F6FD6">biru</b> = perlu diganti, <b style="color:#B88A00">kuning</b> = placeholder yang harus diisi.</p>
      <div class="sbs-bar">
        <div class="grp">${Object.keys(DOCL).map(d => `<button type="button" class="sbs-doc${d === st.doc ? " on" : ""}" data-d="${ES(d)}">${ES(DOCL[d])}</button>`).join("")}</div>
        <div class="grp"><button type="button" class="sbs-z" data-z="-1" aria-label="Perkecil">−</button><span class="sbs-zv">${Math.round(st.z * 100)}%</span><button type="button" class="sbs-z" data-z="1" aria-label="Perbesar">＋</button><button type="button" class="sbs-z" data-z="0">Reset</button></div>
        <div class="grp"><span style="font-size:13px">Lebar kolom</span><button type="button" class="sbs-w" data-w="-1" aria-label="Kolom lebih sempit">−</button><button type="button" class="sbs-w" data-w="1" aria-label="Kolom lebih lebar">＋</button></div>
        <label><input type="checkbox" class="sbs-sync"${st.sync ? " checked" : ""}> Scroll bareng</label>
        <label><input type="checkbox" class="sbs-only"${st.only ? " checked" : ""}> Sorot yang perlu diganti</label>
        <div class="grp">${COLS.map(c => `<label title="Tampilkan kolom"><input type="checkbox" class="sbs-show" data-c="${c.id}"${st.hide.includes(c.id) ? "" : " checked"}> ${c.id.startsWith("panen") ? "Panen " + c.label.toLowerCase() : c.label}</label>`).join("")}</div>
        <button type="button" class="sbs-next">Perlu diganti berikutnya ↓</button>
      </div>
      <div class="sbs-wrap"><div class="sbs-grid" style="--cw:${st.cw}px">
      ${cols.map((c, i) => {
        const bl = D[c.id] || [], nb = bl.filter(b => b.m === "blue").length, ny = bl.filter(b => b.m === "yellow").length;
        return `<div class="sbs-col" data-c="${c.id}">
          <div class="sbs-h">${i ? `<button type="button" class="mv l" data-c="${c.id}" title="Geser kolom ke kiri">◀</button>` : ""}
            <img src="assets/logos/${c.logo}.png" alt="${c.logo}">${c.id.startsWith("panen") ? `<b>${c.label}</b>` : ""}
            ${i < cols.length - 1 ? `<button type="button" class="mv r" data-c="${c.id}" title="Geser kolom ke kanan">▶</button>` : ""}</div>
          <div class="sbs-cnt">${nb ? `<span style="color:#1A4C9C">✎ ${nb} perlu diganti</span>` : ""}${nb && ny ? " · " : ""}${ny ? `<span style="color:#7A5A00">! ${ny} placeholder</span>` : ""}${nb || ny ? "" : "Tidak ada tanda"}</div>
          <div class="sbs-body${st.only ? " only-mk" : ""}" style="--z:${st.z}">${bl.map(blockH).join("")}</div></div>`;
      }).join("")}</div></div>`;
    fit(); bindScroll();
  }
  function fit() {
    if (st.cwSet) return;
    const w = $(".sbs-wrap", box), n = box.querySelectorAll(".sbs-col").length; if (!w || !n) return;
    $(".sbs-grid", box).style.setProperty("--cw", Math.max(300, Math.floor((w.clientWidth - 10 * (n - 1) - 2) / n)) + "px");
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
    const t = e.target.closest("button"); if (!t) return;
    if (t.classList.contains("sbs-doc")) { st.doc = t.dataset.d; nextIdx = -1; keep(); draw(); toBar(); }
    else if (t.classList.contains("sbs-z")) { if (+t.dataset.z === 0) { st.cwSet = false; fit(); } setZ(+t.dataset.z === 0 ? 1 : st.z + +t.dataset.z * .1); }
    else if (t.classList.contains("sbs-w")) { const cur = parseInt(getComputedStyle($(".sbs-grid", box)).getPropertyValue("--cw")) || st.cw; st.cw = Math.min(720, Math.max(260, cur + +t.dataset.w * 60)); st.cwSet = true; keep(); $(".sbs-grid", box).style.setProperty("--cw", st.cw + "px"); }
    else if (t.classList.contains("mv")) {
      const vis = st.order.filter(id => !st.hide.includes(id)), i = vis.indexOf(t.dataset.c), j = i + (t.classList.contains("l") ? -1 : 1);
      if (j < 0 || j >= vis.length) return;
      const a = st.order.indexOf(vis[i]), b = st.order.indexOf(vis[j]);[st.order[a], st.order[b]] = [st.order[b], st.order[a]]; keep(); draw();
    } else if (t.classList.contains("sbs-next")) {
      const col = box.querySelector('.sbs-col[data-c="panen_now"] .sbs-body') || box.querySelector(".sbs-body");
      const mks = [...col.querySelectorAll(".mk")]; if (!mks.length) return;
      nextIdx = (nextIdx + 1) % mks.length; const m = mks[nextIdx];
      col.scrollTo({ top: m.offsetTop - col.offsetTop - 20, behavior: "smooth" });
      box.querySelectorAll(".sbs-flash").forEach(x => x.classList.remove("sbs-flash")); m.classList.add("sbs-flash"); setTimeout(() => m.classList.remove("sbs-flash"), 1500);
    }
  });
  box.addEventListener("change", e => {
    const t = e.target;
    if (t.classList.contains("sbs-sync")) { st.sync = t.checked; keep(); }
    else if (t.classList.contains("sbs-only")) { st.only = t.checked; keep(); box.querySelectorAll(".sbs-body").forEach(b => b.classList.toggle("only-mk", st.only)); }
    else if (t.classList.contains("sbs-show")) {
      const c = t.dataset.c; st.hide = t.checked ? st.hide.filter(x => x !== c) : [...st.hide, c];
      if (st.hide.length >= COLS.length) st.hide = st.hide.filter(x => x !== c);
      keep(); draw();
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
  const wide = () => document.getElementById("main").classList.toggle("wide", location.hash === "#sbs");
  window.addEventListener("hashchange", wide); wide();
  const navh = () => document.documentElement.style.setProperty("--navh", (document.querySelector("nav")?.offsetHeight || 0) + "px");
  window.addEventListener("resize", navh); navh();
  draw();
})();
