import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, RotateCcw, SearchX } from 'lucide-react';
import { ActivitySummaryView } from './components/ActivitySummaryView';
import { BottomNav } from './components/BottomNav';
import { DataManagementView } from './components/DataManagementView';
import { EventInfoBanner } from './components/EventInfoBanner';
import { ExhibitorCard } from './components/ExhibitorCard';
import { ExhibitorDetail } from './components/ExhibitorDetail';
import { Header } from './components/Header';
import { SearchFilterBar } from './components/SearchFilterBar';
import { useUserData } from './hooks/useUserData';
import { computeActivitySummary } from './lib/analytics';
import { extractCategories, fetchExhibitors, fetchLatestEventInfo } from './lib/exhibitors';
import { filterAndSortExhibitors, hasActiveFilters } from './lib/filters';
import type { ActiveTab, Exhibitor, FilterState, LatestEventInfo } from './types';

const INITIAL_FILTER: FilterState = {
  nameQuery: '',
  keywordQuery: '',
  selectedCategories: [],
  onlyFavorites: false,
  onlyVisited: false,
  sortBy: 'default',
};

export function App() {
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([]);
  const [latestInfo, setLatestInfo] = useState<LatestEventInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('exhibitors');
  const [selectedExhibitorId, setSelectedExhibitorId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterState>(INITIAL_FILTER);

  const listScrollYRef = useRef<number>(0);

  const {
    userState,
    storageWarning,
    getRecord,
    toggleFavorite,
    toggleVisited,
    setPreResearchMemo,
    setMeetingMemo,
    setQuestionAnswer,
    setRating,
    addCustomQuestion,
    deleteCustomQuestion,
    replaceUserState,
    resetAllData,
  } = useUserData();

  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchExhibitors(), fetchLatestEventInfo()])
      .then(([data, info]) => {
        if (!cancelled) {
          setExhibitors(data);
          setLatestInfo(info);
          setLoadError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : '出展者データの読み込みに失敗しました。'
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadNonce]);

  const handleRetryLoad = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    setReloadNonce((n) => n + 1);
  }, []);

  const categories = useMemo(() => extractCategories(exhibitors), [exhibitors]);

  const summary = useMemo(
    () => computeActivitySummary(exhibitors, userState.records),
    [exhibitors, userState.records]
  );

  const filteredExhibitors = useMemo(
    () => filterAndSortExhibitors(exhibitors, userState.records, filter, latestInfo?.boothNumbers),
    [exhibitors, userState.records, filter, latestInfo?.boothNumbers]
  );

  const selectedExhibitor = useMemo(
    () =>
      selectedExhibitorId
        ? exhibitors.find((item) => item.id === selectedExhibitorId) ?? null
        : null,
    [exhibitors, selectedExhibitorId]
  );

  const handleOpenDetail = useCallback((exhibitorId: string) => {
    listScrollYRef.current = window.scrollY;
    setSelectedExhibitorId(exhibitorId);
    setActiveTab('exhibitors');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleBackToList = useCallback(() => {
    setSelectedExhibitorId(null);
    requestAnimationFrame(() => {
      window.scrollTo({ top: listScrollYRef.current, behavior: 'instant' as ScrollBehavior });
    });
  }, []);

  const handleSelectTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab !== 'exhibitors') {
      setSelectedExhibitorId(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleChangeFilter = useCallback((patch: Partial<FilterState>) => {
    setFilter((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleCategory = useCallback((category: string) => {
    setFilter((prev) => {
      const exists = prev.selectedCategories.includes(category);
      return {
        ...prev,
        selectedCategories: exists
          ? prev.selectedCategories.filter((c) => c !== category)
          : [...prev.selectedCategories, category],
      };
    });
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilter(INITIAL_FILTER);
  }, []);

  const handleQuickFilterFavorite = useCallback(() => {
    setSelectedExhibitorId(null);
    setActiveTab('exhibitors');
    setFilter((prev) => ({
      ...prev,
      onlyFavorites: !prev.onlyFavorites || activeTab !== 'exhibitors',
    }));
  }, [activeTab]);

  const handleQuickFilterVisited = useCallback(() => {
    setSelectedExhibitorId(null);
    setActiveTab('exhibitors');
    setFilter((prev) => ({
      ...prev,
      onlyVisited: !prev.onlyVisited || activeTab !== 'exhibitors',
    }));
  }, [activeTab]);

  const handleSelectCategoryFromSummary = useCallback((category: string) => {
    setSelectedExhibitorId(null);
    setFilter({
      ...INITIAL_FILTER,
      selectedCategories: [category],
    });
    setActiveTab('exhibitors');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        favoriteCount={summary.favoriteCount}
        visitedCount={summary.visitedCount}
        onQuickFilterFavorite={handleQuickFilterFavorite}
        onQuickFilterVisited={handleQuickFilterVisited}
      />

      <main className="app-main">
        {storageWarning && (
          <div className="banner-warning" role="alert">
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{storageWarning}</span>
          </div>
        )}

        {loading ? (
          <div className="empty-state" role="status" aria-live="polite">
            <p className="empty-state-title">出展者データを読み込んでいます...</p>
            <p className="empty-state-desc">TOKYO DIGICONX 2027 の公式リストを準備中です。</p>
          </div>
        ) : loadError ? (
          <div className="empty-state" role="alert">
            <div className="empty-state-icon">
              <AlertTriangle size={24} color="var(--danger-600)" />
            </div>
            <h1 className="empty-state-title">データを読み込めませんでした</h1>
            <p className="empty-state-desc">{loadError}</p>
            <button type="button" className="action-btn is-primary" onClick={handleRetryLoad}>
              <RotateCcw size={15} />
              再読み込み
            </button>
          </div>
        ) : activeTab === 'exhibitors' && selectedExhibitor ? (
          <ExhibitorDetail
            exhibitor={selectedExhibitor}
            record={getRecord(selectedExhibitor.id)}
            boothInfo={latestInfo?.boothNumbers[selectedExhibitor.id]}
            globalCustomQuestions={userState.globalCustomQuestions}
            onBack={handleBackToList}
            onToggleFavorite={() => toggleFavorite(selectedExhibitor.id)}
            onToggleVisited={() => toggleVisited(selectedExhibitor.id)}
            onChangePreResearchMemo={(text) => setPreResearchMemo(selectedExhibitor.id, text)}
            onChangeMeetingMemo={(text) => setMeetingMemo(selectedExhibitor.id, text)}
            onChangeQuestionAnswer={(qId, ans) =>
              setQuestionAnswer(selectedExhibitor.id, qId, ans)
            }
            onChangeRating={(rating) => setRating(selectedExhibitor.id, rating)}
            onAddCustomQuestion={(text, scope) =>
              addCustomQuestion(selectedExhibitor.id, text, scope)
            }
            onDeleteCustomQuestion={(qId, scope) =>
              deleteCustomQuestion(selectedExhibitor.id, qId, scope)
            }
          />
        ) : activeTab === 'exhibitors' ? (
          <>
            <div className="page-intro">
              <div>
                <h1 className="page-title">出展者一覧</h1>
                <p className="page-caption tabular-nums">
                  収録 {exhibitors.length} 社（全体約200社予定） · お気に入り {summary.favoriteCount}{' '}
                  社 · 訪問済み {summary.visitedCount} 社
                </p>
              </div>
            </div>

            {latestInfo && (
              <EventInfoBanner info={latestInfo} loadedExhibitorCount={exhibitors.length} />
            )}

            <SearchFilterBar
              filter={filter}
              categories={categories}
              totalCount={exhibitors.length}
              matchedCount={filteredExhibitors.length}
              favoriteCount={summary.favoriteCount}
              visitedCount={summary.visitedCount}
              onChangeFilter={handleChangeFilter}
              onToggleCategory={handleToggleCategory}
              onResetFilters={handleResetFilters}
            />

            {filteredExhibitors.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <SearchX size={24} />
                </div>
                <h2 className="empty-state-title">条件に一致する出展者が見つかりません</h2>
                <p className="empty-state-desc">
                  検索キーワードやカテゴリー、お気に入り・訪問済みの絞り込み条件を調整してみてください。
                </p>
                {hasActiveFilters(filter) && (
                  <button
                    type="button"
                    className="action-btn is-primary"
                    onClick={handleResetFilters}
                  >
                    <RotateCcw size={15} />
                    絞り込み条件をリセット
                  </button>
                )}
              </div>
            ) : (
              <section className="exhibitor-grid" aria-label="出展者カード一覧">
                {filteredExhibitors.map((exhibitor) => (
                  <ExhibitorCard
                    key={exhibitor.id}
                    exhibitor={exhibitor}
                    record={getRecord(exhibitor.id)}
                    boothInfo={latestInfo?.boothNumbers[exhibitor.id]}
                    onOpenDetail={handleOpenDetail}
                    onToggleFavorite={toggleFavorite}
                    onToggleVisited={toggleVisited}
                  />
                ))}
              </section>
            )}
          </>
        ) : activeTab === 'summary' ? (
          <ActivitySummaryView
            summary={summary}
            onOpenExhibitor={handleOpenDetail}
            onSelectCategoryFilter={handleSelectCategoryFromSummary}
            onGoToExhibitors={() => handleSelectTab('exhibitors')}
          />
        ) : (
          <DataManagementView
            userState={userState}
            onReplaceUserState={replaceUserState}
            onResetAllData={resetAllData}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        visitedCount={summary.visitedCount}
      />
    </div>
  );
}

export default App;
