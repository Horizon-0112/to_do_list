export type Difficulty = '쉬움' | '중간' | '어려움' | null;

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  difficulty: Difficulty;
  created_at: string;
}
