import { Box, Button, EmptyState, HStack, Heading, Table, Text, VStack } from '@chakra-ui/react'
import { useEffect, useRef } from 'react'
import type { Entry } from '../types'
import { downloadCsv } from '../utils/csv'
import { formatDate, formatDuration, formatEndTime, formatTime } from '../utils/format'
import { DeleteButton } from './DeleteButton'
import { NoteInput } from './NoteInput'

interface HistoryTableProps {
  /** Newest first. */
  entries: Entry[]
  /** When set, the note field of this entry receives focus (used right after Stop). */
  focusId: string | null
  onFocused: () => void
  onNoteChange: (id: string, note: string) => void
  onDelete: (id: string) => void
}

export function HistoryTable({ entries, focusId, onFocused, onNoteChange, onDelete }: HistoryTableProps) {
  const inputs = useRef(new Map<string, HTMLInputElement>())

  useEffect(() => {
    if (!focusId) return
    const el = inputs.current.get(focusId)
    if (el) {
      el.focus()
      onFocused()
    }
  }, [focusId, entries, onFocused])

  const totalMs = entries.reduce((sum, e) => sum + e.durationMs, 0)
  const exportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10)
    downloadCsv(entries, `worktimer-${stamp}.csv`)
  }

  return (
    <Box as="section" aria-labelledby="history-heading" w="full">
      <HStack justify="space-between" mb="3" wrap="wrap" gap="2">
        <Heading as="h2" id="history-heading" size="lg">
          History
        </Heading>
        <Button size="sm" variant="outline" onClick={exportCsv} disabled={entries.length === 0}>
          Export CSV
        </Button>
      </HStack>

      {entries.length === 0 ? (
        <EmptyState.Root borderWidth="1px" borderRadius="l2">
          <EmptyState.Content>
            <EmptyState.Indicator>⏱</EmptyState.Indicator>
            <VStack textAlign="center">
              <EmptyState.Title>No sessions yet</EmptyState.Title>
              <EmptyState.Description>
                Press Start, do some work, then Stop. Each session shows up here so you can note what
                you did.
              </EmptyState.Description>
            </VStack>
          </EmptyState.Content>
        </EmptyState.Root>
      ) : (
        <Table.ScrollArea borderWidth="1px" borderRadius="l2" position="relative">
          <Table.Root size="sm" interactive>
            <Table.Caption captionSide="bottom" srOnly>
              Logged sessions, newest first
            </Table.Caption>
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader whiteSpace="nowrap">Date</Table.ColumnHeader>
                <Table.ColumnHeader>Start</Table.ColumnHeader>
                <Table.ColumnHeader>End</Table.ColumnHeader>
                <Table.ColumnHeader>Duration</Table.ColumnHeader>
                <Table.ColumnHeader w="full">Note</Table.ColumnHeader>
                <Table.ColumnHeader>
                  <Text srOnly>Actions</Text>
                </Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {entries.map((e) => {
                const date = formatDate(e.startedAt)
                const start = formatTime(e.startedAt)
                return (
                  <Table.Row key={e.id}>
                    <Table.Cell whiteSpace="nowrap">{date}</Table.Cell>
                    <Table.Cell whiteSpace="nowrap">
                      <time dateTime={e.startedAt}>{start}</time>
                    </Table.Cell>
                    <Table.Cell whiteSpace="nowrap">
                      <time dateTime={e.endedAt}>{formatEndTime(e.startedAt, e.endedAt)}</time>
                    </Table.Cell>
                    <Table.Cell whiteSpace="nowrap" fontFamily="mono" fontVariantNumeric="tabular-nums">
                      {formatDuration(e.durationMs)}
                    </Table.Cell>
                    <Table.Cell>
                      <NoteInput
                        ref={(el) => {
                          if (el) inputs.current.set(e.id, el)
                          else inputs.current.delete(e.id)
                        }}
                        value={e.note}
                        label={`Note for session on ${date} at ${start}`}
                        onSave={(note) => onNoteChange(e.id, note)}
                      />
                    </Table.Cell>
                    <Table.Cell textAlign="end">
                      <DeleteButton
                        label={`Delete session on ${date} at ${start}`}
                        onConfirm={() => onDelete(e.id)}
                      />
                    </Table.Cell>
                  </Table.Row>
                )
              })}
            </Table.Body>
            <Table.Footer>
              <Table.Row>
                <Table.Cell colSpan={3} fontWeight="semibold">
                  Total ({entries.length} {entries.length === 1 ? 'session' : 'sessions'})
                </Table.Cell>
                <Table.Cell fontWeight="semibold" fontFamily="mono" fontVariantNumeric="tabular-nums" whiteSpace="nowrap">
                  {formatDuration(totalMs)}
                </Table.Cell>
                <Table.Cell colSpan={2} />
              </Table.Row>
            </Table.Footer>
          </Table.Root>
        </Table.ScrollArea>
      )}
    </Box>
  )
}
