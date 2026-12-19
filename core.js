export const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
export const day = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((x) => String(x).padStart(2, "0"))
    .join("-");
export function week(d) {
  return Array.from(
    { length: 7 },
    (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 6 + i, 12),
  );
}
export const fresh = () => ({ days: {}, entries: [], plan: null, safe: [] });
export const labels = ["খুব খারাপ", "খারাপ", "মাঝামাঝি", "ভালো", "বেশ ভালো"];
export function summary(db, d) {
  const dates = week(d).map(day);
  const checks = dates.map((x) => db.days[x]).filter(Boolean);
  const done = db.entries.filter((x) => dates.includes(x.date));
  const activities = done.filter((x) => x.type === "plan");
  const mean = (k) => {
    const a = checks.filter((x) => Number.isFinite(x[k]));
    return a.length
      ? bn((a.reduce((s, x) => s + x[k], 0) / a.length).toFixed(1))
      : "—";
  };
  return { checks, done, activities, mean };
}
export function record(db, type, answers, date) {
  const entry = { type, answers, date };
  return {
    ...db,
    plan: type === "plan" ? null : db.plan,
    entries: [entry, ...db.entries],
  };
}
