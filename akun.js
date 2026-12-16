// Dokumen Panen: Tentang Kami + dokumen pembukaan rekening (asli vs revisi)
(function () {
  const host = document.getElementById("akun"); if (!host || !window.AKUN) return;
  const DOCS = window.AKUN;
  const css = `
  #akun .ak-wrap{display:grid;grid-template-columns:250px minmax(0,1fr);gap:18px;align-items:start}
  #akun .ak-side{position:sticky;top:70px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px;max-height:calc(100vh - 90px);overflow:auto}
  #akun .ak-side h4{margin:8px 8px 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  #akun .ak-side button{display:flex;gap:8px;align-items:flex-start;width:100%;text-align:left;background:none;border:0;border-radius:8px;padding:8px;font:inherit;font-size:13.5px;color:var(--ink);cursor:pointer}
  #akun .ak-side button:hover{background:#F1F5FA}
  #akun .ak-side button.on{background:var(--navy);color:#fff}
  #akun .ak-main,#akun .ak-cols>div{min-width:0} #akun .paper{overflow-wrap:break-word}
  #akun .ak-side .no{background:none!important;border:0!important;color:inherit!important;flex:0 0 auto;min-width:34px;font-weight:700;font-size:12px;opacity:.75;padding-top:1px}
  #akun .ak-side .cnt{margin-left:auto;flex:0 0 auto;font-size:11px;font-weight:700;background:#FFF4C2;color:#7A5B00;border-radius:999px;padding:1px 7px}
  #akun .ak-side button.on .cnt{background:#FFD229;color:#1d2430}
  #akun .ak-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:10px}
  #akun .ak-head h3{margin:0;color:var(--navy);font-size:20px}
  #akun .ak-sub{color:var(--muted);font-size:13px;margin:2px 0 0}
  #akun .ak-modes{display:inline-flex;background:#EEF2F7;border-radius:999px;padding:3px;gap:2px}
  #akun .ak-modes button{border:0;background:none;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:600;color:var(--navy);cursor:pointer}
  #akun .ak-modes button.on{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12)}
  #akun .ak-panels{display:grid;gap:12px;grid-template-columns:1fr 1fr;margin:10px 0 14px}
  #akun .ak-box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:13px}
  #akun .ak-box h5{margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--navy)}
  #akun .ak-box ol{margin:0;padding-left:20px;max-height:220px;overflow:auto} #akun .ak-box li{margin:3px 0}
  #akun .ak-box li a{color:inherit;text-decoration:none} #akun .ak-box li a:hover{text-decoration:underline}
  #akun .ak-box.chk{background:#FFF8E1;border-color:#F2D27A}
  #akun .ak-cols{display:grid;gap:16px} #akun .ak-cols.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  #akun .ak-colh{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}
  #akun .paper{background:#fff;border:1px solid var(--line);border-radius:6px;box-shadow:0 2px 10px rgba(16,24,40,.06);padding:28px 34px;font-size:14px;line-height:1.6;color:#1d2430}
  #akun .kop{display:flex;justify-content:center;margin-bottom:14px} #akun .kop img{height:44px}
  #akun .foot{border-top:1px solid var(--line);margin-top:22px;padding-top:8px;text-align:center;font-size:11px;color:var(--muted)}
  #akun .paper h1{font-size:16px;text-align:center;margin:4px 0 14px;color:#1d2430;line-height:1.4}
  #akun .paper h2{font-size:14.5px;margin:18px 0 8px;color:var(--navy)} #akun .paper h2.c{text-align:center}
  #akun .paper h3{font-size:13.5px;margin:12px 0 6px}
  #akun .paper p{margin:0 0 9px;text-align:justify} #akun .paper p.c{text-align:center}
  #akun .paper .q{margin-left:28px}
  #akun .paper .n1{display:grid;grid-template-columns:28px 1fr;margin:0 0 8px} #akun .paper .n1 b{font-weight:700}
  #akun .paper .n2{display:grid;grid-template-columns:34px 1fr;margin:0 0 6px 28px}
  #akun .paper .n3{display:grid;grid-template-columns:30px 1fr;margin:0 0 4px 62px}
  #akun .paper .bl{margin:0 0 6px 18px;position:relative} #akun .paper .bl:before{content:"•";position:absolute;left:-14px;color:var(--navy)}
  #akun .paper .kv{display:grid;grid-template-columns:minmax(150px,38%) 1fr;gap:10px;align-items:center;padding:6px 0;border-bottom:1px dashed #E5E9EF}
  #akun .paper .kv.i{margin-left:28px;grid-template-columns:minmax(120px,30%) 1fr}
  #akun .paper .kv .k{color:#3a4350} #akun .paper .kv .v{font-weight:600}
  #akun .paper .f{display:grid;grid-template-columns:minmax(150px,38%) 1fr;gap:10px;align-items:center;margin:5px 0}
  #akun .paper .f .box{border:1px solid #CBD3DD;border-radius:6px;height:30px;background:#FAFBFD;display:flex;align-items:center;padding:0 10px;color:#9aa3ae;font-size:12.5px}
  #akun .paper .f .box.sel:after{content:"▾";margin-left:auto}
  #akun .paper .yn{display:flex;gap:18px;align-items:center;margin:14px 0 6px;flex-wrap:wrap} #akun .paper .yn .lbl{min-width:220px;font-weight:600}
  #akun .paper .yn span.r{display:inline-flex;gap:6px;align-items:center} #akun .paper .yn span.r:before{content:"";width:14px;height:14px;border:1.5px solid #7b8794;border-radius:50%}
  #akun .paper .warn{border:2px solid #C62828;background:#FFF5F5;border-radius:8px;padding:10px 14px;margin:12px 0;font-weight:600;text-align:center}
  #akun .paper .ednote{background:#FFF1A8;border-left:4px solid #E6B800;border-radius:4px;padding:6px 10px;margin:8px 0 12px;font-size:12.5px;color:#5A4500} #akun .paper .ednote b{color:#7A5B00}
  #akun .paper .fn{font-size:12px;color:var(--muted);margin:6px 0}
  #akun .paper table{width:100%;border-collapse:collapse;margin:6px 0 10px;font-size:13px}
  #akun .paper td,#akun .paper th{border:1px solid #DDE3EA;padding:7px 10px;text-align:left;vertical-align:middle}
  #akun .paper td.yr{width:70px;text-align:center;font-weight:700;color:var(--navy);background:#EEF3F9}
  #akun .paper th{background:#F1F5FA;color:var(--navy);font-weight:700}
  #akun .paper .party{margin:10px 0 2px;font-weight:700}
  #akun del.ch{background:#FDE7E7;color:#9E2A1C;text-decoration:line-through;border-radius:3px;padding:0 2px}
  #akun ins.ch{background:#FFF1A8;color:#1d2430;text-decoration:none;border-bottom:2px solid #E6B800;border-radius:3px;padding:0 2px}
  #akun sup.cn{font-size:10px;font-weight:700;color:#fff;background:#C98B00;border-radius:999px;padding:0 5px;margin-left:2px;cursor:pointer}
  #akun .line-del{background:#FDE7E7;text-decoration:line-through;color:#9E2A1C;border-radius:6px}
  #akun .line-ins{background:#FFF8D6;outline:2px dashed #E6B800;outline-offset:2px;border-radius:6px}
  #akun .flash{animation:akfl 1.4s} @keyframes akfl{0%,40%{box-shadow:0 0 0 4px #FFD229}100%{box-shadow:none}}
  #akun .ak-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);margin:4px 0 10px}
  #akun .ak-leg del,#akun .ak-leg ins{font-size:12.5px}
  @media (max-width:900px){#akun .ak-wrap{grid-template-columns:1fr}#akun .ak-side{position:static;max-height:none;display:flex;overflow:auto;gap:4px}#akun .ak-side h4{display:none}#akun .ak-side button{white-space:nowrap;width:auto}#akun .ak-panels,#akun .ak-cols.two{grid-template-columns:1fr}#akun .paper{padding:18px}}
  @media print{#akun .ak-side,#akun .ak-head .acts,#akun .ak-modes,#akun .ak-panels{display:none}#akun .ak-wrap{display:block}#akun .paper{box-shadow:none;border:0}}
  `;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
  const E = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const S1 = "\u0001", S2 = "\u0002", S3 = "\u0003";
  const isW = c => /[0-9A-Za-zÀ-ÿ]/.test(c || "");
  // terapkan perubahan ke teks markup, sisipkan penanda
  function apply(doc) {
    let s = doc.src; const lineMarks = {}; // anchor -> {kind,i}
    doc.ops.forEach((o, i) => {
      if (o.t === "R") {
        let a = o.old, b = o.new, p = 0, q = 0;
        while (p < a.length && p < b.length && a[p] === b[p]) p++;
        while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
        while (p > 0 && isW(a[p - 1]) && (isW(a[p]) || isW(b[p]))) p--;
        while (q > 0 && isW(a[a.length - q]) && (isW(a[a.length - q - 1]) || isW(b[b.length - q - 1]))) q--;
        const pre = a.slice(0, p), suf = a.slice(a.length - q), mo = a.slice(p, a.length - q), mn = b.slice(p, b.length - q);
        const tok = pre + S1 + i + "~" + mo + S2 + mn + S3 + suf;
        s = o.all ? s.split(a).join(tok) : s.replace(a, () => tok);
      }
    });
    return s;
  }
  function inline(t, mode, dir) {
    let h = E(t);
    h = h.replace(/\u0001(\d+)~([^\u0002]*)\u0002([^\u0003]*)\u0003/g, (m, i, o, n) => {
      if (mode === "clean") return n;
      if (mode === "asli") return o;
      return (o ? `<del class="ch">${o}</del>` : "") + (n ? `<ins class="ch">${n}</ins>` : "") + `<sup class="cn" data-i="${i}" id="${dir}-c${i}">${+i + 1}</sup>`;
    });
    return h;
  }
  function render(src, mode, doc, dir) {
    const ops = doc.ops || [];
    let lines = src.split("\n");
    const out = [];
    // baris yang dihapus / ditambah
    const del = {}, add = {};
    ops.forEach((o, i) => { if (o.t === "D") del[o.anchor] = i; if (o.t === "A") add[o.anchor] = { line: o.line, i }; });
    const items = [];
    lines.forEach(l => {
      if (!l.trim()) return;
      let cls = "", tag = null;
      const dk = Object.keys(del).find(k => l.startsWith(k));
      if (dk !== undefined && mode !== "asli") { if (mode === "clean") return; cls = "line-del"; tag = del[dk]; }
      items.push({ l, cls, tag });
      const ak = Object.keys(add).find(k => l.startsWith(k));
      if (ak !== undefined && mode !== "asli") items.push({ l: add[ak].line, cls: mode === "clean" ? "" : "line-ins", tag: mode === "clean" ? null : add[ak].i });
    });
    let tbl = null;
    const flush = () => { if (tbl) { out.push(`<table>${tbl.join("")}</table>`); tbl = null; } };
    items.forEach(({ l, cls, tag }) => {
      const sp = l.indexOf(" "), code = l.slice(0, sp), rest = l.slice(sp + 1);
      const I = t => inline(t, mode, dir), IB = t => I(t).replace(/ \/ /g, "<br>");
      const mk = tag !== null && tag !== undefined ? `<sup class="cn" data-i="${tag}" id="${dir}-c${tag}">${tag + 1}</sup>` : "";
      const C = cls ? ` class="${cls}"` : "";
      const parts = rest.split("|");
      if (/^T[23H]$/.test(code)) {
        if (!tbl) tbl = [];
        const cells = parts.map((x, k) => code === "TH" ? `<th>${I(x)}</th>` : `<td${k === 0 && /^\d{4}$/.test(x) ? ' class="yr"' : ""}>${IB(x)}</td>`).join("");
        tbl.push(`<tr${C}>${cells.replace(/<\/t[dh]>$/, mk + "$&")}</tr>`); return;
      }
      flush();
      const w = h => `<div${C}>${h}${mk}</div>`;
      switch (code) {
        case "H1": out.push(`<h1${C}>${I(rest)}${mk}</h1>`); break;
        case "H2": out.push(`<h2${C}>${I(rest)}${mk}</h2>`); break;
        case "H2C": out.push(`<h2 class="c ${cls}">${I(rest)}${mk}</h2>`); break;
        case "H3": out.push(`<h3${C}>${I(rest)}${mk}</h3>`); break;
        case "P": out.push(`<p${C}>${I(rest)}${mk}</p>`); break;
        case "Q": out.push(`<p class="q ${cls}">${I(rest)}${mk}</p>`); break;
        case "C": out.push(`<p class="c ${cls}">${I(rest)}${mk}</p>`); break;
        case "W": out.push(`<div class="warn ${cls}">${I(rest)}${mk}</div>`); break;
        case "NOTE": out.push(`<div class="ednote ${cls}"><b>CATATAN (hapus sebelum diterbitkan):</b> ${I(rest)}${mk}</div>`); break;
        case "FN": out.push(`<div class="fn ${cls}">${I(rest)}${mk}</div>`); break;
        case "BL": out.push(`<div class="bl ${cls}">${I(rest)}${mk}</div>`); break;
        case "N1": out.push(`<div class="n1 ${cls}"><b>${I(parts[0])}</b><div>${I(parts.slice(1).join("|"))}${mk}</div></div>`); break;
        case "N2": out.push(`<div class="n2 ${cls}"><span>${I(parts[0])}</span><div>${I(parts.slice(1).join("|"))}${mk}</div></div>`); break;
        case "N3": out.push(`<div class="n3 ${cls}"><span>${I(parts[0])}</span><div>${I(parts.slice(1).join("|"))}${mk}</div></div>`); break;
        case "KV": case "KVI": out.push(`<div class="kv${code === "KVI" ? " i" : ""} ${cls}"><div class="k">${I(parts[0])}</div><div class="v">${parts[1] ? IB(parts[1]) : '<span style="color:#9aa3ae;font-weight:400">: ……………………</span>'}${mk}</div></div>`); break;
        case "PARTY": out.push(`<div class="party ${cls}">${I(parts[0])}</div><div class="kv i"><div class="k">${I(parts[1])}</div><div class="v"><span style="color:#9aa3ae;font-weight:400">: ……………………</span></div></div>`); break;
        case "F": out.push(`<div class="f ${cls}"><div>${I(rest)}</div><div class="box">${mk}</div></div>`); break;
        case "S": out.push(`<div class="f ${cls}"><div>${I(rest)}</div><div class="box sel">Pilih${mk}</div></div>`); break;
        case "U": out.push(`<div class="f ${cls}"><div>${I(rest)}</div><div class="box">⤒ Unggah file${mk}</div></div>`); break;
        case "SEL": out.push(`<div class="f ${cls}" style="margin-left:62px"><div></div><div class="box sel">${I(rest)}${mk}</div></div>`); break;
        case "YN": out.push(`<div class="yn ${cls}"><span class="lbl">${I(rest)}${mk}</span><span class="r">Ya</span><span class="r">Tidak</span></div>`); break;
        case "YN2": out.push(`<p class="${cls}" style="margin:10px 0 2px">${I(parts[0])}${mk}</p><div class="yn"><span class="r">${I(parts[1])}</span><span class="r">${I(parts[2])}</span></div>`); break;
        case "DT": out.push(`<div class="f ${cls}"><div><b>${I(rest)}</b>${mk}</div><div class="box">dd / mm / yyyy</div></div>`); break;
        default: out.push(w(I(rest)));
      }
    });
    flush();
    return out.join("");
  }
  const paper = (inner) => `<div class="paper"><div class="kop"><img src="assets/logos/panen.png?v=20261215172942" alt="Panen Kapital Berjangka"></div>${inner}<div class="foot">Panen Tower lantai 5, Jalan Patal Senayan No 31, Grogol Utara, Kebayoran Lama, Jakarta Selatan 12210 · (021) 2168 4233 · www.panenkapitalberjangka.co.id</div></div>`;
  const nOps = d => d.rewrite ? 0 : d.ops.length;
  let cur = 0, mode = "mark";
  const side = `<div class="ak-side"><h4>Halaman website</h4>${DOCS.map((d, i) => (i === 1 ? `<h4>Dokumen pembukaan rekening</h4>` : "") + `<button type="button" data-d="${i}"><span class="no">${d.no ? E(d.no) : "★"}</span><span>${E(d.title)}</span>${nOps(d) ? `<span class="cnt">${nOps(d)}</span>` : ""}</button>`).join("")}</div>`;
  host.innerHTML = `<h2>Dokumen Panen</h2><p class="sub2">Halaman Tentang Kami versi lengkap dan 12 dokumen pembukaan rekening online Panen (versi 29 Desember 2025), dalam bentuk HTML. Pilih <b>Revisi + tanda</b> untuk melihat setiap perubahan: <del class="ch" style="background:#FDE7E7;color:#9E2A1C">teks lama</del> <ins class="ch" style="background:#FFF1A8;text-decoration:none;border-bottom:2px solid #E6B800">teks baru</ins> dengan nomor catatan. Perubahan hanya merapikan salah ketik, ejaan, dan konsistensi. Isi formulir yang diatur Bappebti tidak diubah kecuali ditandai di kotak "Perlu dicek".</p><div class="ak-wrap">${side}<div class="ak-main"></div></div>`;
  const main = host.querySelector(".ak-main");
  function show() {
    const d = DOCS[cur];
    host.querySelectorAll(".ak-side button").forEach(b => b.classList.toggle("on", +b.dataset.d === cur));
    const modes = d.rewrite ? [["mark", "Revisi"], ["asli", "Asli (website)"], ["both", "Berdampingan"]] : [["mark", "Revisi + tanda"], ["clean", "Revisi bersih"], ["asli", "Asli"], ["both", "Berdampingan"]];
    if (!modes.some(m => m[0] === mode)) mode = "mark";
    const pdf = d.pdf ? `<a class="act act-pdf" href="downloads/panen/akun/${encodeURIComponent(d.pdf)}" target="_blank" rel="noopener">📄 PDF asli</a>` : "";
    const dl = (d.dl || []).map(([t, l, h]) => `<a class="act act-${t}" href="${h}" ${t === "word" ? "download" : 'target="_blank" rel="noopener"'}>${l}</a>`).join("");
    let h = `<div class="ak-head"><div><h3>${d.no ? E(d.no) + ". " : ""}${E(d.title)}</h3><p class="ak-sub">${E(d.form || "")}${nOps(d) ? ` · ${nOps(d)} perubahan` : ""}${d.note ? " · " + E(d.note) : ""}</p></div>
      <div class="acts">${dl}${pdf}<button type="button" class="act act-word ak-print">🖨 Cetak / PDF</button></div></div>
      <div class="ak-modes">${modes.map(([k, l]) => `<button type="button" data-m="${k}" class="${k === mode ? "on" : ""}">${l}</button>`).join("")}</div>`;
    const notes = d.ops.map((o, i) => `<li><a href="#" data-go="${i}">${E(o.note)}</a></li>`).join("");
    if (notes || (d.checks || []).length) h += `<div class="ak-panels">${notes ? `<div class="ak-box"><h5>Catatan perubahan (${d.ops.length})</h5><ol>${notes}</ol></div>` : ""}${(d.checks || []).length ? `<div class="ak-box chk"><h5>⚠ Perlu dicek tim Kepatuhan</h5><ol>${d.checks.map(c => `<li>${E(c)}</li>`).join("")}</ol></div>` : ""}</div>`;
    const revSrc = d.rewrite ? d.src : apply(d), asliSrc = d.rewrite ? d.asli : apply(d);
    const R = (m, dir) => paper(render(m === "asli" ? asliSrc : revSrc, d.rewrite ? (m === "mark" ? "clean" : m) : m, d, dir));
    if (mode === "both") h += `<div class="ak-cols two"><div><p class="ak-colh">Asli</p>${R("asli", "a")}</div><div><p class="ak-colh">Revisi</p>${R(d.rewrite ? "clean" : "mark", "b")}</div></div>`;
    else h += `<div class="ak-cols">${R(mode, "s")}</div>`;
    main.innerHTML = h;
  }
  host.addEventListener("click", e => {
    const b = e.target.closest(".ak-side button"); if (b) { cur = +b.dataset.d; show(); main.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const m = e.target.closest(".ak-modes button"); if (m) { mode = m.dataset.m; show(); return; }
    if (e.target.closest(".ak-print")) { window.print(); return; }
    const g = e.target.closest("[data-go]"); if (g) {
      e.preventDefault(); if (mode === "asli" || mode === "clean") { mode = "mark"; show(); }
      const t = main.querySelector(`sup.cn[data-i="${g.dataset.go}"]`);
      if (t) { const box = t.closest("p,div,tr,h1,h2,h3") || t; box.scrollIntoView({ behavior: "smooth", block: "center" }); box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash"); }
      return;
    }
    const c = e.target.closest("sup.cn"); if (c) { const li = main.querySelectorAll(".ak-box:not(.chk) li")[+c.dataset.i]; if (li) { li.scrollIntoView({ block: "nearest" }); li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); } }
  });
  show();
})();
