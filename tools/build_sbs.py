"""Bangun data side-by-side (data/sbs.js) dari teks Panen sekarang + file Word di repo."""
import json, re, sys, html
from docx import Document
from docx.enum.text import WD_COLOR_INDEX
from docx.table import Table
from docx.text.paragraph import Paragraph

REPO = sys.argv[1]
E = html.escape


def txt_blocks(path):
    out = []
    for line in open(path, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line.strip():
            continue
        mark, note = None, None
        if line.startswith('!B ') or line.startswith('!Y '):
            mark = 'blue' if line[1] == 'B' else 'yellow'
            line = line[3:]
        if ' || ' in line:
            line, note = line.split(' || ', 1)
        kind = 'p'
        if line.startswith('## '):
            kind, line = 'h2', line[3:]
        elif line.startswith('# '):
            kind, line = 'h1', line[2:]
        elif line.startswith('- '):
            kind, line = 'li', line[2:]
        b = {'k': kind, 'h': E(line)}
        if mark: b['m'] = mark
        if note: b['n'] = note
        out.append(b)
    return out


HL = {WD_COLOR_INDEX.YELLOW: 'yellow', WD_COLOR_INDEX.TURQUOISE: 'blue', WD_COLOR_INDEX.BRIGHT_GREEN: 'blue', WD_COLOR_INDEX.BLUE: 'blue'}


def para_html(p):
    parts, marks = [], set()
    from docx.text.hyperlink import Hyperlink
    for r in p.iter_inner_content():
        if isinstance(r, Hyperlink):
            u = r.url or r.address
            if r.text.strip():
                parts.append(f'<a href="{E(u)}" target="_blank" rel="noopener">{E(r.text)}</a>')
            continue
        t = r.text
        if not t:
            continue
        s = E(t)
        hl = HL.get(r.font.highlight_color)
        if hl:
            marks.add(hl); s = f'<mark class="{hl}">{s}</mark>'
        if r.bold:
            s = f'<b>{s}</b>'
        parts.append(s)
    # hyperlink runs (python-docx skips them in .runs)
    if not parts:
        t = p.text
        if t.strip():
            parts.append(E(t))
    return ''.join(parts).strip(), marks


def iter_block(doc):
    body = doc.element.body
    for ch in body.iterchildren():
        tag = ch.tag.split('}')[1]
        if tag == 'p':
            yield Paragraph(ch, doc)
        elif tag == 'tbl':
            yield Table(ch, doc)


def docx_blocks(path):
    doc = Document(path)
    out = []
    first = True
    for b in iter_block(doc):
        if isinstance(b, Table):
            rows = []
            for r in b.rows:
                cells = []
                for c in r.cells:
                    ch, mk = [], set()
                    for p in c.paragraphs:
                        h, m = para_html(p); mk |= m
                        if h: ch.append(h)
                    cells.append('<br>'.join(ch))
                rows.append(cells)
            out.append({'k': 'table', 'rows': rows})
            continue
        h, marks = para_html(b)
        if not h:
            continue
        plain = b.text.strip()
        sizes = [r.font.size.pt for r in b.runs if r.font.size]
        allbold = b.runs and all(r.bold for r in b.runs if r.text.strip())
        num = b._p.pPr is not None and b._p.pPr.numPr is not None
        if first and sizes and max(sizes) >= 15:
            kind = 'h1'
        elif allbold and len(plain) < 120 and not num:
            kind = 'h2'
        elif num:
            kind = 'li'
        else:
            kind = 'p'
        first = False
        blk = {'k': kind, 'h': h}
        if plain.startswith('Keterangan warna'): marks = set()
        if 'blue' in marks: blk['m'] = 'blue'
        elif 'yellow' in marks: blk['m'] = 'yellow'
        out.append(blk)
    return out


D = REPO + '/downloads/'
S = REPO + '/tools/'
data = {
    'Privasi': {
        'panen_now': txt_blocks(S + 'panen_now_privacy.txt'),
        'panen_rev': docx_blocks(D + 'panen/Panen-Kebijakan-Privasi-usulan.docx'),
        'finex': docx_blocks(D + 'finex/Finex-Kebijakan-Privasi-versi-edit.docx'),
        'mifx': docx_blocks(D + 'mifx/MIFX-Kebijakan-Privasi-ringkasan.docx'),
    },
    'S&K': {
        'panen_now': txt_blocks(S + 'panen_now_terms.txt'),
        'panen_rev': docx_blocks(D + 'panen/Panen-Syarat-dan-Ketentuan-ringkasan.docx'),
        'finex': docx_blocks(D + 'finex/Finex-Kondisi-Default-versi-edit.docx'),
        'mifx': docx_blocks(D + 'mifx/MIFX-Syarat-dan-Ketentuan-ringkasan.docx'),
    },
    'AML': {
        'panen_now': txt_blocks(S + 'panen_now_aml.txt'),
        'panen_rev': docx_blocks(D + 'panen/Panen-Kebijakan-APU-PPT-usulan.docx'),
        'finex': docx_blocks(D + 'finex/Finex-Kebijakan-AML-ringkasan.docx'),
        'mifx': docx_blocks(D + 'mifx/MIFX-Kebijakan-AML-ringkasan.docx'),
    },
    'About Us': {
        'panen_now': txt_blocks(S + 'panen_now_about.txt'),
        'panen_rev': docx_blocks(D + 'panen/Panen-Tentang-Perusahaan-ringkasan.docx'),
        'finex': docx_blocks(D + 'finex/Finex-Tentang-Perusahaan-ringkasan.docx'),
        'mifx': docx_blocks(D + 'mifx/MIFX-Tentang-Perusahaan-ringkasan.docx'),
    },
}
open(REPO + '/data/sbs.js', 'w', encoding='utf-8').write('window.SBS = ' + json.dumps(data, ensure_ascii=False) + ';\n')
for d, cols in data.items():
    print(d, {k: (len(v), sum(1 for b in v if b.get('m') == 'blue'), sum(1 for b in v if b.get('m') == 'yellow')) for k, v in cols.items()})
