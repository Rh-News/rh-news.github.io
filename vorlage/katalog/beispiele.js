// Beispiele für den Szenenkatalog – Inhalte aus dem News-Briefing-Archiv (Nov./Dez. 2026), gekürzt.
window.BEISPIELE = [
  { gruppe: "Fest", name: "Intro", a: { szene: "intro", ziel: { lon: 22, lat: 50, zoom: 1 }, dauer: 9,
    punkte: ["Belgien bestellt 20 Skyranger 30", "Schweiz lockert Kriegsmaterialgesetz", "Rheinmetall-Aktie erholt sich"] } },

  { gruppe: "Beschaffung", name: "Auftrag / Bestellung", a: { szene: "auftrag", ware: "fahrzeuge",
    ort: { name: "Belgien", lon: 4.35, lat: 50.85 }, land: "056", ziel: { lon: 4.35, lat: 50.85, zoom: 6 },
    kategorie: "Auftrag", ampel: "gruen", titel: "Belgien bestellt 20 Skyranger 30",
    fakten: ["Teil des Programms „Blue Dome“", "Lieferung ab Ende 2028", "mittlerer dreistelliger Mio.-€-Betrag"] } },

  { gruppe: "Beschaffung", name: "Haushalt / Finanzierung", a: { szene: "haushalt",
    ort: { name: "Berlin · Bundestag", lon: 13.38, lat: 52.52 }, land: "276", ziel: { lon: 13.38, lat: 52.52, zoom: 6 },
    betrag: "109,7 Mrd. €", betragText: "Wehretat 2027",
    kategorie: "Haushalt", ampel: "gelb", titel: "Bundestag beschließt Haushalt 2027",
    fakten: ["Beschaffung 55,8 Mrd. €", "Ukraine-Hilfe 11,6 Mrd. €", "Schlussabstimmung 27.11."] } },

  { gruppe: "Industrie", name: "Werk / Produktionsausbau", a: { szene: "werk", faktor: "×3", einheit: "Kapazität",
    ort: { name: "La Chapelle-Saint-Ursin · Frankreich", lon: 2.33, lat: 47.05 }, land: "250", ziel: { lon: 2.33, lat: 47.05, zoom: 6 },
    kategorie: "Produktion", ampel: "gelb", titel: "KNDS verdreifacht 155-mm-Fertigung",
    fakten: ["DGA bestellt 50.000 Granaten", "Lieferung 2029/30", "Kostenteilung nur laut KNDS"] } },

  { gruppe: "Industrie", name: "Unternehmenszahlen / Prognose", a: { szene: "unternehmen", richtung: "runter",
    wert: "33–37 Mrd. €", werteText: "Umsatzziel 2030",
    ort: { name: "Düsseldorf · Rheinmetall", lon: 6.78, lat: 51.23 }, land: "276", ziel: { lon: 6.78, lat: 51.23, zoom: 6.5 },
    kategorie: "Unternehmen", ampel: "gruen", titel: "Rheinmetall kappt Ziele für 2030",
    fakten: ["zuvor rund 45–50 Mrd. €", "Marge um 20 %", "W&A: 10–12 Mrd. € Umsatz"] } },

  { gruppe: "Industrie", name: "Übernahme / Kooperation", a: { szene: "kooperation", firmen: ["Carlyle", "Stahlkontor"],
    ort: { name: "Deutschland", lon: 10.3, lat: 51.2 }, land: "276", ziel: { lon: 10.3, lat: 51.2, zoom: 5.5 },
    kategorie: "Übernahme", ampel: "gruen", titel: "Carlyle übernimmt Stahlkontor",
    fakten: ["Zulieferer von KNDS und Rheinmetall", "Abschluss 2027 erwartet"] } },

  { gruppe: "Industrie", name: "Verzug / Strafe", a: { szene: "verzug", wert: "8,7 Mio. €", werteText: "erste Vertragsstrafe",
    ort: { name: "Bukarest · Rumänien", lon: 26.1, lat: 44.43 }, land: "642", ziel: { lon: 26.1, lat: 44.43, zoom: 6 },
    kategorie: "Verzug", ampel: "gelb", titel: "Rumänien verhängt Strafe gegen Rheinmetall",
    fakten: ["Skynex-Lieferung verzögert", "Lieferung im Dezember angekündigt", "weitere Strafen möglich"] } },

  { gruppe: "Industrie", name: "Test / neues Produkt", a: { szene: "test", neu: "NEU",
    ort: { name: "Tschechien", lon: 15.5, lat: 49.8 }, land: "203", ziel: { lon: 15.5, lat: 49.8, zoom: 6.5 },
    kategorie: "Erprobung", ampel: "gruen", titel: "CSG: erster scharfer Schuss mit Karpat",
    fakten: ["Raketenwerfer CFL-120 Karpat", "Absichtserklärung mit Leonardo"] } },

  { gruppe: "Konflikt", name: "Luftangriff auf die Ukraine", a: { szene: "luftangriff", anzahl: "289 Drohnen", anzahlText: "in einer Nacht",
    ort: { name: "Ukraine", kurz: "Kyjiw", lon: 30.52, lat: 50.45 }, land: "804", ziel: { lon: 32.5, lat: 50.2, zoom: 4.5 },
    kategorie: "Angriff", ampel: "gruen", titel: "Größter Angriff auf das Energienetz",
    fakten: ["17 ballistische Raketen", "59 Marschflugkörper", "Ziel: Energieversorgung"] } },

  { gruppe: "Konflikt", name: "Ukrainischer Tiefschlag", a: { szene: "tiefschlag", start: { lon: 35.2, lat: 50.6 },
    ort: { name: "Tambow · Russland", kurz: "Tambow", lon: 41.45, lat: 52.72 }, land: "643", ziel: { lon: 38.4, lat: 51.8, zoom: 4.2 },
    kategorie: "Angriff", ampel: "rot", titel: "Angriff auf Pulverwerk Tambow gemeldet",
    fakten: ["Treibladungspulver für Munition", "nur eine Quelle (Kyiv Independent)"] } },

  { gruppe: "Konflikt", name: "Flugabwehr", a: { szene: "flugabwehr", system: "Drohnenabwehr",
    ort: { name: "Litauen", kurz: "Vilnius", lon: 25.28, lat: 54.69 }, land: "440", ziel: { lon: 25.28, lat: 54.69, zoom: 5.5 },
    kategorie: "Flugabwehr", ampel: "gelb", titel: "Litauen sucht günstigere Drohnenabwehr",
    fakten: ["IRIS-T: rund 400.000 € je Schuss", "Vergabe bis Ende 2026"] } },

  { gruppe: "Konflikt", name: "Luftraumverletzung NATO", a: { szene: "luftraum", start: { lon: 27.5, lat: 52.6 },
    ort: { name: "Ostpolen", lon: 23.2, lat: 51.4 }, land: "616", ziel: { lon: 23.5, lat: 51.8, zoom: 5 },
    kategorie: "Luftraum", ampel: "gelb", titel: "Russische Marschflugkörper stürzen in Polen ab",
    fakten: ["zwei Kh-101 und eine Drohne", "kein Abschuss", "Polen fordert AWACS"] } },

  { gruppe: "Konflikt", name: "Lieferung / Militärhilfe", a: { szene: "lieferung", fahrzeug: "lkw", ankunft: "kuppel",
    start: { name: "Göteborg", lon: 11.97, lat: 57.7 }, ende: { name: "Kyjiw", lon: 30.52, lat: 50.45 },
    ort: { name: "Schweden → Ukraine", lon: 11.97, lat: 57.7 }, land: "804", ziel: { lon: 21.5, lat: 54.2, zoom: 3.6 },
    kategorie: "Lieferung", ampel: "gruen", titel: "Saab liefert Giraffe-Radare an die Ukraine",
    fakten: ["Radar Giraffe 1X", "Auftragswert 450 Mio. €"] } },

  { gruppe: "Konflikt", name: "Sabotage / hybride Bedrohung", a: { szene: "sabotage",
    ort: { name: "Estland", kurz: "Tallinn", lon: 24.75, lat: 59.44 }, land: "233", ziel: { lon: 24.75, lat: 59.0, zoom: 6 },
    kategorie: "Sabotage", ampel: "gruen", titel: "Anschlagsversuch auf Rüstungsfirma Threod",
    fakten: ["8 Festnahmen", "russischer Militärgeheimdienst vermutet", "Grenzübergänge ab 1.12. zu"] } },

  { gruppe: "Politik", name: "Diplomatie / Gipfel", a: { szene: "diplomatie",
    teilnehmer: [{ name: "USA", kuerzel: "US", lon: -77.0, lat: 38.9 }, { name: "Polen", kuerzel: "PL", lon: 21.0, lat: 52.23 },
      { name: "Deutschland", kuerzel: "DE", lon: 13.4, lat: 52.5 }, { name: "Frankreich", kuerzel: "FR", lon: 2.35, lat: 48.86 }],
    ort: { name: "Brüssel · NATO", kurz: "NATO-Außenminister", lon: 4.35, lat: 50.85 }, ziel: { lon: 6, lat: 51, zoom: 3.4 },
    kategorie: "Gipfel", ampel: "gelb", titel: "NATO streitet über Abfangen über der Ukraine",
    fakten: ["polnisches Konzept umstritten", "Rutte: kein Konsens"] } },

  { gruppe: "Politik", name: "Gesetz / Abstimmung", a: { szene: "gesetz", ja: 54.3,
    ort: { name: "Schweiz", lon: 7.45, lat: 46.95 }, land: "756", ziel: { lon: 7.9, lat: 46.9, zoom: 7 },
    kategorie: "Abstimmung", ampel: "gruen", titel: "Schweiz lockert Kriegsmaterialgesetz",
    fakten: ["Exporte in 36 Länder erleichtert", "Ukraine bleibt ausgeschlossen"] } },

  { gruppe: "Politik", name: "Truppen / Übung / Marine", a: { szene: "truppen", art: "heer", start: { lon: -1.5, lat: 52.5 },
    ort: { name: "Estland", kurz: "Tapa", lon: 25.96, lat: 59.26 }, land: "233", ziel: { lon: 14, lat: 56.5, zoom: 2.8 },
    kategorie: "Truppen", ampel: "gelb", titel: "Großbritannien verstärkt Truppen in Estland",
    fakten: ["zusätzliches Bataillon", "NATO-Ostflanke"] } },

  { gruppe: "Politik", name: "Abflug / Stopp (Hilfe, Abzug)", a: { szene: "abflug", fahrzeug: "flugzeug", flagge: "804",
    aufschrift: "Ukraine-Hilfe", stempel: "GESTOPPT", nach: { lon: 30.52, lat: 50.45 }, fokus: "lokal", ziel: { lon: -95, lat: 40, zoom: 2.5 }, dauer: 10,
    ort: { name: "Washington", kurz: "Washington", lon: -77.04, lat: 38.9 }, land: "840",
    kategorie: "Politik", ampel: "gruen", titel: "Pentagon-Entwurf: Ukraine-Hilfe-Stopp bei Shutdown",
    fakten: ["unsigniertes Memo laut Wall Street Journal", "Truppenabzug aus Europa vorgesehen"] } },

  { gruppe: "Sonderfälle", name: "Ernster Vorfall", a: { szene: "vorfall",
    ort: { name: "Kuwait", kurz: "Kuwait", lon: 47.98, lat: 29.37 }, land: "414", ziel: { lon: 47.98, lat: 29.37, zoom: 5 },
    kategorie: "Vorfall", kategorieFarbe: "#5c6b7a", ampel: "gruen", titel: "Zwei Rheinmetall-Techniker in Kuwait getötet",
    fakten: ["Drohnenangriff am 26.11.", "Iran wird beschuldigt"] } },

  { gruppe: "Sonderfälle", name: "Baukasten (keine Szene passt)", a: { szene: "baukasten",
    elemente: [{ symbol: "hochhaus", text: "Hanwha", lon: 127.0, lat: 37.55 }, { symbol: "fabrik", text: "Nammo Raufoss", lon: 10.6, lat: 60.73 }],
    pfeile: [{ von: 0, nach: 1 }], zaehler: { wert: "2028", text: "Fertigstellung" },
    ort: { name: "Raufoss · Norwegen", lon: 10.6, lat: 60.73 }, ziel: { lon: 70, lat: 60, zoom: 1.25 },
    kategorie: "Kooperation", ampel: "gelb", titel: "Hanwha und Nammo bauen Testzentrum",
    fakten: ["Artillerie-Testgelände", "Gegengeschäft zu K9-Kauf"] } },

  { gruppe: "Fest", name: "Wochenend-Rückblick (montags)", a: { szene: "rueckblick", ziel: { lon: 15, lat: 52, zoom: 3.2 }, dauer: 14,
    stationen: [{ name: "Bern", text: "Kriegsmaterialgesetz angenommen", lon: 7.45, lat: 46.95 },
      { name: "Kyjiw", text: "über 1.960 Drohnen in einer Woche", lon: 30.52, lat: 50.45 },
      { name: "Vilnius", text: "100 CV90 bestellt", lon: 25.28, lat: 54.69 }] } },

  { gruppe: "Fest", name: "Termine", a: { szene: "termine", ziel: { lon: 9.5, lat: 52.2, zoom: 6 }, dauer: 9,
    termine: [{ datum: "9.–10.12.", name: "GSIS", ort: "Hamburg", lon: 9.99, lat: 53.55 },
      { datum: "11.03.2027", name: "Rheinmetall-Jahreszahlen", ort: "Düsseldorf", lon: 6.78, lat: 51.23 }] } },

  { gruppe: "Fest", name: "Termine (Berlin + Washington)", a: { szene: "termine", ziel: { lon: 13.4, lat: 52.5, zoom: 3 }, dauer: 10,
    termine: [{ datum: "9.12.", name: "Planfrist 25-Mio-Vorlagen", ort: "Berlin", lon: 13.4, lat: 52.52 },
      { datum: "10.12.", name: "Reservetermin Haushaltsausschuss", ort: "Berlin", lon: 13.4, lat: 52.52 },
      { datum: "11.12.", name: "US-Haushaltsfrist", ort: "Washington", lon: -77.04, lat: 38.9 }] } },

  { gruppe: "Fest", name: "Aktie", a: { szene: "aktie", ziel: { lon: 8, lat: 50, zoom: 2.2 }, dauer: 9,
    kurs: [["20.11.", 693.40], ["23.11.", 725.20], ["24.11.", 734.50], ["25.11.", 735.80], ["26.11.", 765.70],
      ["27.11.", 791.10], ["30.11.", 774.40], ["02.12.", 769.10], ["04.12.", 800.20]],
    schluss: "800,20 €", veraenderung: "+4,55 %", stand: "Schluss 04.12.", markierung: { index: 0, text: "Jahrestief 20.11." } } },

  { gruppe: "Fest", name: "Ende", a: { szene: "ende", ziel: { lon: 22, lat: 50, zoom: 1 }, dauer: 5 } }
];
