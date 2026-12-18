import { BarChart3, Building2, Database } from 'lucide-react';
import type { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  visitedCount: number;
}

export function BottomNav({ activeTab, onSelectTab, visitedCount }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="モバイルナビゲーション">
      <button
        id="nav-mobile-exhibitors"
        type="button"
        className={`bottom-nav-btn ${activeTab === 'exhibitors' ? 'is-active' : ''}`}
        onClick={() => onSelectTab('exhibitors')}
      >
        <Building2 size={20} />
        <span>出展者</span>
      </button>

      <button
        id="nav-mobile-summary"
        type="button"
        className={`bottom-nav-btn ${activeTab === 'summary' ? 'is-active' : ''}`}
        onClick={() => onSelectTab('summary')}
      >
        <BarChart3 size={20} />
        <span>活動のまとめ</span>
        {visitedCount > 0 && <span className="nav-badge-dot tabular-nums">{visitedCount}</span>}
      </button>

      <button
        id="nav-mobile-data"
        type="button"
        className={`bottom-nav-btn ${activeTab === 'data' ? 'is-active' : ''}`}
        onClick={() => onSelectTab('data')}
      >
        <Database size={20} />
        <span>データ管理</span>
      </button>
    </nav>
  );
}
