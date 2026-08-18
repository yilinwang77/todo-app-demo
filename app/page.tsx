"use client";

import { useEffect, useMemo, useState } from "react";
import TodoForm from "@/components/TodoForm";
import TodoList from "@/components/TodoList";
import FilterBar from "@/components/FilterBar";
import { loadTodos, saveTodos } from "@/lib/storage";
import { filterTodos, sortTodos } from "@/lib/todoQuery";
import type { FilterStatus, SortKey, Todo } from "@/types/todo";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");

  // 首次挂载时从 localStorage 读取数据。
  // 这里必须用 useEffect 而不是惰性 useState 初始值：服务端渲染时没有 localStorage，
  // 若在渲染期间直接读取会导致首屏与客户端 hydration 结果不一致（数据只存在本地浏览器）。
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodos(loadTodos());
    setLoaded(true);
  }, []);

  // 数据变化时写回 localStorage（等首次加载完成后再写，避免覆盖）
  useEffect(() => {
    if (loaded) {
      saveTodos(todos);
    }
  }, [todos, loaded]);

  function handleAdd(todo: Todo) {
    setTodos((prev) => [todo, ...prev]);
  }

  function handleToggle(id: string) {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)),
    );
  }

  function handleDelete(id: string) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function handleEdit(id: string, newTitle: string) {
    setTodos((prev) => prev.map((todo) => (todo.id === id ? { ...todo, title: newTitle } : todo)));
  }

  const visibleTodos = useMemo(
    () => sortTodos(filterTodos(todos, filter), sortKey),
    [todos, filter, sortKey],
  );

  const completedCount = todos.filter((todo) => todo.completed).length;
  const progress = todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-12 sm:py-16">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-8 w-8 text-zinc-900 dark:text-zinc-50">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">やることリスト</h1>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {todos.length === 0 ? "なにもないよ。追加してみる？👀" : `${completedCount} / ${todos.length} 件完了`}
        </p>
        {todos.length > 0 && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-zinc-900 transition-all duration-300 dark:bg-zinc-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        <p className="text-sm text-zinc-500 dark:text-zinc-400">さて、今日は何しよっかな🤔</p>
      </header>

      <TodoForm onAdd={handleAdd} />

      <FilterBar filter={filter} onFilterChange={setFilter} sortKey={sortKey} onSortChange={setSortKey} />

      <TodoList todos={visibleTodos} onToggle={handleToggle} onDelete={handleDelete} onEdit={handleEdit} />
    </div>
  );
}
