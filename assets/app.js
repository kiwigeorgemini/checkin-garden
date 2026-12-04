/* 签到花园 — 渲染与交互（零依赖） */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

  const CAT_ORDER = ["checkin", "bonus", "free", "airport"];
  const LINE_VAR = { checkin: "var(--l1)", bonus: "var(--l2)", free: "var(--l3)", airport: "var(--l4)" };

  /* ---------- 主题 ---------- */
  const THEME_MODES = ["auto", "light", "dark"];
  const THEME_LABEL = { auto: "跟随系统", light: "浅色", dark: "深色" };
  function applyTheme(mode) {
    document.documentElement.dataset.theme = mode;
    const btn = $("#themeBtn");
    if (btn) { btn.dataset.mode = mode; $("#themeLabel").textContent = THEME_LABEL[mode]; }
    try { localStorage.setItem("cg.theme", mode); } catch (e) {}
  }
  (function initTheme() {
    let mode = "auto";
    try { mode = localStorage.getItem("cg.theme") || "auto"; } catch (e) {}
    if (!THEME_MODES.includes(mode)) mode = "auto";
    applyTheme(mode);
    $("#themeBtn").addEventListener("click", () => {
      const cur = document.documentElement.dataset.theme || "auto";
      applyTheme(THEME_MODES[(THEME_MODES.indexOf(cur) + 1) % THEME_MODES.length]);
    });
  })();

  /* ---------- 今日打卡（localStorage，不联网） ---------- */
  const stampKey = () => {
    const d = new Date();
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return `cg.stamps:${ds}`;
  };
  const getStamps = () => {
    try { return new Set(JSON.parse(localStorage.getItem(stampKey()) || "[]")); }
    catch (e) { return new Set(); }
  };
  const setStamps = (set) => {
    try { localStorage.setItem(stampKey(), JSON.stringify([...set])); } catch (e) {}
    const el = $("#statStamped");
    if (el) el.textContent = String(set.size);
  };

  /* ---------- 状态 ---------- */
  /* 公开盖章计数器：abacus 免费计数服务，无账号、免注册、CORS 开放 */
  const COUNTER = { base: "https://abacus.jasoncameron.dev", ns: "cg-a867132e65" };
  const counterURL = (kind, id) => `${COUNTER.base}/${kind}/${COUNTER.ns}/${encodeURIComponent(id)}`;

  const state = {
    q: "", cat: "all", sort: "default",
    data: null, sites: [], counts: {},
  };
  try {
    const saved = JSON.parse(sessionStorage.getItem("cg.state") || "{}");
    Object.assign(state, {
      q: saved.q || "", cat: saved.cat || "all",
      sort: saved.sort || "default",
    });
  } catch (e) {}
  const persist = () => {
    try {
      sessionStorage.setItem("cg.state", JSON.stringify({
        q: state.q, cat: state.cat, sort: state.sort,
      }));
    } catch (e) {}
  };

  /* 切换分类后：把该分类的分组标题滚到吸顶筛选条下方（全部线路 → 列表顶部） */
  function scrollToList() {
    const controls = document.querySelector(".controls");
    const offset = (controls ? controls.getBoundingClientRect().height : 0) + 10;
    let target = null;
    if (state.cat && state.cat !== "all") {
      target = document.querySelector(`.line-header[data-cat="${state.cat}"]`);
    }
    if (!target) target = document.getElementById("list");
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY - offset;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (y > 8) window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }

  const hostOf = (url) => {
    try { return new URL(url).host; } catch (e) { return url; }
  };

  /* ---------- 渲染：分类 tabs ---------- */
  function renderTabs() {
    const tabs = $("#tabs");
    const items = [{ id: "all", name: "全部线路" }].concat(
      state.data.categories.map((c) => ({ id: c.id, name: c.name }))
    );
    tabs.innerHTML = items.map((t) => `
      <button class="tab" type="button" data-cat="${esc(t.id)}"
        aria-pressed="${state.cat === t.id}">
        <span class="line-dot" aria-hidden="true"></span>${esc(t.name)}
      </button>`).join("");
    tabs.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cat = btn.dataset.cat;
        persist();
        tabs.querySelectorAll(".tab").forEach((t) =>
          t.setAttribute("aria-pressed", String(t.dataset.cat === state.cat)));
        scrollToList();
      });
    });
  }

  /* ---------- 过滤与排序 ---------- */
  const CAT_IDX = Object.fromEntries(CAT_ORDER.map((c, i) => [c, i]));
  function visibleSites() {
    const q = state.q.trim().toLowerCase();
    let list = state.sites.filter((s) => {
      if (!q) return true;
      const hay = [s.name, s.id, s.url, hostOf(s.url), s.reward, s.action, s.register, s.note]
        .join(" ").toLowerCase();
      return hay.includes(q);
    });
    if (state.sort === "reward") {
      list = list.slice().sort((a, b) =>
        (b.rewardUsd ?? -1) - (a.rewardUsd ?? -1) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
      );
    } else if (state.sort === "recent") {
      list = list.slice().sort((a, b) =>
        String(b.verified).localeCompare(String(a.verified)) || (CAT_IDX[a.category] - CAT_IDX[b.category])
      );
    } else {
      list = list.slice().sort((a, b) =>
        (b.featured ? 1 : 0) - (a.featured ? 1 : 0) ||
        (CAT_IDX[a.category] - CAT_IDX[b.category]) ||
        ((b.rewardUsd ?? -1) - (a.rewardUsd ?? -1))
      );
    }
    return list;
  }

  /* ---------- 渲染：卡片 ---------- */
  function cardHTML(s) {
    const line = LINE_VAR[s.category] || "var(--hair)";
    const statusText = s.status === "warn"
      ? `有风险 · ${esc(String(s.verified).slice(5))} 实测`
      : s.status === "unknown"
        ? "待实测"
        : `${esc(s.verified)} 实测`;
    return `
    <article class="card" data-id="${esc(s.id)}" data-status="${esc(s.status)}" style="--line:${line}">
      <span class="seal" aria-hidden="true">已签</span>
      <div class="card-top">
        <h3><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></h3>
        <button class="domain" type="button" data-copy="${esc(hostOf(s.url))}" title="点击复制域名">${esc(hostOf(s.url))}</button>
        <span class="status">${statusText}</span>
      </div>
      <div class="card-value">
        <span class="reward">${esc(s.reward)}</span>
        <span class="badge">${esc(s.action)}</span>
      </div>
      <dl class="meta">
        <div><dt>注册</dt><dd>${esc(s.register)}</dd></div>
      </dl>
      <p class="note">${esc(s.note)}</p>
      <div class="card-foot">
        <a class="btn go" href="${esc(s.url)}" target="_blank" rel="noopener">打开站点</a>
        <button class="btn stamp-btn" type="button" data-stamp="${esc(s.id)}" aria-pressed="false">在此打卡</button>
        <span class="praise" data-praise="${esc(s.id)}">${state.counts[s.id] != null ? `${state.counts[s.id]} 人盖过章` : ""}</span>
      </div>
    </article>`;
  }

  /* ---------- 公开盖章计数 ---------- */
  async function loadCounts() {
    const tasks = state.sites.map(async (s) => {
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 8000);
      try {
        const r = await fetch(counterURL("get", s.id), { cache: "no-store", signal: ctl.signal });
        if (!r.ok) return;
        const j = await r.json();
        if (typeof j.value === "number") state.counts[s.id] = j.value;
      } catch (e) { /* 单站失败忽略 */ }
      finally { clearTimeout(to); }
    });
    await Promise.all(tasks);
    renderCounts();
  }

  function renderCounts() {
    const vals = Object.values(state.counts);
    const st = $("#statStamps");
    if (st) st.textContent = vals.length ? String(vals.reduce((x, y) => x + y, 0)) : "–";
    document.querySelectorAll("[data-praise]").forEach((el) => {
      const n = state.counts[el.dataset.praise];
      el.textContent = n != null && n > 0 ? `${n} 人盖过章` : "";
    });
  }

  function renderList() {
    const list = visibleSites();
    const cardsEl = $("#cards");
    const emptyEl = $("#empty");
    const groupMode = state.sort === "default" && !state.q.trim();

    let html = "";
    if (groupMode) {
      for (const cat of state.data.categories) {
        const items = list.filter((s) => s.category === cat.id);
        if (!items.length) continue;
        html += `
        <div class="line-header" data-cat="${esc(cat.id)}" style="--line:${LINE_VAR[cat.id]}">
          <span class="node" aria-hidden="true"></span>
          <h2>${esc(cat.name)}<span class="muted" style="font-size:12px;font-weight:400"> · ${items.length}</span></h2>
          <p>${esc(cat.blurb)}</p>
        </div>
        <div class="cards">${items.map(cardHTML).join("")}</div>`;
      }
    } else {
      html = `<div class="cards">${list.map(cardHTML).join("")}
        <div class="line-header" style="--line:var(--spine)"><span class="node" aria-hidden="true"></span>
          <p class="muted">已按「${state.sort === "reward" ? "奖励从高到低" : state.sort === "recent" ? "最近实测" : "筛选结果"}」排列 · 共 ${list.length} 站</p>
        </div></div>`;
    }
    cardsEl.innerHTML = html;
    emptyEl.hidden = list.length > 0;
    $("#count").textContent = `${list.length} / ${state.sites.length} 站`;

    // 打卡状态回填
    const stamps = getStamps();
    cardsEl.querySelectorAll("[data-stamp]").forEach((btn) => {
      const stamped = stamps.has(btn.dataset.stamp);
      btn.setAttribute("aria-pressed", String(stamped));
      btn.textContent = stamped ? "已打卡 ✓" : "在此打卡";
      if (stamped) btn.closest(".card").classList.add("stamped");
    });

    // 复制域名
    cardsEl.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy;
        try {
          await navigator.clipboard.writeText(text);
        } catch (e) {
          const ta = document.createElement("textarea");
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); } catch (e2) {}
          ta.remove();
        }
        const old = btn.textContent;
        btn.textContent = "已复制";
        setTimeout(() => { btn.textContent = old; }, 1200);
      });
    });

    // 打卡（= 盖章一次，同一浏览器不重复计数）
    cardsEl.querySelectorAll("[data-stamp]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.stamp;
        const stamps2 = getStamps();
        if (stamps2.has(id)) return;
        stamps2.add(id);
        setStamps(stamps2);
        btn.setAttribute("aria-pressed", "true");
        btn.textContent = "已打卡 ✓";
        btn.closest(".card").classList.add("stamped");
        if (state.counts[id] != null) state.counts[id] += 1;
        renderCounts();
        try {
          const r = await fetch(counterURL("hit", id), { cache: "no-store" });
          if (r.ok) {
            const j = await r.json();
            if (typeof j.value === "number") { state.counts[id] = j.value; renderCounts(); }
          }
        } catch (e) { /* 计数服务不可达时保留本地印章，不影响使用 */ }
      });
    });
  }

  /* ---------- 控制区绑定 ---------- */
  function bindControls() {
    const search = $("#search");
    search.value = state.q;
    let t = null;
    search.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => { state.q = search.value; persist(); renderList(); }, 120);
    });

    const sort = $("#sort");
    sort.value = state.sort;
    sort.addEventListener("change", () => { state.sort = sort.value; persist(); renderList(); });

  }

  /* ---------- 启动 ---------- */
  async function boot() {
    let data;
    try {
      const res = await fetch(`data/sites.json?v=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      data = await res.json();
    } catch (e) {
      $("#cards").innerHTML = `<p class="empty">数据加载失败（data/sites.json）。请通过 HTTP 服务访问本站，例如 <code>python3 -m http.server</code>。</p>`;
      return;
    }
    try {
    state.data = data;
    state.sites = data.sites;

    $("#statTotal").textContent = String(data.sites.length);
    $("#statCheckin").textContent = String(data.sites.filter((s) => s.category === "checkin").length);
    $("#statUpdated").textContent = data.meta.lastUpdated;
    $("#footUpdated").textContent = `· 数据更新 ${data.meta.lastUpdated}`;
    if (data.meta.github) {
      $("#footGithub").innerHTML = `<a href="${esc(data.meta.github)}" target="_blank" rel="noopener">GitHub</a>`;
    }

    $("#riskList").innerHTML = (data.riskNotes || []).map((r) => {
      const m = r.match(/^(红线[^：:]*[：:])?([\s\S]*)$/);
      return `<li>${m && m[1] ? `<strong>${esc(m[1])}</strong>` : ""}${esc(m ? m[2] : r)}</li>`;
    }).join("");
    document.title = data.meta.title || document.title;
    if (data.meta.intro) {
      const lede = $(".lede");
      if (lede) lede.dataset.intro = data.meta.intro;
    }

    renderTabs();
    bindControls();
    setStamps(getStamps());
    renderList();

    // 滚动高亮：列表滚动到哪一段，哪个标签就点亮
    let spyTicking = false;
    const spy = () => {
      spyTicking = false;
      const controls = document.querySelector(".controls");
      const cb = controls ? controls.getBoundingClientRect().bottom : 0;
      let active = "all";
      document.querySelectorAll(".line-header[data-cat]").forEach((h) => {
        if (h.getBoundingClientRect().top <= cb + 12) active = h.dataset.cat;
      });
      if (active !== state.cat) {
        state.cat = active;
        document.querySelectorAll(".tab").forEach((t) =>
          t.setAttribute("aria-pressed", String(t.dataset.cat === active)));
      }
    };
    window.addEventListener("scroll", () => {
      if (spyTicking) return;
      spyTicking = true;
      requestAnimationFrame(spy);
    }, { passive: true });
    spy();

    loadCounts();

    const clearBtn = $("#clearFilters");
    if (clearBtn) clearBtn.addEventListener("click", () => {
      state.q = ""; state.cat = "all"; state.sort = "default";
      persist();
      $("#search").value = ""; $("#sort").value = "default";
      renderTabs(); renderList();
    });
    } catch (err) {
      console.error("签到花园初始化失败：", err);
      $("#cards").innerHTML = `<p class="empty">页面脚本初始化出错：${String(err && err.message || err)}<br>请强制刷新（⌘⇧R / Ctrl-F5）后再试。</p>`;
    }
  }

  boot();
})();
