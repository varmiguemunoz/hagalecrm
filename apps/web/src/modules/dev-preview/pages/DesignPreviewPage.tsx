import { LuInbox, LuPlus, LuTriangleAlert } from 'react-icons/lu'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Badge } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { ColorSwatches } from '@/modules/dev-preview/components/ColorSwatches'
import { PreviewSection } from '@/modules/dev-preview/components/PreviewSection'
import { SampleLeadForm } from '@/modules/dev-preview/components/SampleLeadForm'
import { SampleLeadsTable } from '@/modules/dev-preview/components/SampleLeadsTable'
import { SampleMetrics } from '@/modules/dev-preview/components/SampleMetrics'
import { SampleToasts } from '@/modules/dev-preview/components/SampleToasts'

export function DesignPreviewPage() {
  return (
    <div>
      <h1 className="title-display text-page-title">Design preview</h1>
      <p className="mt-2 max-w-2xl text-muted">Development only. Sample data, not real figures.</p>

      <PreviewSection title="Color">
        <ColorSwatches />
      </PreviewSection>

      <PreviewSection title="Type">
        <p className="title-display text-page-title">Leads delivered</p>
        <p className="mt-4 title-display text-section-title">Monteleone Investments</p>
        <p className="mt-4 max-w-2xl">
          Every sentence people read is set in Montserrat. Departure Mono carries headings, numbers and small marks, always at multiples of
          11 pixels so the pixel grid stays sharp.
        </p>
        <p className="mt-4 label-text text-muted">Small mark · 11 px</p>
        <p className="mt-4 numeric text-numeral-sm">1,248 · 37% · 04:12</p>
      </PreviewSection>

      <PreviewSection title="Metrics">
        <SampleMetrics />
      </PreviewSection>

      <PreviewSection title="Actions">
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={<LuPlus aria-hidden />}>New lead</Button>
          <Button variant="secondary">Export</Button>
          <Button variant="ghost">Cancel</Button>
          <Button isLoading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Badge>New</Badge>
          <Badge tone="success">Qualified</Badge>
          <Badge tone="warning">Waiting 24 h</Badge>
          <Badge tone="danger">Lost</Badge>
        </div>
      </PreviewSection>

      <PreviewSection title="Form">
        <SampleLeadForm />
      </PreviewSection>

      <PreviewSection title="Table">
        <SampleLeadsTable />
      </PreviewSection>

      <PreviewSection title="Toasts">
        <SampleToasts />
      </PreviewSection>

      <PreviewSection title="States">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-ui border border-line bg-surface p-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-3/4" />
          </div>
          <div className="rounded-ui border border-line bg-surface px-6">
            <StateMessage icon={<LuInbox aria-hidden />} title="No leads yet" body="Leads from your webhook will show up here." />
          </div>
          <div className="rounded-ui border border-line bg-surface px-6">
            <StateMessage
              icon={<LuTriangleAlert aria-hidden />}
              tone="danger"
              title="We could not load the leads"
              body="Check your connection and try again."
            />
          </div>
        </div>
      </PreviewSection>
    </div>
  )
}
