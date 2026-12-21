import { listedResearch } from "./latestPublicResearch.mjs";

const longDate = new Intl.DateTimeFormat("en-US", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
});

export function articleHeaderDate(item, now) {
  // dateISO is the editorial calendar day. Use the release instant only for eligibility.
  const iso = item?.dateISO;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso < "2026-12-01") return null;
  const day = new Date(iso + "T00:00:00Z");
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== iso) return null;
  if (!listedResearch([item], now).length) return null;
  return { iso, label: longDate.format(day) };
}
