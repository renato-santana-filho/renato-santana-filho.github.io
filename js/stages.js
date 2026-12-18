/* Renderizadores do palco. Cada um recebe (layer, projeto, ctx) e devolve uma função de limpeza. */
(function () {
  const S = {};
  const $ = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const isDark = () => document.documentElement.dataset.theme === "dark";
  const C = () => ({ ink: css("--ink"), ink3: css("--ink-3"), card: css("--card"), line: isDark() ? "rgba(255,255,255,.10)" : "rgba(22,24,29,.10)", grid: isDark() ? "rgba(255,255,255,.06)" : "rgba(22,24,29,.06)", accent: css("--accent"), blue: css("--blue"), green: css("--green"), violet: css("--violet") });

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
  function grid(ctx, x, y, w, h, step = 20) { ctx.strokeStyle = C().grid; ctx.lineWidth = 1; ctx.beginPath(); for (let i = x; i <= x + w; i += step) { ctx.moveTo(i + .5, y); ctx.lineTo(i + .5, y + h); } for (let j = y; j <= y + h; j += step) { ctx.moveTo(x, j + .5); ctx.lineTo(x + w, j + .5); } ctx.stroke(); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  /* ───────── animações em canvas ───────── */
  const ANIM = {};

  ANIM.vitals = (layer, p, ctx0) => {
    const en = ctx0.lang === "en";
    const modes = [
      { id: "rest", hr: 72, jit: 4, alert: false, lbl: en ? "Rest" : "Repouso" },
      { id: "exert", hr: 116, jit: 7, alert: false, lbl: en ? "Exertion" : "Esforço" },
      { id: "fall", hr: 138, jit: 12, alert: true, lbl: en ? "Fall risk" : "Risco de queda" }
    ];
    let cur = modes[0];
    const bar = $("div", "stage-ctrls");
    modes.forEach((m, idx) => {
      const b = $("button", idx === 0 ? "on" : "", m.lbl);
      b.onclick = () => { cur = m; [...bar.children].forEach(x => x.classList.remove("on")); b.classList.add("on"); };
      bar.appendChild(b);
    });
    const stop = canvasLoop(layer, (c, w, h, t) => {
      const k = C(), narrow = w < 460; c.clearRect(0, 0, w, h);
      const pad = narrow ? 12 : 18, topPad = narrow ? 84 : 48, laneH = (h - (narrow ? 166 : 148)) / 2, hr = cur.hr, T = 60 / hr;
      const ecg = tt => { const ph = ((tt % T) + T) % T / T; return .12 * g(ph, .15, .025) - .14 * g(ph, .235, .009) + 1 * g(ph, .26, .011) - .28 * g(ph, .285, .01) + .3 * g(ph, .48, .045) + (cur.alert ? .06 * Math.sin(tt * 38) : 0); };
      const ppg = tt => { const ph = (((tt - .12) % T) + T) % T / T; return .9 * g(ph, .32, .085) + .38 * g(ph, .58, .07) + .04 * Math.sin(tt * .9); };
      const lanes = [{ f: ecg, col: cur.alert ? "#D93636" : k.accent, name: "ECG · Polar H10", y: topPad }, { f: ppg, col: k.blue, name: "PPG · iSmarch X6", y: topPad + laneH + 12 }];
      const gw = w - 2 * pad, win = narrow ? 3.4 : 4.6, scrollT = t * 0.65;
      lanes.forEach(L => {
        grid(c, pad, L.y, gw, laneH, 16);
        c.strokeStyle = L.col; c.lineWidth = 2; c.beginPath();
        for (let x = 0; x <= gw; x += 1.5) {
          const tt = scrollT - (1 - x / gw) * win;
          const v = L.f(tt), yy = L.y + laneH * .78 - v * laneH * .62;
          x ? c.lineTo(pad + x, yy) : c.moveTo(pad + x, yy);
        }
        c.stroke();
        const curY = L.y + laneH * .78 - L.f(scrollT) * laneH * .62;
        c.fillStyle = L.col; c.beginPath(); c.arc(pad + gw, curY, 3.8, 0, 7); c.fill();
        label(c, L.name, pad + 8, L.y + 15, k.ink, narrow ? 9.5 : 11);
      });
      const shownHr = Math.round(hr + Math.sin(t * .7) * (cur.alert ? 2 : 1));
      c.textAlign = "right"; label(c, shownHr + " bpm", w - pad - 6, topPad + (narrow ? 20 : 28), cur.alert ? "#D93636" : k.accent, narrow ? 18 : 24, 600);
      label(c, (cur.alert ? (en ? "ALERT · " : "ALERTA · ") : "") + "RR " + Math.round(60000 / shownHr) + " ms", w - pad - 6, topPad + (narrow ? 34 : 46), cur.alert ? "#D93636" : k.ink3, narrow ? 9.5 : 11, cur.alert ? 600 : 400); c.textAlign = "left";
      const steps = narrow
        ? (en ? ["Watch", "BLE", "App", "DB", cur.alert ? "ALERT" : "Dash"] : ["Relógio", "BLE", "App", "DB", cur.alert ? "ALERTA" : "Painel"])
        : (en ? ["Watch + strap", "BLE", "Android app", "Supabase", cur.alert ? "ALERT!" : "Dashboard"] : ["Relógio + cinta", "BLE", "App Android", "Supabase", cur.alert ? "ALERTA!" : "Painel"]);
      const gap = narrow ? 8 : 18, by = h - (narrow ? 52 : 64), bh = narrow ? 36 : 42, bw = (w - 2 * pad - 4 * gap) / 5;
      steps.forEach((s, i) => {
        const x = pad + i * (bw + gap); rr(c, x, by, bw, bh, 9);
        const hi = cur.alert && i === 4;
        c.fillStyle = hi ? "#D93636" : i === 2 ? k.ink : k.card; c.fill(); c.strokeStyle = hi ? "#D93636" : k.line; c.lineWidth = 1.2; c.stroke();
        c.textAlign = "center"; label(c, s, x + bw / 2, by + (narrow ? 22 : 26), (hi || i === 2) ? (hi ? "#fff" : css("--paper")) : k.ink, narrow ? 9.5 : Math.min(12, bw / 9)); c.textAlign = "left";
        if (i < 4) { const ax = x + bw, ph = (t * (cur.alert ? 1.5 : .8) + i * .2) % 1; c.strokeStyle = k.line; c.beginPath(); c.moveTo(ax + 1, by + bh / 2); c.lineTo(ax + gap - 1, by + bh / 2); c.stroke(); c.fillStyle = cur.alert ? "#D93636" : k.accent; c.beginPath(); c.arc(ax + 1 + ph * (gap - 2), by + bh / 2, 2.2, 0, 7); c.fill(); }
      });
    });
    layer.appendChild(bar);
    return stop;
  };

  ANIM.cane = (layer, p, ctx0) => {
    const en = ctx0.lang === "en";
    const modes = [
      { id: "both", up: true, down: true, lbl: en ? "Both" : "Ambos" },
      { id: "up", up: true, down: false, lbl: en ? "Head obstacle" : "Obstáculo alto" },
      { id: "down", up: false, down: true, lbl: en ? "Ground step" : "Degrau / chão" }
    ];
    let cur = modes[0];
    const bar = $("div", "stage-ctrls");
    modes.forEach((m, idx) => {
      const b = $("button", idx === 0 ? "on" : "", m.lbl);
      b.onclick = () => { cur = m; [...bar.children].forEach(x => x.classList.remove("on")); b.classList.add("on"); };
      bar.appendChild(b);
    });
    const histUp = new Array(96).fill(2800), histDown = new Array(96).fill(2600);
    let lastSample = 0;
    const stop = canvasLoop(layer, (c, w, h, t) => {
      const k = C(), dark = isDark(); c.clearRect(0, 0, w, h);
      const narrow = w < 580, sw = narrow ? w : w * .52, sh = narrow ? h * .52 : h;
      const gy = sh - 34;

      // ── cena à esquerda ──
      c.save(); c.beginPath(); c.rect(0, 0, sw, sh); c.clip();
      // chão + grade sutil
      grid(c, 12, 46, sw - 20, gy - 46, 24);
      c.fillStyle = dark ? "rgba(255,255,255,.04)" : "rgba(22,24,29,.045)";
      c.fillRect(12, gy, sw - 20, 22);
      c.strokeStyle = k.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(12, gy); c.lineTo(sw - 8, gy); c.stroke();
      // marcas de calçada correndo
      c.strokeStyle = k.line; c.lineWidth = 1.2;
      for (let mx = -((t * 48) % 36); mx < sw; mx += 36) { c.beginPath(); c.moveTo(12 + mx, gy + 1); c.lineTo(6 + mx, gy + 18); c.stroke(); }

      // pessoa estilizada (silhueta moderna)
      const px = sw * .23, scale = Math.min(1, (gy - 58) / 168);
      const stride = Math.sin(t * 4.2) * 9 * scale;
      const hipY = gy - 68 * scale, shY = gy - 122 * scale, headY = gy - 146 * scale;
      // sombra no chão
      c.fillStyle = dark ? "rgba(0,0,0,.35)" : "rgba(22,24,29,.12)";
      c.beginPath(); c.ellipse(px + 6, gy + 3, 24 * scale, 4.5, 0, 0, 7); c.fill();
      // perna trás
      c.strokeStyle = k.ink3; c.lineWidth = 8 * scale; c.lineCap = "round";
      c.beginPath(); c.moveTo(px - 3 * scale, hipY); c.lineTo(px - stride, gy - 4 * scale); c.stroke();
      // perna frente
      c.strokeStyle = k.ink; c.lineWidth = 8.5 * scale;
      c.beginPath(); c.moveTo(px + 3 * scale, hipY); c.lineTo(px + stride, gy - 4 * scale); c.stroke();
      // tronco arredondado
      c.fillStyle = k.ink;
      rr(c, px - 13 * scale, shY, 26 * scale, 58 * scale, 12 * scale); c.fill();
      // cabeça
      c.beginPath(); c.arc(px + 1 * scale, headY, 13.5 * scale, 0, 7); c.fill();
      // braço segurando a bengala
      const hx = px + 34 * scale, hy = shY + 34 * scale;
      c.strokeStyle = k.ink; c.lineWidth = 7 * scale;
      c.beginPath(); c.moveTo(px + 7 * scale, shY + 12 * scale); c.lineTo(hx, hy); c.stroke();

      // bengala com cabo + haste + ponteira
      const tx = px + 96 * scale, ty = gy - 3;
      c.strokeStyle = dark ? "#F2EEE5" : "#23262E"; c.lineWidth = 4.5 * scale;
      c.beginPath(); c.moveTo(hx - 4 * scale, hy - 6 * scale); c.lineTo(tx, ty); c.stroke();
      // faixa reflexiva laranja na bengala
      c.strokeStyle = k.accent; c.lineWidth = 4.5 * scale;
      c.beginPath(); c.moveTo(hx + (tx - hx) * .48, hy + (ty - hy) * .48); c.lineTo(hx + (tx - hx) * .86, hy + (ty - hy) * .86); c.stroke();
      // ponteira rolante
      c.fillStyle = k.accent; c.beginPath(); c.arc(tx, ty, 4.5 * scale, 0, 7); c.fill();
      // módulo de sensores na bengala
      const sx = hx + (tx - hx) * .22, sy = hy + (ty - hy) * .22;
      c.save(); c.translate(sx, sy); c.rotate(Math.atan2(ty - hy, tx - hx));
      rr(c, -9 * scale, -7 * scale, 22 * scale, 14 * scale, 4 * scale); c.fillStyle = dark ? "#2A3040" : "#16181D"; c.fill();
      c.fillStyle = k.blue; c.beginPath(); c.arc(7 * scale, -3 * scale, 2.5 * scale, 0, 7); c.fill();
      c.fillStyle = k.green; c.beginPath(); c.arc(7 * scale, 3 * scale, 2.5 * scale, 0, 7); c.fill();
      c.restore();

      // obstáculos estilizados
      const cyc = 6.5, ph = (t % cyc) / cyc;
      const oxUp = sw + 50 - ph * (sw * 1.15);
      const oxDown = sw + 50 - ((t + cyc * .48) % cyc) / cyc * (sw * 1.15);
      let dUp = 2800, dDown = 2600;

      if (cur.up) {
        const signY = headY - 8 * scale;
        // placa suspensa / estrutura aérea limpa
        c.strokeStyle = k.ink3; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(oxUp + 24, 42); c.lineTo(oxUp + 24, signY); c.stroke();
        rr(c, oxUp, signY, 52, 26, 6); c.fillStyle = dark ? "#2C3344" : "#23262E"; c.fill();
        c.strokeStyle = k.accent; c.lineWidth = 2; c.stroke();
        c.fillStyle = "#fff"; c.fillRect(oxUp + 10, signY + 9, 32, 3); c.fillRect(oxUp + 16, signY + 15, 20, 2.5);
        if (oxUp > sx && oxUp < sw - 12) dUp = Math.max(280, Math.round((oxUp - sx) / (sw * .72) * 2800));
      }
      if (cur.down) {
        // degrau / obstáculo no piso
        rr(c, oxDown, gy - 20, 44, 20, 4); c.fillStyle = dark ? "#384152" : "#3B404C"; c.fill();
        c.strokeStyle = k.green; c.lineWidth = 1.6; c.stroke();
        c.fillStyle = k.green; c.fillRect(oxDown + 4, gy - 17, 36, 3);
        if (oxDown > sx && oxDown < sw - 12) dDown = Math.max(320, Math.round((oxDown - sx) / (sw * .72) * 2600));
      }

      const hitUp = dUp < 1300, hitDown = dDown < 1300, alert = hitUp || hitDown;
      const beam = (ang, maxDist, colRgb, hit) => {
        const len = Math.min(sw * .68, (maxDist / 2800) * sw * .68);
        c.save(); c.translate(sx + 6, sy); c.rotate(ang);
        const gr = c.createLinearGradient(0, 0, len, 0);
        gr.addColorStop(0, `rgba(${colRgb},${hit ? .46 : .28})`); gr.addColorStop(1, `rgba(${colRgb},.02)`);
        c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, -len * .16); c.lineTo(len, len * .16); c.closePath(); c.fill();
        for (let i = 0; i < 3; i++) {
          const r = ((t * 110 + i * 52) % Math.max(40, len));
          c.strokeStyle = `rgba(${colRgb},${(.65 - r / Math.max(40, len) * .55)})`; c.lineWidth = 1.6;
          c.beginPath(); c.arc(0, 0, r, -.16, .16); c.stroke();
        }
        c.restore();
      };
      beam(-0.42, dUp, hitUp ? "255,90,31" : "47,91,255", hitUp);
      beam(0.32, dDown, hitDown ? "255,90,31" : "18,160,106", hitDown);

      // pulso háptico na mão quando detecta obstáculo
      const pillY = narrow ? 42 : 12;
      if (alert) {
        const pr = 10 + (t * 32) % 18;
        c.strokeStyle = k.accent; c.lineWidth = 2; c.globalAlpha = Math.max(0, 1 - (pr - 10) / 18);
        c.beginPath(); c.arc(hx, hy, pr, 0, 7); c.stroke(); c.globalAlpha = 1;
        rr(c, 12, pillY, 144, 24, 999); c.fillStyle = k.accent; c.fill();
        label(c, en ? "● HAPTIC ALERT" : "● ALERTA HÁPTICO", 22, pillY + 15.5, "#fff", 10);
      } else {
        rr(c, 12, pillY, 128, 24, 999); c.fillStyle = dark ? "rgba(255,255,255,.08)" : "rgba(22,24,29,.07)"; c.fill();
        label(c, en ? "● PATH CLEAR" : "● CAMINHO LIVRE", 22, pillY + 15.5, k.green, 10);
      }
      c.restore();

      // amostra para o gráfico
      if (t - lastSample > 0.065) {
        lastSample = t;
        histUp.shift(); histUp.push(dUp + Math.sin(t * 9) * 28);
        histDown.shift(); histDown.push(dDown + Math.cos(t * 7) * 24);
      }

      // ── telemetria à direita ──
      const gx = narrow ? 44 : sw + 44, gy0 = narrow ? sh + 34 : 74;
      const gw = w - gx - 18, gh = (narrow ? h - gy0 - 26 : h - gy0 - 44);
      // cartões de leitura ao vivo
      const cardY = narrow ? sh + 4 : 46;
      if (!narrow) {
        const cw = (gw - 8) / 2;
        [[en ? "UP SENSOR" : "SENSOR SUPERIOR", dUp, hitUp ? k.accent : k.blue, gx],
         [en ? "DOWN SENSOR" : "SENSOR INFERIOR", dDown, hitDown ? k.accent : k.green, gx + cw + 8]].forEach(([nm, val, col, cx]) => {
          rr(c, cx, cardY - 2, cw, 22, 6); c.fillStyle = dark ? "rgba(255,255,255,.06)" : "rgba(22,24,29,.05)"; c.fill();
          label(c, nm, cx + 8, cardY + 12, k.ink3, 9);
          c.textAlign = "right"; label(c, val + " mm", cx + cw - 8, cardY + 12, col, 10.5); c.textAlign = "left";
        });
      }

      grid(c, gx, gy0, gw, gh, 22);
      // linha de limiar de alerta (1300 mm)
      const thrY = gy0 + gh - (1300 / 3000) * gh;
      c.setLineDash([5, 4]); c.strokeStyle = "rgba(255,90,31,.55)"; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(gx, thrY); c.lineTo(gx + gw, thrY); c.stroke(); c.setLineDash([]);
      c.textAlign = "right"; label(c, en ? "alert 1300 mm" : "alerta 1300 mm", gx + gw - 6, thrY - 5, k.accent, 9.5); c.textAlign = "left";

      // eixos
      c.strokeStyle = k.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(gx, gy0); c.lineTo(gx, gy0 + gh); c.lineTo(gx + gw, gy0 + gh); c.stroke();
      c.textAlign = "right"; [0, 1000, 2000, 3000].forEach(v => label(c, v, gx - 6, gy0 + gh - v / 3000 * gh + 3.5, k.ink3, 9.5, 400)); c.textAlign = "left";

      const plotArea = (arr, col, rgbaFill) => {
        c.beginPath();
        for (let i = 0; i < arr.length; i++) {
          const X = gx + i / (arr.length - 1) * gw;
          const Y = gy0 + gh - Math.min(3000, Math.max(0, arr[i])) / 3000 * gh;
          i ? c.lineTo(X, Y) : c.moveTo(X, Y);
        }
        c.strokeStyle = col; c.lineWidth = 2.2; c.stroke();
        c.lineTo(gx + gw, gy0 + gh); c.lineTo(gx, gy0 + gh); c.closePath();
        c.fillStyle = rgbaFill; c.fill();
      };
      plotArea(histUp, k.blue, dark ? "rgba(91,130,255,.14)" : "rgba(47,91,255,.10)");
      plotArea(histDown, k.green, dark ? "rgba(36,200,137,.14)" : "rgba(18,160,106,.10)");
      label(c, en ? "distance (mm) × real-time scan" : "distância (mm) × varredura ao vivo", gx + 6, gy0 + gh + 16, k.ink3, 9.5, 400);
    });
    layer.appendChild(bar);
    return stop;
  };

  ANIM.osc = (layer, p, ctx0) => {
    const en = ctx0.lang === "en";
    const profiles = [
      { id: "norm", map: 95, sig: 24, maxP: 210, lbl: en ? "Normal (120/80)" : "Normal (120×80)" },
      { id: "high", map: 118, sig: 27, maxP: 235, lbl: en ? "Hypertensive" : "Hipertenso" }
    ];
    let cur = profiles[0], tOff = 0, lastT = 0;
    const bar = $("div", "stage-ctrls bottom");
    profiles.forEach((pr, idx) => {
      const b = $("button", idx === 0 ? "on" : "", pr.lbl);
      b.onclick = () => { cur = pr; tOff = lastT; [...bar.querySelectorAll("[data-p]")].forEach(x => x.classList.remove("on")); b.classList.add("on"); };
      b.dataset.p = pr.id; bar.appendChild(b);
    });
    const reBtn = $("button", "", en ? "↻ Remeasure" : "↻ Nova medição");
    reBtn.onclick = () => { tOff = lastT; };
    bar.appendChild(reBtn);
    const stop = canvasLoop(layer, (c, w, h, t) => {
      lastT = t;
      const k = C(), narrow = w < 440; c.clearRect(0, 0, w, h);
      const T = 16, tt = ((t - tOff) % T + T) % T, MAP = cur.map, SIG = cur.sig, A0 = 4, f = 1.2, maxP = cur.maxP;
      const P = s => s < 3 ? maxP * (1 - Math.exp(-s * 1.4)) / (1 - Math.exp(-4.2)) : s < 3.4 ? maxP : s < 14 ? maxP - (s - 3.4) * ((maxP - 30) / 10.6) : Math.max(0, 30 - (s - 14) * 40);
      const A = pr => A0 * g(pr, MAP, SIG);
      const osc = s => s > 3.4 && s < 14 ? A(P(s)) * Math.sin(2 * Math.PI * f * s) : 0;
      const pad = narrow ? 38 : 46, top = 26, h1 = (h - (narrow ? 136 : 122)) * .58, h2 = (h - (narrow ? 136 : 122)) * .42, y2 = top + h1 + 30, gw = w - pad - 16;
      grid(c, pad, top, gw, h1, 20); grid(c, pad, y2, gw, h2, 20);
      c.strokeStyle = k.ink; c.lineWidth = 1; [[top, h1], [y2, h2]].forEach(([y, hh]) => { c.beginPath(); c.moveTo(pad, y); c.lineTo(pad, y + hh); c.lineTo(pad + gw, y + hh); c.stroke(); });
      c.textAlign = "right"; [0, 100, 200].forEach(v => label(c, v, pad - 6, top + h1 - v / 250 * h1 + 4, k.ink3, 9.5, 400)); c.textAlign = "left";
      label(c, narrow ? (en ? "cuff (mmHg)" : "manguito (mmHg)") : (en ? "cuff pressure (mmHg)" : "pressão no manguito (mmHg)"), pad + 4, top - 8, k.ink, narrow ? 9.5 : 10.5);
      label(c, narrow ? (en ? "oscillations" : "oscilações") : (en ? "oscillations (band-pass)" : "oscilações (passa-faixa)"), pad + 4, y2 - 8, k.ink, narrow ? 9.5 : 10.5);
      const X = s => pad + s / T * gw;
      c.strokeStyle = k.accent; c.lineWidth = 2; c.beginPath();
      for (let s = 0; s <= tt; s += .01) { const y = top + h1 - (P(s) + osc(s)) / 250 * h1; s ? c.lineTo(X(s), y) : c.moveTo(X(s), y); } c.stroke();
      c.strokeStyle = k.blue; c.lineWidth = 1.6; c.beginPath();
      for (let s = 0; s <= tt; s += .01) { const y = y2 + h2 / 2 - osc(s) / A0 * h2 * .42; s ? c.lineTo(X(s), y) : c.moveTo(X(s), y); } c.stroke();
      const sysP = Math.round(MAP + SIG * Math.sqrt(-2 * Math.log(.55))), diaP = Math.round(MAP - SIG * Math.sqrt(-2 * Math.log(.85)));
      const sAt = pr => 3.4 + (maxP - pr) / ((maxP - 30) / 10.6);
      [[sysP, en ? "SYS" : "SIS"], [MAP, en ? "MAP" : "PAM"], [diaP, "DIA"]].forEach(([pr, nm]) => {
        const s = sAt(pr); if (tt < s) return; const x = X(s);
        c.setLineDash([4, 4]); c.strokeStyle = k.ink3; c.beginPath(); c.moveTo(x, top); c.lineTo(x, y2 + h2); c.stroke(); c.setLineDash([]);
        rr(c, x - 30, top + 6, 60, 20, 6); c.fillStyle = k.ink; c.fill(); c.textAlign = "center"; label(c, nm + " " + pr, x, top + 20, css("--paper"), 10.5); c.textAlign = "left";
      });
      const phase = tt < 3.4 ? (en ? "inflating" : "inflando") : tt < 14 ? (narrow ? (en ? "reading" : "medindo") : (en ? "deflating · reading" : "esvaziando · medindo")) : (narrow ? (en ? "open" : "aberta") : (en ? "valve open" : "válvula aberta"));
      c.textAlign = "right"; label(c, phase, w - 16, top - 8, k.accent, narrow ? 9.5 : 10.5); c.textAlign = "left";
    });
    layer.appendChild(bar);
    return stop;
  };

  ANIM.eeg = (layer, p, ctx0) => {
    const en = ctx0.lang === "en";
    const freqs = [10, 15, 20];
    let stim = 10;
    const bar = $("div", "stage-ctrls");
    freqs.forEach((fr, idx) => {
      const b = $("button", idx === 0 ? "on" : "", `SSVEP ${fr} Hz`);
      b.onclick = () => { stim = fr; [...bar.children].forEach(x => x.classList.remove("on")); b.classList.add("on"); };
      bar.appendChild(b);
    });
    const bands = [{ n: "δ delta", f: [1.5, 2.6], a: .9, col: "#7B5CFF" }, { n: en ? "θ theta" : "θ teta", f: [5.2, 6.4], a: .5, col: "#2F5BFF" }, { n: en ? "α alpha" : "α alfa", f: [10, 10], a: 1.15, col: "#FF5A1F" }, { n: "β beta", f: [18, 23], a: .45, col: "#12A06A" }];
    const bandSig = (b, s) => {
      const isStimBand = (stim === 10 && b.n[0] === "α") || (stim >= 15 && b.n[0] === "β");
      const amp = isStimBand ? 1.3 : b.a * (b.n[0] === "α" && stim !== 10 ? .45 : 1);
      const f0 = isStimBand ? stim : b.f[0], f1 = isStimBand ? stim : b.f[1];
      return amp * (Math.sin(2 * Math.PI * f0 * s) * .65 + Math.sin(2 * Math.PI * f1 * s + 1.3) * .35) * (isStimBand ? (.82 + .18 * Math.sin(s * .8)) : 1);
    };
    const noise = s => .18 * Math.sin(2 * Math.PI * 37 * s) + .12 * Math.sin(2 * Math.PI * 47.3 * s + 2);
    const stop = canvasLoop(layer, (c, w, h, t) => {
      const k = C(); c.clearRect(0, 0, w, h);
      const narrow = w < 600, lw = narrow ? w - 32 : w * .62, pad = 16, win = 2.5, topOff = 44;
      const rows = 5, rh = (narrow ? h * .58 : h - topOff - 16) / rows;
      for (let r = 0; r < rows; r++) {
        const y = topOff + r * rh, mid = y + rh / 2; grid(c, pad, y + 2, lw, rh - 6, 14);
        const b = r ? bands[r - 1] : null; c.strokeStyle = b ? b.col : k.ink; c.lineWidth = r ? 1.6 : 1.8; c.beginPath();
        for (let x = 0; x <= lw; x += 1.5) { const s = t - win + x / lw * win; const v = b ? bandSig(b, s) : bands.reduce((a, bb) => a + bandSig(bb, s), 0) + noise(s); const yy = mid - v * rh * (r ? .26 : .14); x ? c.lineTo(pad + x, yy) : c.moveTo(pad + x, yy); }
        c.stroke(); label(c, r ? b.n : (en ? "raw EEG (Oz)" : "EEG bruto (Oz)"), pad + 6, y + 15, r ? b.col : k.ink, 10.5);
      }
      // FFT
      const fx = narrow ? pad + 26 : lw + 54, fy = narrow ? topOff + h * .58 + 26 : topOff + 20, fw = w - fx - 16, fh = narrow ? h - fy - 28 : h - fy - 42;
      grid(c, fx, fy, fw, fh, 16); c.strokeStyle = k.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy + fh); c.lineTo(fx + fw, fy + fh); c.stroke();
      label(c, "FFT", fx + 6, fy - 8, k.ink, 11);
      const spec = fr => {
        const base = bands.reduce((a, b) => a + (b.a * .45) * (g(fr, b.f[0], .6) * .6 + g(fr, b.f[1], .6) * .4), 0);
        const ssvep = 1.25 * g(fr, stim, .48) + 0.35 * g(fr, stim * 2, .55);
        return (base + ssvep) * (1 + .07 * Math.sin(t * 3 + fr)) + .05 + .04 / (1 + fr * .2);
      };
      let peak = 0; c.beginPath();
      for (let fr = 0; fr <= 30; fr += .25) { const v = spec(fr), x = fx + fr / 30 * fw, y = fy + fh - Math.min(1.55, v) / 1.6 * fh * .95; fr ? c.lineTo(x, y) : c.moveTo(x, y); if (Math.abs(fr - stim) < 1.2 && v > peak) peak = v; }
      c.lineTo(fx + fw, fy + fh); c.lineTo(fx, fy + fh); c.closePath(); const gr = c.createLinearGradient(0, fy, 0, fy + fh); gr.addColorStop(0, "rgba(255,90,31,.35)"); gr.addColorStop(1, "rgba(255,90,31,.03)"); c.fillStyle = gr; c.fill(); c.strokeStyle = k.accent; c.lineWidth = 1.8; c.stroke();
      [0, 10, 20, 30].forEach(fr => { c.textAlign = "center"; label(c, fr + " Hz", fx + fr / 30 * fw, fy + fh + 14, k.ink3, 9.5, 400); });
      const px = fx + stim / 30 * fw, py = fy + fh - Math.min(1.55, peak) / 1.6 * fh * .95; c.fillStyle = k.ink; c.beginPath(); c.arc(px, py, 4, 0, 7); c.fill();
      c.textAlign = stim >= 20 ? "right" : "left"; label(c, (en ? "peak " : "pico ") + stim + " Hz", stim >= 20 ? px - 8 : px + 8, py - 6, k.ink, 10.5); c.textAlign = "left";
    });
    layer.appendChild(bar);
    return stop;
  };

  ANIM.evasao = (layer, p, ctx0) => {
    const en = ctx0.lang === "en";
    const sets = {
      ind: { n: en ? "Individual" : "Individuais", d: [[en ? "Lack of motivation with the program" : "Desmotivação com o curso", 68.89], [en ? "Switching program/university" : "Mudança de curso/faculdade", 57.78], [en ? "Little information about the program" : "Pouca informação sobre o curso", 44.44], [en ? "Choosing a career too early" : "Escolha precoce da profissão", 35.56]] },
      int: { n: en ? "Internal (university)" : "Internos (universidade)", d: [[en ? "Unclear curriculum (PPC)" : "Falta de clareza sobre o PPC", 17.78], [en ? "Lack of teaching training" : "Falta de formação pedagógica", 15.56], [en ? "Outdated curriculum" : "Currículo desatualizado", 11.11], [en ? "Curriculum changes" : "Mudanças no PPC", 11.11], [en ? "Student–teacher relationship" : "Relação aluno–professor", 8.89], [en ? "No institutional support programs" : "Falta de programas institucionais", 6.67]] }
    };
    const box = $("div", ""); box.style.cssText = "position:absolute;inset:0;padding:18px 22px;display:flex;flex-direction:column;gap:12px";
    const sw = $("div", "variants"); sw.style.cssText = "position:static;transform:none;flex-direction:row;flex-wrap:wrap;gap:6px";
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
    show("ind");
    return () => {};
  };

  ANIM.emgStrip = (host, ctx0) => {
    const en = ctx0 && ctx0.lang === "en";
    const wrap = $("div", "emg-strip");
    let flexing = false, flexLevel = 0;
    const btn = $("button", "emg-flex", en ? "Hold: flex muscle" : "Segurar: contrair músculo");
    const onDown = () => { flexing = true; btn.classList.add("on"); };
    const onUp = () => { flexing = false; btn.classList.remove("on"); };
    btn.addEventListener("pointerdown", onDown);
    btn.addEventListener("pointerup", onUp);
    btn.addEventListener("pointerleave", onUp);
    btn.addEventListener("pointercancel", onUp);
    host.appendChild(wrap);
    const title = en ? "EMG · trapezius (simulated)" : "EMG · trapézio (simulado)";
    const stop = canvasLoop(wrap, (c, w, h, t) => {
      flexLevel += ((flexing ? 1 : 0) - flexLevel) * 0.16;
      c.clearRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,255,255,.06)"; c.lineWidth = 1; c.beginPath();
      for (let gx = 0; gx < w; gx += 24) { c.moveTo(gx + .5, 0); c.lineTo(gx + .5, h); }
      c.moveTo(0, h * .58); c.lineTo(w, h * .58); c.stroke();
      c.strokeStyle = flexLevel > 0.35 ? "#FF5A1F" : "#12A06A"; c.lineWidth = flexLevel > 0.35 ? 1.9 : 1.6; c.beginPath();
      for (let x = 0; x < w; x += 1) {
        const s = t - (w - x) / w * 2.4;
        const autoBurst = .15 + .85 * Math.max(0, Math.sin(s * 1.6)) ** 3;
        const manualBurst = (x > w * .55 ? flexLevel * 1.55 : flexLevel * 0.5);
        const burst = Math.max(autoBurst, 0.2 + manualBurst);
        let v = 0; for (let i = 1; i < 6; i++) v += Math.sin(s * (90 + i * 37) + i * i) / i;
        const y = h * .58 - v * burst * h * .22; x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke(); label(c, w < 380 ? (en ? "EMG · trapezius" : "EMG · trapézio") : title, 10, 18, "#fff", w < 380 ? 9.5 : 10.5);
    });
    wrap.appendChild(btn);
    return stop;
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
    modes.forEach((m, i) => { const b = $("button", "", ctx.t(m.label)); b.onclick = () => show(i); bar.appendChild(b); });
    layer.append(host, bar); show(0);
    return () => { stop && stop(); };
  };

  S.gallery = (layer, p, ctx) => {
    const hasEmg = p.stage.overlay === "emg";
    const host = hasEmg ? $("div", "gallery-emg") : layer;
    const media = hasEmg ? $("div", "gallery-media") : layer;
    if (hasEmg) { host.appendChild(media); layer.appendChild(host); }
    const imgs = p.stage.images, box = $("div", "fit slides" + (p.stage.spin ? " spin" : ""));
    imgs.forEach((src, i) => { const im = $("img"); im.src = src; im.alt = ctx.t(p.title); im.loading = "lazy"; if (!i) im.className = "on"; im.onclick = () => ctx.zoom(src); box.appendChild(im); });
    media.appendChild(box);
    let i = 0, dots;
    if (imgs.length > 1) {
      dots = $("div", "dots"); imgs.forEach((_, j) => { const b = $("button"); b.onclick = () => go(j); dots.appendChild(b); }); media.appendChild(dots);
      const go = j => { i = (j + imgs.length) % imgs.length; [...box.children].forEach((e, k) => e.classList.toggle("on", k === i)); [...dots.children].forEach((e, k) => e.classList.toggle("on", k === i)); };
      const prev = $("button", "snav prev", '<svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg>');
      const next = $("button", "snav next", '<svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg>');
      prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1);
      let sx = 0;
      media.addEventListener("pointerdown", e => { sx = e.clientX; });
      media.addEventListener("pointerup", e => { if (!sx) return; const dx = e.clientX - sx; sx = 0; if (Math.abs(dx) > 45) go(dx < 0 ? i + 1 : i - 1); });
      media.append(prev, next);
      go(0);
    }
    const stop = hasEmg ? ANIM.emgStrip(host, ctx) : null;
    return () => { stop && stop(); };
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
    let i = 0; const dots = $("div", "dots"); slides.forEach((_, j) => { const b = $("button"); b.onclick = () => go(j); dots.appendChild(b); });
    const go = j => { i = (j + slides.length) % slides.length; els.forEach((g2, k) => g2.forEach((d, m) => { d.classList.toggle("off", k !== i); d.style.transform = k === i ? `rotateY(${g2.length > 1 ? (m ? -8 : 8) : 0}deg)` : ""; })); [...dots.children].forEach((e, k) => e.classList.toggle("on", k === i)); };
    if (slides.length > 1) {
      const prev = $("button", "snav prev", '<svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg>');
      const next = $("button", "snav next", '<svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg>');
      prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1);
      let sx = 0;
      box.addEventListener("pointerdown", e => { sx = e.clientX; });
      box.addEventListener("pointerup", e => { if (!sx) return; const dx = e.clientX - sx; sx = 0; if (Math.abs(dx) > 45) go(dx < 0 ? i + 1 : i - 1); });
      layer.append(dots, prev, next);
    }
    go(0);
    return () => {};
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
    let optIdx = 1, t1 = opts[optIdx], t2 = opts[optIdx], active = 1, running = false, ended = false, sound = true, ac = null;
    const beep = (freq, dur) => {
      if (!sound) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        const o = ac.createOscillator(), gn = ac.createGain();
        o.type = "triangle"; o.frequency.value = freq;
        gn.gain.setValueAtTime(0.06, ac.currentTime);
        gn.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
        o.connect(gn); gn.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
      } catch (e) {}
    };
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
          <button type="button" data-act="reset">${en ? "Reset" : "Reset"}</button>
          <button type="button" data-act="sound"></button>
        </div>
      </div>`);
    layer.appendChild(box);
    const p1 = box.querySelector('[data-p="1"]'), p2 = box.querySelector('[data-p="2"]');
    const o1 = box.querySelector('[data-t="1"]'), o2 = box.querySelector('[data-t="2"]');
    const stEl = box.querySelector(".oled-st"), uartEl = box.querySelector(".oled-uart");
    const btnT = box.querySelector('[data-act="toggle"]'), btnC = box.querySelector('[data-act="cfg"]'), btnR = box.querySelector('[data-act="reset"]'), btnS = box.querySelector('[data-act="sound"]');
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
      btnC.textContent = `${en ? "Time" : "Tempo"}: ${opts[optIdx] / 60}m`;
      btnS.textContent = sound ? (en ? "Buzzer: ON" : "Som: ON") : (en ? "Buzzer: OFF" : "Som: OFF");
    };
    p1.onclick = () => { if (ended) return; active = 2; running = true; beep(660, 0.05); draw(); };
    p2.onclick = () => { if (ended) return; active = 1; running = true; beep(520, 0.05); draw(); };
    btnT.onclick = () => { if (ended) return; running = !running; beep(440, 0.04); draw(); };
    btnC.onclick = () => { optIdx = (optIdx + 1) % opts.length; t1 = t2 = opts[optIdx]; active = 1; running = false; ended = false; beep(740, 0.04); draw(); };
    btnR.onclick = () => { t1 = t2 = opts[optIdx]; active = 1; running = false; ended = false; beep(360, 0.06); draw(); };
    btnS.onclick = () => { sound = !sound; if (sound) beep(620, 0.05); draw(); };
    draw();
    const iv = setInterval(() => {
      if (!running || ended) return;
      if (active === 1) { t1 = Math.max(0, t1 - 1); if (t1 === 0) { ended = true; running = false; beep(240, 0.45); } }
      else { t2 = Math.max(0, t2 - 1); if (t2 === 0) { ended = true; running = false; beep(240, 0.45); } }
      draw();
    }, 1000);
    return () => { clearInterval(iv); if (ac) try { ac.close(); } catch (e) {} };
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
