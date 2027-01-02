// Lagebild-Grundbaustein: Globus, Kamera, Kopfzeile, Infokarte, Personenfoto, Zeitachse.
// Die Szenen stehen in szenen.js und melden sich über Lagebild.SZENEN an.
// bild(t) ist deterministisch: gleiches t → gleiches Bild (Grundlage für die Video-Aufnahme).
"use strict";
(function () {
  const W = 720, H = 1280;
  const FLUG = 1.8;                     // Sekunden Kameraflug zu Beginn jedes Abschnitts
  const CX = W / 2, CY = 560, R0 = 290; // Globusmitte und Radius bei Zoom 1
  const FONT = '"Inter", "Segoe UI", Roboto, Arial, sans-serif';
  const FARBE = { navy: "#000824", blau1: "#00213d", blau2: "#00406e", blau3: "#0f72b5", hell: "#4eaaeb",
    rot: "#e03131", gruen: "#2f9e44", gelb: "#f2b705", grau: "#5c6b7a", oliv: "#5b6b3a" };
  const AMPEL = { gruen: [FARBE.gruen, "bestätigt"], gelb: [FARBE.gelb, "teilweise bestätigt"], rot: [FARBE.rot, "unbestätigt"] };

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeBack = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  // Pseudozufall mit festem Startwert (deterministische Bilder)
  const zufall = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function erstelle(canvas, db, zeiten, opt = {}) {
    const SK = canvas.width / W;
    const ctx = canvas.getContext("2d");
    const LAND = topojson.feature(WORLD, WORLD.objects.countries);
    const GRENZEN = topojson.mesh(WORLD, WORLD.objects.countries, (a, b) => a !== b);
    const LAENDER = new Map(LAND.features.map(f => [String(f.id), f]));
    const NETZ = d3.geoGraticule10();
    const proj = d3.geoOrthographic().translate([CX, CY]).clipAngle(90).precision(0.6);
    if (opt.ausschnitt !== false) proj.clipExtent([[-20, -20], [W + 20, H + 20]]);   // nur Sichtbares zeichnen (viel schneller bei Zoom)
    const pfad = d3.geoPath(proj, ctx);
    const BILDER = {};
    const basis = opt.basis || "";
    for (const a of db.abschnitte) if (a.person && a.person.bild) {
      const im = new Image(); im.src = basis + a.person.bild; BILDER[a.id] = im;
    }
    // Flaggen (flag-icons, MIT; Zuordnung in lib/flaggen/flaggen.js): einmal gerastert, dann im Landesumriss gezeichnet
    const FLAGGE = {}, FLAGGEN_BILDER = [];
    const lib = opt.lib || "lib/";
    if (window.FLAGGEN) for (const a of db.abschnitte) for (const id of [].concat(a.land || [], a.flagge || [])) {
      if (FLAGGE[id] || !window.FLAGGEN[id]) continue;
      const im = new Image(); im.src = lib + "flaggen/" + window.FLAGGEN[id] + ".svg";
      FLAGGE[id] = { im, cv: null }; FLAGGEN_BILDER.push(im);
    }
    function flagge(id) {
      const f = FLAGGE[id]; if (!f) return null;
      if (!f.cv) {
        if (!f.im.complete) return null;
        try { const cv = document.createElement("canvas"); cv.width = 960; cv.height = 720; cv.getContext("2d").drawImage(f.im, 0, 0, 960, 720); f.cv = cv; }
        catch (e) { FLAGGE[id] = null; return null; }   // Bild nicht ladbar → ohne Flagge
      }
      return f.cv;
    }
    // Größtes Teilgebiet eines Landes (Frankreich ohne Guayana, USA ohne Alaska …) – bestimmt die Lage der Flagge
    const HAUPT = new Map();
    function hauptteil(id) {
      if (!HAUPT.has(id)) {
        let g = LAENDER.get(id).geometry;
        if (g.type === "MultiPolygon") {
          let best = null, ba = -1;
          for (const c of g.coordinates) { const p = { type: "Polygon", coordinates: c }, ar = d3.geoArea(p); if (ar > ba) { ba = ar; best = p; } }
          g = best;
        }
        HAUPT.set(id, g);
      }
      return HAUPT.get(id);
    }
    // Themenbilder (frei lizenziertes Foto) – Symbolbilder werden gezeichnet
    const THEMEN = {};
    for (const a of db.abschnitte) if (a.themenbild && a.themenbild.datei) {
      const im = new Image(); im.src = basis + a.themenbild.datei; THEMEN[a.id] = im;
    }

    // ---------- Fokus: Zoomstufe nach Reichweite der Meldung ----------
    // lokal = Land/Ort füllt das Bild (Effekte passen ins Land), land = Land mittelgroß (Effekte daneben),
    // region = alle beteiligten Orte im Bild (z. B. Angriff aus Russland), kontinent = Übersicht.
    // land [Breite, Höhe] (Nutzer 09.12.: USA bei NDAA zu klein): breite Länder füllen die Breite, hohe lassen Platz für Bilder
    const FOKUS_ANTEIL = { lokal: 0.8, land: [0.8, 0.55], region: 0.82 };
    function fokusZiel(a) {
      const alt = a.ziel || {}, f = a.fokus;
      const ort = a.ort && a.ort.lon !== undefined ? [a.ort.lon, a.ort.lat] : alt.lon !== undefined ? [alt.lon, alt.lat] : [10, 50];
      if (f === "kontinent") return { lon: ort[0], lat: ort[1], zoom: 1.8 };
      const pk = [];
      for (const id of [].concat(a.land || []).filter(x => LAENDER.has(x))) {
        let [[x0, y0], [x1, y1]] = d3.geoBounds(hauptteil(id)); if (x1 < x0) x1 += 360;
        pk.push([x0, y0], [x1, y1], [x0, y1], [x1, y0]);
      }
      if (!pk.length || f === "region") pk.push(ort);
      if (f === "region") {
        for (const k of ["geber", "teilnehmer", "elemente", "stationen"]) for (const q of a[k] || []) if (q.lon !== undefined) pk.push([q.lon, q.lat]);
        for (const k of ["herkunft", "start", "ende"]) if (a[k] && a[k].lon !== undefined) pk.push([a[k].lon, a[k].lat]);
      }
      if (pk.length === 1) return { lon: ort[0], lat: ort[1], zoom: f === "lokal" ? 12 : f === "land" ? 6 : 3 };
      const lons = pk.map(p => p[0]), lats = pk.map(p => p[1]);
      const mitte = [(Math.min(...lons) + Math.max(...lons)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2];
      const pr = d3.geoOrthographic().rotate([-mitte[0], -mitte[1]]).scale(1).translate([0, 0]);
      const xy = pk.map(p => pr(p)).filter(Boolean);
      const sx = Math.max(1e-4, Math.max(...xy.map(p => p[0])) - Math.min(...xy.map(p => p[0])));
      const sy = Math.max(1e-4, Math.max(...xy.map(p => p[1])) - Math.min(...xy.map(p => p[1])));
      const anteil = FOKUS_ANTEIL[f] || FOKUS_ANTEIL.land;
      const [ax, ay] = [].concat(anteil, anteil);
      const zoom = clamp(Math.min(640 * ax / sx, 740 * ay / sy) / R0, 1.2, 36);
      return { lon: mitte[0], lat: mitte[1], zoom };
    }
    // Abflug: Land (z. B. USA) füllt das Bild, damit das Fahrzeug sichtbar aus dem Bild fliegt
    for (const a of db.abschnitte) if (a.szene === "abflug" && !a.fokus && !a.ziel) a.fokus = "lokal";
    for (const a of db.abschnitte) if (a.fokus) a.ziel = fokusZiel(a);
    // Mindestgröße des Hauptlandes bei ortsfesten Szenen (Nutzer 08.12.: Israel war bei „kontinent“ winzig,
    // Flagge nicht erkennbar). Bewegungs-Szenen mit mehreren Orten (Lieferung, Luftangriff …) bleiben unverändert.
    const ORTSFEST = new Set(["auftrag", "werk", "haushalt", "unternehmen", "kooperation", "verzug", "test", "gesetz", "sabotage", "vorfall", "flugabwehr", "baukasten"]);
    const LAND_MIN = 1.0;    // Zoomstufe „land“ ist das Minimum
    for (const a of db.abschnitte) {
      if (!ORTSFEST.has(a.szene) || !a.ziel || !a.land || !(a.ort && a.ort.lon !== undefined)) continue;
      if (a.szene === "haushalt" && (a.geber || []).length) continue;
      if (a.szene === "baukasten" && (a.pfeile || []).length) continue;
      if (![].concat(a.land).some(x => LAENDER.has(x))) continue;
      const lz = fokusZiel({ ...a, fokus: "land" }), min = lz.zoom * LAND_MIN;
      if (a.ziel.zoom < min) a.ziel = { lon: lz.lon, lat: lz.lat, zoom: min };
    }
    // Termine: Kamera so, dass alle Terminorte über den Terminkarten sichtbar sind (Nutzer 08.12.: Washington fehlte).
    // Liegen die Orte zu weit auseinander, schwenkt die Kamera nacheinander zu den Orten (SZENEN.termine.kamera).
    for (const a of db.abschnitte) {
      if (a.szene !== "termine") continue;
      const pk = (a.termine || []).filter(tm => tm.lon !== undefined).map(tm => [tm.lon, tm.lat]);
      a._schwenk = null; if (!pk.length) continue;
      const unten = 1280 - 34 - a.termine.length * 82 - 40;           // Oberkante der Terminkarten
      const halbH = Math.min(CY - 130, unten - 40 - CY), halbW = W / 2 - 70;
      const lons = pk.map(p => p[0]), lats = pk.map(p => p[1]);
      const mitte = pk.length === 1 ? pk[0] : d3.geoCentroid({ type: "MultiPoint", coordinates: pk });
      const weit = pk.some(p => d3.geoDistance(p, mitte) > 1.15);      // > ≈ 66°: nicht mehr gut auf einer Halbkugel
      if (weit) { a._schwenk = pk.map(p => ({ lon: p[0], lat: p[1], zoom: 3 })); a.ziel = a._schwenk[0]; continue; }
      const pr = d3.geoOrthographic().rotate([-mitte[0], -mitte[1]]).scale(1).translate([0, 0]);
      const xy = pk.map(p => pr(p));
      const sx = Math.max(...xy.map(p => Math.abs(p[0]))), sy = Math.max(...xy.map(p => Math.abs(p[1])));
      const zoom = clamp(Math.min(halbW / Math.max(sx, 1e-4), halbH / Math.max(sy, 1e-4)) / R0, 1.05, a.ziel && a.ziel.zoom > 6 ? a.ziel.zoom : 6);
      a.ziel = { lon: mitte[0], lat: mitte[1], zoom };
    }

    // ---------- Zeitachse ----------
    // zeiten: {abschnittId: Startsekunde, _dauer} aus der Vertonung; sonst a.dauer bzw. Schätzung aus Textlänge
    let beginn, dauer, gesamt;
    if (zeiten) {
      beginn = db.abschnitte.map((a, i) => i === 0 ? 0 : Math.max(0, zeiten[a.id] - 0.4));
      gesamt = zeiten._dauer + 1.5;
    } else {
      beginn = []; let s = 0;
      for (const a of db.abschnitte) { beginn.push(s); s += a.dauer || Math.max(4, (a.text || "").length / 13 + 1); }
      gesamt = s;
    }
    dauer = beginn.map((b, i) => (i + 1 < beginn.length ? beginn[i + 1] : gesamt) - b);
    const abschnittBei = t => { for (let i = beginn.length - 1; i >= 0; i--) if (t >= beginn[i]) return i; return 0; };
    // Personenfoto nur, wenn der Name fällt – ab diesem Zeitpunkt für einige Sekunden.
    // Zeitpunkt aus der Vertonung ("<id>@person"), sonst aus der Stelle im Text geschätzt.
    const nameStelle = (text, name) => {
      if (!text || !name) return -1; const i = text.indexOf(name); if (i >= 0) return i;
      const nach = name.trim().split(/\s+/).pop();
      const m = new RegExp("(^|[^\\p{L}])" + nach.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "u").exec(text);
      return m ? m.index + m[1].length : -1;
    };
    const NAMENZEIT = db.abschnitte.map((a, i) => {
      if (!a.person) return null;
      if (zeiten) return zeiten[a.id + "@person"] ?? null;
      const p = nameStelle(a.text, a.person.name); if (p < 0) return null;
      return beginn[i] + 0.4 + p / a.text.length * Math.max(0, dauer[i] - 0.8);
    });
    const PERSON_SEK = 6;
    // Zitat (optional, nur zentrale Aussagen): Sprechblase, solange Florian es spricht, plus 1,5 s
    const ZITAT_NACH = 1.5;
    const ZITAT = db.abschnitte.map((a, i) => {
      const z = a.person && a.person.zitat; if (!z || !a.text) return null;
      const p = a.text.indexOf(z); if (p < 0) return null;
      const schaetz = q => beginn[i] + 0.4 + q / a.text.length * Math.max(0, dauer[i] - 0.8);
      let von = zeiten ? zeiten[a.id + "@zitat"] : null; if (von == null) von = schaetz(p);
      let bis = zeiten ? zeiten[a.id + "@zitatEnde"] : null; if (bis == null || bis <= von) bis = von + z.length / 16.6;
      return { text: z, von, bis };
    });

    // ---------- Kamera ----------
    function kamera(i, lt) {
      const a = db.abschnitte[i], z = a.ziel, d = dauer[i];
      let k = { lon: z.lon, lat: z.lat, zoom: z.zoom };
      const S = SZENEN[a.szene];
      if (S && S.kamera) k = S.kamera(a, lt, d, k, L) || k;
      else if (a.szene === "intro") k = { lon: z.lon - (d - lt) * 5, lat: z.lat, zoom: z.zoom };
      else if (a.szene === "ende") k = { lon: z.lon + Math.max(0, lt - FLUG) * 6, lat: z.lat, zoom: z.zoom };
      else k.zoom *= 1 + 0.07 * clamp((lt - FLUG) / Math.max(1, d - FLUG));
      if (i === 0 || lt >= FLUG) return k;
      const v = kamera(i - 1, dauer[i - 1]);
      const e = easeIO(clamp(lt / FLUG));
      const dist = d3.geoDistance([v.lon, v.lat], [k.lon, k.lat]);
      const [lon, lat] = d3.geoInterpolate([v.lon, v.lat], [k.lon, k.lat])(e);
      const hop = Math.min(1.3, dist * 2.4);
      const zoom = Math.exp(lerp(Math.log(v.zoom), Math.log(k.zoom), e) - hop * Math.sin(Math.PI * e));
      return { lon, lat, zoom };
    }

    // ---------- Zeichenhilfen ----------
    function sichtbar(ll) { const r = proj.rotate(); return d3.geoDistance(ll, [-r[0], -r[1]]) < Math.PI / 2 - 0.02; }
    const P = ll => proj(ll);
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function text(s, x, y, { size = 20, weight = 400, color = "#fff", align = "left", base = "alphabetic", halo = 0, spacing = 0 } = {}) {
      ctx.font = `${weight} ${size}px ${FONT}`;
      ctx.textAlign = align; ctx.textBaseline = base;
      if (spacing) ctx.letterSpacing = spacing + "px";
      if (halo) { ctx.lineWidth = halo; ctx.strokeStyle = "rgba(0,8,36,.85)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); }
      ctx.fillStyle = color; ctx.fillText(s, x, y);
      ctx.letterSpacing = "0px";
    }
    function breite(s, size, weight = 400) { ctx.font = `${weight} ${size}px ${FONT}`; return ctx.measureText(s).width; }
    function umbruch(s, maxW, size, weight) {
      ctx.font = `${weight} ${size}px ${FONT}`;
      const z = []; let l = "";
      for (const x of s.split(" ")) { const t = l ? l + " " + x : x; if (ctx.measureText(t).width > maxW && l) { z.push(l); l = x; } else l = t; }
      if (l) z.push(l); return z;
    }
    // ---------- Belegte Flächen: nichts Wesentliches verdecken ----------
    // BELEGT: Rechtecke im aktuellen Bild (Kopf, Infokarte, Person, platzierte Effekte, Beschriftungen).
    let BELEGT = [];
    const schnitt = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    function ortsmarke(ll, name, alpha = 1) {
      if (!sichtbar(ll)) return;
      const [x, y] = P(ll);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
      if (name) {
        // Beschriftung dorthin, wo sie nichts überdeckt und nicht verdeckt wird: rechts oben, links oben, rechts unten, links unten
        const tw = breite(name, 19, 600) + 8;
        const lagen = [[x + 12, y - 10], [x - 12 - tw + 8, y - 10], [x + 12, y + 26], [x - 12 - tw + 8, y + 26]];
        const kast = ([lx, ly]) => ({ x: lx - 4, y: ly - 21, w: tw, h: 28 });
        const gut = lagen.find(l => !BELEGT.some(b => schnitt(kast(l), b) > 20)) || lagen[0];
        text(name, gut[0], gut[1], { size: 19, weight: 600, halo: 5 });
        BELEGT.push(kast(gut));
      }
      ctx.globalAlpha = 1;
    }
    function pulsring(x, y, t, farbe = "255,255,255", r = 46) {
      for (let k = 0; k < 3; k++) {
        const f = ((t * 0.7 + k / 3) % 1);
        ctx.strokeStyle = `rgba(${farbe},${0.55 * (1 - f)})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, 8 + f * r, 0, 7); ctx.stroke();
      }
    }
    function linie(von, nach, f, { farbe = "rgba(78,170,235,.9)", breite: lw = 3, strich = null } = {}) {
      const ip = d3.geoInterpolate(von, nach);
      ctx.strokeStyle = farbe; ctx.lineWidth = lw; if (strich) ctx.setLineDash(strich);
      ctx.beginPath(); pfad({ type: "LineString", coordinates: d3.range(0, f + 0.001, 0.02).map(ip) }); ctx.stroke();
      ctx.setLineDash([]);
      return ip;
    }
    // Position + Richtung entlang einer Großkreisroute
    function aufRoute(ip, f) {
      const p1 = P(ip(f)), p0 = P(ip(Math.max(0, f - 0.01))), p2 = P(ip(Math.min(1, f + 0.01)));
      return { x: p1[0], y: p1[1], ang: Math.atan2(p2[1] - p0[1], p2[0] - p0[0]) };
    }
    const zaehlerBreite = (wert, beschriftung) => Math.max(breite(wert, 34, 800), breite(beschriftung, 16, 600)) + 36;
    // fest = Lage schon über platz() bestimmt (nahe am Ort) → nicht mehr ausweichen
    function zaehler(wert, beschriftung, x, y, e, fest = false) {
      if (e <= 0) return;
      const w = zaehlerBreite(wert, beschriftung);
      // Ausweichen: Person, Infokarte, Effekte und Beschriftungen bleiben frei (erst nach oben, dann nach unten versetzen)
      x = clamp(x, w / 2 + 16, W - w / 2 - 16);
      const unten = L.kartenOben - 8;
      if (!fest) for (const dy of [0, -90, 90, -180, 180, -270, 270, -360]) {
        const r = { x: x - w / 2, y: y + dy - 44, w, h: 76 };
        if (r.y >= 104 && r.y + r.h <= unten && !BELEGT.some(b => schnitt(r, b) > 30)) { y += dy; break; }
      }
      if (!fest) BELEGT.push({ x: x - w / 2, y: y - 44, w, h: 76 });
      ctx.globalAlpha = e;
      ctx.fillStyle = "rgba(0,8,36,.82)"; rrect(x - w / 2, y - 44, w, 76, 14); ctx.fill();
      text(wert, x, y, { size: 34, weight: 800, align: "center" });
      text(beschriftung, x, y + 22, { size: 16, weight: 600, align: "center", color: "rgba(255,255,255,.75)" });
      ctx.globalAlpha = 1;
    }

    // ---------- Globus ----------
    // Kugel (Ozean, Netz, Land) und Grenzen – direkt oder über den Zwischenspeicher
    function kugel(c, r) {
      const oz = c.createRadialGradient(CX - r * .3, CY - r * .35, r * .1, CX, CY, r);
      oz.addColorStop(0, "#0a3a6b"); oz.addColorStop(1, "#021634");
      c.fillStyle = oz; c.beginPath(); pfadAuf(c, { type: "Sphere" }); c.fill();
      c.strokeStyle = "rgba(255,255,255,.06)"; c.lineWidth = 1; c.beginPath(); pfadAuf(c, NETZ); c.stroke();
      c.fillStyle = "#1d5a8f"; c.beginPath(); pfadAuf(c, LAND); c.fill();
    }
    function grenzen(c) { c.strokeStyle = "rgba(200,225,255,.35)"; c.lineWidth = 0.8; c.beginPath(); pfadAuf(c, GRENZEN); c.stroke(); }
    const pfadAuf = (c, obj) => { pfad.context(c); pfad(obj); pfad.context(ctx); };

    // Zwischenspeicher: Steht die Kamera still (nur langsamer Zoom), wird die Karte einmal etwas größer gezeichnet
    // und danach nur noch verkleinert eingesetzt – spart die Neuberechnung der Weltkarte in ca. 80 % der Bilder.
    const SMIN = 0.8;   // bis zu dieser Verkleinerung wird der Zwischenspeicher genutzt
    const BX0 = CX - CX / SMIN, BY0 = CY - CY / SMIN, BW = W / SMIN, BH = H / SMIN;
    let speicher = null, letzteDrehung = "";
    function ausSpeicher(k, r) {
      const dreh = k.lon.toFixed(5) + "," + k.lat.toFixed(5);
      const ruhig = dreh === letzteDrehung; letzteDrehung = dreh;
      if (opt.zwischenspeicher === false || !ruhig) return false;
      if (!speicher || speicher.dreh !== dreh || r > speicher.r || r < speicher.r * SMIN) {
        const rc = r * 1.08;   // Reserve für den langsamen Zoom (+7 % je Szene)
        const mk = () => { const cv = document.createElement("canvas"); cv.width = Math.ceil(BW * SK); cv.height = Math.ceil(BH * SK);
          const c = cv.getContext("2d"); c.setTransform(SK, 0, 0, SK, -BX0 * SK, -BY0 * SK); return [cv, c]; };
        const [a, ca] = speicher?.dreh === dreh ? [speicher.a, speicher.ca] : mk(), [b, cb] = speicher?.dreh === dreh ? [speicher.b, speicher.cb] : mk();
        for (const c of [ca, cb]) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, a.width, a.height); c.restore(); }
        const ext = proj.clipExtent();
        proj.scale(rc).clipExtent([[BX0 - 20, BY0 - 20], [BX0 + BW + 20, BY0 + BH + 20]]);
        kugel(ca, rc); grenzen(cb);
        proj.scale(r).clipExtent(ext);
        speicher = { dreh, r: rc, a, ca, b, cb };
      }
      return true;
    }
    function speicherBild(ebene, r) {
      const s = r / speicher.r;
      ctx.drawImage(ebene, CX + (BX0 - CX) * s, CY + (BY0 - CY) * s, BW * s, BH * s);
    }

    // Hervorgehobenes Land: blaue Fläche, darüber die Landesflagge (wischt von links ein), weißer Rand
    function landFlagge(id, t, seit) {
      const geo = LAENDER.get(id), fl = flagge(id);
      ctx.fillStyle = `rgba(78,170,235,${0.55 + 0.15 * Math.sin(t * 3)})`;
      ctx.beginPath(); pfad(geo); ctx.fill();
      if (!fl) return;
      const [[x0, y0], [x1, y1]] = pfad.bounds(hauptteil(id));
      const bw = x1 - x0, bh = y1 - y0;
      if (!(bw > 0 && bh > 0 && isFinite(bw) && isFinite(bh))) return;
      const e = easeOut(clamp(seit / 0.8));
      if (e <= 0) return;
      // Flagge deckt das Hauptgebiet ab; leichtes Strecken (Seitenverhältnis 0,85–2,1) statt starkem Beschnitt
      const fa = clamp(bw / bh, 0.85, 2.1), fh = Math.max(bh, bw / fa), fw = fh * fa;
      ctx.save();
      ctx.beginPath(); pfad(geo); ctx.clip();
      ctx.beginPath(); ctx.rect(x0 - 2, -20, (bw + 4) * e, H + 40); ctx.clip();
      ctx.globalAlpha = 0.92;
      ctx.drawImage(fl, (x0 + x1) / 2 - fw / 2, (y0 + y1) / 2 - fh / 2, fw, fh);
      ctx.restore();
      ctx.strokeStyle = `rgba(255,255,255,${0.85 * e})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); pfad(geo); ctx.stroke();
    }

    function globus(k, landId, t, abdunkeln = 0, landSeit = 0) {
      proj.rotate([-k.lon, -k.lat, 0]).scale(R0 * k.zoom);
      const r = proj.scale();
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#00102e"); bg.addColorStop(1, "#000514");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const at = ctx.createRadialGradient(CX, CY, r * 0.95, CX, CY, r * 1.12);
      at.addColorStop(0, "rgba(15,114,181,.45)"); at.addColorStop(1, "rgba(15,114,181,0)");
      ctx.fillStyle = at; ctx.beginPath(); ctx.arc(CX, CY, r * 1.12, 0, 7); ctx.fill();
      const gespeichert = ausSpeicher(k, r);
      if (gespeichert) speicherBild(speicher.a, r); else kugel(ctx, r);
      for (const id of [].concat(landId || [])) if (LAENDER.has(id)) landFlagge(id, t, landSeit);
      if (gespeichert) speicherBild(speicher.b, r); else grenzen(ctx);
      if (abdunkeln > 0) { ctx.fillStyle = `rgba(0,8,36,${abdunkeln})`; ctx.fillRect(0, 0, W, H); }
    }
    function landUmriss(id, farbe, lw = 3) {
      if (!LAENDER.has(id)) return;
      ctx.strokeStyle = farbe; ctx.lineWidth = lw; ctx.beginPath(); pfad(LAENDER.get(id)); ctx.stroke();
    }

    // ---------- Kopf, Infokarte, Personenfoto ----------
    function kopf(t, mitText = true) {
      const n = db.abschnitte.length, gap = 6, x0 = 28, bw = (W - 2 * x0 - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) {
        const f = clamp((t - beginn[i]) / dauer[i]);
        ctx.fillStyle = "rgba(255,255,255,.25)"; rrect(x0 + i * (bw + gap), 22, bw, 5, 3); ctx.fill();
        ctx.fillStyle = "#fff"; rrect(x0 + i * (bw + gap), 22, bw * f, 5, 3); ctx.fill();
      }
      if (!mitText) return;
      text("LAGEBILD · WEAPON & AMMUNITION", 28, 62, { size: 17, weight: 700, color: "rgba(255,255,255,.9)", spacing: 1.5 });
      text(db.datum || "", 28, 86, { size: 15, color: "rgba(255,255,255,.6)" });
    }
    function infokarte(a, st) {
      if (!a.kategorie) return;
      const e = easeOut(clamp((st - 0.1) / 0.6));
      if (e <= 0) return;
      const x = 28, w = W - 56, fakten = (a.fakten || []).slice(0, 3);
      const zl = umbruch(a.titel || "", w - 48, 31, 700).slice(0, 2);
      const h = 150 + zl.length * 37 + fakten.length * 30, y = H - h - 34 + (1 - e) * 80;
      ctx.globalAlpha = e;
      ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 24;
      ctx.fillStyle = "#ffffff"; rrect(x, y, w, h, 22); ctx.fill(); ctx.shadowBlur = 0;
      const kat = a.kategorie.toUpperCase();
      ctx.font = `700 17px ${FONT}`; ctx.letterSpacing = "1px";
      const kw = ctx.measureText(kat).width + 26; ctx.letterSpacing = "0px";
      ctx.fillStyle = a.kategorieFarbe || FARBE.blau3; rrect(x + 24, y + 22, kw, 32, 16); ctx.fill();
      text(kat, x + 24 + kw / 2, y + 44, { size: 17, weight: 700, align: "center", spacing: 1 });
      if (a.ampel) {
        const [farbe, wort] = AMPEL[a.ampel] || AMPEL.gelb;
        ctx.fillStyle = farbe; ctx.beginPath(); ctx.arc(x + kw + 48, y + 38, 8, 0, 7); ctx.fill();
        text(wort, x + kw + 62, y + 44, { size: 17, color: "#4a5a6a" });
      }
      // kleine Flagge(n) vor dem Ortsnamen – auch bei kleinen Ländern gut erkennbar
      let ox = x + 24;
      for (const id of [].concat(a.land || []).slice(0, 3)) {
        const fl = flagge(id); if (!fl) continue;
        ctx.save(); rrect(ox, y + 68, 30, 22, 4); ctx.clip(); ctx.drawImage(fl, ox, y + 68, 30, 22.5); ctx.restore();
        ctx.strokeStyle = "rgba(0,8,36,.18)"; ctx.lineWidth = 1; rrect(ox, y + 68, 30, 22, 4); ctx.stroke();
        ox += 38;
      }
      text(a.ort ? a.ort.name : "", ox + (ox > x + 24 ? 2 : 0), y + 86, { size: 18, color: FARBE.grau, weight: 600 });
      zl.forEach((l, i) => text(l, x + 24, y + 124 + i * 37, { size: 31, weight: 700, color: FARBE.navy }));
      const fy = y + 124 + zl.length * 37 + 10;
      fakten.forEach((f, i) => {
        const fe = clamp((st - 0.9 - i * 0.5) / 0.4); if (fe <= 0) return;
        ctx.globalAlpha = e * fe;
        ctx.fillStyle = FARBE.blau3; ctx.beginPath(); ctx.arc(x + 32, fy + i * 30 - 7, 4, 0, 7); ctx.fill();
        text(f, x + 46, fy + i * 30, { size: 20, color: FARBE.blau2, weight: 600 });
      });
      ctx.globalAlpha = 1;
    }
    // Personenfoto: nur wenn ein (frei lizenziertes) Bild geladen ist – sonst wird nichts angezeigt
    function personZeigbar(i) { const a = db.abschnitte[i], im = BILDER[a.id]; return !!(a.person && im && im.complete && im.naturalWidth && NAMENZEIT[i] !== null); }
    // Foto (ab Namensnennung) und/oder Zitat-Sprechblase (solange das Zitat gesprochen wird) – Bereich oben links, y 150–310.
    // Mit Zitat und Foto steht Name/Rolle von Anfang an UNTER dem Foto (bis y ≈ 350), die Blase rechts daneben –
    // nichts wird überdeckt, nichts doppelt.
    const PX = 92, PY = 230, PR = 64, ZONE = [150, 310];
    const personUnten = i => personZeigbar(i) && !!ZITAT[i];
    function personKarte(a, t) {
      const i = db.abschnitte.indexOf(a); if (i < 0) return;
      const foto = personZeigbar(i), z = ZITAT[i];
      if (!foto && !z) return;
      const nz = foto ? NAMENZEIT[i] : null;
      const start = nz != null ? (z ? Math.min(nz, z.von) : nz) : z.von;
      const schluss = beginn[i] + dauer[i] - 0.6;   // vor dem Kameraflug zum nächsten Abschnitt ausgeblendet
      const zAus = z ? Math.max(z.von + 1, Math.min(z.bis + ZITAT_NACH, schluss)) : 0;   // ganz ausgeblendet bis Abschnittsende
      const ende = Math.max(nz != null ? Math.min(nz + PERSON_SEK, Math.max(schluss, nz + 2)) : 0, zAus);
      const pe = easeOut(clamp((t - start + 0.2) / 0.4)) * (1 - clamp((t - ende) / 0.6)); if (pe <= 0) return;
      const ze = z ? easeOut(clamp((t - z.von + 0.2) / 0.4)) * (1 - clamp((t - zAus) / 0.6)) : 0;
      const unten = foto && !!z;
      if (foto) {
        const im = BILDER[a.id];
        ctx.globalAlpha = pe;
        const bezug = a.person.ort || (a.ort && [a.ort.lon, a.ort.lat]);
        const ll = Array.isArray(bezug) ? bezug : bezug && [bezug.lon, bezug.lat];
        if (ll && sichtbar(ll)) { const [bx, by] = P(ll); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(PX, unten ? PY + PR + 124 - PR : PY + PR); ctx.lineTo(bx, by); ctx.stroke(); }
        ctx.save(); ctx.beginPath(); ctx.arc(PX, PY, PR, 0, 7); ctx.clip();
        const sc = (PR * 2) / Math.min(im.naturalWidth, im.naturalHeight * 0.8);
        ctx.drawImage(im, PX - im.naturalWidth * sc / 2, PY - PR - 4, im.naturalWidth * sc, im.naturalHeight * sc);
        ctx.restore();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(PX, PY, PR, 0, 7); ctx.stroke();
        if (unten) {
          text(a.person.name, 28, PY + PR + 30, { size: 21, weight: 700, halo: 6 });
          if (a.person.rolle) text(a.person.rolle, 28, PY + PR + 52, { size: 15, color: "rgba(255,255,255,.8)", halo: 5 });
        } else {
          text(a.person.name, PX + PR + 18, PY - 6, { size: 26, weight: 700, halo: 6 });
          if (a.person.rolle) text(a.person.rolle, PX + PR + 18, PY + 22, { size: 17, color: "rgba(255,255,255,.8)", halo: 5 });
        }
      }
      if (ze > 0) sprechblase(a, z.text, foto, pe * ze, ze);
      ctx.globalAlpha = 1;
    }
    function sprechblase(a, zitat, foto, alpha, e) {
      const x = foto ? PX + PR + 16 : 28, w = W - 28 - x, pad = 18;
      let size = 22, zl = [];
      for (size of [22, 20, 18]) { zl = umbruch("„" + zitat + "“", w - 2 * pad, size, 600); if (zl.length <= (size > 18 ? 3 : 4)) break; }
      zl = zl.slice(0, 4);
      const lh = Math.round(size * 1.3), h = pad * 2 + zl.length * lh + (foto ? 0 : 24);
      let y = clamp(PY - h / 2, ZONE[0], ZONE[1] - h) + (1 - e) * 10;
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 18;
      ctx.fillStyle = "#fff"; rrect(x, y, w, h, 16); ctx.fill();
      if (foto) { const ty = clamp(PY, y + 18, y + h - 18); ctx.beginPath(); ctx.moveTo(x + 1, ty - 11); ctx.lineTo(x - 13, ty); ctx.lineTo(x + 1, ty + 11); ctx.closePath(); ctx.fill(); }
      ctx.shadowBlur = 0;
      zl.forEach((l, k) => text(l, x + pad, y + pad + size - 2 + k * lh, { size, weight: 600, color: FARBE.navy }));
      if (foto) return;   // Name/Rolle stehen unter dem Foto
      let wer = "– " + a.person.name + (a.person.rolle ? ", " + a.person.rolle : "");
      while (breite(wer, 15, 600) > w - 2 * pad && wer.length > 10) wer = wer.slice(0, -2).trimEnd() + "…";
      text(wer, x + pad, y + h - pad + 2, { size: 15, weight: 600, color: FARBE.grau });
    }

    // ---------- Platzierung von Effekten und Bildern ----------
    // Oberkante der Infokarte (wie in infokarte berechnet); ohne Karte fast Bildunterkante
    function kartenOben(a) {
      const S = SZENEN[a.szene] || SZENEN.baukasten;
      if (S.karte === false || !a.kategorie) return S.unterkante ? S.unterkante(a) : H - 20;
      const zl = umbruch(a.titel || "", W - 56 - 48, 31, 700).slice(0, 2);
      return H - (150 + zl.length * 37 + (a.fakten || []).slice(0, 3).length * 30) - 34;
    }
    // Feste Sperrflächen eines Abschnitts: Kopfzeile, Infokarte, Person/Zitat
    const SPERR = new Map();
    function sperrzonen(i) {
      if (SPERR.has(i)) return SPERR.get(i);
      const a = db.abschnitte[i], z = [{ x: 0, y: 0, w: W, h: 100 }];
      const ko = kartenOben(a); if (ko < H - 20) z.push({ x: 0, y: ko - 12, w: W, h: H - ko + 12 });
      if (ZITAT[i] || personUnten(i)) z.push({ x: 0, y: 140, w: W, h: personUnten(i) ? 225 : 180 });
      else if (personZeigbar(i)) z.push({ x: 0, y: 150, w: 450, h: 165 });
      SPERR.set(i, z); return z;
    }
    function landBox(a) {
      const id = [].concat(a.land || []).find(x => LAENDER.has(x)); if (!id) return null;
      const [[x0, y0], [x1, y1]] = pfad.bounds(hauptteil(id));
      return isFinite(x0) && isFinite(y1) && x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
    }
    // Platz für ein w×h-Element zum Ort o: passt es (großer Zoom) ins Land → größtenteils im Land;
    // sonst daneben mit leichter Überlappung der Grenze. Kopf, Infokarte, Person und schon platzierte Elemente bleiben frei.
    // Einmal je Abschnitt berechnet (Kamera nach dem Anflug) und danach mit der Karte mitgeführt → kein Springen.
    const PLATZ = new Map();
    function platz(key, o, w, h) {
      const i = L.i, id = i + ":" + key;
      if (!PLATZ.has(id)) PLATZ.set(id, berechnePlatz(i, o, w, h, key));
      const p = PLATZ.get(id), [ox, oy] = P(o), s = proj.scale() / p.r;
      const r = { x: ox + p.dx * s - w / 2, y: oy + p.dy * s - h / 2, w, h, innen: p.innen };
      r.cx = r.x + w / 2; r.cy = r.y + h / 2;
      BELEGT.push(r); return r;
    }
    function berechnePlatz(i, o, w, h, key) {
      const a = db.abschnitte[i], rot = proj.rotate(), sc = proj.scale();
      const k = kamera(i, Math.min(dauer[i], FLUG + 0.3));
      proj.rotate([-k.lon, -k.lat, 0]).scale(R0 * k.zoom);
      const [ox, oy] = P(o), LB = landBox(a), B = LB || { x: ox - 22, y: oy - 22, w: 44, h: 44 };
      const ov = LB ? 0.15 : 0;
      const frei = { x: 16, y: 104, w: W - 32, h: kartenOben(a) - 116 };
      const sperr = sperrzonen(i).concat([...PLATZ].filter(([key]) => key.startsWith(i + ":")).map(([, p]) => p.ref));
      for (const q of a.geber || []) { const [gx, gy] = P([q.lon, q.lat]); sperr.push({ x: gx - 8, y: gy - 32, w: breite(q.name || "", 19, 600) + 30, h: 42 }); }
      // Baukasten-Symbole samt Beschriftung freihalten (Zähler stand sonst auf dem Parlament)
      for (const q of a.elemente || []) { const [gx, gy] = P([q.lon, q.lat]), tw = Math.max(90, breite(q.text || "", 18, 700) + 12);
        sperr.push({ x: gx - tw / 2, y: gy - 80, w: tw, h: 120 }); }
      // Themenbild (Nutzer 09.12.: Fotos verdeckten Land, Kuppel, Fabrik, Flugzeug): ganz im Land (wenn es hineinpasst) oder
      // ganz daneben – nie halb über der Grenze. Überdeckung anderer Anzeigen ist ausgeschlossen: Ort samt Szenen-Grafik
      // (Kuppel der Flugabwehr r ≈ 110), schon platzierte Effekte/Zähler und Flächen, die die Szene meldet (Flugbahn beim Abflug).
      const aussen = key === "themenbild";
      if (aussen) {
        sperr.push({ x: ox - 115, y: oy - 115, w: 230, h: 150 });
        const S = SZENEN[a.szene]; if (S && S.sperr) for (const z of S.sperr(a, L) || []) sperr.push(z);
      }
      const kand = [];
      if (LB && B.w >= w * 1.05 && B.h >= h * 1.05)
        for (const fx of [0.5, 0.25, 0.75, 0, 1]) for (const fy of [0.5, 0.25, 0.75, 0, 1]) kand.push({ x: B.x + (B.w - w) * fx, y: B.y + (B.h - h) * fy, innen: true });
      // Anteil eines Rechtecks, der wirklich auf der Landfläche liegt (Stichproben im Raster)
      const landGeo = LB && LAENDER.get([].concat(a.land).find(x => LAENDER.has(x)));
      // Themenbild: feineres Raster samt Rand (sonst rutschten Küstenstreifen wie Florida durch) – nur wenn der Rahmen das Land berührt
      // Landmaske einmal zeichnen (Viertelauflösung) statt tausender geoContains-Aufrufe (USA war sonst zu langsam)
      let maske = null;
      if (landGeo && aussen) {
        const mc = document.createElement("canvas"); mc.width = W / 4; mc.height = H / 4;
        const mx = mc.getContext("2d", { willReadFrequently: true }); mx.scale(0.25, 0.25); mx.beginPath();
        pfad.context(mx); pfad(landGeo); pfad.context(ctx); mx.fill();
        maske = mx.getImageData(0, 0, mc.width, mc.height).data;
      }
      const anLand = (x, y) => { const px = Math.floor(x / 4), py = Math.floor(y / 4);
        return px >= 0 && py >= 0 && px < W / 4 && py < H / 4 && maske[(py * W / 4 + px) * 4 + 3] > 0; };
      const imLand = (r, fein) => { if (!landGeo) return 0; if (fein && !schnitt(r, B)) return 0;
        const nx = fein ? 12 : 6, ny = fein ? 9 : 4; let n = 0;
        for (let gx = 0; gx < nx; gx++) for (let gy = 0; gy < ny; gy++) {
          const fx = fein ? gx / (nx - 1) : (gx + 0.5) / nx, fy = fein ? gy / (ny - 1) : (gy + 0.5) / ny;
          const X = r.x + fx * r.w, Y = r.y + fy * r.h;
          if (maske) { if (anLand(X, Y)) n++; continue; }
          const q = proj.invert([X, Y]); if (q && d3.geoContains(landGeo, q)) n++; } return n / (nx * ny); };
      const cx = clamp(ox - w / 2, B.x - w * 0.4, B.x + B.w - w * 0.6), cy = clamp(oy - h / 2, B.y - h * 0.4, B.y + B.h - h * 0.6);
      const re = B.x + B.w - w * ov, li = B.x - w + w * ov, ob = B.y - h + h * ov, un = B.y + B.h - h * ov;
      kand.push({ x: re, y: cy }, { x: li, y: cy }, { x: cx, y: ob }, { x: cx, y: un }, { x: re, y: ob }, { x: li, y: ob }, { x: re, y: un }, { x: li, y: un });
      // Themenbild: zusätzlich ein Raster über die freie Fläche – findet Lücken abseits von Land und Grafiken
      if (aussen) for (let gx = frei.x; gx <= frei.x + frei.w - w; gx += 24) for (let gy = frei.y; gy <= frei.y + frei.h - h; gy += 24) kand.push({ x: gx, y: gy });
      let best = kand[0], bs = Infinity;
      for (const c of kand) {
        const r = { x: c.x, y: c.y, w, h }, fl = w * h;
        let s = (fl - schnitt(r, frei)) / fl * 40;
        for (const z of sperr) s += schnitt(r, z) / fl * (aussen ? 1000 : 60);
        let ganzImLand = false;
        if (LB) { const al = imLand(r, aussen); ganzImLand = aussen && al >= 0.97;
          s += aussen ? (ganzImLand || al === 0 ? 0 : 3 + Math.min(al, 1 - al) * 120) : c.innen ? (1 - al) * 10 : Math.max(0, al - 0.2) * 20; }
        c.ganz = ganzImLand;
        s += Math.hypot(r.x + w / 2 - ox, r.y + h / 2 - oy) / 400 - (c.innen || ganzImLand ? 0.5 : 0);
        if (s < bs) { bs = s; best = c; }
      }
      const p = { dx: best.x + w / 2 - ox, dy: best.y + h / 2 - oy, r: proj.scale(), innen: aussen ? !!best.ganz : !!best.innen, ref: { x: best.x, y: best.y, w, h } };
      proj.rotate(rot).scale(sc);
      return p;
    }
    // Gestrichelte Hinweislinie vom ausgelagerten Element zum Ort
    function fuehrung(r, o, alpha = 1) {
      if (r.innen || !sichtbar(o) || alpha <= 0) return;
      const [ox, oy] = P(o), nx = clamp(ox, r.x, r.x + r.w), ny = clamp(oy, r.y, r.y + r.h);
      if (Math.hypot(nx - ox, ny - oy) < 8) return;
      ctx.globalAlpha = alpha * 0.85; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(ox, oy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // Abgestimmte Symbolfarbe: dunkles oder helles Symbol – je nachdem, was sich vom Untergrund (Flagge, Karte) besser abhebt.
    // Die Kontur in der Gegenfarbe hält das Symbol auch auf gemischtem Grund (z. B. Trikolore) lesbar.
    const DUNKEL = "#0b2341", HELL = "#eef3f8";
    const lum = (r, g, b) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const KONTRAST = new Map();
    function kontrast(r, key) {
      // mit key: Entscheidung je Abschnitt merken (kein Flackern), sobald Flagge und Land fertig eingeblendet sind
      const id = L.i + ":" + key;
      if (key && KONTRAST.has(id)) return KONTRAST.get(id);
      const k = kontrastMessen(r);
      if (key && L.lt >= FLUG + 0.2) KONTRAST.set(id, k);
      return k;
    }
    function kontrastMessen(r) {
      let d; try {
        const x = Math.max(0, Math.round(r.x * SK)), y = Math.max(0, Math.round(r.y * SK));
        const w = Math.min(canvas.width - x, Math.round(r.w * SK)), h = Math.min(canvas.height - y, Math.round(r.h * SK));
        if (w < 2 || h < 2) return { fuell: HELL, kontur: DUNKEL, hell: true };
        d = ctx.getImageData(x, y, w, h).data;
      } catch (e) { return { fuell: HELL, kontur: DUNKEL, hell: true }; }
      const L1 = lum(11, 35, 65), L2 = lum(238, 243, 248), kd = [], kh = [], schritt = Math.max(1, Math.floor(d.length / 4 / 400)) * 4;
      for (let p = 0; p < d.length; p += schritt) { const l = lum(d[p], d[p + 1], d[p + 2]); kd.push((Math.max(l, L1) + .05) / (Math.min(l, L1) + .05)); kh.push((Math.max(l, L2) + .05) / (Math.min(l, L2) + .05)); }
      const q = v => v.sort((a, b) => a - b)[Math.floor(v.length * 0.2)] || 1;
      return q(kh) >= q(kd) ? { fuell: HELL, kontur: DUNKEL, hell: true } : { fuell: DUNKEL, kontur: HELL, hell: false };
    }
    // Themenbild: frei lizenziertes Foto oder gezeichnetes Symbolbild – platziert wie die Effekte
    // Stehende Symbole: [Maßstab, Fußpunkt unter der Mitte]
    const SYMBOL_STEH = { fabrik: [1.9, 40], parlament: [1.45, 42], hochhaus: [1.0, 35], urne: [1.7, 34], dokument: [0.95, 48],
      kiste: [2.6, 26], granate: [2.8, 36], geld: [2.6, 13], tisch: [1.3, 34] };
    const SYMBOL_FAHR = ["drohne", "rakete", "flugzeug", "lkw", "panzer", "schiff"];
    function themenbild(a, lt, d) {
      const tb = a.themenbild; if (!tb || !a.ort || a.ort.lon === undefined) return;
      const st = lt - FLUG - 1.2; if (st < 0) return;
      const e = easeOut(clamp(st / 0.5)) * (1 - clamp((lt - (d - 0.7)) / 0.5)); if (e <= 0) return;
      const im = THEMEN[a.id], foto = !!(im && im.complete && im.naturalWidth);
      if (!foto && !(SYMBOL_STEH[tb.symbol] || SYMBOL_FAHR.includes(tb.symbol) || ["uhr", "radar", "warnung"].includes(tb.symbol))) return;
      const o = [a.ort.lon, a.ort.lat], w = foto ? 224 : 150, h = foto ? 160 : 150;
      const r = platz("themenbild", o, w, h);
      fuehrung(r, o, e * 0.8);
      ctx.save(); ctx.globalAlpha = e; ctx.translate(0, (1 - e) * 12);
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.fillStyle = "#fff"; rrect(r.x - 3, r.y - 3, w + 6, h + 6, 14); ctx.fill(); ctx.shadowBlur = 0;
      ctx.save(); rrect(r.x, r.y, w, h, 11); ctx.clip();
      if (foto) {
        const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s;
        // Bildnachweis NICHT im Video – er steht auf der Abspielseite unter „Bild- und Zitatnachweise“ (Nutzer 07.12.)
        ctx.drawImage(im, r.x + (w - iw) / 2, r.y + (h - ih) * (tb.oben ?? 0.4), iw, ih);
      } else {
        const g = ctx.createLinearGradient(r.x, r.y, r.x + w, r.y + h); g.addColorStop(0, FARBE.blau3); g.addColorStop(1, FARBE.blau2);
        ctx.fillStyle = g; ctx.fillRect(r.x, r.y, w, h);
        const s = tb.symbol, I = Lagebild.ICON, mx = r.x + w / 2, my = r.y + h / 2 - (tb.text ? 10 : 0);
        if (SYMBOL_FAHR.includes(s)) I[s](L, mx, my, s === "rakete" || s === "drohne" ? -0.5 : 0, 3, HELL);
        else if (s === "uhr") I.uhr(L, mx, my, 40, lt * 3);
        else if (s === "radar") I.radar(L, mx, my, 52, lt);
        else if (s === "warnung") I.warnung(L, mx, my + 34, 2);
        else if (SYMBOL_STEH[s]) { const [sk, fuss] = SYMBOL_STEH[s]; I[s](L, mx, my + fuss, sk, HELL, DUNKEL); }
        if (tb.text) text(tb.text, mx, r.y + h - 14, { size: 15, weight: 700, align: "center" });
      }
      ctx.restore(); ctx.restore();
    }

    // Kontext für die Szenen
    const L = { ctx, W, H, FLUG, FARBE, FONT, CX, CY, proj, pfad, P, sichtbar, text, breite, umbruch, rrect, ortsmarke, pulsring,
      linie, aufRoute, zaehler, zaehlerBreite, flagge, landUmriss, infokarte, personKarte, clamp, lerp, easeIO, easeOut, easeBack, zufall,
      platz, fuehrung, kontrast, belege: r => BELEGT.push(r), schnitt,
      ICON: Lagebild.ICON, d3 };

    // ---------- Bild zum Zeitpunkt t ----------
    function bild(t) {
      ctx.setTransform(SK, 0, 0, SK, 0, 0);
      const i = abschnittBei(t), a = db.abschnitte[i], lt = t - beginn[i], d = dauer[i];
      const k = kamera(i, lt);
      const S = SZENEN[a.szene] || SZENEN.baukasten;
      const landAn = a.land && lt > FLUG * 0.6 ? a.land : null;
      globus(k, landAn, t, S.abdunkeln ? S.abdunkeln(a, lt, d, L) : 0, lt - FLUG * 0.6);
      L.t = t; L.i = i; L.a = a; L.lt = lt;
      L.kartenOben = kartenOben(a);
      BELEGT = sperrzonen(i).slice();
      S.zeichne(a, lt, d, L);
      themenbild(a, lt, d);
      if (S.karte !== false) infokarte(a, lt - FLUG);
      personKarte(a, t);
      kopf(t, S.kopfText !== false);
    }
    return { bild, beginn, dauer, gesamt, abschnittBei, W, H, bilder: Object.values(BILDER).concat(FLAGGEN_BILDER, Object.values(THEMEN)) };
  }

  const SZENEN = {};
  window.Lagebild = { erstelle, SZENEN, ICON: {}, FLUG, W, H, FARBE };
})();
