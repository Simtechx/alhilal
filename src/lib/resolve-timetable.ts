/** Live board timetable — pulls DBN solar JSON. Import only from salaah/board routes. */
import { dbnDateKey, getDbnDay, padHm, subtractMinutes } from "@/lib/dbn-times";
import { defaultJamaatOverrides, type JamaatOverrides } from "@/lib/jamaat-overrides";
import {
  FIXED_ZUHR,
  FRIDAY_KHUTBAH_UNTIL,
  durbanNow,
  fridayKhutbah,
  isFriday,
  timeToMin,
  timetable,
  type Prayer,
  type SecondaryTime,
} from "@/lib/masjid-data";

/** Build today's board timetable: DBN solar + Maghrib, fixed Zuhr, editable Fajr/Asr/Esha. */
export function resolveTimetable(date = new Date(), overrides: JamaatOverrides = defaultJamaatOverrides()) {
  const day = getDbnDay(date);
  const maghrib = day ? padHm(day["Magh rib"]) : (timetable.prayers.find((p) => p.name === "Maghrib")?.jamaat ?? "18:33");
  const secondary: SecondaryTime[] = day
    ? [
        { label: "Sehri ends", time: padHm(day["Suhoor Ends"]) },
        { label: "Sunrise", time: padHm(day["Sunrise Starts"]) },
        { label: "Ishraaq", time: padHm(day.Ishraaq) },
        { label: "Zawaal", time: padHm(day["Zawaal Starts"]) },
        { label: "Sunset", time: subtractMinutes(maghrib, 3) },
      ]
    : timetable.secondary;

  const prayers: Prayer[] = [
    { name: "Fajr", azaan: overrides.fajr.azaan, jamaat: overrides.fajr.jamaat },
    { name: "Zuhr", azaan: FIXED_ZUHR.azaan, jamaat: FIXED_ZUHR.jamaat },
    { name: "Asr", azaan: overrides.asr.azaan, jamaat: overrides.asr.jamaat },
    { name: "Maghrib", jamaat: maghrib },
    { name: "Esha", azaan: overrides.esha.azaan, jamaat: overrides.esha.jamaat },
  ];

  return {
    verified: true,
    effectiveDate: day ? `${day.Date} · Durban table` : timetable.effectiveDate,
    dayKey: dbnDateKey(date),
    maghribLinked: Boolean(day),
    prayers,
    secondary,
    notes: timetable.notes,
    frozen: day
      ? [
          { label: "Subha Sadiq (Fajr start)", time: padHm(day.Fajr) },
          { label: "Sehri ends", time: padHm(day["Suhoor Ends"]) },
          { label: "Sunrise", time: padHm(day["Sunrise Starts"]) },
          { label: "Ishraaq", time: padHm(day.Ishraaq) },
          { label: "Zawaal", time: padHm(day["Zawaal Starts"]) },
          { label: "Zuhr Jamaat (fixed)", time: FIXED_ZUHR.jamaat },
          { label: "Maghrib / Iftar", time: maghrib },
          { label: "Sunset (est.)", time: subtractMinutes(maghrib, 3) },
        ]
      : secondary.map((item) => ({ label: item.label, time: item.time })),
  };
}

/** Salaah list for a Durban day. Friday shows Khutbah in place of Zuhr until ~3pm, then Zuhr again. */
export function prayersFor(date = new Date(), overrides: JamaatOverrides = defaultJamaatOverrides()): Prayer[] {
  const base = resolveTimetable(date, overrides).prayers;
  if (!isFriday(date)) return base;
  if (durbanNow(date) >= timeToMin(FRIDAY_KHUTBAH_UNTIL)) return base;
  return base.map((prayer) =>
    prayer.name === fridayKhutbah.replaces ? { name: fridayKhutbah.name, azaan: fridayKhutbah.azaan, jamaat: fridayKhutbah.jamaat } : prayer,
  );
}

/** Board / timetable label when Friday Esha +30 is in effect. */
export function withFridayEshaLabel(prayers: Prayer[], fridayEshaActive: boolean): Prayer[] {
  if (!fridayEshaActive) return prayers;
  return prayers.map((prayer) => (prayer.name === "Esha" ? { ...prayer, name: "Esha Friday" } : prayer));
}
