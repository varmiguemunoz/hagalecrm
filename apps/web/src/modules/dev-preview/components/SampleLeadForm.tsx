import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LuSave } from 'react-icons/lu'
import { toast } from 'sonner'
import { z } from 'zod'
import { FormError } from '@/modules/core/components/form/FormError'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextAreaField } from '@/modules/core/components/form/TextAreaField'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'

const sampleLeadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  phone: z.string().trim().max(20),
  source: z.enum(['webhook', 'csv', 'manual']),
  notes: z.string().trim().max(500),
})

type SampleLeadInput = z.input<typeof sampleLeadSchema>
type SampleLeadValues = z.output<typeof sampleLeadSchema>

const SOURCE_OPTIONS = [
  { value: 'webhook', label: 'Webhook (formulario de dForms)' },
  { value: 'csv', label: 'Importación CSV' },
  { value: 'manual', label: 'Registro manual' },
]

const waitForFakeServer = () => new Promise((resolve) => setTimeout(resolve, 800))

export function SampleLeadForm() {
  const { register, handleSubmit, reset, setError, formState } = useForm<SampleLeadInput, unknown, SampleLeadValues>({
    resolver: zodResolver(sampleLeadSchema),
    defaultValues: { name: '', email: '', phone: '', notes: '' },
  })
  const { errors, isSubmitting } = formState

  const saveLead = async (lead: SampleLeadValues) => {
    await waitForFakeServer()
    toast.success('Lead guardado', { description: `${lead.name} quedó en la bandeja de nuevos.` })
    reset()
  }

  const showServerError = () => {
    setError('root', { message: 'No pudimos guardar el lead. Revisa tu conexión y vuelve a intentarlo.' })
    toast.error('No pudimos guardar el lead')
  }

  return (
    <form noValidate onSubmit={handleSubmit(saveLead)} className="grid max-w-2xl gap-5 sm:grid-cols-2">
      <TextField label="Nombre" required autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Correo" required type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField
        label="Teléfono"
        type="tel"
        hint="Opcional. Con indicativo, por ejemplo +57."
        error={errors.phone?.message}
        {...register('phone')}
      />
      <SelectField
        label="Fuente"
        required
        placeholder="Elige una fuente"
        options={SOURCE_OPTIONS}
        error={errors.source?.message}
        {...register('source')}
      />
      <div className="sm:col-span-2">
        <TextAreaField
          label="Notas"
          hint="Lo que el vendedor debe saber antes de llamar."
          error={errors.notes?.message}
          {...register('notes')}
        />
      </div>
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormError message={errors.root?.message} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" icon={<LuSave aria-hidden />} isLoading={isSubmitting}>
            Guardar lead
          </Button>
          <Button variant="ghost" onClick={showServerError}>
            Simular error del servidor
          </Button>
        </div>
      </div>
    </form>
  )
}
