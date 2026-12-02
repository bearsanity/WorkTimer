import { Container, HStack, Heading, Stack } from '@chakra-ui/react'
import { useCallback, useState } from 'react'
import { HistoryTable } from './components/HistoryTable'
import { Stopwatch } from './components/Stopwatch'
import { ColorModeButton } from './components/ui/color-mode'
import { useLocalStorage } from './hooks/useLocalStorage'
import { parseEntries, parseTimerState, type Entry, type TimerState } from './types'

const ENTRIES_KEY = 'worktimer.entries'
const TIMER_KEY = 'worktimer.timer'
const NO_ENTRIES: Entry[] = []

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

export default function App() {
  const [entries, setEntries] = useLocalStorage<Entry[]>(ENTRIES_KEY, NO_ENTRIES, parseEntries)
  const [timer, setTimer] = useLocalStorage<TimerState>(TIMER_KEY, null, parseTimerState)
  const [focusId, setFocusId] = useState<string | null>(null)

  const start = () => setTimer({ startedAt: Date.now() })

  const stop = (endedAt: number) => {
    if (!timer) return
    const entry: Entry = {
      id: newId(),
      startedAt: new Date(timer.startedAt).toISOString(),
      endedAt: new Date(endedAt).toISOString(),
      durationMs: Math.max(0, endedAt - timer.startedAt),
      note: '',
    }
    setTimer(null)
    setEntries((prev) => [entry, ...prev])
    setFocusId(entry.id)
  }

  // Moving the start earlier adds time; later removes it (never past "now", so elapsed stays >= 0).
  const adjust = (deltaMs: number) =>
    setTimer((t) => (t ? { startedAt: Math.min(t.startedAt - deltaMs, Date.now()) } : t))

  const updateNote = (id: string, note: string) =>
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, note } : e)))

  const deleteEntry = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id))

  const clearFocus = useCallback(() => setFocusId(null), [])

  return (
    <Container maxW="4xl" py={{ base: '6', md: '10' }} px={{ base: '3', md: '6' }}>
      <Stack gap="8">
        <HStack justify="space-between">
          <Heading as="h1" size="2xl">
            WorkTimer
          </Heading>
          <ColorModeButton />
        </HStack>
        <Stopwatch startedAt={timer?.startedAt ?? null} onStart={start} onStop={stop} onAdjust={adjust} />
        <HistoryTable
          entries={entries}
          focusId={focusId}
          onFocused={clearFocus}
          onNoteChange={updateNote}
          onDelete={deleteEntry}
        />
      </Stack>
    </Container>
  )
}
