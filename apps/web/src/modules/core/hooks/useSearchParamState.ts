import { useSearchParams } from 'react-router'

export type SearchParamChanges = Record<string, string>

export function useSearchParamsPatch() {
  const [, setSearchParams] = useSearchParams()

  return (changes: SearchParamChanges) => {
    setSearchParams(
      (params) => {
        for (const [name, value] of Object.entries(changes)) {
          if (value) params.set(name, value)
          else params.delete(name)
        }
        return params
      },
      { replace: true },
    )
  }
}

export function useSearchParamState(name: string) {
  const [searchParams] = useSearchParams()
  const patch = useSearchParamsPatch()
  const value = searchParams.get(name) ?? ''
  const setValue = (nextValue: string) => patch({ [name]: nextValue })

  return [value, setValue] as const
}
