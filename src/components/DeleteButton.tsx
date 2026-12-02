import { Button, HStack, IconButton, Popover, Portal, Text } from '@chakra-ui/react'
import { useState } from 'react'

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
  </svg>
)

interface DeleteButtonProps {
  label: string
  onConfirm: () => void
}

/** Trash icon that asks for a quick confirmation in a popover. */
export function DeleteButton({ label, onConfirm }: DeleteButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <Popover.Root open={open} onOpenChange={(e) => setOpen(e.open)} positioning={{ placement: 'left' }}>
      <Popover.Trigger asChild>
        <IconButton aria-label={label} title="Delete" variant="ghost" size="sm" colorPalette="red">
          <TrashIcon />
        </IconButton>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="auto">
            <Popover.Arrow />
            <Popover.Body p="3">
              <Text fontSize="sm" mb="2">
                Delete this entry?
              </Text>
              <HStack gap="2">
                <Button size="xs" colorPalette="red" onClick={() => { setOpen(false); onConfirm() }}>
                  Delete
                </Button>
                <Button size="xs" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
              </HStack>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}
