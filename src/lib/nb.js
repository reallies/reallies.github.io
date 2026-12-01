import { wfHtml } from './wf.js';

/* 웹 줄바꿈 — 숫자·기호가 든 어절은 한 덩어리, 가운뎃점은 줄 첫머리에 오지 않게(4단계 #17·#18 · 10-12).
   PDF 빌드(마이리얼트립 build.py wrap())와 같은 규칙. 글자는 바꾸지 않는다 — 표시만(span · 붙임 공백) */

/* 영문 이름 표기 — 원본(볼트)은 대문자 「HYUNSEOK OH」. 화면에는 「Hyunseok Oh」로(Hallmark 67 · 원본은 그대로) */
export const nameCase = (s = '') => s.toLowerCase().replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase());

export const NB_TOKEN = /[\d%×/~]/;
/* 가운뎃점 앞은 붙인다 — 「 · 」는 붙임 공백, 「a·b」는 단어 결합자(줄 첫머리 「·LLM」 방지) */
const dots = (s) => s.replaceAll(' · ', '\u00a0· ').replace(/(?<!\s)·/g, '\u2060·');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Astro 템플릿용 — 문자열 → HTML 문자열(set:html) */
export function nb(s = '') {
  /* **강조**(👤 10-13 칸당 핵심 구절 하나) — 어절마다 <strong>을 열고 닫아 nb span과 엇갈리지 않게 한다.
     12-01 개편 원고는 강조가 어절 중간에서 닫힌다(「**문제 근거**로」) — 예전처럼 어절 끝에서만 닫으면 <strong>이 안 닫혀 뒤 문단까지 굵어졌다 */
  let bold = false;
  return esc(dots(String(s)).replace(/\*\*(.+?)\*\*/g, '\u0001$1\u0002'))
    .replace(/[^\s]+/g, (w) => {
      const parts = w.split(/([\u0001\u0002])/);
      let inner = bold ? '<strong>' : '';
      for (const p of parts) {
        if (p === '\u0001') { if (!bold) inner += '<strong>'; bold = true; }
        else if (p === '\u0002') { if (bold) inner += '</strong>'; bold = false; }
        else inner += p;
      }
      if (bold) inner += '</strong>';
      inner = inner.replaceAll('<strong></strong>', '');
      return NB_TOKEN.test(w.replace(/[\u0001\u0002]/g, '')) ? `<span class="nb">${inner}</span>` : inner;
    });
}

/* 마크다운 본문용 rehype 플러그인 — 텍스트 노드만 손댄다(code·pre 안은 그대로) · 표는 가로 스크롤 상자로 감싼다 */
export function rehypeWeb() {
  const SKIP = new Set(['code', 'pre', 'script', 'style']);
  const split = (value) => {
    const out = [];
    let buf = '';
    for (const part of dots(value).split(/(\s+)/)) {
      if (part && !/^\s+$/.test(part) && NB_TOKEN.test(part)) {
        if (buf) out.push({ type: 'text', value: buf });
        buf = '';
        out.push({ type: 'element', tagName: 'span', properties: { className: ['nb'] }, children: [{ type: 'text', value: part }] });
      } else buf += part;
    }
    if (buf) out.push({ type: 'text', value: buf });
    return out;
  };
  /* 좁은 화면에서 표를 행별 카드로 쌓을 때 쓰는 칸 이름 — 칸마다 data-label로 표 머리글을 넣는다 */
  const els = (n, tag) => (n.children ?? []).filter((c) => c.type === 'element' && (!tag || c.tagName === tag));
  const text = (n) => n.value ?? (n.children ?? []).map(text).join('');
  const labelCells = (table) => {
    const [head] = els(table, 'thead');
    const [hrow] = head ? els(head, 'tr') : [];
    if (!hrow) return;
    const labels = els(hrow).map((th) => text(th).trim());
    for (const body of els(table, 'tbody')) for (const tr of els(body, 'tr'))
      els(tr).forEach((td, i) => { td.properties = { ...td.properties, dataLabel: labels[i] ?? '' }; });
  };
  const walk = (node) => {
    if (!node.children) return;
    const kids = [];
    for (const c of node.children) {
      if (c.type === 'text') kids.push(...split(c.value));
      else if (c.type === 'element' && c.tagName === 'p' && els(c, 'img').length && els(c).every((e) => e.tagName === 'img' && /wireframe-\d\.svg$/.test(e.properties.src ?? ''))) {
        for (const im of els(c)) kids.push({ type: 'raw', value: wfHtml(im.properties.src, im.properties.alt ?? '') });
      }
      else if (c.type === 'element' && c.tagName === 'table') {
        labelCells(c);
        walk(c);
        kids.push({ type: 'element', tagName: 'div', properties: { className: ['table-scroll'] }, children: [c] });
      } else {
        if (c.type === 'element' && !SKIP.has(c.tagName)) walk(c);
        else if (c.type === 'root') walk(c);
        kids.push(c);
      }
    }
    /* 이어 붙은 각주 번호는 한 덩어리 — 줄 끝에서 「4, 2,」와 「5, 1」로 갈라지지 않게 */
    const isRef = (k) => k?.type === 'element' && k.tagName === 'sup';
    const merged = [];
    for (let i = 0; i < kids.length; i++) {
      if (!isRef(kids[i]) || !isRef(kids[i + 1])) { merged.push(kids[i]); continue; }
      const group = [];
      while (isRef(kids[i])) group.push(kids[i++]);
      i--;
      merged.push({ type: 'element', tagName: 'span', properties: { className: ['nb'] }, children: group });
    }
    node.children = merged;
  };
  return (tree) => walk(tree);
}
