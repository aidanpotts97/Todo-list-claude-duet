import { expect, test } from 'bun:test';
import {
  addTodo,
  clearDone,
  countLeft,
  deleteTodo,
  filterTodos,
  parseTodos,
  toggleTodo,
  type Todo,
} from './todos';

test('add puts a trimmed task at the top', () => {
  const one = addTodo([], '  Buy milk  ', 1);
  const two = addTodo(one, 'Call   Mom', 2);
  expect(two.map((t) => t.title)).toEqual(['Call Mom', 'Buy milk']);
  expect(two[0].done).toBe(false);
  expect(two[0].id).not.toBe(two[1].id);
});

test('a blank title adds nothing', () => {
  expect(addTodo([], '   ')).toEqual([]);
});

test('toggle, delete and clear done', () => {
  let list = addTodo(addTodo([], 'a', 1), 'b', 2);
  const b = list[0].id;
  list = toggleTodo(list, b);
  expect(list[0].done).toBe(true);
  expect(countLeft(list)).toBe(1);
  expect(filterTodos(list, 'done').map((t) => t.title)).toEqual(['b']);
  expect(filterTodos(list, 'active').map((t) => t.title)).toEqual(['a']);
  expect(filterTodos(list, 'all')).toHaveLength(2);
  expect(clearDone(list).map((t) => t.title)).toEqual(['a']);
  expect(deleteTodo(list, b).map((t) => t.title)).toEqual(['a']);
  list = toggleTodo(list, b);
  expect(list[0].done).toBe(false);
});

test('parse survives bad storage', () => {
  expect(parseTodos(null)).toEqual([]);
  expect(parseTodos('not json')).toEqual([]);
  expect(parseTodos('{"a":1}')).toEqual([]);
  const good: Todo = { id: 'x', title: 'ok', done: true, createdAt: 3 };
  expect(parseTodos(JSON.stringify([good, { id: 1 }]))).toEqual([good]);
});
