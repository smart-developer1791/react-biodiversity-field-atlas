import type { TaxonItem } from '../../features/species/api/gbifApi'
import {
  getTaxonDisplayName,
  getTaxonIdentity,
  getOccurrenceTaxonKey,
} from '../../features/species/api/gbifApi'

export type SavedTaxon = {
  key: number
  occurrenceKey?: number
  name: string
  searchName?: string
  rank: string
  family: string
}

const STORAGE_KEY = 'react-biodiversity-field-atlas.saved'

function isSavedTaxon(value: unknown): value is SavedTaxon {
  if (!value || typeof value !== 'object') {
    return false
  }

  const record = value as Record<string, unknown>

  return (
    typeof record.key === 'number' &&
    (typeof record.occurrenceKey === 'number' || record.occurrenceKey === undefined) &&
    typeof record.name === 'string' &&
    (typeof record.searchName === 'string' || record.searchName === undefined) &&
    typeof record.rank === 'string' &&
    typeof record.family === 'string'
  )
}

export function loadSavedTaxa() {
  if (typeof window === 'undefined') {
    return []
  }

  const stored = window.localStorage.getItem(STORAGE_KEY)

  if (!stored) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter(isSavedTaxon) : []
  } catch {
    return []
  }
}

export function persistSavedTaxa(items: SavedTaxon[]) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }
}

export function toSavedTaxon(taxon: TaxonItem): SavedTaxon {
  return {
    key: getTaxonIdentity(taxon),
    occurrenceKey: getOccurrenceTaxonKey(taxon),
    name: getTaxonDisplayName(taxon),
    searchName: taxon.canonicalName || taxon.scientificName,
    rank: taxon.rank || 'Unranked',
    family: taxon.family || 'Family unlisted',
  }
}
