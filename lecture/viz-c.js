// Ch5 ~ Ch9、Ch X 的互動：n 皇后、子集合總和、圖形著色、分支界限背包、排序實驗室、內插搜尋、BST、雜湊、選拔、輸油管、TSP 近似、裝箱、最大流、二分匹配
const VC = App.viz;

// n 皇后
VC.queens = el => Player(el, {
  title: 'n 皇后問題：回溯 Backtracking',
  desc: '一列放一個皇后，檢查同行、兩條斜線；不行就換下一格，整列都不行就回到上一列（回溯）',
  inputs: fld('n（4~8）', 'n', '4', { w: 100 }),
  legend: '<span>♛ 已放</span><span><i style="border-color:var(--peach);background:var(--peach-soft)"></i>正在試</span><span><i style="border-color:var(--bad);background:#ff8b8b26"></i>衝突</span>',
  speed: 500,
  build(f) {
    const n = Math.max(4, Math.min(8, Math.round(+F(f, 'n')))), col = [], fr = []; let nodes = 0, done = false;
    const board = (tr, tc, bad) => `<div class="board" style="grid-template-columns:repeat(${n},1fr)">${Array.from({ length: n * n }, (_, k) => {
      const r = Math.floor(k / n), c = k % n, q = col[r] === c && r < col.length;
      return `<div class="sq ${(r + c) % 2 ? 'dark' : ''} ${q ? 'q' : ''} ${r === tr && c === tc ? (bad ? 'bad' : 'try') : ''}">${q || (r === tr && c === tc) ? '♛' : ''}</div>`;
    }).join('')}</div>`;
    const ok = (r, c) => col.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr);
    const rec = r => {
      if (done || fr.length > 600) return;
      if (r === n) { done = true; fr.push({ html: board(), msg: `找到一組解：col = [${col.map(c => c + 1).join(', ')}]`, stat: `檢查過的節點 <b>${nodes}</b>` }); return; }
      for (let c = 0; c < n && !done; c++) {
        nodes++;
        const good = ok(r, c);
        fr.push({ html: board(r, c, !good), msg: `第 ${r + 1} 列試第 ${c + 1} 行：${good ? '<b>promising</b>，放下去往下一列' : '跟上面的皇后衝突（non-promising），剪掉'}`, stat: `檢查過的節點 <b>${nodes}</b>` });
        if (good) { col.push(c); rec(r + 1); if (!done) { col.pop(); fr.push({ html: board(), msg: `第 ${r + 2} 列放不下了，<b>回溯</b>到第 ${r + 1} 列`, stat: `檢查過的節點 <b>${nodes}</b>` }); } }
      }
    };
    rec(0);
    let total = 0; const cs = []; (function all(r) { if (r === n) { total++; return; } for (let c = 0; c < n; c++) if (cs.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr)) { cs.push(c); all(r + 1); cs.pop(); } })(0);
    fr.push({ ...fr[fr.length - 1], msg: `${n} 皇后總共有 <b>${total}</b> 組解。狀態空間樹全部有 1 + n + n² + … + nⁿ 個節點，回溯只檢查了 ${nodes} 個就找到第一組` });
    return fr;
  }
});

// 子集合總和
VC.subsets = el => Player(el, {
  title: 'Sum-of-Subsets：子集合總和',
  desc: '左邊 = 拿 w_i、右邊 = 不拿。non-promising 條件：weight + w_{i+1} > W 或 weight + total < W',
  inputs: fld('w（會先排序）', 'w', '3 4 5 6', { grow: 1 }) + fld('W', 'W', '13', { w: 90 }),
  speed: 700,
  build(f) {
    const w = nums(F(f, 'w')).sort((a, b) => a - b), W = +F(f, 'W'), n = w.length, fr = [], sols = [];
    if (n > 7) throw Error('最多 7 個數字（樹會太大）');
    const root = { label: 0, l: null, r: null }; let cnt = 1;
    const snap = (msg) => fr.push({ html: `<div class="scroll">${treeSvg(root, { r: 18, gap: 40 })}</div>`, msg, stat: `節點數 <b>${cnt}</b>　解 <b>${sols.length}</b>` });
    const rec = (node, i, wt, tot, pick) => {
      const prom = (wt + tot >= W) && (wt === W || (i < n && wt + w[i] <= W));
      if (wt === W) { node.cls = 'ok'; sols.push(pick.join(' + ')); snap(`weight = ${W}，找到解 {${pick.join(', ')}}`); return; }
      if (!prom) { node.cls = 'bad'; snap(`weight = ${wt}：${wt + tot < W ? `就算全拿剩下的也只有 ${wt + tot} < ${W}` : `再拿 w${i + 1} = ${w[i]} 會超過 ${W}`}，<b>non-promising</b>`); return; }
      node.cls = 'hl'; snap(`weight = ${wt}，promising，往下展開第 ${i + 1} 個（w${i + 1} = ${w[i]}）`); node.cls = '';
      node.l = { label: wt + w[i], edge: w[i] }; cnt++; rec(node.l, i + 1, wt + w[i], tot - w[i], [...pick, w[i]]);
      node.r = { label: wt, edge: 0 }; cnt++; rec(node.r, i + 1, wt, tot - w[i], pick);
    };
    rec(root, 0, 0, w.reduce((a, b) => a + b, 0), []);
    snap(`完成！解：${sols.map(s => `{${s}}`).join('、') || '無'}。只走了 ${cnt} 個節點，完整狀態空間樹有 ${2 ** (n + 1) - 1} 個`);
    return fr;
  }
});

// 圖形著色（回溯）
VC.coloring = (el, preset) => Player(el, {
  title: preset?.title || 'm 著色問題：相鄰的點不能同色',
  desc: preset?.desc || '照順序替每個點試顏色 1..m，跟已經上色的鄰居同色就換下一個顏色，都不行就回溯',
  inputs: fld('邊（每行：點 點）', 'g', preset?.g || 'v1 v2\nv1 v3\nv1 v4\nv2 v3\nv3 v4', { area: 1, rows: 4 }) + fld('顏色數 m', 'm', preset?.m || '3', { w: 100 }),
  speed: 700,
  build(f) {
    const E = parseEdges(F(f, 'g')), ids = [...new Set(E.flatMap(e => [e.u, e.v]))], m = +F(f, 'm'), col = {}, fr = [];
    const nodes = circleLayout(ids, 520, 280, 46); let tries = 0, done = false;
    const pic = (cur, bad) => graph({ W: 520, H: 280, nodes: nodes.map(nd => ({ ...nd, cls: col[nd.id] ? 'c' + col[nd.id] : (nd.id === cur ? (bad ? 'hl' : 'hl') : ''), sub: col[nd.id] ? '色' + col[nd.id] : '' })), edges: E.map(e => ({ ...e, w: '', cls: bad && ((e.u === cur && col[e.v] === bad) || (e.v === cur && col[e.u] === bad)) ? 'bad' : '' })) });
    const rec = k => {
      if (done || fr.length > 500) return;
      if (k === ids.length) { done = true; fr.push({ html: pic(), msg: `成功用 ${m} 種顏色著完色！`, stat: `試了 <b>${tries}</b> 次` }); return; }
      const v = ids[k];
      for (let c = 1; c <= m && !done; c++) {
        tries++;
        const clash = E.some(e => (e.u === v && col[e.v] === c) || (e.v === v && col[e.u] === c));
        if (clash) { fr.push({ html: pic(v, c), msg: `${v} 試顏色 ${c}：跟鄰居撞色，換下一個`, stat: `試了 <b>${tries}</b> 次` }); continue; }
        col[v] = c; fr.push({ html: pic(v), msg: `${v} 塗顏色 ${c}`, stat: `試了 <b>${tries}</b> 次` });
        rec(k + 1); if (!done) { delete col[v]; fr.push({ html: pic(v), msg: `後面塗不下去，<b>回溯</b>：把 ${v} 的顏色拿掉`, stat: `試了 <b>${tries}</b> 次` }); }
      }
    };
    rec(0);
    if (!done) fr.push({ html: pic(), msg: `${m} 種顏色不夠，這張圖沒辦法 ${m}-著色` });
    return fr;
  }
});

// 0-1 背包：分支界限（BFS / best-first）
VC.bnb = el => Player(el, {
  title: '0-1 背包：Branch-and-Bound',
  desc: 'bound = 目前 profit + 依單位價值把剩下的裝滿（最後一個可以切）。bound ≤ maxprofit 的節點就不展開',
  inputs: fld('重量', 'w', '2 5 10 5', { grow: 1 }) + fld('價值', 'p', '40 30 50 10', { grow: 1 }) + fld('W', 'W', '16', { w: 80 }) + fld('走法', 'mode', 'best', { sel: [['best', '最佳優先 best-first'], ['bfs', '廣度優先 BFS']] }),
  speed: 900,
  build(f) {
    let w = nums(F(f, 'w')), p = nums(F(f, 'p')); const W = +F(f, 'W'), best = F(f, 'mode') === 'best', n = w.length, fr = [];
    if (n !== p.length || n > 6) throw Error('重量價值個數要一樣，最多 6 個');
    const ord = w.map((_, i) => i).sort((a, b) => p[b] / w[b] - p[a] / w[a]); w = ord.map(i => w[i]); p = ord.map(i => p[i]);
    const bound = nd => { if (nd.wt >= W) return 0; let b = nd.pr, tw = nd.wt, j = nd.lv; while (j < n && tw + w[j] <= W) { tw += w[j]; b += p[j]; j++; } if (j < n) b += (W - tw) * p[j] / w[j]; return b; };
    const root = { lv: 0, pr: 0, wt: 0 }; root.b = bound(root); let maxp = 0, visited = 1; const Q = [root];
    const lab = nd => { nd.label = `${nd.pr}`; nd.sub = `${nd.wt}kg·${+nd.b.toFixed(0)}`; };
    lab(root);
    const snap = (cur, msg) => { if (cur) cur.cls = 'hl'; fr.push({ html: `<div class="scroll">${treeSvg(root, { r: 20, gap: 66 })}</div>`, msg, stat: `maxprofit <b>${maxp}</b>　拜訪節點 <b>${visited}</b>　佇列 <b>${Q.length}</b>` }); if (cur && cur.cls === 'hl') cur.cls = cur.keep || ''; };
    snap(root, `物品依 p/w 排序：${w.map((x, i) => `(${x}kg, $${p[i]})`).join(' ')}。根節點 bound = ${+root.b.toFixed(1)}（點下方：重量·bound）`);
    while (Q.length) {
      let k = 0; if (best) Q.forEach((q, i) => { if (q.b > Q[k].b) k = i; });
      const v = Q.splice(k, 1)[0];
      if (v.b <= maxp) { v.cls = v.keep = 'bad'; snap(null, `取出 $${v.pr}：bound ${+v.b.toFixed(1)} ≤ maxprofit ${maxp}，現在已經沒前景，跳過`); continue; }
      if (v.lv >= n) continue;
      const yes = { lv: v.lv + 1, pr: v.pr + p[v.lv], wt: v.wt + w[v.lv], edge: '拿' }, no = { lv: v.lv + 1, pr: v.pr, wt: v.wt, edge: '不拿' };
      [yes, no].forEach(c => { c.b = bound(c); lab(c); visited++; });
      v.l = yes; v.r = no;
      const notes = [];
      [yes, no].forEach(c => {
        const t = c === yes ? `拿第 ${v.lv + 1} 個` : `不拿第 ${v.lv + 1} 個`;
        if (c.wt <= W && c.pr > maxp) { maxp = c.pr; notes.push(`${t}：profit ${c.pr} 更新 maxprofit`); }
        if (c.wt > W) { c.cls = c.keep = 'bad'; notes.push(`${t}：超重`); }
        else if (c.b > maxp) { Q.push(c); notes.push(`${t}：bound ${+c.b.toFixed(1)} > ${maxp}，放進佇列`); }
        else { c.cls = c.keep = 'bad'; notes.push(`${t}：bound ${+c.b.toFixed(1)} ≤ ${maxp}，剪掉`); }
      });
      snap(v, `展開 $${v.pr}（bound ${+v.b.toFixed(1)}）<br>${notes.join('<br>')}`);
    }
    snap(null, `完成！最大價值 <b>${maxp}</b>，${best ? '最佳優先' : 'BFS'} 共拜訪 <b>${visited}</b> 個節點（換另一種走法比比看）`);
    return fr;
  }
});

// 排序實驗室
VC.sortlab = el => Player(el, {
  title: '排序實驗室',
  desc: '選一種排序法，看比較和指定（搬移）的次數',
  inputs: fld('方法', 'm', 'ins', { sel: [['ins', '插入排序 insertion'], ['sel', '選擇排序 selection'], ['ex', '交換排序 exchange'], ['heap', '堆積排序 heapsort'], ['radix', '基數排序 radix']] }) + fld('陣列', 'a', '20 13 40 5 31 8 27 16', { grow: 1 }),
  rand: f => f.a.value = randArr(9, 1, 99).join(' '),
  speed: 600,
  build(f) {
    const S = nums(F(f, 'a')).map(Math.round), m = F(f, 'm'), n = S.length, fr = []; let cmp = 0, asg = 0;
    if (n > 20) throw Error('最多 20 個');
    const st = () => `比較 <b>${cmp}</b>　指定/交換 <b>${asg}</b>`;
    const v = (cls, msg, extra = '') => fr.push({ html: bars(S, cls) + extra, msg, stat: st() });
    v(() => '', `原始陣列 n = ${n}`);
    if (m === 'ins') {
      for (let i = 1; i < n; i++) {
        const x = S[i]; let j = i - 1;
        v(k => k === i ? 'hl' : k < i ? 'ok' : '', `拿起 x = S[${i}] = ${x}，往左找插入位置`);
        while (j >= 0 && (cmp++, S[j] > x)) { S[j + 1] = S[j]; asg++; j--; }
        S[j + 1] = x; asg++;
        v(k => k === j + 1 ? 'hl' : k <= i ? 'ok' : '', `插在位置 ${j + 1}，前 ${i + 1} 個已排好`);
      }
      v(() => 'ok', `完成！插入排序 W(n) = n(n−1)/2，A(n) ≈ n²/4，已排好的輸入只要 n−1 次比較；in-place`);
    } else if (m === 'sel') {
      for (let i = 0; i < n - 1; i++) {
        let s = i; for (let j = i + 1; j < n; j++) { cmp++; if (S[j] < S[s]) s = j; }
        v(k => k === s ? 'hl' : k === i ? 'blue' : k < i ? 'ok' : '', `在 S[${i}..${n - 1}] 找最小 = ${S[s]}（位置 ${s}），和 S[${i}] 交換`);
        [S[i], S[s]] = [S[s], S[i]]; asg++;
      }
      v(() => 'ok', `完成！選擇排序比較次數固定 n(n−1)/2，但交換只有 n−1 次`);
    } else if (m === 'ex') {
      for (let i = 0; i < n - 1; i++) {
        for (let j = i + 1; j < n; j++) { cmp++; if (S[j] < S[i]) { [S[i], S[j]] = [S[j], S[i]]; asg++; } }
        v(k => k === i ? 'hl' : k < i ? 'ok' : '', `S[${i}] 跟後面每個比，比較小就交換 → S[${i}] = ${S[i]} 定位`);
      }
      v(() => 'ok', `完成！交換排序 T(n) = n(n−1)/2 次比較，最差交換也是 n(n−1)/2`);
    } else if (m === 'heap') {
      const heapTree = (sz, hi = []) => { const mk = i => i < sz ? { key: S[i], cls: hi.includes(i) ? 'hl' : '', l: mk(2 * i + 1), r: mk(2 * i + 2) } : null; return `<div class="scroll">${treeSvg(mk(0), { r: 17, gap: 40 })}</div>`; };
      const sift = (i, sz) => { while (true) { let l = 2 * i + 1, r = l + 1, b = i; if (l < sz && (cmp++, S[l] > S[b])) b = l; if (r < sz && (cmp++, S[r] > S[b])) b = r; if (b === i) break; [S[i], S[b]] = [S[b], S[i]]; asg++; i = b; } };
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) { sift(i, n); v(k => k === i ? 'hl' : '', `siftdown 節點 ${i}：讓它比兩個小孩大`, heapTree(n, [i])); }
      v(() => 'blue', '建好 max-heap：每個父節點都 ≥ 小孩', heapTree(n));
      for (let sz = n - 1; sz > 0; sz--) { [S[0], S[sz]] = [S[sz], S[0]]; asg++; sift(0, sz); v(k => k >= sz ? 'ok' : k === 0 ? 'hl' : 'blue', `把最大的（樹根）換到最後 S[${sz}]，再 siftdown 樹根`, heapTree(sz, [0])); }
      v(() => 'ok', '完成！heapsort W(n) ≈ 2n lg n ∈ Θ(n lg n)，而且是 in-place');
    } else {
      const mx = Math.max(...S), D = String(Math.max(0, mx)).length;
      for (let d = 0, base = 1; d < D; d++, base *= 10) {
        const B = Array.from({ length: 10 }, () => []); S.forEach(x => B[Math.floor(x / base) % 10].push(x));
        const flat = B.flat(); flat.forEach((x, k) => { S[k] = x; asg++; });
        v(() => 'blue', `依第 ${d + 1} 位數（${base} 位）分到 0~9 號桶子再依序收回`, table(null, [B.map((b, k) => `<b style="color:var(--muted)">${k}</b><br>${b.join('<br>') || '·'}`)], () => '', 'grid'));
      }
      v(() => 'ok', `完成！基數排序不用比較，Θ(d·(n + 10))，d 是位數`);
    }
    return fr;
  }
});

// 內插搜尋 vs 二元搜尋
VC.interp = el => Widget(el, {
  title: '內插搜尋 vs 二元搜尋',
  desc: '內插搜尋用「key 大概落在哪裡」去猜位置：mid = low + ⌊(x − S[low]) / (S[high] − S[low]) × (high − low)⌋',
  inputs: fld('資料分布', 'd', 'uni', { sel: [['uni', '平均分布 1,2,…'], ['sq', '平方 i²（不平均）'], ['exp', '指數 2ⁱ（很不平均）']] }) + fld('n', 'n', '64', { w: 90 }) + fld('key 的位置', 'k', '45', { w: 110 }),
  run(f) {
    const d = F(f, 'd'), n = Math.max(4, Math.min(d === 'exp' ? 50 : 2000, +F(f, 'n'))), S = Array.from({ length: n }, (_, i) => d === 'uni' ? i + 1 : d === 'sq' ? (i + 1) ** 2 : 2 ** i);
    const ki = Math.max(0, Math.min(n - 1, +F(f, 'k'))), x = S[ki];
    let l = 0, h = n - 1, c1 = 0; const p1 = []; while (l <= h) { const m = Math.floor((l + h) / 2); c1++; p1.push(m); if (S[m] === x) break; if (x < S[m]) h = m - 1; else l = m + 1; }
    l = 0; h = n - 1; let c2 = 0; const p2 = []; while (l <= h && x >= S[l] && x <= S[h]) { const m = S[h] === S[l] ? l : l + Math.floor((x - S[l]) / (S[h] - S[l]) * (h - l)); c2++; p2.push(m); if (S[m] === x) break; if (x < S[m]) h = m - 1; else l = m + 1; }
    return { html: table(['方法', '比較次數', '探測的位置'], [['二元搜尋', c1, p1.join(' → ')], ['內插搜尋', c2, p2.join(' → ')]], (i, j) => j === 1 && ((i === 0 && c1 < c2) || (i === 1 && c2 < c1)) ? 'ok' : ''), msg: `找 S[${ki}] = ${x}。資料平均分布時內插搜尋平均 <b>Θ(lg lg n)</b>，但很不平均時最差會退化成 Θ(n)（強健內插搜尋用 gap 來避免）` };
  }
});

// 二元搜尋樹 插入／刪除
VC.bst = el => Player(el, {
  title: '二元搜尋樹：建立、搜尋、刪除',
  desc: '刪除分三種：葉節點直接刪；一個小孩就讓小孩接上來；兩個小孩用右子樹最小（中序後繼）取代',
  inputs: fld('依序插入', 'a', '51 39 70 20 45 63 80 10 42 49 75', { grow: 1 }) + fld('搜尋', 's', '49', { w: 90 }) + fld('刪除', 'd', '39', { w: 90 }),
  rand: f => { const a = [...new Set(randArr(10, 1, 99))]; f.a.value = a.join(' '); f.s.value = sample(a); f.d.value = sample(a); },
  speed: 800,
  build(f) {
    const a = nums(F(f, 'a')), sk = +F(f, 's'), dk = +F(f, 'd'), fr = []; let root = null;
    if (a.length > 20) throw Error('最多 20 個');
    const clr = t => { if (t) { t.cls = ''; clr(t.l); clr(t.r); } };
    const snap = m => fr.push({ html: `<div class="scroll">${treeSvg(root, { r: 18, gap: 42 })}</div>`, msg: m });
    for (const x of a) {
      clr(root); const nd = { key: x, l: null, r: null };
      if (!root) { root = nd; nd.cls = 'hl'; snap(`${x} 當樹根`); continue; }
      let c = root, path = []; while (true) { path.push(c.key); if (x === c.key) break; const dir = x < c.key ? 'l' : 'r'; if (!c[dir]) { c[dir] = nd; break; } c = c[dir]; }
      nd.cls = 'hl'; snap(`插入 ${x}：${path.join(' → ')} → 放這裡`);
    }
    clr(root);
    let c = root, cmp = 0; while (c) { cmp++; c.cls = c.key === sk ? 'ok' : 'blue'; if (c.key === sk) break; c = sk < c.key ? c.l : c.r; }
    snap(c ? `搜尋 ${sk}：比較 ${cmp} 次找到（深度 + 1）` : `搜尋 ${sk}：比到葉子都沒有，比較 ${cmp} 次`);
    clr(root);
    let par = null, t = root; while (t && t.key !== dk) { par = t; t = dk < t.key ? t.l : t.r; }
    if (!t) { snap(`${dk} 不在樹裡，沒辦法刪`); return fr; }
    t.cls = 'hl'; snap(`要刪除 ${dk}`);
    const relink = (nw) => { if (!par) root = nw; else if (par.l === t) par.l = nw; else par.r = nw; };
    if (!t.l && !t.r) { relink(null); snap(`${dk} 是葉節點，直接拿掉`); }
    else if (!t.l || !t.r) { const ch = t.l || t.r; relink(ch); ch.cls = 'ok'; snap(`${dk} 只有一個小孩，讓 ${ch.key} 接上來`); }
    else {
      let sp = t, s = t.r; while (s.l) { sp = s; s = s.l; }
      s.cls = 'ok'; snap(`${dk} 有兩個小孩：找右子樹最小 = ${s.key}（中序後繼）`);
      t.key = s.key; if (sp === t) sp.r = s.r; else sp.l = s.r; t.cls = 'ok';
      snap(`用 ${s.key} 取代 ${dk}，再把原本的 ${s.key} 刪掉`);
    }
    clr(root); snap('完成！平衡時搜尋 Θ(lg n)，但照順序插入會變成一條鏈 Θ(n) → 所以有 AVL、B-tree');
    return fr;
  }
});

// 雜湊
VC.hash = el => Player(el, {
  title: '雜湊 Hashing：h(key) = key mod m',
  desc: '兩個 key 落在同一格叫碰撞 collision：開放定址（線性探測）往下一格找，或用鏈結串列串起來',
  inputs: fld('keys', 'k', '23 42 5 15 33 74 12 61', { grow: 1 }) + fld('表格大小 m', 'm', '11', { w: 110 }) + fld('處理碰撞', 'c', 'lin', { sel: [['lin', '線性探測'], ['chain', '鏈結 chaining']] }),
  rand: f => f.k.value = randArr(8, 1, 99).join(' '),
  speed: 900,
  build(f) {
    const K = nums(F(f, 'k')), m = Math.max(2, Math.min(23, +F(f, 'm'))), ch = F(f, 'c') === 'chain', fr = []; let col = 0;
    const T = ch ? Array.from({ length: m }, () => []) : Array(m).fill(null);
    const draw = (hi, probe = []) => ch ? table(['位置', ...Array.from({ length: m }, (_, i) => i)], [['串列', ...T.map(b => b.join('<br>↓<br>') || '·')]], (r, j) => j - 1 === hi ? 'hl' : '', 'grid')
      : cells(T, i => i === hi ? 'ok' : probe.includes(i) ? 'bad' : T[i] === null ? 'dim' : '');
    fr.push({ html: draw(-1), msg: `空的雜湊表，m = ${m}` });
    for (const k of K) {
      const h = ((k % m) + m) % m;
      if (ch) { if (T[h].length) col++; T[h].push(k); fr.push({ html: draw(h), msg: `h(${k}) = ${k} mod ${m} = <b>${h}</b>${T[h].length > 1 ? '，碰撞！接在串列後面' : ''}`, stat: `碰撞 <b>${col}</b>` }); }
      else {
        let i = h; const probe = []; while (T[i] !== null && probe.length < m) { probe.push(i); i = (i + 1) % m; }
        if (probe.length >= m) { fr.push({ html: draw(-1), msg: '表滿了！' }); break; }
        if (probe.length) col++; T[i] = k;
        fr.push({ html: draw(i, probe), msg: `h(${k}) = ${k} mod ${m} = <b>${h}</b>${probe.length ? `，位置 ${probe.join('、')} 被占了，探測到 ${i}` : ''}`, stat: `碰撞 <b>${col}</b>` });
      }
    }
    fr.push({ ...fr[fr.length - 1], msg: `完成！負載因子 α = n/m = ${(K.length / m).toFixed(2)}。分布均勻時搜尋平均 Θ(1)，最差（全部撞在一起）Θ(n)` });
    return fr;
  }
});

// 選拔問題：找第 k 小
VC.select = el => Player(el, {
  title: '選拔問題：找第 k 小（用 partition）',
  desc: '跟快速排序一樣切一刀，但只往 k 所在的那一半繼續找，平均 Θ(n)',
  inputs: fld('陣列', 'a', '40 41 19 81 41 25 56 21 61 49', { grow: 1 }) + fld('k', 'k', '5', { w: 80 }),
  rand: f => { f.a.value = randArr(10).join(' '); f.k.value = 1 + Math.floor(Math.random() * 10); },
  build(f) {
    const S = nums(F(f, 'a')), k = Math.round(+F(f, 'k')), fr = []; let cmp = 0;
    if (k < 1 || k > S.length) throw Error('k 要在 1 ~ n');
    let lo = 0, hi = S.length - 1;
    while (true) {
      const pv = S[lo]; let j = lo;
      for (let i = lo + 1; i <= hi; i++) { cmp++; if (S[i] < pv) { j++; [S[i], S[j]] = [S[j], S[i]]; } }
      [S[lo], S[j]] = [S[j], S[lo]];
      const where = k - 1 === j ? '剛好就是' : k - 1 < j ? '在左邊' : '在右邊';
      fr.push({ html: bars(S, i => i === j ? 'hl' : i >= lo && i <= hi ? 'blue' : 'dim2'), msg: `範圍 [${lo}..${hi}] 用 pivot ${pv} 分割，pivot 定位在 ${j}（第 ${j + 1} 小）→ 第 ${k} 小${where}`, stat: `比較 <b>${cmp}</b>` });
      if (k - 1 === j) break; if (k - 1 < j) hi = j - 1; else lo = j + 1;
    }
    fr.push({ html: bars(S, i => i === k - 1 ? 'ok' : 'dim2'), msg: `第 ${k} 小 = <b>${S[k - 1]}</b>。平均 Θ(n)；用「中位數的中位數」選 pivot 可以保證最差也是 Θ(n)`, stat: `比較 <b>${cmp}</b>` });
    return fr;
  }
});

// 講義 Quiz：輸油管
VC.pipeline = el => Widget(el, {
  title: '講義 Quiz：Professor Olay 的輸油管',
  desc: '東西向主管線 y = 多少時，所有油井南北向支管的總長度最小？拖動滑桿試試',
  live: 1,
  inputs: fld('油井 (x,y)', 'w', '1,7 2,2 4,9 5,4 7,1 8,6 10,3', { grow: 1, im: 'text' }) + `<label class="fld grow">主管線 y = <b class="yv">4</b><input type="range" name="y" min="0" max="10" step="0.5" value="4"></label>`,
  run(f, el) {
    const P = F(f, 'w').trim().split(/\s+/).map(t => nums(t)).filter(p => p.length === 2), y0 = +F(f, 'y');
    $('.yv', el).textContent = y0;
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]).sort((a, b) => a - b), W = 520, H = 260, mxX = Math.max(...xs, 1), mxY = Math.max(...ys, 10);
    f.elements.y.max = mxY;
    const X = x => 30 + (W - 60) * x / mxX, Y = y => H - 25 - (H - 45) * y / mxY;
    const tot = y => P.reduce((a, p) => a + Math.abs(p[1] - y), 0), med = ys[Math.floor((ys.length - 1) / 2)], med2 = ys[Math.floor(ys.length / 2)];
    const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}"><line x1="10" x2="${W - 10}" y1="${Y(y0)}" y2="${Y(y0)}" stroke="var(--peach)" stroke-width="4"/>
      ${P.map(p => `<line x1="${X(p[0])}" x2="${X(p[0])}" y1="${Y(p[1])}" y2="${Y(y0)}" stroke="var(--blue)" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="var(--bg)" stroke="#fff" stroke-width="2"/>`).join('')}
      <text x="${W - 12}" y="${Y(y0) - 8}" fill="var(--peach)" font-size="12" text-anchor="end">main pipeline</text></svg>`;
    const best = tot(med);
    return { html: `<div class="scroll">${svg}</div>`, msg: `目前支管總長 = <b>${tot(y0)}</b>（最小可以到 ${best}）。${Math.abs(tot(y0) - best) < 1e-9 ? '✅ 你找到了！' : ''}<br>答案：主管線放在所有 y 座標的<b>中位數</b>${med !== med2 ? `（偶數個時 ${med} ~ ${med2} 之間都可以）` : `（= ${med}）`}；用選拔演算法找中位數只要 <b>Θ(n)</b>，x 座標完全不重要` };
  }
});

// TSP 近似
VC.tspapprox = el => Widget(el, {
  title: 'TSP：最佳解 vs 近似解',
  desc: '最近鄰居法（貪婪）和 MST 前序走訪法（三角不等式下保證 ≤ 2 倍最佳）。n ≤ 8 時用暴力法算最佳',
  inputs: fld('城市數 n', 'n', '7', { w: 100 }) + '<button class="btn" type="button" data-new>換一組城市</button>',
  run(f, el) {
    if (!el._pts || el._n !== +F(f, 'n')) { el._n = Math.max(3, Math.min(12, +F(f, 'n'))); el._pts = Array.from({ length: el._n }, () => [30 + Math.random() * 460, 25 + Math.random() * 210]); }
    if (!el._bound) { el._bound = 1; el.querySelector('[data-new]').addEventListener('click', () => { el._pts = null; el.querySelector('form').requestSubmit(); }); }
    const P = el._pts, n = P.length, d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]), len = t => t.reduce((s, v, i) => s + d(v, t[(i + 1) % t.length]), 0);
    const nn = [0], used = new Set([0]); while (nn.length < n) { const c = nn[nn.length - 1]; let b = -1; for (let j = 0; j < n; j++) if (!used.has(j) && (b < 0 || d(c, j) < d(c, b))) b = j; nn.push(b); used.add(b); }
    const inT = [0], par = Array(n).fill(-1), kids = Array.from({ length: n }, () => []), key = P.map((_, j) => d(0, j)); par.fill(0); const vis = new Set([0]);
    while (vis.size < n) { let b = -1; for (let j = 0; j < n; j++) if (!vis.has(j) && (b < 0 || key[j] < key[b])) b = j; vis.add(b); kids[par[b]].push(b); for (let j = 0; j < n; j++) if (!vis.has(j) && d(b, j) < key[j]) { key[j] = d(b, j); par[j] = b; } }
    const pre = []; (function go(v) { pre.push(v); kids[v].forEach(go); })(0);
    let opt = null; if (n <= 8) { const rest = Array.from({ length: n - 1 }, (_, i) => i + 1); let best = INF; const perm = (a, k) => { if (k === a.length) { const t = [0, ...a], L = len(t); if (L < best) { best = L; opt = t; } return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; perm(rest, 0); }
    const tour = (t, col, dash) => `<path d="${t.map((v, i) => `${i ? 'L' : 'M'}${P[v][0].toFixed(1)} ${P[v][1].toFixed(1)}`).join('')}Z" fill="none" stroke="${col}" stroke-width="2.5" ${dash ? 'stroke-dasharray="6 5"' : ''} opacity=".9"/>`;
    const svg = `<svg viewBox="0 0 520 260" width="520">${opt ? tour(opt, 'var(--ok)') : ''}${tour(nn, 'var(--peach)', 1)}${tour(pre, 'var(--lilac)', 1)}${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="var(--bg)" stroke="#fff" stroke-width="2"/><text x="${p[0]}" y="${p[1] + 4}" fill="#fff" font-size="10" text-anchor="middle">${i + 1}</text>`).join('')}</svg>`;
    return { html: `<div class="scroll">${svg}</div>` + table(['方法', '長度', '是最佳的幾倍'], [[`<span style="color:var(--ok)">最佳（暴力 ${n - 1}! 種）</span>`, opt ? len(opt).toFixed(1) : 'n > 8 不算', opt ? '1.00' : '—'], ['<span style="color:var(--peach)">最近鄰居</span>', len(nn).toFixed(1), opt ? (len(nn) / len(opt)).toFixed(2) : '—'], ['<span style="color:var(--lilac)">MST 前序</span>', len(pre).toFixed(1), opt ? (len(pre) / len(opt)).toFixed(2) : '—']]), msg: 'TSP 是 NP-hard，目前沒有多項式時間的精確解法，所以實務上常用近似演算法換取速度' };
  }
});

// 裝箱問題
VC.binpack = el => Player(el, {
  title: '裝箱問題 Bin-Packing',
  desc: '箱子容量 1（這裡用 10 表示），物品照順序放。FFD = 先由大到小排序再 First Fit，保證 ≤ 11/9·OPT + 1',
  inputs: fld('物品大小（1~10）', 'a', '5 7 5 2 4 2 5 1 6', { grow: 1 }) + fld('方法', 'm', 'ffd', { sel: [['nf', 'Next Fit'], ['ff', 'First Fit'], ['ffd', 'First Fit Decreasing']] }),
  rand: f => f.a.value = randArr(10, 1, 8).join(' '),
  speed: 700,
  build(f) {
    let a = nums(F(f, 'a')).map(x => Math.max(1, Math.min(10, Math.round(x)))); const m = F(f, 'm'), fr = [], B = [];
    if (m === 'ffd') a.sort((x, y) => y - x);
    const pal = ['#fec483', '#8ec5ff', '#8fd6a6', '#c9b3ff', '#ff8b8b', '#f5e08a'];
    const draw = hi => `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:6px 0">${B.map((b, k) => `<div style="width:52px;text-align:center"><div style="height:200px;border:1px solid ${k === hi ? 'var(--peach)' : 'var(--line)'};display:flex;flex-direction:column-reverse">${b.map((x, j) => `<div style="height:${x * 20}px;background:${pal[(k + j) % 6]}33;border-top:1px solid ${pal[(k + j) % 6]};font:600 12px var(--mono);display:flex;align-items:center;justify-content:center">${x}</div>`).join('')}</div><small style="color:var(--muted)">箱 ${k + 1}</small></div>`).join('')}</div>`;
    const sum = b => b.reduce((s, x) => s + x, 0);
    fr.push({ html: draw(-1), msg: `物品順序：${a.join(', ')}${m === 'ffd' ? '（已由大到小排序）' : ''}` });
    for (const x of a) {
      let k = -1;
      if (m === 'nf') { if (B.length && sum(B[B.length - 1]) + x <= 10) k = B.length - 1; }
      else k = B.findIndex(b => sum(b) + x <= 10);
      if (k < 0) { B.push([]); k = B.length - 1; }
      B[k].push(x);
      fr.push({ html: draw(k), msg: `大小 ${x} 放進箱 ${k + 1}${B[k].length === 1 ? '（開新箱子）' : ''}`, stat: `箱子數 <b>${B.length}</b>` });
    }
    const lb = Math.ceil(a.reduce((s, x) => s + x, 0) / 10);
    fr.push({ ...fr[fr.length - 1], msg: `用了 <b>${B.length}</b> 個箱子；理論下限 ⌈總和/容量⌉ = ${lb}。裝箱是 NP-hard，所以用貪婪近似` });
    return fr;
  }
});

// 最大流 Ford-Fulkerson（BFS 找增廣路徑 = Edmonds-Karp）
const FLOWPOS = { s: [50, 150], v1: [180, 60], v2: [180, 240], v3: [370, 60], v4: [370, 240], t: [505, 150] };
VC.maxflow = el => Player(el, {
  title: 'Ford-Fulkerson：最大流',
  desc: '在剩餘圖 residual graph 找一條 s → t 的增廣路徑，瓶頸容量是多少就推多少流，直到找不到路徑。邊上寫 flow/capacity',
  inputs: fld('有向邊（起 終 容量）', 'g', 's v1 16\ns v2 13\nv2 v1 4\nv1 v3 12\nv3 v2 9\nv2 v4 14\nv4 v3 7\nv3 t 20\nv4 t 4', { area: 1, rows: 5 }),
  speed: 1100,
  build(f) {
    const G = mkGraph(F(f, 'g'), FLOWPOS); if (!G.ids.includes('s') || !G.ids.includes('t')) throw Error('需要有 s 和 t');
    const fl = G.E.map(() => 0), fr = []; let total = 0;
    const pic = (path, note) => fr.push({ html: `<div class="scroll">${graph({ W: 560, H: 300, mk: 'f', nodes: G.nodes.map(n => ({ ...n, cls: n.id === 's' || n.id === 't' ? 'blue' : '' })), edges: G.E.map((e, k) => ({ u: e.u, v: e.v, dir: 1, w: `${fl[k]}/${e.w}`, cls: path?.some(p => p.k === k) ? 'hl' : fl[k] === e.w ? 'ok' : '' })) })}</div>`, msg: note, stat: `目前流量 v(f) = <b>${total}</b>` });
    pic(null, '一開始所有邊的 flow = 0');
    for (let it = 0; it < 50; it++) {
      const prev = { s: null }, Q = ['s'];
      while (Q.length && !prev.t) { const u = Q.shift(); G.E.forEach((e, k) => { if (e.u === u && fl[k] < e.w && !(e.v in prev)) { prev[e.v] = { k, fw: 1, from: u }; Q.push(e.v); } if (e.v === u && fl[k] > 0 && !(e.u in prev)) { prev[e.u] = { k, fw: 0, from: u }; Q.push(e.u); } }); }
      if (!prev.t) break;
      const path = []; for (let v = 't'; v !== 's'; v = prev[v].from) path.unshift({ ...prev[v], to: v });
      const b = Math.min(...path.map(p => p.fw ? G.E[p.k].w - fl[p.k] : fl[p.k]));
      const desc = 's' + path.map(p => (p.fw ? ' → ' : ' ⇠ ') + p.to).join('');
      pic(path, `找到增廣路徑 <b>${desc}</b>，殘餘容量 ${path.map(p => p.fw ? G.E[p.k].w - fl[p.k] : fl[p.k]).join(', ')}，瓶頸 = <b>${b}</b>${path.some(p => !p.fw) ? '<br>⇠ 是走反向邊（backward edge），等於把之前的流退回去' : ''}`);
      path.forEach(p => fl[p.k] += p.fw ? b : -b); total += b;
      pic(null, `沿路徑推 ${b} 單位的流`);
    }
    fr.push({ ...fr[fr.length - 1], msg: `剩餘圖找不到 s → t 的路徑了，最大流 = <b>${total}</b>（= 最小割容量，max-flow min-cut）。整數容量時 Ford-Fulkerson 是 O(m·C)，用 BFS 找路徑是 O(n·m²)` });
    return fr;
  }
});

// 二分圖最大匹配
VC.matching = el => Player(el, {
  title: '二分圖最大匹配 Maximum Bipartite Matching',
  desc: '每個左邊的點試著找增廣路徑：右邊的點沒人配就直接配，有人配就問看看他能不能換一個',
  inputs: fld('邊（左 右）', 'g', 'A 1\nA 2\nB 1\nC 2\nC 3\nD 3\nD 4', { area: 1, rows: 4 }),
  build(f) {
    const E = parseEdges(F(f, 'g')), L = [...new Set(E.map(e => e.u))], R = [...new Set(E.map(e => e.v))], mt = {}, fr = [];
    const nodes = [...L.map((id, i) => ({ id: 'L' + id, label: id, x: 130, y: 40 + i * (220 / Math.max(1, L.length - 1 || 1)) })), ...R.map((id, i) => ({ id: 'R' + id, label: id, x: 400, y: 40 + i * (220 / Math.max(1, R.length - 1 || 1)) }))];
    const pic = (hiE, note) => fr.push({ html: `<div class="scroll">${graph({ W: 530, H: 290, nodes: nodes.map(n => ({ ...n, cls: n.id[0] === 'L' ? (Object.values(mt).includes(n.label) ? 'ok' : '') : (mt[n.label] ? 'ok' : '') })), edges: E.map(e => ({ u: 'L' + e.u, v: 'R' + e.v, cls: hiE?.some(h => h[0] === e.u && h[1] === e.v) ? 'hl' : mt[e.v] === e.u ? 'ok' : 'dim' })) })}</div>`, msg: note, stat: `匹配數 <b>${Object.keys(mt).length}</b>` });
    pic(null, '綠線是目前的配對');
    for (const u of L) {
      const seen = new Set(), trail = [];
      const aug = x => { for (const e of E.filter(e => e.u === x)) { if (seen.has(e.v)) continue; seen.add(e.v); trail.push([x, e.v]); if (!mt[e.v] || aug(mt[e.v])) { mt[e.v] = x; return true; } } return false; };
      const ok = aug(u);
      pic(trail, ok ? `幫 ${u} 找到增廣路徑：${trail.map(t => t.join('–')).join('、')}，配對數 +1` : `${u} 找不到增廣路徑，這輪配不到`);
    }
    pic(null, `最大匹配 = <b>${Object.keys(mt).length}</b>：${Object.entries(mt).map(([r, l]) => `${l}–${r}`).join('、')}。也可以加 s、t 變成最大流問題（每條邊容量 1）`);
    return fr;
  }
});
