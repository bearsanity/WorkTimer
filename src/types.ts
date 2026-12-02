/** One completed stopwatch session, as stored in localStorage. */
export interface Entry {
  /** Unique id (crypto.randomUUID when available). */
  id: string
  /** ISO 8601 timestamp of when the session started. */
  startedAt: string
  /** ISO 8601 timestamp of when the session stopped. */
  endedAt: string
  /** endedAt - startedAt, in milliseconds. */
  durationMs: number
  /** Free-text note the user can edit. */
  note: string
}

/** Persisted stopwatch state. `null` means the stopwatch is not running. */
export type TimerState = { startedAt: number } | null

export function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.startedAt === 'string' &&
    !Number.isNaN(Date.parse(v.startedAt)) &&
    typeof v.endedAt === 'string' &&
    !Number.isNaN(Date.parse(v.endedAt)) &&
    typeof v.durationMs === 'number' &&
    Number.isFinite(v.durationMs) &&
    typeof v.note === 'string'
  )
}

/** Keeps the valid entries; anything that isn't an array becomes an empty list. */
export function parseEntries(value: unknown): Entry[] {
  return Array.isArray(value) ? value.filter(isEntry) : []
}

export function parseTimerState(value: unknown): TimerState {
  if (typeof value !== 'object' || value === null) return null
  const startedAt = (value as Record<string, unknown>).startedAt
  return typeof startedAt === 'number' && Number.isFinite(startedAt) ? { startedAt } : null
}
