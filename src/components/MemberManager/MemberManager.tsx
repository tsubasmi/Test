import { useState } from 'react';
import styles from './MemberManager.module.css';
import { FamilyMember, DEFAULT_COLORS } from '../../types';

interface MemberManagerProps {
  members: FamilyMember[];
  onUpdateMembers: (members: FamilyMember[]) => void;
  onClose: () => void;
}

const generateId = () => `member-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const MemberManager = ({ members, onUpdateMembers, onClose }: MemberManagerProps) => {
  const [localMembers, setLocalMembers] = useState<FamilyMember[]>(members);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(DEFAULT_COLORS[localMembers.length % DEFAULT_COLORS.length]);

  const handleAddMember = () => {
    if (!newName.trim()) return;
    const member: FamilyMember = {
      id: generateId(),
      name: newName.trim(),
      color: newColor,
    };
    setLocalMembers((prev) => [...prev, member]);
    setNewName('');
    setNewColor(DEFAULT_COLORS[(localMembers.length + 1) % DEFAULT_COLORS.length]);
  };

  const handleRemoveMember = (id: string) => {
    setLocalMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleColorChange = (id: string, color: string) => {
    setLocalMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, color } : m))
    );
  };

  const handleNameChange = (id: string, name: string) => {
    setLocalMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, name } : m))
    );
  };

  const handleSave = () => {
    onUpdateMembers(localMembers);
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.headerTitle}>👨‍👩‍👧‍👦 メンバー管理</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="閉じる">✕</button>
        </div>

        <div className={styles.body}>
          <div className={styles.memberList}>
            {localMembers.map((member) => (
              <div key={member.id} className={styles.memberRow}>
                <div className={styles.colorPicker}>
                  <input
                    type="color"
                    value={member.color}
                    onChange={(e) => handleColorChange(member.id, e.target.value)}
                    className={styles.colorInput}
                    title="色を選択"
                  />
                  <div
                    className={styles.colorSwatch}
                    style={{ backgroundColor: member.color }}
                  />
                </div>
                <input
                  className={styles.nameInput}
                  type="text"
                  value={member.name}
                  onChange={(e) => handleNameChange(member.id, e.target.value)}
                  placeholder="名前"
                />
                <button
                  className={styles.removeBtn}
                  onClick={() => handleRemoveMember(member.id)}
                  title="削除"
                  aria-label={`${member.name}を削除`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className={styles.addSection}>
            <h3 className={styles.addTitle}>メンバーを追加</h3>
            <div className={styles.addRow}>
              <div className={styles.colorPicker}>
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className={styles.colorInput}
                  title="色を選択"
                />
                <div className={styles.colorSwatch} style={{ backgroundColor: newColor }} />
              </div>
              <input
                className={styles.nameInput}
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="名前を入力"
                onKeyDown={(e) => e.key === 'Enter' && handleAddMember()}
              />
              <button
                className={styles.addBtn}
                onClick={handleAddMember}
                disabled={!newName.trim()}
              >
                追加
              </button>
            </div>

            <div className={styles.presetColors}>
              {DEFAULT_COLORS.map((color) => (
                <button
                  key={color}
                  className={`${styles.presetColor} ${newColor === color ? styles.presetColorActive : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setNewColor(color)}
                  title={color}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>
            キャンセル
          </button>
          <button className={styles.saveBtn} onClick={handleSave}>
            保存する
          </button>
        </div>
      </div>
    </div>
  );
};

export default MemberManager;
