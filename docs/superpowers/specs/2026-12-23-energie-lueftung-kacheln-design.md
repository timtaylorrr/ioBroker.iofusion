# Zwei grosse Kacheln im Mushroom-Stil: Lueftung und Energiefluss (ioFusion 0.7.0)

Freigegeben vom User am 23.12.2026 (Skizze im Chat, plus: am Home-Assistant-Mushroom-Theme orientieren).

## Ziel
Lueftung und PV-Anlage auf einen Blick grafisch sehen, deutlich groesser als normale Kacheln. Nur Anzeige.

## Ansaetze
1. Eigene Kacheltypen in ioFusion (gewaehlt): voll steuerbares Aussehen, braucht neue Adapterversion.
2. Nur drehendes Symbol in vorhandener Kachel: klein, kein Fluss moeglich (verworfen).
3. picture_elements mit Grafik: keine abhaengige Animation (verworfen).

## Stil
Mushroom (piitaya/lovelace-mushroom, Apache-2.0): runde Karte, runde Symbolflaeche mit getoenter Farbe,
Titel fett + Zweitzeile, kleine Chips. Nur der Look, vorhandene Theme-Variablen nutzen, dunkles Theme.
Uebernommener Code braucht Lizenzhinweis.

## Kachel "ventilation"
- Mitte: Luefterrad, Drehtempo nach Stufe (0 = steht).
- Ecken: Aussen (Temp, Feuchte) -> Zuluft (Temp); Abluft (Temp, Feuchte) -> Fortluft (Temp). Pfeile kalt/warm.
- Chips: Stufe, Leistung W, Filter Resttage (mit Balken).
- "keine Daten" + stehendes Rad, wenn die neueste Aktualisierung aller Werte aelter als 15 min ist.

## Kachel "energy_flow"
- Knoten PV, Netz, Haus, Batterie (mit Ladestand %). Bewegte Punkte je Weg, Tempo nach Leistung, unter 10 W grau und ruhig.
- Wege: PV->Haus, PV->Batterie, PV->Netz, Batterie->Haus, Netz->Haus, Netz->Batterie.
- Leistung an jedem aktiven Weg/Knoten.
- Vorzeichen (am Code/an Live-Daten pruefen): Netzzaehler M_AC_Power negativ = Bezug; Batterie
  instantaneous_power positiv = Laden (unbestaetigt); Haus = AC-Leistung Wechselrichter - Netzzaehler;
  PV = DC-Leistung + Ladeleistung der Batterie (DC-gekoppelt).

## Daten
Entitaeten sind in der Kachelkonfiguration (YAML) einstellbar, nicht fest im Code.
Lueftung: mqtt.0.lüftungsungsanalge.sensor.* bzw. 0_userdata.0.Lüftung.Ist.*
(Fortluft: ...sensor.exhaust_air_temperature).
Energie: solaredge-modbus.0.ac.I_AC_Power, dc.I_DC_Power, meter.1.M_AC_Power,
battery.instantaneous_power, battery.SOE.

## Nicht-Ziele
Keine Bedienung, keine Historie/Diagramme.

## Erweiterungen (User, 23.12.2026, Teil von 0.7.0)
- Kacheltypen beim Hinzufuegen waehlbar mit Vorschau, Name, Kurzbeschreibung; danach Konfigurationsdialog
  mit durchsuchbarer Datenpunktauswahl und Live-Vorschau (ohne YAML), bekannte Datenpunkte vorbelegt.
- Kachel "heat_pump" (stiebel-isg.0, Statuswort modbus.2 32501); fehlende Werte werden weggelassen.
- Kachel "schedule": Warmwasser-Morgenzeit je Wochentag (input_text, HH:MM, 03:00-15:00 wie im Skript).
- Groesse je Kachel (`tile_size`); ohne Angabe wie bisher.
- Kameras 1-4 in der Instanzkonfiguration, Snapshot-Proxy im Adapter (Basic, Digest, Reolink-Parameter),
  Passwoerter verschluesselt, nie im Frontend.
- Raum-Sollwerte (knx "Aktueller Sollwert") als nur lesbare Sensoren.
- Bedienung: sinnvolle Voreinstellungen, Seltenes eingeklappt, Zuruecksetzen und Abbrechen im Dialog.
