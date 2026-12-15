// 演算法互動講義：路由、播放器、測驗、小工具
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nums = s => (String(s).match(/-?\d+(\.\d+)?/g) || []).map(Number); // 把輸入字串轉成數字陣列
const INF = Infinity;
const fmt = v => v === INF ? '∞' : (Number.isInteger(v) ? v : +v.toFixed(3));

// 陣列格子
function cells(a, cls = {}, opt = {}) {
  return '<div class="arr">' + a.map((v, i) =>
    `<div class="cell ${typeof cls === 'function' ? cls(i, v) : (cls[i] || '')}">${v === null || v === undefined ? '' : fmt(v)}${opt.idx === false ? '' : `<small>${(opt.base || 0) + i}</small>`}</div>`).join('') + '</div>';
}
// 長條圖
function bars(a, cls = () => '') {
  const mx = Math.max(1, ...a.map(Math.abs));
  return '<div class="bars">' + a.map((v, i) => `<div class="bar ${cls(i, v)}" style="height:${8 + 150 * Math.abs(v) / mx}px"><span>${v}</span></div>`).join('') + '</div>';
}
// 表格：rows 是二維陣列，cls(i,j) 回傳 class
function table(head, rows, cls = () => '', extra = '') {
  return `<div class="scroll"><table class="t ${extra}">` + (head ? '<tr>' + head.map(h => `<th>${h}</th>`).join('') + '</tr>' : '') +
    rows.map((r, i) => '<tr>' + r.map((c, j) => (j === 0 && head ? `<th>${c}</th>` : `<td class="${cls(i, j) || ''}">${c === undefined || c === null ? '' : (typeof c === 'number' ? fmt(c) : c)}</td>`)).join('') + '</tr>').join('') + '</table></div>';
}
// 畫圖：nodes {id,x,y,cls,label}，edges {u,v,w,cls,dir}
function graph(g) {
  const W = g.W || 520, H = g.H || 300, R = g.r || 19, pos = {};
  g.nodes.forEach(n => pos[n.id] = n);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}"><defs><marker id="ah${g.mk || ''}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffffffaa"/></marker></defs>`;
  (g.edges || []).forEach(e => {
    const a = pos[e.u], b = pos[e.v]; if (!a || !b) return;
    let x1 = a.x, y1 = a.y, x2 = b.x, y2 = b.y;
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    let ox = 0, oy = 0;
    if (e.bend) { ox = -dy / L * e.bend; oy = dx / L * e.bend; }
    if (e.dir) { x2 -= dx / L * (R + 3); y2 -= dy / L * (R + 3); x1 += dx / L * R; y1 += dy / L * R; }
    const t = e.t ?? .5, mx = x1 + (x2 - x1) * t + ox, my = y1 + (y2 - y1) * t + oy;
    s += e.bend ? `<path class="g-edge ${e.cls || ''}" fill="none" d="M${x1} ${y1}Q${mx + ox} ${my + oy} ${x2} ${y2}" ${e.dir ? `marker-end="url(#ah${g.mk || ''})"` : ''}/>`
      : `<line class="g-edge ${e.cls || ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${e.dir ? `marker-end="url(#ah${g.mk || ''})"` : ''}/>`;
    if (e.w !== undefined && e.w !== '') s += `<text class="g-w ${e.cls === 'hl' ? 'hl' : ''}" x="${mx}" y="${my}">${e.w}</text>`;
  });
  g.nodes.forEach(n => {
    s += `<g class="g-node ${n.cls || ''}"><circle cx="${n.x}" cy="${n.y}" r="${n.r || R}"/><text x="${n.x}" y="${n.y}">${n.label ?? n.id}</text>`;
    if (n.sub !== undefined) s += `<text x="${n.x}" y="${n.y + R + 12}" style="font-size:11px;fill:var(--peach)">${n.sub}</text>`;
    s += '</g>';
  });
  return s + '</svg>';
}
// 圓形排點
function circleLayout(ids, W = 520, H = 300, pad = 40) {
  const cx = W / 2, cy = H / 2, r = Math.min(W, H) / 2 - pad;
  return ids.map((id, i) => ({ id, x: Math.round(cx + r * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / ids.length)), y: Math.round(cy + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / ids.length)) }));
}
// 解析 "a b 3" 這種邊清單
function parseEdges(txt) {
  return txt.split(/\n|;|,/).map(l => l.trim().split(/\s+/)).filter(p => p.length >= 2 && p[0])
    .map(p => ({ u: p[0], v: p[1], w: p[2] === undefined ? 1 : Number(p[2]) }));
}
// 二元樹排版（in-order 決定 x）
function treeSvg(root, opt = {}) {
  if (!root) return '<p class="mono" style="text-align:center;color:var(--muted)">（空樹）</p>';
  const nodes = [], edges = []; let k = 0, maxD = 0;
  (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n._x = k++; n._d = d; maxD = Math.max(maxD, d); walk(n.r, d + 1); })(root, 0);
  const W = Math.max(320, k * (opt.gap || 46) + 40), H = (maxD + 1) * 62 + 30;
  (function walk2(n) { if (!n) return;
    nodes.push({ id: n._id ?? (n._id = Math.random()), label: n.label ?? n.key, x: 20 + (n._x + .5) * (W - 40) / k, y: 30 + n._d * 62, cls: n.cls || '', sub: n.sub, r: opt.r });
    [n.l, n.r].forEach(c => { if (c) { edges.push({ u: n._id, v: (c._id ?? (c._id = Math.random())), w: c.edge, cls: c.ecls || '', t: .62 }); walk2(c); } });
  })(root);
  return graph({ nodes, edges, W, H, r: opt.r || 17 });
}

// ===== 播放器 =====
// spec: {title, desc, inputs, legend, build(form)->frames[{html,msg,stat}]}
function Player(el, spec) {
  el.className = 'viz';
  el.innerHTML = `<div class="viz-head"><h3>${spec.title}</h3>${spec.desc ? `<p>${spec.desc}</p>` : ''}</div>
  ${spec.inputs ? `<details class="edit" ${innerWidth > 900 ? 'open' : ''}><summary>✎ 改成自己的資料</summary><form class="viz-in">${spec.inputs}<button class="btn btn-fill" type="submit">套用</button>${spec.rand ? '<button class="btn" type="button" data-rand>隨機</button>' : ''}</form></details>` : ''}
  ${spec.legend ? `<div class="legend-row">${spec.legend}</div>` : ''}
  <div class="stage" tabindex="0"></div><div class="stat"></div><div class="msg"></div>
  <div class="prog"><i></i></div>
  <div class="ctrl"><button class="btn sm" data-a="first" aria-label="回到開頭">⏮</button><button class="btn sm" data-a="prev" aria-label="上一步">◀ 上一步</button>
  <button class="btn sm btn-fill" data-a="play" aria-label="播放">▶ 播放</button><button class="btn sm" data-a="next" aria-label="下一步">下一步 ▶</button>
  <label class="speed">慢<input type="range" min="200" max="2000" step="100" value="${spec.speed || 900}" style="direction:rtl">快</label><span class="cnt"></span></div>`;
  const stage = $('.stage', el), msg = $('.msg', el), stat = $('.stat', el), cnt = $('.cnt', el), prog = $('.prog i', el), form = $('form', el);
  const playBtn = $('[data-a=play]', el), speed = $('.speed input', el);
  let frames = [], i = 0, timer = null;
  function show() {
    const f = frames[i] || { html: '', msg: '' };
    stage.innerHTML = f.html; msg.innerHTML = f.msg || ''; stat.innerHTML = f.stat || '';
    stat.style.display = f.stat ? '' : 'none';
    cnt.textContent = frames.length ? `步驟 ${i + 1} / ${frames.length}` : '';
    prog.style.width = frames.length > 1 ? (100 * i / (frames.length - 1)) + '%' : '100%';
    $('[data-a=prev]', el).disabled = $('[data-a=first]', el).disabled = i === 0;
    $('[data-a=next]', el).disabled = i >= frames.length - 1;
  }
  function stop() { clearInterval(timer); timer = null; playBtn.textContent = '▶ 播放'; }
  function play() {
    if (timer) return stop();
    if (i >= frames.length - 1) i = 0;
    playBtn.textContent = '⏸ 暫停';
    timer = setInterval(() => { if (i < frames.length - 1) { i++; show(); } else stop(); }, +speed.value);
  }
  function rebuild() {
    stop();
    try { frames = spec.build(form) || []; } catch (e) { frames = [{ html: '', msg: '⚠ ' + esc(e.message) }]; }
    if (!frames.length) frames = [{ html: '', msg: '沒有可以顯示的步驟' }];
    i = 0; show();
  }
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a !== 'play') stop();
    if (a === 'first') i = 0; if (a === 'prev') i = Math.max(0, i - 1); if (a === 'next') i = Math.min(frames.length - 1, i + 1);
    if (a === 'play') play(); else show();
  });
  speed.addEventListener('input', () => { if (timer) { stop(); play(); } });
  form?.addEventListener('submit', e => { e.preventDefault(); rebuild(); });
  el.querySelector('[data-rand]')?.addEventListener('click', () => { spec.rand(form); rebuild(); });
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { $('[data-a=next]', el).click(); e.preventDefault(); } if (e.key === 'ArrowLeft') { $('[data-a=prev]', el).click(); e.preventDefault(); } });
  // 手機左右滑動切步驟
  let sx = 0, sy = 0;
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && stage.scrollWidth <= stage.clientWidth + 2) $(`[data-a=${dx < 0 ? 'next' : 'prev'}]`, el).click();
  }, { passive: true });
  rebuild();
  return { rebuild };
}
// 不需要逐步播放的互動小工具
function Widget(el, spec) {
  el.className = 'viz';
  el.innerHTML = `<div class="viz-head"><h3>${spec.title}</h3>${spec.desc ? `<p>${spec.desc}</p>` : ''}</div>
  ${spec.inputs ? `<form class="viz-in">${spec.inputs}${spec.live ? '' : '<button class="btn btn-fill" type="submit">計算</button>'}</form>` : ''}
  <div class="stage"></div><div class="msg"></div>`;
  const form = $('form', el), stage = $('.stage', el), msg = $('.msg', el);
  const run = () => { try { const r = spec.run(form, el); stage.innerHTML = r.html || ''; msg.innerHTML = r.msg || ''; msg.style.display = r.msg ? '' : 'none'; } catch (e) { msg.innerHTML = '⚠ ' + esc(e.message); } };
  form?.addEventListener('submit', e => { e.preventDefault(); run(); });
  if (spec.live) form?.addEventListener('input', run);
  run();
}
const fld = (label, name, val, opt = {}) => opt.area
  ? `<label class="fld grow">${label}<textarea name="${name}" rows="${opt.rows || 4}">${esc(val)}</textarea></label>`
  : opt.sel ? `<label class="fld">${label}<select name="${name}">${opt.sel.map(o => `<option value="${o[0]}" ${o[0] == val ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`
  : `<label class="fld ${opt.grow ? 'grow' : ''}" ${opt.w ? `style="width:${opt.w}px"` : ''}>${label}<input name="${name}" value="${esc(val)}" ${opt.type ? `type="${opt.type}"` : ''} ${opt.attr || ''} inputmode="${opt.im || (opt.grow ? 'text' : 'numeric')}"></label>`;
const F = (form, n) => form.elements[n].value;
const randArr = (n, lo = 1, hi = 99) => Array.from({ length: n }, () => lo + Math.floor(Math.random() * (hi - lo + 1)));
const sample = (a, i) => a[Math.floor(Math.random() * a.length)];

// ===== 測驗 =====
function Quiz(el, qs) {
  let score = 0, answered = 0;
  const mc = qs.filter(q => !q.open).length;
  el.innerHTML = `<div class="quiz">${qs.map((q, k) => `<div class="q" data-k="${k}"><div class="qtag">${q.src === '講義' ? '講義 QUIZ' : 'Q' + (k + 1)}${q.src === '講義' ? '' : ' · 自編練習'}</div><p class="qt">${q.q}</p>
    ${q.open ? `<button class="btn sm" data-reveal>看解答</button>` : `<div class="opts">${q.opts.map((o, j) => `<button class="opt" data-j="${j}">${o}</button>`).join('')}</div>`}
    <div class="expl">${q.ex}</div></div>`).join('')}<p class="qscore"></p></div>`;
  const sc = $('.qscore', el);
  el.addEventListener('click', e => {
    const qd = e.target.closest('.q'); if (!qd) return;
    const q = qs[qd.dataset.k];
    if (e.target.closest('[data-reveal]')) { qd.classList.toggle('done'); return; }
    const b = e.target.closest('.opt'); if (!b || qd.classList.contains('done')) return;
    qd.classList.add('done'); answered++;
    const ok = +b.dataset.j === q.a; if (ok) score++;
    b.classList.add(ok ? 'right' : 'wrong');
    qd.querySelectorAll('.opt')[q.a].classList.add('right');
    sc.innerHTML = `已作答 ${answered} / ${mc} 題，答對 <b>${score}</b> 題` + (answered === mc ? ` <button class="btn sm" data-retry style="margin-left:10px">重做一次</button>` : '');
  });
  sc.addEventListener('click', e => { if (e.target.closest('[data-retry]')) Quiz(el, qs); });
}

// ===== 主程式 =====
const TAGS = { ch0: '入門', ch1: 'O / Θ', ch2: '分治', ch3: 'DP', ch4: '貪婪', ch5: '回溯', ch6: 'B&B', ch7: '排序', ch8: '搜尋', ch9: 'NP', chx: '網路流' };
const App = {
  chapters: [], viz: {}, cheat: [],
  add(ch) { this.chapters.push(ch); },
  start() {
    this.renderNav();
    addEventListener('hashchange', () => this.route());
    this.route();
  },
  countdown() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const evs = [['上機考試', '2026-12-16'], ['期末紙筆考試', '2026-12-23'], ['Algorithm Games', '2026-12-30']];
    return evs.map(([n, d]) => {
      const diff = Math.round((new Date(d + 'T00:00:00') - today) / 864e5);
      return diff < 0 ? '' : `<span class="pill warn">${n} ${d.slice(5).replace('-', '/')} · <b>${diff === 0 ? '今天' : diff === 1 ? '明天' : diff + ' 天後'}</b></span>`;
    }).join('');
  },
  renderNav() {
    const li = (id, L, t, tag = '') => `<li><a href="#${id}" data-v="${id}"><span class="letter">${L}</span>${t}<span class="tag">${tag}</span></a></li>`;
    const ext = (href, t, L = '→') => `<li><a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span class="letter">${L}</span>${t}<span class="tag"></span></a></li>`;
    $('#nav').innerHTML = li('home', '★', '總覽') + li('syllabus', 'i', '課程資訊') + '<li class="navsep"></li>' +
      this.chapters.map(c => li(c.id, c.num, c.short, TAGS[c.id] || '')).join('') + '<li class="navsep"></li>' +
      li('cheat', '⌘', '複雜度速查表') + ext('../algome1/', 'Midterm 1 教學') + ext('../algome2/', 'Midterm 2 教學') + ext('../algofe/', 'algofe 教學') +
      ext('https://github.com/uuymaion/algorithm_cpp/tree/main/lecture', 'GitHub 原始碼', '⎇');
  },
  route() {
    const id = (location.hash || '#home').slice(1) || 'home';
    const m = $('#view');
    m.style.animation = 'none'; void m.offsetWidth; m.style.animation = '';
    if (id === 'cheat') this.cheatPage(m);
    else if (id === 'syllabus') this.syllabus(m);
    else { const c = this.chapters.find(c => c.id === id); c ? this.chapter(m, c) : this.home(m); }
    const on = this.chapters.some(c => c.id === id) || id === 'cheat' || id === 'syllabus' ? id : 'home';
    document.querySelectorAll('#nav a[data-v]').forEach(a => {
      a.classList.toggle('active', a.dataset.v === on);
      if (a.dataset.v === on && innerWidth <= 860) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    scrollTo({ top: 0 });
  },
  home(m) {
    m.innerHTML = `<h1>演算法互動講義</h1><p class="sub">1151 演算法（李佳衛老師）投影片整理：每章都有重點整理、可以一步一步播的互動動畫（能輸入自己的資料）、複雜度速查、小測驗，還有連到 algome1／algome2／algofe 的相關題目</p>
      <div class="pills" style="margin-bottom:22px">${this.countdown()}</div>
      <div class="notes">${this.chapters.map(c => `<a class="card ov" href="#${c.id}"><h3><span class="letter">${c.num}</span>${c.title}</h3><p>${c.sum}</p>
      <div class="pills" style="margin-top:auto">${c.tags.slice(0, 5).map(t => `<span class="pill">${t}</span>`).join('')}</div></a>`).join('')}</div>`;
  },
  chapter(m, c) {
    const k = this.chapters.indexOf(c), prev = this.chapters[k - 1], next = this.chapters[k + 1];
    const secs = [['notes', '重點整理'], ['viz', '互動動畫'], ['cx', '複雜度'], ['quiz', '小測驗'], ['links', '相關題目']].filter(([s]) => s !== 'links' || c.links?.length);
    m.innerHTML = `<div class="pills"><span class="pill acc">Chapter ${c.num}</span><span class="pill">${c.en}</span></div>
      <h1>${c.title}</h1><p class="sub">${c.sum}</p><div class="pills">${c.tags.map(t => `<span class="pill">${t}</span>`).join('')}</div>
      <nav class="jump">${secs.map(([s, t], i) => `<a href="javascript:void 0" data-jump="${s}" class="${i ? '' : 'on'}">${t}</a>`).join('')}</nav>
      <section class="blk" id="s-notes"><h2>重點整理</h2><div class="notes">${c.notes.map(n => `<div class="card ${n.wide ? 'wide' : ''}"><h3>${n.t}</h3>${n.h}</div>`).join('')}</div></section>
      <section class="blk" id="s-viz"><h2>互動動畫</h2><div class="note" style="margin-top:0">按「下一步」一格一格看，或按播放；手機可以在圖上左右滑動切換步驟。點「✎ 改成自己的資料」可以換成自己的輸入再按「套用」</div>${c.viz.map((v, i) => `<div data-viz="${i}"></div>`).join('')}</section>
      <section class="blk" id="s-cx"><h2>複雜度速查</h2><div id="cxbox"></div></section>
      <section class="blk" id="s-quiz"><h2>小測驗</h2><div id="quizbox"></div></section>
      ${c.links?.length ? `<section class="blk" id="s-links"><h2>相關題目（algorithm_cpp）</h2><div class="links">${c.links.map(l => `<a class="dl" href="../${l.repo}/#prob-${l.p}" target="_blank" rel="noopener"><span class="dl-g">${l.repo}<br>${l.p.toUpperCase()}</span><span>${l.t}<small>${l.why}</small></span><span class="dl-a">↗</span></a>`).join('')}</div></section>` : ''}
      <div class="pager">${prev ? `<a class="btn" href="#${prev.id}">← ${prev.num}. ${prev.short}</a>` : `<a class="btn" href="#syllabus">← 課程資訊</a>`}${next ? `<a class="btn" href="#${next.id}">${next.num}. ${next.short} →</a>` : `<a class="btn" href="#cheat">速查表 →</a>`}</div>`;
    const jl = m.querySelectorAll('[data-jump]');
    jl.forEach(a => a.addEventListener('click', () => { $('#s-' + a.dataset.jump).scrollIntoView({ behavior: 'smooth' }); jl.forEach(x => x.classList.toggle('on', x === a)); }));
    c.viz.forEach((v, i) => { const el = m.querySelector(`[data-viz="${i}"]`); try { v(el); } catch (e) { el.innerHTML = `<p class="msg">⚠ ${esc(e.message)}</p>`; console.error(e); } });
    this.cxTable($('#cxbox'), this.cheat.filter(r => r.ch === c.num), false);
    Quiz($('#quizbox'), c.quiz);
  },
  cxTable(el, rows, showCh = true) {
    if (!rows.length) { el.innerHTML = '<p class="sub">這章是概念介紹，沒有特定演算法的複雜度</p>'; return; }
    el.innerHTML = table(['演算法', ...(showCh ? ['章'] : []), 'Best', 'Average', 'Worst', '空間', '備註'],
      rows.map(r => [r.n, ...(showCh ? [`<a href="#ch${r.ch.toLowerCase()}">${r.ch}</a>`] : []), r.b, r.a, r.w, r.s || '', r.note || '']),
      (i, j) => j === 0 ? '' : (j === (showCh ? 6 : 5) ? 'note' : (j >= (showCh ? 2 : 1) && j <= (showCh ? 4 : 3) ? 'o' : '')), 'cx').replace('class="scroll"', 'class="scroll cx-wrap"') +
      `<div class="cx-cards">${rows.map(r => `<div class="cxc"><div class="cxc-h"><b>${r.n}</b>${showCh ? `<a href="#ch${r.ch.toLowerCase()}">Ch ${r.ch}</a>` : ''}</div><dl>${[['Best', r.b], ['Avg', r.a], ['Worst', r.w], ['空間', r.s]].filter(x => x[1]).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${r.note ? `<p>${r.note}</p>` : ''}</div>`).join('')}</div>` +
      '<p class="legend">B/A/W = best / average / worst case；都一樣時代表 every-case T(n)。考試常問：能不能說出「基本運算」和「輸入大小」是什麼</p>';
    // 第一欄要左對齊
    el.querySelectorAll('tr').forEach(tr => { const c = tr.children[0]; if (c && c.tagName === 'TH' && tr.rowIndex > 0) { c.style.textAlign = 'left'; c.style.whiteSpace = 'normal'; c.style.color = 'var(--text)'; } });
  },
  cheatPage(m) {
    const chs = [...new Set(this.cheat.map(r => r.ch))];
    m.innerHTML = `<div class="pills"><span class="pill acc">Cheat Sheet</span></div><h1>複雜度速查表</h1><p class="sub">全部章節的演算法放在一起，可以用章節篩選或直接搜尋名字</p>
    <div class="filters"><button class="chip on" data-c="all">全部</button>${chs.map(c => `<button class="chip" data-c="${c}">${c}</button>`).join('')}</div>
    <label class="fld" style="max-width:360px;margin-bottom:14px">搜尋<input id="cxq" placeholder="例如 sort、Prim、背包" inputmode="search"></label><div id="cxall"></div>
    <section class="blk" style="margin-top:30px"><h2>成長速度比一比</h2><div data-growth></div></section>`;
    let cur = 'all';
    const draw = () => { const q = $('#cxq').value.trim().toLowerCase(); this.cxTable($('#cxall'), this.cheat.filter(r => (cur === 'all' || r.ch === cur) && (!q || (r.n + r.note).toLowerCase().includes(q)))); };
    m.querySelector('.filters').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; cur = b.dataset.c; m.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    $('#cxq').addEventListener('input', draw); draw();
    App.viz.growth($('[data-growth]', m));
  },
  syllabus(m) { App.syllabusPage(m); }
};
