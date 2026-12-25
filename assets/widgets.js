/* ==========================================================================
   AI Handouts — 12 Interactive Visualization Labs (Vanilla JS + Canvas/SVG)
   ========================================================================== */
(function () {
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }
  function palette() {
    const dark = document.documentElement.classList.contains("dark");
    return {
      dark,
      bg: dark ? "#22211e" : "#ffffff",
      bgSoft: dark ? "#2d2c28" : "#f5f3ec",
      ink: cssVar("--ink") || (dark ? "#ece9e2" : "#1f1e1b"),
      ink2: cssVar("--ink-2") || (dark ? "#c2bdb2" : "#4d4a43"),
      ink3: cssVar("--ink-3") || (dark ? "#8f8a80" : "#85817a"),
      line: cssVar("--line") || (dark ? "#3a3833" : "#e8e4da"),
      accent: cssVar("--accent") || (dark ? "#e08a65" : "#c15f3c"),
      prin: cssVar("--prin") || (dark ? "#7fa8d8" : "#3b6ea8"),
      ex: cssVar("--ex") || (dark ? "#5cc2a6" : "#2f7d6a"),
      warn: cssVar("--warn") || (dark ? "#f07b93" : "#b8354f"),
      exam: cssVar("--exam") || (dark ? "#b98cff" : "#7a4fb0")
    };
  }
  function statHtml(items) {
    return items.map(([k, v]) => `<div class="stat"><div class="stat-k">${k}</div><div class="stat-v">${v}</div></div>`).join("");
  }
  function typeset(el) {
    if (el && window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      window.MathJax.typesetPromise([el]).catch(() => {});
    }
  }

  /* ------------------------------------------------------------------------
     1. Lec02: State-Space Search Lab (BFS / DFS / UCS / Greedy / A*)
     ------------------------------------------------------------------------ */
  function initSearchLab() {
    const wrap = document.getElementById("searchGridWrap");
    if (!wrap) return;
    const R = 7, C = 13;
    const start = [3, 1], goal = [3, 11];
    let algo = "bfs";
    let walls = new Set(["1,5", "2,5", "3,5", "4,5", "5,5"]);
    const mud = new Set(["0,5", "0,6", "1,6", "2,6", "3,6", "4,6", "5,6", "2,7", "3,7", "4,7"]);
    let visitedSet = new Set(), pathSet = new Set();

    const key = (r, c) => `${r},${c}`;
    const cellCost = (r, c) => (mud.has(key(r, c)) ? 4 : 1);

    function renderGrid() {
      const p = palette();
      let html = `<div style="display:grid;grid-template-columns:repeat(${C},1fr);gap:3px;max-width:620px;margin:10px auto;">`;
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          const k = key(r, c);
          let bg = p.bgSoft, fg = p.ink3, txt = "";
          if (mud.has(k)) { bg = p.dark ? "#2c3a2c" : "#e3efe1"; txt = "4"; }
          if (visitedSet.has(k)) bg = p.dark ? "#263648" : "#dce9f8";
          if (pathSet.has(k)) { bg = p.accent; fg = "#fff"; }
          if (walls.has(k)) { bg = p.dark ? "#545049" : "#3f3c37"; fg = "#fff"; txt = ""; }
          if (r === start[0] && c === start[1]) { bg = p.ex; fg = "#fff"; txt = "S"; }
          if (r === goal[0] && c === goal[1]) { bg = p.warn; fg = "#fff"; txt = "G"; }
          html += `<button type="button" data-r="${r}" data-c="${c}" style="aspect-ratio:1;border:1px solid ${p.line};border-radius:5px;background:${bg};color:${fg};font-size:11px;font-weight:700;cursor:pointer;padding:0;">${txt}</button>`;
        }
      }
      html += `</div>`;
      wrap.innerHTML = html;
      wrap.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          const r = +btn.dataset.r, c = +btn.dataset.c, k = key(r, c);
          if ((r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1])) return;
          walls.has(k) ? walls.delete(k) : walls.add(k);
          visitedSet.clear(); pathSet.clear();
          renderGrid();
        });
      });
    }

    function runSearch() {
      visitedSet = new Set(); pathSet = new Set();
      const h = (r, c) => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);
      const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];
      const parent = {};
      const bestG = { [key(...start)]: 0 };
      const frontier = [{ r: start[0], c: start[1], g: 0, f: h(...start) }];
      let expanded = 0, found = false;

      while (frontier.length > 0) {
        let cur;
        if (algo === "bfs") cur = frontier.shift();
        else if (algo === "dfs") cur = frontier.pop();
        else {
          let bestIdx = 0;
          for (let i = 1; i < frontier.length; i++) {
            const ki = algo === "ucs" ? frontier[i].g : (algo === "greedy" ? h(frontier[i].r, frontier[i].c) : frontier[i].f);
            const kb = algo === "ucs" ? frontier[bestIdx].g : (algo === "greedy" ? h(frontier[bestIdx].r, frontier[bestIdx].c) : frontier[bestIdx].f);
            if (ki < kb) bestIdx = i;
          }
          cur = frontier.splice(bestIdx, 1)[0];
        }
        const ck = key(cur.r, cur.c);
        if (visitedSet.has(ck)) continue;
        visitedSet.add(ck);
        expanded++;
        if (cur.r === goal[0] && cur.c === goal[1]) { found = true; break; }

        for (const [dr, dc] of dirs) {
          const nr = cur.r + dr, nc = cur.c + dc, nk = key(nr, nc);
          if (nr < 0 || nr >= R || nc < 0 || nc >= C || walls.has(nk)) continue;
          const ng = cur.g + cellCost(nr, nc);
          if (algo === "bfs" || algo === "dfs" || algo === "greedy") {
            if (!visitedSet.has(nk) && !(nk in parent) && nk !== key(...start)) {
              parent[nk] = ck;
              bestG[nk] = ng;
              frontier.push({ r: nr, c: nc, g: ng, f: ng + h(nr, nc) });
            }
          } else {
            if (!(nk in bestG) || ng < bestG[nk]) {
              bestG[nk] = ng;
              parent[nk] = ck;
              frontier.push({ r: nr, c: nc, g: ng, f: ng + h(nr, nc) });
            }
          }
        }
      }
      let steps = 0, totalCost = 0;
      if (found) {
        let cur = key(...goal);
        while (cur && cur !== key(...start)) {
          pathSet.add(cur);
          const [r, c] = cur.split(",").map(Number);
          totalCost += cellCost(r, c);
          steps++;
          cur = parent[cur];
        }
      }
      renderGrid();
      const names = { bfs: "BFS (队列)", dfs: "DFS (栈)", ucs: "UCS (Dijkstra)", greedy: "Greedy (仅看 h)", astar: "A* (g + 曼哈顿 h)" };
      document.getElementById("searchStats").innerHTML = statHtml([
        ["当前算法", names[algo]],
        ["扩展节点数", expanded],
        ["路径步数", found ? steps : "无解"],
        ["路径总代价", found ? totalCost : "∞"]
      ]);
      document.getElementById("searchOut").innerHTML = found
        ? `<strong>结果分析：</strong>绿色格代表泥地（单步代价=4），浅灰格代价=1。对比可见：<strong>BFS</strong> 只追求步数最少，常直接踩进泥地导致总代价偏高；<strong>UCS 与 A*</strong> 会绕行低代价路径保证最优总代价，而 <strong>A*</strong> 凭借可容许曼哈顿启发式，扩展节点数通常明显少于 UCS！`
        : `目标被障碍墙完全封死，搜索报告 <strong>Failure（无解）</strong>。`;
    }

    document.querySelectorAll("#searchAlgoSeg button").forEach(b => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#searchAlgoSeg button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        algo = b.dataset.algo;
        runSearch();
      });
    });
    document.getElementById("searchRunBtn").addEventListener("click", runSearch);
    document.getElementById("searchResetBtn").addEventListener("click", () => {
      walls = new Set(["1,5", "2,5", "3,5", "4,5", "5,5"]);
      runSearch();
    });
    window.addEventListener("themechange", renderGrid);
    runSearch();
  }

  /* ------------------------------------------------------------------------
     2. Lec03: Linear Regression OLS Lab
     ------------------------------------------------------------------------ */
  function initLRLab() {
    const canvas = document.getElementById("lrCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const defaultPts = () => [[0.8, 1.3], [1.6, 2.0], [2.4, 2.3], [3.3, 3.1], [4.2, 3.6], [5.1, 4.4], [6.0, 4.9]];
    let pts = defaultPts();
    const pad = 42, xMin = -0.5, xMax = 7.5, yMin = -0.5, yMax = 6.5;
    const toX = x => pad + (x - xMin) / (xMax - xMin) * (canvas.width - 2 * pad);
    const toY = y => canvas.height - pad - (y - yMin) / (yMax - yMin) * (canvas.height - 2 * pad);
    const fromX = px => xMin + (px - pad) / (canvas.width - 2 * pad) * (xMax - xMin);
    const fromY = py => yMin + (canvas.height - pad - py) / (canvas.height - 2 * pad) * (yMax - yMin);

    function draw() {
      const p = palette();
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Axes
      ctx.strokeStyle = p.line; ctx.lineWidth = 1;
      for (let gx = 0; gx <= 7; gx++) {
        ctx.beginPath(); ctx.moveTo(toX(gx), pad); ctx.lineTo(toX(gx), canvas.height - pad); ctx.stroke();
      }
      for (let gy = 0; gy <= 6; gy++) {
        ctx.beginPath(); ctx.moveTo(pad, toY(gy)); ctx.lineTo(canvas.width - pad, toY(gy)); ctx.stroke();
      }
      ctx.strokeStyle = p.ink3; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pad, toY(0)); ctx.lineTo(canvas.width - pad, toY(0));
      ctx.moveTo(toX(0), pad); ctx.lineTo(toX(0), canvas.height - pad);
      ctx.stroke();

      // OLS Normal Equation
      const n = pts.length;
      const mx = pts.reduce((s, d) => s + d[0], 0) / n;
      const my = pts.reduce((s, d) => s + d[1], 0) / n;
      let num = 0, den = 0;
      pts.forEach(([x, y]) => { num += (x - mx) * (y - my); den += (x - mx) ** 2; });
      const w1 = den > 1e-9 ? num / den : 0;
      const w0 = my - w1 * mx;

      let sse = 0, sae = 0, sst = 0;
      pts.forEach(([x, y]) => {
        const yh = w0 + w1 * x;
        sse += (y - yh) ** 2;
        sae += Math.abs(y - yh);
        sst += (y - my) ** 2;
        ctx.strokeStyle = p.warn; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(toX(x), toY(y)); ctx.lineTo(toX(x), toY(yh)); ctx.stroke();
      });
      ctx.setLineDash([]);

      // Fitted line
      ctx.strokeStyle = p.accent; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(toX(xMin), toY(w0 + w1 * xMin));
      ctx.lineTo(toX(xMax), toY(w0 + w1 * xMax));
      ctx.stroke();

      // Points
      pts.forEach(([x, y]) => {
        ctx.fillStyle = p.prin;
        ctx.beginPath(); ctx.arc(toX(x), toY(y), 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = p.bg; ctx.lineWidth = 1.5; ctx.stroke();
      });

      const mse = sse / n, mae = sae / n, r2 = sst > 1e-9 ? 1 - sse / sst : 1;
      document.getElementById("lrStats").innerHTML = statHtml([
        ["拟合直线", `y = ${w0.toFixed(2)} + ${w1.toFixed(2)}x`],
        ["MSE (平方误差)", mse.toFixed(4)],
        ["MAE (绝对误差)", mae.toFixed(4)],
        ["决定系数 R²", r2.toFixed(4)]
      ]);
    }

    canvas.addEventListener("click", e => {
      const rect = canvas.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (canvas.width / rect.width);
      const py = (e.clientY - rect.top) * (canvas.height / rect.height);
      const x = fromX(px), y = fromY(py);
      if (x >= xMin && x <= xMax && y >= yMin && y <= yMax) {
        pts.push([x, y]);
        draw();
      }
    });
    document.getElementById("lrOutlierBtn").addEventListener("click", () => { pts.push([6.6, 0.3]); draw(); });
    document.getElementById("lrHWBtn").addEventListener("click", () => { pts = [[0, 1], [1, 2], [2, 2]]; draw(); });
    document.getElementById("lrResetBtn").addEventListener("click", () => { pts = defaultPts(); draw(); });
    window.addEventListener("themechange", draw);
    draw();
  }

  /* ------------------------------------------------------------------------
     3. Lec04: Gradient Descent Step-Size Lab
     ------------------------------------------------------------------------ */
  function initGDLab() {
    const canvas = document.getElementById("gdCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const alphaEl = document.getElementById("gdAlpha");
    const x0El = document.getElementById("gdX0");
    const f = x => x * x - 2 * x + 2;
    const df = x => 2 * x - 2;

    function draw() {
      const p = palette();
      const alpha = parseFloat(alphaEl.value);
      const x0 = parseFloat(x0El.value) || 0;
      document.getElementById("gdAlphaVal").textContent = alpha.toFixed(2);

      const xs = [x0];
      for (let k = 0; k < 10; k++) {
        const next = xs[k] - alpha * df(xs[k]);
        xs.push(next);
        if (Math.abs(next) > 30) break;
      }

      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const pad = 40, xMin = -3, xMax = 5, yMin = 0, yMax = 14;
      const toX = x => pad + (x - xMin) / (xMax - xMin) * (canvas.width - 2 * pad);
      const toY = y => canvas.height - pad - (y - yMin) / (yMax - yMin) * (canvas.height - 2 * pad);

      // Axes
      ctx.strokeStyle = p.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, toY(0)); ctx.lineTo(canvas.width - pad, toY(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toX(1), pad); ctx.lineTo(toX(1), canvas.height - pad); ctx.stroke();

      // Parabola
      ctx.strokeStyle = p.prin; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const x = xMin + (xMax - xMin) * i / 200;
        const y = f(x);
        if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();

      // Trajectory
      ctx.strokeStyle = p.accent; ctx.lineWidth = 2;
      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i], b = xs[i + 1];
        if (Math.abs(a) > 8 && Math.abs(b) > 8) continue;
        ctx.beginPath();
        ctx.moveTo(toX(a), toY(Math.min(yMax, f(a))));
        ctx.lineTo(toX(b), toY(Math.min(yMax, f(b))));
        ctx.stroke();
      }
      xs.slice(0, 7).forEach((x, i) => {
        if (x < xMin - 0.5 || x > xMax + 0.5) return;
        ctx.fillStyle = i === 0 ? p.ex : p.accent;
        ctx.beginPath(); ctx.arc(toX(x), toY(Math.min(yMax, f(x))), 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.ink; ctx.font = "11px monospace";
        ctx.fillText(`x${i}`, toX(x) + 6, toY(Math.min(yMax, f(x))) - 6);
      });

      const h = 1 - 2 * alpha;
      let status = Math.abs(h) < 1e-6 ? "一步精确最优！" : (h > 0 && h < 1 ? "单调收敛" : (h < 0 && h > -1 ? "阻尼振荡收敛" : (Math.abs(h) === 1 ? "等幅永久震荡" : "发散！")));
      document.getElementById("gdStats").innerHTML = statHtml([
        ["收缩因子 h(α)=1-2α", h.toFixed(2)],
        ["迭代点 x₁", xs[1].toFixed(3)],
        ["迭代点 x₂", (xs[2] !== undefined ? xs[2].toFixed(3) : "溢出")],
        ["收敛形态", status]
      ]);
      const gdOut = document.getElementById("gdOut");
      gdOut.innerHTML = `因 $f''(x)=2$，光滑常数 $L=2$。收敛区间为 $0 &lt; \\alpha &lt; 2/L = 1$；最优固定步长 $\\alpha = 1/L = 0.50$ 时 $h(\\alpha)=0$，一次更新即精确落到 $x^*=1$。`;
      typeset(gdOut);
    }

    alphaEl.addEventListener("input", draw);
    x0El.addEventListener("input", draw);
    document.getElementById("gdExamPreset").addEventListener("click", () => { alphaEl.value = 0.50; x0El.value = 2; draw(); });
    document.getElementById("gdOscPreset").addEventListener("click", () => { alphaEl.value = 0.85; x0El.value = 0; draw(); });
    document.getElementById("gdDivPreset").addEventListener("click", () => { alphaEl.value = 1.10; x0El.value = 0; draw(); });
    window.addEventListener("themechange", draw);
    draw();
  }

  /* ------------------------------------------------------------------------
     4. Lec05: Ridge vs LASSO Soft-Thresholding Lab
     ------------------------------------------------------------------------ */
  function initRegLab() {
    const canvas = document.getElementById("regCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const lamEl = document.getElementById("regLam");
    const zEl = document.getElementById("regZ");

    function draw() {
      const p = palette();
      const lam = parseFloat(lamEl.value);
      const z = parseFloat(zEl.value);
      document.getElementById("regLamVal").textContent = lam.toFixed(2);
      document.getElementById("regZVal").textContent = z.toFixed(2);

      const soft = v => Math.sign(v) * Math.max(Math.abs(v) - lam, 0);
      const ridge = v => v / (1 + lam);

      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Left Panel: 1D Shrinkage curve (0..340)
      const cx = 175, cy = 140, scale = 42;
      ctx.strokeStyle = p.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(25, cy); ctx.lineTo(325, cy); ctx.moveTo(cx, 20); ctx.lineTo(cx, 255); ctx.stroke();

      // OLS y = z (dashed)
      ctx.strokeStyle = p.ink3; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx - 3 * scale, cy + 3 * scale); ctx.lineTo(cx + 3 * scale, cy - 3 * scale); ctx.stroke();
      ctx.setLineDash([]);

      // Ridge
      ctx.strokeStyle = p.prin; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - 3 * scale, cy - ridge(-3) * scale);
      ctx.lineTo(cx + 3 * scale, cy - ridge(3) * scale);
      ctx.stroke();

      // LASSO soft-thresholding
      ctx.strokeStyle = p.accent; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const v = -3 + 6 * i / 120;
        const px = cx + v * scale, py = cy - soft(v) * scale;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Current z points
      ctx.fillStyle = p.prin; ctx.beginPath(); ctx.arc(cx + z * scale, cy - ridge(z) * scale, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.accent; ctx.beginPath(); ctx.arc(cx + z * scale, cy - soft(z) * scale, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.ink2; ctx.font = "12px sans-serif";
      ctx.fillText("左：1D 收缩曲线 (蓝 Ridge / 橙 LASSO)", 42, 22);

      // Right Panel: 2D Geometry (350..650)
      const rx = 500, ry = 140, rad = Math.max(24, 78 - lam * 20);
      ctx.strokeStyle = p.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(370, ry); ctx.lineTo(630, ry); ctx.moveTo(rx, 25); ctx.lineTo(rx, 250); ctx.stroke();
      // L2 circle
      ctx.strokeStyle = p.prin; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rx, ry, rad, 0, Math.PI * 2); ctx.stroke();
      // L1 diamond
      ctx.strokeStyle = p.accent; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(rx, ry - rad); ctx.lineTo(rx + rad, ry); ctx.lineTo(rx, ry + rad); ctx.lineTo(rx - rad, ry); ctx.closePath();
      ctx.stroke();
      // Elliptical contours centered at (rx+68, ry-72)
      ctx.strokeStyle = p.ink3; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
      [25, 48, 72].forEach(r => {
        ctx.beginPath(); ctx.ellipse(rx + 56, ry - 72, r * 1.15, r * 0.72, -0.35, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.setLineDash([]);
      // Highlight L1 corner tangent at (rx, ry-rad)
      ctx.fillStyle = p.accent; ctx.beginPath(); ctx.arc(rx, ry - rad, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.ink2; ctx.font = "12px sans-serif";
      ctx.fillText("右：2D 菱形顶点易落于坐标轴 (w₁=0)", 385, 22);

      document.getElementById("regStats").innerHTML = statHtml([
        ["无正则 OLS z", z.toFixed(3)],
        ["Ridge 解 z/(1+λ)", ridge(z).toFixed(3)],
        ["LASSO 软阈值 S_λ(z)", soft(z).toFixed(3)],
        ["是否精确稀疏归零", Math.abs(z) <= lam ? "是 (w*=0)" : "否"]
      ]);
    }

    lamEl.addEventListener("input", draw);
    zEl.addEventListener("input", draw);
    window.addEventListener("themechange", draw);
    draw();
  }

  /* ------------------------------------------------------------------------
     5. Lec06: ROC-AUC & Threshold Lab (HW2 Problem 2)
     ------------------------------------------------------------------------ */
  function initROCLab() {
    const canvas = document.getElementById("rocCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const tauEl = document.getElementById("rocTau");
    const data = [
      { id: 1, y: 1, s: 0.95 }, { id: 2, y: 0, s: 0.90 }, { id: 3, y: 1, s: 0.80 }, { id: 4, y: 0, s: 0.70 },
      { id: 5, y: 1, s: 0.60 }, { id: 6, y: 0, s: 0.40 }, { id: 7, y: 0, s: 0.30 }, { id: 8, y: 0, s: 0.10 }
    ];
    const P = 3, N = 5;

    function metrics(tau) {
      let tp = 0, fp = 0, tn = 0, fn = 0;
      data.forEach(d => {
        const pred = d.s >= tau ? 1 : 0;
        if (pred === 1 && d.y === 1) tp++;
        else if (pred === 1 && d.y === 0) fp++;
        else if (pred === 0 && d.y === 0) tn++;
        else fn++;
      });
      const acc = (tp + tn) / (P + N);
      const pre = tp + fp > 0 ? tp / (tp + fp) : NaN;
      const rec = tp / P;
      const fpr = fp / N;
      const f1 = (!isNaN(pre) && pre + rec > 0) ? 2 * pre * rec / (pre + rec) : 0;
      return { tp, fp, tn, fn, acc, pre, rec, fpr, f1 };
    }

    function draw() {
      const p = palette();
      const tau = parseFloat(tauEl.value);
      document.getElementById("rocTauVal").textContent = tau.toFixed(2);
      const m = metrics(tau);

      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Left: Score bar chart
      const lx = 36, ly = 225, lw = 290, lh = 175;
      ctx.strokeStyle = p.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + lw, ly); ctx.stroke();
      data.forEach((d, i) => {
        const bx = lx + 12 + i * 34;
        const bh = d.s * lh;
        ctx.fillStyle = d.y === 1 ? p.accent : p.prin;
        ctx.globalAlpha = d.s >= tau ? 0.92 : 0.32;
        ctx.fillRect(bx, ly - bh, 22, bh);
        ctx.globalAlpha = 1;
        ctx.fillStyle = p.ink2; ctx.font = "11px monospace";
        ctx.fillText(`#${d.id}`, bx + 3, ly + 15);
        ctx.fillText(d.y ? "+" : "-", bx + 7, ly - bh - 5);
      });
      // Threshold line
      const ty = ly - tau * lh;
      ctx.strokeStyle = p.warn; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, ty); ctx.lineTo(lx + lw, ty); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = p.warn; ctx.font = "12px monospace";
      ctx.fillText(`τ=${tau.toFixed(2)}`, lx + lw - 48, ty - 5);
      ctx.fillStyle = p.ink2; ctx.font = "12px sans-serif";
      ctx.fillText("左：8 样本分数（橙=正类, 蓝=负类）", lx, 22);

      // Right: ROC curve
      const rx = 415, ry = 225, rs = 185;
      ctx.strokeStyle = p.line; ctx.lineWidth = 1.2;
      ctx.strokeRect(rx, ry - rs, rs, rs);
      // Diagonal random guess
      ctx.strokeStyle = p.ink3; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + rs, ry - rs); ctx.stroke();
      ctx.setLineDash([]);

      // Exact ROC points
      const rocPts = [[0, 0], [0, 1 / 3], [0.2, 1 / 3], [0.2, 2 / 3], [0.4, 2 / 3], [0.4, 1], [1, 1]];
      ctx.fillStyle = p.accent; ctx.globalAlpha = 0.14;
      ctx.beginPath(); ctx.moveTo(rx, ry);
      rocPts.forEach(([x, y]) => ctx.lineTo(rx + x * rs, ry - y * rs));
      ctx.lineTo(rx + rs, ry); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = p.accent; ctx.lineWidth = 2.5;
      ctx.beginPath();
      rocPts.forEach(([x, y], idx) => {
        const px = rx + x * rs, py = ry - y * rs;
        idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Current operating point
      ctx.fillStyle = p.warn;
      ctx.beginPath(); ctx.arc(rx + m.fpr * rs, ry - m.rec * rs, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.ink2; ctx.font = "12px sans-serif";
      ctx.fillText("右：ROC 曲线 (AUC = 0.80)", rx, 22);
      ctx.fillText("FPR", rx + rs / 2 - 10, ry + 18);

      document.getElementById("rocStats").innerHTML = statHtml([
        ["TP / FP / TN / FN", `${m.tp} / ${m.fp} / ${m.tn} / ${m.fn}`],
        ["Accuracy", m.acc.toFixed(3)],
        ["Precision", isNaN(m.pre) ? "N/A (0/0)" : m.pre.toFixed(3)],
        ["Recall (TPR) / FPR", `${m.rec.toFixed(3)} / ${m.fpr.toFixed(3)}`],
        ["F1 Score", m.f1.toFixed(3)]
      ]);
      const rocOut = document.getElementById("rocOut");
      rocOut.innerHTML = `对比 HW2(a) $\\tau=0.50$（Pre = 3/5 = <strong>0.600</strong>, Rec = 1.000）与 HW2(c) $\\tau=0.85$（Pre = 1/2 = <strong>0.500</strong>, Rec = 0.333）：提高阈值时 Recall 与 FPR 必单调下降，但 <strong>Precision 反而降低了</strong>！`;
      typeset(rocOut);
    }

    tauEl.addEventListener("input", draw);
    document.getElementById("rocBtn50").addEventListener("click", () => { tauEl.value = 0.50; draw(); });
    document.getElementById("rocBtn85").addEventListener("click", () => { tauEl.value = 0.85; draw(); });
    window.addEventListener("themechange", draw);
    draw();
  }

  /* ------------------------------------------------------------------------
     6. Lec07: Hard-Margin SVM & Kernel Mapping Lab
     ------------------------------------------------------------------------ */
  function initSVMLab() {
    const canvas = document.getElementById("svmCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const shiftEl = document.getElementById("svmShift");
    let mode = "1d";

    function draw() {
      const p = palette();
      const xp = parseFloat(shiftEl.value);
      document.getElementById("svmShiftVal").textContent = xp.toFixed(1);
      document.getElementById("svmShiftWrap").style.display = mode === "1d" ? "inline-flex" : "none";

      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (mode === "1d") {
        const xm = -1.0;
        const mid = (xm + xp) / 2;
        const halfGap = (xp - xm) / 2;
        const w = 1 / halfGap, b = -w * mid;
        const toX = x => 70 + (x + 3) / 7 * 520;
        const cy = 135;

        // Margin shaded band
        ctx.fillStyle = p.accent; ctx.globalAlpha = 0.13;
        ctx.fillRect(toX(xm), 45, toX(xp) - toX(xm), 175);
        ctx.globalAlpha = 1;

        // Number line
        ctx.strokeStyle = p.ink3; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(620, cy); ctx.stroke();
        for (let t = -3; t <= 4; t++) {
          ctx.beginPath(); ctx.moveTo(toX(t), cy - 5); ctx.lineTo(toX(t), cy + 5); ctx.stroke();
          ctx.fillStyle = p.ink3; ctx.font = "12px monospace"; ctx.fillText(String(t), toX(t) - 5, cy + 24);
        }

        // Decision boundary
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(toX(mid), 42); ctx.lineTo(toX(mid), 220); ctx.stroke();

        // Samples
        const pts = [[-2, -1, false], [xm, -1, true], [xp, 1, true], [3, 1, false]];
        pts.forEach(([x, y, sv]) => {
          const px = toX(x);
          if (sv) {
            ctx.strokeStyle = p.accent; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(px, cy, 13, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = y > 0 ? p.ex : p.prin;
          ctx.beginPath(); ctx.arc(px, cy, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.ink; ctx.font = "12px monospace";
          ctx.fillText(sv ? `SV (${x.toFixed(1)})` : `λ=0 (${x})`, px - 26, cy - 22);
        });

        document.getElementById("svmStats").innerHTML = statHtml([
          ["最优权重 w*", w.toFixed(3)],
          ["最优偏置 b*", b.toFixed(3)],
          ["决策边界 x = -b/w", mid.toFixed(3)],
          ["间隔总宽度 2/|w*|", (2 / w).toFixed(3)]
        ]);
      } else if (mode === "2d") {
        // 2D linearly separable illustration
        const neg = [[110, 195], [160, 210], [180, 145], [220, 190]];
        const pos = [[430, 80], [490, 95], [420, 145], [520, 130]];
        // Margin lines parallel to slope -0.6
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(210, 245); ctx.lineTo(420, 20); ctx.stroke();
        ctx.strokeStyle = p.ink3; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(135, 245); ctx.lineTo(345, 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(285, 245); ctx.lineTo(495, 20); ctx.stroke();
        ctx.setLineDash([]);

        neg.forEach(([x, y], i) => {
          if (i === 2) { ctx.strokeStyle = p.accent; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.stroke(); }
          ctx.fillStyle = p.prin; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
        });
        pos.forEach(([x, y], i) => {
          if (i === 2) { ctx.strokeStyle = p.accent; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.stroke(); }
          ctx.fillStyle = p.ex; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = p.ink2; ctx.font = "13px sans-serif";
        ctx.fillText("实线：wᵀx+b = 0  |  虚线：wᵀx+b = ±1（圆圈标出支持向量 λᵢ > 0）", 120, 28);
        document.getElementById("svmStats").innerHTML = statHtml([
          ["非支持向量", "λᵢ = 0（删去不影响边界）"],
          ["支持向量", "yᵢ(wᵀxᵢ+b) = 1, λᵢ > 0"],
          ["间隔总宽度", "2 / ‖w*‖"]
        ]);
      } else {
        // RBF / Polynomial lift: left concentric 2D, right lifted 1D radius z=x1^2+x2^2
        const cx = 165, cy = 140;
        for (let a = 0; a < 10; a++) {
          const th = a * Math.PI * 2 / 10;
          ctx.fillStyle = p.ex; ctx.beginPath(); ctx.arc(cx + 35 * Math.cos(th), cy + 35 * Math.sin(th), 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.prin; ctx.beginPath(); ctx.arc(cx + 82 * Math.cos(th), cy + 82 * Math.sin(th), 5.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = p.ink2; ctx.font = "12px sans-serif";
        ctx.fillText("原空间 (x₁, x₂)：线性不可分", 88, 28);
        ctx.fillText("φ(x) = (x₁, x₂, x₁²+x₂²) →", 285, 145);

        // Right side lifted height
        const rx = 460;
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(410, 145); ctx.lineTo(620, 145); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = p.ex; ctx.beginPath(); ctx.arc(430 + i * 24, 185 + (i % 2) * 10, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.prin; ctx.beginPath(); ctx.arc(430 + i * 24, 75 + (i % 2) * 14, 5.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = p.ink2; ctx.fillText("升维后：水平超平面轻松线性可分！", 418, 28);
        document.getElementById("svmStats").innerHTML = statHtml([
          ["核技巧本质", "K(u,v) = φ(u)ᵀφ(v)"],
          ["常用非线性核", "多项式核 & 高斯 RBF 核"],
          ["求解视角", "对偶问题（规避显式高维映射）"]
        ]);
      }
    }

    document.querySelectorAll("#svmModeSeg button").forEach(b => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#svmModeSeg button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        mode = b.dataset.mode;
        draw();
      });
    });
    shiftEl.addEventListener("input", draw);
    window.addEventListener("themechange", draw);
    draw();
  }

  /* ------------------------------------------------------------------------
     7. Lec08: Decision Tree Impurity & Random Forest Variance Lab
     ------------------------------------------------------------------------ */
  function initTreeSLTLab() {
    const canvas = document.getElementById("sltCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rhoEl = document.getElementById("rfRho");
    const sigEl = document.getElementById("rfSig");
    const mEl = document.getElementById("rfM");
    let mode = "rf";

    function draw() {
      const p = palette();
      document.getElementById("rfCtrls").style.display = mode === "rf" ? "flex" : "none";
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const pad = 46, w = canvas.width - 2 * pad, h = canvas.height - 2 * pad;

      if (mode === "rf") {
        const rho = parseFloat(rhoEl.value);
        const sig2 = parseFloat(sigEl.value);
        const m = parseInt(mEl.value, 10);
        document.getElementById("rfRhoVal").textContent = rho.toFixed(2);
        document.getElementById("rfSigVal").textContent = String(sig2);
        document.getElementById("rfMVal").textContent = String(m);

        const varOf = k => rho * sig2 + ((1 - rho) / k) * sig2;
        const lim = rho * sig2;
        const curV = varOf(m);

        ctx.strokeStyle = p.line; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, pad + h); ctx.lineTo(pad + w, pad + h); ctx.stroke();

        // Asymptote rho*sig2
        const ay = pad + h - (lim / sig2) * h;
        ctx.strokeStyle = p.warn; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(pad, ay); ctx.lineTo(pad + w, ay); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = p.warn; ctx.font = "12px monospace";
        ctx.fillText(`极限下限 ρσ² = ${lim.toFixed(2)}`, pad + w - 155, ay - 6);

        // Curve
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let k = 1; k <= 50; k++) {
          const px = pad + ((k - 1) / 49) * w;
          const py = pad + h - (varOf(k) / sig2) * h;
          k === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Current m point
        const mx = pad + ((m - 1) / 49) * w, my = pad + h - (curV / sig2) * h;
        ctx.fillStyle = p.ex; ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.ink2; ctx.font = "12px sans-serif";
        ctx.fillText("集成方差 Var(F̄ₘ) = ρσ² + (1-ρ)σ²/m 随树数 m 的衰减曲线", pad + 10, 24);

        document.getElementById("sltStats").innerHTML = statHtml([
          ["当前方差 Var(F̄ₘ)", curV.toFixed(3)],
          ["m→∞ 不可约下限 ρσ²", lim.toFixed(3)],
          ["较单树方差降幅", `${((1 - curV / sig2) * 100).toFixed(1)}%`]
        ]);
      } else {
        ctx.strokeStyle = p.line; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, pad + h); ctx.lineTo(pad + w, pad + h); ctx.stroke();
        const ent = q => (q <= 0 || q >= 1) ? 0 : -(q * Math.log2(q) + (1 - q) * Math.log2(1 - q));
        const gini = q => 2 * q * (1 - q);

        // Entropy
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const q = i / 100;
          const px = pad + q * w, py = pad + h - ent(q) * h;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Gini
        ctx.strokeStyle = p.prin; ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const q = i / 100;
          const px = pad + q * w, py = pad + h - gini(q) * h;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.fillStyle = p.ink2; ctx.font = "12px sans-serif";
        ctx.fillText("橙线：二元熵 Ent(p) ∈ [0, 1]（凹函数 ⇒ 信息增益 ≥ 0）  |  蓝线：Gini(p) = 2p(1-p) ∈ [0, 0.5]", pad + 10, 24);
        document.getElementById("sltStats").innerHTML = statHtml([
          ["Ent(0.5) 最大值", "1.000"],
          ["Gini(0.5) 最大值", "0.500"],
          ["纯节点 (p=0 或 1)", "Ent = Gini = 0（永不为负）"]
        ]);
      }
    }

    document.querySelectorAll("#sltModeSeg button").forEach(b => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#sltModeSeg button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        mode = b.dataset.mode;
        draw();
      });
    });
    [rhoEl, sigEl, mEl].forEach(el => el.addEventListener("input", draw));
    window.addEventListener("themechange", draw);
    draw();
  }

  /* ------------------------------------------------------------------------
     8. Lec09: PCA Projection & K-Means Stepper Lab (Final Exam #3 & #4)
     ------------------------------------------------------------------------ */
  function initUnsupLab() {
    const canvas = document.getElementById("unsupCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const angleEl = document.getElementById("pcaAngle");
    let mode = "pca";

    // Final Exam #4 centered data
    const pcaPts = [[-2, -1], [-1, -2], [0, 0], [1, 2], [2, 1]];

    // Final Exam #3 K-Means data
    const kmPts = [{ n: "A", x: 2, y: 1 }, { n: "B", x: 2, y: 3 }, { n: "C", x: 6, y: 2 }, { n: "D", x: 7, y: 3 }];
    let kmStep = 0;
    let c1 = [2, 1], c2 = [7, 3];
    let assign = [0, 0, 1, 1];

    function draw() {
      const p = palette();
      document.getElementById("pcaCtrls").style.display = mode === "pca" ? "flex" : "none";
      document.getElementById("kmCtrls").style.display = mode === "kmeans" ? "flex" : "none";
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (mode === "pca") {
        const deg = parseFloat(angleEl.value);
        document.getElementById("pcaAngleVal").textContent = `${deg}°`;
        const rad = deg * Math.PI / 180;
        const wx = Math.cos(rad), wy = Math.sin(rad);
        const cx = canvas.width / 2, cy = canvas.height / 2, sc = 46;

        // Axes
        ctx.strokeStyle = p.line; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(canvas.width - 40, cy); ctx.moveTo(cx, 18); ctx.lineTo(cx, canvas.height - 18); ctx.stroke();

        // Projection line
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx - wx * 230, cy + wy * 230); ctx.lineTo(cx + wx * 230, cy - wy * 230); ctx.stroke();

        let sumSq = 0;
        pcaPts.forEach(([x, y]) => {
          const proj = x * wx + y * wy;
          sumSq += proj * proj;
          const px = proj * wx, py = proj * wy;
          ctx.strokeStyle = p.ink3; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(cx + x * sc, cy - y * sc); ctx.lineTo(cx + px * sc, cy - py * sc); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = p.accent; ctx.beginPath(); ctx.arc(cx + px * sc, cy - py * sc, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.prin; ctx.beginPath(); ctx.arc(cx + x * sc, cy - y * sc, 6, 0, Math.PI * 2); ctx.fill();
        });
        const variance = sumSq / pcaPts.length;
        document.getElementById("unsupStats").innerHTML = statHtml([
          ["单位方向 w(θ)", `(${wx.toFixed(3)}, ${wy.toFixed(3)})`],
          ["当前投影方差 wᵀΣw", variance.toFixed(3)],
          ["理论最大特征值 λ₁", "3.600 (θ = 45°)"],
          ["方差保留比例", `${(variance / 4.0 * 100).toFixed(1)}%`]
        ]);
      } else {
        const toX = x => 70 + x * 68, toY = y => 230 - y * 50;
        ctx.strokeStyle = p.line; ctx.lineWidth = 1;
        for (let gx = 0; gx <= 8; gx++) { ctx.beginPath(); ctx.moveTo(toX(gx), 25); ctx.lineTo(toX(gx), 235); ctx.stroke(); }
        for (let gy = 0; gy <= 4; gy++) { ctx.beginPath(); ctx.moveTo(55, toY(gy)); ctx.lineTo(620, toY(gy)); ctx.stroke(); }

        kmPts.forEach((pt, i) => {
          const col = kmStep === 0 ? p.ink3 : (assign[i] === 0 ? p.prin : p.ex);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(toX(pt.x), toY(pt.y), 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p.ink; ctx.font = "12px monospace";
          ctx.fillText(`${pt.n}(${pt.x},${pt.y})`, toX(pt.x) + 9, toY(pt.y) - 6);
        });
        // Centroids
        [[c1, p.prin, "μ₁"], [c2, p.ex, "μ₂"]].forEach(([c, col, lbl]) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.6;
          const x = toX(c[0]), y = toY(c[1]);
          ctx.beginPath(); ctx.moveTo(x - 9, y - 9); ctx.lineTo(x + 9, y + 9); ctx.moveTo(x + 9, y - 9); ctx.lineTo(x - 9, y + 9); ctx.stroke();
          ctx.fillStyle = col; ctx.font = "bold 12px monospace";
          ctx.fillText(`${lbl}(${c[0].toFixed(1)},${c[1].toFixed(1)})`, x - 20, y + 22);
        });
        document.getElementById("unsupStats").innerHTML = statHtml([
          ["迭代轮次", `Step ${kmStep}`],
          ["簇 1 中心 μ₁", `(${c1[0].toFixed(2)}, ${c1[1].toFixed(2)})`],
          ["簇 2 中心 μ₂", `(${c2[0].toFixed(2)}, ${c2[1].toFixed(2)})`],
          ["当前划分", kmStep === 0 ? "初始中心 A, D" : "C₁={A,B}, C₂={C,D}（已收敛）"]
        ]);
      }
    }

    document.querySelectorAll("#unsupModeSeg button").forEach(b => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#unsupModeSeg button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        mode = b.dataset.mode;
        draw();
      });
    });
    angleEl.addEventListener("input", draw);
    document.getElementById("pcaBestBtn").addEventListener("click", () => { angleEl.value = 45; draw(); });
    document.getElementById("kmStepBtn").addEventListener("click", () => {
      assign = kmPts.map(pt => {
        const d1 = (pt.x - c1[0]) ** 2 + (pt.y - c1[1]) ** 2;
        const d2 = (pt.x - c2[0]) ** 2 + (pt.y - c2[1]) ** 2;
        return d1 <= d2 ? 0 : 1;
      });
      const g1 = kmPts.filter((_, i) => assign[i] === 0);
      const g2 = kmPts.filter((_, i) => assign[i] === 1);
      if (g1.length) c1 = [g1.reduce((s, a) => s + a.x, 0) / g1.length, g1.reduce((s, a) => s + a.y, 0) / g1.length];
      if (g2.length) c2 = [g2.reduce((s, a) => s + a.x, 0) / g2.length, g2.reduce((s, a) => s + a.y, 0) / g2.length];
      kmStep++;
      draw();
    });
    document.getElementById("kmResetBtn").addEventListener("click", () => { kmStep = 0; c1 = [2, 1]; c2 = [7, 3]; draw(); });
    window.addEventListener("themechange", draw);
    draw();
  }

  /* ------------------------------------------------------------------------
     9. Lec10-11: Backpropagation Computation Graph Tracker (Final Exam #5)
     ------------------------------------------------------------------------ */
  function initBPLab() {
    const svg = document.getElementById("bpSvg");
    if (!svg) return;
    const ids = ["bpX1", "bpX2", "bpW11", "bpW12", "bpV1"];
    const sig = z => 1 / (1 + Math.exp(-z));

    function update() {
      const p = palette();
      const x1 = parseFloat(document.getElementById("bpX1").value) || 0;
      const x2 = parseFloat(document.getElementById("bpX2").value) || 0;
      const w11 = parseFloat(document.getElementById("bpW11").value) || 0;
      const w12 = parseFloat(document.getElementById("bpW12").value) || 0;
      const w21 = -0.5, w22 = -0.5;
      const w1 = parseFloat(document.getElementById("bpV1").value) || 0;
      const w2 = 1.0, y = 0.5;

      const z1 = w11 * x1 + w12 * x2;
      const z2 = w21 * x1 + w22 * x2;
      const v1 = sig(z1), v2 = sig(z2);
      const f = w1 * v1 + w2 * v2;
      const loss = 0.5 * (f - y) ** 2;

      const dLdf = f - y;
      const dLdv1 = dLdf * w1;
      const dLdz1 = dLdv1 * v1 * (1 - v1);
      const dLdw11 = dLdz1 * x1;

      svg.innerHTML = `
        <defs><marker id="arrBP" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="${p.ink3}"/></marker></defs>
        <line x1="115" y1="65" x2="275" y2="65" stroke="${p.accent}" stroke-width="2.5" marker-end="url(#arrBP)"/>
        <line x1="115" y1="165" x2="275" y2="75" stroke="${p.ink3}" stroke-width="1.5" marker-end="url(#arrBP)"/>
        <line x1="115" y1="65" x2="275" y2="155" stroke="${p.ink3}" stroke-width="1.5" marker-end="url(#arrBP)"/>
        <line x1="115" y1="165" x2="275" y2="165" stroke="${p.ink3}" stroke-width="1.5" marker-end="url(#arrBP)"/>
        <line x1="345" y1="65" x2="495" y2="110" stroke="${p.accent}" stroke-width="2.5" marker-end="url(#arrBP)"/>
        <line x1="345" y1="165" x2="495" y2="122" stroke="${p.ink3}" stroke-width="1.5" marker-end="url(#arrBP)"/>
        <text x="172" y="55" fill="${p.accent}" font-size="12" font-family="monospace">w₁₁=${w11.toFixed(2)}</text>
        <text x="405" y="78" fill="${p.accent}" font-size="12" font-family="monospace">w₁⁽²⁾=${w1.toFixed(2)}</text>

        <circle cx="85" cy="65" r="28" fill="${p.bgSoft}" stroke="${p.ex}" stroke-width="2"/>
        <text x="85" y="61" text-anchor="middle" fill="${p.ink}" font-size="12" font-weight="700">x₁</text>
        <text x="85" y="77" text-anchor="middle" fill="${p.ex}" font-size="12" font-family="monospace">${x1.toFixed(2)}</text>

        <circle cx="85" cy="165" r="28" fill="${p.bgSoft}" stroke="${p.ex}" stroke-width="2"/>
        <text x="85" y="161" text-anchor="middle" fill="${p.ink}" font-size="12" font-weight="700">x₂</text>
        <text x="85" y="177" text-anchor="middle" fill="${p.ex}" font-size="12" font-family="monospace">${x2.toFixed(2)}</text>

        <circle cx="310" cy="65" r="34" fill="${p.bgSoft}" stroke="${p.prin}" stroke-width="2.2"/>
        <text x="310" y="59" text-anchor="middle" fill="${p.ink}" font-size="12" font-weight="700">v₁⁽¹⁾</text>
        <text x="310" y="76" text-anchor="middle" fill="${p.prin}" font-size="12" font-family="monospace">${v1.toFixed(3)}</text>

        <circle cx="310" cy="165" r="34" fill="${p.bgSoft}" stroke="${p.prin}" stroke-width="1.8"/>
        <text x="310" y="159" text-anchor="middle" fill="${p.ink}" font-size="12" font-weight="700">v₂⁽¹⁾</text>
        <text x="310" y="176" text-anchor="middle" fill="${p.prin}" font-size="12" font-family="monospace">${v2.toFixed(3)}</text>

        <circle cx="535" cy="115" r="36" fill="${p.bgSoft}" stroke="${p.warn}" stroke-width="2.2"/>
        <text x="535" y="108" text-anchor="middle" fill="${p.ink}" font-size="12" font-weight="700">输出 f</text>
        <text x="535" y="126" text-anchor="middle" fill="${p.warn}" font-size="12" font-family="monospace">${f.toFixed(3)}</text>
        <text x="535" y="170" text-anchor="middle" fill="${p.ink2}" font-size="11.5" font-family="monospace">L = ${loss.toFixed(4)}</text>
      `;

      document.getElementById("bpStats").innerHTML = statHtml([
        ["前向输出 f", f.toFixed(4)],
        ["∂L/∂f = f - y", dLdf.toFixed(4)],
        ["φ'(z₁) = v₁(1-v₁)", (v1 * (1 - v1)).toFixed(4)],
        ["目标梯度 ∂L/∂w₁₁⁽¹⁾", dLdw11.toFixed(4)]
      ]);
      const bpOut = document.getElementById("bpOut");
      bpOut.innerHTML =
        `<strong>链式法则展开：</strong> $\\frac{\\partial L}{\\partial w_{1,1}^{(1)}} = (${dLdf.toFixed(3)}) \\times (${w1.toFixed(2)}) \\times (${(v1 * (1 - v1)).toFixed(4)}) \\times (${x1.toFixed(2)}) = \\mathbf{${dLdw11.toFixed(4)}}$。`;
      typeset(bpOut);
    }

    ids.forEach(id => document.getElementById(id).addEventListener("input", update));
    document.getElementById("bpExamBtn").addEventListener("click", () => {
      document.getElementById("bpX1").value = -1;
      document.getElementById("bpX2").value = 1;
      document.getElementById("bpW11").value = 0.5;
      document.getElementById("bpW12").value = 0.5;
      document.getElementById("bpV1").value = 1;
      update();
    });
    window.addEventListener("themechange", update);
    update();
  }

  /* ------------------------------------------------------------------------
     10. Lec12: CNN Output Size & Parameter Counter Lab (Final Exam #8 & #6)
     ------------------------------------------------------------------------ */
  function initCNNLab() {
    const cinEl = document.getElementById("cnnCin");
    if (!cinEl) return;
    const ids = ["cnnCin", "cnnHin", "cnnWin", "cnnCout", "cnnK", "cnnS", "cnnP"];

    function update(customNote) {
      const Cin = Math.max(1, +document.getElementById("cnnCin").value || 1);
      const Hin = Math.max(1, +document.getElementById("cnnHin").value || 1);
      const Win = Math.max(1, +document.getElementById("cnnWin").value || 1);
      const Cout = Math.max(1, +document.getElementById("cnnCout").value || 1);
      const K = Math.max(1, +document.getElementById("cnnK").value || 1);
      const S = Math.max(1, +document.getElementById("cnnS").value || 1);
      const P = Math.max(0, +document.getElementById("cnnP").value || 0);

      const Hout = Math.floor((Hin - K + 2 * P) / S) + 1;
      const Wout = Math.floor((Win - K + 2 * P) / S) + 1;
      const params = Cout * (Cin * K * K + 1);
      const valid = Hout > 0 && Wout > 0;

      document.getElementById("cnnStats").innerHTML = statHtml([
        ["输入张量 (C, H, W)", `(${Cin}, ${Hin}, ${Win})`],
        ["输出张量 (C_out, H_out, W_out)", valid ? `(${Cout}, ${Hout}, ${Wout})` : "尺寸非法"],
        ["该卷积层参数量 (含 bias)", params.toLocaleString()],
        ["对比同等展平全连接 (至 10 节点)", (Cin * Hin * Win * 10 + 10).toLocaleString()]
      ]);
      document.getElementById("cnnOut").innerHTML = customNote ||
        `计算明细：H_out = ⌊(${Hin} - ${K} + 2×${P}) / ${S}⌋ + 1 = <strong>${Hout}</strong>，W_out = ⌊(${Win} - ${K} + 2×${P}) / ${S}⌋ + 1 = <strong>${Wout}</strong>；参数量 = ${Cout} × (${Cin}×${K}×${K} + 1) = <strong>${params}</strong>。`;
    }

    ids.forEach(id => document.getElementById(id).addEventListener("input", () => update()));
    document.getElementById("cnnPresetLeNet").addEventListener("click", () => {
      document.getElementById("cnnCin").value = 1; document.getElementById("cnnHin").value = 32; document.getElementById("cnnWin").value = 32;
      document.getElementById("cnnCout").value = 6; document.getElementById("cnnK").value = 5; document.getElementById("cnnS").value = 1; document.getElementById("cnnP").value = 0;
      update("<strong>期末选择题 #8 验证：</strong>LeNet 第一层输出为 <strong>28×28×6</strong>（选 A），参数量 6×(1×25+1) = 156。");
    });
    document.getElementById("cnnPresetQ62").addEventListener("click", () => {
      document.getElementById("cnnCin").value = 3; document.getElementById("cnnHin").value = 12; document.getElementById("cnnWin").value = 8;
      document.getElementById("cnnCout").value = 2; document.getElementById("cnnK").value = 3; document.getElementById("cnnS").value = 3; document.getElementById("cnnP").value = 0;
      update("<strong>期末大题 #6(2) 验证：</strong>8(W)×12(H)×3 图片经 2 个 3×3×3 卷积核（stride=3, pad=0），参数量 = 2×(27+1) = <strong>56</strong>，输出特征图维度 (C_out, H_out, W_out) = <strong>(2, 4, 2)</strong>！");
    });
    document.getElementById("cnnPresetQ63").addEventListener("click", () => {
      document.getElementById("cnnCin").value = 3; document.getElementById("cnnHin").value = 10; document.getElementById("cnnWin").value = 10;
      document.getElementById("cnnCout").value = 10; document.getElementById("cnnK").value = 1; document.getElementById("cnnS").value = 1; document.getElementById("cnnP").value = 0;
      update("<strong>期末大题 #6(3) 完整网络参数验证：</strong>Conv1(3→10,1×1)=<strong>40</strong> → Pool(10,5,5)；Conv2(10→10,1×1)=<strong>110</strong> → Pool(10,2,2)；Conv3(10→10,1×1)=<strong>110</strong> → Pool(10,1,1)；Flatten=10；FC(10→10)=<strong>110</strong>。总计 40+110+110+110 = <strong>370</strong>！");
    });
    update();
  }

  /* ------------------------------------------------------------------------
     11. Lec13-14: Machine Repair MDP Value Iteration & Policy Iteration Lab
     ------------------------------------------------------------------------ */
  function initMDPLab() {
    const statsEl = document.getElementById("mdpStats");
    if (!statsEl) return;
    const gammaEl = document.getElementById("mdpGamma");
    let mode = "vi", iter = 0;
    let V = [0, 0, 0]; // [G, W, B]
    let pi = ["Run", "Run", "Run"]; // Policy for [G, W, B]

    function qRun(s, v, g) {
      if (s === 0) return 8 + g * ((2 / 3) * v[0] + (1 / 3) * v[1]);
      if (s === 1) return 4 + g * ((2 / 3) * v[1] + (1 / 3) * v[2]);
      return 0 + g * v[2];
    }
    function qRepair(s, v, g) { return -10 + g * v[0]; }

    // Exact 3x3 Gauss elimination for Policy Evaluation (I - gamma P^pi) V = R^pi
    function evalPolicy(pol, g) {
      const A = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      const b = [0, 0, 0];
      for (let s = 0; s < 3; s++) {
        if (pol[s] === "Repair") {
          b[s] = -10; A[s][0] -= g;
        } else {
          if (s === 0) { b[0] = 8; A[0][0] -= g * 2 / 3; A[0][1] -= g / 3; }
          else if (s === 1) { b[1] = 4; A[1][1] -= g * 2 / 3; A[1][2] -= g / 3; }
          else { b[2] = 0; A[2][2] -= g; }
        }
      }
      // Gaussian elimination
      for (let i = 0; i < 3; i++) {
        const piv = A[i][i];
        for (let j = i; j < 3; j++) A[i][j] /= piv;
        b[i] /= piv;
        for (let k = 0; k < 3; k++) {
          if (k === i) continue;
          const f = A[k][i];
          for (let j = i; j < 3; j++) A[k][j] -= f * A[i][j];
          b[k] -= f * b[i];
        }
      }
      return b;
    }

    function render(msg) {
      const g = parseFloat(gammaEl.value);
      document.getElementById("mdpGammaVal").textContent = g.toFixed(2);
      statsEl.innerHTML = statHtml([
        ["算法 / 迭代步", `${mode.toUpperCase()} · t = ${iter}`],
        ["V(Good)", `${V[0].toFixed(3)} (${pi[0]})`],
        ["V(Worn)", `${V[1].toFixed(3)} (${pi[1]})`],
        ["V(Broken)", `${V[2].toFixed(3)} (${pi[2]})`]
      ]);
      const mdpOut = document.getElementById("mdpOut");
      mdpOut.innerHTML = msg;
      typeset(mdpOut);
    }

    function step() {
      const g = parseFloat(gammaEl.value);
      iter++;
      if (mode === "vi") {
        const nextV = [0, 0, 0], nextPi = ["", "", ""];
        for (let s = 0; s < 3; s++) {
          const qr = qRun(s, V, g), qp = qRepair(s, V, g);
          if (qr >= qp) { nextV[s] = qr; nextPi[s] = "Run"; }
          else { nextV[s] = qp; nextPi[s] = "Repair"; }
        }
        const diff = Math.max(...nextV.map((v, i) => Math.abs(v - V[i])));
        V = nextV; pi = nextPi;
        render(`<strong>VI 第 ${iter} 轮：</strong>执行 $V_{t+1} = TV_t$，与上一轮最大差值 $\\|V_t - V_{t-1}\\|_\\infty = ${diff.toFixed(4)}$。继续点击可见其以 $\\gamma=${g.toFixed(2)}$ 的速率线性收敛至唯一不动点 $V^*$！`);
      } else {
        V = evalPolicy(pi, g);
        const newPi = [0, 1, 2].map(s => (qRun(s, V, g) >= qRepair(s, V, g) ? "Run" : "Repair"));
        const changed = newPi.some((a, i) => a !== pi[i]);
        const oldPol = pi.join(" / ");
        pi = newPi;
        if (!changed) {
          render(`<strong>PI 第 ${iter} 轮（已精确收敛！）：</strong>策略评估解线性方程得 $V^{\\pi} = (${V.map(v => v.toFixed(2)).join(", ")})$，贪心策略改进后策略仍为 <strong>[${pi.join(" / ")}]</strong>，有限步锁定全局最优策略 $\\pi^*$！`);
        } else {
          render(`<strong>PI 第 ${iter} 轮：</strong>精确评估旧策略 [${oldPol}] 得 $V = (${V.map(v => v.toFixed(2)).join(", ")})$，策略改进更新为 <strong>[${pi.join(" / ")}]</strong>（再点一次评估新策略！）。`);
        }
      }
    }

    function reset() {
      iter = 0; V = [0, 0, 0]; pi = ["Run", "Run", "Run"];
      render(`初始状态：${mode === "vi" ? "值迭代从 $V_0 = (0, 0, 0)$ 出发。" : "策略迭代从“永不维修”策略 [Run / Run / Run] 出发（第一步精确评估即得 Lec14 P22 经典结果 $V=(27.5, 10, 0)$！）。"} 点击「执行 1 步迭代」开始推演。`);
    }

    document.querySelectorAll("#mdpModeSeg button").forEach(b => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#mdpModeSeg button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        mode = b.dataset.mode;
        reset();
      });
    });
    gammaEl.addEventListener("input", reset);
    document.getElementById("mdpStepBtn").addEventListener("click", step);
    document.getElementById("mdpResetBtn").addEventListener("click", reset);
    reset();
  }

  /* ------------------------------------------------------------------------
     12. Lec15-18: GPT Parameter Counter, 6ND FLOPs & Attention Lab
     ------------------------------------------------------------------------ */
  function initLLMLab() {
    const statsEl = document.getElementById("llmStats");
    if (!statsEl) return;
    let mode = "params";

    function fmt(n) {
      if (n >= 1e9) return (n / 1e9).toFixed(2) + " B";
      if (n >= 1e6) return (n / 1e6).toFixed(2) + " M";
      return n.toLocaleString();
    }

    function update() {
      document.getElementById("llmParamsPane").style.display = mode === "params" ? "block" : "none";
      document.getElementById("llmAttnPane").style.display = mode === "attn" ? "block" : "none";

      if (mode === "params") {
        const V = Math.max(1, +document.getElementById("llmV").value || 27);
        const T = Math.max(1, +document.getElementById("llmT").value || 16);
        const d = Math.max(1, +document.getElementById("llmD").value || 16);
        const L = Math.max(1, +document.getElementById("llmL").value || 1);
        const tie = document.getElementById("llmTie").checked;

        const wte = V * d, wpe = T * d, lmHead = tie ? 0 : V * d;
        const mha = L * 4 * d * d, ffn = L * 8 * d * d;
        const total = wte + wpe + mha + ffn + lmHead;
        const chinchillaTokens = 20 * total;
        const flops = 6 * total * chinchillaTokens;
        const daysOn100T = flops / 1e14 / 86400;

        statsEl.innerHTML = statHtml([
          ["总参数量 N (无 bias)", fmt(total)],
          ["Embedding + LM Head", fmt(wte + wpe + lmHead)],
          ["L 层 Transformer (12Ld²)", fmt(mha + ffn)],
          ["Chinchilla 推荐 D=20N", fmt(chinchillaTokens) + " tok"]
        ]);
        const llmOut = document.getElementById("llmOut");
        llmOut.innerHTML =
          `<strong>逐项拆解：</strong><code>wte</code> = ${fmt(wte)}，<code>wpe</code> = ${fmt(wpe)}，MHA ($4Ld^2$) = ${fmt(mha)}，FFN ($8Ld^2$) = ${fmt(ffn)}，<code>lm_head</code> = ${tie ? "0（与 wte 权重共享）" : fmt(lmHead)}。若按 Chinchilla 最优配比训练，总计算量 $C \\approx 6ND = ${flops.toExponential(2)}$ FLOPs（在单卡 100 TFLOP/s 有效算力下约需 <strong>${daysOn100T < 0.01 ? (daysOn100T * 86400).toFixed(3) + " 秒" : daysOn100T.toFixed(1) + " 天"}</strong>）。`;
        typeset(llmOut);
      } else {
        const dk = parseInt(document.getElementById("attnDk").value, 10);
        const useScale = document.getElementById("attnScale").checked;
        const mult = parseFloat(document.getElementById("attnMult").value);
        document.getElementById("attnDkVal").textContent = String(dk);
        document.getElementById("attnMultVal").textContent = mult.toFixed(1);

        // Lec18 P36 base dot products: [sqrt(2)*ln(2), 0, 0] scaled by mult
        const raw = [Math.sqrt(dk) * Math.LN2 * mult, 0, 0];
        const scores = raw.map(s => useScale ? s / Math.sqrt(dk) : s);
        const mx = Math.max(...scores);
        const exps = scores.map(s => Math.exp(s - mx));
        const sumE = exps.reduce((a, b) => a + b, 0);
        const w = exps.map(e => e / sumE);
        const Vmat = [[2, 0], [0, 2], [4, 4]];
        const out0 = w[0] * Vmat[0][0] + w[1] * Vmat[1][0] + w[2] * Vmat[2][0];
        const out1 = w[0] * Vmat[0][1] + w[1] * Vmat[1][1] + w[2] * Vmat[2][1];

        statsEl.innerHTML = statHtml([
          ["缩放后打分", `[${scores.map(x => x.toFixed(2)).join(", ")}]`],
          ["注意力权重 α", `[${w.map(x => x.toFixed(3)).join(", ")}]`],
          ["输出向量 Σ αⱼvⱼ", `(${out0.toFixed(3)}, ${out1.toFixed(3)})`],
          ["分布状态", w[0] > 0.98 ? "⚠ 严重饱和（梯度消失）" : "健康平滑分布"]
        ]);
        const llmOut = document.getElementById("llmOut");
        llmOut.innerHTML =
          `<strong>对比观察：</strong>当 $d_k$ 拉大到 64 且<strong>取消勾选</strong>「除以 $\\sqrt{d_k}$」时，打分幅度被放大 $\\sqrt{64}=8$ 倍，Softmax 权重迅速塌缩至接近 <code>[1.000, 0.000, 0.000]</code>，导致反向传播梯度几乎归零！勾上 $\\sqrt{d_k}$ 缩放后（默认 $d_k=2$, 倍数 1.0），精准还原 Lec18 P36 手算结果 $\\alpha = (0.5, 0.25, 0.25)$ 与输出 $(2.0, 1.5)$。`;
        typeset(llmOut);
      }
    }

    document.querySelectorAll("#llmModeSeg button").forEach(b => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#llmModeSeg button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        mode = b.dataset.mode;
        update();
      });
    });
    ["llmV", "llmT", "llmD", "llmL", "llmTie", "attnDk", "attnScale", "attnMult"].forEach(id => {
      document.getElementById(id).addEventListener("input", update);
    });
    document.getElementById("llmPreMicro").addEventListener("click", () => {
      document.getElementById("llmV").value = 27; document.getElementById("llmT").value = 16;
      document.getElementById("llmD").value = 16; document.getElementById("llmL").value = 1;
      document.getElementById("llmTie").checked = false; update();
    });
    document.getElementById("llmPreGpt2").addEventListener("click", () => {
      document.getElementById("llmV").value = 50257; document.getElementById("llmT").value = 1024;
      document.getElementById("llmD").value = 768; document.getElementById("llmL").value = 12;
      document.getElementById("llmTie").checked = true; update();
    });
    document.getElementById("llmPreChinchilla").addEventListener("click", () => {
      document.getElementById("llmV").value = 50000; document.getElementById("llmT").value = 2048;
      document.getElementById("llmD").value = 2048; document.getElementById("llmL").value = 18;
      document.getElementById("llmTie").checked = true; update();
    });
    update();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSearchLab();
    initLRLab();
    initGDLab();
    initRegLab();
    initROCLab();
    initSVMLab();
    initTreeSLTLab();
    initUnsupLab();
    initBPLab();
    initCNNLab();
    initMDPLab();
    initLLMLab();
  });
})();
