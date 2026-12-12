// Drehbuch der Musterausgabe. Inhalte aus dem News-Briefing-Archiv (04.–06.12.2026), Kurzfassung.
// Später erzeugt die Routine genau dieses Format als JSON.
window.DREHBUCH = {
  datum: "Musterausgabe · 7. Dezember 2026",
  stimmen: [
    { id: "florian-hd", name: "Florian HD", azure: "de-DE-Florian:DragonHDLatestNeural", hd: true, mehrsprachig: true }
  ],
  abschnitte: [
    {
      id: "intro", szene: "intro",
      ziel: { lon: 22, lat: 50, zoom: 1.0 },
      text: "Guten Morgen. Das ist das Lagebild Weapon and Ammunition. Heute geht es um einen neuen Munitionsauftrag der Bundeswehr, um einen ukrainischen Schlag auf ein russisches Rüstungswerk und um deutsche Flugabwehr für die Ukraine.",
      punkte: ["Bundeswehr bestellt 30-mm-Übungsmunition", "Ukraine trifft Rüstungswerk bei Nischni Nowgorod", "IRIS-T SLM aus Bundeswehrbeständen"]
    },
    {
      id: "auftrag", szene: "auftrag",
      ort: { name: "Deutschland", lon: 10.3, lat: 51.2 }, land: "276",
      ziel: { lon: 10.3, lat: 51.2, zoom: 5.5 },
      kategorie: "Auftrag", ampel: "gelb", titel: "Bundeswehr bestellt DM58-Übungsmunition",
      fakten: ["30 × 173 mm", "Lieferung 2026–2028", "höherer zweistelliger Mio.-€-Betrag"],
      text: "Zuerst nach Deutschland. Die Bundeswehr hat bei Rheinmetall Übungsmunition vom Typ DM58 bestellt, im Kaliber 30 Millimeter. Der Rahmenvertrag liegt nach Angaben des Unternehmens im höheren zweistelligen Millionenbereich. Geliefert wird von 2026 bis 2028. Unabhängige Angaben dazu gibt es bislang nicht."
    },
    {
      id: "tiefschlag", szene: "tiefschlag",
      ort: { name: "Dserschinsk · Region Nischni Nowgorod", lon: 43.46, lat: 56.24 }, land: "643",
      start: { lon: 35.2, lat: 50.6 },
      ziel: { lon: 39.5, lat: 53.6, zoom: 3.6 },
      kategorie: "Angriff", ampel: "gelb", titel: "Ukraine meldet Schlag auf Swerdlow-Werk",
      fakten: ["Sprengstoff- und Munitionswerk", "Quelle: ukrainischer Generalstab", "teilweise bestätigt"],
      text: "Weiter nach Russland, in die Region Nischni Nowgorod. Die Ukraine meldet einen Angriff auf das Swerdlow-Werk in Dserschinsk. Das Werk ist ein wichtiger Hersteller von Sprengstoffen für Munition. Die Angaben stammen vom ukrainischen Generalstab und sind bislang nur teilweise bestätigt."
    },
    {
      id: "lieferung", szene: "lieferung",
      ort: { name: "Berlin → Kyjiw", lon: 13.4, lat: 52.5 }, land: "804",
      start: { lon: 13.4, lat: 52.5 }, ende: { lon: 30.52, lat: 50.45 },
      ziel: { lon: 22.0, lat: 51.6, zoom: 4.2 },
      kategorie: "Lieferung", ampel: "gruen", titel: "IRIS-T SLM aus Bundeswehrbeständen",
      fakten: ["Flugabwehr mittlerer Reichweite", "aus Beständen der Bundeswehr", "bestätigt"],
      person: { name: "Boris Pistorius", rolle: "Bundesminister der Verteidigung", bild: "bilder/pistorius.jpg",
                nachweis: "Foto: Sandro Halank, Wikimedia Commons, CC BY-SA 4.0" },
      text: "Und von Berlin nach Kyjiw. Deutschland gibt der Ukraine ein Flugabwehrsystem IRIS-T SLM, und zwar direkt aus den Beständen der Bundeswehr. Verteidigungsminister Boris Pistorius hat das bestätigt. Das System wehrt Raketen, Marschflugkörper und Drohnen auf mittlere Entfernung ab."
    },
    {
      id: "termine", szene: "termine",
      ziel: { lon: 9.5, lat: 52.2, zoom: 6.0 },
      termine: [
        { datum: "9.–10.12.", name: "GSIS", ort: "Hamburg", lon: 9.99, lat: 53.55 },
        { datum: "11.03.2027", name: "Rheinmetall-Jahreszahlen", ort: "Düsseldorf", lon: 6.78, lat: 51.23 }
      ],
      text: "Ein Blick auf die Termine. Am 9. und 10. Dezember findet in Hamburg die GSIS statt. Und am 11. März legt Rheinmetall die Zahlen für das Gesamtjahr vor."
    },
    {
      id: "aktie", szene: "aktie",
      ziel: { lon: 8, lat: 50, zoom: 2.2 },
      kurs: [
        ["20.11.", 693.40], ["23.11.", 725.20], ["24.11.", 734.50], ["25.11.", 735.80], ["26.11.", 765.70],
        ["27.11.", 791.10], ["30.11.", 774.40], ["02.12.", 769.10], ["04.12.", 800.20]
      ],
      schluss: "800,20 €", veraenderung: "+4,55 %", stand: "Schluss 04.12.",
      text: "Zum Schluss die Aktie. Rheinmetall schloss zuletzt bei 800 Euro und 20 Cent, ein Plus von gut viereinhalb Prozent. Seit dem Jahrestief am 20. November, bei rund 692 Euro, hat sich der Kurs erholt. Seit Jahresbeginn liegt die Aktie aber noch fast um die Hälfte im Minus."
    },
    {
      id: "ende", szene: "ende",
      ziel: { lon: 22, lat: 50, zoom: 1.0 },
      text: "Das war das Lagebild. Einen guten Tag."
    }
  ]
};
