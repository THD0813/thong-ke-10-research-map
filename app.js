/* Bản đồ Trực quan Nghiên cứu · Tự động tải từ data/vault.json (+ lazy data/docs.json) */

const state = {
  vault: null,
  docs: null,
  activeView: "overview",
  timelineFilter: "all",
  netScope: "ALL",
  netQuery: "",
  selected: null, // { type: 'source'|'evidence'|'claim'|'section', id: string }
  wpStatus: "ALL",
  wpFolder: "ALL",
};

const STUDENT_STEPS = [
  {
    num: 1,
    title: "Tự chọn công cụ",
    highlight: false,
    desc: "Học sinh tự chọn giữa dụng cụ đo, Casio, Google Sheets/Excel hoặc CODAP khi đứng trước bài toán có nhiều phương án cùng dùng được (không làm theo lệnh chỉ định sẵn).",
  },
  {
    num: 2,
    title: "Tự thực hiện nhiệm vụ",
    highlight: false,
    desc: "Thực hành thu thập, làm sạch và tính các số đặc trưng thống kê lớp 10 bằng chính công cụ mình chọn; lưu lại bản làm đầu tiên trước khi có gợi ý.",
  },
  {
    num: 3,
    title: "Nhận diện nguy cơ sai",
    highlight: false,
    desc: "Tự đặt câu hỏi: “Cách làm của mình có thể sai ngầm ở đâu dù kết quả nhìn có vẻ đúng?” (nhầm chia n−1, gõ cứng mẫu số, lọc sai dòng, nhầm trung bình với trung vị...).",
  },
  {
    num: 4,
    title: "Tự tạo phép kiểm",
    highlight: true,
    desc: "Điểm mới Q25: Chính học sinh quyết định thay đổi dữ liệu hay cách quan sát nào để thử lại quy trình của mình (không chờ giáo viên đưa sẵn ca kiểm).",
  },
  {
    num: 5,
    title: "Dự đoán trước khi bấm",
    highlight: false,
    desc: "Trước khi chạy phép kiểm, học sinh dự đoán rõ: nếu làm đúng phải ra số nào, nếu mắc lỗi nghi ngờ sẽ ra số nào.",
  },
  {
    num: 6,
    title: "Tự đánh giá giới hạn",
    highlight: true,
    desc: "Điểm mới Q26–Q27: Tự nhận ra phép kiểm vừa chạy đã loại được lỗi nào và CHƯA loại được lỗi nào — không cam kết quá phạm vi bằng chứng trước khi được nhắc.",
  },
  {
    num: 7,
    title: "Giữ hay Điều chỉnh",
    highlight: false,
    desc: "Dựa vào bằng chứng vừa tạo để quyết định giữ nguyên công cụ, sửa công thức, hay ghi rõ điều kiện sử dụng khi bàn giao cho người khác.",
  },
  {
    num: 8,
    title: "Vận dụng bài mới",
    highlight: false,
    desc: "Khi rút gợi ý và chuyển sang một nhiệm vụ thống kê mới (ví dụ bài trung vị khi dữ liệu chưa sắp thứ tự), quan sát xem học sinh có tự làm lại được chuỗi hành vi trên không.",
  },
];

const FIVE_MEASURES = [
  {
    code: "BP 1",
    bh: "Tạo bối cảnh chọn công cụ",
    title: "Xây dựng các chủ đề dự án thống kê gắn với thực tiễn học đường và hướng dẫn HS lập kế hoạch sử dụng công cụ",
    desc: "Thiết kế 4 chủ đề dự án có đối tượng nhận sản phẩm thật; ngay từ bước lập kế hoạch, mỗi học sinh phải tự dự kiến công cụ khả thi cho từng pha PPDAC.",
  },
  {
    code: "BP 2",
    bh: "Biểu hiện 1 (Thông tư 32)",
    title: "Hướng dẫn HS nhận biết tác dụng và quy cách sử dụng công cụ qua phiếu hướng dẫn và thực hành thu thập dữ liệu ban đầu",
    desc: "Giúp học sinh nắm đúng quy cách Casio (σx vs sx), bảng tính (VAR.P vs VAR.S), CODAP và thực hành thu thập dữ liệu ban đầu để tránh sai sót kỹ thuật nền.",
  },
  {
    code: "BP 3",
    bh: "Biểu hiện 2 (Thông tư 32)",
    title: "Tổ chức cho HS phối hợp công cụ trong thu thập, làm sạch, tính toán và biểu diễn dữ liệu thực tế của dự án",
    desc: "Lưu bản làm đầu tiên của từng học sinh trước khi giáo viên góp ý; phối hợp chuỗi công cụ (đo/Forms → Sheets/Excel → Casio kiểm chéo → CODAP trực quan hóa).",
  },
  {
    code: "BP 4",
    bh: "Biểu hiện 3 (Trọng tâm)",
    title: "Tổ chức báo cáo sản phẩm dự án kết hợp thảo luận, đối chiếu kết quả để rèn luyện kỹ năng đánh giá và lựa chọn công cụ",
    desc: "Trọng tâm nghiên cứu Q25–Q27: học sinh tự thiết kế phép kiểm phân biệt các cách dùng công cụ cùng ra 1 đáp số, tự nêu giới hạn của phép kiểm và phản biện lựa chọn công cụ.",
  },
  {
    code: "BP 5",
    bh: "Đánh giá quá trình",
    title: "Tổ chức đánh giá quá trình theo tiến độ dự án kết hợp tự đánh giá và đánh giá lẫn nhau để HS điều chỉnh cách dùng công cụ",
    desc: "Ghi tách bạch hành động học sinh tự thực hiện trước gợi ý với hành động sau gợi ý; kiểm tra khả năng vận dụng độc lập ở tình huống cập nhật mới.",
  },
];

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ==================== BOOTSTRAP ==================== */
async function init() {
  try {
    const res = await fetch("data/vault.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.vault = await res.json();
    renderAll();
  } catch (err) {
    document.getElementById("sync-badge").textContent = "Lỗi tải data/vault.json";
    console.error(err);
  }
}

function renderAll() {
  const { meta } = state.vault;
  document.getElementById("meta-subtitle").textContent =
    `Đề án Thạc sĩ · ${meta.author} · ${meta.institution} · ${meta.supervisors}`;
  document.getElementById("sync-badge").innerHTML =
    `<span class="dot" aria-hidden="true"></span>Hồ sơ nghiên cứu · ${esc(meta.latest_milestone)} · Ma trận ${esc(meta.matrix_version)} (${esc(meta.synced_at)})`;
  document.getElementById("footer-meta").textContent =
    `Nguồn: ${meta.matrix_file} · Cập nhật lúc ${meta.synced_at}`;

  renderOverview();
  renderTimeline();
  renderNetworkToolbar();
  renderNetwork();
  renderSandbox();
  renderMeasures();
  renderWorkplan();
  bindGlobalEvents();
}

/* ==================== VIEW 1: OVERVIEW ==================== */
function renderOverview() {
  const c = state.vault.meta.counts;
  const kpis = [
    { val: `${c.pdf_total} PDF`, label: "Tài liệu gốc đã tải", sub: `${c.pdf_highlighted} bản đã tô sáng chú thích` },
    { val: `${c.claims} LD`, label: "Luận điểm nghiên cứu", sub: `LD001 – LD${String(c.claims).padStart(3, "0")} có kiểm chứng` },
    { val: `${c.evidences} H`, label: "Bằng chứng trích dẫn", sub: "Gắn chính xác từng số trang PDF" },
    { val: `${c.matrix_links}`, label: `Liên kết truy vết (${state.vault.meta.matrix_version})`, sub: `${c.milestones} mốc Q · ${c.workplan_cards} thẻ đề cương` },
  ];
  document.getElementById("kpi-grid").innerHTML = kpis
    .map(
      (k) => `
      <div class="kpi-card">
        <span class="kpi-value">${esc(k.val)}</span>
        <span class="kpi-label">${esc(k.label)}</span>
        <span class="kpi-sub">${esc(k.sub)}</span>
      </div>`
    )
    .join("");

  // 8-step interactive flow
  const flowEl = document.getElementById("steps-flow");
  flowEl.innerHTML = STUDENT_STEPS.map(
    (s, idx) => `
    <button type="button" class="step-node ${s.highlight ? "is-highlight" : ""} ${idx === 5 ? "is-selected" : ""}" data-step="${idx}">
      <span class="step-num">${s.num}</span>
      <span class="step-title">${esc(s.title)}</span>
    </button>`
  ).join("");
  showStepExplain(5);
  flowEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-step]");
    if (!btn) return;
    const idx = Number(btn.dataset.step);
    flowEl.querySelectorAll(".step-node").forEach((b) => b.classList.remove("is-selected"));
    btn.classList.add("is-selected");
    showStepExplain(idx);
  });

  // Latest milestone verdict card
  const latestMs = state.vault.milestones[state.vault.milestones.length - 1];
  if (latestMs) {
    document.getElementById("latest-q-eyebrow").textContent =
      `Phán quyết mới nhất · Mốc ${latestMs.id} (${latestMs.claims_count} luận điểm · ${latestMs.evidences_count} bằng chứng)`;
    document.getElementById("latest-q-title").textContent = latestMs.title;
    document.getElementById("latest-q-verdict").innerHTML =
      `<strong>${esc(latestMs.verdict_title || "Nhận định tổng hợp")}:</strong><br>${esc(latestMs.verdict_text)}`;
    const primaryDoc = latestMs.docs.find((d) => d.id.endsWith("_Tong_hop")) || latestMs.docs[0];
    if (primaryDoc) {
      document.getElementById("btn-open-latest-verdict").onclick = () => openDocModal(primaryDoc.id);
    }
  }

  // Overview mini timeline (last 6 key milestones)
  const keyMs = state.vault.milestones.filter((m) => m.num >= 22 || m.num === 16 || m.num === 21);
  const ovTl = document.getElementById("overview-timeline");
  ovTl.innerHTML = keyMs
    .map((m, idx) => {
      const cls = idx === keyMs.length - 1 ? "is-latest" : m.verdict_type === "warning" ? "is-warn" : "";
      return `
      <button type="button" class="mini-ms ${cls}" data-open-ms="${esc(m.id)}">
        <span class="mini-ms-id">${esc(m.id)}</span>
        <span class="mini-ms-title">${esc(m.title)}</span>
      </button>`;
    })
    .join("");
  ovTl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open-ms]");
    if (!btn) return;
    const ms = state.vault.milestones.find((x) => x.id === btn.dataset.openMs);
    if (ms && ms.docs.length) {
      const pref = ms.docs.find((d) => d.id.endsWith("_Tong_hop") || d.id.endsWith("_Phan_bien") || d.id.endsWith("_Tong_the")) || ms.docs[0];
      openDocModal(pref.id);
    }
  });
}

function showStepExplain(idx) {
  const s = STUDENT_STEPS[idx];
  document.getElementById("step-explain").innerHTML =
    `<strong>Bước ${s.num} · ${esc(s.title)}:</strong> ${esc(s.desc)}`;
}

/* ==================== VIEW 2: TIMELINE ==================== */
function renderTimeline() {
  const list = document.getElementById("timeline-list");
  const filtered = state.vault.milestones
    .filter((m) => {
      if (state.timelineFilter === "recent") return m.num >= 22;
      if (state.timelineFilter === "early") return m.num < 22;
      return true;
    })
    .slice()
    .reverse();

  list.innerHTML = filtered
    .map(
      (m) => `
      <article class="ms-card type-${esc(m.verdict_type)}">
        <div class="ms-top">
          <span class="ms-badge">${esc(m.id)}</span>
          <span class="ms-stats">${m.docs.length} phiếu · ${m.claims_count} luận điểm · ${m.evidences_count} bằng chứng</span>
        </div>
        <h3 class="ms-title">${esc(m.title)}</h3>
        ${m.verdict_text ? `<p class="ms-verdict">${esc(m.verdict_text)}</p>` : ""}
        <div class="ms-docs">
          ${m.docs
            .map((d) => `<button type="button" class="doc-chip" data-open-doc="${esc(d.id)}">${esc(d.id)} · ${esc(d.title.slice(0, 48))}</button>`)
            .join("")}
        </div>
      </article>`
    )
    .join("");
}

/* ==================== VIEW 3: 4-COLUMN TRACEABILITY NETWORK ==================== */
function renderNetworkToolbar() {
  const scopes = ["ALL", ...new Set(state.vault.claims.map((c) => c.scope).filter(Boolean)).values()];
  // Show ALL + latest 6 Q scopes
  const sortedScopes = scopes
    .filter((s) => s !== "ALL")
    .sort((a, b) => Number(b.replace(/\D/g, "") || 0) - Number(a.replace(/\D/g, "") || 0))
    .slice(0, 7);
  const pills = ["ALL", ...sortedScopes];
  const container = document.getElementById("net-scope-pills");
  container.innerHTML = pills
    .map(
      (sc) =>
        `<button type="button" class="pill ${state.netScope === sc ? "is-active" : ""}" data-nscope="${esc(sc)}">${
          sc === "ALL" ? `Tất cả (${state.vault.claims.length} LD)` : esc(sc)
        }</button>`
    )
    .join("");
}

function getFilteredMatrix() {
  const q = state.netQuery.trim().toLowerCase();
  const claimScopeMap = new Map(state.vault.claims.map((c) => [c.id, c.scope]));
  return state.vault.matrix.filter((row) => {
    if (state.netScope !== "ALL" && claimScopeMap.get(row.ld) !== state.netScope) return false;
    if (!q) return true;
    return (
      row.ld.toLowerCase().includes(q) ||
      row.source.toLowerCase().includes(q) ||
      row.evidence.toLowerCase().includes(q) ||
      row.claim.toLowerCase().includes(q) ||
      row.section.toLowerCase().includes(q)
    );
  });
}

function renderNetwork() {
  const rows = getFilteredMatrix();
  const srcMap = new Map(state.vault.sources.map((s) => [s.id, s]));
  const evMap = new Map(state.vault.evidences.map((e) => [e.id, e]));
  const clMap = new Map(state.vault.claims.map((c) => [c.id, c]));

  const srcIds = [...new Set(rows.map((r) => r.source).filter(Boolean))];
  const evIds = [...new Set(rows.map((r) => r.evidence).filter(Boolean))];
  const ldIds = [...new Set(rows.map((r) => r.ld).filter(Boolean))];
  const secIds = [...new Set(rows.map((r) => r.section).filter(Boolean))];

  // Compute related sets if something is selected
  let relSrc = new Set(),
    relEv = new Set(),
    relLd = new Set(),
    relSec = new Set();
  if (state.selected) {
    const { type, id } = state.selected;
    const matched = rows.filter((r) => {
      if (type === "source") return r.source === id;
      if (type === "evidence") return r.evidence === id;
      if (type === "claim") return r.ld === id;
      if (type === "section") return r.section === id;
      return false;
    });
    matched.forEach((r) => {
      if (r.source) relSrc.add(r.source);
      if (r.evidence) relEv.add(r.evidence);
      if (r.ld) relLd.add(r.ld);
      if (r.section) relSec.add(r.section);
    });
  }

  const nodeCls = (type, id, relSet) => {
    if (!state.selected) return "";
    if (state.selected.type === type && state.selected.id === id) return "is-selected";
    return relSet.has(id) ? "is-related" : "is-dim";
  };

  // Sort selected/related items to top for immediate visibility
  const sortByRel = (arr, type, relSet) => {
    if (!state.selected) return arr;
    return arr.slice().sort((a, b) => {
      const sa = state.selected.type === type && state.selected.id === a ? 2 : relSet.has(a) ? 1 : 0;
      const sb = state.selected.type === type && state.selected.id === b ? 2 : relSet.has(b) ? 1 : 0;
      return sb - sa;
    });
  };

  document.getElementById("cnt-col-src").textContent = srcIds.length;
  document.getElementById("cnt-col-ev").textContent = evIds.length;
  document.getElementById("cnt-col-ld").textContent = ldIds.length;
  document.getElementById("cnt-col-sec").textContent = secIds.length;

  document.getElementById("col-sources").innerHTML = sortByRel(srcIds, "source", relSrc)
    .map((id) => {
      const s = srcMap.get(id);
      const label = s ? `${s.reference || s.title}` : id;
      return `<button type="button" class="net-node ${nodeCls("source", id, relSrc)}" data-ntype="source" data-nid="${esc(id)}">
        <span class="net-node-id"><span>${esc(id)}</span><span>${s && s.has_highlight ? "Đã tô PDF" : ""}</span></span>
        <span class="net-node-label">${esc(label.slice(0, 72))}</span>
      </button>`;
    })
    .join("");

  document.getElementById("col-evidences").innerHTML = sortByRel(evIds, "evidence", relEv)
    .slice(0, 120)
    .map((id) => {
      const e = evMap.get(id);
      const pg = e && e.page ? `tr. ${e.page}` : "";
      const title = e ? e.title.replace(/^TL\d+-H\d+\s*·\s*/, "") : id;
      return `<button type="button" class="net-node ${nodeCls("evidence", id, relEv)}" data-ntype="evidence" data-nid="${esc(id)}">
        <span class="net-node-id"><span>${esc(id)}</span><span>${esc(pg)}</span></span>
        <span class="net-node-label">${esc(title.slice(0, 70))}</span>
      </button>`;
    })
    .join("");

  document.getElementById("col-claims").innerHTML = sortByRel(ldIds, "claim", relLd)
    .map((id) => {
      const c = clMap.get(id);
      return `<button type="button" class="net-node ${nodeCls("claim", id, relLd)}" data-ntype="claim" data-nid="${esc(id)}">
        <span class="net-node-id"><span>${esc(id)}</span><span>${esc(c ? c.scope : "")}</span></span>
        <span class="net-node-label">${esc((c ? c.claim : id).slice(0, 82))}</span>
      </button>`;
    })
    .join("");

  document.getElementById("col-sections").innerHTML = sortByRel(secIds, "section", relSec)
    .map((id) => {
      const cnt = rows.filter((r) => r.section === id).length;
      return `<button type="button" class="net-node ${nodeCls("section", id, relSec)}" data-ntype="section" data-nid="${esc(id)}">
        <span class="net-node-id"><span>Mục ${esc(id)}</span><span>${cnt} liên kết</span></span>
        <span class="net-node-label">Vị trí dự kiến trong đề án</span>
      </button>`;
    })
    .join("");

  renderInspector(rows, srcMap, evMap, clMap);
}

function renderInspector(rows, srcMap, evMap, clMap) {
  const box = document.getElementById("net-inspector");
  if (!state.selected) {
    box.innerHTML = `<div class="inspector-empty">
      <p><strong>Bấm vào 1 ô bất kỳ</strong> ở 4 cột bên trái để làm sáng toàn bộ đường nối từ <em>Trang PDF → Bằng chứng tô sáng → Luận điểm → Vị trí Đề án</em>.</p>
      <p>Gợi ý thử bấm nhanh: <button type="button" class="wiki-link" data-ntype="claim" data-nid="LD099">LD099 (Q27)</button> hoặc <button type="button" class="wiki-link" data-ntype="claim" data-nid="LD075">LD075 (Q25)</button>.</p>
    </div>`;
    return;
  }

  const { type, id } = state.selected;
  const matched = rows.filter((r) =>
    type === "source" ? r.source === id : type === "evidence" ? r.evidence === id : type === "claim" ? r.ld === id : r.section === id
  );

  if (type === "claim") {
    const c = clMap.get(id);
    const evs = [...new Set(matched.map((r) => r.evidence))];
    const srcs = [...new Set(matched.map((r) => r.source))];
    box.innerHTML = `
      <span class="eyebrow">Luận điểm · ${esc(c?.scope || "")} · ${esc(c?.status || "")}</span>
      <h3 class="inspector-title">${esc(id)}</h3>
      <div class="inspector-box"><strong>Nội dung luận điểm:</strong><br>${esc(c?.claim || "")}</div>
      <p class="muted-note" style="margin:0 0 0.6rem"><strong>Mục dự kiến:</strong> ${esc(c?.section || "—")} · <strong>Trạng thái:</strong> ${esc(c?.decision || "Chờ duyệt")}</p>
      <p style="font-size:0.82rem;margin:0 0 0.35rem"><strong>Bằng chứng nối trực tiếp (${evs.length}):</strong></p>
      <div class="inspector-links">${evs.map((e) => `<button type="button" class="doc-chip" data-open-doc="${esc(e)}">${esc(e)}</button>`).join("")}</div>
      <p style="font-size:0.82rem;margin:0 0 0.35rem"><strong>Nguồn PDF (${srcs.length}):</strong></p>
      <div class="inspector-links">${srcs.map((s) => `<button type="button" class="doc-chip" data-open-doc="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <button type="button" class="btn-primary btn-sm" data-open-doc="${esc(id)}">Mở nguyên văn phiếu ${esc(id)}</button>`;
  } else if (type === "evidence") {
    const e = evMap.get(id);
    const lds = [...new Set(matched.map((r) => r.ld))];
    box.innerHTML = `
      <span class="eyebrow">Bằng chứng tô sáng · ${esc(e?.scope || "")} · Loại: ${esc(e?.category || "")}</span>
      <h3 class="inspector-title">${esc(e?.title || id)}</h3>
      <p style="font-size:0.84rem;margin:0 0 0.6rem"><strong>Nguồn:</strong> ${esc(e?.source || "")} · <strong>Trang PDF:</strong> ${esc(e?.page || "—")} (trang in: ${esc(e?.printed || "—")})</p>
      ${e?.quote ? `<div class="inspector-quote">“${esc(e.quote)}”</div>` : ""}
      ${e?.note ? `<div class="inspector-box">${esc(e.note)}</div>` : ""}
      <p style="font-size:0.82rem;margin:0 0 0.35rem"><strong>Phục vụ luận điểm (${lds.length}):</strong></p>
      <div class="inspector-links">${lds.map((l) => `<button type="button" class="doc-chip" data-open-doc="${esc(l)}">${esc(l)}</button>`).join("")}</div>
      <button type="button" class="btn-primary btn-sm" data-open-doc="${esc(id)}">Mở nguyên văn bằng chứng</button>`;
  } else if (type === "source") {
    const s = srcMap.get(id);
    const lds = [...new Set(matched.map((r) => r.ld))];
    box.innerHTML = `
      <span class="eyebrow">Nguồn tài liệu PDF · Nhóm ${esc(s?.group || "—")}</span>
      <h3 class="inspector-title">${esc(id)} · ${esc(s?.title || "")}</h3>
      <p style="font-size:0.84rem;margin:0 0 0.6rem">${esc(s?.reference || "")} — <em>${esc(s?.publication || "")}</em></p>
      ${s?.summary ? `<div class="inspector-box">${esc(s.summary)}</div>` : ""}
      <p style="font-size:0.82rem;margin:0 0 0.35rem"><strong>Luận điểm trích từ nguồn này (${lds.length}):</strong></p>
      <div class="inspector-links">${lds.map((l) => `<button type="button" class="doc-chip" data-open-doc="${esc(l)}">${esc(l)}</button>`).join("")}</div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
        <button type="button" class="btn-primary btn-sm" data-open-doc="${esc(id)}">Đọc phiếu đọc sâu ${esc(id)}</button>
        ${s?.url ? `<a class="btn-secondary btn-sm" style="text-decoration:none" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Mở link bài gốc ↗</a>` : ""}
      </div>`;
  } else {
    const lds = [...new Set(matched.map((r) => r.ld))];
    box.innerHTML = `
      <span class="eyebrow">Vị trí trong Đề án</span>
      <h3 class="inspector-title">Mục ${esc(id)}</h3>
      <p style="font-size:0.85rem">Có <strong>${lds.length} luận điểm</strong> (${matched.length} lượt bằng chứng) dự kiến đưa vào mục này.</p>
      <div class="inspector-links">${lds.map((l) => `<button type="button" class="doc-chip" data-open-doc="${esc(l)}">${esc(l)}</button>`).join("")}</div>`;
  }
}

/* ==================== VIEW 4: SANDBOX & 5 MEASURES ==================== */
function parseNums(str) {
  return str
    .split(/[,;\s]+/)
    .map((x) => Number(x.replace(",", ".")))
    .filter((n) => Number.isFinite(n));
}

function fmt(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(3).replace(/\.?0+$/, "");
}

function updateVarianceSandbox(str) {
  const xs = parseNums(str);
  const resEl = document.getElementById("var-results");
  const verEl = document.getElementById("var-verdict");
  if (xs.length < 2) {
    resEl.innerHTML = `<p class="muted-note">Hãy nhập ít nhất 2 số hợp lệ.</p>`;
    verEl.textContent = "";
    return;
  }
  const n = xs.length;
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const ss = xs.reduce((a, b) => a + (b - mean) ** 2, 0);
  const vN = ss / n;
  const vNm1 = ss / (n - 1);
  const v4 = ss / 4;
  const vRound = Math.round(vN);

  const eq = (a, b) => Math.abs(a - b) < 1e-9;
  const cards = [
    { name: `Đúng SGK (chia n = ${n})`, val: vN, cls: "is-truth", note: "Chuẩn cần bảo đảm" },
    {
      name: `Nhầm chia (n − 1 = ${n - 1})`,
      val: vNm1,
      cls: eq(vNm1, vN) ? "is-masked" : "is-caught",
      note: eq(vNm1, vN) ? "TRÙNG ĐÁP SỐ — chưa phát hiện được!" : "Đã tách lộ ra khỏi đáp số chuẩn!",
    },
    {
      name: "Sai ẩn: Luôn chia cố định 4",
      val: v4,
      cls: eq(v4, vN) ? "is-masked" : "is-caught",
      note: eq(v4, vN) ? "TRÙNG ĐÁP SỐ — lỗi vẫn ẩn kín!" : "Đã vạch trần lỗi gõ cứng số 4!",
    },
    {
      name: "Sai ẩn: Làm tròn sớm số nguyên",
      val: vRound,
      cls: eq(vRound, vN) ? "is-masked" : "is-caught",
      note: eq(vRound, vN) ? "TRÙNG ĐÁP SỐ — chưa lộ làm tròn sớm!" : "Đã tách lộ ra khỏi giá trị chính xác!",
    },
  ];

  resEl.innerHTML = cards
    .map(
      (c) => `
      <div class="res-box ${c.cls}">
        <div class="res-name">${esc(c.name)}</div>
        <div class="res-num">${esc(fmt(c.val))}</div>
        <div class="res-status">${esc(c.note)}</div>
      </div>`
    )
    .join("");

  const maskedNames = cards.slice(1).filter((c) => c.cls === "is-masked").map((c) => c.name);
  if (maskedNames.length === 0) {
    verEl.innerHTML = `<strong>Phép kiểm mạnh!</strong> Dãy <code>${esc(xs.join(", "))}</code> (tổng bình phương độ lệch = <code>${esc(fmt(ss))}</code>) đã <strong>tách lộ toàn bộ cả 3 cách tính sai</strong>.`;
  } else {
    verEl.innerHTML = `<strong>Cảnh báo giới hạn phép kiểm:</strong> Với dãy <code>${esc(xs.join(", "))}</code>, vẫn còn <strong>${maskedNames.length} cách tính sai cho trùng đáp số</strong> (${esc(maskedNames.join("; "))}). Nếu học sinh vội kết luận “công thức đúng cho mọi lô” là <em>vượt quá phạm vi bằng chứng</em>.`;
  }
}

function updateMedianSandbox(str) {
  const xs = parseNums(str);
  const resEl = document.getElementById("med-results");
  const verEl = document.getElementById("med-verdict");
  if (xs.length !== 5) {
    resEl.innerHTML = `<p class="muted-note">Hãy nhập đúng 5 số để khớp tình huống 5 lượt chờ.</p>`;
    verEl.textContent = "";
    return;
  }
  const sorted = xs.slice().sort((a, b) => a - b);
  const med = sorted[2];
  const third = xs[2];
  const mean = xs.reduce((a, b) => a + b, 0) / 5;
  const midRange = (sorted[0] + sorted[4]) / 2;
  const eq = (a, b) => Math.abs(a - b) < 1e-9;

  const cards = [
    { name: "Trung vị chuẩn (đã sắp thứ tự)", val: med, cls: "is-truth", note: `Dãy đã sắp: ${sorted.join(", ")}` },
    {
      name: "Lỗi lấy nhầm ô thứ 3 chưa sắp",
      val: third,
      cls: eq(third, med) ? "is-masked" : "is-caught",
      note: eq(third, med) ? "TRÙNG ĐÁP SỐ — chưa loại được lỗi!" : "Đã vạch trần lỗi không sắp thứ tự!",
    },
    {
      name: "Lỗi bấm nhầm Trung bình cộng",
      val: mean,
      cls: eq(mean, med) ? "is-masked" : "is-caught",
      note: eq(mean, med) ? "TRÙNG ĐÁP SỐ — xáo thứ tự không bao giờ tách được!" : "Đã tách lộ nhầm Trung bình với Trung vị!",
    },
    {
      name: "Lỗi lấy nửa tổng (Min + Max)/2",
      val: midRange,
      cls: eq(midRange, med) ? "is-masked" : "is-caught",
      note: eq(midRange, med) ? "TRÙNG ĐÁP SỐ — chưa loại được!" : "Đã tách lộ khỏi trung vị chuẩn!",
    },
  ];

  resEl.innerHTML = cards
    .map(
      (c) => `
      <div class="res-box ${c.cls}">
        <div class="res-name">${esc(c.name)}</div>
        <div class="res-num">${esc(fmt(c.val))}</div>
        <div class="res-status">${esc(c.note)}</div>
      </div>`
    )
    .join("");

  const masked = cards.slice(1).filter((c) => c.cls === "is-masked");
  if (masked.length === 0) {
    verEl.innerHTML = `<strong>Phép kiểm đạt sức phân biệt đầy đủ!</strong> Việc vừa xáo vị trí vừa làm lệch cực đại đã tách cả 3 cách tính sai khỏi trung vị chuẩn <strong>${esc(fmt(med))}</strong>.`;
  } else {
    verEl.innerHTML = `<strong>Chú ý toán học (Q26):</strong> Mọi cách đảo thứ tự đều <em>bảo toàn cả Trung vị lẫn Trung bình cộng</em>. Hiện vẫn còn <strong>${masked.length} lỗi trùng đáp số ${esc(fmt(med))}</strong> — hãy thử bấm bước 4 (đổi cực đại lên 31) để xem điều kỳ diệu!`;
  }
}

function renderSandbox() {
  const varIn = document.getElementById("var-input");
  const medIn = document.getElementById("med-input");
  updateVarianceSandbox(varIn.value);
  updateMedianSandbox(medIn.value);

  varIn.addEventListener("input", () => updateVarianceSandbox(varIn.value));
  medIn.addEventListener("input", () => updateMedianSandbox(medIn.value));

  document.querySelectorAll("[data-var]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-var]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      varIn.value = btn.dataset.var;
      updateVarianceSandbox(varIn.value);
    });
  });

  document.querySelectorAll("[data-med]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-med]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      medIn.value = btn.dataset.med;
      updateMedianSandbox(medIn.value);
    });
  });

  // Subtabs (WAI-ARIA compliant)
  const tabs = document.querySelectorAll('.subtab-btn[role="tab"]');
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      document.getElementById("panel-var").hidden = tab.id !== "tab-var";
      document.getElementById("panel-med").hidden = tab.id !== "tab-med";
    });
  });
}

function renderMeasures() {
  document.getElementById("measures-grid").innerHTML = FIVE_MEASURES.map(
    (m) => `
    <article class="measure-card">
      <div class="measure-head">
        <span class="measure-badge">${esc(m.code)}</span>
        <span class="measure-bh">${esc(m.bh)}</span>
      </div>
      <h4>${esc(m.title)}</h4>
      <p>${esc(m.desc)}</p>
    </article>`
  ).join("");
}

/* ==================== VIEW 5: WORKPLAN ==================== */
function statusClass(st) {
  const s = (st || "").toLowerCase();
  if (s.includes("đã duyệt")) return "st-done";
  if (s.includes("đang làm")) return "st-doing";
  if (s.includes("chờ duyệt")) return "st-wait";
  if (s.includes("cần sửa")) return "st-fix";
  return "st-todo";
}

function renderWorkplan() {
  const wp = state.vault.workplan;
  const counts = {};
  wp.forEach((w) => {
    counts[w.trang_thai] = (counts[w.trang_thai] || 0) + 1;
  });

  const order = ["Đã duyệt", "Chờ duyệt", "Đang làm", "Cần sửa", "Chưa làm"];
  document.getElementById("wp-summary").innerHTML = order
    .map(
      (st) => `
      <div class="status-box">
        <strong>${counts[st] || 0}</strong>
        <span>${esc(st)}</span>
      </div>`
    )
    .join("");

  const stPills = ["ALL", ...order.filter((s) => counts[s])];
  document.getElementById("wp-status-pills").innerHTML = stPills
    .map(
      (s) =>
        `<button type="button" class="pill ${state.wpStatus === s ? "is-active" : ""}" data-wpst="${esc(s)}">${
          s === "ALL" ? `Tất cả trạng thái (${wp.length})` : `${esc(s)} (${counts[s]})`
        }</button>`
    )
    .join("");

  const folders = ["ALL", ...new Set(wp.map((w) => w.folder))];
  const folderLabels = {
    ALL: "Tất cả phần",
    "00_Mo_dau": "Mở đầu",
    "01_Chuong_1": "Chương 1",
    "02_Chuong_2": "Chương 2",
    "03_Chuong_3": "Chương 3",
    "04_Hoan_thien": "Hoàn thiện",
    "05_Sau_nhom_doc": "6 Nhóm đọc",
    "06_Bon_san_pham": "4 Sản phẩm",
  };
  document.getElementById("wp-folder-pills").innerHTML = folders
    .map(
      (f) =>
        `<button type="button" class="pill ${state.wpFolder === f ? "is-active" : ""}" data-wpf="${esc(f)}">${esc(
          folderLabels[f] || f
        )}</button>`
    )
    .join("");

  renderWorkplanRows();
}

function renderWorkplanRows() {
  const filtered = state.vault.workplan.filter((w) => {
    if (state.wpStatus !== "ALL" && w.trang_thai !== state.wpStatus) return false;
    if (state.wpFolder !== "ALL" && w.folder !== state.wpFolder) return false;
    return true;
  });

  document.getElementById("wp-tbody").innerHTML = filtered
    .map(
      (w) => `
      <tr>
        <td><code>${esc(w.muc || w.id)}</code></td>
        <td><strong>${esc(w.ten)}</strong>${w.question ? `<div style="font-size:0.8rem;color:#64748b;margin-top:0.2rem">${esc(w.question)}</div>` : ""}</td>
        <td>${esc(w.dot)}</td>
        <td><span class="tag-status ${statusClass(w.trang_thai)}">${esc(w.trang_thai)}</span></td>
        <td>${esc(w.xu_ly || "—")}</td>
        <td><button type="button" class="doc-chip" data-open-doc="${esc(w.id)}">Xem thẻ</button></td>
      </tr>`
    )
    .join("");
}

/* ==================== MODAL READER (LAZY-LOAD docs.json) ==================== */
async function ensureDocs() {
  if (state.docs) return state.docs;
  const res = await fetch("data/docs.json");
  state.docs = await res.json();
  return state.docs;
}

function renderMarkdown(md) {
  const lines = md.split(/\r?\n/);
  let html = "";
  let inList = false;
  let inTable = false;

  const inline = (txt) => {
    let s = esc(txt);
    // Wikilinks [[Target|Label]] or [[Target]]
    s = s.replace(/\[\[([^\]]+)\]\]/g, (_, inner) => {
      const [rawTarget, label] = inner.split("|");
      const target = rawTarget.split("#")[0].trim();
      const disp = (label || rawTarget).trim();
      if (target.endsWith(".pdf")) {
        return `<span class="tag-status st-todo" title="Tệp PDF lưu cục bộ trong Obsidian">${disp}</span>`;
      }
      return `<button type="button" class="wiki-link" data-open-doc="${target}">${disp}</button>`;
    });
    s = s.replace(/\[([^\]]+)\]\(&lt;([^&]+)&gt;\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\s*\^[a-zA-Z0-9_-]+/g, "");
    return s;
  };

  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i].trim();
    if (!ln) {
      if (inList) { html += "</ul>"; inList = false; }
      if (inTable) { html += "</tbody></table></div>"; inTable = false; }
      continue;
    }
    if (ln.startsWith("|") && ln.endsWith("|")) {
      const cells = ln.slice(1, -1).split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!inTable) {
        html += `<div class="table-wrap"><table><thead><tr>${cells.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>`;
        inTable = true;
      } else {
        html += `<tr>${cells.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`;
      }
      continue;
    }
    if (inTable) { html += "</tbody></table></div>"; inTable = false; }

    if (ln.startsWith("### ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h3>${inline(ln.slice(4))}</h3>`;
    } else if (ln.startsWith("## ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h2>${inline(ln.slice(3))}</h2>`;
    } else if (ln.startsWith("# ")) {
      continue; // Already in modal header
    } else if (ln.startsWith(">")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<blockquote>${inline(ln.replace(/^>\s?(\[![^\]]+\]\s*)?/, ""))}</blockquote>`;
    } else if (/^[-*]\s+/.test(ln) || /^\d+\.\s+/.test(ln)) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += `<li>${inline(ln.replace(/^([-*]|\d+\.)\s+/, ""))}</li>`;
    } else if (ln.startsWith("```")) {
      // Skip fenced code blocks nicely
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      html += `<pre style="background:#0f172a;color:#e2e8f0;padding:0.85rem;border-radius:8px;overflow-x:auto;font-size:0.8rem"><code>${esc(codeLines.join("\n"))}</code></pre>`;
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<p>${inline(ln)}</p>`;
    }
  }
  if (inList) html += "</ul>";
  if (inTable) html += "</tbody></table></div>";
  return html;
}

async function openDocModal(docId) {
  const modal = document.getElementById("doc-modal");
  document.getElementById("modal-eyebrow").textContent = "Đang tải phiếu nghiên cứu...";
  document.getElementById("modal-title").textContent = docId;
  document.getElementById("modal-meta").innerHTML = "";
  document.getElementById("modal-body").innerHTML = "<p>Đang tải nội dung nguyên văn...</p>";
  if (!modal.open) modal.showModal();

  const docs = await ensureDocs();
  const doc = docs[docId];
  if (!doc) {
    document.getElementById("modal-eyebrow").textContent = "Không tìm thấy phiếu";
    document.getElementById("modal-body").innerHTML =
      `<p>Mã <code>${esc(docId)}</code> không có trong chỉ mục phiếu hiện tại (có thể là tệp PDF gốc chỉ lưu cục bộ trên máy).</p>`;
    return;
  }

  document.getElementById("modal-eyebrow").textContent = `${doc.id} · ${doc.rel_path}`;
  document.getElementById("modal-title").textContent = doc.title;
  const metaPairs = Object.entries(doc.meta || {})
    .filter(([k, v]) => v && typeof v !== "object" && !["sha256", "origin"].includes(k))
    .slice(0, 6);
  document.getElementById("modal-meta").innerHTML = metaPairs
    .map(([k, v]) => `<span><strong>${esc(k)}:</strong> ${esc(v)}</span>`)
    .join("");
  document.getElementById("modal-body").innerHTML = renderMarkdown(doc.body || "");
}

/* ==================== GLOBAL EVENTS ==================== */
function switchView(viewId) {
  state.activeView = viewId;
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.hidden = sec.id !== `view-${viewId}`;
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const active = btn.dataset.view === viewId;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bindGlobalEvents() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.body.addEventListener("click", (e) => {
    const gotoBtn = e.target.closest("[data-goto]");
    if (gotoBtn) {
      switchView(gotoBtn.dataset.goto);
      return;
    }

    const openDocBtn = e.target.closest("[data-open-doc]");
    if (openDocBtn) {
      openDocModal(openDocBtn.dataset.openDoc);
      return;
    }

    const tFilter = e.target.closest("[data-tfilter]");
    if (tFilter) {
      state.timelineFilter = tFilter.dataset.tfilter;
      document.querySelectorAll("[data-tfilter]").forEach((b) => b.classList.toggle("is-active", b === tFilter));
      renderTimeline();
      return;
    }

    const nScope = e.target.closest("[data-nscope]");
    if (nScope) {
      state.netScope = nScope.dataset.nscope;
      state.selected = null;
      renderNetworkToolbar();
      renderNetwork();
      return;
    }

    const nNode = e.target.closest("[data-ntype]");
    if (nNode) {
      const next = { type: nNode.dataset.ntype, id: nNode.dataset.nid };
      if (state.selected && state.selected.type === next.type && state.selected.id === next.id) {
        state.selected = null;
      } else {
        state.selected = next;
      }
      renderNetwork();
      return;
    }

    const wpSt = e.target.closest("[data-wpst]");
    if (wpSt) {
      state.wpStatus = wpSt.dataset.wpst;
      renderWorkplan();
      return;
    }

    const wpF = e.target.closest("[data-wpf]");
    if (wpF) {
      state.wpFolder = wpF.dataset.wpf;
      renderWorkplan();
      return;
    }
  });

  document.getElementById("net-search").addEventListener("input", (e) => {
    state.netQuery = e.target.value;
    state.selected = null;
    renderNetwork();
  });

  document.getElementById("net-reset").addEventListener("click", () => {
    state.netScope = "ALL";
    state.netQuery = "";
    state.selected = null;
    document.getElementById("net-search").value = "";
    renderNetworkToolbar();
    renderNetwork();
  });

  // Fallback light-dismiss for browsers without native closedby="any"
  const modal = document.getElementById("doc-modal");
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
}

init();

