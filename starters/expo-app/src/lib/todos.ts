// Pure to-do list logic. No React and no storage here, so it can be tested with bun.

export type Todo = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
};

export type Filter = 'all' | 'active' | 'done';

export const STORAGE_KEY = 'todo-list-claude-duet/todos.v1';

let counter = 0;
export function newId(now: number = Date.now()): string {
  counter = (counter + 1) % 1_000_000;
  return `${now.toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// New tasks go to the top. A blank title adds nothing.
export function addTodo(todos: Todo[], title: string, now: number = Date.now()): Todo[] {
  const clean = title.trim().replace(/\s+/g, ' ');
  if (!clean) return todos;
  return [{ id: newId(now), title: clean, done: false, createdAt: now }, ...todos];
}

export function toggleTodo(todos: Todo[], id: string): Todo[] {
  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

export function deleteTodo(todos: Todo[], id: string): Todo[] {
  return todos.filter((t) => t.id !== id);
}

export function clearDone(todos: Todo[]): Todo[] {
  return todos.filter((t) => !t.done);
}

export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  if (filter === 'active') return todos.filter((t) => !t.done);
  if (filter === 'done') return todos.filter((t) => t.done);
  return todos;
}

export function countLeft(todos: Todo[]): number {
  return todos.filter((t) => !t.done).length;
}

// Reads what storage gave back. Anything that is not a list of to-dos becomes an empty list.
export function parseTodos(raw: string | null): Todo[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (t): t is Todo =>
        typeof t === 'object' &&
        t !== null &&
        typeof (t as Todo).id === 'string' &&
        typeof (t as Todo).title === 'string' &&
        typeof (t as Todo).done === 'boolean' &&
        typeof (t as Todo).createdAt === 'number',
    );
  } catch {
    return [];
  }
}
