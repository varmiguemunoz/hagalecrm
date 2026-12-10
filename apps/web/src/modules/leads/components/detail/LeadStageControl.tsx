import type { Lead, Stage } from '@hagalecrm/shared'
import { useState } from 'react'
import { useT } from '@/modules/core/lib/i18n'
import { FilterSelect } from '@/modules/core/components/form/FilterSelect'
import { WonDialog } from '@/modules/leads/components/dialogs/WonDialog'
import { useMoveLeadFromDetail } from '@/modules/leads/hooks/pipeline.mutations'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface LeadStageControlProps {
  crmId: string
  lead: Lead
  stages: Stage[]
}

export function LeadStageControl({ crmId, lead, stages }: LeadStageControlProps) {
  const t = useT(pipelineMessages)
  const moveLead = useMoveLeadFromDetail(crmId, lead.id)
  const [stageToWin, setStageToWin] = useState<Stage | null>(null)
  const options = stages.map((stage) => ({ value: stage.id, label: stage.name }))

  const changeStage = (stageId: string) => {
    const stage = stages.find((candidate) => candidate.id === stageId)
    if (!stage) return
    if (stage.category === 'won') return setStageToWin(stage)
    moveLead.mutate({ stageId })
  }

  const confirmWin = (valueCents: number | null) => {
    if (stageToWin) moveLead.mutate({ stageId: stageToWin.id, valueCents })
    setStageToWin(null)
  }

  return (
    <>
      <FilterSelect label={t('stage')} value={lead.stageId ?? ''} options={options} onChange={changeStage} />
      <WonDialog lead={stageToWin ? lead : null} onConfirm={confirmWin} onClose={() => setStageToWin(null)} />
    </>
  )
}
