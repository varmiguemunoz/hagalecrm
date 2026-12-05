const COLOR_TOKENS = [
  'paper',
  'surface',
  'sunken',
  'line',
  'line-strong',
  'ink',
  'muted',
  'accent',
  'accent-hover',
  'accent-soft',
  'success',
  'success-soft',
  'warning',
  'warning-soft',
  'danger',
  'danger-soft',
  'rail',
  'rail-raised',
]

export function ColorSwatches() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {COLOR_TOKENS.map((token) => (
        <li key={token} className="flex flex-col gap-2">
          <span className="h-16 rounded-ui border border-line" style={{ background: `var(--app-${token})` }} />
          <span className="label-text text-muted">{token}</span>
        </li>
      ))}
    </ul>
  )
}
