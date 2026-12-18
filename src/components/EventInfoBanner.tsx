import { useState } from 'react';
import {
  Award,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Mic,
  Sparkles,
} from 'lucide-react';
import type { LatestEventInfo } from '../types';

interface EventInfoBannerProps {
  info: LatestEventInfo;
  loadedExhibitorCount: number;
}

export function EventInfoBanner({ info, loadedExhibitorCount }: EventInfoBannerProps) {
  const [expanded, setExpanded] = useState(false);
  const boothKnownCount = Object.keys(info.boothNumbers).length;

  return (
    <section className="event-info-panel" aria-label="TOKYO DIGICONX 2027 最新開催情報">
      <div className="event-info-summary-row">
        <div className="event-info-pills">
          <span className="event-meta-chip">
            <MapPin size={13} />
            {info.eventMeta.venue}
          </span>
          <span className="event-meta-chip">
            <Clock size={13} />
            {info.eventMeta.hours}
          </span>
          <span className="event-meta-chip">
            <Info size={13} />
            {info.eventMeta.admission}
          </span>
          <span className="event-meta-chip is-accent tabular-nums">
            最新確認: {info.lastVerifiedDate}（収録 {loadedExhibitorCount}社 / 小間番号判明{' '}
            {boothKnownCount}社）
          </span>
        </div>

        <button
          id="toggle-event-info-btn"
          type="button"
          className="event-expand-btn"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? (
            <>
              開催情報・見どころを閉じる
              <ChevronUp size={15} />
            </>
          ) : (
            <>
              会場アクセス・注目ステージを見る
              <ChevronDown size={15} />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="event-info-details">
          <div className="event-status-note">
            <strong>収録状況：</strong>
            {info.officialExhibitorsStatus.note}
          </div>

          <div className="event-details-grid">
            {/* Venue & Overview */}
            <div className="event-subcard">
              <h2 className="event-subcard-title">
                <MapPin size={15} />
                開催概要・会場アクセス
              </h2>
              <dl className="event-dl">
                <dt>正式名称</dt>
                <dd>{info.eventMeta.officialTitle}</dd>
                <dt>会期・時間</dt>
                <dd>
                  {info.eventMeta.dates} {info.eventMeta.hours}
                </dd>
                <dt>会場</dt>
                <dd>
                  {info.eventMeta.venue}（{info.eventMeta.address}）
                  <br />
                  <span className="event-muted-line">{info.eventMeta.access}</span>
                  <br />
                  <span className="event-notice-text">{info.eventMeta.venueNotice}</span>
                </dd>
                <dt>出展規模</dt>
                <dd>{info.eventMeta.expectedExhibitors}</dd>
                <dt>入場料</dt>
                <dd>{info.eventMeta.admission}</dd>
                <dt>アンバサダー</dt>
                <dd>
                  {info.eventMeta.ambassadors.map((a) => `${a.name}（${a.role}）`).join(' ／ ')}
                </dd>
              </dl>
              <a
                href={info.officialSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="website-link-btn"
              >
                <ExternalLink size={14} />
                公式サイト・来場事前登録（xr-meta-biz.tokyo）
              </a>
            </div>

            {/* Special Features & Award Nominees */}
            <div className="event-subcard">
              <h2 className="event-subcard-title">
                <Sparkles size={15} />
                12/17発表 主な体験企画・特別エリア
              </h2>
              <ul className="event-bullet-list">
                {info.specialFeatures.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <h3 className="event-subcard-title" style={{ marginTop: 8 }}>
                <Award size={15} />
                Tokyo Social Innovation Tech Award 2026 ノミネート11社
              </h3>
              <p className="section-card-sub">
                1/13(水) 11:30〜メインステージ表彰式・閉会後ブースにて体験可能
              </p>
              <div className="nominee-list">
                {info.awardNominees2026.map((nominee) => (
                  <span key={nominee} className="nominee-chip">
                    {nominee}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Stage Schedule Highlights */}
          <div className="event-subcard">
            <h2 className="event-subcard-title">
              <Mic size={15} />
              注目セミナー・ステージ一覧（12/17公式公開分）
            </h2>
            <div className="stage-grid">
              {info.stageHighlights.map((stage) => (
                <div key={`${stage.date}-${stage.time}-${stage.title}`} className="stage-item">
                  <div className="stage-time-row tabular-nums">
                    <CalendarDays size={12} />
                    <span>{stage.date}</span>
                    <span>{stage.time}</span>
                  </div>
                  <p className="stage-title">{stage.title}</p>
                  <p className="stage-speaker">{stage.speaker}</p>
                  {stage.note && <p className="stage-note">{stage.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
