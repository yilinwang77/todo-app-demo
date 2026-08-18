import type { Todo } from "@/types/todo";

const STORAGE_KEY = "todos";

// 从 localStorage 读取任务列表，SSR 环境或解析失败时返回空数组
export function loadTodos(): Todo[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// 将任务列表写入 localStorage
export function saveTodos(todos: Todo[]): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}
