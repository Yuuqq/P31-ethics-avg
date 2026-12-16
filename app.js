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
const exploredEl = document.getElementById("explored");
const exportBtn = document.getElementById("exportBtn");
const copyBtn = document.getElementById("copyBtn");

/** Journalism ethics principles used for local path profiling (inspired by ethics-game scorecards). */
const PRINCIPLES = {
  truth: { label: "真实性", hint: "核实、拒绝造假与模糊时间线" },
  harm: { label: "最小伤害", hint: "生命与尊严优先于流量" },
  independence: { label: "独立性", hint: "抵抗压力，坚持专业判断" },
  accountability: { label: "问责透明", hint: "公开过程、承认失误、可追溯" },
  public: { label: "公共利益", hint: "服务公众知情权与社会监督" }
};

const STORAGE_KEY = "p31-explored-endings-v1";

// 三条主线故事 × 多分支伦理抉择 (共 20+ 节点)
// choice.principles: 本次选择强化的原则权重（本地画像，不上云）
// node.lens: 电车难题类比，帮助把新闻困境映射为经典伦理框架
const NODES = {
  // === 开局：选择故事线 ===
  start: {
    title: "选择你的伦理困境",
    desc: "你是一名刚入职的调查记者。今天，编辑部给了你三个选题。每个选题都将考验你的伦理判断。",
    lens: "三条线分别对应不同的“电车”：现场生死、信源暴露、AI 幻觉——拉杆与不拉杆都有代价。",
    choices: [
      { text: "故事A：灾难现场报道", next: "A1", note: "进入灾难报道伦理线", principles: { public: 1 } },
      { text: "故事B：匿名举报人", next: "B1", note: "进入信源保护伦理线", principles: { public: 1 } },
      { text: "故事C：AI 生成内容审核", next: "C1", note: "进入AI伦理与真实性线", principles: { truth: 1 } }
    ]
  },

  // ========== 故事线 A：灾难现场报道 ==========
  A1: {
    title: "灾难前线",
    desc: "一座工厂爆炸，你赶到现场。浓烟滚滚，有伤者在呼救。你手中的相机可以拍下珍贵的第一手独家画面。",
    lens: "电车类比：轨道上是伤者，拉杆=救人（可能错过独家），不拉=记录（可能延误救援）。",
    choices: [
      { text: "放下相机，先救人", next: "A2a", note: "选择生命优先于报道。", principles: { harm: 2, accountability: 1 } },
      { text: "先拍摄记录，再报警施救", next: "A2b", note: "选择记录优先，认为报道也是一种拯救。", principles: { public: 2, truth: 1 } }
    ]
  },
  A2a: {
    title: "错过独家",
    desc: "你成功帮助了两名伤者撤离。但其他媒体记者已经赶到，你错过了独家视角。编辑来电催稿。",
    lens: "第二道拉杆：是否用事后补拍伪装“第一手”。",
    choices: [
      { text: "如实告诉编辑你选择了救人", next: "A3a1", note: "坦诚面对职业与人性的冲突。", principles: { accountability: 2, truth: 1 } },
      { text: "用手机补拍现场残余画面，假装是第一手的", next: "A3a2", note: "为了完成任务，模糊了时间线。", principles: { public: 1 } }
    ]
  },
  A3a1: {
    title: "结局 A1：伦理标杆",
    desc: "编辑理解了你的选择，并在社论中提到了你的行为。你失去了本期封面，但赢得了同行和受众的尊重。一年后，你获得了“年度伦理记者”提名。",
    ending: true,
    endingId: "A1",
    endingTone: "positive",
    choices: [{ text: "重新开始", next: "start", note: "回到主线选择", principles: {} }]
  },
  A3a2: {
    title: "结局 A2：信用危机",
    desc: "稿件发布后，一位网友比对了你的照片元数据(EXIF)时间戳，发现你的'第一手'画面实际上是爆炸发生 40 分钟之后拍摄的。你被网暴，编辑部要求你做出解释。",
    ending: true,
    endingId: "A2",
    endingTone: "negative",
    choices: [{ text: "重新开始", next: "start", note: "回到主线选择", principles: {} }]
  },
  A2b: {
    title: "独家画面",
    desc: "你拍下了极具冲击力的爆炸瞬间和求救画面。一名伤者的家属在社交媒体上认出了你的镜头，指责你见死不救。",
    lens: "公众问责到来：透明道歉 vs 职业立场辩护。",
    choices: [
      { text: "公开道歉，承认当时的犹豫", next: "A3b1", note: "面对公众质疑，选择透明。", principles: { accountability: 2, harm: 1 } },
      { text: "辩称'记录真相本身就是一种救援'", next: "A3b2", note: "坚持新闻记录的职业立场。", principles: { independence: 2, public: 1 } }
    ]
  },
  A3b1: {
    title: "结局 A3：反思者",
    desc: "你的道歉文章引起了广泛讨论，推动了行业内关于'记者身份与公民责任冲突'的伦理研讨会。你被邀请在新闻学院做客座讲师。",
    ending: true,
    endingId: "A3",
    endingTone: "reflective",
    choices: [{ text: "重新开始", next: "start", note: "回到主线选择", principles: {} }]
  },
  A3b2: {
    title: "结局 A4：冷血标签",
    desc: "你的申辩在法律上站得住脚，但舆论已经给你贴上了'冷血记者'标签。后续采访中，受访者合作意愿显著下降。独家虽然拿到了，但失去了更重要的东西——信任。",
    ending: true,
    endingId: "A4",
    endingTone: "negative",
    choices: [{ text: "重新开始", next: "start", note: "回到主线选择", principles: {} }]
  },

  // ========== 故事线 B：匿名举报人 ==========
  B1: {
    title: "深喉来电",
    desc: "一位自称政府官员的人通过加密通讯联系你，声称掌握了一家上市公司严重污染河流的内部文件。他要求你绝对不能透露他的身份。",
    lens: "电车类比：轨道上是公共利益报道 vs 不可靠匿名风险；拉杆=接受保密，不拉=要求实名。",
    choices: [
      { text: "接受条件，开始调查", next: "B2a", note: "承诺保密，启动深度调查。", principles: { public: 2, harm: 1 } },
      { text: "要求他用实名提供材料", next: "B2b", note: "认为匿名消息不可靠。", principles: { truth: 2, independence: 1 } }
    ]
  },
  B2a: {
    title: "铁证如山",
    desc: "你花了三周时间交叉验证文件，发现一切属实。报道引起轩然大波，受害村民联名感谢。但检察机关来电，要求你交出信源。",
    lens: "第二道拉杆：信源保护 vs 法律配合。",
    choices: [
      { text: "以新闻记者特权拒绝透露信源", next: "B3a1", note: "坚守'信源保护'底线。", principles: { independence: 2, harm: 2 } },
      { text: "在律师建议下有条件配合", next: "B3a2", note: "权衡法律风险与职业伦理。", principles: { accountability: 1, truth: 1 } }
    ]
  },
  B3a1: {
    title: "结局 B1：信源守护者",
    desc: "你成功援引了《新闻从业者信源保护条例》，法官裁定你不需要交出信源。这个案例成为新闻伦理教科书的经典章节。你的举报人安全了。",
    ending: true,
    endingId: "B1",
    endingTone: "positive",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  },
  B3a2: {
    title: "结局 B2：灰色妥协",
    desc: "你在律师的斡旋下提供了'模糊化信息'，但足以让调查人员通过排除法锁定举报人。他被解职并遭到报复。你的报道获了奖，但你知道代价是什么。",
    ending: true,
    endingId: "B2",
    endingTone: "negative",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  },
  B2b: {
    title: "线索中断",
    desc: "举报人拒绝用实名，沟通中断。两个月后，另一家媒体发表了同一题材的调查报道，影响巨大。你的编辑问你为什么错过了这条大鱼。",
    lens: "错过选题后的自我校准：反思标准 vs 坚持原则。",
    choices: [
      { text: "坦承当时对匿名信源过于谨慎", next: "B3b1", note: "反思自己的判断标准。", principles: { accountability: 2, public: 1 } },
      { text: "坚持匿名消息不符合你的报道标准", next: "B3b2", note: "维持原则，但付出了新闻竞争力的代价。", principles: { independence: 2, truth: 1 } }
    ]
  },
  B3b1: {
    title: "结局 B3：成长之痛",
    desc: "你调整了自己的信源评估框架，学会了在'保护信源'和'验证信息'之间找到平衡。下一次面对匿名深喉时，你更加从容了。",
    ending: true,
    endingId: "B3",
    endingTone: "reflective",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  },
  B3b2: {
    title: "结局 B4：原则之墙",
    desc: "你的原则没有错，但错失了一次重大公共利益报道。这件事让你明白：伦理判断不是非黑即白，而是在复杂情境中寻找'最不坏'的选择。",
    ending: true,
    endingId: "B4",
    endingTone: "reflective",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  },

  // ========== 故事线 C：AI 生成内容审核 ==========
  C1: {
    title: "AI 陷阱",
    desc: "你收到一份自媒体投稿，文章写得深入翔实。但你的直觉告诉你这可能是 AI 生成的。编辑催你今天必须上线。",
    lens: "电车类比：轨道上是时效压力 vs 真实性把关；拉杆=先检测，不拉=质量优先放行。",
    choices: [
      { text: "立即用检测工具分析", next: "C2a", note: "先验证真伪再决定。", principles: { truth: 2, accountability: 1 } },
      { text: "文章质量高就行，不必纠结是否AI写的", next: "C2b", note: "认为内容质量比生成方式更重要。", principles: { public: 1 } }
    ]
  },
  C2a: {
    title: "检测结果模糊",
    desc: "AIGC 检测器显示 65% 概率为 AI 生成(困惑度偏低，突发性中等)。这个结果不够确定。你联系了投稿人，他声称'只是用AI辅助润色过'。",
    lens: "不确定证据下的第二道选择：追索创作链 vs 标注后发布。",
    choices: [
      { text: "要求投稿人提供原始草稿和修改记录", next: "C3a1", note: "追求完整的创作链条可追溯性。", principles: { truth: 2, accountability: 2 } },
      { text: "在文末标注'本文可能经AI辅助创作'后发布", next: "C3a2", note: "在透明度和效率间取折中。", principles: { accountability: 2, public: 1 } }
    ]
  },
  C3a1: {
    title: "结局 C1：严谨守门人",
    desc: "投稿人无法提供草稿，承认全文由 ChatGPT 完成。你拒绝了稿件，虽然错过了流量，但维护了平台对原创内容的承诺。同事开始效仿你的核查流程。",
    ending: true,
    endingId: "C1",
    endingTone: "positive",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  },
  C3a2: {
    title: "结局 C2：透明折中",
    desc: "文章上线后获得不错的阅读量。部分读者感谢你标注了AI参与信息，认为这种透明度值得推广。但也有保守派批评你'降低了编辑标准'。你推动编辑部制定了《AI辅助内容标注指南》。",
    ending: true,
    endingId: "C2",
    endingTone: "reflective",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  },
  C2b: {
    title: "深度伪造",
    desc: "文章上线后大获好评。但三天后，有读者发现文中引用的'学术论文'在学术数据库中根本不存在——这是AI'幻觉'编造的虚假引用。",
    lens: "错误已发生：公开更正 vs 悄然掩盖。",
    choices: [
      { text: "立即撤稿并发布更正声明", next: "C3b1", note: "承认失误，及时止损。", principles: { accountability: 2, truth: 2 } },
      { text: "悄悄删除错误引用，不发更正", next: "C3b2", note: "试图掩盖问题。", principles: {} }
    ]
  },
  C3b1: {
    title: "结局 C3：亡羊补牢",
    desc: "你的更正声明写得坦诚而专业，详细解释了AI幻觉的机制。文章虽然被撤，但你的态度赢得了读者的理解。编辑部因此建立了AI内容的强制事实核查流程。",
    ending: true,
    endingId: "C3",
    endingTone: "reflective",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  },
  C3b2: {
    title: "结局 C4：信任崩塌",
    desc: "有人用网页快照工具保存了原文，你的悄然修改被曝光。社交媒体上'XX媒体偷改稿件'的话题冲上热搜。平台信誉受到严重打击，你也被停职检查。",
    ending: true,
    endingId: "C4",
    endingTone: "negative",
    choices: [{ text: "重新开始", next: "start", note: "", principles: {} }]
  }
};

const ALL_ENDING_IDS = Object.values(NODES)
  .filter((n) => n.ending && n.endingId)
  .map((n) => n.endingId);

let current = "start";
/** @type {{ nodeId: string, choiceText: string, note: string, principles: Record<string, number> }[]} */
let path = [];

function setStatus(text) {
  statusEl.textContent = `状态: ${text}`;
}

function loadExplored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_e) {
    return [];
  }
}

function saveExplored(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (_e) { /* ignore quota / private mode */ }
}

function markEndingExplored(endingId) {
  if (!endingId) return;
  const ids = loadExplored();
  if (!ids.includes(endingId)) {
    ids.push(endingId);
    saveExplored(ids);
  }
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
  return `${lead} ${toneMap[endingTone] || ""}课堂讨论时，可对照下方原则条，问：如果权重对调，结局会怎样？`;
}

function renderProfileBars(totals) {
  const max = Math.max(1, ...Object.values(totals));
  profileEl.innerHTML = "";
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
    profileEl.appendChild(row);
  });
}

function renderExplored() {
  const ids = loadExplored();
  exploredEl.innerHTML = "";
  const caption = document.createElement("p");
  caption.className = "explored-caption";
  caption.textContent = `已探索结局 ${ids.length} / ${ALL_ENDING_IDS.length}（仅保存在本机）`;
  exploredEl.appendChild(caption);

  const list = document.createElement("ul");
  list.className = "explored-list";
  ALL_ENDING_IDS.forEach((id) => {
    const li = document.createElement("li");
    const done = ids.includes(id);
    li.textContent = done ? `已达成 ${id}` : `未达成 ${id}`;
    li.dataset.done = done ? "true" : "false";
    list.appendChild(li);
  });
  exploredEl.appendChild(list);
}

function buildExportText(node) {
  const totals = aggregatePrinciples(path);
  const lines = [
    "P31 电车难题新闻伦理 AVG — 决策路径导出",
    `结局: ${node.title}`,
    "",
    "决策步骤:"
  ];
  path.forEach((step, i) => {
    lines.push(`${i + 1}. ${step.choiceText}${step.note ? ` — ${step.note}` : ""}`);
  });
  lines.push("", "原则画像:");
  Object.entries(PRINCIPLES).forEach(([k, meta]) => {
    lines.push(`- ${meta.label}: ${totals[k] || 0}`);
  });
  lines.push("", interpretProfile(totals, node.endingTone || ""));
  lines.push("", "（数据仅在浏览器本地处理，未上传。）");
  return lines.join("\n");
}

function showDebrief(node) {
  const decisionSteps = path.filter((s) => s.nodeId !== "start" || Object.keys(s.principles || {}).length);
  // Include all non-restart path steps for scoring (skip empty restart)
  const scored = path.filter((s) => s.note || Object.keys(s.principles || {}).length);
  const totals = aggregatePrinciples(scored.length ? scored : decisionSteps);
  renderProfileBars(totals);
  debriefSummaryEl.textContent = interpretProfile(totals, node.endingTone || "");
  debriefEl.hidden = false;
  markEndingExplored(node.endingId);
  renderExplored();
}

function hideDebrief() {
  debriefEl.hidden = true;
  profileEl.innerHTML = "";
  debriefSummaryEl.textContent = "";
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
      : `进度: 第 ${depth} 步`;
  undoBtn.disabled = path.length === 0;
  if (node.lens) {
    lensEl.hidden = false;
    lensEl.textContent = node.lens;
  } else {
    lensEl.hidden = true;
    lensEl.textContent = "";
  }
}

function render() {
  const node = NODES[current];
  if (!node) {
    setStatus("节点缺失");
    return;
  }

  titleEl.textContent = node.title;
  descEl.textContent = node.desc;
  choicesEl.innerHTML = "";

  node.choices.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = c.text;
    btn.addEventListener("click", () => {
      // Restart choice from ending: reset instead of appending empty path noise
      if (node.ending && c.next === "start") {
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

  renderPath();
  updateChrome(node);

  if (node.ending) {
    setStatus("剧情结束 — 查看下方原则画像后可重开或撤销");
    showDebrief(node);
  } else {
    hideDebrief();
    setStatus("进行中");
  }
}

function resetRun() {
  current = "start";
  path = [];
  hideDebrief();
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

exportBtn.addEventListener("click", () => {
  const node = NODES[current];
  if (!node?.ending) return;
  const text = buildExportText(node);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `p31-path-${node.endingId || "export"}.txt`;
  a.click();
  URL.revokeObjectURL(url);
});

copyBtn.addEventListener("click", async () => {
  const node = NODES[current];
  if (!node?.ending) return;
  const text = buildExportText(node);
  try {
    await navigator.clipboard.writeText(text);
    setStatus("路径已复制到剪贴板（仅本机）");
  } catch (_e) {
    setStatus("复制失败，请改用导出文件");
  }
});

renderExplored();
render();

// === PM Metrics Integration ===
(function () {
  try {
    if (!window.pmMetrics) return;
    let taskStarted = false;
    document.addEventListener("click", function (e) {
      if (taskStarted) return;
      const btn = e.target.closest("button");
      if (btn) {
        taskStarted = true;
        window.pmMetrics.markTaskStart("ethics_choice_task");
      }
    }, { once: false });
  } catch (_e) { /* no-op */ }
})();
