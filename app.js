/* P31 ethics AVG engine — loads stories/*.json, local-only. */
(function () {
  "use strict";

  const titleEl = document.getElementById("title");
  const descEl = document.getElementById("desc");
  const lensEl = document.getElementById("lens");
  const choicesEl = document.getElementById("choices");
  const statusEl = document.getElementById("status");
  const pathEl = document.getElementById("path");
  const restartBtn = document.getElementById("restartBtn");
  const undoBtn = document.getElementById("undoBtn");
  const progressEl = document.getElementById("progress");
  const debriefEl = document.getElementById("debrief");
  const profileEl = document.getElementById("profile");
  const debriefSummaryEl = document.getElementById("debriefSummary");
  const reflectionEl = document.getElementById("reflection");
  const exploredEl = document.getElementById("explored");
  const exportBtn = document.getElementById("exportBtn");
  const copyBtn = document.getElementById("copyBtn");
  const exportMdBtn = document.getElementById("exportMdBtn");
  const citationsEl = document.getElementById("citations");
  const teachEl = document.getElementById("teach");
  const teachBodyEl = document.getElementById("teachBody");
  const mapEl = document.getElementById("map");
  const compareEl = document.getElementById("compare");
  const saveCompareBtn = document.getElementById("saveCompareBtn");
  const clearCompareBtn = document.getElementById("clearCompareBtn");
  const endingModal = document.getElementById("endingModal");
  const endingModalBody = document.getElementById("endingModalBody");
  const endingModalClose = document.getElementById("endingModalClose");
  const errorBanner = document.getElementById("errorBanner");

  const STORAGE_EXPLORED = "p31-explored-endings-v1";
  const STORAGE_VISITED = "p31-visited-nodes-v1";
  const STORAGE_RUNS = "p31-saved-runs-v1";

  /** @type {Record<string, {label:string,hint:string}>} */
  let PRINCIPLES = {};
  /** @type {Record<string, any>} */
  let NODES = {};
  /** @type {Record<string, string>} */
  let STORY_ENTRY = {};
  let ALL_ENDING_IDS = [];
  let startNodeId = "start";

  let current = "start";
  /** @type {{ nodeId: string, choiceText: string, note: string, principles: Record<string, number> }[]} */
  let path = [];
  /** @type {Set<string>} */
  let visited = new Set();

  function setStatus(text) {
    statusEl.textContent = `状态: ${text}`;
  }

  function showError(msg) {
    errorBanner.hidden = false;
    errorBanner.textContent = msg;
    setStatus("错误");
  }

  function readJsonKey(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_e) {
      return fallback;
    }
  }

  function writeJsonKey(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_e) { /* private mode */ }
  }

  function loadExplored() {
    const parsed = readJsonKey(STORAGE_EXPLORED, []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function saveExplored(ids) {
    writeJsonKey(STORAGE_EXPLORED, ids);
  }

  function markEndingExplored(endingId) {
    if (!endingId) return;
    const ids = loadExplored();
    if (!ids.includes(endingId)) {
      ids.push(endingId);
      saveExplored(ids);
    }
  }

  function loadVisited() {
    const parsed = readJsonKey(STORAGE_VISITED, []);
    return new Set(Array.isArray(parsed) ? parsed : []);
  }

  function persistVisited() {
    writeJsonKey(STORAGE_VISITED, [...visited]);
  }

  function loadRuns() {
    const parsed = readJsonKey(STORAGE_RUNS, []);
    return Array.isArray(parsed) ? parsed.slice(0, 2) : [];
  }

  function saveRunSnapshot(node) {
    const totals = aggregatePrinciples(scoredPath());
    const runs = loadRuns();
    runs.unshift({
      at: new Date().toISOString(),
      endingId: node.endingId || "",
      title: node.title || "",
      totals,
      steps: path.map((s) => ({ text: s.choiceText, note: s.note }))
    });
    writeJsonKey(STORAGE_RUNS, runs.slice(0, 2));
    renderCompare();
  }

  function validateGraph(nodes, principles) {
    const errors = [];
    const pKeys = new Set(Object.keys(principles));
    Object.entries(nodes).forEach(([id, node]) => {
      if (!node || typeof node !== "object") {
        errors.push(`节点 ${id} 无效`);
        return;
      }
      if (!node.title || !node.desc) errors.push(`节点 ${id} 缺少 title/desc`);
      if (!Array.isArray(node.choices) || !node.choices.length) {
        errors.push(`节点 ${id} 缺少 choices`);
        return;
      }
      if (node.ending) {
        if (!node.endingId) errors.push(`结局节点 ${id} 缺少 endingId`);
      }
      node.choices.forEach((c, i) => {
        if (!c.next) errors.push(`节点 ${id} 选项 ${i} 缺少 next`);
        else if (!nodes[c.next]) errors.push(`断链: ${id} → ${c.next}`);
        const pr = c.principles || {};
        Object.keys(pr).forEach((k) => {
          if (!pKeys.has(k)) errors.push(`非法原则键 ${k} @ ${id}`);
        });
      });
    });
    if (!nodes.start && !nodes[startNodeId]) {
      errors.push("缺少 start 节点");
    }
    return errors;
  }

  async function loadStories() {
    const manifestRes = await fetch("./stories/manifest.json", { cache: "no-cache" });
    if (!manifestRes.ok) throw new Error("无法加载 stories/manifest.json");
    const manifest = await manifestRes.json();
    PRINCIPLES = manifest.principles || {};
    STORY_ENTRY = manifest.storyEntry || {};
    startNodeId = manifest.startNode || "start";

    const merged = {};
    for (const file of manifest.files || []) {
      const res = await fetch(`./stories/${file}`, { cache: "no-cache" });
      if (!res.ok) throw new Error(`无法加载 stories/${file}`);
      const pack = await res.json();
      Object.assign(merged, pack.nodes || {});
    }
    const errors = validateGraph(merged, PRINCIPLES);
    if (errors.length) {
      throw new Error(`剧本校验失败：\n- ${errors.slice(0, 12).join("\n- ")}`);
    }
    NODES = merged;
    ALL_ENDING_IDS = Object.values(NODES)
      .filter((n) => n.ending && n.endingId)
      .map((n) => n.endingId)
      .sort();
  }

  function resolveDeepLink() {
    const params = new URLSearchParams(location.search);
    const story = (params.get("story") || "").toUpperCase();
    const hash = (location.hash || "").replace(/^#/, "").toUpperCase();
    const key = story || (STORY_ENTRY[hash] ? hash : "");
    if (key && STORY_ENTRY[key]) return STORY_ENTRY[key];
    if (hash && NODES[hash]) return hash;
    if (hash && STORY_ENTRY[hash]) return STORY_ENTRY[hash];
    return startNodeId;
  }

  function scoredPath() {
    return path.filter((s) => s.note || Object.keys(s.principles || {}).length);
  }

  function aggregatePrinciples(steps) {
    const totals = {};
    Object.keys(PRINCIPLES).forEach((k) => { totals[k] = 0; });
    steps.forEach((step) => {
      const p = step.principles || {};
      Object.keys(p).forEach((k) => {
        if (totals[k] != null) totals[k] += Number(p[k]) || 0;
      });
    });
    return totals;
  }

  function dominantPrinciples(totals) {
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const max = entries[0]?.[1] || 0;
    if (max <= 0) return [];
    return entries.filter(([, v]) => v === max).map(([k]) => k);
  }

  function interpretProfile(totals, endingTone) {
    const top = dominantPrinciples(totals);
    const labels = top.map((k) => PRINCIPLES[k].label);
    const totalWeight = Object.values(totals).reduce((a, b) => a + b, 0);
    if (!totalWeight) {
      return "本路径几乎没有强化任何新闻伦理原则——这本身也是一种警示：回避原则会放大风险。";
    }
    const lead = labels.length
      ? `本路径最突出的价值取向是「${labels.join(" / ")}」。`
      : "本路径价值取向较均衡。";
    const toneMap = {
      positive: "结局偏正面：原则选择与职业后果大体同向。",
      negative: "结局偏负面：可回看哪些步骤用短期收益换了长期信任。",
      reflective: "结局偏反思：没有唯一正确答案，关键是能否说清取舍理由。"
    };
    return `${lead} ${toneMap[endingTone] || ""}课堂讨论时，可对照下方原则条与反思题。`;
  }

  function renderProfileInto(container, totals) {
    const max = Math.max(1, ...Object.values(totals));
    container.innerHTML = "";
    Object.entries(PRINCIPLES).forEach(([key, meta]) => {
      const value = totals[key] || 0;
      const row = document.createElement("div");
      row.className = "profile-row";
      row.innerHTML = `
        <div class="profile-label">
          <span>${meta.label}</span>
          <span class="profile-value" aria-hidden="true">${value}</span>
        </div>
        <div class="profile-track" role="meter" aria-label="${meta.label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}">
          <div class="profile-fill" style="width:${Math.round((value / max) * 100)}%"></div>
        </div>
        <p class="profile-hint">${meta.hint}</p>
      `;
      container.appendChild(row);
    });
  }

  function renderReflection(node) {
    reflectionEl.innerHTML = "";
    const items = Array.isArray(node.reflection) ? node.reflection : [];
    if (!items.length) {
      reflectionEl.hidden = true;
      return;
    }
    reflectionEl.hidden = false;
    const h = document.createElement("h3");
    h.textContent = "课堂讨论";
    reflectionEl.appendChild(h);
    const ol = document.createElement("ol");
    items.forEach((q) => {
      const li = document.createElement("li");
      li.textContent = q;
      ol.appendChild(li);
    });
    reflectionEl.appendChild(ol);
  }

  function renderTeach(node) {
    if (!node.teach || (!node.teach.intent && !node.teach.minutes)) {
      teachEl.hidden = true;
      teachBodyEl.textContent = "";
      return;
    }
    teachEl.hidden = false;
    const parts = [];
    if (node.teach.intent) parts.push(node.teach.intent);
    if (node.teach.minutes) parts.push(`建议讨论约 ${node.teach.minutes} 分钟。`);
    teachBodyEl.textContent = parts.join(" ");
  }

  function renderCitations(choices) {
    citationsEl.innerHTML = "";
    const all = [];
    choices.forEach((c) => {
      (c.citations || []).forEach((cite) => {
        all.push({ choice: c.text, ...cite });
      });
    });
    if (!all.length) {
      citationsEl.hidden = true;
      return;
    }
    citationsEl.hidden = false;
    const details = document.createElement("details");
    details.className = "citations-details";
    const summary = document.createElement("summary");
    summary.textContent = `准则对照（${all.length}）`;
    details.appendChild(summary);
    const ul = document.createElement("ul");
    all.forEach((c) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${c.choice}</strong> — 「${c.text}」<span class="cite-source">（${c.source}）</span>`;
      ul.appendChild(li);
    });
    details.appendChild(ul);
    citationsEl.appendChild(details);
  }

  function renderExplored() {
    const ids = loadExplored();
    exploredEl.innerHTML = "";
    const caption = document.createElement("p");
    caption.className = "explored-caption";
    caption.textContent = `已探索结局 ${ids.length} / ${ALL_ENDING_IDS.length}（仅保存在本机；点击已达成可回看）`;
    exploredEl.appendChild(caption);

    const list = document.createElement("ul");
    list.className = "explored-list";
    ALL_ENDING_IDS.forEach((id) => {
      const li = document.createElement("li");
      const done = ids.includes(id);
      li.dataset.done = done ? "true" : "false";
      if (done) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "linkish";
        btn.textContent = `已达成 ${id}`;
        btn.addEventListener("click", () => openEndingReplay(id));
        li.appendChild(btn);
      } else {
        li.textContent = `未达成 ${id}`;
      }
      list.appendChild(li);
    });
    exploredEl.appendChild(list);
  }

  function openEndingReplay(endingId) {
    const node = Object.values(NODES).find((n) => n.endingId === endingId);
    if (!node) return;
    endingModalBody.innerHTML = `
      <h3>${node.title}</h3>
      <p>${node.desc}</p>
      ${(node.reflection || []).length ? `<h4>讨论题</h4><ol>${node.reflection.map((q) => `<li>${q}</li>`).join("")}</ol>` : ""}
    `;
    endingModal.hidden = false;
    endingModalClose.focus();
  }

  function closeEndingModal() {
    endingModal.hidden = true;
  }

  function renderMap() {
    mapEl.innerHTML = "";
    const byLine = { start: [], A: [], B: [], C: [], D: [], E: [] };
    Object.keys(NODES).forEach((id) => {
      if (id === "start") byLine.start.push(id);
      else {
        const letter = id.charAt(0);
        if (byLine[letter]) byLine[letter].push(id);
      }
    });
    Object.entries(byLine).forEach(([line, ids]) => {
      if (!ids.length) return;
      const group = document.createElement("div");
      group.className = "map-group";
      const h = document.createElement("h3");
      h.textContent = line === "start" ? "入口" : `线 ${line}`;
      group.appendChild(h);
      const ul = document.createElement("ul");
      ul.className = "map-list";
      ids.sort().forEach((id) => {
        const li = document.createElement("li");
        const isCurrent = id === current;
        const isVisited = visited.has(id) || path.some((p) => p.nodeId === id) || id === current;
        li.dataset.state = isCurrent ? "current" : isVisited ? "visited" : "unvisited";
        li.textContent = `${id}${NODES[id].ending ? "·结局" : ""}`;
        if (isCurrent) li.setAttribute("aria-current", "true");
        ul.appendChild(li);
      });
      group.appendChild(ul);
      mapEl.appendChild(group);
    });
  }

  function renderCompare() {
    const runs = loadRuns();
    compareEl.innerHTML = "";
    if (!runs.length) {
      const p = document.createElement("p");
      p.className = "explored-caption";
      p.textContent = "尚未保存路径。抵达结局后可点「保存到对比」。最多保留最近 2 次（本机）。";
      compareEl.appendChild(p);
      return;
    }
    const grid = document.createElement("div");
    grid.className = "compare-grid";
    runs.forEach((run, idx) => {
      const card = document.createElement("div");
      card.className = "compare-card";
      card.innerHTML = `<h3>记录 ${idx + 1}：${run.endingId || "?"} — ${run.title}</h3>`;
      const bars = document.createElement("div");
      bars.className = "profile";
      renderProfileInto(bars, run.totals || {});
      card.appendChild(bars);
      grid.appendChild(card);
    });
    compareEl.appendChild(grid);
  }

  function buildExportText(node, asMarkdown) {
    const totals = aggregatePrinciples(scoredPath());
    const lines = [];
    const h = (n, t) => (asMarkdown ? `${"#".repeat(n)} ${t}` : t);
    const bullet = (t) => (asMarkdown ? `- ${t}` : `- ${t}`);
    lines.push(h(1, "P31 电车难题新闻伦理 AVG — 课堂讲义导出"));
    lines.push(`结局: ${node.title}`);
    lines.push("");
    lines.push(h(2, "决策步骤"));
    path.forEach((step, i) => {
      lines.push(`${i + 1}. ${step.choiceText}${step.note ? ` — ${step.note}` : ""}`);
    });
    lines.push("");
    lines.push(h(2, "原则画像"));
    Object.entries(PRINCIPLES).forEach(([k, meta]) => {
      lines.push(bullet(`${meta.label}: ${totals[k] || 0}`));
    });
    lines.push("");
    lines.push(interpretProfile(totals, node.endingTone || ""));
    if (Array.isArray(node.reflection) && node.reflection.length) {
      lines.push("");
      lines.push(h(2, "课堂讨论"));
      node.reflection.forEach((q, i) => lines.push(`${i + 1}. ${q}`));
    }
    lines.push("");
    lines.push("（数据仅在浏览器本地处理，未上传。）");
    return lines.join("\n");
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function showDebrief(node) {
    const totals = aggregatePrinciples(scoredPath());
    renderProfileInto(profileEl, totals);
    debriefSummaryEl.textContent = interpretProfile(totals, node.endingTone || "");
    renderReflection(node);
    debriefEl.hidden = false;
    markEndingExplored(node.endingId);
    renderExplored();
    renderCompare();
  }

  function hideDebrief() {
    debriefEl.hidden = true;
    profileEl.innerHTML = "";
    debriefSummaryEl.textContent = "";
    reflectionEl.innerHTML = "";
    reflectionEl.hidden = true;
  }

  function renderPath() {
    pathEl.innerHTML = "";
    path.forEach((step) => {
      if (!step.note && !step.choiceText) return;
      const li = document.createElement("li");
      const principleKeys = Object.keys(step.principles || {}).filter((k) => (step.principles[k] || 0) > 0);
      const labels = principleKeys.map((k) => PRINCIPLES[k]?.label).filter(Boolean);
      li.textContent = step.note || step.choiceText;
      if (labels.length) {
        const tag = document.createElement("span");
        tag.className = "path-tags";
        tag.textContent = ` · ${labels.join(" · ")}`;
        li.appendChild(tag);
      }
      pathEl.appendChild(li);
    });
  }

  function updateChrome(node) {
    const depth = path.length;
    progressEl.textContent = node.ending
      ? `进度: 已抵达结局（${depth} 步）`
      : depth === 0
        ? "进度: 起点"
        : `进度: 第 ${depth} 步 · 节点 ${current}`;
    undoBtn.disabled = path.length === 0;
    if (node.lens) {
      lensEl.hidden = false;
      lensEl.textContent = node.lens;
    } else {
      lensEl.hidden = true;
      lensEl.textContent = "";
    }
  }

  function focusTitle() {
    titleEl.setAttribute("tabindex", "-1");
    titleEl.focus({ preventScroll: false });
  }

  function chooseIndex(index) {
    const buttons = [...choicesEl.querySelectorAll("button")];
    if (index >= 0 && index < buttons.length) buttons[index].click();
  }

  function render() {
    const node = NODES[current];
    if (!node) {
      showError(`节点缺失: ${current}`);
      return;
    }

    visited.add(current);
    persistVisited();

    titleEl.textContent = node.title;
    descEl.textContent = node.desc;
    choicesEl.innerHTML = "";

    node.choices.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${idx + 1}. ${c.text}`;
      btn.dataset.choiceIndex = String(idx);
      btn.addEventListener("click", () => {
        if (node.ending && c.next === startNodeId) {
          resetRun();
          return;
        }
        path.push({
          nodeId: current,
          choiceText: c.text,
          note: c.note || "",
          principles: { ...(c.principles || {}) }
        });
        current = c.next;
        render();
      });
      choicesEl.appendChild(btn);
    });

    renderCitations(node.choices);
    renderTeach(node);
    renderPath();
    updateChrome(node);
    renderMap();

    if (node.ending) {
      setStatus("剧情结束 — 查看原则画像、讨论题后可重开或撤销");
      showDebrief(node);
    } else {
      hideDebrief();
      setStatus("进行中");
    }

    focusTitle();
  }

  function resetRun() {
    current = startNodeId;
    path = [];
    hideDebrief();
    closeEndingModal();
    render();
  }

  function undoLast() {
    if (!path.length) return;
    const last = path.pop();
    current = last.nodeId;
    hideDebrief();
    render();
  }

  restartBtn.addEventListener("click", resetRun);
  undoBtn.addEventListener("click", undoLast);
  endingModalClose.addEventListener("click", closeEndingModal);
  endingModal.addEventListener("click", (e) => {
    if (e.target === endingModal) closeEndingModal();
  });

  exportBtn.addEventListener("click", () => {
    const node = NODES[current];
    if (!node?.ending) return;
    downloadText(`p31-path-${node.endingId || "export"}.txt`, buildExportText(node, false), "text/plain;charset=utf-8");
  });

  exportMdBtn.addEventListener("click", () => {
    const node = NODES[current];
    if (!node?.ending) return;
    downloadText(`p31-handout-${node.endingId || "export"}.md`, buildExportText(node, true), "text/markdown;charset=utf-8");
  });

  copyBtn.addEventListener("click", async () => {
    const node = NODES[current];
    if (!node?.ending) return;
    try {
      await navigator.clipboard.writeText(buildExportText(node, false));
      setStatus("路径已复制到剪贴板（仅本机）");
    } catch (_e) {
      setStatus("复制失败，请改用导出文件");
    }
  });

  saveCompareBtn.addEventListener("click", () => {
    const node = NODES[current];
    if (!node?.ending) {
      setStatus("请先抵达结局再保存对比");
      return;
    }
    saveRunSnapshot(node);
    setStatus("已保存到本机对比（最多 2 条）");
  });

  clearCompareBtn.addEventListener("click", () => {
    writeJsonKey(STORAGE_RUNS, []);
    renderCompare();
    setStatus("已清空对比记录");
  });

  document.addEventListener("keydown", (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= "1" && e.key <= "9") {
      e.preventDefault();
      chooseIndex(Number(e.key) - 1);
      return;
    }
    const k = e.key.toLowerCase();
    if (k === "u") {
      e.preventDefault();
      undoLast();
    } else if (k === "r") {
      e.preventDefault();
      resetRun();
    } else if (k === "escape") {
      closeEndingModal();
    }
  });

  // PM Metrics
  (function () {
    try {
      if (!window.pmMetrics) return;
      let taskStarted = false;
      document.addEventListener("click", function (e) {
        if (taskStarted) return;
        if (e.target.closest("button")) {
          taskStarted = true;
          window.pmMetrics.markTaskStart("ethics_choice_task");
        }
      });
    } catch (_e) { /* no-op */ }
  })();

  (async function boot() {
    try {
      setStatus("加载剧本…");
      await loadStories();
      visited = loadVisited();
      current = resolveDeepLink();
      if (!NODES[current]) current = startNodeId;
      renderExplored();
      renderCompare();
      render();
      errorBanner.hidden = true;
    } catch (err) {
      console.error(err);
      showError(err.message || String(err));
    }
  })();
})();
