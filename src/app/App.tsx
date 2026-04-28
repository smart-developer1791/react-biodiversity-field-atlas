import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import FieldLog from '../features/field-log/components/FieldLog'
import type { OccurrenceItem, TaxonItem } from '../features/species/api/gbifApi'
import {
  fetchOccurrences,
  getTaxonDisplayName,
  getOccurrenceTaxonKey,
  getOccurrenceSearchUrl,
  getSpeciesSearchUrl,
  getTaxonIdentity,
  searchSpecies,
  summarizeOccurrences,
} from '../features/species/api/gbifApi'
import AtlasCover from '../features/species/components/AtlasCover'
import OccurrenceLedger from '../features/species/components/OccurrenceLedger'
import SpecimenTabs from '../features/species/components/SpecimenTabs'
import TaxonomySheet from '../features/species/components/TaxonomySheet'
import EndpointStack from '../shared/components/EndpointStack'
import {
  loadSavedTaxa,
  persistSavedTaxa,
  toSavedTaxon,
  type SavedTaxon,
} from '../shared/lib/storage'

const DEFAULT_QUERY = 'Panthera leo'

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Unexpected GBIF API error.'
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError'
}

function normalizeTaxonName(value?: string) {
  return value?.trim().toLowerCase().replace(/\s+/g, ' ') ?? ''
}

function savedMatchesTaxon(saved: SavedTaxon, taxon: TaxonItem) {
  const identity = getTaxonIdentity(taxon)
  const occurrenceKey = getOccurrenceTaxonKey(taxon)

  return (
    saved.key === identity ||
    (saved.occurrenceKey === undefined && saved.key === occurrenceKey)
  )
}

function findSavedTaxon(taxa: TaxonItem[], saved: SavedTaxon | null) {
  if (!saved) {
    return null
  }

  const savedName = normalizeTaxonName(saved.searchName || saved.name)

  return (
    taxa.find((taxon) => getTaxonIdentity(taxon) === saved.key) ??
    taxa.find(
      (taxon) =>
        saved.occurrenceKey !== undefined &&
        getOccurrenceTaxonKey(taxon) === saved.occurrenceKey,
    ) ??
    taxa.find((taxon) => getOccurrenceTaxonKey(taxon) === saved.key) ??
    taxa.find(
      (taxon) =>
        savedName.length > 0 &&
        normalizeTaxonName(getTaxonDisplayName(taxon)) === savedName,
    ) ??
    null
  )
}

function App() {
  const [query, setQuery] = useState(DEFAULT_QUERY)
  const [submittedQuery, setSubmittedQuery] = useState(DEFAULT_QUERY)
  const [searchNonce, setSearchNonce] = useState(0)
  const [taxa, setTaxa] = useState<TaxonItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [selectedKey, setSelectedKey] = useState(0)
  const [occurrences, setOccurrences] = useState<OccurrenceItem[]>([])
  const [savedTaxa, setSavedTaxa] = useState<SavedTaxon[]>(loadSavedTaxa)
  const [isSearching, setIsSearching] = useState(true)
  const [isOccurrenceLoading, setIsOccurrenceLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pendingOpenRef = useRef<SavedTaxon | null>(null)

  const selectedTaxon = useMemo(() => {
    return taxa.find((taxon) => getTaxonIdentity(taxon) === selectedKey) ?? taxa[0] ?? null
  }, [taxa, selectedKey])

  const selectedTaxonIdentity = getTaxonIdentity(selectedTaxon)
  const selectedOccurrenceKey = getOccurrenceTaxonKey(selectedTaxon)
  const occurrenceSummary = useMemo(
    () => summarizeOccurrences(occurrences),
    [occurrences],
  )
  const isSelectedSaved = selectedTaxon
    ? savedTaxa.some((taxon) => savedMatchesTaxon(taxon, selectedTaxon))
    : false
  const speciesUrl = getSpeciesSearchUrl(submittedQuery)
  const occurrenceUrl = getOccurrenceSearchUrl(selectedOccurrenceKey || 1)

  useEffect(() => {
    let isActive = true
    const controller = new AbortController()

    async function loadTaxa() {
      await Promise.resolve()

      if (!isActive) {
        return
      }

      setIsSearching(true)
      setError(null)

      try {
        const data = await searchSpecies(submittedQuery, controller.signal)

        if (!isActive) {
          return
        }

        const pendingTaxon = findSavedTaxon(data.results, pendingOpenRef.current)

        setTaxa(data.results)
        setTotalCount(data.count)
        setSelectedKey((current) =>
          pendingTaxon
            ? getTaxonIdentity(pendingTaxon)
            : data.results.some((taxon) => getTaxonIdentity(taxon) === current)
            ? current
            : getTaxonIdentity(data.results[0] ?? null),
        )
        pendingOpenRef.current = null

        if (data.results.length === 0) {
          setOccurrences([])
        }
      } catch (caught) {
        if (!isAbortError(caught) && isActive) {
          setError(getErrorMessage(caught))
        }
      } finally {
        if (isActive) {
          setIsSearching(false)
        }
      }
    }

    void loadTaxa()

    return () => {
      isActive = false
      controller.abort()
    }
  }, [submittedQuery, searchNonce])

  useEffect(() => {
    if (!selectedOccurrenceKey) {
      return
    }

    let isActive = true
    const controller = new AbortController()

    async function loadOccurrences() {
      await Promise.resolve()

      if (!isActive) {
        return
      }

      setIsOccurrenceLoading(true)

      try {
        const data = await fetchOccurrences(selectedOccurrenceKey, controller.signal)

        if (isActive) {
          setOccurrences(data.results)
        }
      } catch (caught) {
        if (!isAbortError(caught) && isActive) {
          setError(getErrorMessage(caught))
        }
      } finally {
        if (isActive) {
          setIsOccurrenceLoading(false)
        }
      }
    }

    void loadOccurrences()

    return () => {
      isActive = false
      controller.abort()
    }
  }, [selectedOccurrenceKey])

  useEffect(() => {
    persistSavedTaxa(savedTaxa)
  }, [savedTaxa])

  function handleSearch() {
    pendingOpenRef.current = null
    setSubmittedQuery(query)
    setSearchNonce((current) => current + 1)
    setIsSearching(true)
  }

  function handleExample(value: string) {
    pendingOpenRef.current = null
    setQuery(value)
    setSubmittedQuery(value)
    setSearchNonce((current) => current + 1)
    setIsSearching(true)
  }

  function handleToggleSaved(taxon: TaxonItem) {
    setSavedTaxa((current) => {
      const saved = toSavedTaxon(taxon)

      if (current.some((item) => savedMatchesTaxon(item, taxon))) {
        return current.filter((item) => !savedMatchesTaxon(item, taxon))
      }

      return [saved, ...current].slice(0, 10)
    })
  }

  function handleOpenSaved(saved: SavedTaxon) {
    const match = findSavedTaxon(taxa, saved)

    if (match) {
      setSelectedKey(getTaxonIdentity(match))
      return
    }

    const nextQuery = saved.searchName || saved.name
    pendingOpenRef.current = saved
    setQuery(nextQuery)
    setSubmittedQuery(nextQuery)
    setSearchNonce((current) => current + 1)
    setIsSearching(true)
  }

  function handleRemoveSaved(key: number) {
    setSavedTaxa((current) => current.filter((taxon) => taxon.key !== key))
  }

  return (
    <main className="min-h-screen bg-[#101510] text-[#f7f1e6]">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(90deg,rgba(157,217,122,0.07)_1px,transparent_1px),linear-gradient(180deg,rgba(157,217,122,0.05)_1px,transparent_1px)] bg-[size:42px_42px]" />

      <div className="relative mx-auto grid w-full max-w-[1540px] gap-5 px-4 py-4 sm:px-6 lg:px-8 xl:grid-cols-[23rem_minmax(0,1fr)]">
        <aside className="grid gap-5 xl:sticky xl:top-4 xl:self-start">
          <AtlasCover
            query={query}
            totalCount={totalCount}
            isLoading={isSearching}
            onQueryChange={setQuery}
            onSearch={handleSearch}
            onExample={handleExample}
          />
          <FieldLog
            savedTaxa={savedTaxa}
            onOpen={handleOpenSaved}
            onRemove={handleRemoveSaved}
          />
          <EndpointStack speciesUrl={speciesUrl} occurrenceUrl={occurrenceUrl} />
        </aside>

        <section className="grid min-w-0 gap-5">
          {error ? (
            <div className="flex min-w-0 items-start gap-3 border border-[#f6b66e] bg-[#f6b66e]/15 p-3 text-sm font-bold leading-6 text-[#fff5e8]">
              <AlertTriangle className="mt-1 size-4 shrink-0 text-[#f6b66e]" aria-hidden="true" />
              <p className="min-w-0 break-words">{error}</p>
            </div>
          ) : null}

          <SpecimenTabs
            taxa={taxa}
            selectedKey={selectedTaxonIdentity}
            isLoading={isSearching}
            onSelect={setSelectedKey}
          />

          <TaxonomySheet
            taxon={selectedTaxon}
            isSaved={isSelectedSaved}
            onToggleSaved={handleToggleSaved}
          />

          <OccurrenceLedger
            occurrences={occurrences}
            summary={occurrenceSummary}
            isLoading={isOccurrenceLoading}
          />
        </section>
      </div>
    </main>
  )
}

export default App
