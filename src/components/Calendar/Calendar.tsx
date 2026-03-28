import { useMemo } from 'react';
import styles from './Calendar.module.css';
import {
  getCalendarDays,
  isSameMonthDate,
  isTodayDate,
  navigateMonth,
  formatMonthYear,
  getWeekDayNames,
  toDateString,
  parseDate,
} from '../../utils/dateUtils';
import { FamilyEvent, FamilyMember, CATEGORY_ICONS } from '../../types';

interface CalendarProps {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  events: FamilyEvent[];
  members: FamilyMember[];
  onDayClick: (dateStr: string) => void;
  onEventClick: (event: FamilyEvent) => void;
}

const Calendar = ({
  currentMonth,
  onMonthChange,
  events,
  members,
  onDayClick,
  onEventClick,
}: CalendarProps) => {
  const days = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);
  const weekDays = getWeekDayNames();

  const getMemberById = (id: string): FamilyMember | undefined =>
    members.find((m) => m.id === id);

  const getEventsForDay = (day: Date): FamilyEvent[] => {
    const dayStr = toDateString(day);
    return events
      .filter((e) => e.date === dayStr)
      .sort((a, b) => {
        const ta = a.time || '00:00';
        const tb = b.time || '00:00';
        return ta.localeCompare(tb);
      });
  };

  const handlePrev = () => onMonthChange(navigateMonth(currentMonth, 'prev'));
  const handleNext = () => onMonthChange(navigateMonth(currentMonth, 'next'));
  const handleToday = () => onMonthChange(new Date());

  return (
    <div className={styles.calendar}>
      {/* Navigation */}
      <div className={styles.nav}>
        <div className={styles.navLeft}>
          <button className={styles.navBtn} onClick={handlePrev} title="前月">
            ‹
          </button>
          <button className={styles.todayBtn} onClick={handleToday}>
            今日
          </button>
          <button className={styles.navBtn} onClick={handleNext} title="次月">
            ›
          </button>
        </div>
        <h2 className={styles.monthTitle}>{formatMonthYear(currentMonth)}</h2>
        <div className={styles.navRight}>
          <span className={styles.eventCount}>
            {events.filter((e) => {
              const d = parseDate(e.date);
              return (
                d.getFullYear() === currentMonth.getFullYear() &&
                d.getMonth() === currentMonth.getMonth()
              );
            }).length}
            件の予定
          </span>
        </div>
      </div>

      {/* Week day headers */}
      <div className={styles.weekDays}>
        {weekDays.map((day, i) => (
          <div
            key={day}
            className={`${styles.weekDay} ${i === 0 ? styles.sunday : ''} ${i === 6 ? styles.saturday : ''}`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className={styles.grid}>
        {days.map((day) => {
          const dayEvents = getEventsForDay(day);
          const isCurrentMonth = isSameMonthDate(day, currentMonth);
          const isToday = isTodayDate(day);
          const dayOfWeek = day.getDay();
          const isSunday = dayOfWeek === 0;
          const isSaturday = dayOfWeek === 6;

          return (
            <div
              key={day.toISOString()}
              className={`${styles.day} ${!isCurrentMonth ? styles.dayOtherMonth : ''} ${isToday ? styles.dayToday : ''} ${isSunday ? styles.daySunday : ''} ${isSaturday ? styles.daySaturday : ''}`}
              onClick={() => onDayClick(toDateString(day))}
            >
              <div className={styles.dayNumber}>
                <span className={isToday ? styles.todayBadge : ''}>{day.getDate()}</span>
              </div>
              <div className={styles.dayEvents}>
                {dayEvents.slice(0, 3).map((event) => {
                  const member = getMemberById(event.memberId);
                  return (
                    <button
                      key={event.id}
                      className={styles.eventChip}
                      style={{ backgroundColor: member?.color || '#aaa' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                      title={`${event.title}${event.time ? ' ' + event.time : ''}`}
                    >
                      <span className={styles.eventChipIcon}>
                        {CATEGORY_ICONS[event.category]}
                      </span>
                      <span className={styles.eventChipTitle}>
                        {event.time && <span className={styles.eventChipTime}>{event.time}</span>}
                        {event.title}
                      </span>
                    </button>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className={styles.moreEvents}>+{dayEvents.length - 3}件</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
