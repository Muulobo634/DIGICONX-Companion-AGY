import { CheckCircle2, ChevronRight, FileText, MapPin, Star } from 'lucide-react';
import type { BoothInfo, Exhibitor, ExhibitorUserRecord } from '../types';
import { ExhibitorLogo } from './ExhibitorLogo';

interface ExhibitorCardProps {
  exhibitor: Exhibitor;
  record: ExhibitorUserRecord;
  boothInfo?: BoothInfo;
  onOpenDetail: (exhibitorId: string) => void;
  onToggleFavorite: (exhibitorId: string) => void;
  onToggleVisited: (exhibitorId: string) => void;
}

const MAX_VISIBLE_CATEGORIES = 3;

export function ExhibitorCard({
  exhibitor,
  record,
  boothInfo,
  onOpenDetail,
  onToggleFavorite,
  onToggleVisited,
}: ExhibitorCardProps) {
  const visibleCategories = exhibitor.categories.slice(0, MAX_VISIBLE_CATEGORIES);
  const remainingCategories = exhibitor.categories.length - visibleCategories.length;

  const hasMemos =
    record.preResearchMemo.trim().length > 0 ||
    record.meetingMemo.trim().length > 0 ||
    Object.values(record.questionAnswers).some((ans) => ans.trim().length > 0);

  return (
    <article
      id={`exhibitor-card-${exhibitor.id}`}
      className={`exhibitor-card ${record.isVisited ? 'is-visited' : ''}`}
      onClick={() => onOpenDetail(exhibitor.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(exhibitor.id);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${exhibitor.name} の詳細を開く`}
    >
      <div className="card-header-row">
        <ExhibitorLogo logo={exhibitor.logo} initials={exhibitor.initials} />

        <div className="card-title-block">
          <h2 className="card-name">{exhibitor.name}</h2>
          <div className="card-meta-line">
            <span className="exhibitor-id-code">{exhibitor.id}</span>
            {boothInfo && (
              <span className="status-badge is-booth" title={`出典: ${boothInfo.sourceLabel}`}>
                <MapPin size={11} />
                {boothInfo.booth}
              </span>
            )}
            {record.isVisited && (
              <span className="status-badge is-visited">
                <CheckCircle2 size={11} />
                訪問済み
              </span>
            )}
            {record.rating !== null && (
              <span className="status-badge is-rating tabular-nums">
                <Star size={11} fill="currentColor" />
                {record.rating}.0
              </span>
            )}
            {hasMemos && (
              <span className="status-badge is-memo">
                <FileText size={11} />
                記録あり
              </span>
            )}
          </div>
        </div>

        <div className="card-quick-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`icon-toggle-btn ${record.isFavorite ? 'is-fav' : ''}`}
            aria-label={
              record.isFavorite
                ? `${exhibitor.name}をお気に入りから解除`
                : `${exhibitor.name}をお気に入りに追加`
            }
            aria-pressed={record.isFavorite}
            onClick={() => onToggleFavorite(exhibitor.id)}
            title={record.isFavorite ? 'お気に入り解除' : 'お気に入り登録'}
          >
            <Star size={18} fill={record.isFavorite ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            className={`icon-toggle-btn ${record.isVisited ? 'is-visit' : ''}`}
            aria-label={
              record.isVisited
                ? `${exhibitor.name}の訪問済みを解除`
                : `${exhibitor.name}を訪問済みに設定`
            }
            aria-pressed={record.isVisited}
            onClick={() => onToggleVisited(exhibitor.id)}
            title={record.isVisited ? '訪問済みを解除' : '訪問済みに設定'}
          >
            <CheckCircle2 size={18} />
          </button>
        </div>
      </div>

      <p className="card-description">{exhibitor.description}</p>

      {exhibitor.tags.length > 0 && (
        <div className="badge-list" aria-label="関連タグ">
          {exhibitor.tags.map((tag) => (
            <span key={tag} className="tag-pill">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="card-footer-row">
        <div className="badge-list" aria-label="カテゴリー">
          {visibleCategories.map((cat) => (
            <span key={cat} className="category-badge">
              {cat}
            </span>
          ))}
          {remainingCategories > 0 && (
            <span className="category-badge is-more tabular-nums">+{remainingCategories}</span>
          )}
        </div>

        <span className="card-open-hint" aria-hidden="true">
          詳細
          <ChevronRight size={14} />
        </span>
      </div>
    </article>
  );
}
