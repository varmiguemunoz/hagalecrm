import { useQueryClient } from '@tanstack/react-query'
import { LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { isAxiosError } from 'axios'
import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router'
import { Forbidden } from '@/modules/core/components/Forbidden'
import { NotFound } from '@/modules/core/components/NotFound'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

function readStatus(error: unknown) {
  if (isRouteErrorResponse(error)) return error.status
  if (isAxiosError(error)) return error.response?.status
  return undefined
}

export function RouteError() {
  const t = useT(coreMessages)
  const error = useRouteError()
  const queryClient = useQueryClient()
  const revalidator = useRevalidator()

  const status = readStatus(error)
  if (status === 404) return <NotFound />
  if (status === 403) return <Forbidden />

  const retry = async () => {
    await queryClient.resetQueries()
    await revalidator.revalidate()
  }

  const retryButton = (
    <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} isLoading={revalidator.state === 'loading'} onClick={retry}>
      {t('retry')}
    </Button>
  )

  return (
    <StateMessage
      tone="danger"
      headingLevel="h1"
      icon={<LuTriangleAlert aria-hidden className="size-5" />}
      title={t('errorTitle')}
      body={t('errorBody')}
      action={retryButton}
    />
  )
}
