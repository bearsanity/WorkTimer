import { Input } from '@chakra-ui/react'
import { forwardRef, useEffect, useState } from 'react'

interface NoteInputProps {
  value: string
  label: string
  onSave: (note: string) => void
}

/** Inline note editor: keeps a local draft, saves on blur or Enter, Escape reverts. */
export const NoteInput = forwardRef<HTMLInputElement, NoteInputProps>(function NoteInput(
  { value, label, onSave },
  ref,
) {
  const [draft, setDraft] = useState(value)

  // Reflect outside changes (e.g. another tab) when not mid-edit.
  useEffect(() => setDraft(value), [value])

  const commit = () => {
    if (draft !== value) onSave(draft)
  }

  return (
    <Input
      ref={ref}
      size="sm"
      variant="flushed"
      minW="48"
      placeholder="Add a note…"
      aria-label={label}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          commit()
          e.currentTarget.blur()
        } else if (e.key === 'Escape') {
          setDraft(value)
        }
      }}
    />
  )
})
