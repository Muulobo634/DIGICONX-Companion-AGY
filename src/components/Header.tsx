import { BarChart3, Building2, CheckCircle2, Database, Star } from 'lucide-react';
import { EVENT_INFO } from '../constants/questions';
import type { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  favoriteCount: number;
  visitedCount: number;
  onQuickFilterFavorite: () => void;
  onQuickFilterVisited: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  favoriteCount,
  visitedCount,
  onQuickFilterFavorite,
  onQuickFilterVisited,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <button
          type="button"
          className="brand-lockup"
          onClick={() => onSelectTab('exhibitors')}
          aria-label="DIGICONX-Companion 出展者一覧へ戻る"
        >
          <span className="brand-mark" aria-hidden="true">
            DX
          </span>
          <span className="brand-text">
            <span className="brand-title">{EVENT_INFO.appName}</span>
            <span className="brand-subtitle">
              {EVENT_INFO.eventName} · {EVENT_INFO.eventDates}
            </span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="メインナビゲーション">
          <button
            id="nav-desktop-exhibitors"
            type="button"
            className={`desktop-nav-btn ${activeTab === 'exhibitors' ? 'is-active' : ''}`}
            onClick={() => onSelectTab('exhibitors')}
          >
            <Building2 size={16} />
            出展者一覧
          </button>
          <button
            id="nav-desktop-summary"
            type="button"
            className={`desktop-nav-btn ${activeTab === 'summary' ? 'is-active' : ''}`}
            onClick={() => onSelectTab('summary')}
          >
            <BarChart3 size={16} />
            活動のまとめ
          </button>
          <button
            id="nav-desktop-data"
            type="button"
            className={`desktop-nav-btn ${activeTab === 'data' ? 'is-active' : ''}`}
            onClick={() => onSelectTab('data')}
          >
            <Database size={16} />
            データ管理
          </button>
        </nav>

        <div className="header-counters">
          <button
            id="header-favorite-counter"
            type="button"
            className={`counter-pill tabular-nums ${favoriteCount > 0 ? 'is-fav' : ''}`}
            onClick={onQuickFilterFavorite}
            title="お気に入り登録済みの出展者を表示"
            aria-label={`お気に入り ${favoriteCount} 件`}
          >
            <Star size={13} fill={favoriteCount > 0 ? 'currentColor' : 'none'} />
            <span>{favoriteCount}</span>
          </button>
          <button
            id="header-visited-counter"
            type="button"
            className={`counter-pill tabular-nums ${visitedCount > 0 ? 'is-visit' : ''}`}
            onClick={onQuickFilterVisited}
            title="訪問済みの出展者を表示"
            aria-label={`訪問済み ${visitedCount} 件`}
          >
            <CheckCircle2 size={13} />
            <span>{visitedCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
