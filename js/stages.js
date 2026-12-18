/* Renderizadores do palco. Cada um recebe (layer, projeto, ctx) e devolve uma função de limpeza. */
(function () {
  const S = {};
  const $ = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ ink: css("--ink"), ink3: css("--ink-3"), line: "rgba(22,24,29,.10)", accent: css("--accent"), blue: css("--blue"), green: css("--green"), violet: css("--violet") });

  /* canvas com DPR, resize e laço de animação pausado quando a aba some */
  function canvasLoop(layer, draw) {
    const cv = $("canvas"); layer.appendChild(cv);
    const ctx = cv.getContext("2d"); let w = 0, h = 0, raf = 0, t0 = performance.now(), alive = true;
    const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const ro = new ResizeObserver(fit); ro.observe(cv); fit();
    const tick = now => { if (!alive) return; if (w > 0) draw(ctx, w, h, (now - t0) / 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
  }
  const g = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  function label(ctx, txt, x, y, color, size = 11, weight = 600) { ctx.font = `${weight} ${size}px "JetBrains Mono", monospace`; ctx.fillStyle = color; ctx.fillText(txt, x, y); }
  function grid(ctx, x, y, w, h, step = 20) { ctx.strokeStyle = "rgba(22,24,29,.06)"; ctx.lineWidth = 1; ctx.beginPath(); for (let i = x; i <= x + w; i += step) { ctx.moveTo(i + .5, y); ctx.lineTo(i + .5, y + h); } for (let j = y; j <= y + h; j += step) { ctx.moveTo(x, j + .5); ctx.lineTo(x + w, j + .5); } ctx.stroke(); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  /* ───────── animações em canvas ───────── */
  const ANIM = {};

  ANIM.vitals = (layer, p, ctx0) => canvasLoop(layer, (c, w, h, t) => {
    const k = C(); c.clearRect(0, 0, w, h);
    const pad = 18, laneH = (h - 120) / 2, hr = 72 + 4 * Math.sin(t / 7), T = 60 / hr;
    const ecg = tt => { const ph = (tt % T) / T; return .12 * g(ph, .15, .025) - .14 * g(ph, .235, .009) + 1 * g(ph, .26, .011) - .28 * g(ph, .285, .01) + .3 * g(ph, .48, .045); };
    const ppg = tt => { const ph = ((tt - .12) % T + T) % T / T; return .9 * g(ph, .32, .085) + .38 * g(ph, .58, .07) + .05 * Math.sin(tt * .9); };
    const lanes = [{ f: ecg, col: k.accent, name: "ECG · Polar H10", y: pad }, { f: ppg, col: k.blue, name: "PPG · iSmarch X6", y: pad + laneH + 12 }];
    const win = 4, speed = w / win, sweep = (t * speed) % (w - 2 * pad);
    lanes.forEach(L => {
      grid(c, pad, L.y, w - 2 * pad, laneH, 16);
      c.strokeStyle = L.col; c.lineWidth = 2; c.beginPath(); let started = false;
      for (let x = 0; x < w - 2 * pad; x += 1.5) {
        const gap = x > sweep && x < sweep + 26; if (gap) { started = false; continue; }
        const age = x <= sweep ? sweep - x : sweep + (w - 2 * pad) - x;
        const v = L.f(t - age / speed), yy = L.y + laneH * .78 - v * laneH * .62;
        started ? c.lineTo(pad + x, yy) : (c.moveTo(pad + x, yy), started = true);
      }
      c.stroke();
      c.fillStyle = L.col; c.beginPath(); c.arc(pad + sweep, L.y + laneH * .78 - L.f(t) * laneH * .62, 3.5, 0, 7); c.fill();
      label(c, L.name, pad + 8, L.y + 16, k.ink);
    });
    // números
    c.textAlign = "right"; label(c, Math.round(hr) + " bpm", w - pad - 8, pad + 30, k.accent, 26, 600);
    label(c, "RR " + Math.round(T * 1000) + " ms", w - pad - 8, pad + 48, k.ink3, 11, 400); c.textAlign = "left";
    // pipeline
    const steps = ctx0.lang === "en" ? ["Watch + strap", "BLE", "Android app", "Supabase", "Dashboard"] : ["Relógio + cinta", "BLE", "App Android", "Supabase", "Painel"];
    const by = h - 70, bw = (w - 2 * pad - 4 * 18) / 5;
    steps.forEach((s, i) => {
      const x = pad + i * (bw + 18); rr(c, x, by, bw, 44, 10); c.fillStyle = i === 2 ? k.ink : "#fff"; c.fill(); c.strokeStyle = "rgba(22,24,29,.25)"; c.lineWidth = 1; c.stroke();
      c.textAlign = "center"; label(c, s, x + bw / 2, by + 27, i === 2 ? "#fff" : k.ink, Math.min(12, bw / 9)); c.textAlign = "left";
      if (i < 4) { const ax = x + bw, ph = (t * .9 + i * .2) % 1; c.strokeStyle = "rgba(22,24,29,.3)"; c.beginPath(); c.moveTo(ax + 2, by + 22); c.lineTo(ax + 16, by + 22); c.stroke(); c.fillStyle = k.accent; c.beginPath(); c.arc(ax + 2 + ph * 14, by + 22, 2.6, 0, 7); c.fill(); }
    });
  });

  ANIM.cane = (layer, p, ctx0) => {
    const up = [0, 0, 150, 150, 10, 0, 150, 150, 300, 150, 150, 0, 100, 0, 0, 30, 30, 30, 30, 30, 30];
    const down = [130, 0, 0, 0, 240, 240, 240, 240, 240, 130, 130, 0, 30, 0, 20, 30, 30, 30, 30, 30, 0];
    for (let i = 21; i < 48; i++) { up.push(i % 2 ? 0 : 3320 + 60 * Math.sin(i * 1.7) + (i === 21 ? 200 : 0)); down.push(0); }
    return canvasLoop(layer, (c, w, h, t) => {
      const k = C(); c.clearRect(0, 0, w, h);
      const narrow = w < 560, sw = narrow ? w : w * .42, sh = narrow ? h * .45 : h;
      // cena
      c.save(); c.beginPath(); c.rect(0, 0, sw, sh); c.clip();
      const gy = sh - 34; c.strokeStyle = k.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(14, gy); c.lineTo(sw - 10, gy); c.stroke();
      const px = sw * .28, head = gy - Math.min(170, sh * .62);
      c.lineWidth = 3; c.beginPath(); c.arc(px, head, 13, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(px, head + 13); c.lineTo(px, head + 80); c.moveTo(px, head + 80); c.lineTo(px - 14, gy); c.moveTo(px, head + 80); c.lineTo(px + 14, gy); c.moveTo(px, head + 32); c.lineTo(px + 34, head + 62); c.stroke();
      const hx = px + 34, hy = head + 62, tx = px + 92, ty = gy; c.strokeStyle = k.accent; c.lineWidth = 3.5; c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke();
      rr(c, hx + 4, hy + 2, 16, 12, 3); c.fillStyle = k.ink; c.fill();
      // obstáculos vindo
      const cyc = 7, ph = (t % cyc) / cyc, ox = sw + 40 - ph * (sw * 1.3);
      const branchY = head - 6; c.fillStyle = "#6b4f2a"; rr(c, ox, branchY, 70, 10, 5); c.fill(); c.fillStyle = k.green; c.beginPath(); c.arc(ox + 66, branchY - 4, 12, 0, 7); c.fill();
      const stepX = ox + sw * .55; c.fillStyle = "rgba(22,24,29,.75)"; c.fillRect(stepX, gy - 1, 46, 14);
      // feixes
      const sx = hx + 14, sy = hy + 6;
      const beam = (ang, hit) => { c.save(); c.translate(sx, sy); c.rotate(ang); const len = sw * .6; const gr = c.createLinearGradient(0, 0, len, 0); const col = hit ? "255,90,31" : "47,91,255"; gr.addColorStop(0, `rgba(${col},.45)`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, -len * .14); c.lineTo(len, len * .14); c.fill();
        for (let i = 0; i < 3; i++) { const r = ((t * 120 + i * 60) % 180); c.strokeStyle = `rgba(${col},${.6 - r / 300})`; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r, -.14, .14); c.stroke(); } c.restore(); };
      const hitUp = ox < sx + sw * .5 && ox + 70 > sx + 20, hitDown = stepX < sx + sw * .5 && stepX > tx - 10;
      beam(-0.55, hitUp); beam(0.42, hitDown);
      if (hitUp || hitDown) { c.textAlign = "center"; label(c, ctx0.lang === "en" ? "obstacle!" : "obstáculo!", sx + 6, sy - 26, k.accent, 12); c.textAlign = "left"; }
      c.restore();
      // gráfico
      const gx = narrow ? 36 : sw + 46, gy0 = narrow ? sh + 26 : 30, gw = (narrow ? w : w) - gx - 18, gh = (narrow ? h - sh : h) - (narrow ? 60 : 80);
      grid(c, gx, gy0, gw, gh, 24); c.strokeStyle = k.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(gx, gy0); c.lineTo(gx, gy0 + gh); c.lineTo(gx + gw, gy0 + gh); c.stroke();
      c.textAlign = "right"; [0, 1000, 2000, 3000, 4000].forEach(v => label(c, v, gx - 6, gy0 + gh - v / 4000 * gh + 4, k.ink3, 9.5, 400)); c.textAlign = "left";
      label(c, ctx0.lang === "en" ? "distance (mm) × time (s)" : "distância (mm) × tempo (s)", gx + 6, gy0 - 10, k.ink, 10.5);
      const prog = Math.min(1, (t % 12) / 9), n = Math.max(2, Math.floor(prog * 48));
      const plot = (arr, col) => { c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < n; i++) { const X = gx + i / 47 * gw, Y = gy0 + gh - arr[i] / 4000 * gh; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); };
      plot(up, k.blue); plot(down, k.green);
      label(c, "● Up", gx + gw - 110, gy0 + 14, k.blue, 10.5); label(c, "● Down", gx + gw - 58, gy0 + 14, k.green, 10.5);
    });
  };

  ANIM.osc = (layer, p, ctx0) => canvasLoop(layer, (c, w, h, t) => {
    const k = C(); c.clearRect(0, 0, w, h);
    const T = 16, tt = t % T, MAP = 95, SIG = 25, A0 = 4, f = 1.2;
    const P = s => s < 3 ? 220 * (1 - Math.exp(-s * 1.4)) / (1 - Math.exp(-4.2)) : s < 3.4 ? 220 : s < 14 ? 220 - (s - 3.4) * (190 / 10.6) : Math.max(0, 30 - (s - 14) * 40);
    const A = pr => A0 * g(pr, MAP, SIG);
    const osc = s => s > 3.4 && s < 14 ? A(P(s)) * Math.sin(2 * Math.PI * f * s) : 0;
    const pad = 46, top = 26, h1 = (h - 90) * .58, h2 = (h - 90) * .42, y2 = top + h1 + 34, gw = w - pad - 20;
    grid(c, pad, top, gw, h1, 20); grid(c, pad, y2, gw, h2, 20);
    c.strokeStyle = k.ink; c.lineWidth = 1; [[top, h1], [y2, h2]].forEach(([y, hh]) => { c.beginPath(); c.moveTo(pad, y); c.lineTo(pad, y + hh); c.lineTo(pad + gw, y + hh); c.stroke(); });
    c.textAlign = "right"; [0, 100, 200].forEach(v => label(c, v, pad - 6, top + h1 - v / 240 * h1 + 4, k.ink3, 9.5, 400)); c.textAlign = "left";
    label(c, ctx0.lang === "en" ? "cuff pressure (mmHg)" : "pressão no manguito (mmHg)", pad + 6, top - 8, k.ink, 10.5);
    label(c, ctx0.lang === "en" ? "oscillations (band-pass)" : "oscilações (passa-faixa)", pad + 6, y2 - 8, k.ink, 10.5);
    const X = s => pad + s / T * gw;
    c.strokeStyle = k.accent; c.lineWidth = 2; c.beginPath();
    for (let s = 0; s <= tt; s += .01) { const y = top + h1 - (P(s) + osc(s)) / 240 * h1; s ? c.lineTo(X(s), y) : c.moveTo(X(s), y); } c.stroke();
    c.strokeStyle = k.blue; c.lineWidth = 1.6; c.beginPath();
    for (let s = 0; s <= tt; s += .01) { const y = y2 + h2 / 2 - osc(s) / A0 * h2 * .42; s ? c.lineTo(X(s), y) : c.moveTo(X(s), y); } c.stroke();
    // envelope + marcas
    const sysP = Math.round(MAP + SIG * Math.sqrt(-2 * Math.log(.55))), diaP = Math.round(MAP - SIG * Math.sqrt(-2 * Math.log(.85)));
    const sAt = pr => 3.4 + (220 - pr) / (190 / 10.6);
    [[sysP, ctx0.lang === "en" ? "SYS" : "SIS"], [MAP, ctx0.lang === "en" ? "MAP" : "PAM"], [diaP, "DIA"]].forEach(([pr, nm]) => {
      const s = sAt(pr); if (tt < s) return; const x = X(s);
      c.setLineDash([4, 4]); c.strokeStyle = "rgba(22,24,29,.45)"; c.beginPath(); c.moveTo(x, top); c.lineTo(x, y2 + h2); c.stroke(); c.setLineDash([]);
      rr(c, x - 30, top + 6, 60, 20, 6); c.fillStyle = k.ink; c.fill(); c.textAlign = "center"; label(c, nm + " " + pr, x, top + 20, "#fff", 10.5); c.textAlign = "left";
    });
    const phase = tt < 3.4 ? (ctx0.lang === "en" ? "inflating" : "inflando") : tt < 14 ? (ctx0.lang === "en" ? "deflating · reading" : "esvaziando · medindo") : (ctx0.lang === "en" ? "valve open" : "válvula aberta");
    c.textAlign = "right"; label(c, phase, w - 24, top - 8, k.accent, 10.5); c.textAlign = "left";
  });

  ANIM.eeg = (layer, p, ctx0) => {
    const en = ctx0.lang === "en";
    const bands = [{ n: "δ delta", f: [1.5, 2.6], a: 1, col: "#7B5CFF" }, { n: en ? "θ theta" : "θ teta", f: [5.2, 6.4], a: .55, col: "#2F5BFF" }, { n: en ? "α alpha" : "α alfa", f: [10, 10], a: 1.25, col: "#FF5A1F" }, { n: "β beta", f: [18, 23], a: .32, col: "#12A06A" }];
    const bandSig = (b, s) => b.a * (Math.sin(2 * Math.PI * b.f[0] * s) * .6 + Math.sin(2 * Math.PI * b.f[1] * s + 1.3) * .4) * (b.n[0] === "α" ? (.75 + .25 * Math.sin(s * .8)) : 1);
    const noise = s => .18 * Math.sin(2 * Math.PI * 37 * s) + .12 * Math.sin(2 * Math.PI * 47.3 * s + 2);
    return canvasLoop(layer, (c, w, h, t) => {
      const k = C(); c.clearRect(0, 0, w, h);
      const narrow = w < 600, lw = narrow ? w - 32 : w * .62, pad = 16, win = 2.5;
      const rows = 5, rh = (narrow ? h * .62 : h - 30) / rows;
      for (let r = 0; r < rows; r++) {
        const y = 14 + r * rh, mid = y + rh / 2; grid(c, pad, y + 2, lw, rh - 6, 14);
        const b = r ? bands[r - 1] : null; c.strokeStyle = b ? b.col : k.ink; c.lineWidth = r ? 1.6 : 1.8; c.beginPath();
        for (let x = 0; x <= lw; x += 1.5) { const s = t - win + x / lw * win; const v = b ? bandSig(b, s) : bands.reduce((a, bb) => a + bandSig(bb, s), 0) + noise(s); const yy = mid - v * rh * (r ? .26 : .14); x ? c.lineTo(pad + x, yy) : c.moveTo(pad + x, yy); }
        c.stroke(); label(c, r ? b.n : (ctx0.lang === "en" ? "raw EEG (Oz)" : "EEG bruto (Oz)"), pad + 6, y + 15, r ? b.col : k.ink, 10.5);
      }
      // FFT
      const fx = narrow ? pad + 26 : lw + 54, fy = narrow ? h * .62 + 34 : 34, fw = narrow ? w - fx - 16 : w - fx - 16, fh = narrow ? h - fy - 30 : h - 80;
      grid(c, fx, fy, fw, fh, 16); c.strokeStyle = k.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy + fh); c.lineTo(fx + fw, fy + fh); c.stroke();
      label(c, "FFT", fx + 6, fy - 10, k.ink, 11);
      const spec = fr => bands.reduce((a, b) => a + b.a * (g(fr, b.f[0], .5) * .6 + g(fr, b.f[1], .5) * .4), 0) * (1 + .08 * Math.sin(t * 3 + fr)) + .05 + .04 / (1 + fr * .2);
      let peak = 0; c.beginPath();
      for (let fr = 0; fr <= 30; fr += .25) { const v = spec(fr), x = fx + fr / 30 * fw, y = fy + fh - v / 1.5 * fh * .95; fr ? c.lineTo(x, y) : c.moveTo(x, y); if (fr > 8 && fr < 12 && v > peak) peak = v; }
      c.lineTo(fx + fw, fy + fh); c.lineTo(fx, fy + fh); c.closePath(); const gr = c.createLinearGradient(0, fy, 0, fy + fh); gr.addColorStop(0, "rgba(255,90,31,.35)"); gr.addColorStop(1, "rgba(255,90,31,.03)"); c.fillStyle = gr; c.fill(); c.strokeStyle = k.accent; c.lineWidth = 1.8; c.stroke();
      [0, 10, 20, 30].forEach(fr => { c.textAlign = "center"; label(c, fr + " Hz", fx + fr / 30 * fw, fy + fh + 14, k.ink3, 9.5, 400); });
      const px = fx + 10 / 30 * fw, py = fy + fh - peak / 1.5 * fh * .95; c.fillStyle = k.ink; c.beginPath(); c.arc(px, py, 4, 0, 7); c.fill();
      c.textAlign = "left"; label(c, ctx0.lang === "en" ? "peak 10 Hz" : "pico 10 Hz", px + 8, py - 6, k.ink, 10.5);
    });
  };

  ANIM.evasao = (layer, p, ctx0) => {
    const en = ctx0.lang === "en";
    const sets = {
      ind: { n: en ? "Individual" : "Individuais", d: [[en ? "Lack of motivation with the program" : "Desmotivação com o curso", 68.89], [en ? "Switching program/university" : "Mudança de curso/faculdade", 57.78], [en ? "Little information about the program" : "Pouca informação sobre o curso", 44.44], [en ? "Choosing a career too early" : "Escolha precoce da profissão", 35.56]] },
      int: { n: en ? "Internal (university)" : "Internos (universidade)", d: [[en ? "Unclear curriculum (PPC)" : "Falta de clareza sobre o PPC", 17.78], [en ? "Lack of teaching training" : "Falta de formação pedagógica", 15.56], [en ? "Outdated curriculum" : "Currículo desatualizado", 11.11], [en ? "Curriculum changes" : "Mudanças no PPC", 11.11], [en ? "Student–teacher relationship" : "Relação aluno–professor", 8.89], [en ? "No institutional support programs" : "Falta de programas institucionais", 6.67]] }
    };
    const box = $("div", ""); box.style.cssText = "position:absolute;inset:0;padding:18px 22px;display:flex;flex-direction:column;gap:12px";
    const sw = $("div", "variants"); sw.style.cssText = "position:static;flex-direction:row";
    const list = $("div"); list.style.cssText = "flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px";
    box.append(sw, list); layer.appendChild(box);
    const show = key => {
      [...sw.children].forEach(b => b.classList.toggle("on", b.dataset.k === key)); list.innerHTML = "";
      const max = Math.max(...sets[key].d.map(d => d[1]));
      sets[key].d.forEach(([n, v], i) => {
        const row = $("div", "", `<div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:500;margin-bottom:5px"><span>${n}</span><b class="mono" style="color:var(--accent)">0%</b></div><div style="height:14px;border-radius:7px;background:rgba(22,24,29,.07);overflow:hidden"><i style="display:block;height:100%;width:0;border-radius:7px;background:linear-gradient(90deg,var(--ink),var(--accent));transition:width 1.1s cubic-bezier(.2,.8,.2,1) ${i * .09}s"></i></div>`);
        list.appendChild(row);
        requestAnimationFrame(() => requestAnimationFrame(() => { row.querySelector("i").style.width = (v / max * 100) + "%"; }));
        const num = row.querySelector("b"), st = performance.now();
        const step = now => { const k = Math.min(1, (now - st - i * 90) / 1100); if (k > 0) num.textContent = (v * (1 - Math.pow(1 - k, 3))).toFixed(1).replace(".", en ? "." : ",") + "%"; if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
    };
    Object.entries(sets).forEach(([k, s]) => { const b = $("button", "", s.n); b.dataset.k = k; b.onclick = () => show(k); sw.appendChild(b); });
    show("ind"); let k2 = "ind"; const iv = setInterval(() => { if (document.body.classList.contains("playing")) return; k2 = k2 === "ind" ? "int" : "ind"; show(k2); }, 7000);
    return () => clearInterval(iv);
  };

  ANIM.emgStrip = (host, ctx0) => {
    const wrap = $("div", "emg-strip");
    host.appendChild(wrap);
    const title = ctx0 && ctx0.lang === "en" ? "EMG · trapezius (simulated)" : "EMG · trapézio (simulado)";
    return canvasLoop(wrap, (c, w, h, t) => {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,255,255,.06)"; c.lineWidth = 1; c.beginPath();
      for (let gx = 0; gx < w; gx += 24) { c.moveTo(gx + .5, 0); c.lineTo(gx + .5, h); }
      c.moveTo(0, h * .58); c.lineTo(w, h * .58); c.stroke();
      c.strokeStyle = "#12A06A"; c.lineWidth = 1.6; c.beginPath();
      for (let x = 0; x < w; x += 1) { const s = t - (w - x) / w * 2.4; const burst = .15 + .85 * Math.max(0, Math.sin(s * 1.6)) ** 3; let v = 0; for (let i = 1; i < 6; i++) v += Math.sin(s * (90 + i * 37) + i * i) / i; const y = h * .58 - v * burst * h * .24; x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke(); label(c, title, 12, 18, "#fff", 10.5);
    });
  };

  /* ───────── tipos de palco ───────── */
  S.canvas = (layer, p, ctx) => ANIM[p.stage.anim](layer, p, ctx);

  /* vários modos no mesmo projeto (ex.: Sinais | App | Painel) */
  S.multi = (layer, p, ctx) => {
    const modes = p.stage.modes, bar = $("div", "modes"), host = $("div", "mode-host"); let cur = 0, stop = null;
    const note = document.getElementById("stageNote");
    const show = i => { cur = i; if (stop) { try { stop(); } catch (e) {} } host.innerHTML = ""; const sub = $("div", "layer"); host.appendChild(sub);
      const m = modes[i], fake = Object.assign({}, p, { stage: m.stage }); stop = S[m.stage.type](sub, fake, ctx);
      [...bar.children].forEach((b, k) => b.classList.toggle("on", k === i)); if (note) note.textContent = ctx.t(m.stage.note || m.note) || ""; };
    modes.forEach((m, i) => { const b = $("button", "", ctx.t(m.label)); b.onclick = () => { clearInterval(iv); show(i); }; bar.appendChild(b); });
    layer.append(host, bar); show(0);
    const iv = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : setInterval(() => { if (!document.body.classList.contains("playing")) show((cur + 1) % modes.length); }, 9000);
    return () => { clearInterval(iv); stop && stop(); };
  };

  S.gallery = (layer, p, ctx) => {
    const hasEmg = p.stage.overlay === "emg";
    const host = hasEmg ? $("div", "gallery-emg") : layer;
    const media = hasEmg ? $("div", "gallery-media") : layer;
    if (hasEmg) { host.appendChild(media); layer.appendChild(host); }
    const imgs = p.stage.images, box = $("div", "fit slides" + (p.stage.spin ? " spin" : ""));
    imgs.forEach((src, i) => { const im = $("img"); im.src = src; im.alt = ctx.t(p.title); im.loading = "lazy"; if (!i) im.className = "on"; im.onclick = () => ctx.zoom(src); box.appendChild(im); });
    media.appendChild(box);
    let i = 0, iv = 0, dots;
    if (imgs.length > 1) {
      dots = $("div", "dots"); imgs.forEach((_, j) => { const b = $("button"); b.onclick = () => go(j); dots.appendChild(b); }); media.appendChild(dots);
      const go = j => { i = j; [...box.children].forEach((e, k) => e.classList.toggle("on", k === i)); [...dots.children].forEach((e, k) => e.classList.toggle("on", k === i)); };
      go(0); if (!reduce) iv = setInterval(() => go((i + 1) % imgs.length), 4200);
    }
    const stop = hasEmg ? ANIM.emgStrip(host, ctx) : null;
    return () => { clearInterval(iv); stop && stop(); };
  };

  S.compare = (layer, p, ctx) => {
    const st = p.stage, box = $("div", "compare");
    box.innerHTML = `<div class="pane a"><img src="${st.a.src}" alt=""></div><div class="pane b"><img src="${st.b.src}" alt=""></div><div class="bar"></div><span class="tag l">${ctx.t(st.a.cap)}</span><span class="tag r">${ctx.t(st.b.cap)}</span>`;
    layer.appendChild(box);
    let x = 50, raf = 0, user = false; const set = v => { x = Math.max(2, Math.min(98, v)); box.style.setProperty("--x", x + "%"); };
    const move = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    box.addEventListener("pointerdown", e => { user = true; box.setPointerCapture(e.pointerId); move(e); });
    box.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "mouse") { user = true; move(e); } });
    const t0 = performance.now(); const intro = now => { if (user) return; const k = (now - t0) / 2600; set(50 + 34 * Math.sin(k * Math.PI * 2) * Math.max(0, 1 - k / 2)); if (k < 2) raf = requestAnimationFrame(intro); };
    if (!reduce) raf = requestAnimationFrame(intro); else set(50);
    return () => cancelAnimationFrame(raf);
  };

  S.hotspots = (layer, p, ctx) => {
    const st = p.stage, box = $("div", "hot"), wrap = $("div", "wrap"); const im = $("img"); im.src = st.src; im.alt = ctx.t(p.title);
    const fitWrap = () => { if (!im.naturalWidth) return; const ar = im.naturalWidth / im.naturalHeight, W = box.clientWidth, H = box.clientHeight; let w = Math.min(W, H * ar); wrap.style.width = w + "px"; wrap.style.height = w / ar + "px"; };
    im.onload = fitWrap; const ro = new ResizeObserver(fitWrap); ro.observe(box); wrap.appendChild(im);
    const tag = $("span", "tag"); tag.style.display = "none"; wrap.appendChild(tag);
    st.points.forEach(([x, y], i) => { const b = $("button", "pt", i + 1); b.style.left = x * 100 + "%"; b.style.top = y * 100 + "%";
      const show = () => { [...wrap.querySelectorAll(".pt")].forEach(e => e.classList.remove("on")); b.classList.add("on"); tag.textContent = `${ctx.t(st.label)} ${i + 1}`; tag.style.display = "block";
        if (x > 0.7) { tag.style.left = `calc(${x * 100}% - 18px)`; tag.style.transform = "translateX(-100%)"; } else { tag.style.left = `calc(${x * 100}% + 18px)`; tag.style.transform = ""; }
        tag.style.top = `calc(${y * 100}% - 12px)`; };
      b.onmouseenter = show; b.onclick = show; wrap.appendChild(b); });
    box.appendChild(wrap); layer.appendChild(box);
    let i = 0; const iv = reduce ? 0 : setInterval(() => { const pts = wrap.querySelectorAll(".pt"); pts[i % pts.length].click(); i++; }, 1600);
    wrap.addEventListener("pointerenter", () => clearInterval(iv));
    return () => { clearInterval(iv); ro.disconnect(); };
  };

  S.devices = (layer, p, ctx) => {
    const items = p.stage.items, slides = [];
    for (let i = 0; i < items.length;) { if (items[i].frame === "phone" && items[i + 1] && items[i + 1].frame === "phone") { slides.push([items[i], items[i + 1]]); i += 2; } else { slides.push([items[i]]); i++; } }
    const box = $("div", "devices"); layer.appendChild(box);
    const els = slides.map(sl => sl.map(it => { const d = $("div", `dev ${it.frame}${it.bare ? " bare" : ""}${it.dark ? " dark" : ""} off`, `<div><img src="${it.src}" alt=""></div>`); d.onclick = () => ctx.zoom(it.src); box.appendChild(d); return d; }));
    let i = 0; const dots = $("div", "dots"); slides.forEach((_, j) => { const b = $("button"); b.onclick = () => go(j); dots.appendChild(b); }); if (slides.length > 1) layer.appendChild(dots);
    const go = j => { i = j; els.forEach((g2, k) => g2.forEach((d, m) => { d.classList.toggle("off", k !== i); d.style.transform = k === i ? `rotateY(${g2.length > 1 ? (m ? -8 : 8) : 0}deg)` : ""; })); [...dots.children].forEach((e, k) => e.classList.toggle("on", k === i)); };
    go(0); const iv = slides.length > 1 && !reduce ? setInterval(() => go((i + 1) % slides.length), 3800) : 0;
    return () => clearInterval(iv);
  };

  S.live = (layer, p, ctx) => {
    const st = p.stage, box = $("div", "live"); layer.appendChild(box);
    const en = ctx.lang === "en"; let cur = 0;
    const vbar = $("div", "variants"); if (st.variants.length > 1) layer.appendChild(vbar);
    const render = () => {
      const v = st.variants[cur]; box.innerHTML = "";
      const frame = st.frame === "phone" ? $("div", "phone") : $("div", "browser");
      if (st.frame !== "phone") frame.appendChild($("div", "bar", `<i></i><i></i><i></i><span>${v.url.replace("https://", "")}</span>`));
      const screen = $("div", "screen", `<img src="${v.shot}" alt="${v.label}">`);
      const go = $("button", "go", `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>${en ? "Try it live" : "Interagir ao vivo"}`);
      go.onclick = () => {
        const base = st.frame === "phone" ? 390 : 1280, r = screen.getBoundingClientRect(), sc = r.width / base;
        const f = $("iframe"); f.src = v.url; f.title = v.label; f.loading = "lazy"; f.style.width = base + "px"; f.style.height = (r.height / sc) + "px"; f.style.transform = `scale(${sc})`;
        screen.innerHTML = ""; screen.appendChild(f);
      };
      screen.appendChild(go); frame.appendChild(screen); box.appendChild(frame);
      [...vbar.children].forEach((b, k) => b.classList.toggle("on", k === cur));
    };
    st.variants.forEach((v, k) => { const b = $("button", "", v.label); b.onclick = () => { cur = k; render(); }; vbar.appendChild(b); });
    render(); return () => {};
  };

  S.widget = (layer, p, ctx) => {
    const en = ctx.lang === "en";
    const st = [
      ["1-forte", "#12A06A", ["1-reacao", "1-reacao-v2"]],
      ["2-tranquilo", "#7DB548", ["2-reacao"]],
      ["3-atento", "#E8B400", ["3-reacao", "3-reacao-v2"]],
      ["4-apertado", "#F07A1A", ["4-reacao", "4-reacao-v2"]],
      ["5-desesperado", "#D93636", ["5-reacao", "5-reacao-v2"]],
      ["6-lascado", "#8E1B24", ["6-reacao", "6-reacao-v2"]]
    ];
    const state = d => d < 0 ? 5 : d >= 10 ? 0 : d >= 7 ? 1 : d >= 4 ? 2 : d >= 2 ? 3 : 4;
    const paid = { D: false, V: false }, reacting = { D: null, V: null }, clicks = { D: 0, V: 0 }, timers = {};
    const box = $("div", "widget", `<div class="mons"><div class="mon" data-m="D" style="--bg:#D9F1EF" role="button" tabindex="0"><button type="button" class="badge"></button><img alt=""><b></b><small></small></div><div class="mon" data-m="V" style="--bg:#E9E1F6" role="button" tabindex="0"><button type="button" class="badge"></button><img alt=""><b></b><small></small></div></div><label class="slider"><span>${en ? "Day of month" : "Dia do mês"}</span><input type="range" min="1" max="25" value="3"><b class="mono"></b></label>`);
    layer.appendChild(box);
    const inp = box.querySelector("input"), out = box.querySelector(".slider b"); let user = false;
    const upd = (forcePop) => {
      const day = +inp.value; out.textContent = String(day).padStart(2, "0");
      [["D", 10], ["V", 23]].forEach(([m, due]) => {
        const el = box.querySelector(`[data-m="${m}"]`), left = due - day, isPaid = paid[m], s = isPaid ? 0 : state(left), img = el.querySelector("img");
        const sprite = reacting[m] || st[s][0];
        const src = `assets/img/monstros/${m}${sprite}.webp`;
        if (!img.src.endsWith(src) || forcePop === m) { img.src = src; img.classList.remove("pop"); void img.offsetWidth; img.classList.add("pop"); }
        el.classList.toggle("paid", isPaid);
        const bd = el.querySelector(".badge"); bd.style.background = isPaid ? "#12A06A" : st[s][1];
        bd.textContent = isPaid ? (en ? "paid ✓" : "pago ✓") : left < 0 ? (en ? `${Math.abs(left)}d late` : `${Math.abs(left)}d atraso`) : left === 0 ? (en ? "today!" : "hoje!") : left + "d";
        bd.title = isPaid ? (en ? "Click to mark unpaid" : "Clique para desmarcar") : (en ? "Click to mark as paid" : "Clique para marcar como paga");
        el.querySelector("b").textContent = m === "D" ? (en ? "Dez · due on the 10th" : "Dez · vence dia 10") : (en ? "Vinte · due on the 23rd" : "Vinte · vence dia 23");
        el.querySelector("small").textContent = reacting[m] ? (en ? "reacting!" : "reagindo!") : (en ? "click monster to react · badge to pay" : "clique no monstrinho · selo paga");
      });
    };
    const triggerReact = m => {
      user = true;
      const day = +inp.value, due = m === "D" ? 10 : 23, s = paid[m] ? 0 : state(due - day);
      const variants = st[s][2];
      reacting[m] = variants[clicks[m]++ % variants.length];
      clearTimeout(timers[m]);
      timers[m] = setTimeout(() => { reacting[m] = null; upd(); }, 2200);
      upd(m);
    };
    box.querySelectorAll(".mon").forEach(el => {
      const m = el.dataset.m;
      el.onclick = () => triggerReact(m);
      el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); triggerReact(m); } };
      el.querySelector(".badge").onclick = e => {
        e.stopPropagation(); user = true;
        paid[m] = !paid[m];
        reacting[m] = paid[m] ? st[0][2][0] : null;
        clearTimeout(timers[m]);
        if (paid[m]) timers[m] = setTimeout(() => { reacting[m] = null; upd(); }, 1800);
        upd(m);
      };
    });
    inp.oninput = () => { user = true; reacting.D = reacting.V = null; upd(); }; upd();
    const iv = reduce ? 0 : setInterval(() => { if (user) return; inp.value = (+inp.value % 25) + 1; upd(); }, 950);
    return () => { clearInterval(iv); Object.values(timers).forEach(clearTimeout); };
  };

  S.chess = (layer, p, ctx) => {
    const en = ctx.lang === "en";
    const opts = [180, 300, 600];
    let optIdx = 1, t1 = opts[optIdx], t2 = opts[optIdx], active = 1, running = false, ended = false;
    const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    const box = $("div", "chess", `
      <div class="chess-unit">
        <div class="chess-top">
          <button type="button" class="chess-pad" data-p="1"><span>${en ? "PLAYER 1 · EXTI0" : "JOGADOR 1 · EXTI0"}</span><b>${en ? "Tap after move" : "Toque após lance"}</b></button>
          <button type="button" class="chess-pad" data-p="2"><span>${en ? "PLAYER 2 · EXTI1" : "JOGADOR 2 · EXTI1"}</span><b>${en ? "Tap after move" : "Toque após lance"}</b></button>
        </div>
        <div class="chess-oled">
          <div class="oled-bar"><span>STM32F446RE · I2C SSD1306</span><span class="oled-st"></span></div>
          <div class="oled-timers">
            <div class="ot" data-t="1"><small>P1</small><strong>05:00</strong></div>
            <div class="ot" data-t="2"><small>P2</small><strong>05:00</strong></div>
          </div>
          <div class="oled-uart mono">UART2: P1: 300s | P2: 300s</div>
        </div>
        <div class="chess-ctrl">
          <button type="button" data-act="toggle"></button>
          <button type="button" data-act="cfg"></button>
          <button type="button" data-act="reset">${en ? "Reset (EXTI2)" : "Reset (EXTI2)"}</button>
        </div>
      </div>`);
    layer.appendChild(box);
    const p1 = box.querySelector('[data-p="1"]'), p2 = box.querySelector('[data-p="2"]');
    const o1 = box.querySelector('[data-t="1"]'), o2 = box.querySelector('[data-t="2"]');
    const stEl = box.querySelector(".oled-st"), uartEl = box.querySelector(".oled-uart");
    const btnT = box.querySelector('[data-act="toggle"]'), btnC = box.querySelector('[data-act="cfg"]'), btnR = box.querySelector('[data-act="reset"]');
    const draw = () => {
      o1.querySelector("strong").textContent = fmt(t1);
      o2.querySelector("strong").textContent = fmt(t2);
      o1.classList.toggle("on", active === 1 && !ended);
      o2.classList.toggle("on", active === 2 && !ended);
      o1.classList.toggle("flag", t1 === 0);
      o2.classList.toggle("flag", t2 === 0);
      p1.classList.toggle("on", active === 1 && running && !ended);
      p2.classList.toggle("on", active === 2 && running && !ended);
      stEl.textContent = ended ? (en ? "BUZZER · TIME UP" : "BUZZER · TEMPO ESGOTADO") : running ? (en ? `RUNNING · P${active}` : `RODANDO · P${active}`) : (en ? "PAUSED" : "PAUSADO");
      uartEl.textContent = `UART2: P1: ${t1}s | P2: ${t2}s`;
      btnT.textContent = running ? (en ? "Pause" : "Pausar") : (en ? "Start" : "Iniciar");
      btnC.textContent = `${en ? "Config" : "Tempo"}: ${opts[optIdx] / 60} min`;
    };
    p1.onclick = () => { if (ended) return; active = 2; running = true; draw(); };
    p2.onclick = () => { if (ended) return; active = 1; running = true; draw(); };
    btnT.onclick = () => { if (ended) return; running = !running; draw(); };
    btnC.onclick = () => { optIdx = (optIdx + 1) % opts.length; t1 = t2 = opts[optIdx]; active = 1; running = false; ended = false; draw(); };
    btnR.onclick = () => { t1 = t2 = opts[optIdx]; active = 1; running = false; ended = false; draw(); };
    draw();
    const iv = setInterval(() => {
      if (!running || ended) return;
      if (active === 1) { t1 = Math.max(0, t1 - 1); if (t1 === 0) { ended = true; running = false; } }
      else { t2 = Math.max(0, t2 - 1); if (t2 === 0) { ended = true; running = false; } }
      draw();
    }, 1000);
    return () => clearInterval(iv);
  };

  S.pubs = (layer, p, ctx) => {
    const box = $("div", "pubs"); let last = 0, n = 0;
    window.PUBS.forEach(pb => {
      if (pb.y !== last) { box.appendChild($("div", "yr", pb.y)); last = pb.y; }
      const a = $("a", "", `<b>${pb.t}</b><small>${pb.v}</small><i>${pb.p ? (ctx.lang === "en" ? "project →" : "projeto →") : "DOI ↗"}</i>`);
      a.style.animationDelay = (n++ * .05) + "s";
      if (pb.p) { a.href = "#" + pb.p; } else { a.href = pb.u; a.target = "_blank"; a.rel = "noopener"; }
      box.appendChild(a);
    });
    layer.appendChild(box); return () => {};
  };

  window.STAGES = S;
})();
