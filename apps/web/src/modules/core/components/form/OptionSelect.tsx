import { type KeyboardEvent, type ToggleEvent, useId, useRef, useState } from 'react'
import { LuCheck, LuChevronsUpDown } from 'react-icons/lu'
import { FieldFrame } from '@/modules/core/components/form/FieldFrame'
import { useFieldIds } from '@/modules/core/hooks/useFieldIds'
import { cn } from '@/modules/core/lib/cn'
import { nextOptionIndex } from '@/modules/core/lib/option-navigation'
import type { RichOption } from '@/modules/core/types/form.types'

interface OptionSelectProps<Value extends string> {
  label: string
  options: RichOption<Value>[]
  value: Value
  onChange: (value: Value) => void
  hint?: string
  error?: string
}

const SELECT_KEYS = ['Enter', ' ']

export function OptionSelect<Value extends string>({ label, options, value, onChange, hint, error }: OptionSelectProps<Value>) {
  const ids = useFieldIds({ hint, error })
  const panelId = useId()
  const optionIdPrefix = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const selectedIndex = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  )
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const [isOpen, setIsOpen] = useState(false)
  const selected = options[selectedIndex]
  const optionId = (index: number) => `${optionIdPrefix}-${index}`

  const trackOpenState = (event: ToggleEvent<HTMLDivElement>) => {
    const opened = event.newState === 'open'
    setIsOpen(opened)
    if (!opened) return
    setActiveIndex(selectedIndex)
    listRef.current?.focus()
  }

  const choose = (index: number) => {
    const option = options[index]
    if (option) onChange(option.value)
    panelRef.current?.hidePopover()
    buttonRef.current?.focus()
  }

  const moveWithKeyboard = (event: KeyboardEvent<HTMLUListElement>) => {
    if (SELECT_KEYS.includes(event.key)) {
      event.preventDefault()
      choose(activeIndex)
      return
    }
    const next = nextOptionIndex(activeIndex, event.key, options.length)
    if (next === null) return
    event.preventDefault()
    setActiveIndex(next)
    document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <FieldFrame label={label} hint={hint} error={error} ids={ids}>
      <button
        ref={buttonRef}
        id={ids.controlId}
        type="button"
        popoverTarget={panelId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-invalid={ids.isInvalid}
        aria-describedby={ids.describedBy}
        className="flex w-full items-center gap-3 rounded-ui border border-line-strong bg-paper px-3 py-2.5 text-left transition-colors hover:border-ink aria-invalid:border-danger"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-semibold">{selected?.title}</span>
          {selected?.description && <span className="truncate text-sm text-muted">{selected.description}</span>}
        </span>
        <LuChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted" />
      </button>
      <div
        id={panelId}
        ref={panelRef}
        popover="auto"
        onToggle={trackOpenState}
        className="anchored-popover anchor-width max-h-[min(24rem,60dvh)] overflow-y-auto rounded-ui border border-line-strong bg-surface p-1 text-ink"
      >
        <ul
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={isOpen ? optionId(activeIndex) : undefined}
          onKeyDown={moveWithKeyboard}
          className="flex flex-col gap-px outline-none"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selectedIndex}
              onClick={() => choose(index)}
              onPointerMove={() => setActiveIndex(index)}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-ui px-3 py-2.5',
                index === activeIndex && 'bg-sunken outline-2 -outline-offset-2 outline-accent',
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm font-semibold">{option.title}</span>
                {option.description && <span className="text-sm text-muted">{option.description}</span>}
              </span>
              {index === selectedIndex && <LuCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />}
            </li>
          ))}
        </ul>
      </div>
    </FieldFrame>
  )
}
