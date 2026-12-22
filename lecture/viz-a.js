// Ch0 ~ Ch2 的互動：桶子排序、搜尋、費氏數列、成長速度、big O、合併排序、快速排序、大整數乘法
const V = App.viz;

// Ch0 桶子排序：成績依十位數分桶
V.bucket = el => Player(el, {
  title: '桶子排序法 bucket sort：登記成績',
  desc: '0~100 分依十位數丟進 11 個桶子，再依序倒出來，桶內用插入排序',
  inputs: fld('成績（用空白或逗號分開）', 'a', '78 45 92 13 67 70 88 45 100 3 59', { grow: 1 }),
  rand: f => f.a.value = randArr(11, 0, 100).join(' '),
  build(f) {
    const a = nums(F(f, 'a')).map(v => Math.max(0, Math.min(100, Math.round(v)))), B = Array.from({ length: 11 }, () => []), out = [];
    const fr = [];
    const draw = (hi, done) => `${cells(a, i => i === hi ? 'hl' : (i < hi || done ? 'dim' : ''))}<div class="scroll">${table(null, [B.map((b, k) => `<b style="color:var(--muted)">${k * 10}~${k === 10 ? 100 : k * 10 + 9}</b><br>${b.join('<br>') || '·'}`)], () => '', 'grid')}</div>${out.length ? `<div class="rowlab">結果</div>${cells(out, () => 'ok')}` : ''}`;
    fr.push({ html: draw(-1), msg: `共 ${a.length} 個成績，準備分到 11 個桶子` });
    a.forEach((v, i) => { const k = Math.floor(v / 10); B[k].push(v); B[k].sort((x, y) => x - y); fr.push({ html: draw(i), msg: `<b>${v}</b> 的十位數是 ${k}，放進第 ${k} 號桶子（桶內保持由小到大）` }); });
    B.forEach((b, k) => { if (b.length) { out.push(...b); fr.push({ html: draw(a.length, 1), msg: `把第 ${k} 號桶子倒出來：${b.join(', ')}` }); } });
    fr.push({ html: draw(a.length, 1), msg: `完成！每個數字只看一次就知道去哪個桶，資料分布平均時大約 <b>Θ(n)</b>` });
    return fr;
  }
});

// Ch1 循序搜尋 vs 二元搜尋
V.search = el => Player(el, {
  title: '循序搜尋 vs 二元搜尋',
  desc: '二元搜尋只能用在已排序的陣列，輸入沒排序的話會先幫你排好',
  inputs: fld('陣列', 'a', '6 33 39 41 52 55 69 77 78 81', { grow: 1 }) + fld('要找的 key', 'x', '78', { w: 110 }) +
    fld('方法', 'm', 'bin', { sel: [['bin', '二元搜尋'], ['seq', '循序搜尋']] }),
  rand: f => { const a = randArr(12, 1, 99).sort((x, y) => x - y); f.a.value = a.join(' '); f.x.value = Math.random() < .75 ? sample(a) : 50; },
  build(f) {
    let a = nums(F(f, 'a')); const x = +F(f, 'x'), m = F(f, 'm'), fr = [];
    if (m === 'seq') {
      for (let i = 0; i < a.length; i++) {
        const hit = a[i] === x;
        fr.push({ html: cells(a, j => j === i ? (hit ? 'ok' : 'hl') : j < i ? 'dim' : ''), msg: `比較 S[${i}] = ${a[i]} ${hit ? '=' : '≠'} ${x}${hit ? '，<b>找到了！</b>' : ''}`, stat: `比較次數 <b>${i + 1}</b>` });
        if (hit) return fr;
      }
      fr.push({ html: cells(a, () => 'dim'), msg: `整個陣列都比完了，${x} 不在裡面。最差情況 W(n) = n = <b>${a.length}</b>`, stat: `比較次數 <b>${a.length}</b>` });
      return fr;
    }
    const sorted = [...a].sort((p, q) => p - q), was = sorted.join() !== a.join(); a = sorted;
    let l = 0, r = a.length - 1, c = 0;
    if (was) fr.push({ html: cells(a), msg: '輸入沒有排序，先排成非遞減順序' });
    while (l <= r) {
      const mid = Math.floor((l + r) / 2); c++;
      const cls = j => j === mid ? (a[mid] === x ? 'ok' : 'hl') : (j < l || j > r ? 'dim' : 'blue');
      const tag = `<br><span class="mono">l = ${l}, r = ${r}, m = ⌊(${l}+${r})/2⌋ = ${mid}</span>`;
      if (a[mid] === x) { fr.push({ html: cells(a, cls), msg: `${x} = a[${mid}]，<b>搜尋成功</b>${tag}`, stat: `比較次數 <b>${c}</b>` }); return fr; }
      fr.push({ html: cells(a, cls), msg: `${x} ${x > a[mid] ? '>' : '<'} a[${mid}] = ${a[mid]}，往<b>${x > a[mid] ? '右' : '左'}</b>半邊找${tag}`, stat: `比較次數 <b>${c}</b>` });
      if (x > a[mid]) l = mid + 1; else r = mid - 1;
    }
    fr.push({ html: cells(a, () => 'dim'), msg: `l > r，範圍空了，${x} 不在陣列中。最多比較 ⌊lg n⌋ + 1 = <b>${Math.floor(Math.log2(a.length)) + 1}</b> 次`, stat: `比較次數 <b>${c}</b>` });
    return fr;
  }
});

// Ch1 費氏數列：遞迴樹 vs DP
V.fib = el => Player(el, {
  title: '費氏數列：遞迴（演算法 1.6）vs 迭代（演算法 1.7）',
  desc: '遞迴版會一直重算一樣的東西；迭代版把算過的存進陣列，只要算 n+1 項',
  inputs: fld('n（0~7）', 'n', '5', { w: 110 }) + fld('方法', 'm', 'rec', { sel: [['rec', '遞迴樹'], ['dp', '陣列 DP']] }),
  build(f) {
    const n = Math.max(0, Math.min(7, Math.round(+F(f, 'n')))), fr = [];
    if (F(f, 'm') === 'dp') {
      const a = Array(n + 1).fill(null);
      for (let i = 0; i <= n; i++) { a[i] = i < 2 ? i : a[i - 1] + a[i - 2]; fr.push({ html: cells(a, j => j === i ? 'hl' : j < i ? 'ok' : ''), msg: i < 2 ? `f[${i}] = ${i}` : `f[${i}] = f[${i - 1}] + f[${i - 2}] = ${a[i - 1]} + ${a[i - 2]} = <b>${a[i]}</b>`, stat: `算了 <b>${i + 1}</b> 項` }); }
      fr.push({ html: cells(a, () => 'ok'), msg: `只算了 n + 1 = <b>${n + 1}</b> 項，時間 Θ(n)`, stat: `算了 <b>${n + 1}</b> 項` });
      return fr;
    }
    // 先建整棵樹，再照呼叫順序一個一個打開
    let order = [];
    const build = k => { const node = { k, label: `F(${k})`, l: null, r: null }; order.push(node); if (k >= 2) { node.l = build(k - 1); node.r = build(k - 2); } node.val = k < 2 ? k : node.l.val + node.r.val; return node; };
    const root = build(n), seen = {};
    const clone = (nd, upto) => { if (!nd || order.indexOf(nd) > upto) return null; const c = { label: nd.label, _id: order.indexOf(nd), l: clone(nd.l, upto), r: clone(nd.r, upto) }; if (order.indexOf(nd) === upto) c.cls = 'hl'; else if (seen[nd.k] !== undefined && seen[nd.k] < order.indexOf(nd) && order.indexOf(nd) < upto) c.cls = 'bad'; return c; };
    order.forEach((nd, i) => {
      const dup = seen[nd.k] !== undefined; if (!dup) seen[nd.k] = i;
      fr.push({ html: `<div class="scroll">${treeSvg(clone(root, i), { r: 19, gap: 44 })}</div>`, msg: `呼叫 F(${nd.k})${dup ? ' — <b>又算一次了！</b>（紅色是重複計算）' : ''}`, stat: `呼叫次數 T(n) = <b>${i + 1}</b>` });
    });
    fr.push({ html: fr[fr.length - 1].html, msg: `F(${n}) = <b>${root.val}</b>，總共呼叫 <b>${order.length}</b> 次（定理 1.1：T(n) > 2<sup>n/2</sup> = ${(2 ** (n / 2)).toFixed(1)}）`, stat: `呼叫次數 <b>${order.length}</b>` });
    return fr;
  }
});

// 成長速度比較（Ch1 + 速查表共用）
V.growth = el => Widget(el, {
  title: '複雜度成長速度：假設每次基本運算 1 ns',
  desc: '拖動 n 看看各種複雜度要跑多久',
  live: 1,
  inputs: `<label class="fld grow">n = <b id="gn">20</b><input type="range" name="n" min="1" max="60" value="20"></label>`,
  run(f, el) {
    const n = +F(f, 'n'); $('#gn', el).textContent = n;
    const fact = k => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
    const rows = [['lg n', Math.log2(n)], ['n', n], ['n lg n', n * Math.log2(n)], ['n²', n * n], ['n³', n ** 3], ['2ⁿ', 2 ** n], ['n!', fact(n)]];
    const t = ns => ns < 1e3 ? ns.toFixed(ns < 10 ? 2 : 0) + ' ns' : ns < 1e6 ? (ns / 1e3).toFixed(1) + ' μs' : ns < 1e9 ? (ns / 1e6).toFixed(1) + ' ms' : ns < 60e9 ? (ns / 1e9).toFixed(1) + ' 秒' : ns < 3600e9 ? (ns / 60e9).toFixed(1) + ' 分鐘' : ns < 86400e9 * 365 ? (ns / 3600e9).toFixed(1) + ' 小時' : (ns / (86400e9 * 365)).toExponential(1) + ' 年';
    const mx = Math.log10(fact(60));
    return {
      html: `<div class="scroll"><table class="t"><tr><th>函數</th><th>次數</th><th>時間</th><th style="width:45%">log 刻度</th></tr>${rows.map(([nm, v], i) =>
        `<tr><th>${nm}</th><td class="mono">${v < 1e9 ? Math.round(v).toLocaleString() : v.toExponential(2)}</td><td class="${v > 3.15e16 ? 'hl' : ''}">${t(v)}</td><td style="text-align:left"><div style="height:10px;background:${i < 3 ? 'var(--ok)' : i < 5 ? 'var(--peach)' : 'var(--bad)'};width:${Math.max(1, 100 * Math.log10(Math.max(v, 1.0001)) / mx)}%"></div></td></tr>`).join('')}</table></div>`,
      msg: `Θ(lg n) &lt; Θ(n) &lt; Θ(n lg n) &lt; Θ(n²) &lt; Θ(n³) &lt; Θ(2ⁿ) &lt; Θ(n!)。課本說：要處理很大的輸入，演算法至少要 <b>Θ(n lg n)</b> 或更好`
    };
  }
});

// Ch1 big O 定義驗證：g(n) ≤ c·f(n) for n ≥ N
V.bigO = el => Widget(el, {
  title: 'big O / Ω / Θ 定義驗證器',
  desc: 'g(n) = a·n² + b·n + d，f(n) = n²。自己挑 c 和 N，看「n ≥ N 時 g(n) ≤ c·f(n)」是不是成立',
  inputs: fld('a', 'a', '1', { w: 70 }) + fld('b', 'b', '10', { w: 70 }) + fld('d', 'd', '0', { w: 70 }) + fld('c（上界）', 'c', '2', { w: 90 }) + fld('N', 'N', '10', { w: 80 }) +
    fld('檢查', 'k', 'O', { sel: [['O', 'big O 上界'], ['W', 'Ω 下界（用 c 當 d）']] }),
  run(f) {
    const a = +F(f, 'a'), b = +F(f, 'b'), d = +F(f, 'd'), c = +F(f, 'c'), N = Math.max(0, +F(f, 'N')), up = F(f, 'k') === 'O';
    const g = n => a * n * n + b * n + d, cf = n => c * n * n, M = Math.max(30, N + 15);
    const W = 560, H = 260, P = 34, ymax = Math.max(...Array.from({ length: M + 1 }, (_, n) => Math.max(g(n), cf(n)))) || 1;
    const X = n => P + (W - P - 10) * n / M, Y = v => H - P - (H - P - 14) * Math.max(0, v) / ymax;
    const path = fn => Array.from({ length: M + 1 }, (_, n) => `${n ? 'L' : 'M'}${X(n).toFixed(1)} ${Y(fn(n)).toFixed(1)}`).join('');
    let bad = -1; for (let n = N; n <= 1000; n++) if (up ? g(n) > cf(n) : g(n) < cf(n)) { bad = n; break; }
    const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}"><rect x="${X(N)}" y="10" width="${W - 10 - X(N)}" height="${H - P - 10}" fill="#7aa2f714"/>
      <line x1="${P}" y1="${H - P}" x2="${W - 10}" y2="${H - P}" stroke="#ffffff55"/><line x1="${P}" y1="10" x2="${P}" y2="${H - P}" stroke="#ffffff55"/>
      <line x1="${X(N)}" y1="10" x2="${X(N)}" y2="${H - P}" stroke="var(--peach)" stroke-dasharray="4 4"/><text x="${X(N)}" y="${H - 14}" fill="var(--peach)" font-size="12" text-anchor="middle">N=${N}</text>
      <path d="${path(g)}" fill="none" stroke="var(--blue)" stroke-width="2.5"/><path d="${path(cf)}" fill="none" stroke="var(--peach)" stroke-width="2.5"/>
      <text x="${W - 14}" y="${Y(g(M)) - 8}" fill="var(--blue)" font-size="12" text-anchor="end">g(n)</text><text x="${W - 14}" y="${Y(cf(M)) + 16}" fill="var(--peach)" font-size="12" text-anchor="end">${c}·n²</text>
      <text x="${P}" y="${H - 14}" fill="#ffffff88" font-size="11" text-anchor="middle">0</text><text x="${W - 10}" y="${H - 14}" fill="#ffffff88" font-size="11" text-anchor="end">${M}</text></svg>`;
    return {
      html: `<div class="scroll">${svg}</div>`,
      msg: bad < 0 ? `✅ 對所有 n ≥ ${N}，g(n) ${up ? '≤' : '≥'} ${c}·n² 都成立，所以 g(n) ∈ <b>${up ? 'O' : 'Ω'}(n²)</b>（c = ${c}, N = ${N} 是一組證據）`
        : `❌ n = ${bad} 時 g(n) = ${g(bad)} ${up ? '>' : '<'} ${c}·n² = ${cf(bad)}，這組 c、N 不行。${up ? '試著把 c 或 N 調大' : '試著把 c 調小'}${up && a === 0 ? '' : ''}${!up && a <= 0 ? '（a ≤ 0 時 g 不會在 Ω(n²)）' : ''}`
    };
  }
});

// Ch2 合併排序
V.mergesort = el => Player(el, {
  title: '合併排序法 Merge sort',
  desc: '先一直切到剩一個，再兩兩合併；合併時比較 U[i] 和 V[j]，小的先放',
  inputs: fld('陣列', 'a', '37 41 19 81 41 25 56 61 49', { grow: 1 }),
  rand: f => f.a.value = randArr(8 + Math.floor(Math.random() * 4)).join(' '),
  build(f) {
    const a = nums(F(f, 'a')); if (a.length > 24) throw Error('最多 24 個數字');
    const fr = [], S = [...a]; let cmp = 0;
    const view = (lo, hi, cls, note) => ({ html: bars(S, (i) => i >= lo && i <= hi ? cls(i) : 'dim2'), msg: note, stat: `比較次數 <b>${cmp}</b>` });
    const rec = (lo, hi, d) => {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      fr.push(view(lo, hi, i => i <= mid ? 'blue' : 'hl', `切：S[${lo}..${hi}] → 左 [${lo}..${mid}]、右 [${mid + 1}..${hi}]（深度 ${d}）`));
      rec(lo, mid, d + 1); rec(mid + 1, hi, d + 1);
      const U = S.slice(lo, mid + 1), Vv = S.slice(mid + 1, hi + 1); let i = 0, j = 0, k = lo; const before = cmp;
      while (i < U.length && j < Vv.length) { cmp++; S[k++] = U[i] <= Vv[j] ? U[i++] : Vv[j++]; }
      while (i < U.length) S[k++] = U[i++]; while (j < Vv.length) S[k++] = Vv[j++];
      fr.push(view(lo, hi, () => 'ok', `合：[${U.join(', ')}] + [${Vv.join(', ')}] → [${S.slice(lo, hi + 1).join(', ')}]，這次比較 ${cmp - before} 次（最差 h + m − 1 = ${U.length + Vv.length - 1}）`));
    };
    fr.push(view(0, a.length - 1, () => '', `原始陣列，n = ${a.length}`));
    rec(0, a.length - 1, 0);
    fr.push({ html: bars(S, () => 'ok'), msg: `排好了！W(n) = n lg n − (n − 1) ∈ <b>Θ(n lg n)</b>，需要額外 Θ(n) 空間`, stat: `比較次數 <b>${cmp}</b>` });
    return fr;
  }
});

// Ch2 快速排序（照投影片的左右指標分割）
V.quicksort = el => Player(el, {
  title: '快速排序法 Quick sort',
  desc: '第一個當樞紐 pivot，i 從左找比 pivot 大的、j 從右找 ≤ pivot 的，交換；i、j 交錯後 pivot 和 S[j] 交換',
  inputs: fld('陣列', 'a', '40 41 19 81 41 25 56 21 61 49', { grow: 1 }),
  rand: f => f.a.value = randArr(10).join(' '),
  legend: '<span><i style="border-color:var(--lilac);background:var(--lilac)"></i>pivot</span><span><i style="border-color:var(--peach);background:var(--peach)"></i>i / j 指到的</span><span><i style="border-color:var(--blue);background:var(--blue)"></i>這回合範圍</span><span><i style="border-color:var(--ok);background:var(--ok)"></i>已定位</span>',
  build(f) {
    const S = nums(F(f, 'a')); if (S.length > 24) throw Error('最多 24 個數字');
    const fr = [], fixed = new Set(); let cmp = 0, sw = 0;
    const view = (lo, hi, p, i, j, note) => fr.push({ html: bars(S, k => k === p ? 'pv' : (k === i || k === j) ? 'hl' : fixed.has(k) ? 'ok' : (k >= lo && k <= hi ? 'blue' : '')), msg: note, stat: `比較 <b>${cmp}</b>　交換 <b>${sw}</b>` });
    const qs = (lo, hi) => {
      if (lo > hi) return; if (lo === hi) { fixed.add(lo); view(lo, hi, -1, -1, -1, `S[${lo}] 只有一個，已經在正確位置`); return; }
      const pv = S[lo]; let i = lo + 1, j = hi;
      view(lo, hi, lo, -1, -1, `處理 S[${lo}..${hi}]，pivot = <b>${pv}</b>`);
      while (true) {
        while (i <= hi && (cmp++, S[i] <= pv)) i++;
        while (j > lo && (cmp++, S[j] > pv)) j--;
        if (i < j) { view(lo, hi, lo, i, j, `i 停在 S[${i}] = ${S[i]}（> ${pv}），j 停在 S[${j}] = ${S[j]}（≤ ${pv}），交換`); [S[i], S[j]] = [S[j], S[i]]; sw++; }
        else break;
      }
      view(lo, hi, lo, -1, j, `i、j 交錯了（i = ${i}, j = ${j}），把 pivot ${pv} 和 S[${j}] = ${S[j]} 交換`);
      [S[lo], S[j]] = [S[j], S[lo]]; if (lo !== j) sw++; fixed.add(j);
      view(lo, hi, -1, -1, -1, `${pv} 定位在 S[${j}]：左邊都 ≤ ${pv}，右邊都 > ${pv}`);
      qs(lo, j - 1); qs(j + 1, hi);
    };
    view(0, S.length - 1, -1, -1, -1, `原始陣列，n = ${S.length}`);
    qs(0, S.length - 1);
    fr.push({ html: bars(S, () => 'ok'), msg: `排好了！平均 A(n) ≈ 1.38 n lg n ∈ <b>Θ(n lg n)</b>，但已經排好的輸入會變最差 W(n) = n(n−1)/2 ∈ Θ(n²)`, stat: `比較 <b>${cmp}</b>　交換 <b>${sw}</b>` });
    return fr;
  }
});

// Ch2 Strassen 矩陣相乘（2×2 用 7 次乘法）
V.strassen = el => Widget(el, {
  title: 'Strassen 矩陣相乘：2×2 從 8 次乘法變 7 次',
  desc: 'A、B 各輸入 4 個數字，順序是 a11 a12 a21 a22（一列一列）。比較標準方法和 Strassen 算出來的 C 是不是一樣',
  inputs: fld('A（a11 a12 a21 a22）', 'a', '1 2 3 4', { w: 210, im: 'text' }) + fld('B（b11 b12 b21 b22）', 'b', '5 6 7 8', { w: 210, im: 'text' }),
  run(f) {
    const rd = k => { const a = F(f, k).trim().split(/[\s,]+/).map(Number); if (a.length !== 4 || a.some(isNaN)) throw new Error(`${k.toUpperCase()} 要剛好輸入 4 個數字`); return a; };
    const [a11, a12, a21, a22] = rd('a'), [b11, b12, b21, b22] = rd('b');
    const s = x => x < 0 ? `(${x})` : `${x}`;
    const pad = (M) => { const w = Math.max(...M.flat().map(x => String(x).length)); return M.map(r => '| ' + r.map(x => String(x).padStart(w)).join('  ') + ' |'); };
    const S = [[a11 * b11 + a12 * b21, a11 * b12 + a12 * b22], [a21 * b11 + a22 * b21, a21 * b12 + a22 * b22]];
    const m1 = (a11 + a22) * (b11 + b22), m2 = (a21 + a22) * b11, m3 = a11 * (b12 - b22), m4 = a22 * (b21 - b11),
          m5 = (a11 + a12) * b22, m6 = (a21 - a11) * (b11 + b12), m7 = (a12 - a22) * (b21 + b22);
    const C = [[m1 + m4 - m5 + m7, m3 + m5], [m2 + m4, m1 + m3 - m2 + m6]];
    const A = pad([[a11, a12], [a21, a22]]), B = pad([[b11, b12], [b21, b22]]), CS = pad(S);
    const ok = C.flat().every((x, i) => x === S.flat()[i]);
    const L = (n, f, sub, a, b) => `${n} = ${f}\n   = ${sub}\n   = ${s(a)} × ${s(b)} = <b>${a * b}</b>`;
    return {
      html: `<div class="formula">A = ${A[0]}    B = ${B[0]}
    ${A[1]}        ${B[1]}

<b>標準方法：每一格 2 次乘法，4 格共 8 次</b>
c11 = a11·b11 + a12·b21 = ${s(a11)}·${s(b11)} + ${s(a12)}·${s(b21)} = ${S[0][0]}
c12 = a11·b12 + a12·b22 = ${s(a11)}·${s(b12)} + ${s(a12)}·${s(b22)} = ${S[0][1]}
c21 = a21·b11 + a22·b21 = ${s(a21)}·${s(b11)} + ${s(a22)}·${s(b21)} = ${S[1][0]}
c22 = a21·b12 + a22·b22 = ${s(a21)}·${s(b12)} + ${s(a22)}·${s(b22)} = ${S[1][1]}

<b>Strassen：先算 7 個 m（每個只乘 1 次）</b>
${L('m1', '(a11 + a22)(b11 + b22)', `(${a11} + ${s(a22)})(${b11} + ${s(b22)})`, a11 + a22, b11 + b22)}
${L('m2', '(a21 + a22) b11', `(${a21} + ${s(a22)}) × ${s(b11)}`, a21 + a22, b11)}
${L('m3', 'a11 (b12 − b22)', `${s(a11)} × (${b12} − ${s(b22)})`, a11, b12 - b22)}
${L('m4', 'a22 (b21 − b11)', `${s(a22)} × (${b21} − ${s(b11)})`, a22, b21 - b11)}
${L('m5', '(a11 + a12) b22', `(${a11} + ${s(a12)}) × ${s(b22)}`, a11 + a12, b22)}
${L('m6', '(a21 − a11)(b11 + b12)', `(${a21} − ${s(a11)})(${b11} + ${s(b12)})`, a21 - a11, b11 + b12)}
${L('m7', '(a12 − a22)(b21 + b22)', `(${a12} − ${s(a22)})(${b21} + ${s(b22)})`, a12 - a22, b21 + b22)}

<b>再用加減法把 m 組合成 C（不用再乘）</b>
c11 = m1 + m4 − m5 + m7 = ${m1} + ${s(m4)} − ${s(m5)} + ${s(m7)} = ${C[0][0]} ${C[0][0] === S[0][0] ? '✓' : '✗'}
c12 = m3 + m5           = ${m3} + ${s(m5)} = ${C[0][1]} ${C[0][1] === S[0][1] ? '✓' : '✗'}
c21 = m2 + m4           = ${m2} + ${s(m4)} = ${C[1][0]} ${C[1][0] === S[1][0] ? '✓' : '✗'}
c22 = m1 + m3 − m2 + m6 = ${m1} + ${s(m3)} − ${s(m2)} + ${s(m6)} = ${C[1][1]} ${C[1][1] === S[1][1] ? '✓' : '✗'}

C = ${CS[0]}
    ${CS[1]}</div>`,
      msg: ok ? `✅ 四格都跟標準方法一樣。標準方法 <b>8 次乘法</b>、4 次加法；Strassen <b>7 次乘法</b>、18 次加減。少 1 次乘法看起來不多，但 n 很大時每一格都是 n/2 × n/2 的小矩陣，乘法 = 遞迴呼叫、加減法只要 Θ(n²)，所以 T(n) = 7T(n/2) + cn² → <b>Θ(n<sup>lg 7</sup>) ≈ Θ(n<sup>2.81</sup>)</b>，比 8 次的 Θ(n³) 快` : '❌ 結果不一樣，請檢查輸入'
    };
  }
});

// Ch2 大整數乘法（拆一半，3 次遞迴乘法）
V.bigint = el => Widget(el, {
  title: '大整數乘法：從 4 次乘法變 3 次',
  desc: 'u = x·10ᵐ + y，v = w·10ᵐ + z。r = (x + y)(w + z)，中間項 xz + yw = r − xw − yz',
  inputs: fld('u', 'u', '567832', { w: 160 }) + fld('v', 'v', '9423723', { w: 160 }),
  run(f) {
    const u = BigInt(F(f, 'u').replace(/\D/g, '') || '0'), v = BigInt(F(f, 'v').replace(/\D/g, '') || '0');
    const n = Math.max(u.toString().length, v.toString().length), m = Math.floor(n / 2), P = 10n ** BigInt(m);
    const x = u / P, y = u % P, w = v / P, z = v % P, xw = x * w, yz = y * z, r = (x + y) * (w + z), mid = r - xw - yz;
    return {
      html: `<div class="formula">n = ${n} 位，m = ⌊n/2⌋ = ${m}
u = ${x} × 10^${m} + ${y}     → x = ${x}, y = ${y}
v = ${w} × 10^${m} + ${z}     → w = ${w}, z = ${z}

x·w = ${xw}
y·z = ${yz}
r = (x+y)(w+z) = ${x + y} × ${w + z} = ${r}
xz + yw = r − xw − yz = ${mid}

u·v = xw × 10^${2 * m} + (r − xw − yz) × 10^${m} + yz
    = ${xw * P * P + mid * P + yz}</div>`,
      msg: `驗算：${u} × ${v} = <b>${u * v}</b> ${u * v === xw * P * P + mid * P + yz ? '✅' : '❌'}　只用了 3 次乘法 → W(n) ∈ Θ(n<sup>lg 3</sup>) ≈ Θ(n<sup>1.58</sup>)，比 4 次的 Θ(n²) 好`
    };
  }
});
