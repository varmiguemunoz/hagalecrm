import { IMPORT_BATCH_SIZE, type ImportRow, type ImportRowResult, type WebhookSettings } from '@hagalecrm/shared'
import { toast } from 'sonner'
import { captureMessages } from '@/modules/capture/messages'
import { useT } from '@/modules/core/lib/i18n'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { captureKeys } from '@/modules/capture/hooks/capture.queries'
import { chunk } from '@/modules/capture/lib/column-mapping'
import { leadsExportFileName } from '@/modules/capture/lib/leads-export'
import { captureService } from '@/modules/capture/services/capture.service'
import { saveFile } from '@/modules/core/lib/save-file'
import { leadsKeys } from '@/modules/leads'
import type { ImportState } from '@/modules/capture/types/capture.types'

export function useRotateWebhookKey(crmId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => captureService.rotateKey(crmId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: captureKeys.webhook(crmId) }),
  })
}

export function useSaveWebhookSettings(crmId: string) {
  const t = useT(captureMessages)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (settings: WebhookSettings) => captureService.saveSettings(crmId, settings),
    onSuccess: (integration) => {
      queryClient.setQueryData(captureKeys.webhook(crmId), integration)
      toast.success(t('settingsSaved'))
    },
  })
}

export function useLeadImport(crmId: string) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<ImportState>({ phase: 'idle' })

  const start = async (rows: ImportRow[]) => {
    const results: ImportRowResult[] = []
    setState({ phase: 'running', done: 0, total: rows.length })

    for (const batch of chunk(rows, IMPORT_BATCH_SIZE)) {
      const firstRowNumber = results.length + 1
      try {
        results.push(...(await captureService.importBatch(crmId, firstRowNumber, batch)))
        setState({ phase: 'running', done: results.length, total: rows.length })
      } catch {
        setState({ phase: 'failed', results, failedAtRow: firstRowNumber })
        return
      }
    }

    setState({ phase: 'finished', results })
    await queryClient.invalidateQueries({ queryKey: leadsKeys.all(crmId) })
  }

  return { state, start, reset: () => setState({ phase: 'idle' }) }
}

export function useLeadsExport(crmId: string, crmName: string) {
  const t = useT(captureMessages)

  return useMutation({
    mutationFn: async () => saveFile(await captureService.exportLeads(crmId, {}), leadsExportFileName(crmName, new Date())),
    onError: () => toast.error(t('exportFailed')),
  })
}
