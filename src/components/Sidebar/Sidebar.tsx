import { useMemo } from 'react';
import styles from './Sidebar.module.css';
import { FamilyEvent, FamilyMember, CATEGORY_LABELS, CATEGORY_ICONS } from '../../types';
import { getUpcomingEvents, formatEventDate, toDateString } from '../../utils/dateUtils';

interface SidebarProps {
  events: FamilyEvent[];
  members: FamilyMember[];
  onEventClick: (event: FamilyEvent) => void;
  onAddEvent: () => void;
}

const Sidebar = ({ events, members, onEventClick, onAddEvent }: SidebarProps) => {
  const upcomingEvents = useMemo(
    () => getUpcomingEvents(events as unknown as { date: string; [key: string]: unknown }[], 30) as unknown as FamilyEvent[],
    [events]
  );

  const getMember = (memberId: string): FamilyMember | undefined =>
    members.find((m) => m.id === memberId);

  // Group events by date
  const groupedEvents = useMemo(() => {
    const groups = new Map<string, FamilyEvent[]>();
    upcomingEvents.forEach((event) => {
      const existing = groups.get(event.date) || [];
      groups.set(event.date, [...existing, event]);
    });
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [upcomingEvents]);

  const getDayLabel = (dateStr: string): string => {
    const todayStr = toDateString(new Date());
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = toDateString(tomorrow);

    if (dateStr === todayStr) return '今日';
    if (dateStr === tomorrowStr) return '明日';
    return '';
  };

  const todayStr = toDateString(new Date());
  const todayEvents = events.filter((e) => e.date === todayStr);

  return (
    <div className={styles.sidebar}>
      {/* Sidebar header */}
      <div className={styles.header}>
        <h3 className={styles.headerTitle}>
          <span className={styles.headerIcon}>📅</span>
          今後の予定
        </h3>
        <button className={styles.addBtn} onClick={onAddEvent} title="予定を追加">
          ＋
        </button>
      </div>

      {/* Today summary */}
      <div className={styles.todaySummary}>
        <div className={styles.todaySummaryRow}>
          <span className={styles.todaySummaryLabel}>今日の予定</span>
          {todayEvents.length === 0 ? (
            <span className={styles.noEvents}>なし</span>
          ) : (
            <span className={styles.eventCountBadge}>{todayEvents.length}件</span>
          )}
        </div>
        {todayEvents.length > 0 && (
          <div className={styles.todayEventList}>
            {todayEvents.map((event) => {
              const member = getMember(event.memberId);
              return (
                <button
                  key={event.id}
                  className={styles.todayEventItem}
                  style={{ borderLeftColor: member?.color || '#aaa' }}
                  onClick={() => onEventClick(event)}
                >
                  <span className={styles.todayEventTitle}>{event.title}</span>
                  {event.time && (
                    <span className={styles.todayEventTime}>{event.time}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming events list */}
      <div className={styles.upcomingList}>
        {groupedEvents.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>🗓</span>
            <p className={styles.emptyText}>今後30日間の予定はありません</p>
            <button className={styles.emptyAddBtn} onClick={onAddEvent}>
              予定を追加する
            </button>
          </div>
        ) : (
          groupedEvents.map(([dateStr, dateEvents]) => {
            const dayLabel = getDayLabel(dateStr);
            return (
              <div key={dateStr} className={styles.dateGroup}>
                <div className={styles.dateHeader}>
                  <span className={styles.dateLabel}>
                    {formatEventDate(dateStr)}
                  </span>
                  {dayLabel && (
                    <span className={`${styles.dayBadge} ${dayLabel === '今日' ? styles.todayBadge : styles.tomorrowBadge}`}>
                      {dayLabel}
                    </span>
                  )}
                </div>
                <div className={styles.dateEvents}>
                  {dateEvents.map((event) => {
                    const member = getMember(event.memberId);
                    return (
                      <button
                        key={event.id}
                        className={styles.eventItem}
                        onClick={() => onEventClick(event)}
                      >
                        <div
                          className={styles.eventColorBar}
                          style={{ backgroundColor: member?.color || '#aaa' }}
                        />
                        <div className={styles.eventContent}>
                          <div className={styles.eventTop}>
                            <span className={styles.eventCatIcon}>
                              {CATEGORY_ICONS[event.category]}
                            </span>
                            <span className={styles.eventTitle}>{event.title}</span>
                          </div>
                          <div className={styles.eventMeta}>
                            {event.time && (
                              <span className={styles.eventTime}>🕐 {event.time}</span>
                            )}
                            <span
                              className={styles.memberTag}
                              style={{ color: member?.color || '#aaa' }}
                            >
                              {member?.name || '不明'}
                            </span>
                            <span className={styles.categoryTag}>
                              {CATEGORY_LABELS[event.category]}
                            </span>
                          </div>
                          {event.description && (
                            <p className={styles.eventDesc}>{event.description}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer stats */}
      <div className={styles.statsFooter}>
        <div className={styles.stat}>
          <span className={styles.statNumber}>{upcomingEvents.length}</span>
          <span className={styles.statLabel}>今後30日</span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statNumber}>{events.length}</span>
          <span className={styles.statLabel}>総予定数</span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statNumber}>{members.length}</span>
          <span className={styles.statLabel}>メンバー</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
