// 各章內容：重點、互動、測驗、相關題目、複雜度表
const ul = a => '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>';
const fm = s => `<div class="formula">${s}</div>`;
const Z = App.viz;

// ===== 複雜度速查表 =====
App.cheat = [
  ['1', '循序搜尋 Sequential Search', '1', '(n+1)/2', 'n', 'Θ(1)', 'x 不在陣列裡時要比 n 次'],
  ['1', '二元搜尋 Binary Search', '1', '≈ lg n', '⌊lg n⌋ + 1', 'Θ(1)', '陣列要先排好'],
  ['1', '陣列加總 Add Array Members', 'n', 'n', 'n', 'Θ(1)', 'every-case T(n) = n'],
  ['1', '矩陣相乘（標準）', 'n³', 'n³', 'n³', 'Θ(n²)', '基本運算是最內層的乘法'],
  ['1', '費氏數列 遞迴（1.6）', '> 2^(n/2)', '> 2^(n/2)', '> 2^(n/2)', 'Θ(n) 堆疊', '同一項一直重算'],
  ['1', '費氏數列 迭代（1.7）', 'n + 1', 'n + 1', 'n + 1', 'Θ(n)', '算過的存起來'],
  ['2', '二元搜尋（遞迴）', '1', '≈ lg n', 'lg n + 1', 'Θ(lg n) 堆疊', 'tail recursion，迭代版較快'],
  ['2', '合併排序 Mergesort', 'n lg n', 'n lg n', 'n lg n − (n−1)', 'Θ(n)', '合併最差 h + m − 1 次比較'],
  ['2', '快速排序 Quicksort', 'n lg n', '1.38 n lg n', 'n(n−1)/2', 'Θ(lg n) 堆疊', '已排序的輸入最差'],
  ['2', 'Strassen 矩陣相乘', 'n^2.81', 'n^2.81', 'n^2.81', 'Θ(n²)', '7 次乘法取代 8 次'],
  ['2', '大整數乘法（3 次乘法）', 'n^1.58', 'n^1.58', 'n^1.58', 'Θ(n)', 'W(n) ∈ Θ(n^lg 3)'],
  ['3', '二項式係數 DP（3.2）', 'nk', 'nk', 'nk', 'Θ(nk)', '遞迴版要 2·C(n,k) − 1 項'],
  ['3', 'Floyd 全點對最短路徑', 'n³', 'n³', 'n³', 'Θ(n²)', '三層迴圈'],
  ['3', 'Dijkstra（鄰接矩陣）', 'n²', 'n²', 'n²', 'Θ(n)', 'heap 版 Θ(m lg n)'],
  ['3', '連續矩陣相乘 DP', 'n³', 'n³', 'n³', 'Θ(n²)', '暴力法是指數時間'],
  ['3', '最佳二元搜尋樹 DP', 'n³', 'n³', 'n³', 'Θ(n²)', 'Knuth 優化可到 Θ(n²)'],
  ['3', 'TSP 動態規劃', 'n²·2ⁿ', 'n²·2ⁿ', 'n²·2ⁿ', 'Θ(n·2ⁿ)', '暴力法 (n−1)!'],
  ['3', '序列對齊 DP', 'mn', 'mn', 'mn', 'Θ(mn)', 'opt(i,j) 從後面往前算'],
  ['4', 'Prim 最小生成樹', 'n²', 'n²', 'n²', 'Θ(n)', '適合稠密圖'],
  ['4', 'Kruskal 最小生成樹', 'm lg m', 'm lg m', 'n² lg n', 'Θ(n + m)', '邊排序 + disjoint set，適合稀疏圖'],
  ['4', 'Dijkstra（貪婪）', 'n²', 'n²', 'n²', 'Θ(n)', '邊不能是負的'],
  ['4', '最小化系統時間排程', 'n lg n', 'n lg n', 'n lg n', 'Θ(n)', '照服務時間由小到大'],
  ['4', '有截止期限的排程', 'n²', 'n²', 'n²', 'Θ(n)', '照利潤由大到小加入'],
  ['4', '霍夫曼編碼', 'n lg n', 'n lg n', 'n lg n', 'Θ(n)', '用 priority queue（heap）'],
  ['4', 'Fractional 背包（貪婪）', 'n lg n', 'n lg n', 'n lg n', 'Θ(n)', '照 p/w 排序，保證最佳'],
  ['4', '0-1 背包（DP）', 'nW', 'nW', 'nW', 'Θ(nW)', '對 W 的位元數是指數 → pseudo-polynomial'],
  ['5', 'n 皇后（回溯）', '—', '用 Monte Carlo 估', '1 + n + n² + … + nⁿ', 'Θ(n)', '最差是整棵狀態空間樹'],
  ['5', 'Sum-of-Subsets（回溯）', '—', '—', '2^(n+1) − 1 個節點', 'Θ(n)', 'w 先排序才好剪枝'],
  ['5', 'm 著色（回溯）', '—', '—', 'm^(n+1) 等級', 'Θ(n)', '4 色定理：平面圖 4 色夠'],
  ['5', '漢米爾頓迴路（回溯）', '—', '—', '(n−1)! 等級', 'Θ(n)', ''],
  ['5', '0-1 背包（回溯）', '—', '—', '2^(n+1) − 1 個節點', 'Θ(n)', 'bound 用 fractional 估計'],
  ['6', '0-1 背包（分支界限）', '—', '通常比 BFS 少', '2ⁿ 等級', '佇列', 'best-first 先展開 bound 最大的'],
  ['6', 'TSP（分支界限）', '—', '—', '指數', '佇列', 'bound = 每列最小邊總和'],
  ['7', '插入排序 Insertion', 'n − 1', 'n²/4', 'n(n−1)/2', 'in-place', '穩定，資料快排好時很快'],
  ['7', '選擇排序 Selection', 'n(n−1)/2', 'n(n−1)/2', 'n(n−1)/2', 'in-place', '交換只有 n − 1 次'],
  ['7', '交換排序 Exchange', 'n(n−1)/2', 'n(n−1)/2', 'n(n−1)/2', 'in-place', '交換最差 n(n−1)/2'],
  ['7', '合併排序 Mergesort', 'n lg n', 'n lg n', 'n lg n', 'Θ(n)', '穩定'],
  ['7', '快速排序 Quicksort', 'n lg n', '1.38 n lg n', 'n²/2', 'Θ(lg n)', '平均最快'],
  ['7', '堆積排序 Heapsort', 'n lg n', '2n lg n', '2n lg n', 'in-place', '最差也 Θ(n lg n)'],
  ['7', '基數排序 Radix', 'dn', 'dn', 'dn', 'Θ(n)', '不用比較，所以不受下限限制'],
  ['7', '比較式排序的下限', '', '', 'Ω(n lg n)', '', '決策樹高度 ≥ ⌈lg n!⌉'],
  ['8', '搜尋的下限（比較式）', '', '', '⌊lg n⌋ + 1', '', '二元搜尋已經最佳'],
  ['8', '內插搜尋 Interpolation', '1', 'lg(lg n)', 'n', 'Θ(1)', '資料平均分布時很快'],
  ['8', '強健內插搜尋', '1', 'lg(lg n)', '(lg n)²', 'Θ(1)', '用 gap 避免退化'],
  ['8', '二元搜尋樹 BST', '1', '1.38 lg n', 'n', 'Θ(n)', '照順序插入會變成鏈'],
  ['8', 'AVL 樹 / B-tree / 2-3 tree', 'lg n', 'lg n', 'lg n', 'Θ(n)', '保持平衡'],
  ['8', '雜湊 Hashing', '1', '1（α 小時）', 'n', 'Θ(m)', 'α = n/m 負載因子'],
  ['8', '找最大值', 'n − 1', 'n − 1', 'n − 1', 'Θ(1)', '已是最佳'],
  ['8', '同時找最大和最小', '3n/2 − 2', '3n/2 − 2', '3n/2 − 2', 'Θ(1)', '兩兩一組先比'],
  ['8', '找次大值（錦標賽）', 'n + ⌈lg n⌉ − 2', '', 'n + ⌈lg n⌉ − 2', 'Θ(n)', '只看輸給冠軍的'],
  ['8', '找第 k 小（partition）', 'n', 'Θ(n)', 'n²/2', 'Θ(lg n)', ''],
  ['8', '找第 k 小（中位數的中位數）', 'n', 'Θ(n)', 'Θ(n)', 'Θ(lg n)', '每 5 個一組'],
  ['9', 'TSP 近似（MST 前序）', 'n²', 'n²', 'n²', 'Θ(n)', '三角不等式下 ≤ 2·OPT'],
  ['9', '裝箱 FFD', 'n lg n', 'n lg n', 'n²', 'Θ(n)', '≤ 11/9·OPT + 1（課本用 ≤ 1.5·OPT 的分析）'],
  ['9', 'CNF-Satisfiability', '', '', '2ⁿ（目前）', '', '第一個被證明的 NP-complete 問題'],
  ['X', 'Ford-Fulkerson 最大流', '', '', 'O(m·C)', 'Θ(n + m)', 'C = 最大流量值'],
  ['X', 'Edmonds-Karp（BFS 增廣）', '', '', 'O(n·m²)', 'Θ(n + m)', ''],
  ['X', '二分圖最大匹配', '', '', 'O(n·m)', 'Θ(n + m)', '轉成容量 1 的最大流'],
].map(([ch, n, b, a, w, s, note]) => ({ ch, n, b, a, w, s, note }));

// ===== 課程頁 =====
App.syllabusPage = m => {
  const wk = [[1, '09/09', 'Chapter 0~2', ''], [2, '09/16', 'Chapter 2~3', ''], [3, '09/23', 'Chapter 3~4', '上機考試'], [4, '09/30', 'Chapter 4~5', ''], [5, '10/07', 'Chapter 5', ''], [6, '10/14', 'Chapter 5~6', '上機考試'], [7, '10/21', 'Chapter 6', ''], [8, '10/28', 'Midterm Exam', '紙筆考試'], [9, '11/04', 'Chapter 7', '上機考試'], [10, '11/11', 'Chapter 7~8', ''], [11, '11/18', 'Chapter 8', ''], [12, '11/25', 'Chapter 9', '上機考試'], [13, '12/02', 'Chapter 9', ''], [14, '12/09', 'Selected Topics', ''], [15, '12/16', 'Selected Topics', '上機考試'], [16, '12/23', 'Final Exam', '紙筆考試'], [17, '12/30', 'Algorithm Games', ''], [18, '01/06', 'Algorithm Games', '']];
  const now = new Date(); const md = d => { const [a, b] = d.split('/').map(Number); return new Date(a < 6 ? 2027 : 2026, a - 1, b); };
  m.innerHTML = `<div class="pills"><span class="pill acc">Syllabus</span></div>
  <h1>課程資訊</h1><p class="sub">2026 Fall 演算法，李佳衛老師（cwlee@utaipei.edu.tw）</p>
  <div class="notes">
    <div class="card"><h3>教學目標</h3>${ul(['瞭解演算法的基礎知識', '設計演算法解決資訊工程各領域的問題', '證明演算法正確性、用數學分析時間複雜度', '認識各種重要的演算法'])}</div>
    <div class="card"><h3>評量方式（最高 99 分）</h3>${ul(['期中考 <b>20%</b>（10/28）', '期末考 <b>25%</b>（12/23）', '上機考 <b>45%</b>（09/23、10/14、11/04、11/25、12/16）', '課堂參與 <b>10%</b>（課堂作業、課堂測驗）'])}<p>紙筆考 09:30~11:30（120 分鐘）、上機考 11:20~12:30（70 分鐘）</p></div>
    <div class="card"><h3>課本</h3>${ul(['<b>Foundations of Algorithms</b> 5th ed., Neapolitan', '演算法（第五版）—使用 C++ 虛擬碼，蔡宗翰 譯，碁峰', '參考：Computer Algorithms（Horowitz, Sahni）、Introduction to Algorithms（CLRS）'])}</div>
    <div class="card"><h3>Office Hours ／ 助教</h3>${ul(['老師：週二 09:10~12:00、15:10~17:00，週四 14:10~16:00', '研究室：中正堂三樓；實驗室 G505', '助教 傅景揚：週二 13:10~15:00，G508 或 G505', '不接受 LINE、FB 問問題，請用 e-mail'])}<p>作業僅供練習，不需繳交</p></div>
    <div class="card wide"><h3>課程進度</h3>${table(['週', '日期', '進度', '考試'], wk.map(r => [r[0], r[1], r[2], r[3]]), (i) => { const d = md(wk[i][1]); return d < new Date(now.getFullYear(), now.getMonth(), now.getDate()) ? 'dim' : (wk[i][3] ? 'hl' : ''); })}<p class="note-src">灰色是已經過去的週次，橘色是還沒到的考試</p></div>
  </div>
  <div class="pager"><a class="btn" href="#home">← 總覽</a><a class="btn" href="#ch0">0. 通俗演算法 →</a></div>`;
};

// ===== Chapter 0 =====
App.add({
  id: 'ch0', num: '0', short: '通俗演算法', en: 'Algorithms in Daily Life', title: '通俗演算法',
  sum: '什麼是演算法、生活中哪裡用得到。先認識幾個名字，後面每一章都會再遇到',
  tags: ['演算法定義', '桶子排序', '生活應用'],
  notes: [
    { t: '什麼是演算法<span class="en">What Is an Algorithm</span>', h: ul(['韋氏辭典：在<b>有限步驟</b>內解決數學問題的程序<span class="en">procedure</span>', '計算機科學：計算的具體步驟，用在計算、資料處理、自動推理', '簡單說：解決某個問題的一組<b>有限</b>運算規則，有明確的輸入<span class="en">input</span>和輸出<span class="en">output</span>', '可以用文字、流程圖<span class="en">flowchart</span>或虛擬碼<span class="en">pseudocode</span>表示']) },
    { t: '為什麼要學', h: ul(['節省<b>時間</b>、<b>空間</b>或<b>成本</b>', '提升生活品質：導航（Dijkstra）、搜尋引擎（字串比對）']) },
    { t: '生活中的演算法：到書局買書', h: ul(['未整理的購書清單 → 看到就拿：<b>貪婪演算法<span class="en">greedy algorithm</span></b>', '先依類別整理清單：<b>桶子排序 bucket sort</b>', '走最短路線逛完書局：<b>旅行推銷員問題 TSP</b>', '書籍打包宅配：<b>裝箱問題<span class="en">bin packing problem</span></b>（First Fit、動態規劃<span class="en">dynamic programming</span>）', '發票對獎：<b>搜尋演算法<span class="en">searching algorithm</span></b>；登記成績：桶子排序']) },
    { t: '最常用的：排序演算法', h: ul(['依身高排座位、成績排名', '氣泡<span class="en">bubble</span>、插入<span class="en">insertion</span>、選擇<span class="en">selection</span>、交換<span class="en">exchange</span>（Θ(n²) 家族）', '合併<span class="en">merge</span>、快速<span class="en">quick</span>、堆積<span class="en">heap</span>（Θ(n lg n) 家族）', '計數<span class="en">counting</span>、基數<span class="en">radix</span>、桶子（不用比較的排序）']) + '<p class="note-src">這些在 Ch 2、Ch 7 會詳細分析</p>' },
  ],
  viz: [Z.bucket],
  quiz: [
    { q: '下列哪一個<b>不是</b>演算法必須具備的性質？', opts: ['有限性：一定會在有限步驟內結束', '明確性：每個步驟都沒有歧義', '一定要用 C++ 寫', '正確性：輸出要是問題的解'], a: 2, ex: '演算法可以用文字、流程圖、虛擬碼描述，跟程式語言無關' },
    { q: '把 0~100 的成績照十位數分到 11 個桶子再倒出來，這是哪種排序？', opts: ['桶子排序', '快速排序', '合併排序', '選擇排序'], a: 0, ex: '這就是投影片「登記成績」的桶子排序，資料分布平均時接近線性時間' },
    { q: '導航系統要找「時間最少、距離最短」的路線，投影片提到的是哪個演算法？', opts: ['Kruskal', 'Dijkstra', 'Huffman', 'Strassen'], a: 1, ex: 'Dijkstra 解單一起點最短路徑，Ch 3、Ch 4 都會講' },
    { q: '業務員要拜訪每座城市一次再回家、總路程最短，是哪個問題？', opts: ['裝箱問題', '背包問題', '旅行推銷員問題 TSP', '排程問題'], a: 2, ex: 'TSP 在 Ch 3（DP）、Ch 6（分支界限）、Ch 9（NP-hard、近似）都會出現' },
  ],
  links: [],
});

// ===== Chapter 1 =====
App.add({
  id: 'ch1', num: '1', short: '效率與分析', en: 'Efficiency, Analysis, and Order', title: 'Algorithms: Efficiency, Analysis, and Order',
  sum: '用「基本運算做了幾次」來衡量演算法，再用 O、Ω、Θ 把複雜度函數分類',
  tags: ['循序搜尋', '二元搜尋', '費氏數列', 'big O', 'Θ', '時間複雜度'],
  notes: [
    { t: '問題、實例、解<span class="en">Problem, Instance, Solution</span>', h: ul(['<b>problem</b>：要回答的問題，例如「x 在不在 S 裡」', '<b>parameter</b>：問題中沒給值的變數（S、n、x）', '<b>instance</b>：給定一組參數值，例如 S = [10,7,11,5,13,8]、x = 5', '<b>solution</b>：這個實例的答案（yes）', '演算法要對<b>每一個</b>實例都能產生解']) },
    { t: '循序 vs 二元搜尋<span class="en">Sequential vs. Binary Search</span>', h: ul(['循序搜尋<span class="en">sequential search</span>：從頭比到尾，W(n) = n，B(n) = 1', '二元搜尋<span class="en">binary search</span>：陣列要<b>已排序<span class="en">sorted</span></b>，每次跟中間比、丟掉一半', '二元搜尋 W(n) = ⌊lg n⌋ + 1', 'n = 32 且 x 不在：循序 32 次、二元 6 次', 'n = 4,294,967,296：循序 40 多億次、二元只要 33 次']) },
    { t: '費氏數列：遞迴為什麼慢<span class="en">Fibonacci Sequence</span>', h: ul(['遞迴版<span class="en">recursive version</span>（1.6）：F(n) = F(n−1) + F(n−2)，同一項被算很多次', '定理 1.1：遞迴樹<span class="en">recursion tree</span>節點數 T(n) > 2<sup>n/2</sup>（數學歸納法<span class="en">mathematical induction</span>證明）', '迭代版<span class="en">iterative version</span>（1.7）：存進陣列，只算 n + 1 項', '二元搜尋、遞迴費氏 → Ch 2 Divide-and-Conquer；迭代費氏 → Ch 3 DP']) },
    { t: '時間複雜度分析<span class="en">Time Complexity Analysis</span>', h: ul(['<b>基本運算<span class="en">basic operation</span></b>：總工作量大致和它的執行次數成正比的指令（例如比較）', '<b>輸入大小<span class="en">input size</span></b>：例如陣列的項目數 n', '<b>T(n)</b> every-case：每個大小 n 的實例都做一樣多次（陣列加總 T(n) = n）', '做不到 every-case 時分析 <b>W(n)</b> 最差<span class="en">worst-case</span>、<b>A(n)</b> 平均<span class="en">average-case</span>、<b>B(n)</b> 最佳<span class="en">best-case</span>', '循序搜尋 A(n)：x 一定在 → (n+1)/2；不一定在（機率 p）→ n(1 − p/2) + p/2']) },
    { t: 'O、Ω、Θ、o 的定義', wide: 1, h: fm(`g(n) ∈ O(f(n))  ⇔ 存在 c > 0、N ≥ 0，使所有 n ≥ N 都有 g(n) ≤ c·f(n)    上界
g(n) ∈ Ω(f(n))  ⇔ 存在 c > 0、N ≥ 0，使所有 n ≥ N 都有 g(n) ≥ c·f(n)    下界
Θ(f(n)) = O(f(n)) ∩ Ω(f(n))                                        同階
g(n) ∈ o(f(n))  ⇔ 對「每一個」c > 0 都存在 N，使 n ≥ N 時 g(n) ≤ c·f(n)  嚴格比較小`) + ul(['例：n² + 10n ∈ O(n²)，取 c = 2、N = 10 或 c = 11、N = 1', '例：5n² ∈ Ω(n²)，取 c = 1、N = 0', '丟掉低次項<span class="en">low-order terms</span>、丟掉常數<span class="en">constant</span>：0.1n³ + 10n² + 5n + 25 ∈ Θ(n³)']) },
    { t: '階的性質<span class="en">Properties of Order</span>', wide: 1, h: ul(['g ∈ O(f) ⇔ f ∈ Ω(g)；g ∈ Θ(f) ⇔ f ∈ Θ(g)', 'a, b > 1 時 log<sub>a</sub>n ∈ Θ(log<sub>b</sub>n)：所有對數<span class="en">logarithm</span>都同一類，寫 Θ(lg n)', 'b > a > 0 時 aⁿ ∈ o(bⁿ)：不同底的指數<span class="en">exponential</span><b>不同類</b>', 'aⁿ ∈ o(n!)：階乘<span class="en">factorial</span>比任何指數都差', '順序：Θ(lg n) &lt; Θ(n) &lt; Θ(n lg n) &lt; Θ(n²) &lt; Θ(nʲ) &lt; Θ(nᵏ) &lt; Θ(aⁿ) &lt; Θ(bⁿ) &lt; Θ(n!)（k &gt; j &gt; 2、b &gt; a &gt; 1）', '要處理超大輸入，至少要 Θ(n lg n) 或更好', '算不出精確 T(n) 時：分別證 O(f) 和 Ω(f) 就能得到 Θ(f)']) },
  ],
  viz: [Z.search, Z.fib, Z.growth, Z.bigO],
  quiz: [
    { q: '陣列有 1,024 個已排序的數，用二元搜尋最多要比較幾次？', opts: ['10', '11', '32', '1,024'], a: 1, ex: '⌊lg 1024⌋ + 1 = 10 + 1 = 11，投影片表格也有這列' },
    { q: '循序搜尋的最佳情況 B(n) 是？', opts: ['1', 'lg n', 'n/2', 'n'], a: 0, ex: 'x 剛好是 S[1] 時比一次就結束，跟 n 無關' },
    { q: 'n² + 10n ∈ O(n²) 時，下列哪組 (c, N) 可以當證據？', opts: ['c = 1, N = 0', 'c = 2, N = 10', 'c = 1, N = 100', 'c = 0.5, N = 1'], a: 1, ex: 'n ≥ 10 時 10n ≤ n²，所以 n² + 10n ≤ 2n²。c = 1 怎麼選 N 都不行（因為 10n > 0）' },
    { q: '下列哪個敘述<b>錯誤</b>？', opts: ['log₂ n ∈ Θ(log₁₀ n)', '2ⁿ ∈ Θ(3ⁿ)', '2ⁿ ∈ o(n!)', 'n lg n ∈ o(n²)'], a: 1, ex: '不同底的指數函數不在同一類：2ⁿ ∈ o(3ⁿ)，因為 (2/3)ⁿ → 0' },
    { q: '遞迴計算費氏第 n 項，呼叫次數 T(n) 滿足哪個下界（定理 1.1）？', opts: ['T(n) > n²', 'T(n) > 2^(n/2)', 'T(n) > n lg n', 'T(n) > n!'], a: 1, ex: 'T(n) = T(n−1) + T(n−2) + 1 > 2·T(n−2)，一直展開得 T(n) > 2^(n/2)，所以是指數時間' },
    { q: 'g(n) = 5n² + 100n + 20 屬於哪一類？', opts: ['Θ(n)', 'Θ(n²)', 'Θ(n³)', 'Θ(100n)'], a: 1, ex: '丟掉低次項和常數，剩 n²，稱為 quadratic-time 演算法' },
  ],
  links: [
    { repo: 'algome1', p: 'g', t: '3n + 1', why: 'Collatz 模擬、記憶化：跟迭代費氏一樣「算過就存」' },
    { repo: 'algofe', p: 'c', t: 'Great Wall', why: '費氏數列型 DP、記憶化遞迴' },
    { repo: 'algome1', p: 'b', t: 'Poster', why: '二元搜尋答案 Binary Search on Answer' },
  ],
});

// ===== Chapter 2 =====
App.add({
  id: 'ch2', num: '2', short: '各個擊破', en: 'Divide-and-Conquer', title: 'Divide-and-Conquer 各個擊破',
  sum: '把大問題切成同類型的小問題，遞迴解完再合併；由上而下 top-down',
  tags: ['二元搜尋', '合併排序', '快速排序', 'Strassen', '大整數乘法', '門檻值'],
  notes: [
    { t: '核心概念<span class="en">Divide-and-Conquer Approach</span>', h: ul(['1805 年拿破崙在奧斯特里茲把聯軍切成兩半各個擊破<span class="en">divide-and-conquer</span>', '<b>Divide</b>：切成一個或多個較小的實例<span class="en">instance</span>', '<b>Conquer</b>：遞迴<span class="en">recursion</span>解每個小實例（夠小就直接解）', '<b>Combine</b>：必要時合併小實例的解', '二元搜尋不需要合併；合併排序需要合併']) },
    { t: '二元搜尋（演算法 2.1）<span class="en">Binary Search</span>', h: ul(['跟中間項<span class="en">middle item</span>比較，等於就結束；小於往左、大於往右遞迴', '遞迴版是 tail recursion，堆疊<span class="en">stack</span>深度最多 lg n + 1', '迭代版<span class="en">iterative version</span>不用維護堆疊，執行比較快', 'W(n) = W(n/2) + 1 → <b>⌊lg n⌋ + 1</b>']) },
    { t: '合併排序（演算法 2.2、2.4）<span class="en">Mergesort</span>', h: ul(['切成兩個 n/2 的子陣列<span class="en">subarray</span> → 各自排序 → merge', 'merge 最差比較 <b>h + m − 1</b> 次（例 h = 5、m = 6 → 10 次）', 'W(n) = 2W(n/2) + n − 1 → <b>n lg n − (n − 1)</b> ∈ Θ(n lg n)', '需要額外陣列<span class="en">extra array</span>；2.4 是減少額外空間的版本']) },
    { t: '快速排序（演算法 2.6）<span class="en">Quicksort</span>', h: ul(['挑樞紐 pivot（通常第一個），左邊 ≤ pivot、右邊 > pivot', 'partition 一次：T(n) = n − 1 次比較', '最差（已排好<span class="en">already sorted</span>）：W(n) = W(n−1) + n − 1 = <b>n(n−1)/2</b>', '平均：A(n) ≈ <b>1.38 n lg n</b>，實務上通常最快']) },
    { t: 'Strassen 矩陣相乘<span class="en">Matrix Multiplication</span>', h: ul(['標準方法<span class="en">standard method</span>：n³ 次乘法<span class="en">multiplication</span>', '2×2 時標準法要 8 次乘法、4 次加法<span class="en">addition</span>；Strassen 用 <b>7 次乘法</b>、18 次加減', '遞迴：T(n) = 7T(n/2) → <b>Θ(n<sup>lg 7</sup>) ≈ Θ(n<sup>2.81</sup>)</b>', '矩陣<span class="en">matrix</span>夠小時改用標準方法（門檻值<span class="en">threshold</span>）']) + fm(`m1 = (a11 + a22)(b11 + b22)   m5 = (a11 + a12) b22
m2 = (a21 + a22) b11           m6 = (a21 − a11)(b11 + b12)
m3 = a11 (b12 − b22)           m7 = (a12 − a22)(b21 + b22)
m4 = a22 (b21 − b11)
c11 = m1 + m4 − m5 + m7   c12 = m3 + m5
c21 = m2 + m4             c22 = m1 + m3 − m2 + m6`) },
    { t: '大整數計算<span class="en">Arithmetic with Large Integers</span>', h: ul(['加減法<span class="en">addition / subtraction</span>：一個 for 迴圈，線性時間<span class="en">linear time</span>（注意進位<span class="en">carry</span>）', '乘法：u = x·10ᵐ + y、v = w·10ᵐ + z', 'uv = xw·10²ᵐ + (xz + wy)·10ᵐ + yz：4 次遞迴 → Θ(n²)', '改良：r = (x+y)(w+z)，xz + wy = r − xw − yz → <b>3 次</b> → Θ(n<sup>1.58</sup>)', '投影片提醒：中文課本這裡有錯，應為 prod(x,z) + prod(w,y)']) },
    { t: '門檻值與不適用的情況<span class="en">Determining Thresholds</span>', wide: 1, h: ul(['<b>最佳門檻值<span class="en">optimal threshold value</span></b>：實例比它小時，改用其他演算法至少一樣快 → 停止切割', '不要用 D&C 的情況 1：大小 n 被切成兩個以上大小<b>接近 n</b> 的實例 → 指數時間<span class="en">exponential time</span>（例：遞迴費氏<span class="en">recursive Fibonacci</span>）', '不要用 D&C 的情況 2：大小 n 被切成約 <b>n 個</b>大小 n/c 的實例 → n<sup>Θ(lg n)</sup>']) },
  ],
  viz: [Z.mergesort, Z.quicksort, Z.strassen, Z.bigint],
  quiz: [
    { q: '合併兩個已排序陣列，大小分別是 h 和 m，最差要比較幾次？', opts: ['h + m', 'h + m − 1', 'h · m', 'max(h, m)'], a: 1, ex: '每比一次放好一個，最後一個不用比，所以 h + m − 1' },
    { q: '快速排序什麼時候會出現最差情況 Θ(n²)？（pivot 選第一個）', opts: ['資料完全隨機', '資料已經排好', '資料全部不同', 'n 是 2 的次方'], a: 1, ex: '已排序時每次 pivot 都是最小的，切成 0 和 n−1，W(n) = n(n−1)/2' },
    { q: 'Strassen 方法把 2×2 矩陣乘法的乘法次數從 8 次降到幾次？', opts: ['4', '6', '7', '8'], a: 2, ex: '7 次乘法 → T(n) = 7T(n/2)，Θ(n^lg7) ≈ Θ(n^2.81)' },
    { q: '大整數乘法用 r = (x+y)(w+z) 的技巧後，遞迴呼叫 prod 幾次？', opts: ['2', '3', '4', '7'], a: 1, ex: 'xw、yz、r 三次，中間項 = r − xw − yz' },
    { q: '下列哪種情況<b>不適合</b>用 Divide-and-Conquer？', opts: ['切成兩個大小 n/2 的子問題', '切成兩個大小 n − 1 的子問題', '切成一個大小 n/2 的子問題', '切成三個大小 n/3 的子問題'], a: 1, ex: '子問題大小接近 n 會變成指數時間，像遞迴費氏數列' },
    { q: 'Merge sort 的 W(n) 遞迴式是？', opts: ['W(n) = W(n/2) + 1', 'W(n) = 2W(n/2) + n − 1', 'W(n) = W(n−1) + n − 1', 'W(n) = 7W(n/2)'], a: 1, ex: '兩個 n/2 的子問題 + merge 最差 n − 1 次 → Θ(n lg n)' },
  ],
  links: [
    { repo: 'algome1', p: 'a', t: 'Merge Sort', why: '分治、印出每次合併的過程' },
    { repo: 'algofe', p: 'e', t: 'Merge Sort', why: '同 algome1 A（期末版）' },
    { repo: 'algome1', p: 'b', t: 'Poster', why: '二元搜尋的變形：二分搜答案' },
    { repo: 'algome2', p: 'g', t: 'Counterfeit Money', why: '字串大數：跟大整數計算一樣一位一位處理' },
  ],
});

// ===== Chapter 3 =====
App.add({
  id: 'ch3', num: '3', short: '動態規劃', en: 'Dynamic Programming', title: 'Dynamic Programming 動態規劃',
  sum: '一樣切成小問題，但由下而上 bottom-up 先算小的、存在陣列裡，避免重算',
  tags: ['二項式係數', 'Floyd', 'Dijkstra', '連續矩陣相乘', '最佳二元搜尋樹', 'TSP', '序列對齊'],
  notes: [
    { t: 'DP vs Divide-and-Conquer', h: ul(['相同：都把問題切成較小、性質相同的子問題<span class="en">subproblem</span>', 'D&C：<b>top-down</b>，子問題互不相關時好用，會盲目重算', 'DP：<b>bottom-up</b>，先算小的存進陣列<span class="en">array</span>', '步驟：① 建立遞迴關係<span class="en">recurrence relation</span> ② 由小到大填表', 'D&C 沒效率時（子問題重疊<span class="en">overlapping subproblems</span>）就改用 DP']) },
    { t: '二項式係數<span class="en">Binomial Coefficient</span>', h: fm(`C(n,k) = C(n−1,k−1) + C(n−1,k)   0 < k < n
C(n,k) = 1                        k = 0 或 k = n`) + ul(['遞迴版（3.1）要算 2·C(n,k) − 1 項', 'DP 版（3.2）用巴斯卡三角形 B[i][j]，j 只要到 min(i, k)', '次數 (2n − k + 2)(k + 1)/2 ∈ <b>Θ(nk)</b>']) },
    { t: '圖形基礎<span class="en">Graph Basics</span>', h: ul(['G = (V, E)；無向邊<span class="en">undirected edge</span> (a, b)、有向邊<span class="en">directed edge</span> &lt;a, b&gt;', '加權圖<span class="en">weighted graph</span>：每條邊有 weight', 'path、cycle、simple path（點不重複）', '路徑長度<span class="en">path length</span>：非加權 = 邊數；加權 = 權重總和', '最佳化問題<span class="en">optimization problem</span>：候選解<span class="en">candidate solution</span>很多，挑值最好的']) },
    { t: 'Dijkstra 與 Floyd', h: ul(['Dijkstra：單一起點<span class="en">single-source</span>，Dist / Prior / Decided 三個陣列', '每次挑未決定且 Dist 最小的點，用它更新鄰居（為什麼可以這樣做，看第 4 章的 Dijkstra）', 'Floyd：每一對點<span class="en">all-pairs</span>，D<sup>(k)</sup>[i][j] = min(D<sup>(k−1)</sup>[i][j], D<sup>(k−1)</sup>[i][k] + D<sup>(k−1)</sup>[k][j])', 'Floyd 用 P[i][j] 記中間點<span class="en">intermediate vertex</span>，遞迴印出路徑', 'Floyd 時間 <b>Θ(n³)</b>']) },
    { t: '最佳化原則 Principle of Optimality', h: ul(['問題的最佳解裡，所有子問題的解也必須是最佳的', '最短路徑<span class="en">shortest path</span><b>符合</b>：v1→v2→v4 最短，則 v1→v2 也最短', '最長簡單路徑<span class="en">longest simple path</span><b>不符合</b>：子路徑<span class="en">subpath</span>不一定最長', '要用 DP 解最佳化問題，先確認符合這個原則']) },
    { t: '連續矩陣相乘<span class="en">Chained Matrix Multiplication</span>', h: fm(`M[i][j] = min { M[i][k] + M[k+1][j] + d(i−1)·d(k)·d(j) }   i ≤ k ≤ j−1
M[i][i] = 0`) + ul(['A(i×j) × B(j×k) 需要 i·j·k 次乘法', '暴力法<span class="en">brute-force</span>：順序數是 Catalan 數，指數時間<span class="en">exponential time</span>', '一條對角線一條對角線填，P[i][j] 記最好的 k', '時間 <b>Θ(n³)</b>；投影片範例 d = 5,2,3,4,6,7,8 → 348']) },
    { t: '樹與最佳二元搜尋樹<span class="en">Optimal Binary Search Trees</span>', h: ul(['樹：沒有環路的連通圖<span class="en">connected graph</span>；rooted tree 有樹根<span class="en">root</span>', 'BST：左子樹<span class="en">left subtree</span> &lt; 節點 &lt; 右子樹<span class="en">right subtree</span>', '平均搜尋時間<span class="en">average search time</span> = Σ c<sub>i</sub>·p<sub>i</sub>（c = 深度<span class="en">depth</span> + 1）', '例：p = 0.7, 0.2, 0.1 的 5 種樹，最好的是 1.4', 'A[i][j] = min<sub>k</sub>(A[i][k−1] + A[k+1][j]) + Σp，A[i][i] = p<sub>i</sub>', '時間 <b>Θ(n³)</b>']) },
    { t: 'TSP（售貨員旅行問題）<span class="en">Traveling Salesperson Problem</span>', h: ul(['從 v1 出發，每個點剛好一次再回 v1 → Hamiltonian circuit', '暴力法 (n−1)! 種', 'D[v<sub>i</sub>][A] = min<sub>v<sub>j</sub>∈A</sub>(W[i][j] + D[v<sub>j</sub>][A − {v<sub>j</sub>}])', 'D[v<sub>i</sub>][∅] = W[i][1]', '時間 <b>Θ(n²·2ⁿ)</b>，仍是指數，但比 (n−1)! 好很多']) },
    { t: '序列對齊<span class="en">Sequence Alignment</span>', wide: 1, h: ul(['DNA 由 A、G、C、T 組成，比較同源序列<span class="en">homologous sequences</span>估計演化距離<span class="en">evolutionary distance</span>', '不匹配<span class="en">mismatch</span>罰 1、gap 罰 2，找總罰分<span class="en">total penalty</span>最小的對齊', 'opt(i, j) = min(opt(i+1, j+1) + penalty, opt(i+1, j) + 2, opt(i, j+1) + 2)', '邊界<span class="en">boundary condition</span> opt(m, j) = 2(n − j)、opt(i, n) = 2(m − i)', '時間 <b>Θ(mn)</b>，範例 AACAGTTACC / TAAGGTCA 最小罰分 7']) },
  ],
  viz: [Z.binom, Z.dijkstra, Z.floyd, Z.chain, Z.obst, Z.tspdp, Z.align],
  quiz: [
    { q: 'DP 和 Divide-and-Conquer 最大的差別是？', opts: ['DP 不用遞迴關係', 'DP 是 bottom-up，把小問題的解存起來', 'D&C 一定比較快', 'DP 只能解排序問題'], a: 1, ex: '兩者都切成同類子問題，但 DP 由小到大算並存表，避免重複計算' },
    { q: '下列哪個問題<b>不符合</b>最佳化原則？', opts: ['最短路徑', '連續矩陣相乘', '最長簡單路徑', '最佳二元搜尋樹'], a: 2, ex: '投影片例子：v1 到 v4 的最長簡單路徑，其子路徑不一定是最長的' },
    { q: 'd = 5, 2, 3, 4（三個矩陣），最少要幾次乘法？', opts: ['30 + 24 = 54', '64', '90', '40'], a: 1, ex: 'A1(A2A3) = 2·3·4 + 5·2·4 = 24 + 40 = 64；(A1A2)A3 = 30 + 60 = 90' },
    { q: 'Floyd 演算法的時間複雜度是？', opts: ['Θ(n²)', 'Θ(n² lg n)', 'Θ(n³)', 'Θ(2ⁿ)'], a: 2, ex: 'k、i、j 三層迴圈各 n 次' },
    { q: 'TSP 用 DP 的時間複雜度是？', opts: ['Θ(n³)', 'Θ(n²·2ⁿ)', 'Θ((n−1)!)', 'Θ(n lg n)'], a: 1, ex: '子集合有 2ⁿ 種，每個要算 n 個起點，每個看 n 個選擇' },
    { q: '三個 key 機率 p1 = 0.7、p2 = 0.2、p3 = 0.1，最佳 BST 的平均搜尋時間是？', opts: ['1.4', '1.5', '1.8', '2.6'], a: 0, ex: 'key1 當根、key2 在第二層、key3 在第三層：0.7·1 + 0.2·2 + 0.1·3 = 1.4' },
  ],
  links: [
    { repo: 'algome1', p: 'd', t: 'Party Happiness Index', why: '樹狀 DP、最大權獨立集' },
    { repo: 'algome2', p: 'e', t: 'Falling in Love', why: '格子路徑 DP、記憶化遞迴' },
    { repo: 'algofe', p: 'c', t: 'Great Wall', why: 'DP、費氏數列' },
    { repo: 'algome1', p: 'c', t: 'Graph Structures', why: '圖的表示：鄰接矩陣 vs 鄰接串列' },
  ],
});

// ===== Chapter 4 =====
App.add({
  id: 'ch4', num: '4', short: '貪婪演算法', en: 'The Greedy Approach', title: 'Greedy Algorithms 貪婪演算法',
  sum: '每一步都挑「當下看起來最好」的，不回頭；簡單又快，但要證明它真的會得到最佳解',
  tags: ['找錢', 'Prim', 'Kruskal', 'Dijkstra', '排程', '霍夫曼', '背包'],
  notes: [
    { t: '貪婪的精神<span class="en">The Greedy Approach</span>', h: ul(['小氣財神：每天賺最多金幣，不想前因後果', '每一步決定跟之前、之後的決定無關，不用切割問題', '步驟：選擇程序<span class="en">selection procedure</span> → 可行性檢查<span class="en">feasibility check</span> → 解答檢查<span class="en">solution check</span>', '<b>不保證</b>得到最佳解<span class="en">optimal solution</span>：找 16 分，硬幣 1、5、10、12 → 貪婪 12+1+1+1+1（5 枚），最佳 10+5+1（3 枚）']) },
    { t: '最小生成樹 MST<span class="en">Minimum Spanning Tree</span>', h: ul(['生成樹<span class="en">spanning tree</span>：連通、包含所有點、n − 1 條邊、無環', 'MST：權重<span class="en">weight</span>總和最小的生成樹（可能不只一棵）', '<b>Prim</b>：從一點出發，每次加「一端在樹內、一端在樹外」的最小邊，Θ(n²)', '<b>Kruskal</b>：邊由小到大，會成環就丟掉（disjoint set），Θ(m lg m)', '稠密圖<span class="en">dense graph</span>（m ≈ n²）用 Prim；稀疏圖<span class="en">sparse graph</span>（m ≈ n）用 Kruskal']) },
    { t: 'Dijkstra：步驟與原因', wide: 1, h: `<p><b>要解的問題</b>：從起點 v0 出發，求到每一個點的最短距離（權重不能是負的）</p>
<p><b>三個陣列</b></p>${ul(['<b>Dist[v]</b>：從起點走到 v，目前知道的最短總距離（課本第 4 章叫 length）', '<b>Prior[v]</b>：這條路上 v 的前一個點，用來找回路徑（課本叫 touch）', '<b>Decided[v]</b>：1 代表已經鎖定，不會再改（課本用集合 Y）'])}
<p><b>步驟</b></p><ol style="margin:6px 0;padding-left:22px;font-size:14.5px"><li>初始化：Dist[起點] = 0，其他都是 ∞，全部還沒決定</li><li><b>挑</b>：在 Decided = 0 的點裡，挑 Dist 最小的 i</li><li><b>鎖定</b>：Decided[i] = 1</li><li><b>更新</b><span class="en">relaxation</span>：對 i 每個還沒決定的鄰居 w，Dist[w] = min(Dist[w], Dist[i] + Cost[i][w])，有變小就把 Prior[w] 改成 i</li><li>重複 2 ~ 4，直到全部決定，或剩下的都是 ∞（走不到）</li></ol>
<p><b>Q1　為什麼挑最小的就可以鎖定？</b></p><p>v0 決定後，Dist 是 v1 = 1、v2 = 4、v3 = 5。想不直接走到 v1，就要先走到 v2 或 v3，第一步就要 4 或 5，已經比 1 大，再繞回 v1 只會更長，所以 v1 = 1 可以鎖定</p><p>後面每一回合都一樣：別條路一定要先經過另一個還沒決定的點，那個點的 Dist 不會比最小的還小，權重又不是負的，所以繞路不會更短。<b>有負的權重時這個理由就不成立</b>，不能用 Dijkstra</p>
<p><b>Q2　更新公式怎麼來的？</b></p><p>鎖定 i 之後，多了一個可以經過的點。到 w 只有兩種選擇，取小的那個</p>${fm(`不經過 i：維持原本的 Dist[w]
經過 i  ：先到 i，再走 i → w，總共 Dist[i] + Cost[i][w]

例：鎖定 v1（1）之後看 v3
Dist[v3] = min(5, 1 + 2) = 3，Prior[v3] = v1`)}
<p><b>Q3　跟 Prim 差在哪？</b></p>${ul(['Dijkstra 比的是「從<b>起點</b>算起的總距離」：Dist[i] + Cost[i][w]', 'Prim 比的是「連到樹上的那<b>一條邊</b>」：Cost[i][w]'])}
<p><b>完整跑一次</b>（下面互動動畫的預設圖，每列是鎖定那個點並更新完的 Dist，✓ = 已鎖定，橘底 = 這回合變小）</p><div style="overflow-x:auto"><table class="t grid"><tr><th>鎖定</th><th>v0</th><th>v1</th><th>v2</th><th>v3</th><th>v4</th><th>v5</th><th>v6</th></tr><tr><td>v0</td><td class="ok">0 ✓</td><td class="hl">1</td><td class="hl">4</td><td class="hl">5</td><td class="">∞</td><td class="">∞</td><td class="">∞</td></tr><tr><td>v1</td><td class="ok">0 ✓</td><td class="ok">1 ✓</td><td class="">4</td><td class="hl">3</td><td class="">∞</td><td class="">∞</td><td class="">∞</td></tr><tr><td>v3</td><td class="ok">0 ✓</td><td class="ok">1 ✓</td><td class="">4</td><td class="ok">3 ✓</td><td class="hl">8</td><td class="hl">5</td><td class="">∞</td></tr><tr><td>v2</td><td class="ok">0 ✓</td><td class="ok">1 ✓</td><td class="ok">4 ✓</td><td class="ok">3 ✓</td><td class="">8</td><td class="">5</td><td class="">∞</td></tr><tr><td>v5</td><td class="ok">0 ✓</td><td class="ok">1 ✓</td><td class="ok">4 ✓</td><td class="ok">3 ✓</td><td class="">8</td><td class="ok">5 ✓</td><td class="hl">9</td></tr><tr><td>v4</td><td class="ok">0 ✓</td><td class="ok">1 ✓</td><td class="ok">4 ✓</td><td class="ok">3 ✓</td><td class="ok">8 ✓</td><td class="ok">5 ✓</td><td class="">9</td></tr><tr><td>v6</td><td class="ok">0 ✓</td><td class="ok">1 ✓</td><td class="ok">4 ✓</td><td class="ok">3 ✓</td><td class="ok">8 ✓</td><td class="ok">5 ✓</td><td class="ok">9 ✓</td></tr></table></div>
<p><b>時間</b>：最多 n 回合，每回合找最小、更新各掃一遍 → <b>Θ(n²)</b></p>` },
    { t: '排程<span class="en">Scheduling</span>', h: ul(['最小化總系統時間<span class="en">total time in the system</span>（等待 + 服務）：照服務時間<span class="en">service time</span><b>由小到大</b>（定理 4.3）', '例 t = 5, 10, 4：[3,1,2] = 4 + 9 + 19 = 32 最小', '有截止期限<span class="en">deadline</span>：每個工作一單位時間，截止前做完才有利潤<span class="en">profit</span>', '照利潤由大到小，只要集合仍「可行」就加入', '可行的判斷：照截止期限排序後，第 k 個工作截止 ≥ k']) },
    { t: '霍夫曼編碼<span class="en">Huffman Code</span>', h: ul(['前置碼 prefix code：沒有字碼是別人的開頭，可以用二元樹<span class="en">binary tree</span>表示', '加權外部路徑長<span class="en">weighted external path length</span> WE 最小的樹 = Huffman 樹', '每次拿頻率<span class="en">frequency</span>最小的兩棵合併，直到剩一棵', '例 a16 b5 c12 d17 e10 f25：固定長度<span class="en">fixed-length</span> 255 bits、霍夫曼 212 bits', '用 heap 實作 Θ(n lg n)']) },
    { t: '背包問題<span class="en">Knapsack Problem</span>', h: ul(['<b>0-1 背包</b>：物品<span class="en">item</span>不能切。照 p/w 貪婪<b>不一定</b>最佳', '例 w = 5,10,20、p = 50,60,140、W = 30：貪婪拿 1、3 得 190；最佳拿 2、3 得 200', '0-1 用 DP：P[i][w] = max(P[i−1][w], p<sub>i</sub> + P[i−1][w − w<sub>i</sub>])，Θ(nW)', '<b>Fractional 背包</b>：可以切，照 p/w 貪婪<b>保證</b>最佳 → 220']) },
    { t: '貪婪 vs DP', wide: 1, h: ul(['兩者都用在最佳化問題<span class="en">optimization problem</span>', '貪婪：一次決定、不回頭，通常比較快，但要證明正確（例如 MST 的定理 4.1、4.2）', 'DP：考慮所有子問題，一定得到最佳（只要符合最佳化原則），但比較慢、比較耗空間', '同樣是背包：fractional 用貪婪、0-1 用 DP']) },
  ],
  viz: [Z.coins, Z.prim, Z.kruskal, Z.dijkstra, Z.deadline, Z.huffman, Z.knap],
  quiz: [
    { q: '硬幣 1、5、10、12，找 16 分，貪婪會拿幾枚？', opts: ['3', '4', '5', '6'], a: 2, ex: '12 + 1 + 1 + 1 + 1 = 5 枚，但 10 + 5 + 1 只要 3 枚，所以貪婪不一定最佳' },
    { q: '對於邊非常多的稠密圖，哪個 MST 演算法比較適合？', opts: ['Kruskal', 'Prim', '兩個一樣', '都不能用'], a: 1, ex: 'Prim Θ(n²)；Kruskal Θ(m lg m)，m ≈ n² 時變成 Θ(n² lg n)' },
    { q: '最小化總系統時間的排程，工作應該怎麼排？', opts: ['服務時間由大到小', '服務時間由小到大', '依到達順序', '隨機'], a: 1, ex: '定理 4.3：短的工作先做，後面的人等比較少' },
    { q: 'w = 5,10,20、p = 50,60,140、W = 30 的 0-1 背包最佳價值是？', opts: ['190', '200', '220', '250'], a: 1, ex: '拿第 2、3 個：10 + 20 = 30kg、60 + 140 = 200。照 p/w 貪婪只得到 190；可以切的 fractional 是 220' },
    { q: '霍夫曼演算法每一步做什麼？', opts: ['拿頻率最大的兩個合併', '拿頻率最小的兩個合併', '依字母順序合併', '拿最大和最小合併'], a: 1, ex: '頻率小的放越深（碼越長），頻率大的碼越短' },
    { q: 'Dijkstra 演算法在什麼情況下可能出錯？', opts: ['圖有環', '圖是有向的', '有負權重的邊', '點超過 100 個'], a: 2, ex: '負邊會讓「已決定」的點之後還能被更短的路徑更新，貪婪的假設就不成立' },
  ],
  links: [
    { repo: 'algofe', p: 'g', t: 'Propagation Route', why: 'Prim 演算法變形（還沒寫，可以挑戰）' },
    { repo: 'algome1', p: 'b', t: 'Poster', why: '二分搜答案 + 貪婪檢查' },
    { repo: 'algome2', p: 'f', t: 'Equipments of Kitchen', why: '排序後掃描（類似排程）' },
  ],
});

// ===== Chapter 5 =====
App.add({
  id: 'ch5', num: '5', short: '回溯', en: 'Backtracking', title: 'Backtracking 回溯',
  sum: '在狀態空間樹上做 DFS，發現走不下去（non-promising）就退回上一層，換下一個選擇',
  tags: ['DFS', 'n 皇后', 'Sum-of-Subsets', '圖形著色', '漢米爾頓迴路', '0-1 背包'],
  notes: [
    { t: '回溯的概念<span class="en">Backtracking Technique</span>', h: ul(['迷宮<span class="en">maze</span>：走到死路<span class="en">dead end</span>就往回走', '狀態空間樹 state space tree：每個節點是一個部分解<span class="en">partial solution</span>', '<b>DFS</b>（preorder）走訪，先往深處走', '<b>promising</b>：還可能得到解就繼續；<b>non-promising</b> 就剪掉（pruning）', '回溯 =<span class="en">backtracking</span> DFS + 剪枝']) },
    { t: 'n 皇后<span class="en">n-Queens Problem</span>', h: ul(['每列放一個皇后<span class="en">queen</span>，不能同行、同斜線<span class="en">same diagonal</span>', '同斜線檢查：|col(i) − col(k)| = i − k', '4 皇后的狀態空間樹有 1 + 4 + 16 + 64 + 256 = 341 個節點', '回溯只會檢查其中一小部分', '用 Monte Carlo 估計回溯會走的節點數']) },
    { t: 'Sum-of-Subsets', h: ul(['從 w<sub>1</sub>…w<sub>n</sub> 中挑子集合<span class="en">subset</span>使總和 = W', 'w 先由小到大排序', 'non-promising：weight + w<sub>i+1</sub> > W', '或 weight + total &lt; W（全部拿也不夠）', '例 w = 3,4,5,6、W = 13 → {3,4,6}']) },
    { t: '圖形著色 m-Coloring', h: ul(['相鄰<span class="en">adjacent</span>的點不能同色，問 m 種顏色夠不夠', '平面圖<span class="en">planar graph</span>：地圖著色<span class="en">map coloring</span>，<b>四色定理<span class="en">Four Color Theorem</span></b>', '照順序替點上色，跟鄰居撞色就換下一色', '狀態空間樹最多 1 + m + m² + … + mⁿ 個節點']) },
    { t: '漢米爾頓迴路<span class="en">Hamiltonian Circuits</span>', h: ul(['從某點出發，每個點剛好經過一次再回來', '第 i 個點要跟第 i − 1 個點相鄰', '最後一個點要跟起點<span class="en">starting vertex</span>相鄰', '不能重複前面已經用過的點', '最差 (n − 1)! 等級']) },
    { t: '0-1 背包（回溯）<span class="en">0-1 Knapsack Problem</span>', h: ul(['左子樹拿、右子樹不拿', 'bound：目前 profit + 剩下的照 p/w 塞滿（最後一個可以切）', 'bound ≤ maxprofit 或超重 → non-promising', '比 DP 好的地方：不受 W 大小影響']) },
  ],
  viz: [Z.queens, Z.subsets, el => Z.coloring(el)],
  quiz: [
    { q: '回溯法用哪種方式走訪狀態空間樹？', opts: ['BFS 廣度優先', 'DFS 深度優先', '最佳優先', '隨機'], a: 1, ex: '回溯 = DFS + 剪枝；分支界限（Ch 6）才用 BFS / best-first' },
    { q: 'n 皇后中，(i, col(i)) 和 (k, col(k)) 在同一條斜線上的條件是？', opts: ['col(i) = col(k)', '|col(i) − col(k)| = |i − k|', 'col(i) + col(k) = n', 'i + k = n'], a: 1, ex: '行差 = 列差就在同一條斜線' },
    { q: 'w = 3, 4, 5, 6、W = 13，哪個子集合是解？', opts: ['{3, 4, 5}', '{3, 4, 6}', '{4, 5, 6}', '{3, 5, 6}'], a: 1, ex: '3 + 4 + 6 = 13。另外 {3,4,5} = 12、{4,5,6} = 15、{3,5,6} = 14' },
    { q: 'Sum-of-Subsets 中，哪個情況<b>不是</b> non-promising？', opts: ['weight + w(i+1) > W', 'weight + total < W', 'weight < W 而且 weight + w(i+1) ≤ W', '已經檢查完所有物品且 weight ≠ W'], a: 2, ex: '還沒超過、再拿下一個也不會超過，就還有希望' },
    { q: '平面圖（地圖）最多需要幾種顏色就能著色？', opts: ['2', '3', '4', '5'], a: 2, ex: '四色定理' },
  ],
  links: [
    { repo: 'algome2', p: 'b', t: 'Bidirectional Number Ring', why: '回溯、剪枝、奇偶性、質數表' },
    { repo: 'algome1', p: 'f', t: 'Graph Traversal II', why: 'DFS 深度優先：回溯的骨架' },
  ],
});

// ===== Chapter 6 =====
App.add({
  id: 'ch6', num: '6', short: '分支界限', en: 'Branch-and-Bound', title: 'Branch-and-Bound 分支界限',
  sum: '改良回溯：一樣用狀態空間樹和 bound 剪枝，但不限定 DFS，可以 BFS 或挑 bound 最好的先展開',
  tags: ['BFS', 'best-first', '0-1 背包', 'TSP', '假說推論'],
  notes: [
    { t: '跟回溯比較<span class="en">Branch-and-Bound vs. Backtracking</span>', h: ul(['相同：都用狀態空間樹<span class="en">state space tree</span>、都用 bound 判斷 promising', '不同：不限定走訪順序<span class="en">traversal order</span>（回溯一定 DFS）', '只能用在<b>最佳化問題<span class="en">optimization problem</span></b>（要有 bound 可以比）', '<b>BFS</b>：用 queue，一層一層展開', '<b>best-first</b>：用 priority queue，先展開 bound 最好的']) },
    { t: '0-1 背包<span class="en">0-1 Knapsack Problem</span>', h: ul(['節點記 profit、weight、bound', 'bound = profit + 剩下的照 p/w 塞滿，最後一個切開', '最大化<span class="en">maximization</span>：bound > maxprofit 才 promising', '取出佇列時要<b>再檢查一次</b>，因為 maxprofit 可能變大了', '課本例 w = 2,5,10,5、p = 40,30,50,10、W = 16 → 90']) },
    { t: 'TSP', h: ul(['節點 = 部分旅程<span class="en">partial tour</span>', 'bound（下界<span class="en">lower bound</span>）= 已走長度 + 每個還要離開的點的最小出邊<span class="en">minimum outgoing edge</span>', '最小化<span class="en">minimization</span>：bound &lt; minlength 才 promising', '最差還是指數，但實際常常剪掉很多']) },
    { t: '假說推論（診斷）<span class="en">Abductive Inference (Diagnosis)</span>', h: ul(['Bayesian network：症狀<span class="en">symptom</span> → 最可能的疾病<span class="en">disease</span>組合', '狀態空間樹：每層決定一個疾病有沒有', '用機率<span class="en">probability</span>當 bound，best-first 找最可能的解釋']) },
  ],
  viz: [Z.bnb],
  quiz: [
    { q: '分支界限法和回溯法最大的差別是？', opts: ['分支界限不用狀態空間樹', '分支界限不限定用 DFS 走訪', '回溯不能剪枝', '分支界限只能解排序'], a: 1, ex: '分支界限可以 BFS 或 best-first，回溯固定是 DFS' },
    { q: 'best-first search 用什麼資料結構？', opts: ['stack', 'queue', 'priority queue', 'hash table'], a: 2, ex: '每次拿 bound 最好的節點，所以用優先佇列（heap）' },
    { q: '0-1 背包（求最大）中，節點什麼時候是 promising？', opts: ['bound < maxprofit', 'bound > maxprofit 且沒超重', 'profit > W', 'weight = 0'], a: 1, ex: '連樂觀估計都贏不了目前最好的，就不用展開' },
    { q: '為什麼節點從佇列取出時要再檢查一次 bound？', opts: ['怕佇列壞掉', '放進去之後 maxprofit 可能已經變大', '因為 bound 會變', '不需要檢查'], a: 1, ex: '放進佇列時有前景，等輪到它時 maxprofit 可能已經更新，就變得沒前景了' },
  ],
  links: [
    { repo: 'algome1', p: 'e', t: 'Graph Traversal I', why: 'BFS、queue：分支界限 BFS 版的骨架' },
  ],
});

// ===== Chapter 7 =====
App.add({
  id: 'ch7', num: '7', short: '排序與複雜度', en: 'Computational Complexity: The Sorting Problem', title: '計算複雜度：排序問題',
  sum: '不只看「這個演算法多快」，而是問「這個問題最快能多快」：比較式排序的下限是 Ω(n lg n)',
  tags: ['插入排序', '選擇排序', '堆積排序', '排序下限', '基數排序', '決策樹'],
  notes: [
    { t: '計算複雜度是什麼<span class="en">Computational Complexity</span>', h: ul(['研究「所有解決某問題的演算法」的效率下限<span class="en">lower bound</span>', '交換排序<span class="en">exchange sort</span> n² → 插入排序<span class="en">insertion sort</span> n² → 合併排序<span class="en">mergesort</span> n lg n', '問：能不能比 n lg n 更好？', '答：只用「比較」的話不行，下限 <b>Ω(n lg n)</b>']) },
    { t: '插入排序 vs 選擇排序<span class="en">Insertion Sort vs. Selection Sort</span>', h: ul(['插入：W(n) = n(n−1)/2，A(n) ≈ n²/4，已排好時 n − 1', '選擇：<span class="en">selection sort</span>比較固定 n(n−1)/2，但交換只要 <b>n − 1</b> 次', '交換排序：比較 n(n−1)/2，交換最差也 n(n−1)/2', '記錄<span class="en">record</span>很大（搬移成本高）時選擇排序比較好']) },
    { t: '每次比較最多消除一個逆序<span class="en">Lower Bounds for Removing Inversions</span>', h: ul(['逆序 inversion：i &lt; j 但 a[i] > a[j]', '最多 n(n−1)/2 個逆序，平均 n(n−1)/4', '每次比較只交換相鄰元素<span class="en">adjacent elements</span>的演算法，至少要 <b>n(n−1)/4</b> 次', '所以要更快，必須一次消除多個逆序（例如合併、快速排序）']) },
    { t: '排序特性<span class="en">In-place and Stable Sorting</span>', h: ul(['<b>in-place</b>：只用常數額外空間<span class="en">extra space</span>（插入、選擇、堆積、快速）', '<b>穩定 stable</b>：相同 key 保持原本順序（插入、合併、基數）', '合併排序要 Θ(n) 額外空間', '快速排序要 Θ(lg n) 的遞迴堆疊']) },
    { t: '堆積排序 Heapsort', h: ul(['heap：完全二元樹<span class="en">complete binary tree</span>，父節點<span class="en">parent</span> ≥ 子節點', 'siftdown：讓節點跟比較大的小孩交換往下沉', '建 heap：從最後一個內部節點<span class="en">internal node</span>往前 siftdown，Θ(n)', '反覆把樹根<span class="en">root</span>（最大）換到最後再 siftdown', 'W(n) ≈ 2n lg n，<b>in-place</b>，最差也是 Θ(n lg n)']) },
    { t: '排序的下限：決策樹<span class="en">Decision Trees for Sorting</span>', h: ul(['比較式排序都可以畫成決策樹<span class="en">decision tree</span>，葉子<span class="en">leaf</span> = 一種排列<span class="en">permutation</span>', 'n 個元素有 n! 種排列 → 至少 n! 個葉子', '二元樹高度<span class="en">height</span> ≥ ⌈lg n!⌉ ≈ n lg n − 1.45n', '所以最差和平均都 <b>Ω(n lg n)</b>', '合併排序、堆積排序已經是最佳']) },
    { t: '基數排序 Radix Sort', wide: 1, h: ul(['不用比較，所以不受 Ω(n lg n) 限制', '從最低位數<span class="en">number of digits</span><span class="en">least significant digit</span>開始，每一位分到 0~9 號桶再收回（要穩定）', '時間 <b>Θ(d·n)</b>，d 是位數', '跟 Ch 0 的桶子排序是同一家族']) },
  ],
  viz: [Z.sortlab],
  quiz: [
    { q: '只用「比較」的排序演算法，最差情況的下限是？', opts: ['Ω(n)', 'Ω(n lg n)', 'Ω(n²)', 'Ω(lg n)'], a: 1, ex: '決策樹至少 n! 個葉子，高度 ≥ lg(n!) ∈ Θ(n lg n)' },
    { q: '哪個排序在已經排好的輸入上只要 n − 1 次比較？', opts: ['選擇排序', '插入排序', '交換排序', '堆積排序'], a: 1, ex: '每個元素只要跟前一個比一次就知道不用動' },
    { q: '下列哪個排序<b>不是</b> in-place？', opts: ['插入排序', '堆積排序', '合併排序', '選擇排序'], a: 2, ex: '合併排序要額外 Θ(n) 的陣列來合併' },
    { q: '選擇排序的優點是？', opts: ['比較次數最少', '交換次數只有 n − 1', '最差是 Θ(n lg n)', '是穩定排序'], a: 1, ex: '比較一樣 n(n−1)/2，但每回合只交換一次，搬移大記錄時有利' },
    { q: '基數排序為什麼可以比 Θ(n lg n) 快？', opts: ['它用遞迴', '它不靠 key 之間的比較', '它是 in-place', '它只排整數所以可以作弊'], a: 1, ex: 'Ω(n lg n) 只限制比較式排序；基數排序靠每一位數字直接分桶' },
  ],
  links: [
    { repo: 'algome1', p: 'a', t: 'Merge Sort', why: 'Θ(n lg n) 的比較式排序' },
    { repo: 'algome2', p: 'f', t: 'Equipments of Kitchen', why: '掃描線 + 排序' },
    { repo: 'algofe', p: 'f', t: 'Oil Pipeline', why: '排序後取中位數' },
  ],
});

// ===== Chapter 8 =====
App.add({
  id: 'ch8', num: '8', short: '搜尋問題', en: 'More Computational Complexity: The Searching Problem', title: '更多計算複雜度：搜尋問題',
  sum: '搜尋的下限、內插搜尋、各種搜尋樹、雜湊，還有找最大最小與第 k 小的選拔問題',
  tags: ['內插搜尋', 'BST', 'AVL', 'B-tree', '2-3 tree', '雜湊', '選拔問題'],
  notes: [
    { t: '搜尋的下限<span class="en">Lower Bounds for Searching</span>', h: ul(['只用比較的搜尋，最差至少 <b>⌊lg n⌋ + 1</b> 次（決策樹<span class="en">decision tree</span>論證）', '平均也至少約 lg n', '二元搜尋已經是最佳', '要更快就要用比較以外的資訊（內插、<span class="en">interpolation</span>雜湊<span class="en">hashing</span>）']) },
    { t: '內插搜尋<span class="en">Interpolation Search</span>', h: fm(`mid = low + ⌊ (x − S[low]) / (S[high] − S[low]) × (high − low) ⌋`) + ul(['像翻字典：找 "Z" 會直接翻到後面', '資料平均分布<span class="en">uniformly distributed</span>時平均 <b>lg(lg n)</b>', '最差（很不平均）退化成 n', '強健內插搜尋<span class="en">robust interpolation search</span>：gap = ⌊(high − low + 1)<sup>1/2</sup>⌋，把 mid 限制在範圍內 → 最差 (lg n)²']) },
    { t: '二元搜尋樹 BST', h: ul(['插入：<span class="en">insertion</span>比較走到空位放下', '刪除：<span class="en">deletion</span>葉子直接刪；一個小孩讓小孩接上；兩個小孩用中序後繼<span class="en">inorder successor</span>取代', '平均深度<span class="en">average depth</span> ≈ 1.38 lg n', '照順序插入會變成一條鏈，最差 Θ(n)', '→ 需要平衡樹<span class="en">balanced tree</span>']) },
    { t: '平衡搜尋樹<span class="en">Balanced Search Trees</span>', h: ul(['<b>AVL</b>：每個節點左右子樹高度差 ≤ 1，用旋轉<span class="en">rotation</span>（LL、RR、LR、RL）維持', '<b>m-way 搜尋樹</b>：每個節點最多 m − 1 個 key、m 個小孩', '<b>B-tree</b>：所有葉子同一層，節點至少半滿，適合硬碟', '<b>2-3 tree</b>：階數 3 的 B-tree，節點有 1 或 2 個 key；滿了就分裂<span class="en">split</span>、中間的往上推', '搜尋、插入、刪除都 Θ(lg n)']) },
    { t: '雜湊 Hashing', h: ul(['h(key) = key mod m，直接算出位置', '碰撞 collision：兩個 key 算出同一格', '開放定址<span class="en">open addressing</span>（線性探測<span class="en">linear probing</span>）或鏈結法 chaining', '負載因子<span class="en">load factor</span> α = n/m 小時平均 Θ(1)', '最差全部撞在一起 Θ(n)']) },
    { t: '選拔問題 Selection', h: ul(['找最大：n − 1 次，已最佳', '同時找最大最小：兩兩一組先比，<b>⌈3n/2⌉ − 2</b> 次', '找次大<span class="en">second largest</span>：錦標賽<span class="en">tournament</span>，冠軍打敗的 ⌈lg n⌉ 人中找最大 → n + ⌈lg n⌉ − 2', '找第 k 小<span class="en">k-th smallest</span>：用 partition，平均 Θ(n)、最差 Θ(n²)', '中位數的中位數<span class="en">median of medians</span>：每 5 個一組找中位數，再遞迴找中位數的中位數當 pivot → 最差 <b>Θ(n)</b>']) },
  ],
  viz: [Z.interp, Z.bst, Z.hash, Z.select, Z.pipeline],
  quiz: [
    { src: '講義', open: 1, q: 'Professor Olay 幫石油公司規劃一條東西向的主管線，穿過有 n 口油井的油田。每口井要用南北向的支管直接接到主管線。給定所有油井的 (x, y) 座標，主管線要放在哪裡才能讓支管總長度最小？請說明如何在<b>線性時間</b>內決定位置', ex: '<b>放在所有油井 y 座標的中位數</b>（n 為偶數時，兩個中間值之間任何位置都可以）。<br>理由：總長 = Σ|y<sub>i</sub> − y₀|。主管線往上移一點，上方的井變短、下方的井變長；只要上下兩邊的井一樣多，總長就不會再變小，所以最佳位置是中位數。x 座標完全不影響答案。<br>用選拔演算法找第 ⌈n/2⌉ 小（中位數的中位數）只要 <b>Θ(n)</b>，不用先排序。上面的「輸油管」互動可以拖拖看，你的 algofe F 也是這題' },
    { q: '只用比較的搜尋演算法，最差情況至少要比較幾次？', opts: ['lg n', '⌊lg n⌋ + 1', 'n/2', 'n'], a: 1, ex: '決策樹論證：二元搜尋已經是最佳' },
    { q: '內插搜尋在資料平均分布時的平均比較次數是？', opts: ['Θ(1)', 'Θ(lg lg n)', 'Θ(lg n)', 'Θ(n)'], a: 1, ex: '但最差會退化成 Θ(n)，所以有強健內插搜尋' },
    { q: 'BST 刪除一個有兩個小孩的節點時，用誰來取代？', opts: ['左小孩', '右小孩', '右子樹最小的節點（中序後繼）', '樹根'], a: 2, ex: '中序後繼（或中序前行者：左子樹最大）可以保持 BST 性質' },
    { q: '同時找出 n 個數的最大值和最小值，最少要比較幾次？', opts: ['2n − 2', '⌈3n/2⌉ − 2', 'n − 1', 'n lg n'], a: 1, ex: '兩兩一組先比（n/2 次），大的那堆找最大、小的那堆找最小，各 n/2 − 1 次' },
    { q: '2-3 tree 的節點滿了（3 個 key）時怎麼處理？', opts: ['刪掉一個', '分裂，中間的 key 往上推', '往旁邊的節點塞', '樹高加 2'], a: 1, ex: '分裂一路往上，樹根分裂時樹高 +1，所以所有葉子永遠同一層' },
  ],
  links: [
    { repo: 'algofe', p: 'f', t: 'Oil Pipeline', why: '就是講義的 Quiz：中位數讓距離總和最小' },
    { repo: 'algome1', p: 'b', t: 'Poster', why: '二元搜尋的應用' },
    { repo: 'algome2', p: 'c', t: 'Counting the Primes', why: '計數陣列：用 key 直接當索引（類似雜湊）' },
  ],
});

// ===== Chapter 9 =====
App.add({
  id: 'ch9', num: '9', short: 'NP 理論', en: 'Computational Complexity and Intractability', title: '難解問題與 NP 理論',
  sum: '有些問題目前找不到多項式時間的解法：P、NP、NP-complete、NP-hard，以及怎麼用近似演算法應付',
  tags: ['P', 'NP', 'NP-complete', 'NP-hard', 'CNF-SAT', '近似演算法', '裝箱'],
  notes: [
    { t: 'Intractable 難解', h: ul(['多項式時間演算法<span class="en">polynomial-time algorithm</span>：W(n) ∈ O(p(n))，p 是多項式', '如果沒有任何多項式時間演算法能解，就叫 <b>intractable</b>', '注意輸入大小要用「位元數<span class="en">number of bits</span>」算：0-1 背包 DP 的 Θ(nW) 對 lg W 是指數<span class="en">exponential</span> → pseudo-polynomial']) },
    { t: '三類問題<span class="en">Three General Categories of Problems</span>', h: ul(['① 已經有多項式演算法：排序、搜尋、最短路徑、MST', '② 已證明是 intractable：例如要輸出指數多個答案的問題、某些不可判定<span class="en">undecidable</span>問題', '③ <b>沒證明 intractable，但也沒人找到多項式演算法</b>：0-1 背包、TSP、Sum-of-Subsets、m 著色、漢米爾頓迴路…', 'NP 理論就是在研究第 ③ 類']) },
    { t: 'P 和 NP<span class="en">The Sets P and NP</span>', h: ul(['只看決策問題 decision problem（答案 yes / no）', '<b>P</b>：多項式時間可以<b>解</b>的', '<b>NP</b>：給一個猜測的答案，多項式時間可以<b>驗證<span class="en">verify</span></b>的（nondeterministic polynomial）', 'P ⊆ NP；P = NP？是最有名的未解問題<span class="en">open problem</span>']) },
    { t: 'NP-complete 與 NP-hard', h: ul(['多項式時間轉換（reduction）A ∝ B：能解 B 就能解 A', '<b>NP-complete</b>：在 NP 裡，而且所有 NP 問題都能轉換成它', '<b>Cook 定理<span class="en">Cook&#39;s theorem</span></b>：CNF-Satisfiability 是 NP-complete（第一個）', '<b>NP-hard</b>：所有 NP 問題都能轉換成它，但它本身不一定在 NP（例如最佳化版<span class="en">optimization version</span>的 TSP）', '只要任一個 NP-complete 有多項式解，P = NP']) },
    { t: '怎麼應付 NP-hard<span class="en">Handling NP-Hard Problems</span>', h: ul(['回溯、分支界限：最差指數，但實際常常可以', '<b>近似演算法</b><span class="en">approximation algorithm</span>：保證離最佳解不遠', 'TSP（滿足三角不等式<span class="en">triangle inequality</span>）：MST 前序走訪<span class="en">preorder traversal</span> ≤ 2·最佳；Christofides 1.5 倍', '<b>裝箱 Bin-Packing</b>：First Fit Decreasing 是簡單又好的近似']) },
    { t: 'P / NP 關係圖<span class="en">P and NP Diagram</span>', h: `<svg viewBox="0 0 320 190" width="100%" style="max-width:360px;display:block;margin:auto"><ellipse cx="150" cy="100" rx="140" ry="82" fill="#ff9e640f" stroke="var(--peach)"/><text x="40" y="40" fill="var(--peach)" font-size="14" font-weight="700">NP</text><ellipse cx="100" cy="110" rx="62" ry="45" fill="#9ece6a1a" stroke="var(--ok)"/><text x="100" y="114" fill="var(--ok)" font-size="13" text-anchor="middle" font-weight="700">P</text><ellipse cx="225" cy="105" rx="52" ry="38" fill="#f7768e1a" stroke="var(--bad)"/><text x="225" y="100" fill="var(--bad)" font-size="12" text-anchor="middle" font-weight="700">NP-</text><text x="225" y="116" fill="var(--bad)" font-size="12" text-anchor="middle" font-weight="700">complete</text></svg><p class="note-src">假設 P ≠ NP 時一般畫成這樣；NP-hard 包含 NP-complete 而且可以超出 NP</p>` },
  ],
  viz: [Z.tspapprox, Z.binpack],
  quiz: [
    { q: '哪一個是第一個被證明為 NP-complete 的問題？', opts: ['TSP', 'CNF-Satisfiability', '0-1 背包', '圖形著色'], a: 1, ex: 'Cook 定理（1971）' },
    { q: 'NP 的意思是？', opts: ['Not Polynomial', '多項式時間可以驗證答案', '一定不能在多項式時間解', '沒有演算法可以解'], a: 1, ex: 'Nondeterministic Polynomial：猜一個答案，可以在多項式時間檢查它對不對' },
    { q: '0-1 背包的 DP 是 Θ(nW)，為什麼它不算多項式時間？', opts: ['因為 n 很大', '輸入 W 只要 lg W 個位元，nW 對輸入大小是指數', '因為有兩個變數', '因為用了陣列'], a: 1, ex: '這叫 pseudo-polynomial：W 每多一個位元，時間就翻倍' },
    { q: '下列敘述何者正確？', opts: ['NP-hard 一定在 NP 裡', '只要一個 NP-complete 問題有多項式解，P = NP', 'P 和 NP 已經被證明不相等', 'TSP 已經有多項式時間演算法'], a: 1, ex: '所有 NP 問題都能多項式轉換到 NP-complete 問題' },
    { q: '滿足三角不等式的 TSP，用 MST 前序走訪的近似解保證不超過最佳解的幾倍？', opts: ['1 倍', '1.5 倍', '2 倍', 'n 倍'], a: 2, ex: '旅程 ≤ 2 × MST 權重 ≤ 2 × 最佳旅程' },
  ],
  links: [],
});

// ===== Chapter X =====
App.add({
  id: 'chx', num: 'X', short: '圖論專題', en: 'Selected Topics: Graph Theory', title: 'Selected Topics：圖論與網路流',
  sum: '圖論基本名詞、最大流 Ford-Fulkerson、二分圖匹配，以及著色在排課、化學品存放上的應用',
  tags: ['圖論', '最大流', 'Ford-Fulkerson', '二分匹配', '著色', 'L(2,1)-labeling'],
  notes: [
    { t: '圖論起源與名詞<span class="en">Graph Terminology</span>', h: ul(['1736 年柯尼斯堡七橋問題<span class="en">Seven Bridges of Königsberg</span>，Euler 證明不可能', '<b>尤拉循環<span class="en">Euler circuit</span></b>：每個點的 degree 都是偶數', '無向圖<span class="en">undirected graph</span> (u, v)、有向圖<span class="en">directed graph</span> &lt;u, v&gt;、multigraph', 'complete graph：任兩點都相鄰，n(n−1)/2 條邊', 'adjacent 相鄰、incident 附著、subgraph 子圖']) },
    { t: '連通與分支度<span class="en">Connectivity and Degree</span>', h: ul(['connected：任兩點都有路徑', 'connected component：最大的連通子圖', 'strongly connected：有向圖中任兩點互相可達', 'degree d(v)；有向圖分 in-degree、out-degree', '表示法：鄰接矩陣<span class="en">adjacency matrix</span>、鄰接串列<span class="en">adjacency list</span>；走訪：BFS、DFS']) },
    { t: 'Flow network', h: ul(['有向圖，每條邊有非負整數容量<span class="en">capacity</span> c<sub>e</sub>', '一個源點<span class="en">source</span> s、一個匯點<span class="en">sink</span> t', '容量限制<span class="en">capacity constraint</span>：0 ≤ f(e) ≤ c<sub>e</sub>', '流量守恆<span class="en">flow conservation</span>：除了 s、t，流進 = 流出', 'v(f) = 從 s 流出的總量；最大流問題<span class="en">maximum flow problem</span>就是讓 v(f) 最大']) },
    { t: 'Residual graph 與 Ford-Fulkerson', h: ul(['正向邊<span class="en">forward edge</span>：f(e) &lt; c<sub>e</sub> 時，剩 c<sub>e</sub> − f(e)', '反向邊<span class="en">backward edge</span>：f(e) > 0 時，可以退回 f(e)', '增廣路徑<span class="en">augmenting path</span>：residual graph 上 s 到 t 的路徑', '沿路推瓶頸容量<span class="en">bottleneck capacity</span>，重複到找不到路徑', '<b>Max-flow = Min-cut</b>；整數容量時 O(m·C)']) },
    { t: '二分圖匹配<span class="en">Bipartite Matching</span>', h: ul(['bipartite graph：點分兩群，邊只連在兩群之間', 'matching：沒有共用端點的邊集合', '加 s 連左邊、右邊連 t，每條邊容量 1 → 最大流 = 最大匹配', '應用：工作分派<span class="en">job assignment</span>、配對']) },
    { t: '著色的應用<span class="en">Applications of Graph Coloring</span>', h: ul(['<b>化學品存放</b>：不能放一起的化學品連邊，顏色 = 倉庫', '<b>排課問題<span class="en">course scheduling</span></b>：同一個學生要修的課連邊，顏色 = 時段', '<b>L(2,1)-labeling</b>：相鄰點標號差 ≥ 2、距離 2 的點差 ≥ 1，用在無線電頻率分配<span class="en">radio frequency assignment</span>', '中國象棋棋盤、Ranking 也可以用圖來建模']) },
  ],
  viz: [Z.maxflow, Z.matching, el => Z.coloring(el, { title: '排課問題：用著色排時段', desc: '同一個學生會修的兩門課連一條邊，顏色就是時段；試著把 m 改成 2 看看排不排得下', g: '演算法 作業系統\n演算法 計算機網路\n作業系統 資料庫\n計算機網路 資料庫\n演算法 機率\n機率 資料庫', m: '3' })],
  quiz: [
    { q: '一個連通無向圖存在尤拉循環的條件是？', opts: ['每個點 degree 都是奇數', '每個點 degree 都是偶數', '邊數是偶數', '點數是偶數'], a: 1, ex: '每次進一個點都要出來，所以 degree 必須是偶數。七橋問題的點都是奇數，所以不可能' },
    { q: 'Residual graph 中的反向邊（backward edge）代表什麼？', opts: ['新增一條管線', '可以把之前推過去的流退回來', '容量變成負的', '這條邊不能用'], a: 1, ex: '反向邊讓演算法有機會修正之前不好的選擇' },
    { q: 'Ford-Fulkerson 什麼時候停止？', opts: ['所有邊都滿了', 'residual graph 找不到 s 到 t 的路徑', '跑 n 次', '流量等於邊數'], a: 1, ex: '找不到增廣路徑時，目前的流就是最大流（= 最小割）' },
    { q: '二分圖最大匹配怎麼轉成最大流？', opts: ['所有邊容量設成無限', '加 s 連左邊、右邊連 t，所有邊容量 1', '把圖反過來', '只留下 degree 最大的點'], a: 1, ex: '容量 1 保證每個點最多配一次' },
    { q: '排課問題中，顏色數代表什麼？', opts: ['教室數', '需要的時段數', '學生數', '老師數'], a: 1, ex: '有衝突的課（連邊）不能同一個時段 → 最少顏色數 = 最少時段數' },
  ],
  links: [
    { repo: 'algome1', p: 'c', t: 'Graph Structures', why: '鄰接矩陣 vs 鄰接串列' },
    { repo: 'algome1', p: 'e', t: 'Graph Traversal I', why: 'BFS：Edmonds-Karp 找增廣路徑就是用它' },
    { repo: 'algome1', p: 'f', t: 'Graph Traversal II', why: 'DFS' },
    { repo: 'algome2', p: 'a', t: 'Quarantine Policy', why: '二維格子也是一種圖（8 方向鄰居）' },
  ],
});
