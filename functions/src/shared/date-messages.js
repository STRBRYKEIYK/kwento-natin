// Receives what Chica or Chico just did with a date and tells the other one. Free text comes from the request,
// so it is cleaned and capped.
//
// kind   "new" (default) | "change" | "cancel" | "accept" | "decline" | "missed" | "moved"
// actor  "chica" (default): pings Keith's channels.  "chico": sends Chica her bot message instead.

const clean = (v, max) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max) : "";

const KINDS = ["new", "change", "cancel", "accept", "decline", "missed", "moved"];
const SITE = "https://chica.keicodes.dev/date/?open=dates";

const day = (iso) =>
  /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : iso;
const spot = (place, area) => `${place}${area ? ` (${area})` : ""}`;

// The message for Keith (English, like the first alert) and the one for Chica (her ALL-CAPS Taglish).
export function messages({ kind, actor, p, from }) {
  const when = `${p.date} at ${p.time}`;
  const was = from ? `\nBefore: ${spot(from.place, from.area)}, ${from.date} at ${from.time}` : "";
  const extras = p.note ? `\nExtras: ${p.note}` : "";
  const reason = p.statusNote ? `\nReason: ${p.statusNote}` : "";
  const movedLine = p.movedTo ? `\nMoved to: ${p.movedTo}${p.movedToTime ? ` at ${p.movedToTime}` : ""}` : "";
  const plan = `Place: ${spot(p.place, p.area)}${p.customPlace ? " - HER OWN PICK" : ""}\nWhen: ${when}${movedLine}${reason}${extras}`;
  const up = (s) => s.toUpperCase();
  const planC = up(`LUGAR: ${spot(p.place, p.area)}\nARAW: ${day(p.date)}\nORAS: ${p.time}${p.movedTo ? `\nBAGONG PETSA: ${day(p.movedTo)}${p.movedToTime ? ` · ${p.movedToTime}` : ""}` : ""}${p.statusNote ? `\nDAHILAN: ${p.statusNote}` : ""}${p.note ? `\nIDINAGDAG: ${p.note}` : ""}`);
  const sign = " - CHICO ❤️";

  if (actor === "chico") {
    const head = {
      new: "MAY PLANO SI CHICO PARA SA ATIN, MI CHICA! \u{1F970}",
      change: "BINAGO NI CHICO ANG PLANO NATIN, MI CHICA!",
      cancel: "HINDI NA MATUTULOY ANG DATE NA ITO. PUMILI TAYO NG BAGO, MI CHICA!",
      missed: "DI NATULOY ANG DATE NA ITO, MI CHICA. BAWI TAYO SA SUSUNOD!",
      moved: "NA-MOVE ANG DATE NATIN, MI CHICA!"
    }[kind];
    if (!head) return null;
    const open = kind === "cancel" || kind === "missed" ? "" : `\n\nSAGUTIN MO DITO:\n${SITE}`;
    const verb = kind === "cancel" ? "cancelled" : kind === "missed" ? "marked di natuloy" : kind === "moved" ? "moved" : "planned";
    return {
      title: `Chico ${verb} a date`,
      subject: `Chico ${verb}: ${p.place}, ${p.date}`,
      text: `YOU ${verb.toUpperCase()} A DATE FOR CHICA\n${plan}`,
      chicaText: `${head}\n\n${planC}${open}\n${sign.trim()}`
    };
  }

  const t = {
    new: ["CHICA PICKED OUR DATE!", "Chica picked our date!", `${p.vibe ? `Vibe: ${p.vibe}\n` : ""}${plan}`],
    change: ["CHICA CHANGED OUR DATE!", "Chica changed our date", `${plan}${was}`],
    cancel: ["CHICA CANCELLED A DATE. PICK A NEW ONE TOGETHER!", "Chica cancelled a date", plan],
    accept: ["CHICA SAID YES TO YOUR PLAN!", "Chica said yes!", plan],
    decline: ["CHICA NEEDS ANOTHER DAY FOR THIS ONE. PICK A NEW ONE TOGETHER!", "Chica needs another day", plan],
    missed: ["DI NATULOY ANG DATE NA ITO.", "Date marked di natuloy", plan],
    moved: ["NA-MOVE ANG DATE NATIN!", "Date was moved", `${plan}${was}`]
  }[kind];
  if (!t) return null;
  return {
    title: t[1],
    subject: `${t[1]}: ${p.place}, ${p.date}`,
    text: `${t[0]}\n${t[2]}`,
    chicaText: kind === "new" ? `DATE NATIN, ASAWA KO! \u{1F970}\n\n${planC}\n\nABANGAN KITA SA ARAW NA YAN, MI CHICA.${sign}` : ""
  };
}

