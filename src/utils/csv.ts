import type { Entry } from '../types'
import { formatDate, formatDuration, formatEndTime, formatTime } from './format'

/** Quotes a field when it contains a comma, quote or line break; doubles embedded quotes (RFC 4180). */
export function csvField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

export function entriesToCsv(entries: Entry[]): string {
  const header = ['Date', 'Start', 'End', 'Duration', 'Note']
  const rows = entries.map((e) => [
    formatDate(e.startedAt),
    formatTime(e.startedAt),
    formatEndTime(e.startedAt, e.endedAt),
    formatDuration(e.durationMs),
    e.note,
  ])
  return [header, ...rows].map((r) => r.map(csvField).join(',')).join('\r\n') + '\r\n'
}

export function downloadCsv(entries: Entry[], filename: string) {
  // BOM so Excel opens UTF-8 notes correctly.
  const blob = new Blob(['﻿', entriesToCsv(entries)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
