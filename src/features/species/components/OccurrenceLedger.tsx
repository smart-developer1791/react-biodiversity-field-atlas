import { Camera, MapPinned, NotebookTabs } from 'lucide-react'
import type { OccurrenceItem, OccurrenceSummary } from '../api/gbifApi'
import { formatDate, getOccurrenceImage } from '../api/gbifApi'

type OccurrenceLedgerProps = {
  occurrences: OccurrenceItem[]
  summary: OccurrenceSummary
  isLoading: boolean
}

export default function OccurrenceLedger({
  occurrences,
  summary,
  isLoading,
}: OccurrenceLedgerProps) {
  return (
    <section className="min-w-0 border border-[#344631] bg-[#172018] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase text-[#f6b66e]">Occurrence ledger</p>
          <h2 className="mt-2 text-2xl font-black text-[#f7f1e6]">Field evidence</h2>
        </div>
        <NotebookTabs className="size-5 text-[#9dd97a]" aria-hidden="true" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ['Records', String(summary.total)],
          ['Countries', String(summary.countries.length)],
          ['Basis types', String(summary.basis.length)],
        ].map(([label, value]) => (
          <div className="border border-[#344631] bg-[#101510] p-3" key={label}>
            <p className="text-xs font-black uppercase text-[#91a486]">{label}</p>
            <p className="mt-2 text-3xl font-black text-[#f7f1e6]">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3">
        {isLoading ? (
          Array.from({ length: 4 }, (_, index) => (
            <div className="h-24 animate-pulse border border-[#344631] bg-[#101510]" key={index} />
          ))
        ) : occurrences.length > 0 ? (
          occurrences.map((occurrence) => {
            const imageUrl = getOccurrenceImage(occurrence)

            return (
              <article
                className="grid min-w-0 gap-3 border border-[#344631] bg-[#101510] p-3 sm:grid-cols-[15rem_minmax(0,1fr)]"
                key={occurrence.key}
              >
                <div className="grid place-items-center bg-[#243426] text-white">
                  {imageUrl ? (
                    <img className="h-full w-full object-cover" src={imageUrl} alt="" />
                  ) : (
                    <Camera className="size-6 text-[#9dd97a]" aria-hidden="true" />
                  )}
                </div>
                <div className="flex flex-col items-center justify-center min-w-0">
                  <p className="break-words text-sm font-black text-[#f7f1e6]">
                    {occurrence.locality || occurrence.country || 'Locality unlisted'}
                  </p>
                  <p className="mt-2 flex items-start gap-2 break-words text-xs font-bold uppercase text-[#91a486]">
                    <MapPinned className="mt-0.5 size-3.5 shrink-0 text-[#f6b66e]" aria-hidden="true" />
                    {occurrence.country || occurrence.countryCode || 'Country unlisted'} ·{' '}
                    {formatDate(occurrence.eventDate)}
                  </p>
                  <p className="mt-2 text-center break-words text-xs leading-5 text-[#91a486]">
                    {occurrence.datasetName || 'Dataset unlisted'} ·{' '}
                    {occurrence.basisOfRecord || 'Basis unknown'}
                  </p>
                </div>
              </article>
            )
          })
        ) : (
          <p className="border border-[#344631] bg-[#101510] p-3 text-sm leading-6 text-[#91a486]">
            No georeferenced occurrence records were returned for this taxon.
          </p>
        )}
      </div>
    </section>
  )
}
