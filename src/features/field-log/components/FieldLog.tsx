import { BookmarkCheck, Trash2 } from 'lucide-react'
import type { SavedTaxon } from '../../../shared/lib/storage'

type FieldLogProps = {
  savedTaxa: SavedTaxon[]
  onOpen: (taxon: SavedTaxon) => void
  onRemove: (key: number) => void
}

export default function FieldLog({ savedTaxa, onOpen, onRemove }: FieldLogProps) {
  return (
    <section className="min-w-0 border border-[#344631] bg-[#101510] p-4 text-white">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase text-[#9dd97a]">Saved locally</p>
          <h2 className="mt-2 text-2xl font-black">Cabinet log</h2>
        </div>
        <BookmarkCheck className="size-5 text-[#f6b66e]" aria-hidden="true" />
      </div>

      <div className="mt-4 grid gap-2">
        {savedTaxa.length > 0 ? (
          savedTaxa.map((taxon, index) => (
            <article
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border border-[#344631] bg-[#172018] p-3"
              key={`${taxon.key}-${index}`}
            >
              <button className="min-w-0 text-left" type="button" onClick={() => onOpen(taxon)}>
                <span className="block break-words text-sm font-black text-white">{taxon.name}</span>
                <span className="mt-1 block break-words text-xs font-bold uppercase text-white/60">
                  {taxon.rank} · {taxon.family}
                </span>
              </button>
              <button
                className="grid size-9 place-items-center border border-[#344631] text-white/70 transition hover:bg-[#f6b66e] hover:text-[#101510]"
                type="button"
                onClick={() => onRemove(taxon.key)}
                aria-label={`Remove ${taxon.name}`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </article>
          ))
        ) : (
          <p className="border border-[#344631] bg-[#172018] p-3 text-sm leading-6 text-white/70">
            Save taxa from the field label to keep them in this browser.
          </p>
        )}
      </div>
    </section>
  )
}
