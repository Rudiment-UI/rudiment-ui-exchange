'use client'

import { useMemo, useState } from 'react'
import {
  Autocomplete,
  Button,
  Collection,
  Dialog,
  DialogTrigger,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  SearchField,
} from 'react-aria-components'
import { RudiIcon } from 'rudiment-ui'
import { CURRENCIES, POPULAR, getCurrency, type Currency } from '@/lib/currencies'
import { ICONS } from '@/lib/icons'
import icons from '@/app/rudiment-icons.json'

const POPULAR_SET = new Set<string>(POPULAR)
const popular = POPULAR.map((code) => getCurrency(code)!)
const others = CURRENCIES.filter((c) => !POPULAR_SET.has(c.code))

const matches = (c: Currency, q: string) => !q || c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)

type IconSet = { prefix: string; width?: number; height?: number; icons: Record<string, { body: string }> }
const flagSet: IconSet | undefined = (icons as Record<string, IconSet>)['circle-flags']

/**
 * A round flag as an `<img>` with an SVG data URI, built from the bundled icon data.
 * RudiIcon (Iconify) gives these masked SVGs random ids on every render, which breaks
 * hydration; inside an image the ids are scoped and stable. Decorative: the code is beside it.
 */
export function Flag({ code, size = 20 }: { code: string; size?: number }) {
  const name = getCurrency(code)?.flag.split(':')[1]
  const icon = name ? flagSet?.icons[name] : undefined
  if (!icon || !flagSet) return null
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${flagSet.width ?? 512} ${flagSet.height ?? 512}">${icon.body}</svg>`
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} width={size} height={size} alt="" className="shrink-0" />
  )
}

/**
 * The design's currency button + searchable popover with Popular / Other sections.
 * Rudiment's RudiComboBox is an input, not a button that opens a search, so this composes
 * React Aria Components (the library Rudiment is built on). See docs/custom-ui.md.
 */
export function CurrencyPicker({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (code: string) => void
  /** Accessible name, e.g. "Send currency". */
  label: string
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const q = query.trim().toLowerCase()

  const sections = useMemo(
    () =>
      [
        { id: 'popular', title: 'Popular', items: popular.filter((c) => matches(c, q)) },
        { id: 'other', title: 'Other currencies', items: others.filter((c) => matches(c, q)) },
      ].filter((s) => s.items.length > 0),
    [q],
  )

  return (
    <DialogTrigger
      isOpen={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery('')
      }}
    >
      <Button className="fx-currency-btn" aria-label={`${label}: ${value}, ${getCurrency(value)?.name}`}>
        <Flag code={value} />
        <span>{value}</span>
        <RudiIcon icon={ICONS.caret} size={12} />
      </Button>
      <Popover placement="bottom end" offset={8} className="fx-picker">
        <Dialog aria-label={label} className="flex min-h-0 flex-1 flex-col outline-none">
          <Autocomplete inputValue={query} onInputChange={setQuery}>
            <SearchField aria-label="Search currencies" autoFocus className="fx-picker__search">
              <RudiIcon icon={ICONS.search} size={16} />
              <Input placeholder="Search currencies..." />
            </SearchField>
            <ListBox
              aria-label={label}
              className="fx-picker__list"
              selectionMode="single"
              selectedKeys={[value]}
              items={sections}
              disallowEmptySelection
              onSelectionChange={(keys) => {
                const next = keys === 'all' ? null : [...keys][0]
                if (next !== undefined && next !== null) onChange(String(next))
                setOpen(false)
                setQuery('')
              }}
              renderEmptyState={() => <p className="fx-picker__empty">No currency matches “{query}”.</p>}
            >
              {(section) => (
                <ListBoxSection id={section.id} className="fx-picker__section">
                  <Header className="fx-picker__header">
                    <span>{section.title}</span>
                    <span>{section.items.length}</span>
                  </Header>
                  <Collection items={section.items}>
                  {(c: Currency) => (
                    <ListBoxItem id={c.code} textValue={`${c.code} ${c.name}`} className="fx-picker__item">
                      {({ isSelected }) => (
                        <>
                          <Flag code={c.code} />
                          <span className="text-preset-4 font-medium">{c.code}</span>
                          <span className="min-w-0 flex-1 truncate text-preset-5 text-muted">{c.name}</span>
                          {isSelected && <RudiIcon icon={ICONS.check} size={16} />}
                        </>
                      )}
                    </ListBoxItem>
                  )}
                  </Collection>
                </ListBoxSection>
              )}
            </ListBox>
          </Autocomplete>
        </Dialog>
      </Popover>
    </DialogTrigger>
  )
}
