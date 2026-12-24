import type { BlockKind, DashboardBlock, Role } from '@hagalecrm/shared'
import { LuPlus } from 'react-icons/lu'
import { Modal } from '@/modules/core/components/Modal'
import { useT } from '@/modules/core/lib/i18n'
import { availableBlocks, BLOCK_GROUPS } from '@/modules/dashboards/lib/dashboard-editor'
import { dashboardsMessages } from '@/modules/dashboards/messages'

interface AddBlockModalProps {
  isOpen: boolean
  blocks: DashboardBlock[]
  role: Role
  onAdd: (kind: BlockKind) => void
  onClose: () => void
}

export function AddBlockModal({ isOpen, blocks, role, onAdd, onClose }: AddBlockModalProps) {
  const t = useT(dashboardsMessages)
  const groups = BLOCK_GROUPS.map((group) => ({ group, kinds: availableBlocks(blocks, role, group) })).filter(
    ({ kinds }) => kinds.length > 0,
  )

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('addBlockTitle')} size="wide">
      {groups.length === 0 ? (
        <p className="text-sm text-muted">{t('noBlocksLeft')}</p>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map(({ group, kinds }) => (
            <section key={group} aria-labelledby={`block-group-${group}`} className="flex flex-col gap-2">
              <h2 id={`block-group-${group}`} className="label-text text-muted">
                {t(`group_${group}`)}
              </h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {kinds.map((kind) => (
                  <li key={kind}>
                    <button
                      type="button"
                      onClick={() => {
                        onAdd(kind)
                        onClose()
                      }}
                      className="flex w-full items-start gap-3 rounded-ui border border-line px-4 py-3 text-left transition-colors hover:bg-paper"
                    >
                      <LuPlus aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-sm font-semibold">{t(`block_${kind}`)}</span>
                        <span className="text-sm text-muted">{t(`blockHint_${kind}`)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Modal>
  )
}
