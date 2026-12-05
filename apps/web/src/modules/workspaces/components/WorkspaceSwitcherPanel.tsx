import type { AgencyMembership, CrmMembership, Membership } from '@hagalecrm/shared'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { authQueries } from '@/modules/auth'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { useT } from '@/modules/core/lib/i18n'
import { AgencyCrmsGroup } from '@/modules/workspaces/components/AgencyCrmsGroup'
import { OptionGroup } from '@/modules/workspaces/components/OptionGroup'
import { WorkspaceOption } from '@/modules/workspaces/components/WorkspaceOption'
import { useCurrentWorkspace } from '@/modules/workspaces/hooks/current-workspace'
import { matchesSearch, pickContextAgencyId } from '@/modules/workspaces/lib/workspace-search'
import { agencyPath, crmPath } from '@/modules/workspaces/lib/workspace-paths'
import { workspacesMessages } from '@/modules/workspaces/messages'

function isAgency(membership: Membership): membership is AgencyMembership {
  return membership.organizationType === 'agency'
}

function isCrm(membership: Membership): membership is CrmMembership {
  return membership.organizationType === 'crm'
}

export function WorkspaceSwitcherPanel({ onPick }: { onPick: () => void }) {
  const t = useT(workspacesMessages)
  const workspace = useCurrentWorkspace()
  const { data: me } = useSuspenseQuery(authQueries.me())
  const [search, setSearch] = useState('')

  const agencies = me.memberships.filter(isAgency)
  const contextAgencyId = pickContextAgencyId(workspace, agencies)
  const ownCrms = me.memberships.filter(isCrm).filter((crm) => crm.parentAgencyId !== contextAgencyId || !contextAgencyId)

  const visibleAgencies = agencies.filter((agency) => matchesSearch(agency.organizationName, search))
  const visibleOwnCrms = ownCrms.filter((crm) => matchesSearch(crm.organizationName, search))
  const hasNoLocalMatches = search.trim() !== '' && visibleAgencies.length + visibleOwnCrms.length === 0

  return (
    <div className="flex flex-col gap-3">
      <SearchInput autoFocus label={t('searchWorkspaces')} value={search} onValueChange={setSearch} />

      {visibleAgencies.length > 0 && (
        <OptionGroup title={t('agencies')}>
          {visibleAgencies.map((agency) => (
            <WorkspaceOption
              key={agency.organizationId}
              to={agencyPath(agency.organizationId)}
              name={agency.organizationName}
              isCurrent={workspace.id === agency.organizationId}
              onPick={onPick}
            />
          ))}
        </OptionGroup>
      )}

      {contextAgencyId && <AgencyCrmsGroup agencyId={contextAgencyId} search={search} onPick={onPick} />}

      {visibleOwnCrms.length > 0 && (
        <OptionGroup title={t('myCrms')}>
          {visibleOwnCrms.map((crm) => (
            <WorkspaceOption
              key={crm.organizationId}
              to={crmPath(crm.organizationId)}
              name={crm.organizationName}
              isCurrent={workspace.id === crm.organizationId}
              onPick={onPick}
            />
          ))}
        </OptionGroup>
      )}

      {!contextAgencyId && hasNoLocalMatches && <p className="px-2 text-sm text-muted">{t('noResults', { search: search.trim() })}</p>}
    </div>
  )
}
