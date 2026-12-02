import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Reads `key` from localStorage, parses it as JSON and passes it through `validate`.
 * Missing, unreadable or corrupted values fall back to `fallback`. Corrupted JSON is
 * copied to `<key>.corrupt` so it isn't silently lost before it gets overwritten.
 */
function read<T>(key: string, fallback: T, validate: (raw: unknown) => T): T {
  let raw: string | null
  try {
    raw = window.localStorage.getItem(key)
  } catch (err) {
    console.warn(`localStorage read failed for "${key}"`, err)
    return fallback
  }
  if (raw === null) return fallback
  try {
    return validate(JSON.parse(raw))
  } catch (err) {
    console.warn(`Corrupted data in localStorage "${key}", using default`, err)
    try {
      window.localStorage.setItem(`${key}.corrupt`, raw)
    } catch {
      /* ignore */
    }
    return fallback
  }
}

function write<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    // Quota exceeded, private mode, storage disabled, etc. Keep working in memory.
    console.warn(`localStorage write failed for "${key}"`, err)
  }
}

/**
 * useState that is mirrored to localStorage and kept in sync across tabs.
 * `validate` turns parsed JSON into a valid T (or throws / returns a safe default).
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  validate: (raw: unknown) => T,
): [T, (update: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => read(key, fallback, validate))

  const set = useCallback(
    (update: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof update === 'function' ? (update as (p: T) => T)(prev) : update
        write(key, next)
        return next
      })
    },
    [key],
  )

  // Keep the latest fallback/validate without re-subscribing on every render.
  const parse = useRef({ fallback, validate })
  useEffect(() => {
    parse.current = { fallback, validate }
  })

  // Another tab changed the same key: pick up its value.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.storageArea === window.localStorage && e.key === key) {
        setValue(read(key, parse.current.fallback, parse.current.validate))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  return [value, set]
}
