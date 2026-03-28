import { useState, useCallback } from 'react';
import styles from './App.module.css';
import Calendar from './components/Calendar/Calendar';
import Sidebar from './components/Sidebar/Sidebar';
import EventModal from './components/EventModal/EventModal';
import MemberManager from './components/MemberManager/MemberManager';
import useLocalStorage from './hooks/useLocalStorage';
import { FamilyEvent, FamilyMember, DEFAULT_MEMBERS } from './types';
import { toDateString } from './utils/dateUtils';

function App() {
  const [members, setMembers] = useLocalStorage<FamilyMember[]>('family-members', DEFAULT_MEMBERS);
  const [events, setEvents] = useLocalStorage<FamilyEvent[]>('family-events', []);
  const [selectedDate, setSelectedDate] = useState<string>(toDateString(new Date()));
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<FamilyEvent | null>(null);
  const [showMemberManager, setShowMemberManager] = useState(false);
  const [filterMemberId, setFilterMemberId] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handleDayClick = useCallback((dateStr: string) => {
    setSelectedDate(dateStr);
    setEditingEvent(null);
    setShowEventModal(true);
  }, []);

  const handleEventClick = useCallback((event: FamilyEvent) => {
    setEditingEvent(event);
    setSelectedDate(event.date);
    setShowEventModal(true);
  }, []);

  const handleSaveEvent = useCallback((event: FamilyEvent) => {
    setEvents((prev) => {
      const exists = prev.find((e) => e.id === event.id);
      if (exists) {
        return prev.map((e) => (e.id === event.id ? event : e));
      }
      return [...prev, event];
    });
    setShowEventModal(false);
    setEditingEvent(null);
  }, [setEvents]);

  const handleDeleteEvent = useCallback((eventId: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setShowEventModal(false);
    setEditingEvent(null);
  }, [setEvents]);

  const handleCloseModal = useCallback(() => {
    setShowEventModal(false);
    setEditingEvent(null);
  }, []);

  const filteredEvents = filterMemberId
    ? events.filter((e) => e.memberId === filterMemberId)
    : events;

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>🏠</span>
          <h1 className={styles.title}>家族スケジュール</h1>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.memberFilters}>
            <button
              className={`${styles.filterBtn} ${filterMemberId === null ? styles.filterBtnActive : ''}`}
              onClick={() => setFilterMemberId(null)}
            >
              全員
            </button>
            {members.map((member) => (
              <button
                key={member.id}
                className={`${styles.filterBtn} ${filterMemberId === member.id ? styles.filterBtnActive : ''}`}
                style={
                  filterMemberId === member.id
                    ? { backgroundColor: member.color, borderColor: member.color, color: '#fff' }
                    : { borderColor: member.color, color: member.color }
                }
                onClick={() => setFilterMemberId(filterMemberId === member.id ? null : member.id)}
              >
                {member.name}
              </button>
            ))}
          </div>
          <button
            className={styles.manageBtn}
            onClick={() => setShowMemberManager(true)}
          >
            <span>👨‍👩‍👧‍👦</span>
            メンバー管理
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className={styles.main}>
        <div className={styles.calendarArea}>
          <Calendar
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            events={filteredEvents}
            members={members}
            onDayClick={handleDayClick}
            onEventClick={handleEventClick}
          />
        </div>
        <aside className={styles.sidebarArea}>
          <Sidebar
            events={filteredEvents}
            members={members}
            onEventClick={handleEventClick}
            onAddEvent={() => {
              setSelectedDate(toDateString(new Date()));
              setEditingEvent(null);
              setShowEventModal(true);
            }}
          />
        </aside>
      </main>

      {/* Event Modal */}
      {showEventModal && (
        <EventModal
          initialDate={selectedDate}
          event={editingEvent}
          members={members}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          onClose={handleCloseModal}
        />
      )}

      {/* Member Manager Modal */}
      {showMemberManager && (
        <MemberManager
          members={members}
          onUpdateMembers={setMembers}
          onClose={() => setShowMemberManager(false)}
        />
      )}
    </div>
  );
}

export default App;
