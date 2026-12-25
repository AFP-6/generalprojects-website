/* GENERAL PROJECTS – Website-Skript (alle Sprachen) */
const ENDPOINT = "https://script.google.com/macros/s/AKfycbwaLLo84kj__o6ToHhXOdzsEEsWiecakW5ABiCNrK2rup0wkaZN4-ValvREoEW5UuiQHw/exec";
const PREVIEW = false; // nur in der Claude-Vorschau true
// Telefonische Erreichbarkeit (Wochentag 1 = Mo … 7 = So). Gesetzliche Feiertage in Rheinland-Pfalz werden automatisch berücksichtigt.
const HOURS = { 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [9, 18] };
{
  const root = document.documentElement, G = window.GP || { t: {} }, T = G.t;
  const store = {
    get(k) { try { const v = localStorage.getItem(k); if (v !== null) return v; } catch (_) {} try { return JSON.parse(window.name || "{}")[k] || null; } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} let o = {}; try { o = JSON.parse(window.name || "{}") || {}; } catch (_) {} o[k] = v; try { window.name = JSON.stringify(o); } catch (_) {} },
    del(k) { try { localStorage.removeItem(k); } catch (_) {} let o = {}; try { o = JSON.parse(window.name || "{}") || {}; } catch (_) {} delete o[k]; try { window.name = JSON.stringify(o); } catch (_) {} }
  };
  document.querySelectorAll(".yr").forEach(s => s.textContent = new Date().getFullYear());

  /* Auf-/Zuklappmenüs (Menü, Sprache) */
  const dds = [...document.querySelectorAll(".dd")];
  const closeAll = except => dds.forEach(d => { if (d !== except) { d.classList.remove("open"); d.querySelector("button").setAttribute("aria-expanded", "false"); } });
  dds.forEach(d => {
    const b = d.querySelector("button");
    b.addEventListener("click", e => { e.stopPropagation(); const o = !d.classList.contains("open"); closeAll(d); d.classList.toggle("open", o); b.setAttribute("aria-expanded", o); });
  });
  document.addEventListener("click", e => { if (!e.target.closest(".dd") || e.target.classList.contains("mdd")) closeAll(); });
  document.querySelectorAll(".mclose").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); closeAll(); }));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });

  /* Sprache merken */
  document.querySelectorAll("[data-lang]").forEach(a => a.addEventListener("click", () => store.set("gp-lang", a.dataset.lang)));

  /* Darstellung: automatisch → hell → dunkel, bleibt auf allen Seiten erhalten */
  const tb = document.querySelector(".theme");
  const lab = { auto: T.theme_auto, light: T.theme_light, dark: T.theme_dark };
  let mode = store.get("gp-theme"); if (mode !== "light" && mode !== "dark") mode = "auto";
  const apply = m => {
    if (m === "auto") delete root.dataset.gpTheme; else root.dataset.gpTheme = m;
    if (tb) { tb.dataset.mode = m; const l = (T.theme || "") + ": " + (lab[m] || m); tb.setAttribute("aria-label", l); tb.title = l; }
  };
  apply(mode);
  if (tb) tb.addEventListener("click", () => { mode = { auto: "light", light: "dark", dark: "auto" }[mode]; if (mode === "auto") store.del("gp-theme"); else store.set("gp-theme", mode); apply(mode); });

  /* Telefonische Erreichbarkeit nach Uhrzeit in Worms, inkl. Feiertage RLP */
  const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return Date.UTC(y, mo - 1, da); };
  const holiday = (y, mo, d) => {
    const key = (mo) * 100 + d; if ([101, 501, 1003, 1101, 1225, 1226].includes(key)) return true;
    const diff = Math.round((Date.UTC(y, mo - 1, d) - easter(y)) / 864e5); return [-2, 1, 39, 50, 60].includes(diff);
  };
  const nowBerlin = () => {
    const p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(x => p[x.type] = x.value);
    return { y: +p.year, mo: +p.month, d: +p.day, wd: { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday], h: +p.hour + (+p.minute) / 60 };
  };
  const fill = (s, o) => String(s || "").replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const statusText = () => {
    const n = nowBerlin(), base = Date.UTC(n.y, n.mo - 1, n.d);
    for (let i = 0; i < 14; i++) {
      const dt = new Date(base + i * 864e5), y = dt.getUTCFullYear(), mo = dt.getUTCMonth() + 1, d = dt.getUTCDate(), wd = ((n.wd - 1 + i) % 7) + 1, z = HOURS[wd];
      if (!z || holiday(y, mo, d)) continue;
      if (i === 0 && n.h >= z[0] && n.h < z[1]) return [true, fill(T.st_open, { h: z[1] })];
      if (i === 0 && n.h >= z[1]) continue;
      const when = i === 0 ? T.st_today : i === 1 ? T.st_tomorrow : (T.days || [])[wd - 1];
      return [false, fill(T.st_next, { when, h: z[0] }).split(" · ")[0]];
    }
    return [false, T.st_any];
  };
  const paint = () => { const [on, txt] = statusText(); document.querySelectorAll("[data-status]").forEach(el => { el.textContent = txt; el.classList.toggle("on", on); }); };
  paint(); setInterval(paint, 60000);

  /* Kopfzeile beim Scrollen leicht transparent */
  const top = document.querySelector(".top");
  if (top) { const onS = () => top.classList.toggle("scrolled", scrollY > 8); onS(); addEventListener("scroll", onS, { passive: true }); }

  /* Dezente Einblendung – bei jedem Hinein-Scrollen, in beide Richtungen */
  const rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); e.target.classList.remove("above"); }
      else { e.target.classList.remove("in"); e.target.classList.toggle("above", e.boundingClientRect.top < 0); }
    }), { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add("in"));

  /* Pinselhaus-Intro auf der Startseite – bei jedem Aufruf, Klick überspringt */
  const qw = document.querySelector(".qwrap"), intro = qw && qw.querySelector(".intro");
  if (intro) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) intro.remove();
    else {
      let done = false;
      const root = document.documentElement, mobile = matchMedia("(max-width: 760px)").matches;
      let seen = /(^|;)gp-splash(;|$)/.test(window.name || "");
      try { if (document.referrer && new URL(document.referrer).origin === location.origin) seen = true; } catch (_) {}
      try { if (sessionStorage.getItem("gp-splash") === "1") seen = true; sessionStorage.setItem("gp-splash", "1"); } catch (_) {}
      try { if (!seen) window.name = (window.name ? window.name + ";" : "") + "gp-splash"; } catch (_) {}
      const mode = mobile ? (seen ? "mini" : "splash") : "";
      if (mode) {
        const hd = document.querySelector(".hd, header");
        root.style.setProperty("--hh", (hd ? Math.round(hd.getBoundingClientRect().bottom) : 64) + "px");
        root.classList.add(mode); window.scrollTo(0, 0);
        if (mode === "mini") root.style.setProperty("--ih", Math.round(Math.min(260, Math.max(200, innerHeight * 0.3))) + "px");
      }
      const finish = () => {
        if (done) return; done = true;
        if (mode === "mini") {
          root.classList.add("mini-go"); qw.classList.add("intro-done"); qw.classList.remove("intro-on");
          intro.style.transition = "opacity .4s"; intro.style.opacity = "0";
          setTimeout(() => { intro.remove(); root.classList.remove("mini", "mini-go"); }, 900);
          return;
        }
        qw.classList.add("intro-done"); qw.classList.remove("intro-on"); intro.style.transition = "opacity .45s"; intro.style.opacity = "0"; setTimeout(() => { intro.remove(); if (mode) root.classList.remove(mode); }, 480); };
      qw.classList.add("intro-on");
      const start = () => { if (intro.classList.contains("play")) return; requestAnimationFrame(() => requestAnimationFrame(() => { intro.classList.add("play"); setTimeout(finish, mode === "splash" ? 3800 : mode === "mini" ? 2750 : 3150); })); };
      intro.addEventListener("click", finish);
      if (mode === "splash" && document.readyState !== "complete") { addEventListener("load", start, { once: true }); setTimeout(start, 1500); } else start();
    }
  }

  /* Ablauf: Maßkette füllt sich beim Scrollen (Layout-Werte, unabhängig von Animationen) */
  document.querySelectorAll("ol.tl").forEach(tl => {
    const items = [...tl.children];
    let cs = [], raf = 0;
    const measure = () => {
      cs = items.map(li => { const n = li.querySelector(".n"); return li.offsetTop + (n ? n.offsetTop + n.offsetHeight / 2 : 0); });
      tl.style.setProperty("--tl-a", cs[0] + "px");
      tl.style.setProperty("--tl-len", (cs[cs.length - 1] - cs[0]) + "px");
    };
    const upd = () => {
      raf = 0;
      const mid = innerHeight * 0.6 - tl.getBoundingClientRect().top;
      const fill = Math.max(0, Math.min(cs[cs.length - 1] - cs[0], mid - cs[0]));
      tl.style.setProperty("--tl-fill", fill.toFixed(1) + "px");
      items.forEach((li, k) => li.classList.toggle("on", mid >= cs[k] - 2));
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(upd); };
    measure(); upd();
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", () => { measure(); req(); });
    addEventListener("load", () => { measure(); req(); });
  });

  /* Fotos im Hintergrund: erst zeigen, wenn geladen */
  document.documentElement.classList.add("js");
  document.querySelectorAll(".phbg").forEach(el => {
    const m = /url\(["']?([^"')]+)/.exec(el.style.backgroundImage || ""); if (!m) return el.classList.add("ld");
    const im = new Image(); im.onload = im.onerror = () => el.classList.add("ld"); im.src = m[1];
    if (im.complete) el.classList.add("ld");
  });

  /* Kontakt-Knopf: antippen öffnet, ziehen verschiebt */
  const fab = document.querySelector(".fab");
  if (fab) {
    const btn = fab.querySelector(".fab-btn"), panel = fab.querySelector(".fab-panel");
    let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false, down = false, moved = false;
    const place = (x, y) => {
      const w = btn.offsetWidth, h = btn.offsetHeight;
      x = Math.max(8, Math.min(innerWidth - w - 8, x)); y = Math.max(70, Math.min(innerHeight - h - 8, y));
      fab.style.setProperty("--fx", x + "px"); fab.style.setProperty("--fy", y + "px"); fab.classList.add("moved");
      const left = x + w / 2 < innerWidth / 2, up = y + h / 2 > innerHeight / 2;
      const pw = Math.min(320, innerWidth - 32); panel.style.left = left ? Math.min(x, innerWidth - pw - 16) + "px" : "auto"; panel.style.right = left ? "auto" : (innerWidth - x - w) + "px";
      panel.style.top = up ? "auto" : (y + h + 12) + "px"; panel.style.bottom = up ? (innerHeight - y + 12) + "px" : "auto";
      return [x, y];
    };
    try { const p = JSON.parse(sessionStorage.getItem("gp-fab") || "null"); if (p) place(p[0] * innerWidth, p[1] * innerHeight); } catch (_) {}
    btn.addEventListener("pointerdown", e => { down = true; dragging = false; moved = false; sx = e.clientX; sy = e.clientY; const r = btn.getBoundingClientRect(); ox = r.left; oy = r.top; });
    addEventListener("pointermove", e => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!dragging && Math.hypot(dx, dy) > 8) { dragging = true; fab.classList.add("drag"); try { btn.setPointerCapture(e.pointerId); } catch (_) {} }
      if (dragging) { e.preventDefault(); place(ox + dx, oy + dy); moved = true; }
    }, { passive: false });
    const up = () => {
      if (!down) return; down = false; fab.classList.remove("drag");
      if (dragging) { const r = btn.getBoundingClientRect(); try { sessionStorage.setItem("gp-fab", JSON.stringify([r.left / innerWidth, r.top / innerHeight])); } catch (_) {} }
    };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    btn.addEventListener("click", e => { if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; dragging = false; } }, true);
  }

  /* Formulare */
  /* Dateien in voller Qualität übernehmen. Nur sehr große Bilder (über 12 MB) oder wenn die
     Gesamtgröße zu groß würde, werden behutsam verkleinert (max. 4000 px, hohe Qualität). */
  const ONE = 12 * 1024 * 1024, TOTAL = 30 * 1024 * 1024;
  /* Warte-Fenster (v23.1): Ladekreis + beruhigender Hinweis beim Absenden, bis Google den Empfang bestätigt.
     Bewusst ohne Prozentbalken: Das Formularskript v6 empfängt alles in einem Stück, echter Fortschritt ist nicht messbar. */
  const uplGuard = e => { e.preventDefault(); e.returnValue = ""; return ""; };
  const upl = (() => {
    let el, slow, timer = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const build = () => {
      el = document.createElement("div"); el.className = "upl upl-wait"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-busy", "true"); el.hidden = true;
      el.innerHTML = '<div class="upl-box"><div class="upl-ic" aria-hidden="true"><span></span></div><h3></h3><p class="upl-hint"></p><p class="upl-slow" aria-live="polite"></p></div>';
      el.querySelector("h3").textContent = T.up_title || T.m_sending;
      el.querySelector(".upl-hint").textContent = T.up_wait || T.up_hint || "";
      slow = el.querySelector(".upl-slow");
      document.body.appendChild(el);
    };
    return {
      open(bytes) {
        if (!el) build();
        slow.textContent = ""; clearTimeout(timer);
        // Hinweis bei langer Dauer: etwa doppelt so lange wie üblich (2,5 s + 4,4 s je MB), frühestens nach 20 s
        timer = setTimeout(() => { slow.textContent = T.up_slow || ""; }, Math.max(20000, 2 * (2500 + bytes / 1048576 * 4400)));
        document.documentElement.classList.add("upl-lock"); el.hidden = false;
        requestAnimationFrame(() => el.classList.add("on"));
      },
      async finish() { clearTimeout(timer); await sleep(250); this.close(); },
      close() { if (!el) return; clearTimeout(timer); el.classList.remove("on"); document.documentElement.classList.remove("upl-lock"); setTimeout(() => { if (!el.classList.contains("on")) el.hidden = true; }, 260); }
    };
  })();
  const asData = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res({ name: f.name, type: f.type || "application/octet-stream", data: r.result }); r.onerror = rej; r.readAsDataURL(f); });
  const scale = (f, max, q) => new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res({ name: f.name.replace(/\.[^.]+$/, "") + ".jpg", type: "image/jpeg", data: c.toDataURL("image/jpeg", q) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); };
    img.src = url;
  });
  /* Dateiname mit Unterlagenart voran, höchstens 58 Zeichen, Endung bleibt erhalten */
  const docName = (art, name) => { const m = /(\.[A-Za-z0-9]{1,5})$/.exec(name || ""), ext = m ? m[1] : "", stem = String(name || "datei").slice(0, ext ? -ext.length : undefined); return (art + "_" + stem).slice(0, 58 - ext.length) + ext; };
  const size = list => list.reduce((n, x) => n + x.data.length * 0.75, 0);
  const take = async (f, list, optimize) => {
    const isImg = /^image\//.test(f.type), room = TOTAL - size(list);
    /* v23.1: JPEG-Fotos > 1,5 MB behutsam optimieren (max. 4000 px, Qualität 0,92), nur bei mindestens 25 % Ersparnis –
       spart Upload-Zeit, ohne sichtbaren Qualitätsverlust. PDFs und kleine Bilder bleiben unverändert. */
    if (optimize && f.type === "image/jpeg" && f.size > 1.5 * 1024 * 1024) {
      try { const r = await scale(f, 4000, 0.92); if (r.data.length * 0.75 <= Math.min(ONE, room) && r.data.length * 0.75 <= f.size * 0.75) return r; } catch (_) {}
    }
    if (f.size <= ONE && f.size <= room) return asData(f);
    if (!isImg) throw 0;
    for (const [m, q] of [[4000, 0.92], [3000, 0.9], [2200, 0.88]]) { const r = await scale(f, m, q); if (r.data.length * 0.75 <= Math.min(ONE, room)) return r; }
    throw 0;
  };

  // v24: Mehrfachauswahl als Aufklappliste (Leistungen / Gewerke) mit Auswahl-Pillen
  document.querySelectorAll(".kz-dd").forEach(dd => {
    const b = dd.querySelector(".kz-dd-btn"), p = dd.querySelector(".kz-pills"), lab = b.querySelector(".kz-ph"), ph = lab.textContent;
    const tog = o => { dd.classList.toggle("open", o); b.setAttribute("aria-expanded", dd.classList.contains("open")); };
    b.addEventListener("click", () => tog());
    dd.querySelector(".kz-dd-done button").addEventListener("click", () => { tog(false); b.focus(); });
    document.addEventListener("click", e => { if (!dd.contains(e.target)) tog(false); });
    dd.addEventListener("keydown", e => { if (e.key === "Escape") { tog(false); b.focus(); } });
    const up = () => {
      const c = [...dd.querySelectorAll("input[type=checkbox]:checked")]; p.innerHTML = "";
      c.forEach(i => { const name = i.nextElementSibling.textContent.replace(/\u00ad/g, ""), x = document.createElement("button");
        x.type = "button"; x.setAttribute("aria-label", (T.dd_rm || "{x} ×").replace("{x}", name)); x.textContent = name + " ×"; x.onclick = () => i.click(); p.appendChild(x); });
      lab.textContent = c.length ? (c.length === 1 ? (T.dd_n1 || "1") : (T.dd_n || "{n}").replace("{n}", c.length)) : ph; b.classList.toggle("has", c.length > 0);
    };
    dd.addEventListener("change", up); dd.upd = up; up();
    const f = dd.closest("form"); if (f) f.addEventListener("reset", () => setTimeout(up, 0));
  });
  // v24.1: Kopfzeilenhöhe für die Hero-Höhe; Hinweis „Mehr entdecken“ ausblenden, sobald gescrollt wird
  {
    const hd = document.querySelector("header"), rt = document.documentElement;
    const setH = () => { if (hd) rt.style.setProperty("--hh", hd.offsetHeight + "px"); };
    setH(); addEventListener("resize", setH, { passive: true });
    // Hinweis nur, wenn der Hero genau in den Bildschirm passt (sonst zeigt der angeschnittene Inhalt selbst, dass es weitergeht)
    const hero = document.querySelector(".hero.kz-full");
    const fit = () => { if (!hero) return; const b = hero.getBoundingClientRect().bottom + scrollY; rt.classList.toggle("kz-cueon", b <= innerHeight + 2); };
    fit(); addEventListener("resize", fit, { passive: true }); addEventListener("load", fit);
    if (hero && "ResizeObserver" in window) new ResizeObserver(fit).observe(hero);
    // v24.2: „Mehr entdecken“ scrollt sanft animiert (ca. 0,9 s, weich beschleunigt und abgebremst)
    const cue = document.querySelector(".kz-cue");
    if (cue) cue.addEventListener("click", e => {
      const t = document.getElementById("mehr"); if (!t) return;
      e.preventDefault();
      const y0 = scrollY, y1 = Math.max(0, t.getBoundingClientRect().top + scrollY - (hd ? hd.offsetHeight : 0)), d = y1 - y0;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(d) < 4) { scrollTo(0, y1); return; }
      const dur = Math.min(1100, Math.max(700, Math.abs(d) * 1.1)), t0 = performance.now();
      const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      let stop = false; const cancel = () => { stop = true; };
      addEventListener("wheel", cancel, { passive: true, once: true }); addEventListener("touchstart", cancel, { passive: true, once: true });
      const step = now => { if (stop) return; const p = Math.min(1, (now - t0) / dur); scrollTo(0, y0 + d * ease(p)); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    const sc = () => rt.classList.toggle("kz-scrolled", scrollY > 40);
    sc(); addEventListener("scroll", sc, { passive: true });
  }
  // v24: Animationen starten, sobald sichtbar (.kz-replay: bei jedem erneuten Hineinscrollen)
  {
    const els = document.querySelectorAll(".kz-next,.kz-map,.kz-play");
    if (!("IntersectionObserver" in window)) els.forEach(e => e.classList.add("play"));
    else if (els.length) {
      const io = new IntersectionObserver(es => es.forEach(e => { const el = e.target, re = el.classList.contains("kz-replay");
        if (e.intersectionRatio >= .3) { el.classList.add("play"); if (!re) io.unobserve(el); } else if (re && e.intersectionRatio === 0) el.classList.remove("play"); }), { threshold: [0, .3] });
      els.forEach(e => io.observe(e));
      setTimeout(() => els.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add("play"); }), 400);
    }
  }
  document.querySelectorAll("form[data-type]").forEach(form => {
    /* Ein Upload-Feld je Unterlagenart (data-art); data-need = Pflicht */
    const ups = [...form.querySelectorAll("[data-files]")].map(input => ({ input, files: [], drop: input.closest(".drop"), f: input.closest(".f"),
            thumbs: input.closest(".f").querySelector(".thumbs"), max: +(input.dataset.max || 8), art: input.dataset.art || "", need: input.hasAttribute("data-need") })),
          allFiles = () => ups.flatMap(u => u.files), msg = form.querySelector(".msg"), send = form.querySelector("[type=submit]"), sendLabel = send.textContent;
    const show = (k, t) => { msg.className = "msg " + k; msg.textContent = t; };
    try {
      const pre = new URLSearchParams(location.search).get("leistung") || location.hash.slice(1);
      if (pre) form.querySelectorAll("input[name=leistung]").forEach(c => { if (c.dataset.slug === pre) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); } });
    } catch (_) {}
    const draw = u => {
      if (!u.thumbs) return; u.thumbs.innerHTML = "";
      u.files.forEach((f, i) => {
        const fig = document.createElement("figure"), b = document.createElement("button");
        if (f.type.startsWith("image/")) { const im = document.createElement("img"); im.src = f.data; im.alt = f.name; fig.append(im); }
        else fig.append(document.createTextNode("PDF " + f.name.slice(0, 18)));
        b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", T.m_remove || "×");
        b.addEventListener("click", () => { u.files.splice(i, 1); draw(u); });
        fig.append(b); u.thumbs.append(fig);
      });
    };
    let adding = Promise.resolve();
    const add = (u, list) => (adding = adding.then(() => addNow(u, list)).catch(() => {}));
    const addNow = async (u, list) => {
      for (const f of list) {
        if (u.files.length >= u.max) { show("err", fill(T.m_max, { n: u.max })); break; }
        try {
          if (f.type.startsWith("image/") || (f.type === "application/pdf" && u.input.accept.includes("pdf"))) u.files.push(await take(f, allFiles(), form.dataset.type === "kunde"));
          else throw 0;
        } catch (_) { show("err", fill(T.m_file, { f: f.name })); }
      }
      draw(u); if (u.files.length) u.f.classList.remove("invalid");
    };
    ups.forEach(u => {
      const { input, drop } = u;
      input.addEventListener("change", () => { add(u, [...input.files]); input.value = ""; });
      ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
      ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
      drop.addEventListener("drop", e => add(u, [...e.dataTransfer.files]));
    });
    /* Pflichtfelder: Hinweis direkt am Feld */
    const errFor = f => { let e = f.querySelector(":scope > .ferr"); if (!e) { e = document.createElement("span"); e.className = "ferr"; f.append(e); } return e; };
    const mark = (f, txt) => { f.classList.add("invalid"); errFor(f).textContent = txt; };
    const unmark = f => f && f.classList.remove("invalid");
    form.addEventListener("input", e => unmark(e.target.closest(".f, .check")));
    form.addEventListener("change", e => unmark(e.target.closest(".f, .check")));
    /* Bestätigung: Zusammenfassung aller Angaben (in der Sprache der Seite) */
    /* Sonstiges Gewerk: Textfeld erscheint beim Anhaken und ist dann Pflicht */
    const other = form.querySelector("#pf-other, #kf-other"), otherBox = form.querySelector('input[name="gewerke"][value="Sonstiges Gewerk"], input[name="leistung"][value="Sonstiges"]');
    const isOther = v => v === "Sonstiges Gewerk" || v === "Sonstiges";
    if (other && otherBox) {
      const sync = () => { other.required = otherBox.checked; other.tabIndex = otherBox.checked ? 0 : -1; };
      otherBox.addEventListener("change", sync); sync();
    }
    /* Andere Rechtsform: Zusatzfeld erscheint nur bei dieser Auswahl und ist dann Pflicht */
    const rf = form.querySelector("#p-form"), rfBox = form.querySelector("#p-form-x"), rfTxt = form.querySelector("#p-form-other");
    const rfOther = () => !!rf && rf.value.startsWith("Andere");
    if (rf && rfBox && rfTxt) {
      const sync = () => { const on = rfOther(); rfBox.hidden = !on; rfTxt.required = on; if (!on) rfTxt.value = ""; };
      rf.addEventListener("change", sync); form.addEventListener("reset", () => setTimeout(sync)); sync();
    }
    /* Meisterbrief: Feld erscheint nur bei „Meisterbetrieb = Ja“ und ist dann Pflicht */
    const mst = form.querySelector("#p-meister"), mb = ups.find(u => u.f.id === "p-mb");
    if (mst && mb) {
      const sync = () => { const on = mst.value === "Ja"; mb.f.hidden = !on; if (!on) { mb.f.classList.remove("invalid"); adding = adding.then(() => { if (mst.value !== "Ja") { mb.files.length = 0; draw(mb); } }); } };
      mst.addEventListener("change", sync); form.addEventListener("reset", () => setTimeout(sync)); sync();
    }
    const fail = form.querySelector(".failbox"), grid = form.closest(".kgrid"), done = grid && grid.querySelector(".done");
    const lbl = f => { const l = f.querySelector(":scope > label, :scope > .lbl"); return l ? l.textContent.replace("*", "").replace(/\s+/g, " ").trim() : ""; };
    const summary = () => {
      const rows = [];
      form.querySelectorAll(".f").forEach(f => {
        const l = lbl(f); if (!l) return; let v = "";
        if (f.querySelector("[data-files]")) { const n = ups.find(u => u.f === f).files.length; v = n ? String(n) : ""; }
        else if (f.querySelector(".chips")) { v = [...f.querySelectorAll(".chips input:checked")].map(i => i.nextElementSibling.textContent.replace(/\u00ad/g, "").trim() + (isOther(i.value) && other && other.value.trim() ? ": " + other.value.trim() : "")).join(", "); }
        else if (f.querySelector("select")) { const x = f.querySelector("select"); v = x.selectedIndex >= 0 && x.value ? x.options[x.selectedIndex].text : ""; }
        else if (f.querySelector("input[type=checkbox]")) v = f.querySelector("input[type=checkbox]").checked ? "✓" : "";
        else { const x = f.querySelector("input, textarea"); v = x ? x.value.trim() : ""; }
        if (v) rows.push([l, v.length > 600 ? v.slice(0, 600) + " …" : v]);
      });
      return rows;
    };
    const doneView = (rows, mail, preview) => {
      if (!done) return show("ok", form.dataset.type === "kunde" ? T.m_ok_kunde : T.m_ok_partner);
      const note = done.querySelector("[data-mailnote]"), b = document.createElement("b"), sm = document.createElement("small");
      b.className = "done-addr"; b.textContent = mail || ""; b.dir = "ltr";
      sm.textContent = T.done_spam + (preview ? " – " + T.m_preview : "");
      note.replaceChildren(document.createTextNode(T.done_to), b, sm);
      grid.classList.add("sent"); done.hidden = false;
      const y = done.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); done.focus({ preventScroll: true });
    };
    // iPhone-Autofill setzt teils die Mobilnummer ohne führende 0 ein („177 …“) – deutsche Mobilnummer dann mit 0 ergänzen.
    const telNorm = v => { v = String(v || "").trim(); const n = v.replace(/\D/g, ""); return /^1[5-7]\d/.test(v) && /^[\d ()\/-]{9,16}$/.test(v) && n.length >= 10 && n.length <= 11 ? "0" + v : v; };
    const telIn = form.querySelector('input[type="tel"]');
    if (telIn) telIn.addEventListener("change", () => { const v = telNorm(telIn.value); if (v !== telIn.value) telIn.value = v; });
    form.addEventListener("submit", async ev => {
      ev.preventDefault(); if (fail) fail.hidden = true;
      if (send.disabled) return;
      send.disabled = true; await adding; send.disabled = false; // erst senden, wenn alle Fotos fertig vorbereitet sind
      if (telIn) telIn.value = telNorm(telIn.value);
      const fd = new FormData(form), type = form.dataset.type, bad = [];
      form.querySelectorAll(".invalid").forEach(unmark);
      form.querySelectorAll("[required]").forEach(inp => {
        if (inp.type === "checkbox") { if (!inp.checked) { const c = inp.closest(".check"); c.classList.add("invalid"); bad.push(c); } return; }
        const f = inp.closest(".f"); const v = String(inp.value || "").trim();
        if (!v) { mark(f, T.req_field); bad.push(f); }
        else if (inp.type === "number" && !(Number.isInteger(+v) && +v >= 1 && +v <= +(inp.max || 9999))) { mark(f, T.req_field); bad.push(f); }
        else if (inp.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { mark(f, T.m_email); bad.push(f); }
      });
      form.querySelectorAll("[data-req]").forEach(g => { if (!g.querySelector("input:checked")) { const f = g.closest(".f"); mark(f, T.req_choice); bad.push(f); } });
      ups.forEach(u => { if (u.need && !u.f.hidden && !u.files.length) { mark(u.f, T.req_file); bad.push(u.f); } });   // Pflicht-Unterlagen
      if (bad.length) {
        bad.sort((a, b) => a.compareDocumentPosition(b) & 2 ? 1 : -1);
        const names = bad.map(f => { const l = f.querySelector(":scope > label, :scope > .lbl"); return l ? l.textContent.replace("*", "").trim() : ""; }).filter(Boolean);
        show("err", names.length ? T.m_missing + names.join(", ") + "." : T.m_consent);
        bad[0].scrollIntoView({ behavior: "smooth", block: "center" });
        const fo = bad[0].querySelector("input:not([type=hidden]), select, textarea"); if (fo) setTimeout(() => fo.focus({ preventScroll: true }), 350);
        return;
      }
      const multi = type === "kunde" ? "leistung" : "gewerke";
      if (fd.get("website")) return;
      const data = { typ: type, sprache: G.lang || "de", seite: location.href, dateien: ups.flatMap(u => u.files.map(x => u.art ? { name: docName(u.art, x.name), type: x.type, data: x.data, art: u.art } : x)) };
      for (const [k, v] of fd.entries()) if (!["dsgvo", "website", "leistung", "gewerke", "gewerk_sonstiges", "leistung_sonstiges", "rechtsform_sonstiges"].includes(k)) data[k] = typeof v === "string" && ["vorname", "nachname"].includes(k) ? v.trim() : v;
      if (type !== "kunde") { data.name = (data.vorname + " " + data.nachname).trim(); if (rfOther()) data.rechtsform = "Andere: " + String(fd.get("rechtsform_sonstiges") || "").trim(); }
      const otherTxt = String(fd.get("gewerk_sonstiges") || fd.get("leistung_sonstiges") || "").trim();
      data[multi === "leistung" ? "leistungen" : "gewerke"] = fd.getAll(multi).map(v => isOther(v) && otherTxt ? v + ": " + otherTxt : v).join(", ");
      data.rueckruf = fd.get("rueckruf") ? "ja" : "nein";
      if (type !== "kunde") data.gebiet = fd.get("base") + " · " + fd.get("radius");
      const rows = summary(); data.zusammenfassung = rows;
      const failNow = () => { msg.className = "msg"; fail.hidden = false; fail.scrollIntoView({ behavior: "smooth", block: "center" }); };
      if (PREVIEW) { if (String(fd.get("name") || fd.get("nachname") || "").trim().toLowerCase() === "test-fehler") return failNow(); return doneView(rows, data.email, true); }
      send.disabled = true; send.textContent = T.m_sending;
      const body = JSON.stringify(data);
      upl.open(body.length);
      window.addEventListener("beforeunload", uplGuard);
      let ok = false;
      try {
        const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
        const j = await r.json(); if (!j.ok) throw new Error(j.error);
        ok = true;
      } catch (_) {}
      window.removeEventListener("beforeunload", uplGuard);
      try { if (ok) await upl.finish(); else upl.close(); } catch (_) {}
      if (ok) { doneView(rows, data.email, false); form.reset(); ups.forEach(u => { u.files.length = 0; draw(u); }); } else failNow();
      send.disabled = false; send.textContent = sendLabel;
    });
  });
}
