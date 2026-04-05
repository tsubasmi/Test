import { useState, useCallback } from 'react';
import styles from './App.module.css';
import SessionList from './components/SessionList/SessionList';
import SessionForm from './components/SessionForm/SessionForm';
import DialogueFacilitation from './components/DialogueFacilitation/DialogueFacilitation';
import Reflection from './components/Reflection/Reflection';
import useLocalStorage from './hooks/useLocalStorage';
import { Session, AppView } from './types';

function App() {
  const [sessions, setSessions] = useLocalStorage<Session[]>('philosophy-sessions', []);
  const [currentView, setCurrentView] = useState<AppView>('list');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  const handleCreateSession = useCallback(
    (session: Session) => {
      setSessions((prev) => [session, ...prev]);
      setActiveSessionId(session.id);
      setCurrentView('facilitation');
    },
    [setSessions]
  );

  const handleUpdateSession = useCallback(
    (updated: Session) => {
      setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    },
    [setSessions]
  );

  const handleSelectSession = useCallback((session: Session) => {
    setActiveSessionId(session.id);
    if (session.status === 'completed' || session.status === 'reflecting') {
      setCurrentView('reflection');
    } else {
      setCurrentView('facilitation');
    }
  }, []);

  const handleDeleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      setActiveSessionId(null);
      setCurrentView('list');
    },
    [setSessions]
  );

  const goToList = useCallback(() => {
    setActiveSessionId(null);
    setCurrentView('list');
  }, []);

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>🏛️</span>
          <h1 className={styles.title}>哲学対話</h1>
        </div>
        <div className={styles.headerRight}>
          {currentView !== 'list' && (
            <button className={styles.navBtn} onClick={goToList}>
              セッション一覧
            </button>
          )}
          {currentView === 'list' && (
            <button
              className={`${styles.navBtn} ${styles.navBtnPrimary}`}
              onClick={() => setCurrentView('create')}
            >
              新規セッション
            </button>
          )}
          {activeSession && currentView === 'facilitation' && activeSession.status !== 'completed' && (
            <button
              className={styles.navBtn}
              onClick={() => {
                handleDeleteSession(activeSession.id);
              }}
            >
              削除
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className={styles.main}>
        <div className={styles.mainContent}>
          {currentView === 'list' && (
            <SessionList
              sessions={sessions}
              onSelect={handleSelectSession}
              onCreate={() => setCurrentView('create')}
            />
          )}

          {currentView === 'create' && (
            <SessionForm
              onSave={handleCreateSession}
              onCancel={goToList}
            />
          )}

          {currentView === 'facilitation' && activeSession && (
            <DialogueFacilitation
              session={activeSession}
              onUpdate={handleUpdateSession}
              onFinish={() => setCurrentView('reflection')}
              onBack={goToList}
            />
          )}

          {currentView === 'reflection' && activeSession && (
            <Reflection
              session={activeSession}
              onUpdate={handleUpdateSession}
              onBack={goToList}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
