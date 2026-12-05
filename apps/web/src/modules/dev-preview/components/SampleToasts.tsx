import { toast } from 'sonner'
import { Button } from '@/modules/core/design-system/Button'

const waitForFakeImport = () => new Promise((resolve) => setTimeout(resolve, 1500))

export function SampleToasts() {
  const showSuccess = () => toast.success('Lead asignado', { description: 'Valentina Rojas ahora es de Carlos.' })
  const showError = () => toast.error('No pudimos enviar el correo', { description: 'Resend no respondió. Lo intentaremos de nuevo.' })
  const showUndo = () => toast('Lead archivado', { action: { label: 'Deshacer', onClick: () => toast.info('Lead restaurado') } })

  const showImport = () =>
    toast.promise(waitForFakeImport(), {
      loading: 'Importando 120 leads del CSV…',
      success: '120 leads importados',
      error: 'La importación falló',
    })

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={showSuccess}>
        Éxito
      </Button>
      <Button variant="secondary" onClick={showError}>
        Error
      </Button>
      <Button variant="secondary" onClick={showUndo}>
        Con acción
      </Button>
      <Button variant="secondary" onClick={showImport}>
        En progreso
      </Button>
    </div>
  )
}
