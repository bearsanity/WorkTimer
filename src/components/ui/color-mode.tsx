'use client'

// Adapted from Chakra UI v3's `color-mode` snippet (npx @chakra-ui/cli snippet add color-mode),
// with the react-icons dependency replaced by two inline SVGs.
import type { IconButtonProps } from '@chakra-ui/react'
import { ClientOnly, IconButton, Skeleton } from '@chakra-ui/react'
import { ThemeProvider, useTheme, type ThemeProviderProps } from 'next-themes'
import { forwardRef } from 'react'

export type ColorModeProviderProps = ThemeProviderProps
export type ColorMode = 'light' | 'dark'

export function ColorModeProvider(props: ColorModeProviderProps) {
  // In a client-rendered Vite app React never executes next-themes' inline <script>, and React 19
  // warns about it. Marking it as a data block silences that; index.html applies the theme pre-paint.
  return (
    <ThemeProvider
      attribute="class"
      disableTransitionOnChange
      scriptProps={{ type: 'application/json' }}
      {...props}
    />
  )
}

export function useColorMode() {
  const { resolvedTheme, setTheme, forcedTheme } = useTheme()
  const colorMode = (forcedTheme || resolvedTheme) as ColorMode | undefined
  const toggleColorMode = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  return { colorMode, setColorMode: setTheme, toggleColorMode }
}

const SunIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
)

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
)

type ColorModeButtonProps = Omit<IconButtonProps, 'aria-label'>

export const ColorModeButton = forwardRef<HTMLButtonElement, ColorModeButtonProps>(
  function ColorModeButton(props, ref) {
    const { colorMode, toggleColorMode } = useColorMode()
    const next = colorMode === 'dark' ? 'light' : 'dark'
    return (
      <ClientOnly fallback={<Skeleton boxSize="9" />}>
        <IconButton
          onClick={toggleColorMode}
          variant="ghost"
          aria-label={`Switch to ${next} mode`}
          title={`Switch to ${next} mode`}
          size="sm"
          ref={ref}
          {...props}
          css={{ _icon: { width: '5', height: '5' } }}
        >
          {colorMode === 'dark' ? <SunIcon /> : <MoonIcon />}
        </IconButton>
      </ClientOnly>
    )
  },
)
