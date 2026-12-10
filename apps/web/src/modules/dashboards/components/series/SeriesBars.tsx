import type { SeriesPoint } from '@hagalecrm/shared'

const SLOT = 10

const BAR_GAP = 1.5

const HEIGHT = 100

export function SeriesBars({ points, scale }: { points: SeriesPoint[]; scale: number }) {
  const heightOf = (value: number) => (value / scale) * HEIGHT

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${points.length * SLOT} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="h-40 w-full overflow-visible border-b border-line-strong"
    >
      <line x1={0} x2={points.length * SLOT} y1={HEIGHT / 2} y2={HEIGHT / 2} className="stroke-line" vectorEffect="non-scaling-stroke" />
      <line x1={0} x2={points.length * SLOT} y1={0} y2={0} className="stroke-line" vectorEffect="non-scaling-stroke" />
      {points.map((point, index) => (
        <g key={point.bucket}>
          <rect
            x={index * SLOT + BAR_GAP}
            width={SLOT - BAR_GAP * 2}
            y={HEIGHT - heightOf(point.received)}
            height={heightOf(point.received)}
            className="fill-line-strong"
          />
          <rect
            x={index * SLOT + BAR_GAP}
            width={SLOT - BAR_GAP * 2}
            y={HEIGHT - heightOf(point.won)}
            height={heightOf(point.won)}
            className="fill-success"
          />
        </g>
      ))}
    </svg>
  )
}
