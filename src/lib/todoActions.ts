import { supabase } from './supabaseClient';
import { Todo, Difficulty } from './types';

export async function fetchTodos(): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching todos:', error);
    return [];
  }
  return data as Todo[];
}

export async function classifyDifficulty(title: string): Promise<Difficulty> {
  try {
    const res = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    const data = await res.json();
    return data.difficulty as Difficulty;
  } catch (error) {
    console.error('Failed to classify:', error);
    return '중간';
  }
}

export async function addTodo(title: string): Promise<Todo | null> {
  // First classify difficulty
  const difficulty = await classifyDifficulty(title);

  const newTodo = {
    title,
    completed: false,
    difficulty,
  };

  const { data, error } = await supabase
    .from('todos')
    .insert([newTodo])
    .select()
    .single();

  if (error) {
    console.error('Error adding todo:', error);
    return null;
  }
  return data as Todo;
}

export async function toggleTodo(id: string, completed: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('todos')
    .update({ completed })
    .eq('id', id);

  if (error) {
    console.error('Error toggling todo:', error);
    return false;
  }
  return true;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting todo:', error);
    return false;
  }
  return true;
}

export async function updateTodo(id: string, title: string): Promise<Todo | null> {
  // Re-classify difficulty on update
  const difficulty = await classifyDifficulty(title);

  const { data, error } = await supabase
    .from('todos')
    .update({ title, difficulty })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating todo:', error);
    return null;
  }
  return data as Todo;
}
