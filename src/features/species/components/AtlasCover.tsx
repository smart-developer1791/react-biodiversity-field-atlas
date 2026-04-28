import type { FormEvent } from 'react'
import { LibraryBig, Loader2, Search } from 'lucide-react'
import { EXAMPLE_QUERIES } from '../api/gbifApi'

type AtlasCoverProps = {
  query: string
  totalCount: number
  isLoading: boolean
  onQueryChange: (value: string) => void
  onSearch: () => void
  onExample: (value: string) => void
}

export default function AtlasCover({
  query,
  totalCount,
  isLoading,
  onQueryChange,
  onSearch,
  onExample,
}: AtlasCoverProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch()
  }

  return (
    <header className="border border-[#344631] bg-[#172018] text-[#f7f1e6]">
      <div className="grid gap-5 p-4">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 border border-[#9dd97a]/40 px-3 py-2 text-xs font-black uppercase text-[#9dd97a]">
            <LibraryBig className="size-4 text-[#f6b66e]" aria-hidden="true" />
            GBIF cabinet
          </p>
          <h1 className="mt-4 max-w-2xl break-words text-3xl font-black leading-none text-[#f7f1e6]">
            Biodiversity Evidence Cabinet
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[#aebaa5]">
            Search GBIF species, select a cabinet drawer, then inspect taxonomy and
            occurrence evidence without leaving the desk.
          </p>
        </div>

        <form className="grid content-end gap-3" onSubmit={handleSubmit}>
          <div className="grid gap-3">
            <label className="flex min-w-0 items-center gap-3 border border-[#344631] bg-[#101510] px-3 py-3">
              <Search className="size-5 shrink-0 text-[#f6b66e]" aria-hidden="true" />
              <input
                className="min-w-0 flex-1 bg-transparent text-lg font-bold text-[#f7f1e6] outline-none placeholder:text-[#63705f]"
                type="search"
                value={query}
                placeholder="Panthera leo, Quercus, monarch..."
                onChange={(event) => onQueryChange(event.target.value)}
              />
            </label>

            <button
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#f6b66e] px-5 text-sm font-black uppercase text-[#101510] transition hover:bg-[#ffd6a0] disabled:opacity-60"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="size-4" aria-hidden="true" />
              )}
              Search
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-xs font-black uppercase text-[#91a486]">
              {totalCount} upstream matches
            </span>
            {EXAMPLE_QUERIES.map((example) => (
              <button
                className="border border-[#344631] px-2 py-1 text-xs font-black uppercase text-[#f7f1e6] transition hover:border-[#9dd97a] hover:bg-[#9dd97a] hover:text-[#101510]"
                key={example}
                type="button"
                disabled={isLoading}
                onClick={() => onExample(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </form>
      </div>
    </header>
  )
}
