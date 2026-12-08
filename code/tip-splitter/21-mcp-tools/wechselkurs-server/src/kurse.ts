// Fachlicher Kern des Wechselkurs-Tools: Kurse aus einer Datei im
// Format der täglichen XML-Datei der EZB lesen und einen Euro-Betrag
// umrechnen. Kein Netzzugriff; die Datei liegt lokal.
import { readFileSync } from "node:fs";

export type Kurstabelle = {
  datum: string;
  kurse: ReadonlyMap<string, number>;
};

export type Umrechnung = { ok: true; text: string } | { ok: false; fehler: string };

// Währungen ohne Nachkommastellen (ISO 4217); alle anderen mit zwei.
const OHNE_NACHKOMMA = new Set(["JPY", "ISK", "KRW"]);

export function leseKurse(xml: string): Kurstabelle {
  const datum = /<Cube\s+time=["'](\d{4}-\d{2}-\d{2})["']/.exec(xml)?.[1];
  if (datum === undefined) {
    throw new Error("Kursdatei ohne Kursdatum (<Cube time=…>)");
  }
  const kurse = new Map<string, number>();
  const muster = /<Cube\s+currency=["']([A-Z]{3})["']\s+rate=["']([0-9.]+)["']/g;
  for (const treffer of xml.matchAll(muster)) {
    const [, waehrung, kurs] = treffer;
    if (waehrung !== undefined && kurs !== undefined) {
      kurse.set(waehrung, Number(kurs));
    }
  }
  if (kurse.size === 0) {
    throw new Error("Kursdatei ohne Kurse (<Cube currency=… rate=…>)");
  }
  return { datum, kurse };
}

export function ladeKurse(pfad: string): Kurstabelle {
  return leseKurse(readFileSync(pfad, "utf8"));
}

export function rechneUm(
  tabelle: Kurstabelle,
  betragCent: unknown,
  zielwaehrung: unknown,
): Umrechnung {
  const verfuegbar = [...tabelle.kurse.keys()].sort().join(", ");
  if (typeof betragCent !== "number" || !Number.isInteger(betragCent) || betragCent < 0) {
    return {
      ok: false,
      fehler:
        "betragCent muss eine ganze Zahl ab 0 sein, der Betrag in Cent " +
        "(5500 für 55,00 Euro).",
    };
  }
  if (typeof zielwaehrung !== "string" || !/^[A-Z]{3}$/.test(zielwaehrung)) {
    return {
      ok: false,
      fehler:
        "zielwaehrung muss ein dreistelliger ISO-Code in Großbuchstaben sein. " +
        `Verfügbar: ${verfuegbar}.`,
    };
  }
  if (zielwaehrung === "EUR") {
    return {
      ok: false,
      fehler: "Der Betrag ist bereits in Euro; wähle eine andere Zielwährung.",
    };
  }
  const kurs = tabelle.kurse.get(zielwaehrung);
  if (kurs === undefined) {
    return {
      ok: false,
      fehler: `Für ${zielwaehrung} gibt es keinen Referenzkurs. Verfügbar: ${verfuegbar}.`,
    };
  }
  const stellen = OHNE_NACHKOMMA.has(zielwaehrung) ? 0 : 2;
  const faktor = 10 ** stellen;
  const ziel = Math.round((betragCent * kurs * faktor) / 100) / faktor;
  const euro = (betragCent / 100).toFixed(2);
  return {
    ok: true,
    text:
      `${euro} EUR = ${ziel.toFixed(stellen)} ${zielwaehrung} ` +
      `(Referenzkurs ${kurs} vom ${tabelle.datum}). ` +
      "Referenzkurse dienen nur der Information, nicht für Zahlungen.",
  };
}
