// Word versi asli (ori) dokumen Panen dari teks website, bagian yang perlu diganti diberi komentar Word. Arg: REPO
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat, Footer, PageNumber, Header, ImageRun, ShadingType, CommentRangeStart, CommentRangeEnd, CommentReference } = require('docx');
const REPO = process.argv[2], T = path.join(REPO, 'tools');
const FONT = 'Arial';
const run = (t, o = {}) => new TextRun({ text: t, font: FONT, ...o });
const logo = path.join(REPO, 'assets/logos/panen.png');
const lb = fs.readFileSync(logo), lw = lb.readUInt32BE(16), lh = lb.readUInt32BE(20);
const DOCS = [
  ['panen_now_terms.txt', 'Panen-Syarat-dan-Ketentuan-ori.docx', 'Syarat dan Ketentuan', 'https://cabinet.panenkapitalberjangka.co.id/terms'],
  ['panen_now_privacy.txt', 'Panen-Kebijakan-Privasi-ori.docx', 'Kebijakan Privasi', 'https://cabinet.panenkapitalberjangka.co.id/privacy-policy'],
  ['panen_now_about.txt', 'Panen-Tentang-Perusahaan-ori.docx', 'Tentang Perusahaan', 'https://panenkapitalberjangka.co.id/page/legalitas'],
];
(async () => {
  for (const [src, out, name, url] of DOCS) {
    const comments = [], kids = [];
    const lines = fs.readFileSync(path.join(T, src), 'utf8').split('\n').filter(l => l.trim());
    const meta = []; let missing = false; const body = [];
    for (const l of lines) {
      const t = l.replace(/^!(B|Y) /, '');
      if (/^## Belum ada/.test(t)) { missing = true; continue; }
      if (missing || /^\(Tanpa|^Website \/|^Halaman \//.test(t)) { meta.push(t.split(' || ').join(' → ')); continue; }
      body.push(l);
    }
    const intro = [run(`Versi asli dari ${url} (diambil 15 Desember 2026). Bagian yang perlu diganti disorot biru dan diberi komentar.`, { size: 18, color: '1A4C9C' })];
    if (meta.length) {
      comments.push({ id: 0, author: 'Tim Sales', initials: 'TS', date: new Date('2026-12-15T12:00:00+07:00'), children: [new Paragraph({ children: [new TextRun({ text: 'Belum ada di dokumen ini:', bold: true })] }), ...meta.map(m => new Paragraph({ children: [new TextRun('• ' + m)] }))] });
      intro.unshift(new CommentRangeStart(0)); intro.push(new CommentRangeEnd(0), new TextRun({ children: [new CommentReference(0)] }));
    }
    kids.push(new Paragraph({ spacing: { after: 160 }, shading: { fill: 'EEF4FF', type: ShadingType.CLEAR, color: 'auto' }, children: intro }));
    for (let line of body) {
      let mark = false, note = null;
      if (line.startsWith('!B ') || line.startsWith('!Y ')) { mark = true; line = line.slice(3); }
      if (line.includes(' || ')) [line, note] = line.split(' || ');
      let kind = 'p';
      if (line.startsWith('## ')) { kind = 'h2'; line = line.slice(3); } else if (line.startsWith('# ')) { kind = 'h1'; line = line.slice(2); } else if (line.startsWith('- ')) { kind = 'li'; line = line.slice(2); }
      const r = run(line, { bold: kind !== 'p' && kind !== 'li', size: kind === 'h1' ? 32 : kind === 'h2' ? 24 : 21, highlight: mark ? 'cyan' : undefined });
      let children = [r];
      if (note) {
        const id = comments.length;
        comments.push({ id, author: 'Tim Sales', initials: 'TS', date: new Date('2026-12-15T12:00:00+07:00'), children: [new Paragraph({ children: [new TextRun(note)] })] });
        children = [new CommentRangeStart(id), r, new CommentRangeEnd(id), new TextRun({ children: [new CommentReference(id)] })];
      }
      kids.push(new Paragraph({
        heading: undefined, keepNext: kind.startsWith('h'),
        numbering: kind === 'li' ? { reference: 'b', level: 0 } : undefined,
        spacing: { before: kind === 'h2' ? 240 : 0, after: kind === 'h1' ? 160 : 90, line: 276 },
        alignment: kind === 'p' ? AlignmentType.JUSTIFIED : AlignmentType.LEFT, children
      }));
    }
    const doc = new Document({
      comments: { children: comments },
      styles: { default: { document: { run: { font: FONT, size: 21 } } } },
      numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] }] },
      sections: [{
        properties: { page: { margin: { top: 1300, bottom: 1200, left: 1300, right: 1300 } } },
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new ImageRun({ type: 'png', data: lb, transformation: { width: Math.round(lw * 30 / lh), height: 30 } })] })] }) },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run(`Panen · ${name} (versi asli) · hal. `, { size: 16, color: '8A93A0' }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: '8A93A0' })] })] }) },
        children: kids
      }]
    });
    fs.writeFileSync(path.join(REPO, 'downloads/panen', out), await Packer.toBuffer(doc));
    console.log(out, comments.length, 'komentar');
  }
})();
