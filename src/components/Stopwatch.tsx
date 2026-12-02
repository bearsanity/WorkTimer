import { Button, Card, HStack, Text } from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import { formatDuration } from '../utils/format'

interface StopwatchProps {
  /** Epoch ms when the current run started, or null when stopped. */
  startedAt: number | null
  onStart: () => void
  /** Called with the stop time; returns nothing. The parent logs the session. */
  onStop: (endedAt: number) => void
  /** Shift the running start time so elapsed grows (positive) or shrinks (negative) by deltaMs. */
  onAdjust: (deltaMs: number) => void
}

const MINUTE = 60_000

export function Stopwatch({ startedAt, onStart, onStop, onAdjust }: StopwatchProps) {
  const running = startedAt !== null
  const [now, setNow] = useState(() => Date.now())
  // Reading shown while stopped (the last run), until Reset clears it.
  const [lastElapsed, setLastElapsed] = useState(0)

  useEffect(() => {
    if (!running) return
    // The interval only triggers re-renders; elapsed time is always derived from timestamps,
    // so throttled or skipped ticks never cause drift.
    const id = window.setInterval(() => setNow(Date.now()), 50)
    return () => window.clearInterval(id)
  }, [running])

  const elapsed = running ? Math.max(0, now - startedAt) : lastElapsed

  const toggle = () => {
    if (running) {
      const endedAt = Date.now()
      setLastElapsed(Math.max(0, endedAt - startedAt))
      onStop(endedAt)
    } else {
      setLastElapsed(0)
      onStart()
    }
  }

  return (
    <Card.Root w="full" maxW="lg" mx="auto" size="lg">
      <Card.Body alignItems="center" gap="6">
        <Text
          as="output"
          aria-label="Elapsed time"
          aria-live="off"
          fontFamily="mono"
          fontVariantNumeric="tabular-nums"
          fontWeight="semibold"
          fontSize={{ base: '4xl', sm: '6xl' }}
          lineHeight="1"
          letterSpacing="tight"
        >
          {formatDuration(elapsed, { tenths: true })}
        </Text>
        <Text fontSize="sm" color="fg.muted" minH="5">
          {running ? 'Running… the session is logged when you stop.' : 'Stopped'}
        </Text>
        <HStack gap="2">
          <Button
            onClick={() => onAdjust(-MINUTE)}
            variant="outline"
            size="sm"
            disabled={!running || elapsed < MINUTE}
            aria-label="Subtract one minute"
            title="Subtract one minute"
          >
            −1 min
          </Button>
          <Button
            onClick={() => onAdjust(MINUTE)}
            variant="outline"
            size="sm"
            disabled={!running}
            aria-label="Add one minute"
            title="Add one minute (e.g. if you started late)"
          >
            +1 min
          </Button>
        </HStack>
        <HStack gap="3">
          <Button
            onClick={toggle}
            colorPalette={running ? 'red' : 'green'}
            size="lg"
            minW="32"
            aria-label={running ? 'Stop stopwatch and log session' : 'Start stopwatch'}
          >
            {running ? 'Stop' : 'Start'}
          </Button>
          <Button
            onClick={() => setLastElapsed(0)}
            variant="outline"
            size="lg"
            disabled={running || lastElapsed === 0}
            aria-label="Reset stopwatch display"
          >
            Reset
          </Button>
        </HStack>
      </Card.Body>
    </Card.Root>
  )
}
