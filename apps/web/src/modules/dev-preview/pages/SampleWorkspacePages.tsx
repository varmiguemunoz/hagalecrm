import { SampleDataNote } from '@/modules/dev-preview/components/SampleDataNote'
import { WithSampleData } from '@/modules/dev-preview/components/WithSampleData'
import { AgencyDashboardPage } from '@/modules/dashboards/pages/AgencyDashboardPage'
import { CrmDashboardPage } from '@/modules/dashboards/pages/CrmDashboardPage'
import { SelectWorkspacePage } from '@/modules/workspaces/pages/SelectWorkspacePage'

export function SampleAgencyPage() {
  return (
    <>
      <AgencyDashboardPage />
      <SampleDataNote />
    </>
  )
}

export function SampleCrmPage() {
  return (
    <>
      <CrmDashboardPage />
      <SampleDataNote />
    </>
  )
}

export function SampleSelectWorkspacePage() {
  return (
    <WithSampleData>
      <SelectWorkspacePage />
      <SampleDataNote />
    </WithSampleData>
  )
}
