import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Search,
  Star,
  Tag,
  X,
} from 'lucide-react';
import type { CategoryMeta } from '../lib/exhibitors';
import { hasActiveFilters } from '../lib/filters';
import type { FilterState, SortOption } from '../types';

interface SearchFilterBarProps {
  filter: FilterState;
  categories: CategoryMeta[];
  totalCount: number;
  matchedCount: number;
  favoriteCount: number;
  visitedCount: number;
  onChangeFilter: (patch: Partial<FilterState>) => void;
  onToggleCategory: (category: string) => void;
  onResetFilters: () => void;
}

export function SearchFilterBar({
  filter,
  categories,
  totalCount,
  matchedCount,
  favoriteCount,
  visitedCount,
  onChangeFilter,
  onToggleCategory,
  onResetFilters,
}: SearchFilterBarProps) {
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);
  const filtersActive = hasActiveFilters(filter);

  return (
    <section className="filter-panel" aria-label="出展者の検索と絞り込み">
      <div className="search-fields-grid">
        <div className="search-input-wrap">
          <Building2 size={16} className="search-input-icon" aria-hidden="true" />
          <label htmlFor="search-name-input" className="sr-only">
            出展者名検索
          </label>
          <input
            id="search-name-input"
            type="search"
            className="search-input"
            placeholder="出展者名で検索（例: ユーフォニック、港区）"
            value={filter.nameQuery}
            onChange={(e) => onChangeFilter({ nameQuery: e.target.value })}
          />
          {filter.nameQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onChangeFilter({ nameQuery: '' })}
              aria-label="出展者名検索をクリア"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" aria-hidden="true" />
          <label htmlFor="search-keyword-input" className="sr-only">
            キーワード検索
          </label>
          <input
            id="search-keyword-input"
            type="search"
            className="search-input"
            placeholder="キーワード検索（小間番号・概要・詳細・タグ・技術名など）"
            value={filter.keywordQuery}
            onChange={(e) => onChangeFilter({ keywordQuery: e.target.value })}
          />
          {filter.keywordQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onChangeFilter({ keywordQuery: '' })}
              aria-label="キーワード検索をクリア"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <div>
        <div className="filter-section-header">
          <span className="filter-label">
            <Tag size={13} />
            カテゴリー
            {filter.selectedCategories.length > 0 && (
              <span className="tabular-nums">（{filter.selectedCategories.length}件選択中）</span>
            )}
          </span>
          <button
            id="toggle-categories-expand"
            type="button"
            className="text-action-btn"
            onClick={() => setCategoriesExpanded((prev) => !prev)}
            aria-expanded={categoriesExpanded}
          >
            {categoriesExpanded ? (
              <>
                折りたたむ
                <ChevronUp size={14} />
              </>
            ) : (
              <>
                すべて表示
                <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>

        <div
          className={`category-strip ${categoriesExpanded ? 'is-expanded' : ''}`}
          role="group"
          aria-label="カテゴリー絞り込み"
        >
          <button
            type="button"
            className={`chip-btn ${filter.selectedCategories.length === 0 ? 'is-selected' : ''}`}
            onClick={() => onChangeFilter({ selectedCategories: [] })}
          >
            すべて
            <span className="chip-count tabular-nums">{totalCount}</span>
          </button>
          {categories.map((cat) => {
            const isSelected = filter.selectedCategories.includes(cat.name);
            return (
              <button
                key={cat.name}
                type="button"
                className={`chip-btn ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onToggleCategory(cat.name)}
              >
                {cat.name}
                <span className="chip-count tabular-nums">{cat.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="quick-toggles-row">
        <div className="toggle-group">
          <button
            id="filter-favorites-only"
            type="button"
            className={`toggle-pill ${filter.onlyFavorites ? 'is-fav-active' : ''}`}
            aria-pressed={filter.onlyFavorites}
            onClick={() => onChangeFilter({ onlyFavorites: !filter.onlyFavorites })}
          >
            <Star size={14} fill={filter.onlyFavorites ? 'currentColor' : 'none'} />
            お気に入りのみ
            <span className="tabular-nums">({favoriteCount})</span>
          </button>

          <button
            id="filter-visited-only"
            type="button"
            className={`toggle-pill ${filter.onlyVisited ? 'is-visit-active' : ''}`}
            aria-pressed={filter.onlyVisited}
            onClick={() => onChangeFilter({ onlyVisited: !filter.onlyVisited })}
          >
            <CheckCircle2 size={14} />
            訪問済みのみ
            <span className="tabular-nums">({visitedCount})</span>
          </button>
        </div>

        <div className="sort-select-wrap">
          <label htmlFor="sort-exhibitors-select">並び替え:</label>
          <select
            id="sort-exhibitors-select"
            className="sort-select"
            value={filter.sortBy}
            onChange={(e) => onChangeFilter({ sortBy: e.target.value as SortOption })}
          >
            <option value="default">標準順</option>
            <option value="name">企業名順</option>
            <option value="rating">評価の高い順</option>
            <option value="updated">記録の更新順</option>
          </select>
        </div>
      </div>

      {(filtersActive || matchedCount !== totalCount) && (
        <div className="results-bar" style={{ marginBottom: 0, paddingTop: 2 }}>
          <span className="results-count tabular-nums">
            該当: <strong>{matchedCount}</strong> / {totalCount}社
          </span>
          {filtersActive && (
            <button
              id="reset-filters-btn"
              type="button"
              className="reset-filters-btn"
              onClick={onResetFilters}
            >
              <RotateCcw size={13} />
              条件をクリア
            </button>
          )}
        </div>
      )}
    </section>
  );
}
