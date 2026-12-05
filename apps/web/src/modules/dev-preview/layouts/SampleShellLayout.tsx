import { WithSampleData } from '@/modules/dev-preview/components/WithSampleData'
import { sampleAgency, sampleClientCrm } from '@/modules/dev-preview/lib/sample-workspaces'
import { LuBuilding2, LuColumns3, LuFileText, LuInbox, LuListChecks, LuRadioTower, LuSettings, LuUsers } from 'react-icons/lu'
import { WorkspaceShell } from '@/modules/workspaces/components/WorkspaceShell'
import { useOverviewItem } from '@/modules/workspaces/hooks/useOverviewItem'

export function SampleAgencyShell() {
  const overviewItem = useOverviewItem('/dev/preview/agency')

  return (
    <WithSampleData>
      <WorkspaceShell
        workspace={sampleAgency}
        navigationItems={[
          overviewItem,
          { path: '/dev/preview/agency/crms', label: 'CRMs', icon: <LuBuilding2 /> },
          { path: '/dev/preview/agency/team', label: 'Equipo', icon: <LuUsers /> },
        ]}
      />
    </WithSampleData>
  )
}

export function SampleCrmShell() {
  const overviewItem = useOverviewItem('/dev/preview/crm')

  return (
    <WithSampleData>
      <WorkspaceShell
        workspace={sampleClientCrm}
        navigationItems={[
          overviewItem,
          { path: '/dev/preview/crm/pipeline', label: 'Pipeline', icon: <LuColumns3 /> },
          { path: '/dev/preview/crm/leads', label: 'Leads', icon: <LuInbox /> },
          { path: '/dev/preview/crm/tasks', label: 'Mis tareas', icon: <LuListChecks /> },
          { path: '/dev/preview/crm/capture', label: 'Captura', icon: <LuRadioTower /> },
          { path: '/dev/preview/crm/users', label: 'Usuarios', icon: <LuUsers /> },
          { path: '/dev/preview/crm/agreement', label: 'Acuerdo', icon: <LuFileText /> },
          { path: '/dev/preview/crm/settings', label: 'Configuración', icon: <LuSettings /> },
        ]}
      />
    </WithSampleData>
  )
}
