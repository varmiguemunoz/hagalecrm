const SAMPLE_METRICS = [
  { label: 'Delivered this month', value: '18', note: 'of 25 guaranteed' },
  { label: 'Pending first contact', value: '4', note: 'oldest 2 h ago' },
  { label: 'Qualified', value: '7', note: '39% of delivered, estimated' },
]

export function SampleMetrics() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {SAMPLE_METRICS.map((metric) => (
        <article key={metric.label} className="rounded-ui border border-line bg-surface p-6">
          <h3 className="text-sm font-semibold text-muted">{metric.label}</h3>
          <p className="mt-3 numeric text-numeral-lg">{metric.value}</p>
          <p className="mt-2 text-sm text-muted">{metric.note}</p>
        </article>
      ))}
    </div>
  )
}
