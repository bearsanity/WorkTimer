const pad = (n: number) => String(n).padStart(2, '0')

/** Formats milliseconds as HH:MM:SS (hours grow past 99 if needed). Optionally appends tenths. */
export function formatDuration(ms: number, opts: { tenths?: boolean } = {}): string {
  const safe = Math.max(0, Math.floor(ms))
  const totalSeconds = Math.floor(safe / 1000)
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  const base = `${pad(h)}:${pad(m)}:${pad(s)}`
  return opts.tenths ? `${base}.${Math.floor((safe % 1000) / 100)}` : base
}

const dateFmt = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
const shortDateFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })

/** "Tue, Dec 2, 2026" */
export const formatDate = (iso: string) => dateFmt.format(new Date(iso))

/** "2:14 PM" */
export const formatTime = (iso: string) => timeFmt.format(new Date(iso))

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/** End time of day; prefixed with the date when the session ran past midnight ("Dec 3, 12:10 AM"). */
export function formatEndTime(startIso: string, endIso: string): string {
  const start = new Date(startIso)
  const end = new Date(endIso)
  return sameDay(start, end) ? timeFmt.format(end) : `${shortDateFmt.format(end)}, ${timeFmt.format(end)}`
}
