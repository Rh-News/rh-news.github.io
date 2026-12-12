// Szenenbibliothek des Lagebilds. Jede Szene: { zeichne(a, lt, d, L), kamera?, abdunkeln?, karte? }
// a = Abschnitt aus dem Drehbuch, lt = Sekunden seit Abschnittsbeginn, d = Abschnittsdauer.
// Die ersten L.FLUG Sekunden fliegt die Kamera; st = lt - L.FLUG ist die Szenenzeit.
"use strict";
(function () {
  const { SZENEN, ICON } = Lagebild;
  const ll = o => [o.lon, o.lat];
  // Kontur in der Gegenfarbe, unter der Füllung (wirkt als Rand nach außen)
  const kontu = (c, kontur, s) => { if (!kontur) return; c.save(); c.strokeStyle = kontur; c.lineWidth = 4.5 / s; c.lineJoin = "round"; c.stroke(); c.restore(); };

  // ================= Symbole (x, y = Fußpunkt Mitte, s = Größe) =================
  Object.assign(ICON, {
    // Symbole mit optionaler Kontur (Gegenfarbe aus L.kontrast) – heben sich so von jeder Flagge ab
    fabrik(L, x, y, s = 1, farbe = "#2a3a4f", kontur = null) {
      const c = L.ctx; c.save(); c.translate(x, y); c.scale(s, s);
      c.beginPath(); c.rect(-26, -22, 52, 22); c.rect(-20, -42, 8, 20); c.rect(6, -36, 8, 14);
      c.moveTo(-26, -22); c.lineTo(-13, -30); c.lineTo(0, -22); c.lineTo(13, -30); c.lineTo(26, -22); c.closePath();
      kontu(c, kontur, s); c.fillStyle = farbe; c.fill();
      c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.moveTo(-26, -22); c.lineTo(-13, -30); c.lineTo(0, -22); c.lineTo(13, -30); c.lineTo(26, -22); c.fill();
      c.restore();
    },
    dokument(L, x, y, s = 1) {
      const c = L.ctx; c.save(); c.translate(x, y); c.scale(s, s);
      c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 14; c.fillStyle = "#fff"; L.rrect(-40, -100, 80, 100, 7); c.fill(); c.shadowBlur = 0;
      c.fillStyle = "#00406e"; c.fillRect(-28, -86, 44, 6);
      c.fillStyle = "#c5d3e0"; for (let i = 0; i < 5; i++) c.fillRect(-28, -70 + i * 11, i % 3 === 2 ? 36 : 56, 4);
      c.restore();
    },
    kiste(L, x, y, s = 1) {
      const c = L.ctx; c.fillStyle = "#5b6b3a"; L.rrect(x - 15 * s, y - 20 * s, 30 * s, 20 * s, 3); c.fill();
      c.fillStyle = "#c9b458"; c.fillRect(x - 11 * s, y - 12 * s, 22 * s, 3 * s);
    },
    granate(L, x, y, s = 1, farbe = "#c9b458") {
      const c = L.ctx; c.fillStyle = farbe; c.beginPath(); c.moveTo(x - 4 * s, y); c.lineTo(x - 4 * s, y - 16 * s); c.quadraticCurveTo(x, y - 26 * s, x + 4 * s, y - 16 * s); c.lineTo(x + 4 * s, y); c.fill();
      c.fillStyle = "#8a7a3a"; c.fillRect(x - 4 * s, y - 4 * s, 8 * s, 3 * s);
    },
    drohne(L, x, y, ang = 0, s = 1, farbe = "#f4f4f4") {
      const c = L.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
      c.fillStyle = farbe; c.beginPath(); c.moveTo(12, 0); c.lineTo(-9, -10); c.lineTo(-5, 0); c.lineTo(-9, 10); c.closePath(); c.fill(); c.restore();
    },
    rakete(L, x, y, ang = 0, s = 1, farbe = "#ffffff") {
      const c = L.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
      c.fillStyle = "rgba(255,170,80,.8)"; c.beginPath(); c.moveTo(-12, -3); c.lineTo(-24 - 4 * Math.abs(Math.sin((L.t || 0) * 30 + x)), 0); c.lineTo(-12, 3); c.fill();
      c.fillStyle = farbe; c.beginPath(); c.moveTo(14, 0); c.lineTo(6, -3.5); c.lineTo(-12, -3.5); c.lineTo(-12, 3.5); c.lineTo(6, 3.5); c.closePath(); c.fill();
      c.fillRect(-12, -7, 5, 14); c.restore();
    },
    flugzeug(L, x, y, ang = 0, s = 1, farbe = "#ffffff") {
      const c = L.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.fillStyle = farbe;
      c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -3); c.lineTo(-12, 0); c.lineTo(-10, 3); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(2, 0); c.lineTo(-6, -13); c.lineTo(-9, -13); c.lineTo(-4, 0); c.lineTo(-9, 13); c.lineTo(-6, 13); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-9, 0); c.lineTo(-13, -6); c.lineTo(-14, 0); c.lineTo(-13, 6); c.closePath(); c.fill(); c.restore();
    },
    lkw(L, x, y, ang = 0, s = 1) {
      const c = L.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
      c.fillStyle = "#6b7d4a"; L.rrect(-14, -6, 20, 12, 2); c.fill(); c.fillStyle = "#8fa265"; L.rrect(7, -5, 8, 10, 2); c.fill(); c.restore();
    },
    panzer(L, x, y, ang = 0, s = 1) {
      const c = L.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
      c.fillStyle = "#6b7d4a"; L.rrect(-13, -8, 26, 16, 3); c.fill();
      c.fillStyle = "#8fa265"; c.beginPath(); c.arc(-1, 0, 6, 0, 7); c.fill(); c.fillRect(3, -1.5, 15, 3); c.restore();
    },
    schiff(L, x, y, ang = 0, s = 1, farbe = "#c8d4e0") {
      const c = L.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.fillStyle = farbe;
      c.beginPath(); c.moveTo(18, 0); c.lineTo(8, -6); c.lineTo(-16, -6); c.lineTo(-16, 6); c.lineTo(8, 6); c.closePath(); c.fill();
      c.fillStyle = "#7f8fa0"; c.fillRect(-8, -3, 10, 6); c.restore();
    },
    geld(L, x, y, s = 1) {
      const c = L.ctx; c.fillStyle = "#2f9e44"; c.strokeStyle = "rgba(0,20,10,.75)"; c.lineWidth = 1.5;
      L.rrect(x - 18 * s, y - 10 * s, 36 * s, 10 * s, 2); c.stroke(); c.fill();
      c.strokeStyle = "#b8e6c2"; c.lineWidth = 1; c.strokeRect(x - 15 * s, y - 8 * s, 30 * s, 6 * s);
    },
    parlament(L, x, y, s = 1, farbe = "#e8eef5", kontur = null) {
      const c = L.ctx; c.save(); c.translate(x, y); c.scale(s, s);
      c.beginPath(); c.moveTo(-34, -40); c.lineTo(0, -58); c.lineTo(34, -40); c.closePath();
      c.rect(-34, -38, 68, 5); for (let i = 0; i < 5; i++) c.rect(-28 + i * 13, -32, 6, 26); c.rect(-38, -6, 76, 6);
      kontu(c, kontur, s); c.fillStyle = farbe; c.fill(); c.restore();
    },
    hochhaus(L, x, y, s = 1, farbe = "#d9e3ee", kontur = null) {
      const c = L.ctx; c.save(); c.translate(x, y); c.scale(s, s);
      c.beginPath(); c.rect(-16, -70, 32, 70); kontu(c, kontur, s); c.fillStyle = farbe; c.fill();
      c.fillStyle = kontur === "#eef3f8" ? "#4eaaeb" : "#0f72b5"; for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) c.fillRect(-12 + k * 9, -64 + r * 10, 6, 6); c.restore();
    },
    uhr(L, x, y, r, t) {
      const c = L.ctx; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.strokeStyle = "#000824"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r - 2, 0, 7); c.stroke();
      c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t * 6 - Math.PI / 2) * r * .7, y + Math.sin(t * 6 - Math.PI / 2) * r * .7); c.stroke();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t * .5 - Math.PI / 2) * r * .45, y + Math.sin(t * .5 - Math.PI / 2) * r * .45); c.stroke(); c.lineCap = "butt";
    },
    warnung(L, x, y, s = 1, farbe = "#f2b705") {
      const c = L.ctx; c.fillStyle = farbe; c.beginPath(); c.moveTo(x, y - 34 * s); c.lineTo(x + 20 * s, y); c.lineTo(x - 20 * s, y); c.closePath(); c.fill();
      L.text("!", x, y - 6 * s, { size: 22 * s, weight: 800, color: "#000824", align: "center" });
    },
    // Spion: Hut, hochgeschlagener Mantelkragen, Sonnenbrille, Aktentasche
    spion(L, x, y, s = 1, t = 0) {
      const c = L.ctx, wipp = Math.abs(Math.sin(t * 5)) * 3 * s; c.save(); c.translate(x, y - wipp); c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(0, wipp / s + 1, 16, 4, 0, 0, 7); c.fill();
      c.fillStyle = "#14171c";
      c.beginPath(); c.moveTo(-6, 0); c.lineTo(-5, -14); c.lineTo(-1, -14); c.lineTo(-2, 0); c.fill();          // Beine
      c.beginPath(); c.moveTo(2, 0); c.lineTo(1, -14); c.lineTo(5, -14); c.lineTo(6, 0); c.fill();
      c.fillStyle = "#2b2f36"; c.beginPath(); c.moveTo(-12, -12); c.lineTo(-10, -40); c.lineTo(10, -40); c.lineTo(12, -12); c.closePath(); c.fill(); // Mantel
      c.fillStyle = "#1b1e24"; c.beginPath(); c.moveTo(-10, -40); c.lineTo(-7, -50); c.lineTo(-2, -40); c.fill(); c.beginPath(); c.moveTo(10, -40); c.lineTo(7, -50); c.lineTo(2, -40); c.fill(); // Kragen
      c.fillStyle = "#c9a27e"; c.beginPath(); c.arc(0, -47, 6.5, 0, 7); c.fill();                               // Gesicht
      c.fillStyle = "#050505"; c.fillRect(-6, -49, 12, 3.2);                                                       // Sonnenbrille
      c.fillStyle = "#1b1e24"; c.beginPath(); c.ellipse(0, -53, 13, 3, 0, 0, 7); c.fill(); c.fillRect(-7, -62, 14, 9); // Hut
      c.fillStyle = "#7a1f1f"; c.fillRect(-7, -55, 14, 2);                                                           // Hutband
      c.fillStyle = "#3a2a1a"; L.rrect(10, -20, 12, 9, 2); c.fill(); c.fillRect(14, -23, 4, 3);                     // Aktentasche
      c.restore();
    },
    schatten(L, x, y, s = 1, alpha = 0.9) {
      const c = L.ctx; c.fillStyle = `rgba(5,8,15,${alpha})`; c.beginPath(); c.arc(x, y - 34 * s, 8 * s, 0, 7); c.fill();
      c.beginPath(); c.moveTo(x - 11 * s, y); c.lineTo(x - 9 * s, y - 24 * s); c.quadraticCurveTo(x, y - 30 * s, x + 9 * s, y - 24 * s); c.lineTo(x + 11 * s, y); c.closePath(); c.fill();
    },
    tisch(L, x, y, s = 1) {
      const c = L.ctx; c.fillStyle = "#e8eef5"; c.beginPath(); c.ellipse(x, y - 14 * s, 34 * s, 14 * s, 0, 0, 7); c.fill();
      c.fillStyle = "#0f72b5"; for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(w) * 44 * s, y - 14 * s + Math.sin(w) * 22 * s, 6 * s, 0, 7); c.fill(); }
    },
    urne(L, x, y, s = 1, farbe = "#e8eef5", kontur = null) {
      const c = L.ctx; c.save(); c.translate(x, y); c.scale(s, s);
      c.beginPath(); c.roundRect(-26, -40, 52, 40, 5); kontu(c, kontur, s); c.fillStyle = farbe; c.fill();
      c.fillStyle = kontur || "#000824"; c.fillRect(-14, -34, 28, 4); c.restore();
    },
    radar(L, x, y, r, t) {
      const c = L.ctx; c.strokeStyle = "rgba(120,230,160,.5)"; c.lineWidth = 1.5;
      for (const f of [0.33, 0.66, 1]) { c.beginPath(); c.arc(x, y, r * f, 0, 7); c.stroke(); }
      const w = t * 2.5; const g = c.createConicGradient ? c.createConicGradient(w - 0.9, x, y) : null;
      if (g) { g.addColorStop(0, "rgba(120,230,160,0)"); g.addColorStop(0.14, "rgba(120,230,160,.45)"); g.addColorStop(0.141, "rgba(120,230,160,0)");
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    },
    flagge(L, x, y, kuerzel, farbe = "#0f72b5") {
      const c = L.ctx; c.fillStyle = farbe; L.rrect(x - 22, y - 14, 44, 28, 6); c.fill();
      L.text(kuerzel, x, y + 6, { size: 15, weight: 800, align: "center" });
    },
    explosion(L, x, y, t0, t) {   // Blitz + Druckwelle + Rauch ab Zeitpunkt t0
      const ti = t - t0; if (ti < 0) return; const c = L.ctx;
      const fl = L.clamp(ti / 0.5);
      c.fillStyle = `rgba(255,240,200,${0.9 * (1 - fl)})`; c.beginPath(); c.arc(x, y, 18 + fl * 60, 0, 7); c.fill();
      const r = L.clamp(ti / 1.2); c.strokeStyle = `rgba(255,150,60,${0.8 * (1 - r)})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + r * 90, 0, 7); c.stroke();
      for (let k = 0; k < 12; k++) {
        if (ti < k * 0.12) continue; const ph = ((ti * 0.35 + k / 12) % 1);
        c.fillStyle = `rgba(110,115,125,${0.5 * (1 - ph)})`; c.beginPath(); c.arc(x + Math.sin(k * 7.3) * 12 + ph * 30, y - 10 - ph * 130, 9 + ph * 26, 0, 7); c.fill();
      }
      for (let k = 0; k < 5; k++) { const fh = 10 + 8 * Math.abs(Math.sin(t * 9 + k * 2));
        c.fillStyle = k % 2 ? "rgba(255,120,30,.9)" : "rgba(255,200,60,.9)"; c.beginPath(); c.ellipse(x - 13 + k * 6.5, y - 6 - fh / 2, 4, fh / 2, 0, 0, 7); c.fill(); }
    },
    kuppel(L, x, y, r, e) {
      const c = L.ctx, kr = r * L.easeOut(L.clamp(e));
      const g = c.createRadialGradient(x, y, kr * 0.2, x, y, kr); g.addColorStop(0, "rgba(78,170,235,.05)"); g.addColorStop(1, "rgba(78,170,235,.35)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, kr, Math.PI, 0); c.closePath(); c.fill();
      c.strokeStyle = "rgba(160,215,255,.9)"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, kr, Math.PI, 0); c.stroke();
      return kr;
    }
  });

  // Abfang-Effekt über einer Kuppel (für Flugabwehr und Lieferung)
  function abfangen(L, kx, ky, kr, zeit, anzahl = 3, ab = 1.2) {
    const c = L.ctx;
    for (let k = 0; k < anzahl; k++) {
      const t0 = ab + k * 1.3, f = (zeit - t0) / 1.0; if (f < 0 || f > 1.6) continue;
      const ax = kx + 230 - 140 * L.clamp(f), ay = ky - 160 + 60 * L.clamp(f) + k * 25;
      if (f < 1) { c.fillStyle = "#e03131"; c.beginPath(); c.arc(ax, ay, 5, 0, 7); c.fill(); }
      else { const fe = (f - 1) / 0.6; c.fillStyle = `rgba(255,230,150,${1 - fe})`; c.beginPath(); c.arc(ax, ay, 6 + fe * 22, 0, 7); c.fill(); }
      if (f > 0.7 && f < 1) { c.strokeStyle = "rgba(160,215,255,.9)"; c.lineWidth = 2; c.beginPath(); c.moveTo(kx, ky - kr); c.lineTo(ax, ay); c.stroke(); }
    }
  }
  // Wert, der hochzählt (z. B. "109,7 Mrd. €"): Zahl im Text wird von 0 hochgezählt
  function hochzaehlen(wert, f) {
    const m = String(wert).match(/[\d.,]+/); if (!m) return wert;
    const roh = m[0], zahl = parseFloat(roh.replace(/\./g, "").replace(",", ".")); if (!isFinite(zahl)) return wert;
    const stellen = (roh.split(",")[1] || "").length;
    const jetzt = (zahl * L_easeOut(f)).toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
    return wert.replace(roh, jetzt);
  }
  const L_easeOut = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

  // Neutrale Wort-Bild-Marke (kein Konzernlogo) mittig über dem Globus
  function wortmarke(L, e) {
    if (e <= 0) return; const c = L.ctx, x = L.W / 2, y = 150;
    c.globalAlpha = e;
    // Zeichen: kleiner Globus mit Fadenkreuz
    c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y - 52, 20, 0, 7); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y - 52, 9, 20, 0, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x - 20, y - 52); c.lineTo(x + 20, y - 52); c.stroke();
    c.strokeStyle = "#4eaaeb"; c.lineWidth = 2.5; c.beginPath();
    c.moveTo(x - 30, y - 52); c.lineTo(x - 24, y - 52); c.moveTo(x + 24, y - 52); c.lineTo(x + 30, y - 52);
    c.moveTo(x, y - 82); c.lineTo(x, y - 76); c.moveTo(x, y - 28); c.lineTo(x, y - 22); c.stroke();
    L.text("LAGEBILD", x, y + 30, { size: 56, weight: 800, align: "center", spacing: 6 });
    c.fillStyle = "#4eaaeb"; c.fillRect(x - 60, y + 46, 120, 3);
    L.text("WEAPON & AMMUNITION", x, y + 80, { size: 20, weight: 600, align: "center", spacing: 4, color: "rgba(255,255,255,.85)" });
    c.globalAlpha = 1;
  }
  // Überschrift gut lesbar auf blauem Grund: weiße Schrift auf dunklem Band
  function rubrik(L, txt, y, e = 1) {
    if (e <= 0) return; const c = L.ctx, w = L.breite(txt, 18, 800) + 2 * 18 + txt.length * 2.5;
    c.globalAlpha = e; c.fillStyle = "rgba(0,8,36,.88)"; L.rrect(40, y - 26, w, 38, 10); c.fill();
    c.fillStyle = "#4eaaeb"; L.rrect(40, y - 26, 6, 38, [10, 0, 0, 10]); c.fill();
    L.text(txt, 40 + 20, y, { size: 18, weight: 800, color: "#ffffff", spacing: 2.5 }); c.globalAlpha = 1;
  }

  // ================= Feste Teile =================
  SZENEN.intro = { karte: false, kopfText: false, zeichne(a, lt, d, L) {
    const e = L.easeOut(L.clamp(lt / 0.8));
    wortmarke(L, e * (1 - L.clamp((lt - (d - 1.2)) / 0.8)));
    L.ctx.globalAlpha = e;
    L.text("Guten Morgen.", 40, 1000, { size: 44, weight: 800 });
    L.text(a.unterzeile || "Die Lage in drei Punkten", 40, 1040, { size: 22, color: "rgba(255,255,255,.7)" });
    (a.punkte || []).forEach((p, i) => {
      const f = L.easeOut(L.clamp((lt - 2.2 - i * 1.6) / 0.5)); if (f <= 0) return;
      L.ctx.globalAlpha = f; const y = 1095 + i * 52 + (1 - f) * 20;
      L.ctx.fillStyle = "#0f72b5"; L.ctx.beginPath(); L.ctx.arc(56, y - 8, 16, 0, 7); L.ctx.fill();
      L.text(String(i + 1), 56, y - 1, { size: 18, weight: 700, align: "center" });
      L.text(p, 86, y, { size: 23, weight: 600 });
    });
    L.ctx.globalAlpha = 1;
  } };

  SZENEN.ende = { karte: false, kopfText: false, zeichne(a, lt, d, L) {
    const e = L.easeOut(L.clamp((lt - 0.5) / 0.8));
    wortmarke(L, e);
    L.ctx.globalAlpha = e;
    L.text(a.gruss || "Einen guten Tag.", L.W / 2, 1080, { size: 44, weight: 800, align: "center" });
    L.text("Lagebild W&A", L.W / 2, 1124, { size: 19, color: "rgba(255,255,255,.65)", align: "center" });
    L.ctx.globalAlpha = 1;
  } };

  const terminAbstand = (a, d, L) => Math.max(1.6, Math.min(3.0, (d - L.FLUG - 1) / Math.max(1, (a.termine || []).length)));
  SZENEN.termine = { karte: false, unterkante: a => 1280 - 34 - (a.termine || []).length * 82 - 40,
  // Orte zu weit auseinander (a._schwenk aus lagebild.js): Kamera schwenkt zum Ort des jeweils erscheinenden Termins
  kamera(a, lt, d, k, L) {
    const sw = a._schwenk; if (!sw || sw.length < 2) return k;
    const ab = terminAbstand(a, d, L), st = lt - L.FLUG;
    let j = 0; for (let i = 1; i < sw.length; i++) if (st >= 0.2 + i * ab - 1.0) j = i;
    if (j === 0) return k;
    const e = L.easeIO(L.clamp((st - (0.2 + j * ab - 1.0)) / 1.0));
    const [lon, lat] = L.d3.geoInterpolate([sw[j - 1].lon, sw[j - 1].lat], [sw[j].lon, sw[j].lat])(e);
    return { lon, lat, zoom: k.zoom * (1 - 0.35 * Math.sin(Math.PI * e)) };
  },
  zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, c = L.ctx, n = (a.termine || []).length;
    const abstand = terminAbstand(a, d, L);
    // Mehrere Termine am selben Ort: eine Nadel, Daten zusammen („Berlin · 9.12. / 10.12.“)
    const gleich = (p, q) => q.lon !== undefined && Math.abs(p.lon - q.lon) < 0.3 && Math.abs(p.lat - q.lat) < 0.3;
    rubrik(L, "TERMINE", 1280 - 34 - n * 82 - 14, L.easeOut(L.clamp(lt / 0.6)));
    (a.termine || []).forEach((tm, i) => {
      const t0 = 0.2 + i * abstand, f = L.clamp((st - t0) / 0.5), fl = L.easeOut(f);
      if (fl > 0) {
        c.globalAlpha = fl; const y = 1280 - 34 - (n - i) * 82 + 16;
        c.fillStyle = "#ffffff"; L.rrect(40, y, L.W - 80, 66, 14); c.fill();
        c.fillStyle = "#e03131"; L.rrect(40, y, 150, 66, [14, 0, 0, 14]); c.fill();
        L.text(tm.datum, 115, y + 41, { size: 21, weight: 700, align: "center" });
        L.text(tm.name, 208, y + 31, { size: 22, weight: 700, color: "#000824" });
        L.text(tm.ort || "", 208, y + 55, { size: 17, color: "#5c6b7a" });
        c.globalAlpha = 1;
      }
      if (f <= 0 || tm.lon === undefined || !L.sichtbar(ll(tm))) return;
      const frueher = a.termine.findIndex(q => gleich(tm, q));
      if (frueher < i) return;   // Nadel steht schon (erster Termin dieses Ortes)
      const daten = a.termine.filter((q, k) => gleich(tm, q) && L.clamp((st - 0.2 - k * abstand) / 0.5) > 0).map(q => q.datum);
      const [x, y] = L.P(ll(tm)), drop = L.easeBack(f), py = y - 46 + (1 - drop) * -80;
      c.globalAlpha = L.clamp(f * 2); c.fillStyle = "#e03131";
      c.beginPath(); c.arc(x, py, 15, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(x, py + 40); c.closePath(); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x, py, 6, 0, 7); c.fill();
      const beschr = `${tm.ort || ""} · ${daten.join(" / ")}`, bw = L.breite(beschr, 19, 700);
      const links = x + 22 + bw > L.W - 16;   // am rechten Rand: Beschriftung links der Nadel
      L.text(beschr, links ? x - 22 : x + 22, py + 4, { size: 19, weight: 700, halo: 5, align: links ? "right" : "left" });
      c.globalAlpha = 1;
    });
  } };

  SZENEN.aktie = { karte: false,
    abdunkeln: (a, lt) => 0.7 * L_easeOut((lt - 0.9) / 0.6),
    zeichne(a, lt, d, L) {
      const st = lt - 0.9, ed = L.clamp(st / 0.6), c = L.ctx; if (ed <= 0) return;
      c.globalAlpha = ed;
      const x = 40, y = 330, w = L.W - 80, h = 640;
      c.fillStyle = "#ffffff"; L.rrect(x, y, w, h, 24); c.fill();
      L.text(a.titel || "RHEINMETALL-AKTIE", x + 32, y + 52, { size: 19, weight: 700, color: "#0f72b5", spacing: 1.5 });
      L.text(a.schluss, x + 32, y + 118, { size: 58, weight: 800, color: "#000824" });
      const plus = !String(a.veraenderung).trim().startsWith("−") && !String(a.veraenderung).trim().startsWith("-");
      L.text(a.veraenderung, x + w - 32, y + 112, { size: 32, weight: 700, color: plus ? "#2f9e44" : "#e03131", align: "right" });
      L.text(a.stand || "", x + 32, y + 150, { size: 17, color: "#5c6b7a" });
      const werte = (a.kurs || []).map(k => k[1]); if (werte.length < 2) { c.globalAlpha = 1; return; }
      const gx = x + 92, gy = y + 200, gw = w - 124, gh = 340;
      const lo = Math.min(...werte), hi = Math.max(...werte), pad = (hi - lo) * 0.12 || 10;
      const schritt = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500].find(s => (hi - lo + 2 * pad) / s <= 5) || 1000;
      const ymin = Math.floor((lo - pad) / schritt) * schritt, ymax = Math.ceil((hi + pad) / schritt) * schritt;
      const sx = i => gx + i * gw / (werte.length - 1), sy = v => gy + gh - (v - ymin) / (ymax - ymin) * gh;
      c.strokeStyle = "#e3e8ee"; c.lineWidth = 1;
      for (let v = ymin; v <= ymax + 0.001; v += schritt) {
        c.beginPath(); c.moveTo(gx, sy(v)); c.lineTo(gx + gw, sy(v)); c.stroke();
        L.text(v.toLocaleString("de-DE") + " €", gx - 12, sy(v) + 6, { size: 16, color: "#5c6b7a", align: "right" });
      }
      [0, Math.floor((werte.length - 1) / 2), werte.length - 1].forEach(i =>
        L.text(a.kurs[i][0], sx(i), gy + gh + 30, { size: 16, color: "#5c6b7a", align: i === 0 ? "left" : i === werte.length - 1 ? "right" : "center" }));
      const fz = L.clamp((st - 0.6) / 3.5) * (werte.length - 1);
      c.strokeStyle = "#e03131"; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath();
      for (let i = 0; i <= Math.floor(fz); i++) (i ? c.lineTo : c.moveTo).call(c, sx(i), sy(werte[i]));
      let kx, ky;
      if (fz < werte.length - 1) { const i = Math.floor(fz), r = fz - i; kx = L.lerp(sx(i), sx(i + 1), r); ky = L.lerp(sy(werte[i]), sy(werte[i + 1]), r); c.lineTo(kx, ky); }
      else { kx = sx(werte.length - 1); ky = sy(werte[werte.length - 1]); }
      c.stroke(); c.fillStyle = "#e03131"; c.beginPath(); c.arc(kx, ky, 7, 0, 7); c.fill();
      if (a.markierung) {   // {index, text}
        const tf = L.clamp((st - 4.5) / 0.5); c.globalAlpha = ed * tf;
        const i = a.markierung.index; L.text(a.markierung.text, sx(i) + (i > werte.length / 2 ? -14 : 14), sy(werte[i]) + 30,
          { size: 16, weight: 600, color: "#e03131", align: i > werte.length / 2 ? "right" : "left" });
      }
      c.globalAlpha = 1;
    } };

  // Wochenend-Rückblick (montags): Kamera springt nacheinander zu den Stationen
  SZENEN.rueckblick = { karte: false, unterkante: a => 1280 - 34 - (a.stationen || []).length * 58 - 40,
    kamera(a, lt, d, k, L) {
      const st = (a.stationen || []); if (!st.length || lt < L.FLUG) return { lon: st[0]?.lon ?? k.lon, lat: st[0]?.lat ?? k.lat, zoom: k.zoom };
      const je = (d - L.FLUG) / st.length, s = (lt - L.FLUG) / je, i = Math.min(st.length - 1, Math.floor(s)), f = L.easeIO(L.clamp((s - i) / 0.35));
      const von = st[Math.max(0, i - 1)], nach = st[i];
      const [lon, lat] = L.d3.geoInterpolate(ll(von), ll(nach))(i === 0 ? 1 : f);
      return { lon, lat, zoom: k.zoom };
    },
    zeichne(a, lt, d, L) {
      const st = a.stationen || [], c = L.ctx; if (!st.length) return;
      const je = (d - L.FLUG) / st.length, s = (lt - L.FLUG) / je;
      rubrik(L, "WOCHENEND-RÜCKBLICK", 1280 - 34 - st.length * 58 - 12, L.easeOut(L.clamp(lt / 0.6)));
      st.forEach((p, i) => {
        const aktiv = s >= i && s < i + 1, vorbei = s >= i + 1, f = L.easeOut(L.clamp((s - i) / 0.3));
        if (L.sichtbar(ll(p)) && (aktiv || vorbei)) { const [x, y] = L.P(ll(p)); if (aktiv) L.pulsring(x, y, lt); L.ortsmarke(ll(p), aktiv ? p.name : null, vorbei ? 0.6 : 1); }
        if (s < i) return;
        const y = 1280 - 34 - (st.length - i) * 58 + 10;
        c.globalAlpha = f;
        c.fillStyle = "#ffffff"; L.rrect(40, y, L.W - 80, 50, 12); c.fill();
        if (aktiv) { c.fillStyle = "#0f72b5"; L.rrect(40, y, 8, 50, [12, 0, 0, 12]); c.fill(); }
        L.text(p.name, 58, y + 32, { size: 18, weight: 800, color: aktiv ? "#0f72b5" : "#5c6b7a" });
        L.text(p.text, 58 + L.breite(p.name, 18, 700) + 14, y + 32, { size: 18, weight: 600, color: "#000824" });
        c.globalAlpha = 1;
      });
    } };

  // ================= Themen-Szenen =================
  // 1 Auftrag / Bestellung — optional: zeitraum ["2026","2028"], ware "kisten" | "fahrzeuge"
  SZENEN.auftrag = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; if (!L.sichtbar(o)) return;
    const [x, y] = L.P(o); L.pulsring(x, y, lt); L.ortsmarke(o, null);
    if (st < 0) return;
    const R = L.platz("effekt", o, 320, a.zeitraum ? 200 : 125); L.fuehrung(R, o, L.clamp(st / 0.5));
    const ef = L.easeBack(L.clamp(st / 0.7)), dx = R.x + 60, dy = R.y + 112 + (1 - ef) * -120;
    c.globalAlpha = L.clamp(st / 0.3); L.ICON.dokument(L, dx, dy); c.globalAlpha = 1;
    const es = L.clamp((st - 1.1) / 0.35);
    if (es > 0) {
      c.save(); c.translate(dx, dy - 40); c.rotate(-0.25); const sc = L.lerp(2.2, 1, L.easeOut(es)); c.scale(sc, sc);
      c.globalAlpha = es; c.strokeStyle = "#e03131"; c.lineWidth = 3.5; L.rrect(-56, -18, 112, 36, 6); c.stroke();
      L.text("AUFTRAG", 0, 8, { size: 21, weight: 800, color: "#e03131", align: "center", spacing: 1 }); c.restore(); c.globalAlpha = 1;
    }
    const n = Math.floor(L.clamp((st - 2.0) / 5.0) * 12);
    for (let i = 0; i < n; i++) {
      const col = i % 4, row = Math.floor(i / 4), fall = L.clamp((st - 2.0 - i * (5 / 12)) / 0.35);
      const bx = R.x + 160 + col * 34, by = R.y + 112 - row * 24 - (1 - L.easeOut(fall)) * 60;
      c.globalAlpha = fall;
      if (a.ware === "fahrzeuge") L.ICON.panzer(L, bx, by - 8, 0, 0.9); else L.ICON.kiste(L, bx, by);
    }
    c.globalAlpha = 1;
    if (a.zeitraum) {
      const ez = L.clamp((st - 3.2) / 0.5); if (ez <= 0) return;
      c.globalAlpha = ez; const zx = R.x + 10, zy = R.y + 156, zw = 300, j = a.zeitraum;
      c.fillStyle = "rgba(0,8,36,.78)"; L.rrect(zx - 10, zy - 34, zw + 20, 74, 12); c.fill();
      L.text("Lieferung", zx, zy - 12, { size: 15, color: "rgba(255,255,255,.7)" });
      c.fillStyle = "rgba(255,255,255,.25)"; L.rrect(zx, zy, zw, 8, 4); c.fill();
      c.fillStyle = "#4eaaeb"; L.rrect(zx, zy, zw * L.clamp((st - 3.4) / 4), 8, 4); c.fill();
      L.text(j[0], zx, zy + 30, { size: 15, weight: 600 }); L.text(j[j.length - 1], zx + zw, zy + 30, { size: 15, weight: 600, align: "right" });
      c.globalAlpha = 1;
    }
  } };

  // 2 Werk / Produktionsausbau — optional: faktor "×3", einheit "Granaten"
  SZENEN.werk = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; if (!L.sichtbar(o)) return;
    L.ortsmarke(o, null);
    const g = L.easeBack(L.clamp(st / 0.9)); if (g <= 0) return;
    const R = L.platz("effekt", o, 270, 220); L.fuehrung(R, o, L.clamp(st / 0.5));
    const x = R.cx, y = R.y + 176, k = L.kontrast({ x: x - 65, y: y - 100, w: 130, h: 100 }, "werk");
    const s = L.lerp(1.4, 2.4, L.easeOut(L.clamp((st - 2.5) / 2)));      // Werk wächst
    c.save(); c.globalAlpha = L.clamp(st / 0.4); L.ICON.fabrik(L, x, y - 6, s * g, k.hell ? "#cfd9e4" : "#33475f", k.kontur); c.restore();
    for (let q = 0; q < 8; q++) { const ph = ((lt * 0.4 + q / 8) % 1);
      c.fillStyle = `rgba(200,210,220,${0.35 * (1 - ph)})`; c.beginPath(); c.arc(x - 16 * s + ph * 20, y - 6 - 42 * s - ph * 70, 5 + ph * 14, 0, 7); c.fill(); }
    const by = y + 26, bx0 = x - 120, bw = 240;
    c.fillStyle = "rgba(0,8,36,.75)"; L.rrect(bx0 - 10, by - 34, bw + 20, 46, 10); c.fill();
    c.fillStyle = "#6c7a8a"; c.fillRect(bx0, by, bw, 5);
    for (let q = 0; q < 9; q++) { const px = bx0 + ((q * 30 + st * 60) % bw); L.ICON.granate(L, px, by - 1, 1.1); }
    if (a.faktor) L.zaehler(a.faktor, a.einheit || "Kapazität", R.cx + 150, R.y - 30, L.clamp((st - 3) / 0.6));
  } };

  // 3 Haushalt / Finanzierung — betrag "109,7 Mrd. €", optional geber [{name,lon,lat}] → Geld fließt zum Ort
  SZENEN.haushalt = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; if (!L.sichtbar(o)) return;
    if (st < 0) { L.ortsmarke(o, null); return; }
    const R = L.platz("effekt", o, 160, 118); L.fuehrung(R, o, L.clamp(st / 0.5));
    (a.geber || []).forEach((g, i) => { const f = L.clamp((st - i * 0.4) / 2.5); if (f <= 0) return;
      const ip = L.linie(ll(g), o, L.easeIO(f), { farbe: "rgba(47,158,68,.85)", breite: 3 }); L.ortsmarke(ll(g), g.name, 0.9);
      if (f < 1) { const p = L.aufRoute(ip, L.easeIO(f)); L.ICON.geld(L, p.x, p.y + 5, 0.8); } });
    L.ortsmarke(o, null);
    const e = L.easeBack(L.clamp(st / 0.8)), px = R.x + 56, py = R.y + R.h - 6;
    const k = L.kontrast({ x: px - 46, y: py - 76, w: 92, h: 76 }, "haus");
    c.globalAlpha = L.clamp(st / 0.3); L.ICON.parlament(L, px, py, 1.3 * e, k.fuell, k.kontur); c.globalAlpha = 1;
    const n = Math.floor(L.clamp((st - 1.2) / 4) * 10);
    for (let i = 0; i < n; i++) L.ICON.geld(L, R.x + 132 + (i % 2) * 6, py - i * 9, 1.1);
    if (a.betrag) L.zaehler(hochzaehlen(a.betrag, (st - 1.5) / 3), a.betragText || "", R.cx, R.y - 50, L.clamp((st - 1.5) / 0.5));
  } };

  // 4 Luftangriff auf die Ukraine — anzahl "289 Drohnen", optional herkunft {lon,lat}, abgefangen (0..1, Anteil)
  SZENEN.luftangriff = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx;
    const h = a.herkunft ? ll(a.herkunft) : [o[0] + 9, o[1] + 2.5];
    if (L.sichtbar(o)) { const [x, y] = L.P(o); L.pulsring(x, y, lt, "224,49,49"); }
    L.ortsmarke(o, a.ort.kurz || null);
    if (st < 0) return;
    const quote = a.abgefangen ?? 0.8;
    for (let k = 0; k < 16; k++) {
      const start = [h[0] + (L.zufall(k) - .5) * 5, h[1] + (L.zufall(k + 50) - .5) * 4];
      const ziel = [o[0] + (L.zufall(k + 9) - .5) * 1.2, o[1] + (L.zufall(k + 19) - .5) * 0.8];
      const t0 = k * 0.35, f = L.clamp((st - t0) / 3.2); if (f <= 0) continue;
      const ip = L.d3.geoInterpolate(start, ziel), weg = L.zufall(k + 99) < quote ? 0.55 + L.zufall(k + 7) * 0.3 : 1;
      if (f < weg) { const p = L.aufRoute(ip, f); (k % 4 === 0 ? L.ICON.rakete : L.ICON.drohne)(L, p.x, p.y, p.ang, 0.8, k % 4 === 0 ? "#ffd2d2" : "#ffe3e3"); }
      else { const p = L.P(ip(weg)), fe = L.clamp((st - t0 - weg * 3.2) / 0.5); if (fe < 1) { c.fillStyle = `rgba(255,230,150,${1 - fe})`; c.beginPath(); c.arc(p[0], p[1], 4 + fe * 18, 0, 7); c.fill(); } }
    }
    if (a.anzahl) {   // Zähler nahe am Ziel (nicht fest oben rechts)
      const wert = hochzaehlen(a.anzahl, st / 4), txt = a.anzahlText || "in einer Nacht";
      if (L.sichtbar(o)) { const R = L.platz("zaehler", o, L.zaehlerBreite(a.anzahl, txt), 76); L.zaehler(wert, txt, R.cx, R.y + 44, L.clamp((st - 0.5) / 0.5), true); }
      else L.zaehler(wert, txt, L.W / 2 + 150, 190, L.clamp((st - 0.5) / 0.5));
    }
  } };

  // 5 Ukrainischer Tiefschlag — start {lon,lat}, Ziel = ort
  SZENEN.tiefschlag = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, s = a.start ? ll(a.start) : [35.2, 50.6], z = ll(a.ort), c = L.ctx;
    const ip = L.d3.geoInterpolate(s, z), FLZ = 3.2;
    if (L.sichtbar(z)) { const [zx, zy] = L.P(z); L.ICON.fabrik(L, zx, zy); L.text(a.ort.kurz || a.ort.name.split(" · ")[0], zx + 34, zy - 4, { size: 19, weight: 600, halo: 5 }); }
    if (L.sichtbar(s)) L.ortsmarke(s, null, 0.8);
    if (st < 0) return;
    for (let k = 0; k < 3; k++) {
      const f = L.clamp((st - k * 0.45) / FLZ); if (f <= 0 || f >= 1) continue;
      L.linie(s, z, f, { farbe: "rgba(255,190,120,.7)", breite: 2, strich: [6, 7] });
      const p = L.aufRoute(ip, f); L.ICON.drohne(L, p.x, p.y + (k - 1) * 10, p.ang);
    }
    if (L.sichtbar(z)) { const [zx, zy] = L.P(z); L.ICON.explosion(L, zx, zy - 16, FLZ, st); }
  } };

  // 6 Flugabwehr — optional system "IRIS-T SLM" (Beschriftung)
  SZENEN.flugabwehr = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort); L.ortsmarke(o, a.ort.kurz || null); if (st < 0 || !L.sichtbar(o)) return;
    const [x, y] = L.P(o), kr = L.ICON.kuppel(L, x, y, 110, st / 0.8);
    abfangen(L, x, y, kr, st, 5, 1.0);
    if (a.system) { const e = L.clamp((st - 0.6) / 0.4); L.ctx.globalAlpha = e; L.text(a.system, x, y + 34, { size: 20, weight: 700, align: "center", halo: 5 }); L.ctx.globalAlpha = 1; }
  } };

  // 7 Diplomatie / Gipfel — teilnehmer [{name, kuerzel, lon, lat}] Linien zum Gipfelort
  SZENEN.diplomatie = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx;
    (a.teilnehmer || []).forEach((p, i) => { const f = L.clamp((st - i * 0.35) / 1.4); if (f <= 0) return;
      L.linie(ll(p), o, L.easeIO(f), { farbe: "rgba(255,255,255,.55)", breite: 2 });
      if (L.sichtbar(ll(p))) { const [px, py] = L.P(ll(p)); L.ICON.flagge(L, px, py - 22, p.kuerzel || p.name.slice(0, 2).toUpperCase(), "#00406e"); } });
    if (!L.sichtbar(o)) return; const [x, y] = L.P(o);
    L.pulsring(x, y, lt); if (st < 0) { L.ortsmarke(o, null); return; }
    c.globalAlpha = L.clamp(st / 0.5); L.ICON.tisch(L, x, y + 10, 1.1); c.globalAlpha = 1;
    L.text(a.ort.kurz || a.ort.name, x, y - 50, { size: 21, weight: 700, align: "center", halo: 6 });
  } };

  // 8 Unternehmenszahlen / Prognose — richtung "hoch"|"runter", wert "−16 %", werteText
  SZENEN.unternehmen = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; L.ortsmarke(o, null); if (st < 0 || !L.sichtbar(o)) return;
    const R = L.platz("effekt", o, 290, 142), runter = a.richtung === "runter"; L.fuehrung(R, o, L.clamp(st / 0.5));
    const x = R.x + 90, y = R.y + R.h, k = L.kontrast({ x: x - 82, y: y - 100, w: 46, h: 100 }, "haus");
    c.globalAlpha = L.clamp(st / 0.4); L.ICON.hochhaus(L, x - 60, y, L.easeBack(L.clamp(st / 0.7)) * 1.4, k.fuell, k.kontur);
    const gx = x + 10, gy = y - 20, gw = 170, gh = 100;
    c.fillStyle = "rgba(0,8,36,.8)"; L.rrect(gx - 12, gy - gh - 16, gw + 24, gh + 32, 12); c.fill();
    const pts = runter ? [0.25, 0.3, 0.2, 0.35, 0.45, 0.6, 0.85] : [0.85, 0.7, 0.75, 0.55, 0.5, 0.35, 0.15];
    const f = L.clamp((st - 0.6) / 2.2) * (pts.length - 1);
    c.strokeStyle = runter ? "#e03131" : "#2f9e44"; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath();
    for (let i = 0; i <= Math.floor(f); i++) (i ? c.lineTo : c.moveTo).call(c, gx + i * gw / (pts.length - 1), gy - gh + pts[i] * gh);
    c.stroke(); c.globalAlpha = 1;
    if (a.wert) L.zaehler(a.wert, a.werteText || (runter ? "gesenkt" : "erhöht"), R.cx, R.y - 50, L.clamp((st - 2.6) / 0.5));
  } };

  // 9 Luftraumverletzung NATO — start {lon,lat} (Herkunft), land = verletztes Land (ISO-Nr.)
  SZENEN.luftraum = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), s = a.start ? ll(a.start) : [o[0] + 4, o[1]], c = L.ctx;
    if (a.land) L.landUmriss(a.land, `rgba(224,49,49,${0.6 + 0.4 * Math.sin(lt * 6)})`, 3);
    if (!L.sichtbar(o)) return; const [x, y] = L.P(o);
    L.ICON.radar(L, x - 70, y - 70, 70, lt);
    if (st < 0) return;
    const f = L.clamp(st / 2.8), ip = L.linie(s, o, f, { farbe: "rgba(255,120,120,.8)", breite: 2, strich: [5, 6] });
    if (f < 1) { const p = L.aufRoute(ip, f); L.ICON.rakete(L, p.x, p.y, p.ang, 0.9, "#ffd2d2"); }
    else { L.ICON.warnung(L, x, y - 8, 1); }
    for (let k = 0; k < 2; k++) { const fj = L.clamp((st - 1.5 - k * 0.3) / 2.5); if (fj <= 0) continue;
      const jx = L.lerp(x - 180, x + 30, L.easeOut(fj)), jy = L.lerp(y + 120 + k * 22, y - 30 + k * 22, L.easeOut(fj));
      L.ICON.flugzeug(L, jx, jy, -0.6, 1.1); }
  } };

  // 10 Lieferung / Militärhilfe — start, ende {lon,lat}; ankunft "kuppel" | "kisten"; fahrzeug "lkw"|"flugzeug"|"schiff"
  SZENEN.lieferung = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, s = ll(a.start), e = ll(a.ende), c = L.ctx;
    L.ortsmarke(s, a.start.name || null); L.ortsmarke(e, a.ende.name || null);
    if (st < 0) return;
    const fr = L.clamp(st / 4.5), ip = L.linie(s, e, L.easeIO(fr));
    const fz = a.fahrzeug === "flugzeug" ? L.ICON.flugzeug : a.fahrzeug === "schiff" ? L.ICON.schiff : L.ICON.lkw;
    for (let k = 0; k < (a.fahrzeug === "flugzeug" ? 1 : 4); k++) {
      if (fr <= k * 0.05) continue; const p = L.aufRoute(ip, L.clamp(L.easeIO(fr) - k * 0.035, 0, 0.98)); fz(L, p.x, p.y, p.ang, 1);
    }
    const kd = st - 4.6; if (kd <= 0 || !L.sichtbar(e)) return;
    const [kx, ky] = L.P(e);
    if (a.ankunft === "kisten") { for (let i = 0; i < Math.min(9, Math.floor(kd * 3)); i++) L.ICON.kiste(L, kx + 20 + (i % 3) * 32, ky - 6 - Math.floor(i / 3) * 22); }
    else { const kr = L.ICON.kuppel(L, kx, ky, 95, kd / 0.8); abfangen(L, kx, ky, kr, kd); }
  } };

  // 11 Übernahme / Kooperation — firmen ["Carlyle", "Stahlkontor"]
  SZENEN.kooperation = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; L.ortsmarke(o, null); if (st < 0 || !L.sichtbar(o)) return;
    const [f1, f2] = a.firmen || ["", ""];
    const w1 = Math.max(130, L.breite(f1, 20, 700) + 40), w2 = Math.max(130, L.breite(f2, 20, 700) + 40);
    const R = L.platz("effekt", o, w1 + w2 + 56, 100); L.fuehrung(R, o, L.clamp(st / 0.5));
    const x = R.x + 28 + w1 + 6, y = R.y + 128;
    const e = L.easeOut(L.clamp(st / 2.2)), gap = L.lerp(120, 0, e);
    c.globalAlpha = L.clamp(st / 0.4);
    c.fillStyle = "#0f72b5"; L.rrect(x - w1 - gap / 2 - 6, y - 110, w1, 56, [12, 0, 0, 12]); c.fill();
    c.fillStyle = "#e8eef5"; L.rrect(x + gap / 2 + 6, y - 110, w2, 56, [0, 12, 12, 0]); c.fill();
    c.fillStyle = "#0f72b5"; c.beginPath(); c.arc(x - gap / 2 - 6, y - 82, 12, -Math.PI / 2, Math.PI / 2); c.fill();
    L.text(f1, x - w1 / 2 - gap / 2 - 6, y - 75, { size: 20, weight: 700, align: "center" });
    L.text(f2, x + w2 / 2 + gap / 2 + 6, y - 75, { size: 20, weight: 700, align: "center", color: "#000824" });
    if (e >= 1) { const g = L.clamp((st - 2.2) / 0.4); c.strokeStyle = `rgba(78,170,235,${1 - g})`; c.lineWidth = 3; L.rrect(x - w1 - 18 - g * 10, y - 122 - g * 10, w1 + w2 + 36 + g * 20, 80 + g * 20, 16); c.stroke(); }
    c.globalAlpha = 1;
  } };

  // 12 Verzug / Strafe — wert "8,7 Mio. €", werteText "Vertragsstrafe"
  SZENEN.verzug = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; L.ortsmarke(o, null); if (st < 0 || !L.sichtbar(o)) return;
    const R = L.platz("effekt", o, 330, 124); L.fuehrung(R, o, L.clamp(st / 0.5));
    const x = R.x + 124, y = R.y + 124;
    c.globalAlpha = L.clamp(st / 0.4); L.ICON.uhr(L, x - 90, y - 90, 34, lt * 3); c.globalAlpha = 1;
    const bx = x - 40, by = y - 30, bw = 220, f = Math.min(0.55, st / 3.2);
    c.fillStyle = "rgba(0,8,36,.8)"; L.rrect(bx - 12, by - 30, bw + 24, 52, 10); c.fill();
    L.text("Lieferung", bx, by - 10, { size: 14, color: "rgba(255,255,255,.7)" });
    c.fillStyle = "rgba(255,255,255,.25)"; L.rrect(bx, by, bw, 8, 4); c.fill();
    c.fillStyle = st > 3.2 ? "#f2b705" : "#4eaaeb"; L.rrect(bx, by, bw * f, 8, 4); c.fill();
    if (st > 3.2) L.ICON.warnung(L, bx + bw * f + 22, by + 10, 0.8 + 0.08 * Math.sin(lt * 6));
    if (a.wert) L.zaehler(a.wert, a.werteText || "Verzug", R.cx, R.y - 50, L.clamp((st - 3.6) / 0.5));
  } };

  // 13 Sabotage / hybride Bedrohung — optional grenze: true (Schranke schließt)
  SZENEN.sabotage = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; if (!L.sichtbar(o)) return;
    const [x, y] = L.P(o);
    if (a.grenze) {
      c.fillStyle = "#e8eef5"; c.fillRect(x - 70, y - 40, 10, 40);
      const w = L.lerp(-1.3, 0, L.easeOut(L.clamp((st - 2.5) / 0.8)));
      c.save(); c.translate(x - 65, y - 34); c.rotate(w); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? "#e03131" : "#fff"; c.fillRect(k * 22, -5, 22, 10); } c.restore();
    } else L.ICON.fabrik(L, x, y, 1.4);
    if (st < 0) return;
    const f = L.clamp(st / 2.4); L.ICON.spion(L, L.lerp(x + 150, x + 55, L.easeOut(f)), y, 1.6, f < 1 ? lt : 0);
    if (st > 2.2) { L.pulsring(x, y - 20, lt * 1.4, "224,49,49", 70); L.ICON.warnung(L, x, y - 70, 1.1, "#e03131"); }
  } };

  // 14 Test / neues Produkt — optional neu "NEU"
  SZENEN.test = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; L.ortsmarke(o, null); if (st < 0 || !L.sichtbar(o)) return;
    const R = L.platz("effekt", o, 320, 150); L.fuehrung(R, o, L.clamp(st / 0.5));
    const sx = R.x + 30, sy = R.y + 120, zx = R.x + 290, zy = sy;
    c.globalAlpha = L.clamp(st / 0.4);
    c.fillStyle = "rgba(0,8,36,.6)"; L.rrect(R.x, R.y, R.w, R.h, 14); c.fill();
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.5; L.rrect(R.x, R.y, R.w, R.h, 14); c.stroke();
    L.ICON.panzer(L, sx, sy, -0.35, 1.6);
    c.strokeStyle = "#fff"; c.lineWidth = 2; for (const r of [18, 11, 4]) { c.beginPath(); c.arc(zx, zy, r, 0, 7); c.stroke(); }
    c.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { const t0 = 0.6 + k * 1.5, f = L.clamp((st - t0) / 0.9); if (f <= 0) continue;
      if (f < 1) { const px = L.lerp(sx + 20, zx, f), py = L.lerp(sy - 10, zy, f) - Math.sin(f * Math.PI) * 90;
        c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(px, py, 4, 0, 7); c.fill(); }
      else { const fe = L.clamp((st - t0 - 0.9) / 0.5); if (fe < 1) { c.fillStyle = `rgba(255,220,120,${1 - fe})`; c.beginPath(); c.arc(zx, zy, 6 + fe * 30, 0, 7); c.fill(); } } }
    const ne = L.easeBack(L.clamp((st - 1.0) / 0.5));
    if (ne > 0) { c.save(); c.translate(sx + 10, sy - 90); c.rotate(-0.15); c.scale(ne, ne); c.fillStyle = "#e03131"; L.rrect(-34, -16, 68, 32, 8); c.fill();
      L.text(a.neu || "NEU", 0, 7, { size: 18, weight: 800, align: "center" }); c.restore(); }
  } };

  // 15 Gesetz / Abstimmung — ja (Prozent), nein (Prozent, optional)
  SZENEN.gesetz = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), c = L.ctx; L.ortsmarke(o, null); if (st < 0 || !L.sichtbar(o)) return;
    const R = L.platz("effekt", o, 330, 116); L.fuehrung(R, o, L.clamp(st / 0.5));
    const x = R.x + 132, y = R.y + 114, k = L.kontrast({ x: x - 132, y: y - 50, w: 64, h: 50 }, "urne");
    c.globalAlpha = L.clamp(st / 0.4); L.ICON.urne(L, x - 100, y, 1.2, k.fuell, k.kontur);
    for (let q = 0; q < 3; q++) { const f = ((st * 0.32 + q / 3) % 1); c.fillStyle = `rgba(255,255,255,${1 - f})`; c.fillRect(x - 108, y - 90 + f * 40, 18, 12); }
    c.globalAlpha = 1;
    if (a.ja !== undefined) {
      const f = L.easeOut(L.clamp((st - 1) / 2.5)), ja = a.ja * f, nein = (a.nein ?? (100 - a.ja)) * f, bx = x - 40, bw = 220;
      c.fillStyle = "rgba(0,8,36,.82)"; L.rrect(bx - 14, y - 112, bw + 28, 104, 12); c.fill();
      [["Ja", ja, "#2f9e44"], ["Nein", nein, "#e03131"]].forEach(([n, v, fa], i) => {
        const yy = y - 84 + i * 42; L.text(n, bx, yy + 6, { size: 17, weight: 700 });
        c.fillStyle = "rgba(255,255,255,.2)"; L.rrect(bx + 52, yy - 8, 130, 16, 8); c.fill();
        c.fillStyle = fa; L.rrect(bx + 52, yy - 8, 130 * v / 100, 16, 8); c.fill();
        L.text(v.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " %", bx + bw, yy + 6, { size: 17, weight: 700, align: "right" }); });
    }
  } };

  // 16 Truppen / Übung / Marine — start {lon,lat}; art "heer" | "marine"
  SZENEN.truppen = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, o = ll(a.ort), s = a.start ? ll(a.start) : o, c = L.ctx;
    L.ortsmarke(o, a.ort.kurz || null); if (st < 0) return;
    const f = L.easeIO(L.clamp(st / 4)), ip = L.linie(s, o, f, { farbe: "rgba(78,170,235,.8)", breite: 3, strich: [10, 6] });
    for (let k = 0; k < 3; k++) {
      const p = L.aufRoute(ip, L.clamp(f - k * 0.06, 0, 1));
      if (a.art === "marine") L.ICON.schiff(L, p.x, p.y, p.ang, 1.3);
      else { c.fillStyle = "#0f72b5"; c.strokeStyle = "#fff"; c.lineWidth = 2; c.fillRect(p.x - 14, p.y - 10, 28, 20); c.strokeRect(p.x - 14, p.y - 10, 28, 20);
        c.beginPath(); c.moveTo(p.x - 14, p.y - 10); c.lineTo(p.x + 14, p.y + 10); c.moveTo(p.x + 14, p.y - 10); c.lineTo(p.x - 14, p.y + 10); c.stroke(); }
    }
  } };

  // 17 Ernster Vorfall — zurückhaltend: keine Explosion, nur ruhige Markierung
  SZENEN.vorfall = {
    abdunkeln: (a, lt) => 0.25 * L_easeOut((lt - 1.8) / 1.5),
    zeichne(a, lt, d, L) {
      const o = ll(a.ort), c = L.ctx; if (!L.sichtbar(o)) return; const [x, y] = L.P(o);
      const e = L.clamp((lt - L.FLUG) / 1.2);
      c.strokeStyle = `rgba(255,255,255,${0.5 * e})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 30 + 4 * Math.sin(lt * 1.5), 0, 7); c.stroke();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
      if (a.ort.kurz) { c.globalAlpha = e; L.text(a.ort.kurz, x, y - 44, { size: 20, weight: 600, align: "center", halo: 5 }); c.globalAlpha = 1; }
    } };

  // 18 Baukasten — wenn keine Szene passt: elemente [{symbol, lon, lat, text}], pfeile [{von, nach}] (Indizes), zaehler {wert, text}
  // symbole: fabrik, dokument, kiste, granate, drohne, rakete, flugzeug, lkw, panzer, schiff, geld, parlament, hochhaus, uhr, warnung, tisch, urne, punkt
  SZENEN.baukasten = { zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, c = L.ctx, el = a.elemente || [];
    if (st < 0) { el.forEach(e => L.ortsmarke(ll(e), null)); return; }
    (a.pfeile || []).forEach((p, i) => { const von = el[p.von], nach = el[p.nach]; if (!von || !nach) return;
      const f = L.easeIO(L.clamp((st - 0.8 - i * 0.6) / 2)); if (f <= 0) return;
      const ip = L.linie(ll(von), ll(nach), f, { farbe: "rgba(78,170,235,.9)", breite: 3 });
      if (f > 0.02) { const q = L.aufRoute(ip, f); c.save(); c.translate(q.x, q.y); c.rotate(q.ang); c.fillStyle = "#4eaaeb";
        c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -7); c.lineTo(-6, 7); c.closePath(); c.fill(); c.restore(); } });
    el.forEach((e, i) => { if (!L.sichtbar(ll(e))) return; const [x, y] = L.P(ll(e)), f = L.easeBack(L.clamp((st - i * 0.4) / 0.6)); if (f <= 0) return;
      c.save(); c.globalAlpha = L.clamp(f);
      const sym = e.symbol || "punkt";
      if (sym === "punkt") L.pulsring(x, y, lt);
      else if (["drohne", "rakete", "flugzeug", "lkw", "panzer", "schiff"].includes(sym)) L.ICON[sym](L, x, y - 10, 0, 1.4 * f);
      else if (sym === "uhr") L.ICON.uhr(L, x, y - 30, 24 * f, lt * 3);
      else if (L.ICON[sym]) L.ICON[sym](L, x, y, 1.1 * f);
      L.ortsmarke(ll(e), null);
      if (e.text) L.text(e.text, x, y + 28, { size: 18, weight: 700, align: "center", halo: 5 });
      c.restore(); });
    // Zähler nahe am Ort (Nutzer 08.12.: stand fest oben rechts, weit weg vom Land)
    if (a.zaehler) {
      const bezug = a.ort && a.ort.lon !== undefined ? ll(a.ort) : el.length ? ll(el[0]) : null;
      const zw = L.zaehlerBreite(a.zaehler.wert, a.zaehler.text || "");
      if (bezug && L.sichtbar(bezug)) { const R = L.platz("zaehler", bezug, zw, 76); L.zaehler(a.zaehler.wert, a.zaehler.text || "", R.cx, R.y + 44, L.clamp((st - 1.5) / 0.5), true); }
      else L.zaehler(a.zaehler.wert, a.zaehler.text || "", L.W / 2 + 150, 190, L.clamp((st - 1.5) / 0.5));
    }
  } };

  // 19 Abflug / Stopp — Fahrzeug startet im Land und fliegt aus dem Bild (z. B. „Ukraine-Hilfe“ verlässt die USA,
  // Truppenabzug). nach {lon,lat} = Richtung (Ziel liegt meist außerhalb des Bildes); optional start {lon,lat} (sonst ort),
  // fahrzeug "flugzeug"|"schiff"|"lkw", flagge (ISO-Nr., Flagge am Fahrzeug), aufschrift "Ukraine-Hilfe", stempel "GESTOPPT"
  SZENEN.abflug = {
  // Flugbahn samt Flagge/Aufschrift und Stempel freihalten (Themenbild stand sonst darauf)
  sperr(a, L) {
    const s = a.start ? ll(a.start) : ll(a.ort), ip = L.d3.geoInterpolate(s, ll(a.nach)), z = [];
    for (let q = 0; q <= 1; q += 0.02) { const p = ip(q); if (!L.sichtbar(p)) break;
      const [px, py] = L.P(p); if (px < -60 || px > L.W + 60 || py < 40) break;
      z.push({ x: px - 60, y: py - 80, w: 120, h: 130 }); }
    if (L.sichtbar(s)) { const [x, y] = L.P(s); z.push({ x: x - 95, y: y - 100, w: 190, h: 60 }); }
    return z;
  },
  zeichne(a, lt, d, L) {
    const st = lt - L.FLUG, c = L.ctx, s = a.start ? ll(a.start) : ll(a.ort), z = ll(a.nach);
    L.ortsmarke(s, a.ort.kurz || null);
    if (st < 0) return;
    const ip = L.d3.geoInterpolate(s, z);
    // Anteil der Strecke, an dem das Fahrzeug das Bild verlässt (bei der aktuellen Kamera)
    let raus = 1;
    for (let q = 0.005; q <= 1; q += 0.005) { const p = ip(q); if (!L.sichtbar(p)) { raus = q; break; }
      const [px, py] = L.P(p); if (px < -60 || px > L.W + 60 || py < 40 || py > L.kartenOben + 40) { raus = q; break; } }
    const dauerFlug = Math.max(3.5, Math.min(6, d - L.FLUG - 2.5));
    const fe = L.clamp((st - 0.6) / dauerFlug), f = Math.pow(fe, 1.6) * raus * 1.08;   // langsam anrollen, dann schneller
    // Spur
    if (f > 0) L.linie(s, ip(Math.min(f, raus)), 1, { farbe: "rgba(255,255,255,.55)", breite: 2.5, strich: [8, 7] });
    if (fe < 1 && f < raus * 1.08) {
      const p = L.aufRoute(ip, Math.max(0.001, f));
      const gr = L.lerp(1.6, 3.0, L.easeOut(L.clamp((st - 0.6) / 1.2)));   // „hebt ab“: wird größer
      const fz = a.fahrzeug === "schiff" ? L.ICON.schiff : a.fahrzeug === "lkw" ? L.ICON.lkw : L.ICON.flugzeug;
      c.save(); c.globalAlpha = L.clamp(st / 0.4);
      c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 12; fz(L, p.x, p.y, p.ang, gr); c.shadowBlur = 0;
      // Flagge und Aufschrift wandern mit (über bzw. unter dem Fahrzeug)
      const fl = a.flagge ? L.flagge(a.flagge) : null;
      if (fl) { const fw = 46, fh = 31, fx = p.x - fw / 2, fy = p.y - 30 - gr * 12 - fh;
        c.fillStyle = "#fff"; L.rrect(fx - 2, fy - 2, fw + 4, fh + 4, 5); c.fill();
        c.save(); L.rrect(fx, fy, fw, fh, 4); c.clip(); c.drawImage(fl, fx, fy, fw, fh); c.restore(); }
      if (a.aufschrift) L.text(a.aufschrift, p.x, p.y + 26 + gr * 10, { size: 22, weight: 800, align: "center", halo: 6 });
      c.restore();
    }
    // optional: Stempel, nachdem das Fahrzeug weg ist
    if (a.stempel) { const es = L.clamp((st - 0.6 - dauerFlug * 0.9) / 0.35); if (es > 0 && L.sichtbar(s)) {
      const [x, y] = L.P(s); c.save(); c.translate(x, y - 70); c.rotate(-0.2); c.scale(L.lerp(2, 1, L.easeOut(es)), L.lerp(2, 1, L.easeOut(es)));
      c.globalAlpha = es; c.fillStyle = "rgba(0,8,36,.7)"; L.rrect(-90, -24, 180, 48, 8); c.fill();
      c.strokeStyle = "#e03131"; c.lineWidth = 4; L.rrect(-90, -24, 180, 48, 8); c.stroke();
      L.text(a.stempel, 0, 10, { size: 26, weight: 800, color: "#ff6b6b", align: "center", spacing: 1 }); c.restore(); } }
  } };

  Lagebild.SZENENLISTE = Object.keys(SZENEN);
})();
