import type { BoothInfo, Exhibitor, ExhibitorUserRecord, FilterState } from '../types';

/**
 * Normalizes Japanese / full-width / case variations for forgiving venue-side search.
 */
export function normalizeText(text: string): string {
  return text.normalize('NFKC').toLowerCase().trim();
}

export function splitSearchTerms(query: string): string[] {
  const normalized = normalizeText(query);
  if (!normalized) return [];
  return normalized.split(/[\s\u3000]+/).filter(Boolean);
}

export function hasActiveFilters(filter: FilterState): boolean {
  return (
    filter.nameQuery.trim().length > 0 ||
    filter.keywordQuery.trim().length > 0 ||
    filter.selectedCategories.length > 0 ||
    filter.onlyFavorites ||
    filter.onlyVisited
  );
}

export function filterAndSortExhibitors(
  exhibitors: Exhibitor[],
  records: Record<string, ExhibitorUserRecord>,
  filter: FilterState,
  boothNumbers?: Record<string, BoothInfo>
): Exhibitor[] {
  const nameTerms = splitSearchTerms(filter.nameQuery);
  const keywordTerms = splitSearchTerms(filter.keywordQuery);
  const selectedCategorySet = new Set(filter.selectedCategories);

  const filtered = exhibitors.filter((exhibitor) => {
    const record = records[exhibitor.id];

    // 1. Favorites only
    if (filter.onlyFavorites && !record?.isFavorite) {
      return false;
    }

    // 2. Visited only
    if (filter.onlyVisited && !record?.isVisited) {
      return false;
    }

    // 3. Category filter (matches any selected category)
    if (selectedCategorySet.size > 0) {
      const hasCategory = exhibitor.categories.some((cat) => selectedCategorySet.has(cat));
      if (!hasCategory) return false;
    }

    // 4. Exhibitor name search (AND across space-separated terms)
    if (nameTerms.length > 0) {
      const normalizedName = normalizeText(exhibitor.name);
      const matchesName = nameTerms.every((term) => normalizedName.includes(term));
      if (!matchesName) return false;
    }

    // 5. Keyword search across name, description, fullDescription, tags, categories, ID, and booth number
    if (keywordTerms.length > 0) {
      const boothText = boothNumbers?.[exhibitor.id]?.booth ?? '';
      const searchableBlob = normalizeText(
        [
          exhibitor.name,
          exhibitor.id,
          boothText,
          exhibitor.description,
          exhibitor.fullDescription,
          ...exhibitor.tags,
          ...exhibitor.categories,
        ].join(' ')
      );
      const matchesKeywords = keywordTerms.every((term) => searchableBlob.includes(term));
      if (!matchesKeywords) return false;
    }

    return true;
  });

  if (filter.sortBy === 'default') {
    return filtered;
  }

  const copy = [...filtered];

  if (filter.sortBy === 'name') {
    copy.sort((a, b) => a.name.localeCompare(b.name, 'ja'));
  } else if (filter.sortBy === 'rating') {
    copy.sort((a, b) => {
      const ra = records[a.id]?.rating ?? 0;
      const rb = records[b.id]?.rating ?? 0;
      if (rb !== ra) return rb - ra;
      return a.name.localeCompare(b.name, 'ja');
    });
  } else if (filter.sortBy === 'updated') {
    copy.sort((a, b) => {
      const ua = records[a.id]?.updatedAt ?? '';
      const ub = records[b.id]?.updatedAt ?? '';
      if (ub !== ua) return ub.localeCompare(ua);
      return a.name.localeCompare(b.name, 'ja');
    });
  }

  return copy;
}
