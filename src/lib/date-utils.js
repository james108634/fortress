const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function formatRelativeTime(value) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "time unavailable";
  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const intervals = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.34524, "week"],
    [12, "month"],
    [Number.POSITIVE_INFINITY, "year"]
  ];
  let amount = seconds;
  for (const [threshold, unit] of intervals) {
    if (Math.abs(amount) < threshold) return relativeTime.format(Math.round(amount), unit);
    amount /= threshold;
  }
  return "time unavailable";
}
