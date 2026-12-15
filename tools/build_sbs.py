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


import re as _re
def split_meta(blocks, kind):
    meta = {'notes': [], 'links': [], 'status': []}
    out = []; sec = None
    for b in blocks:
        h = b.get('h', ''); t = _re.sub('<[^>]+>', '', h).strip()
        links = _re.findall(r'href="([^"]+)"', h)
        if b['k'] == 'h2' and t in ('Status', 'Link resmi', 'Poin utama'):
            sec = t; continue
        if sec == 'Status':
            meta['status'].append(t); continue
        if sec == 'Link resmi' or t.startswith('Dokumen asli'):
            for u in links: meta['links'].append([html.unescape(t.split(':')[0].strip()) or 'Link', u])
            continue
        if t.startswith('Keterangan warna'): continue
        if b['k'] == 'h1': b = dict(b, h=_re.sub(r'\s*—\s*(FINEX|MIFX)\s*\(VERSI EDIT\)', '', h))
        if _re.match(r'^(Versi kerja yang bisa diedit|Ringkasan ditulis ulang|Dokumen ini merupakan ringkasan|Dokumen ini adalah ringkasan)', t) or ' · Ringkasan untuk diedit' in t:
            if ' · Ringkasan untuk diedit' not in t: meta['notes'].append(t)
            continue
        if t.startswith('Berlaku sejak') and 'Dokumen ini adalah usulan' in t:
            i = h.find('Dokumen ini adalah usulan'); meta['notes'].append(t[t.find('Dokumen ini adalah usulan'):]); b = dict(b, h=h[:i].strip())
        out.append(b)
    return {'meta': meta, 'blocks': out}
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
LINKS = {'Privasi': 'https://cabinet.panenkapitalberjangka.co.id/privacy-policy', 'S&K': 'https://cabinet.panenkapitalberjangka.co.id/terms', 'About Us': 'https://panenkapitalberjangka.co.id/page/legalitas', 'AML': None}
for d, cols in data.items():
    for k in cols:
        cols[k] = split_meta(cols[k], k)
    if LINKS[d]: cols['panen_now']['meta']['links'].append(['Halaman resmi', LINKS[d]])
    cols['panen_now']['meta']['notes'].append('Teks asli dari website/Client Area Panen, diambil 15 Desember 2026.')
    cols['panen_now']['meta']['type'] = 'Teks asli'
    cols['panen_rev']['meta']['type'] = 'Usulan revisi' if d in ('Privasi', 'AML') else 'Ringkasan revisi'
    for k in ('finex', 'mifx'):
        cols[k]['meta']['type'] = 'Ringkasan per bagian' if any('Versi kerja' in n for n in cols[k]['meta']['notes']) else 'Ringkasan'
open(REPO + '/data/sbs.js', 'w', encoding='utf-8').write('window.SBS = ' + json.dumps(data, ensure_ascii=False) + ';\n')
for d, cols in data.items():
    print(d, {k: (len(v['blocks']), v['meta']) for k, v in cols.items() if k in ('mifx','panen_rev')})
