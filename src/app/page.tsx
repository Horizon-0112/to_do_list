'use client';

import { useEffect, useState } from 'react';
import { Todo } from '../lib/types';
import { fetchTodos, addTodo, toggleTodo, deleteTodo, updateTodo } from '../lib/todoActions';
import TodoForm from '../components/TodoForm';
import TodoItem from '../components/TodoItem';
import { supabase } from '../lib/supabaseClient';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if Supabase keys are configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setError('Supabase 키가 설정되지 않았습니다. .env.local 파일을 확인해주세요.');
      setLoading(false);
      return;
    }

    const loadTodos = async () => {
      const data = await fetchTodos();
      setTodos(data);
      setLoading(false);
    };
    loadTodos();

    // Subscribe to real-time changes if needed
    const subscription = supabase
      .channel('todos_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'todos' }, () => {
        // Reload all for simplicity, or handle specific events
        loadTodos();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleAdd = async (title: string) => {
    // Optimistic UI update could be added here
    const newTodo = await addTodo(title);
    if (newTodo) {
      setTodos(prev => [newTodo, ...prev]);
    }
  };

  const handleToggle = async (id: string, completed: boolean) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed } : t));
    await toggleTodo(id, completed);
  };

  const handleDelete = async (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
    await deleteTodo(id);
  };

  const handleUpdate = async (id: string, title: string) => {
    // Temporarily set to '분석 중...' while API call happens
    setTodos(prev => prev.map(t => t.id === id ? { ...t, title, difficulty: null } : t));
    const updated = await updateTodo(id, title);
    if (updated) {
      setTodos(prev => prev.map(t => t.id === id ? updated : t));
    }
  };

  return (
    <main className="container">
      <div className="header">
        <h1 className="title">
          <span className="gradient-text">Task</span> Manager
        </h1>
        <p className="subtitle">Gemini AI가 할 일의 난이도를 측정해 드립니다.</p>
      </div>

      {error ? (
        <div className="error-card glass">
          <h3>⚠️ 설정 오류</h3>
          <p>{error}</p>
        </div>
      ) : (
        <div className="todo-container">
          <TodoForm onAdd={handleAdd} />
          
          <div className="todo-list">
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>할 일을 불러오는 중...</p>
              </div>
            ) : todos.length === 0 ? (
              <div className="empty-state glass">
                <p>등록된 할 일이 없습니다.</p>
                <span>새로운 할 일을 추가해보세요!</span>
              </div>
            ) : (
              todos.map(todo => (
                <TodoItem 
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 40px 20px;
          width: 100%;
        }
        .header {
          text-align: center;
          margin-bottom: 40px;
          animation: slideIn var(--transition-normal) forwards;
        }
        .title {
          font-size: 3rem;
          margin-bottom: 8px;
        }
        .gradient-text {
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .subtitle {
          color: var(--text-secondary);
          font-size: 1.1rem;
        }
        .error-card {
          padding: 24px;
          border-radius: var(--radius-lg);
          border-left: 4px solid var(--danger);
          text-align: center;
        }
        .error-card h3 {
          color: var(--danger);
          margin-bottom: 8px;
        }
        .todo-container {
          animation: fadeIn 0.5s ease forwards;
        }
        .empty-state {
          text-align: center;
          padding: 40px 20px;
          border-radius: var(--radius-lg);
          color: var(--text-tertiary);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 40px;
          color: var(--text-tertiary);
        }
        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(255,255,255,0.1);
          border-top-color: var(--accent-primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </main>
  );
}
