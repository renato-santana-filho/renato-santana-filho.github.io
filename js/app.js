(function () {
  const P = window.PROJECTS, TABS = window.TABS, PR = window.PROFILE;
  const $ = s => document.querySelector(s);
  const UI = {
    pt: { search: "Buscar", more: "Trajetória e ferramentas", present: "Apresentar", pause: "Pausar", presentTip: "Modo apresentação: passa os projetos automaticamente (atalho P)", themeTip: "Alternar tema claro / escuro (atalho T)", filterBy: "Filtro", clearFilter: "limpar", sProjects: "projetos", sPubs: "publicações", sYears: "anos na área", trajectory: "Trajetória", tools: "Ferramentas", toolsHint: "· clique para filtrar",
      paletteHelp: "↑↓ navegar · Enter abrir · Esc fechar · ←→ projetos · 1–5 abas · P apresentar · T tema · L idioma", ph: "Buscar projeto, tecnologia ou ano…",
      problem: "Problema", solution: "Solução", role: "Meu papel", team: "Equipe", tech: "Tecnologias", of: "de", noFilter: "nenhum projeto com", extra: "Mais imagens", openNew: "abrir" },
    en: { search: "Search", more: "Path and tools", present: "Present", pause: "Pause", presentTip: "Presentation mode: auto-advances through projects (shortcut P)", themeTip: "Toggle light / dark theme (shortcut T)", filterBy: "Filter", clearFilter: "clear", sProjects: "projects", sPubs: "publications", sYears: "years in the field", trajectory: "Path", tools: "Tools", toolsHint: "· click to filter",
      paletteHelp: "↑↓ move · Enter open · Esc close · ←→ projects · 1–5 tabs · P present · T theme · L language", ph: "Search project, technology or year…",
      problem: "Problem", solution: "Solution", role: "My role", team: "Team", tech: "Technologies", of: "of", noFilter: "no project with", extra: "More images", openNew: "open" }
  };
  const GLYPH = {
    pulse: '<svg viewBox="0 0 64 48"><path d="M2 26h12l5-14 8 28 7-20 4 6h24"/></svg>',
    cane: '<svg viewBox="0 0 64 64"><circle cx="22" cy="10" r="6"/><path d="M22 16v22l-8 22M22 38l8 22M22 24l14 10M36 34l14 26"/><path d="M42 28c6-4 12-4 18 0M42 22c8-6 16-6 20 0" opacity=".6"/></svg>',
    wave: '<svg viewBox="0 0 64 48"><path d="M2 14c4-8 6 8 10 0s6 8 10 0 6 8 10 0 6 8 10 0 6 8 10 0 6 8 10 0"/><path d="M2 34c8-12 12 12 20 0s12 12 20 0 12 12 20 0" opacity=".6"/></svg>',
    bars: '<svg viewBox="0 0 64 48"><path d="M8 40V28M20 40V12M32 40V20M44 40V6M56 40V24M2 44h60"/></svg>',
    book: '<svg viewBox="0 0 64 48"><path d="M32 10c-8-6-18-6-28-4v34c10-2 20-2 28 4 8-6 18-6 28-4V6c-10-2-20-2-28 4zM32 10v34"/></svg>',
    clock: '<svg viewBox="0 0 64 48"><rect x="6" y="14" width="52" height="28" rx="6"/><circle cx="21" cy="28" r="7"/><circle cx="43" cy="28" r="7"/><path d="M21 24v4l3 2M43 24v4l3 2M15 10h12M37 10h12"/></svg>'
  };

  const st = { lang: localStorage.getItem("lang") || ((navigator.language || "pt").startsWith("pt") ? "pt" : "en"), theme: localStorage.getItem("theme") || "light", tab: TABS[0].id, id: null, filter: null, cleanup: null, playing: false, dir: 0 };
  function applyTheme(th) {
    st.theme = th; document.documentElement.dataset.theme = th;
    localStorage.setItem("theme", th);
    const mc = document.querySelector('meta[name="theme-color"]'); if (mc) mc.content = th === "dark" ? "#111318" : "#F2EEE5";
  }
  applyTheme(st.theme);
  const t = o => o == null ? "" : typeof o === "string" ? o : (o[st.lang] ?? o.pt);
  const ui = k => UI[st.lang][k];
  const inTab = tab => P.filter(p => p.tab === tab);
  const byId = id => P.find(p => p.id === id);
  const ctx = { get lang() { return st.lang; }, t, zoom: src => { const lb = $("#lightbox"); lb.querySelector("img").src = src; lb.hidden = false; } };

  /* ── textos fixos ── */
  function renderStatic() {
    document.documentElement.lang = st.lang === "en" ? "en" : "pt-BR";
    document.querySelectorAll("[data-i]").forEach(e => { const k = e.dataset.i; if (k === "role") { e.innerHTML = `<span class="r-full">${t(PR.role)}</span><span class="r-short">${t(PR.roleShort || PR.role)}</span>`; return; } e.textContent = k === "name" ? PR.short : k === "role" ? t(PR.role) : k === "bio" ? t(PR.bio) : k === "present" ? ui(st.playing ? "pause" : "present") : ui(k) || ""; });
    $("#btnPlay").title = ui("presentTip");
    $("#btnTheme").title = ui("themeTip");
    $("#paletteInput").placeholder = ui("ph");
    $("#timeline").innerHTML = PR.timeline.map(x => `<li><span>${x.y}</span>${t(x.t)}</li>`).join("");
    $("#links").innerHTML = PR.links.map(l => `<a href="${l.url}" target="_blank" rel="noopener">${l.label} ↗</a>`).join("");
    renderSkills(); renderTabs(); renderFilterBar(); renderThumbs(); if (st.id) renderProject(false);
  }
  const skillLabel = s => st.lang === "en" && s === "Impressão 3D" ? "3D printing" : s;
  function renderSkills() {
    const used = new Set(P.flatMap(p => p.tech));
    $("#skills").innerHTML = PR.skills.map(s => `<button class="chip${st.filter === s ? " on" : ""}${used.has(s) ? "" : " ghost"}" data-s="${s}" title="${used.has(s) ? "" : (st.lang === "en" ? "Professional experience" : "Experiência profissional")}">${skillLabel(s)}</button>`).join("");
  }
  $("#skills").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return; const s = b.dataset.s;
    st.filter = st.filter === s ? null : s; renderSkills(); renderTabs(); renderFilterBar();
    if (st.filter) { const hit = P.find(p => p.tech.includes(st.filter)); if (hit && !inTab(st.tab).some(p => p.tech.includes(st.filter))) { select(hit.id); return; } }
    renderThumbs();
  });
  function renderFilterBar() {
    const fb = $("#filterBar"); if (!fb) return;
    if (!st.filter) { fb.hidden = true; fb.innerHTML = ""; return; }
    const hits = P.filter(p => p.tech.includes(st.filter)).length;
    fb.hidden = false;
    fb.innerHTML = `<span>${ui("filterBy")}: <b>${skillLabel(st.filter)}</b> · ${hits}</span><button type="button" title="${ui("clearFilter")}">×</button>`;
    fb.querySelector("button").onclick = () => { st.filter = null; renderSkills(); renderTabs(); renderFilterBar(); renderThumbs(); };
  }

  /* ── abas e miniaturas ── */
  function moveTabPill() {
    const tabs = $("#tabs"), pill = tabs && tabs.querySelector(".tab-pill"), on = tabs && tabs.querySelector(".tab.on");
    if (!pill || !on) return;
    pill.style.width = on.offsetWidth + "px";
    pill.style.transform = `translateX(${on.offsetLeft}px)`;
  }
  function renderTabs() {
    $("#tabs").innerHTML = `<i class="tab-pill" aria-hidden="true"></i>` + TABS.map(tb => {
      const hasHit = st.filter && inTab(tb.id).some(p => p.tech.includes(st.filter));
      return `<button class="tab${tb.id === st.tab ? " on" : ""}${hasHit ? " has-hit" : ""}" role="tab" data-tab="${tb.id}"><span class="full">${t(tb.label)}</span><span class="short">${t(tb.short)}</span><em>${inTab(tb.id).length}</em>${hasHit ? '<i class="dot" aria-hidden="true"></i>' : ""}</button>`;
    }).join("");
    requestAnimationFrame(moveTabPill);
  }
  window.addEventListener("resize", moveTabPill);
  $("#tabs").addEventListener("click", e => { const b = e.target.closest(".tab"); if (b) setTab(b.dataset.tab); });
  function setTab(id, pick = true) {
    if (st.tab === id && !pick) return; st.tab = id; renderTabs(); renderThumbs();
    if (pick) select(inTab(id)[0].id);
  }
  function thumbHTML(p, i) {
    const img = p.thumb.kind === "img" ? `<div class="ti${p.thumb.contain ? " contain" : ""}"><img src="${p.thumb.src}" alt="" loading="lazy"></div>` : `<div class="ti">${GLYPH[p.thumb.glyph] || ""}</div>`;
    const dim = st.filter && !p.tech.includes(st.filter) ? " dim" : st.filter ? " hit" : "";
    return `<button class="thumb${p.thumb.kind === "icon" ? " icon" : ""}${p.id === st.id ? " on" : ""}${dim}" data-id="${p.id}" style="animation-delay:${i * 55}ms">${img}<span class="lbl"><small>${p.year}</small>${t(p.title)}</span></button>`;
  }
  function renderThumbs() { $("#thumbs").innerHTML = inTab(st.tab).map(thumbHTML).join(""); }
  $("#thumbs").addEventListener("click", e => { const b = e.target.closest(".thumb"); if (b) select(b.dataset.id); });
  $("#thumbs").addEventListener("pointermove", e => { const b = e.target.closest(".thumb"); if (!b || matchMedia("(pointer:coarse)").matches) return; const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.transform = `perspective(500px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-3px)`; });
  $("#thumbs").addEventListener("pointerout", e => { const b = e.target.closest(".thumb"); if (b) b.style.transform = ""; });

  /* ── projeto ── */
  function select(id, push = true) {
    const p = byId(id); if (!p) return;
    if (p.tab !== st.tab) { st.tab = p.tab; renderTabs(); }
    st.id = id; renderThumbs();
    if (st.playing) playStart = performance.now();
    const run = () => renderProject(true);
    document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches ? document.startViewTransition(run) : run();
    if (push) history.replaceState(null, "", "#" + id);
    const th = document.querySelector(`.thumb[data-id="${id}"]`); th && th.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }
  function renderProject(newStage) {
    const p = byId(st.id), list = inTab(p.tab), i = list.indexOf(p);
    $("#stageIdx").textContent = `${String(i + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
    $("#stageTitle").textContent = t(p.title);
    $("#stageNote").textContent = t(p.stage.note) || "";
    // palco
    if (st.cleanup) { try { st.cleanup(); } catch (e) {} st.cleanup = null; }
    const stage = $("#stage"); stage.innerHTML = ""; const layer = document.createElement("div"); layer.className = "layer" + (st.dir > 0 ? " dir-next" : st.dir < 0 ? " dir-prev" : ""); st.dir = 0; stage.appendChild(layer);
    try { st.cleanup = window.STAGES[p.stage.type](layer, p, ctx); } catch (e) { console.error(e); }
    // imagens extras
    const ex = p.stage.extra || [];
    $("#stageExtra").innerHTML = ex.map(src => `<button data-src="${src}" title="${ui("extra")}"><img src="${src}" alt="" loading="lazy"></button>`).join("");
    // ficha
    const tab = TABS.find(x => x.id === p.tab);
    const sec = (k, v) => v ? `<div><h4>${ui(k)}</h4><p>${v}</p></div>` : "";
    const teamHTML = t(p.team).replace(/Primo, L\. M\./g, `<a class="coauthor" href="https://martins-lucaas.github.io" target="_blank" rel="noopener" title="${st.lang === "en" ? "Portfolio · Lucas Martins Primo" : "Portfólio · Lucas Martins Primo"}">Primo, L. M. ↗</a>`);
    $("#sheet").innerHTML = `
      <div class="meta"><span>${t(tab.label)}</span><b>${p.year}</b></div>
      <p class="tagline">${t(p.tagline)}</p>
      ${sec("problem", t(p.problem))}
      ${sec("solution", t(p.solution))}
      <div class="role"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg><div><b>${ui("role")}: ${t(p.role)}</b>${teamHTML}</div></div>
      ${p.tech.length ? `<div><h4>${ui("tech")}</h4><div class="tech">${p.tech.map(s => `<span class="chip">${skillLabel(s)}</span>`).join("")}</div></div>` : ""}
      <div class="links-out">${p.links.map(l => `<a href="${l.url}" ${l.url.startsWith("#") ? "" : 'target="_blank" rel="noopener"'}><span>${t(l.label)}</span><span>${l.url.startsWith("#") ? "→" : "↗"}</span></a>`).join("")}</div>`;
    document.title = `${t(p.title)} · Renato Souza Santana Filho`;
  }
  $("#stageExtra").addEventListener("click", e => { const b = e.target.closest("button"); if (b) ctx.zoom(b.dataset.src); });
  $("#lightbox").addEventListener("click", () => $("#lightbox").hidden = true);
  function step(d) { st.dir = d; const list = inTab(st.tab), i = list.findIndex(p => p.id === st.id); select(list[(i + d + list.length) % list.length].id); }
  function stepGlobal(d) { st.dir = d; const i = P.findIndex(p => p.id === st.id); select(P[(i + d + P.length) % P.length].id); }
  $("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1);
  $("[data-home]").addEventListener("click", e => { e.preventDefault(); select(P[0].id); });

  /* ── apresentação ── */
  let playT = 0, playStart = 0; const DUR = 6500;
  function play(on) {
    st.playing = on; document.body.classList.toggle("playing", on); cancelAnimationFrame(playT);
    const lbl = $("#btnPlay [data-i='present']"); if (lbl) lbl.textContent = ui(on ? "pause" : "present");
    const bar = $("#progress i");
    if (!on) { bar.style.width = "0%"; return; }
    playStart = performance.now();
    const loop = now => { const k = (now - playStart) / DUR; bar.style.width = Math.min(100, k * 100) + "%"; if (k >= 1) { stepGlobal(1); playStart = now; } playT = requestAnimationFrame(loop); };
    playT = requestAnimationFrame(loop);
  }
  $("#btnPlay").onclick = () => play(!st.playing);
  $("#btnTheme").onclick = () => { applyTheme(st.theme === "dark" ? "light" : "dark"); };
  $("#btnLang").onclick = () => { st.lang = st.lang === "pt" ? "en" : "pt"; localStorage.setItem("lang", st.lang); renderStatic(); };

  /* ── busca (Ctrl+K) ── */
  let pal = [], pi = 0;
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function openPalette() { $("#palette").hidden = false; const i = $("#paletteInput"); i.value = ""; fillPalette(""); i.focus(); if (st.playing) play(false); }
  function fillPalette(q) {
    const n = norm(q);
    pal = P.filter(p => !n || norm([t(p.title), t(p.tagline), p.year, p.tech.join(" "), t(TABS.find(x => x.id === p.tab).label)].join(" ")).includes(n)); pi = 0; drawPalette();
  }
  function drawPalette() { $("#paletteList").innerHTML = pal.map((p, i) => `<li class="${i === pi ? "on" : ""}" data-id="${p.id}"><span>${t(p.title)}</span><small>${t(TABS.find(x => x.id === p.tab).short)} · ${p.year}</small></li>`).join(""); }
  $("#paletteInput").addEventListener("input", e => fillPalette(e.target.value));
  $("#paletteList").addEventListener("click", e => { const li = e.target.closest("li"); if (li) { $("#palette").hidden = true; select(li.dataset.id); } });
  $("#palette").addEventListener("click", e => { if (e.target.id === "palette") $("#palette").hidden = true; });
  $("#btnSearch").onclick = openPalette;

  /* ── teclado ── */
  document.addEventListener("keydown", e => {
    const palOpen = !$("#palette").hidden;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palOpen ? ($("#palette").hidden = true) : openPalette(); return; }
    if (palOpen) {
      if (e.key === "Escape") $("#palette").hidden = true;
      else if (e.key === "ArrowDown") { pi = Math.min(pal.length - 1, pi + 1); drawPalette(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { pi = Math.max(0, pi - 1); drawPalette(); e.preventDefault(); }
      else if (e.key === "Enter" && pal[pi]) { $("#palette").hidden = true; select(pal[pi].id); }
      return;
    }
    if (e.target.closest("input,textarea")) return;
    if (e.key === "Escape") { $("#lightbox").hidden = true; play(false); }
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowDown") { e.preventDefault(); const i = TABS.findIndex(x => x.id === st.tab); setTab(TABS[(i + 1) % TABS.length].id); }
    else if (e.key === "ArrowUp") { e.preventDefault(); const i = TABS.findIndex(x => x.id === st.tab); setTab(TABS[(i - 1 + TABS.length) % TABS.length].id); }
    else if (/^[1-9]$/.test(e.key) && TABS[+e.key - 1]) setTab(TABS[+e.key - 1].id);
    else if (e.key.toLowerCase() === "p") play(!st.playing);
    else if (e.key.toLowerCase() === "t") $("#btnTheme").click();
    else if (e.key.toLowerCase() === "l") $("#btnLang").click();
  });

  /* ── spotlight nos cartões ── */
  document.addEventListener("pointermove", e => { const c = e.target.closest && e.target.closest(".card"); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); });

  const mb = document.getElementById("moreBtn"); if (mb) mb.onclick = () => document.getElementById("profile").classList.toggle("open");

  /* ── contadores ── */
  function counters() {
    const vals = { projects: P.filter(p => p.id !== "publicacoes" && !p.alias).length, pubs: window.PUBS.length, years: 5 };
    document.querySelectorAll("[data-count]").forEach(el => { const v = vals[el.dataset.count], s = performance.now(); const f = n => { const k = Math.min(1, (n - s) / 1400); el.textContent = Math.round(v * (1 - Math.pow(1 - k, 3))) + (el.dataset.count === "years" && k === 1 ? "+" : ""); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  }

  /* ── links internos (#id) ── */
  window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (byId(id) && id !== st.id) select(id, false); });
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href").slice(1); if (byId(id)) { e.preventDefault(); select(id); } });

  /* início */
  renderStatic(); counters();
  const first = byId(location.hash.slice(1)) ? location.hash.slice(1) : P[0].id;
  select(first, false);
})();
