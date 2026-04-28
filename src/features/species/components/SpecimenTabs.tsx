import { Tags } from 'lucide-react'
import type { TaxonItem } from '../api/gbifApi'
import { getTaxonDisplayName, getTaxonIdentity, getOccurrenceTaxonKey } from '../api/gbifApi'

type SpecimenTabsProps = {
  taxa: TaxonItem[]
  selectedKey: number
  isLoading: boolean
  onSelect: (key: number) => void
}

export default function SpecimenTabs({
  taxa,
  selectedKey,
  isLoading,
  onSelect,
}: SpecimenTabsProps) {
  if (isLoading && taxa.length === 0) {
    return (
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div className="h-32 animate-pulse border border-[#344631] bg-[#172018]" key={index} />
        ))}
      </section>
    )
  }

  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-2 text-sm font-black uppercase text-[#e8d9bd]">
          <Tags className="size-4 text-[#9dd97a]" aria-hidden="true" />
          Specimen cabinet
        </h2>
        <span className="text-xs font-bold uppercase text-[#91a486]">{taxa.length} loaded</span>
      </div>

      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {taxa.map((taxon) => {
          const key = getTaxonIdentity(taxon)
          const occurrenceKey = getOccurrenceTaxonKey(taxon)
          const isSelected = key === selectedKey

          return (
            <button
              className={[
                'min-h-36 border p-3 text-left transition',
                isSelected
                  ? 'border-[#9dd97a] bg-[#9dd97a] text-[#101510] shadow-[6px_6px_0_#000]'
                  : 'border-[#344631] bg-[#172018] text-[#f7f1e6] hover:border-[#f6b66e]',
              ].join(' ')}
              key={key}
              type="button"
              onClick={() => onSelect(key)}
            >
              <p className="break-words text-lg font-black leading-5">{getTaxonDisplayName(taxon)}</p>
              <p className="mt-3 break-words text-xs font-black uppercase opacity-75">
                {taxon.rank || 'Unranked'} · {taxon.taxonomicStatus || 'No status'}
              </p>
              <p className="mt-3 break-words text-sm font-bold opacity-80">
                {taxon.family || taxon.order || 'Classification pending'}
              </p>
              <p className="mt-3 break-all font-mono text-[0.65rem] uppercase opacity-60">
                result {key} · backbone {occurrenceKey}
              </p>
            </button>
          )
        })}
      </div>
    </section>
  )
}
