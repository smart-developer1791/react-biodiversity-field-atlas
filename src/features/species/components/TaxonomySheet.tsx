import { Bookmark, BookmarkCheck, GitBranch, Layers3, Microscope } from 'lucide-react'
import type { TaxonItem } from '../api/gbifApi'
import {
  getOccurrenceTaxonKey,
  getTaxonDisplayName,
  getTaxonIdentity,
} from '../api/gbifApi'

type TaxonomySheetProps = {
  taxon: TaxonItem | null
  isSaved: boolean
  onToggleSaved: (taxon: TaxonItem) => void
}

export default function TaxonomySheet({
  taxon,
  isSaved,
  onToggleSaved,
}: TaxonomySheetProps) {
  if (!taxon) {
    return (
      <section className="grid min-h-[32rem] place-items-center border border-[#344631] bg-[#172018] p-6">
        <p className="text-sm font-black uppercase text-[#91a486]">No taxon selected</p>
      </section>
    )
  }

  const lineage = [
    ['Kingdom', taxon.kingdom],
    ['Phylum', taxon.phylum],
    ['Class', taxon.class],
    ['Order', taxon.order],
    ['Family', taxon.family],
    ['Genus', taxon.genus],
    ['Species', taxon.species],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]))

  return (
    <section className="min-w-0 border border-[#344631] bg-[#172018]">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,0.58fr)_minmax(0,0.42fr)]">
        <div className="min-w-0 p-5">
          <p className="text-xs font-black uppercase text-[#f6b66e]">Taxonomy drawer</p>
          <h2 className="mt-3 break-words text-5xl font-black leading-none text-[#f7f1e6]">
            {getTaxonDisplayName(taxon)}
          </h2>
          <p className="mt-3 break-words text-sm font-bold text-[#91a486]">
            {taxon.scientificName}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="border border-[#344631] bg-[#101510] p-3">
              <Microscope className="size-4 text-[#f6b66e]" aria-hidden="true" />
              <p className="mt-3 text-xl font-black text-[#f7f1e6]">{taxon.rank || 'Unranked'}</p>
              <p className="text-xs font-black uppercase text-[#91a486]">Rank</p>
            </div>
            <div className="border border-[#344631] bg-[#101510] p-3">
              <GitBranch className="size-4 text-[#f6b66e]" aria-hidden="true" />
              <p className="mt-3 text-xl font-black text-[#f7f1e6]">{taxon.numDescendants ?? 0}</p>
              <p className="text-xs font-black uppercase text-[#91a486]">Descendants</p>
            </div>
            <div className="border border-[#344631] bg-[#101510] p-3">
              <Layers3 className="size-4 text-[#f6b66e]" aria-hidden="true" />
              <p className="mt-3 break-words text-xl font-black text-[#f7f1e6]">
                {taxon.taxonomicStatus || 'Unknown'}
              </p>
              <p className="text-xs font-black uppercase text-[#91a486]">Status</p>
            </div>
          </div>

          <div className="mt-6 grid gap-2">
            {lineage.map(([label, value]) => (
              <div
                className="grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] border border-[#344631]"
                key={label}
              >
                <span className="bg-[#101510] px-3 py-2 text-xs font-black uppercase text-[#9dd97a]">
                  {label}
                </span>
                <span className="min-w-0 break-words px-3 py-2 text-sm font-bold text-[#f7f1e6]">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <aside className="min-w-0 border-t border-[#344631] bg-[#101510] p-5 text-white lg:border-l lg:border-t-0">
          <p className="text-xs font-black uppercase text-[#9dd97a]">Field label</p>
          <div className="mt-4 grid gap-2 font-mono text-xs leading-6 text-white/75">
            <p className="break-all">Result key: {getTaxonIdentity(taxon)}</p>
            <p className="break-all">Backbone key: {getOccurrenceTaxonKey(taxon)}</p>
          </div>
          <p className="mt-4 break-words text-sm leading-7 text-white/80">
            This sheet uses GBIF species search data. Occurrence evidence is loaded
            separately from georeferenced records for the selected taxon.
          </p>
          <button
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[#9dd97a] px-4 text-sm font-black uppercase text-[#101510] transition hover:bg-[#f7f1e6]"
            type="button"
            onClick={() => onToggleSaved(taxon)}
          >
            {isSaved ? (
              <BookmarkCheck className="size-4" aria-hidden="true" />
            ) : (
              <Bookmark className="size-4" aria-hidden="true" />
            )}
            {isSaved ? 'Saved' : 'Save taxon'}
          </button>
        </aside>
      </div>
    </section>
  )
}
