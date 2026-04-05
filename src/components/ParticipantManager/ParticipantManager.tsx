import { useState } from 'react';
import { Participant, PRESET_COLORS } from '../../types';
import { generateId } from '../../utils/dateUtils';
import styles from './ParticipantManager.module.css';

interface Props {
  participants: Participant[];
  onUpdate: (participants: Participant[]) => void;
  onClose: () => void;
}

function ParticipantManager({ participants, onUpdate, onClose }: Props) {
  const [list, setList] = useState<Participant[]>(participants);
  const [newName, setNewName] = useState('');

  const addParticipant = () => {
    if (!newName.trim()) return;
    const color = PRESET_COLORS[list.length % PRESET_COLORS.length];
    setList([...list, { id: generateId(), name: newName.trim(), color }]);
    setNewName('');
  };

  const removeMember = (id: string) => {
    setList(list.filter((p) => p.id !== id));
  };

  const updateName = (id: string, name: string) => {
    setList(list.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const updateColor = (id: string, color: string) => {
    setList(list.map((p) => (p.id === id ? { ...p, color } : p)));
  };

  const handleSave = () => {
    onUpdate(list.filter((p) => p.name.trim()));
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.title}>参加者の管理</h3>

        <div className={styles.addRow}>
          <input
            type="text"
            className={styles.input}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="参加者の名前"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addParticipant();
              }
            }}
          />
          <button className={styles.addBtn} onClick={addParticipant}>追加</button>
        </div>

        <div className={styles.list}>
          {list.map((p) => (
            <div key={p.id} className={styles.item}>
              <input
                type="text"
                className={styles.nameInput}
                value={p.name}
                onChange={(e) => updateName(p.id, e.target.value)}
              />
              <div className={styles.colors}>
                {PRESET_COLORS.slice(0, 8).map((c) => (
                  <button
                    key={c}
                    className={`${styles.colorBtn} ${p.color === c ? styles.colorBtnActive : ''}`}
                    style={{ background: c }}
                    onClick={() => updateColor(p.id, c)}
                  />
                ))}
              </div>
              <button className={styles.removeBtn} onClick={() => removeMember(p.id)}>
                削除
              </button>
            </div>
          ))}
          {list.length === 0 && (
            <p className={styles.empty}>参加者がいません</p>
          )}
        </div>

        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onClose}>キャンセル</button>
          <button className={styles.saveBtn} onClick={handleSave}>保存</button>
        </div>
      </div>
    </div>
  );
}

export default ParticipantManager;
