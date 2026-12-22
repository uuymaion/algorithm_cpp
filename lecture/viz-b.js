// Ch3、Ch4 的互動：二項式係數、Dijkstra、Floyd、連續矩陣相乘、最佳二元搜尋樹、序列對齊、TSP、找錢、Prim、Kruskal、排程、霍夫曼、背包
const VB = App.viz;

// 投影片上的範例圖 v0~v6
const G7 = 'v0 v1 1\nv0 v2 4\nv0 v3 5\nv1 v3 2\nv2 v3 4\nv2 v5 3\nv3 v4 5\nv3 v5 2\nv4 v6 6\nv5 v6 4';
const POS = {
  v0: [60, 150], v1: [175, 50], v2: [175, 250], v3: [290, 150], v4: [405, 50], v5: [405, 250], v6: [515, 150],
  a: [60, 95], b: [200, 40], c: [215, 190], d: [370, 85], e: [480, 245], f: [345, 250]
};
const G6 = 'a b 1\nb c 2\na c 4\nc d 3\nb d 6\nc f 4\nd f 5\ne f 2\nd e 7';
// 把邊清單變成可以畫的圖
function mkGraph(txt, lay = POS, extra = []) {
  const E = parseEdges(txt); if (!E.length) throw Error('至少要一條邊，格式：起點 終點 權重');
  const ids = [...new Set([...extra, ...E.flatMap(e => [e.u, e.v])])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const allKnown = ids.every(i => lay[i]);
  const nodes = allKnown ? ids.map(id => ({ id, x: lay[id][0], y: lay[id][1] })) : circleLayout(ids, 560, 300);
  return { ids, E, nodes };
}
const drawG = (G, nodeCls, edgeCls, sub = {}, dir = false) => `<div class="scroll">${graph({ W: 575, H: 300, nodes: G.nodes.map(n => ({ ...n, cls: nodeCls(n.id) || '', sub: sub[n.id] })), edges: G.E.map((e, k) => ({ ...e, cls: edgeCls(e, k) || '', dir })) })}</div>`;
const edgeTxt = (t, ex) => fld('邊（每行：點 點 權重）', 'g', t, { area: 1, rows: 4 }) + (ex || '');

// 二項式係數 B[i][j] = B[i-1][j-1] + B[i-1][j]
VB.binom = el => Player(el, {
  title: '二項式係數：巴斯卡三角形 DP（演算法 3.2）',
  desc: 'B[i][j] = B[i−1][j−1] + B[i−1][j]，j = 0 或 j = i 時是 1。只需要算到 j ≤ min(i, k)',
  inputs: fld('n', 'n', '6', { w: 80 }) + fld('k', 'k', '3', { w: 80 }),
  build(f) {
    const n = Math.max(0, Math.min(14, +F(f, 'n'))), k = Math.max(0, Math.min(n, +F(f, 'k'))), B = Array.from({ length: n + 1 }, () => Array(k + 1).fill(null)), fr = [];
    let ops = 0;
    const draw = (ci, cj) => table(['i \\ j', ...Array.from({ length: k + 1 }, (_, j) => j)], B.map((r, i) => [i, ...r.map(v => v === null ? '' : v)]), (i, j) => (i === ci && j - 1 === cj) ? 'hl' : (ci !== undefined && i === ci - 1 && (j - 1 === cj || j - 1 === cj - 1) && cj > 0 && cj < ci ? 'ok' : ''), 'grid');
    for (let i = 0; i <= n; i++) for (let j = 0; j <= Math.min(i, k); j++) {
      const edge = j === 0 || j === i;
      B[i][j] = edge ? 1 : B[i - 1][j - 1] + B[i - 1][j]; ops++;
      fr.push({ html: draw(i, j), msg: edge ? `B[${i}][${j}] = 1（${j === 0 ? 'j = 0' : 'j = i'}）` : `B[${i}][${j}] = B[${i - 1}][${j - 1}] + B[${i - 1}][${j}] = ${B[i - 1][j - 1]} + ${B[i - 1][j]} = <b>${B[i][j]}</b>`, stat: `算了 <b>${ops}</b> 格` });
    }
    fr.push({ html: draw(n, k), msg: `C(${n}, ${k}) = <b>${B[n][k]}</b>。總次數 ≈ (2n − k + 2)(k + 1)/2 ∈ <b>Θ(nk)</b>；遞迴版要算 2·C(n,k) − 1 = ${2 * B[n][k] - 1} 項`, stat: `算了 <b>${ops}</b> 格` });
    return fr;
  }
});

// Dijkstra（Ch3 投影片 + Ch4 貪婪版共用）
VB.dijkstra = el => Player(el, {
  title: 'Dijkstra 單一起點最短路徑',
  desc: '每回合分兩步：① 從還沒決定的點挑 Dist 最小的 i，鎖定它　② 用 i 更新鄰居：Dist[w] = min(Dist[w], Dist[i] + Cost[i][w])',
  inputs: edgeTxt(G7) + fld('起點', 's', 'v0', { w: 90, im: 'text' }) + fld('有向？', 'dir', '0', { sel: [['0', '無向'], ['1', '有向']] }),
  legend: '<span><i style="border-color:var(--ok);background:var(--ok)"></i>已決定</span><span><i style="border-color:var(--peach);background:var(--peach)"></i>這回合挑到的</span><span>點下方數字 = Dist</span>',
  build(f) {
    const G = mkGraph(F(f, 'g')), dir = F(f, 'dir') === '1', s = F(f, 's').trim(); if (!G.ids.includes(s)) throw Error('起點不在圖裡');
    const dist = {}, prior = {}, dec = {}, fr = [];
    G.ids.forEach(v => { dist[v] = INF; prior[v] = '-'; dec[v] = 0; }); dist[s] = 0; prior[s] = s;
    const neg = G.E.some(e => e.w < 0);
    const adj = (u) => G.E.flatMap(e => e.u === u ? [[e.v, e.w]] : (!dir && e.v === u ? [[e.u, e.w]] : []));
    const tbl = (hi) => table(['', ...G.ids], [['Dist', ...G.ids.map(v => dist[v])], ['Prior', ...G.ids.map(v => prior[v])], ['Decided', ...G.ids.map(v => dec[v])]], (i, j) => G.ids[j - 1] === hi ? 'hl' : dec[G.ids[j - 1]] ? 'ok' : '', 'grid');
    const pic = (cur, upd = []) => drawG(G, id => id === cur ? 'hl' : dec[id] ? 'ok' : '', e => upd.some(([a, b]) => (e.u === a && e.v === b) || (!dir && e.u === b && e.v === a)) ? 'hl' : ((prior[e.v] === e.u && dec[e.v]) || (!dir && prior[e.u] === e.v && dec[e.u])) ? 'ok' : '', Object.fromEntries(G.ids.map(v => [v, fmt(dist[v])])), dir) + tbl(cur);
    fr.push({ html: pic(), msg: `初始化：Dist[${s}] = 0，其他都是 ∞` });
    for (let r = 0; r < G.ids.length; r++) {
      let i = null; G.ids.forEach(v => { if (!dec[v] && (i === null || dist[v] < dist[i])) i = v; });
      if (i === null || dist[i] === INF) break;
      // 步驟①：列出候選、挑最小、說明為什麼可以鎖定
      const cand = G.ids.filter(v => !dec[v]), rest = cand.filter(v => v !== i && dist[v] !== INF), x = rest.length ? rest.reduce((a, b) => dist[b] < dist[a] ? b : a) : null;
      const why = i === s ? `起點到自己的距離就是 0，不可能更短`
        : neg ? `⚠ 圖裡有負的權重，繞路可能反而變短，這裡鎖定不一定正確，Dijkstra 不能用在這種圖`
        : x === null ? `${cand.length === 1 ? '只剩這個點還沒決定' : '其他還沒決定的點都還走不到'}，沒有別的路可以繞，所以 ${dist[i]} 不會再變小`
        : `只經過已決定的點的路，Dist 都算過了。想走別條路到 ${i}，一定要先經過另一個還沒決定的點，其中最近的 ${x} 就要 ${dist[x]}，${dist[x] === dist[i] ? '沒有比' : '已經比'} ${dist[i]} ${dist[x] === dist[i] ? '小' : '大'}，再繞過來不會更短`;
      dec[i] = 1;
      fr.push({ html: pic(i), msg: `<b>第 ${r + 1} 回合　① 挑最小的</b><br><span class="mono">還沒決定：${cand.map(v => `${v}=${fmt(dist[v])}`).join('、')}</span><br>最小的是 <b>${i}</b>（${dist[i]}）→ 鎖定，Decided[${i}] = 1<br><b>為什麼可以鎖定？</b>${why}` });
      // 步驟②：多了 i 可以經過，逐一更新鄰居
      const ups = [], notes = [];
      adj(i).forEach(([w, c]) => { if (!dec[w]) { const nd = dist[i] + c, old = dist[w]; notes.push(`${w}：原本 ${fmt(old)}，經過 ${i} 是 ${dist[i]} + ${c} = ${nd} → ${nd < old ? `比較短，改成 ${nd}，Prior[${w}] = ${i}` : '沒有比較短，不改'}`); if (nd < old) { dist[w] = nd; prior[w] = i; ups.push([i, w]); } } });
      fr.push({ html: pic(i, ups), msg: `<b>第 ${r + 1} 回合　② 用 ${i} 更新鄰居</b><br>${notes.length ? `現在可以經過 ${i} 了，看看會不會比較近<br><span class="mono">${notes.join('<br>')}</span>` : `${i} 沒有還沒決定的鄰居，不用更新`}` });
    }
    const path = v => { const p = []; let x = v, g = 0; while (x !== s && prior[x] !== '-' && g++ < 50) { p.push(x); x = prior[x]; } return prior[v] === '-' ? '無法到達' : [s, ...p.reverse()].join(' → '); };
    fr.push({ html: pic(), msg: `完成！<br><span class="mono">${G.ids.filter(v => v !== s).map(v => `${v}: ${fmt(dist[v])}　(${path(v)})`).join('<br>')}</span><br>兩層迴圈各 n − 1 次 → <b>Θ(n²)</b>` });
    return fr;
  }
});

// Floyd 全部點對最短路徑
VB.floyd = el => Player(el, {
  title: 'Floyd 演算法：每一對點的最短路徑',
  desc: '第 k 回合允許「經過 v_k」：D[i][j] = min(D[i][j], D[i][k] + D[k][j])。格子寫 距離/前一點（跟投影片一樣）',
  inputs: edgeTxt(G7) + fld('有向？', 'dir', '0', { sel: [['0', '無向'], ['1', '有向']] }),
  build(f) {
    const G = mkGraph(F(f, 'g')), n = G.ids.length, ix = Object.fromEntries(G.ids.map((v, i) => [v, i])), dir = F(f, 'dir') === '1';
    const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : INF)), P = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j));
    G.E.forEach(e => { D[ix[e.u]][ix[e.v]] = Math.min(D[ix[e.u]][ix[e.v]], e.w); if (!dir) D[ix[e.v]][ix[e.u]] = Math.min(D[ix[e.v]][ix[e.u]], e.w); });
    const fr = [];
    const draw = (k, ch) => table(['', ...G.ids], D.map((r, i) => [G.ids[i], ...r.map((v, j) => v === INF ? '∞' : `${v}/${P[i][j]}`)]), (i, j) => ch.has(i + ',' + (j - 1)) ? 'hl' : (k >= 0 && (i === k || j - 1 === k) ? 'ok' : ''), 'grid');
    fr.push({ html: draw(-1, new Set()), msg: '初始矩陣就是 Cost[V][V]，還不允許經過任何中間點' });
    for (let k = 0; k < n; k++) {
      const ch = new Set(), ex = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) { if (ex.length < 4) ex.push(`D[${i}][${j}] = min{${fmt(D[i][j])}, ${D[i][k]} + ${D[k][j]}} = ${D[i][k] + D[k][j]}`); D[i][j] = D[i][k] + D[k][j]; P[i][j] = k; ch.add(i + ',' + j); }
      fr.push({ html: draw(k, ch), msg: `k = ${k}：允許經過 <b>${G.ids[k]}</b>，更新了 ${ch.size} 格${ex.length ? '<br><span class="mono">' + ex.join('<br>') + (ch.size > ex.length ? '<br>…' : '') + '</span>' : ''}`, stat: '綠色是第 k 列/行（被拿來當橋）' });
    }
    fr.push({ html: draw(-1, new Set()), msg: `完成！三層迴圈 → <b>Θ(n³)</b>。要找路徑就看 / 後面的中間點一路往回拆` });
    return fr;
  }
});

// 連續矩陣相乘
VB.chain = el => Player(el, {
  title: '連續矩陣相乘：最少乘法次數',
  desc: 'M[i][j] = A_i 乘到 A_j 最少要幾次。最上排 5 [1] 2 代表 A1 是 5×2。每個切點 k 都試：左邊 M[i][k] + 右邊 M[k+1][j] + 合併 d(i−1)×d(k)×d(j)，取最小的，一條斜線一條斜線填',
  legend: '<span><i style="border-color:var(--orange);background:var(--orange)"></i>正在算的格子</span><span><i style="border-color:var(--lilac);background:var(--lilac)"></i>查表用到的左邊、右邊</span><span><i style="border-color:var(--cyan);background:var(--cyan)"></i>d(i−1) 最左邊</span><span><i style="border-color:var(--ok);background:var(--ok)"></i>d(k) 切的位置</span><span><i style="border-color:var(--bad);background:var(--bad)"></i>d(j) 最右邊</span><span>格子寫 次數/最佳的 k</span>',
  inputs: fld('d₀ d₁ … dₙ', 'd', '5 2 3 4 6 7 8', { grow: 1 }),
  rand: f => f.d.value = randArr(6, 2, 12).join(' '),
  build(f) {
    const d = nums(F(f, 'd')), n = d.length - 1; if (n < 2 || n > 9) throw Error('請給 3 ~ 10 個維度');
    const M = Array.from({ length: n + 1 }, () => Array(n + 1).fill(null)), P = Array.from({ length: n + 1 }, () => Array(n + 1).fill(null)), fr = [];
    for (let i = 1; i <= n; i++) M[i][i] = 0;
    const c = (cls, v) => `<b class="${cls}">${v}</b>`;
    // 最上排：左邊的列數 [矩陣編號] 右邊的行數，用到的數字上色
    const head = (i, k, j) => Array.from({ length: n }, (_, x) => { const m = x + 1;
      const L = m === i ? c('cml', d[m - 1]) : m === k + 1 ? c('cmk', d[m - 1]) : d[m - 1], R = m === j ? c('cmr', d[m]) : m === k ? c('cmk', d[m]) : d[m];
      return `<span class="dim-h">${L}<i>${m}</i>${R}</span>`; });
    const draw = (i, k, j) => table(['', ...head(i, k, j)], Array.from({ length: n }, (_, r) => [r + 1, ...Array.from({ length: n }, (_, q) => M[r + 1][q + 1] === null ? '' : (P[r + 1][q + 1] ? `${M[r + 1][q + 1]}/${P[r + 1][q + 1]}` : M[r + 1][q + 1]))]), (r, q) => { r++; return r === i && q === j ? 'hl' : i && ((r === i && q === k) || (r === k + 1 && q === j)) ? 'use' : q < r ? 'dim' : ''; }, 'grid');
    const A = (i, j) => Array.from({ length: j - i + 1 }, (_, x) => `A${i + x}`).join(' ');
    fr.push({ html: draw(), msg: `${n} 個矩陣：${Array.from({ length: n }, (_, i) => `A${i + 1}(${d[i]}×${d[i + 1]})`).join(' ')}<br>對角線 M[i][i] = 0，因為只有一個矩陣不用乘` });
    for (let dg = 1; dg < n; dg++) for (let i = 1; i <= n - dg; i++) {
      const j = i + dg, ts = []; let best = INF, bk = 0;
      for (let k = i; k < j; k++) {
        const l = M[i][k], r = M[k + 1][j], mg = d[i - 1] * d[k] * d[j], v = l + r + mg;
        ts.push(`k=${k}: ${l} + ${r} + ${d[i - 1]}×${d[k]}×${d[j]} = ${v}`); if (v < best) { best = v; bk = k; }
        const last = k === j - 1; if (last) { M[i][j] = best; P[i][j] = bk; }
        fr.push({ html: draw(i, k, j), msg: `<b>M[${i}][${j}]</b>：${A(i, j)}，切在 k = ${k} → (${A(i, k)}) ｜ (${A(k + 1, j)})<br>左邊 M[${i}][${k}] = ${c('cmu', l)}，結果是 ${c('cml', d[i - 1])}×${c('cmk', d[k])}<br>右邊 M[${k + 1}][${j}] = ${c('cmu', r)}，結果是 ${c('cmk', d[k])}×${c('cmr', d[j])}<br>合併 ${c('cml', d[i - 1])} × ${c('cmk', d[k])} × ${c('cmr', d[j])} = ${mg}<br>合計 ${c('cmu', l)} + ${c('cmu', r)} + ${mg} = <b>${v}</b>${last ? `${ts.length > 1 ? `<br><span class="mono">${ts.join('<br>')}</span>` : ''}<br>最小 = <b>${best}</b>，在 k = ${bk} 切開，填進 M[${i}][${j}]` : ''}` });
      }
    }
    const order = (i, j) => i === j ? `A${i}` : `(${order(i, P[i][j])}${order(P[i][j] + 1, j)})`;
    fr.push({ html: draw(1, P[1][n], n), msg: `最少要 <b>${M[1][n]}</b> 次乘法，最佳順序 <b>${order(1, n)}</b>　時間 Θ(n³)` });
    return fr;
  }
});

// 最佳二元搜尋樹
VB.obst = el => Player(el, {
  title: '最佳二元搜尋樹（演算法 3.9）',
  desc: 'A[i][j] = min over k { A[i][k−1] + A[k+1][j] } + (p_i + … + p_j)，R[i][j] 記住最好的樹根 k',
  inputs: fld('keys（照順序）', 'k', 'Don Isabelle Ralph Wally', { grow: 1, im: 'text' }) + fld('機率（可寫分數）', 'p', '3/8 3/8 1/8 1/8', { grow: 1, im: 'text' }),
  build(f) {
    const keys = F(f, 'k').trim().split(/\s+/), p = F(f, 'p').trim().split(/\s+/).map(s => s.includes('/') ? s.split('/')[0] / s.split('/')[1] : +s), n = keys.length;
    if (p.length !== n) throw Error('key 和機率個數要一樣'); if (n > 8) throw Error('最多 8 個 key');
    const A = Array.from({ length: n + 2 }, () => Array(n + 1).fill(null)), R = Array.from({ length: n + 2 }, () => Array(n + 1).fill(null)), fr = [];
    const sum = (i, j) => p.slice(i - 1, j).reduce((a, b) => a + b, 0);
    for (let i = 1; i <= n; i++) { A[i][i - 1] = 0; A[i][i] = p[i - 1]; R[i][i] = i; } A[n + 1][n] = 0;
    const draw = hi => `<div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center"><div><div class="rowlab">A[i][j]</div>${table(['', ...Array.from({ length: n + 1 }, (_, j) => j)], Array.from({ length: n + 1 }, (_, i) => [i + 1, ...Array.from({ length: n + 1 }, (_, j) => A[i + 1][j] === null ? '' : +A[i + 1][j].toFixed(3))]), (i, j) => hi && hi[0] === i + 1 && hi[1] === j - 1 ? 'hl' : '', 'grid')}</div><div><div class="rowlab">R[i][j]</div>${table(['', ...Array.from({ length: n + 1 }, (_, j) => j)], Array.from({ length: n + 1 }, (_, i) => [i + 1, ...Array.from({ length: n + 1 }, (_, j) => R[i + 1]?.[j] ?? '')]), (i, j) => hi && hi[0] === i + 1 && hi[1] === j - 1 ? 'hl' : '', 'grid')}</div></div>`;
    fr.push({ html: draw(), msg: 'A[i][i−1] = 0、A[i][i] = p_i、R[i][i] = i' });
    for (let dg = 1; dg < n; dg++) for (let i = 1; i <= n - dg; i++) {
      const j = i + dg; let best = INF, bk = 0; const ts = [];
      for (let k = i; k <= j; k++) { const v = A[i][k - 1] + A[k + 1][j]; ts.push(`k=${k}: ${+A[i][k - 1].toFixed(3)} + ${+A[k + 1][j].toFixed(3)} = ${+v.toFixed(3)}`); if (v < best - 1e-12) { best = v; bk = k; } }
      A[i][j] = best + sum(i, j); R[i][j] = bk;
      fr.push({ html: draw([i, j]), msg: `A[${i}][${j}]：<span class="mono">${ts.join('，')}</span><br>最小 ${+best.toFixed(3)} + (p${i}+…+p${j} = ${+sum(i, j).toFixed(3)}) = <b>${+A[i][j].toFixed(3)}</b>，樹根 ${keys[bk - 1]}` });
    }
    const mk = (i, j) => { if (i > j) return null; const k = R[i][j]; return { key: keys[k - 1], l: mk(i, k - 1), r: mk(k + 1, j) }; };
    fr.push({ html: draw([1, n]) + `<div class="scroll">${treeSvg(mk(1, n), { r: 30, gap: 90 })}</div>`, msg: `最佳平均搜尋時間 A[1][${n}] = <b>${+A[1][n].toFixed(4)}</b>，樹根是 ${keys[R[1][n] - 1]}　時間 Θ(n³)` });
    return fr;
  }
});

// 序列對齊（opt 從後面往前算）
VB.align = el => Player(el, {
  title: '序列對齊 Sequence Alignment',
  desc: 'opt(i, j) = min(opt(i+1, j+1) + penalty, opt(i+1, j) + 2, opt(i, j+1) + 2)；不匹配罰 1，gap 罰 2',
  inputs: fld('x', 'x', 'AACAGTTACC', { grow: 1, im: 'text' }) + fld('y', 'y', 'TAAGGTCA', { grow: 1, im: 'text' }),
  build(f) {
    const x = F(f, 'x').trim().toUpperCase(), y = F(f, 'y').trim().toUpperCase(), m = x.length, n = y.length;
    if (m > 14 || n > 14) throw Error('序列長度最多 14');
    const O = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null)), fr = [];
    const draw = (row, path) => table(['', ...y.split('').map((c, j) => `${c}<br><small>${j}</small>`), '−'], O.map((r, i) => [i < m ? `${x[i]} ${i}` : '−', ...r.map(v => v ?? '')]), (i, j) => path?.has(i + ',' + (j - 1)) ? 'hl' : (i === row ? 'ok' : ''), 'grid');
    for (let j = 0; j <= n; j++) O[m][j] = 2 * (n - j);
    for (let i = 0; i <= m; i++) O[i][n] = 2 * (m - i);
    fr.push({ html: draw(m), msg: `邊界：opt(m, j) = 2(n − j)，opt(i, n) = 2(m − i)（剩下的全部對 gap）` });
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) O[i][j] = Math.min(O[i + 1][j + 1] + (x[i] === y[j] ? 0 : 1), O[i + 1][j] + 2, O[i][j + 1] + 2);
      fr.push({ html: draw(i), msg: `填第 i = ${i} 列（x[${i}] = ${x[i]}），每格看右下、下、右三個方向` });
    }
    let i = 0, j = 0; const path = new Set(['0,0']), ax = [], ay = [];
    while (i < m && j < n) {
      if (O[i][j] === O[i + 1][j + 1] + (x[i] === y[j] ? 0 : 1)) { ax.push(x[i]); ay.push(y[j]); i++; j++; }
      else if (O[i][j] === O[i + 1][j] + 2) { ax.push(x[i]); ay.push('−'); i++; } else { ax.push('−'); ay.push(y[j]); j++; }
      path.add(i + ',' + j);
    }
    while (i < m) { ax.push(x[i++]); ay.push('−'); path.add(i + ',' + j); } while (j < n) { ax.push('−'); ay.push(y[j++]); path.add(i + ',' + j); }
    const pen = ax.map((c, k) => c === '−' || ay[k] === '−' ? 2 : c === ay[k] ? 0 : 1);
    fr.push({ html: draw(-1, path) + table(null, [ax, ay, pen], (r, k) => r === 2 && pen[k] ? 'hl' : '', 'grid'), msg: `最小成本 opt(0, 0) = <b>${O[0][0]}</b>，橘色是回推出來的對齊路徑　時間 Θ(mn)` });
    return fr;
  }
});

// TSP 動態規劃
VB.tspdp = el => Widget(el, {
  title: '售貨員旅行問題 TSP：動態規劃',
  desc: 'D[v_i][A] = min over v_j ∈ A { W[i][j] + D[v_j][A − {v_j}] }，D[v_i][∅] = W[i][1]。∞ 可以寫 x',
  inputs: fld('鄰接矩陣 W（v1 是起點）', 'w', '0 2 9 x\n1 0 6 4\nx 7 0 8\n6 3 x 0', { area: 1, rows: 4 }),
  run(f) {
    const W = F(f, 'w').trim().split('\n').map(l => l.trim().split(/\s+/).map(t => /^(x|inf|∞)$/i.test(t) ? INF : +t)), n = W.length;
    if (n < 3 || n > 7 || W.some(r => r.length !== n)) throw Error('要 3~7 階的方陣');
    const D = {}, P = {}, key = (i, S) => i + '|' + S, rows = [];
    for (let i = 1; i < n; i++) D[key(i, 0)] = W[i][0];
    const subsets = []; for (let S = 0; S < 1 << (n - 1); S++) subsets.push(S);
    subsets.sort((a, b) => popc(a) - popc(b));
    function popc(x) { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; }
    const name = S => '{' + Array.from({ length: n - 1 }, (_, k) => S >> k & 1 ? 'v' + (k + 2) : '').filter(Boolean).join(', ') + '}';
    for (const S of subsets) {
      if (!S) { rows.push(['∅', ...Array.from({ length: n - 1 }, (_, i) => fmt(D[key(i + 1, 0)]))]); continue; }
      const r = [name(S)];
      for (let i = 1; i < n; i++) {
        if (S >> (i - 1) & 1) { r.push('—'); continue; }
        let best = INF, bj = -1; for (let j = 1; j < n; j++) if (S >> (j - 1) & 1) { const v = W[i][j] + D[key(j, S & ~(1 << (j - 1)))]; if (v < best) { best = v; bj = j; } }
        D[key(i, S)] = best; P[key(i, S)] = bj; r.push(best === INF ? '∞' : `${best}<small style="color:var(--muted)"> 經v${bj + 1}</small>`);
      }
      rows.push(r);
    }
    const all = (1 << (n - 1)) - 1; let best = INF, bj = -1;
    for (let j = 1; j < n; j++) { const v = W[0][j] + D[key(j, all & ~(1 << (j - 1)))]; if (v < best) { best = v; bj = j; } }
    const tour = ['v1']; let cur = bj, S = all & ~(1 << (bj - 1));
    while (cur > 0) { tour.push('v' + (cur + 1)); const nx = S ? P[key(cur, S)] : -1; if (nx > 0) S &= ~(1 << (nx - 1)); cur = nx; } tour.push('v1');
    return { html: table(['A', ...Array.from({ length: n - 1 }, (_, i) => `D[v${i + 2}][A]`)], rows, () => '', 'grid'), msg: best === INF ? '沒有可行的旅程' : `最佳旅程 <b>${tour.join(' → ')}</b>，長度 <b>${best}</b>　時間 Θ(n²·2ⁿ)，比暴力法 (n−1)! 好很多` };
  }
});

// Ch4 找錢：貪婪 vs 最佳
VB.coins = el => Widget(el, {
  title: '找錢問題：貪婪一定最好嗎？',
  desc: '貪婪：每次拿面額最大、還放得下的硬幣。試試把硬幣改成 1 5 10 12 25、找 16',
  inputs: fld('硬幣面額', 'c', '1 5 10 25 50', { grow: 1 }) + fld('找多少', 'x', '87', { w: 100 }),
  run(f) {
    const c = nums(F(f, 'c')).filter(v => v > 0).sort((a, b) => b - a), x = Math.round(+F(f, 'x')); if (x > 5000) throw Error('金額太大');
    let r = x; const g = []; for (const v of c) while (r >= v) { g.push(v); r -= v; }
    const dp = Array(x + 1).fill(INF), from = Array(x + 1).fill(0); dp[0] = 0;
    for (let s = 1; s <= x; s++) for (const v of c) if (v <= s && dp[s - v] + 1 < dp[s]) { dp[s] = dp[s - v] + 1; from[s] = v; }
    const opt = []; for (let s = x; s > 0 && dp[s] < INF; s -= from[s]) opt.push(from[s]);
    const ok = r === 0 && g.length === dp[x];
    return { html: `<div class="rowlab">貪婪 ${g.length} 枚${r ? `（還差 ${r} 找不開）` : ''}</div>${cells(g, () => 'hl', { idx: false })}<div class="rowlab">最佳 ${dp[x] === INF ? '無解' : dp[x] + ' 枚'}（DP 算的）</div>${cells(opt, () => 'ok', { idx: false })}`, msg: ok ? '✅ 這組面額貪婪剛好拿到最佳解' : '❌ 貪婪沒拿到最佳解！所以貪婪演算法要先<b>證明</b>它正確才能用' };
  }
});

// Prim / Kruskal
function mstPlayer(el, kind) {
  Player(el, {
    title: kind === 'prim' ? 'Prim 演算法：從一個點往外長' : 'Kruskal 演算法：邊由小到大挑，會成環就丟掉',
    desc: kind === 'prim' ? '每次挑「一端在樹裡、一端不在」的最小邊' : '用 disjoint set 判斷兩端是不是已經連通（同一組 = 會形成環路）',
    inputs: edgeTxt(G6) + (kind === 'prim' ? fld('起點', 's', 'a', { w: 80, im: 'text' }) : ''),
    legend: '<span><i style="border-color:var(--ok);background:var(--ok)"></i>已選進樹</span><span><i style="border-color:var(--peach);background:var(--peach)"></i>正在考慮</span><span><i style="border-color:var(--bad)"></i>捨棄（會成環）</span>',
    build(f) {
      const G = mkGraph(F(f, 'g')), fr = [], inT = new Set(), Tset = new Set(), bad = new Set(); let cost = 0;
      const pic = (cur, note) => fr.push({ html: drawG(G, id => kind === 'prim' ? (inT.has(id) ? 'ok' : '') : '', (e, k) => k === cur ? 'hl' : Tset.has(k) ? 'ok' : bad.has(k) ? 'bad' : ''), msg: note, stat: `樹的邊 <b>${Tset.size}</b> / ${G.ids.length - 1}　cost <b>${cost}</b>` });
      if (kind === 'prim') {
        const s = F(f, 's').trim(); if (!G.ids.includes(s)) throw Error('起點不在圖裡'); inT.add(s);
        pic(-1, `V(T) = {${s}}，E(T) = ∅`);
        while (inT.size < G.ids.length) {
          let bk = -1; G.E.forEach((e, k) => { if (inT.has(e.u) !== inT.has(e.v) && (bk < 0 || e.w < G.E[bk].w)) bk = k; });
          if (bk < 0) { pic(-1, '圖不連通，無法長成生成樹'); break; }
          const e = G.E[bk], nv = inT.has(e.u) ? e.v : e.u;
          pic(bk, `跨越樹內外的最小邊是 (${e.u}, ${e.v}) = ${e.w}`);
          inT.add(nv); Tset.add(bk); cost += e.w;
          pic(-1, `把 ${nv} 加入 V(T)，(${e.u}, ${e.v}) 加入 E(T)`);
        }
      } else {
        const par = Object.fromEntries(G.ids.map(v => [v, v])), find = v => par[v] === v ? v : (par[v] = find(par[v]));
        const order = G.E.map((e, k) => k).sort((a, b) => G.E[a].w - G.E[b].w);
        pic(-1, `邊排序：${order.map(k => `(${G.E[k].u},${G.E[k].v})${G.E[k].w}`).join(' ')}`);
        for (const k of order) {
          if (Tset.size === G.ids.length - 1) break;
          const e = G.E[k], a = find(e.u), b = find(e.v);
          pic(k, `考慮 (${e.u}, ${e.v}) = ${e.w}：${e.u} 在 {${G.ids.filter(v => find(v) === a).join(',')}}，${e.v} 在 {${G.ids.filter(v => find(v) === b).join(',')}}`);
          if (a === b) { bad.add(k); pic(-1, `同一組 → 加進去會成環，<b>捨棄</b>`); }
          else { par[a] = b; Tset.add(k); cost += e.w; pic(-1, `不同組 → 加入 T，兩組合併`); }
        }
      }
      fr.push({ ...fr[fr.length - 1], msg: `完成！最小生成樹 cost = <b>${cost}</b>。${kind === 'prim' ? 'Prim：Θ(n²)，適合邊很多的稠密圖' : 'Kruskal：Θ(m lg m)，適合邊少的稀疏圖'}` });
      return fr;
    }
  });
}
VB.prim = el => mstPlayer(el, 'prim');
VB.kruskal = el => mstPlayer(el, 'kruskal');

// 有截止期限的排程
VB.deadline = el => Player(el, {
  title: '有截止期限的排程（演算法 4.4）',
  desc: '工作照利潤由大到小排，一個一個試著加進集合 S，只要 S 還「可行」（能照截止期限排完）就留下',
  inputs: fld('每行：截止期限 利潤', 'j', '3 40\n1 35\n1 30\n3 25\n1 20\n3 15\n2 10', { area: 1, rows: 4 }),
  build(f) {
    const J = F(f, 'j').trim().split('\n').map((l, i) => { const [d, p] = nums(l); return { id: i + 1, d, p }; }).filter(x => x.d > 0);
    const order = [...J].sort((a, b) => b.p - a.p), S = [], fr = [];
    const feas = T => { const s = [...T].sort((a, b) => a.d - b.d); return s.every((x, k) => k + 1 <= x.d) ? s : null; };
    const view = (cur, note) => fr.push({ html: table(['工作', '截止', '利潤', '狀態'], order.map(x => [x.id, x.d, x.p, S.includes(x) ? '✔ 在 S' : x.rej ? '✘' : x === cur ? '考慮中' : '']), (i, j) => order[i] === cur ? 'hl' : S.includes(order[i]) ? 'ok' : ''), msg: note, stat: `目前總利潤 <b>${S.reduce((a, x) => a + x.p, 0)}</b>` });
    view(null, '依利潤排序完成');
    for (const x of order) {
      const t = feas([...S, x]);
      view(x, `試加工作 ${x.id}（截止 ${x.d}、利潤 ${x.p}）`);
      if (t) { S.push(x); view(x, `可行！照截止期限排成 [${t.map(y => y.id).join(', ')}]`); } else { x.rej = 1; view(x, `排不下（有工作會超過截止期限），丟掉`); }
    }
    const fin = feas(S) || [];
    view(null, `最佳排程 [${fin.map(y => y.id).join(', ')}]，總利潤 <b>${S.reduce((a, x) => a + x.p, 0)}</b>。最差 Θ(n²)`);
    return fr;
  }
});

// 霍夫曼編碼
VB.huffman = el => Player(el, {
  title: '霍夫曼編碼 Huffman code',
  desc: '每次從串列拿出頻率最小的兩棵樹合併成新樹（頻率相加），直到剩一棵；左 0 右 1',
  inputs: fld('字元:頻率', 'f', 'a:16 b:5 c:12 d:17 e:10 f:25', { grow: 1, im: 'text' }),
  build(f) {
    let L = F(f, 'f').trim().split(/[\s,]+/).map(t => { const [c, v] = t.split(':'); return { key: c, w: +v, label: `${c}:${v}`, leaf: 1 }; }).filter(x => x.key && x.w > 0);
    if (L.length < 2 || L.length > 12) throw Error('請給 2~12 個字元'); const fr = [], N0 = L.length;
    const sort = () => L.sort((a, b) => a.w - b.w);
    const forest = hl => `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:flex-start">${L.map(t => `<div style="border:1px solid ${hl.includes(t) ? 'var(--peach)' : 'var(--hair)'};padding:2px">${treeSvg(t, { r: 20, gap: 48 }).replace('width="', 'style="max-width:none" width="')}</div>`).join('')}</div>`;
    sort(); fr.push({ html: `<div class="scroll">${forest([])}</div>`, msg: '把樹葉依頻率由小到大排好' });
    while (L.length > 1) {
      const a = L[0], b = L[1];
      fr.push({ html: `<div class="scroll">${forest([a, b])}</div>`, msg: `拿出最小的兩個：${a.w} 和 ${b.w}` });
      const t = { key: '', label: a.w + b.w, w: a.w + b.w, l: a, r: b, cls: 'hl' }; a.cls = b.cls = '';
      L = L.slice(2); L.push(t); sort();
      fr.push({ html: `<div class="scroll">${forest([t])}</div>`, msg: `合併成新樹，頻率 ${a.w} + ${b.w} = <b>${t.w}</b>，放回串列` });
      t.cls = '';
    }
    const codes = []; (function go(t, s) { if (t.leaf) { codes.push([t.key, t.w, s || '0']); t.sub = s || '0'; return; } t.l.edge = 0; t.r.edge = 1; go(t.l, s + '0'); go(t.r, s + '1'); })(L[0], '');
    const fixed = Math.ceil(Math.log2(N0)), tot = codes.reduce((a, c) => a + c[1] * c[2].length, 0), tf = codes.reduce((a, c) => a + c[1] * fixed, 0);
    codes.sort((a, b) => a[0] < b[0] ? -1 : 1);
    fr.push({ html: `<div class="scroll">${treeSvg(L[0], { r: 20, gap: 52 })}</div>` + table(['字元', '頻率', '霍夫曼碼', '位元'], codes.map(c => [c[0], c[1], `<span class="mono">${c[2]}</span>`, c[1] * c[2].length])), msg: `總位元 = Σ 頻率 × 碼長 = <b>${tot}</b>；固定長度（${fixed} bits）要 ${tf}，省了 ${tf - tot}。用 heap 實作 Θ(n lg n)` });
    return fr;
  }
});

// 背包問題：貪婪 vs DP
VB.knap = el => Player(el, {
  title: '背包問題：0-1 用 DP、Fractional 用貪婪',
  desc: 'P[i][w] = max(P[i−1][w], p_i + P[i−1][w − w_i])。最後一步會比較「照單位價值貪婪」的結果',
  inputs: fld('重量', 'w', '5 10 20', { grow: 1 }) + fld('價值', 'p', '50 60 140', { grow: 1 }) + fld('容量 W', 'W', '30', { w: 90 }),
  build(f) {
    const w = nums(F(f, 'w')), p = nums(F(f, 'p')), W = Math.round(+F(f, 'W')), n = w.length;
    if (n !== p.length) throw Error('重量和價值個數要一樣'); if (W > 60 || n > 8) throw Error('W ≤ 60、物品 ≤ 8 比較好看');
    const P = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0)), fr = [];
    const draw = r => table(['i \\ w', ...Array.from({ length: W + 1 }, (_, k) => k)], P.map((row, i) => [i ? `${i} (${w[i - 1]},${p[i - 1]})` : 0, ...row.map((v, k) => i <= r ? v : '')]), (i, j) => i === r ? 'ok' : '', 'grid');
    fr.push({ html: draw(0), msg: 'P[0][w] = 0：沒有物品時價值都是 0' });
    for (let i = 1; i <= n; i++) {
      for (let k = 0; k <= W; k++) P[i][k] = Math.max(P[i - 1][k], w[i - 1] <= k ? p[i - 1] + P[i - 1][k - w[i - 1]] : -INF);
      fr.push({ html: draw(i), msg: `第 ${i} 個物品（重 ${w[i - 1]}、值 ${p[i - 1]}）：每格比較「不拿」和「拿」哪個大` });
    }
    const take = []; for (let i = n, k = W; i > 0; i--) if (P[i][k] !== P[i - 1][k]) { take.push(i); k -= w[i - 1]; }
    const ord = w.map((_, i) => i).sort((a, b) => p[b] / w[b] - p[a] / w[a]);
    let cap = W, g01 = 0, gfr = 0; const gt = []; for (const i of ord) if (w[i] <= cap) { cap -= w[i]; g01 += p[i]; gt.push(i + 1); }
    cap = W; for (const i of ord) { const t = Math.min(1, cap / w[i]); gfr += t * p[i]; cap -= t * w[i]; if (cap <= 0) break; }
    fr.push({ html: draw(n), msg: `0-1 最佳 = <b>${P[n][W]}</b>（拿 ${take.reverse().join(', ') || '無'}）<br>照單位價值貪婪的 0-1：${g01}（拿 ${gt.join(', ')}）${g01 < P[n][W] ? ' ← <b>不是最佳！</b>' : ''}<br>Fractional 貪婪（可以切）：<b>${+gfr.toFixed(2)}</b>，這個保證最佳　DP 時間 Θ(nW)` });
    return fr;
  }
});
