/** `Intl` covers everything the deprecated app used date-fns for. Formatters
 *  are module-level because constructing one is comparatively expensive and
 *  they are reused on every row. */

const timestampFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

/**
 * Always absolute, never "today at 11:30".
 *
 * Relative-if-today is the usual pattern but it costs you a sortable column:
 * `11:30` and `28 Jul` do not compare visually, so scanning a mixed queue
 * tells you nothing about ordering. One format, no branching.
 */
export function formatTimestamp(iso: string): string {
  return timestampFormatter.format(new Date(iso)).replace(",", "")
}

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso))
}

export function daysUntil(iso: string, now: Date = new Date()): number {
  const millisecondsPerDay = 86_400_000
  const target = new Date(iso).setHours(0, 0, 0, 0)
  const today = new Date(now).setHours(0, 0, 0, 0)
  return Math.round((target - today) / millisecondsPerDay)
}
