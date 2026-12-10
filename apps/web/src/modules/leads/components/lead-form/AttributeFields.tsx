import { type Control, type UseFormRegister, useFieldArray } from 'react-hook-form'
import { LuPlus, LuX } from 'react-icons/lu'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { leadsMessages } from '@/modules/leads/messages'
import { controlClasses } from '@/modules/core/lib/form-field-classes'
import type { LeadFormInput, LeadFormValues } from '@/modules/leads/types/leads.types'

interface AttributeFieldsProps {
  control: Control<LeadFormInput, unknown, LeadFormValues>
  register: UseFormRegister<LeadFormInput>
}

const INPUT_CLASSES = cn(controlClasses, 'h-10 min-w-0')

export function AttributeFields({ control, register }: AttributeFieldsProps) {
  const t = useT(leadsMessages)
  const { fields, append, remove } = useFieldArray({ control, name: 'attributes' })

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="font-semibold">{t('attributes')}</legend>
      <p className="-mt-1 text-sm text-muted">{t('attributesHint')}</p>
      {fields.length > 0 && (
        <ul className="flex flex-col gap-2">
          {fields.map((field, index) => {
            const position = index + 1
            return (
              <li key={field.id} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-2">
                <input
                  aria-label={t('attributeNameOf', { position })}
                  placeholder={t('attributeName')}
                  className={INPUT_CLASSES}
                  {...register(`attributes.${index}.key`)}
                />
                <input
                  aria-label={t('attributeValueOf', { position })}
                  placeholder={t('attributeValue')}
                  className={INPUT_CLASSES}
                  {...register(`attributes.${index}.value`)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('removeAttribute', { position })}
                  icon={<LuX aria-hidden />}
                  onClick={() => remove(index)}
                />
              </li>
            )
          })}
        </ul>
      )}
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        icon={<LuPlus aria-hidden />}
        onClick={() => append({ key: '', value: '' })}
      >
        {t('addAttribute')}
      </Button>
    </fieldset>
  )
}
