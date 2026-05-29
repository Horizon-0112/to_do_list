'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

interface TodoFormProps {
  onAdd: (title: string) => Promise<void>;
}

export default function TodoForm({ onAdd }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onAdd(title.trim());
      setTitle('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form glass">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="무엇을 해야 하나요?"
        disabled={isSubmitting}
        className="todo-input"
      />
      <button 
        type="submit" 
        disabled={!title.trim() || isSubmitting}
        className={`todo-submit-btn ${isSubmitting ? 'loading' : ''}`}
      >
        <Plus size={20} strokeWidth={2.5} />
      </button>

      <style jsx>{`
        .todo-form {
          display: flex;
          align-items: center;
          padding: 8px;
          border-radius: var(--radius-full);
          margin-bottom: 2rem;
          box-shadow: var(--shadow-md);
          transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        }
        .todo-form:focus-within {
          box-shadow: var(--shadow-glow);
          transform: translateY(-2px);
          border-color: rgba(99, 102, 241, 0.5);
        }
        .todo-input {
          flex: 1;
          background: transparent;
          border: none;
          padding: 12px 20px;
          font-size: 1rem;
          outline: none;
        }
        .todo-input::placeholder {
          color: var(--text-tertiary);
        }
        .todo-submit-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: var(--radius-full);
          background: var(--accent-gradient);
          color: white;
          transition: transform var(--transition-fast), opacity var(--transition-fast);
        }
        .todo-submit-btn:not(:disabled):hover {
          transform: scale(1.05);
        }
        .todo-submit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .loading {
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { opacity: 0.7; }
          50% { opacity: 0.3; }
          100% { opacity: 0.7; }
        }
      `}</style>
    </form>
  );
}
