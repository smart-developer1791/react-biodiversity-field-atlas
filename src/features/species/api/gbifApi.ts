const API_BASE = 'https://api.gbif.org/v1'
const SPECIES_LIMIT = 10
const OCCURRENCE_LIMIT = 8

export const EXAMPLE_QUERIES = [
  'Panthera leo',
  'Quercus robur',
  'Danaus plexippus',
  'Ailuropoda melanoleuca',
  'Corvus corax',
]

export type TaxonItem = {
  key: number
  nubKey?: number
  kingdom?: string
  phylum?: string
  class?: string
  order?: string
  family?: string
  genus?: string
  species?: string
  scientificName: string
  canonicalName?: string
  taxonomicStatus?: string
  rank?: string
  numDescendants?: number
  numOccurrences?: number
  habitats?: string[]
}

export type SpeciesSearchResponse = {
  count: number
  endOfRecords: boolean
  results: TaxonItem[]
}

export type OccurrenceItem = {
  key: number
  scientificName?: string
  country?: string
  countryCode?: string
  locality?: string
  eventDate?: string
  year?: number
  basisOfRecord?: string
  datasetName?: string
  decimalLatitude?: number
  decimalLongitude?: number
  recordedBy?: string
  media?: Array<{
    type?: string
    identifier?: string
    references?: string
  }>
}

export type OccurrenceSearchResponse = {
  count: number
  endOfRecords: boolean
  results: OccurrenceItem[]
}

export type OccurrenceSummary = {
  total: number
  countries: Array<{ label: string; count: number }>
  basis: Array<{ label: string; count: number }>
  years: Array<{ label: string; count: number }>
}

async function requestJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    const message =
      response.status === 429
        ? 'GBIF public search is temporarily rate limited.'
        : `GBIF API responded with ${response.status}.`

    throw new Error(message)
  }

  return response.json() as Promise<T>
}

export function getSpeciesSearchUrl(query: string) {
  const params = new URLSearchParams({
    q: query.trim() || 'Panthera leo',
    limit: String(SPECIES_LIMIT),
  })

  return `${API_BASE}/species/search?${params.toString()}`
}

export function getOccurrenceSearchUrl(taxonKey: number) {
  const params = new URLSearchParams({
    taxonKey: String(taxonKey),
    hasCoordinate: 'true',
    limit: String(OCCURRENCE_LIMIT),
  })

  return `${API_BASE}/occurrence/search?${params.toString()}`
}

export async function searchSpecies(query: string, signal?: AbortSignal) {
  return requestJson<SpeciesSearchResponse>(getSpeciesSearchUrl(query), signal)
}

export async function fetchOccurrences(taxonKey: number, signal?: AbortSignal) {
  return requestJson<OccurrenceSearchResponse>(
    getOccurrenceSearchUrl(taxonKey),
    signal,
  )
}

function topCounts(values: string[]) {
  const counts = values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1
    return acc
  }, {})

  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label))
    .slice(0, 6)
}

export function summarizeOccurrences(
  occurrences: OccurrenceItem[],
): OccurrenceSummary {
  return {
    total: occurrences.length,
    countries: topCounts(
      occurrences.map((item) => item.country || item.countryCode || 'Unlisted'),
    ),
    basis: topCounts(occurrences.map((item) => item.basisOfRecord || 'Unknown')),
    years: topCounts(occurrences.map((item) => String(item.year || 'No year'))),
  }
}

export function getTaxonDisplayName(taxon: TaxonItem | null) {
  return taxon?.canonicalName || taxon?.scientificName || 'No taxon selected'
}

export function getTaxonIdentity(taxon: TaxonItem | null) {
  return taxon?.key || 0
}

export function getOccurrenceTaxonKey(taxon: TaxonItem | null) {
  return taxon?.nubKey || taxon?.key || 0
}

export function getOccurrenceImage(occurrence: OccurrenceItem) {
  return occurrence.media?.find((media) => media.type === 'StillImage')?.identifier || ''
}

export function formatDate(value?: string) {
  if (!value) {
    return 'No date'
  }

  const timestamp = Date.parse(value)

  if (Number.isNaN(timestamp)) {
    return value
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestamp))
}
