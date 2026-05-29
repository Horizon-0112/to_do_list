'use client';

import { useState } from 'react';
import { Check, Trash2, Edit2, X } from 'lucide-react';
import { Todo } from '../lib/types';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, newTitle: string) => Promise<void>;
}

export default function TodoItem({ todo, onToggle, onDelete, onUpdate }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async () => {
    if (!editTitle.trim() || editTitle === todo.title) {
      setIsEditing(false);
      setEditTitle(todo.title);
      return;
    }
    setIsSubmitting(true);
    await onUpdate(todo.id, editTitle);
    setIsSubmitting(false);
    setIsEditing(false);
  };

  const getDifficultyColor = (diff: string | null) => {
    if (diff === '쉬움') return 'var(--diff-easy)';
    if (diff === '어려움') return 'var(--diff-hard)';
    return 'var(--diff-medium)';
  };

  return (
    <div className={`todo-item glass animate-slide-in ${todo.completed ? 'completed' : ''}`}>
      <button 
        className="checkbox" 
        onClick={() => onToggle(todo.id, !todo.completed)}
        aria-label="Toggle completion"
      >
        <div className="checkbox-inner">
          {todo.completed && <Check size={14} strokeWidth={3} />}
        </div>
      </button>

      <div className="content">
        {isEditing ? (
          <div className="edit-mode">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleUpdate()}
              className="edit-input"
              autoFocus
              disabled={isSubmitting}
            />
            <div className="edit-actions">
              <button onClick={handleUpdate} className="action-btn save" disabled={isSubmitting}>
                <Check size={16} />
              </button>
              <button onClick={() => setIsEditing(false)} className="action-btn cancel" disabled={isSubmitting}>
                <X size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="view-mode">
            <span className="title">{todo.title}</span>
            <div className="meta">
              <span className="date">
                {format(new Date(todo.created_at || new Date()), 'MMM d일', { locale: ko })}
              </span>
              <span className="badge" style={{ borderColor: getDifficultyColor(todo.difficulty), color: getDifficultyColor(todo.difficulty) }}>
                {todo.difficulty || '분석 중...'}
              </span>
            </div>
          </div>
        )}
      </div>

      {!isEditing && (
        <div className="actions">
          <button onClick={() => setIsEditing(true)} className="icon-btn edit">
            <Edit2 size={16} />
          </button>
          <button onClick={() => onDelete(todo.id)} className="icon-btn delete">
            <Trash2 size={16} />
          </button>
        </div>
      )}

      <style jsx>{`
        .todo-item {
          display: flex;
          align-items: center;
          padding: 16px;
          border-radius: var(--radius-md);
          margin-bottom: 12px;
          transition: all var(--transition-normal);
          position: relative;
          overflow: hidden;
        }
        .todo-item:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
          background: rgba(35, 39, 48, 0.8);
        }
        .todo-item.completed .title {
          text-decoration: line-through;
          color: var(--text-tertiary);
        }
        .todo-item.completed {
          opacity: 0.7;
        }
        .checkbox {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2px solid var(--text-tertiary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;
          transition: all var(--transition-fast);
          flex-shrink: 0;
        }
        .todo-item.completed .checkbox {
          background: var(--accent-gradient);
          border-color: transparent;
          color: white;
        }
        .checkbox-inner {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .content {
          flex: 1;
          min-width: 0;
        }
        .view-mode {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .title {
          font-size: 1rem;
          font-weight: 500;
          word-break: break-word;
          transition: color var(--transition-fast);
        }
        .meta {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 0.75rem;
        }
        .date {
          color: var(--text-tertiary);
        }
        .badge {
          padding: 2px 8px;
          border-radius: var(--radius-full);
          border: 1px solid;
          font-weight: 600;
          font-size: 0.7rem;
          background: rgba(0,0,0,0.2);
        }
        .actions {
          display: flex;
          gap: 8px;
          opacity: 0;
          transition: opacity var(--transition-normal);
          margin-left: 16px;
        }
        .todo-item:hover .actions {
          opacity: 1;
        }
        .icon-btn {
          color: var(--text-tertiary);
          padding: 8px;
          border-radius: var(--radius-sm);
          transition: all var(--transition-fast);
        }
        .icon-btn:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }
        .icon-btn.delete:hover {
          color: var(--danger);
          background: rgba(239, 68, 68, 0.1);
        }
        .edit-mode {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .edit-input {
          flex: 1;
          background: var(--bg-tertiary);
          border: 1px solid var(--text-tertiary);
          color: var(--text-primary);
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          font-size: 0.95rem;
          outline: none;
        }
        .edit-input:focus {
          border-color: var(--accent-primary);
        }
        .edit-actions {
          display: flex;
          gap: 4px;
        }
        .action-btn {
          padding: 6px;
          border-radius: var(--radius-sm);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .action-btn.save {
          background: var(--success);
        }
        .action-btn.cancel {
          background: var(--danger);
        }
        .action-btn:disabled {
          opacity: 0.5;
        }
      `}</style>
    </div>
  );
}
