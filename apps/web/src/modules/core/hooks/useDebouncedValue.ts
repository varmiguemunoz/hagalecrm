import { useEffect, useState } from 'react'

export function useDebouncedValue<Value>(value: Value, delayInMs = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayInMs)
    return () => clearTimeout(timer)
  }, [value, delayInMs])

  return debouncedValue
}
