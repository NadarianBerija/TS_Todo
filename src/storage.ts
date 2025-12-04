// Модуль для работы с localStorage
// Содержит функции загрузки/сохранения списка задач и генерации id

import type { Task } from './types';

const STORAGE_KEY = 'kanban_tasks_v1';

// Безопасная загрузка задач из localStorage.
// Если записей нет или формат поврежден - вернем пустой массив.
export function loadTasks(): Task[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return [];
        // Простейшая валидация структуры
        return parsed.filter((t) => 
        t && typeof t === 'object' &&
        typeof (t as any).id === 'string' &&
        typeof (t as any).title === 'string' &&
        typeof (t as any).createdAt === 'string' &&
        (typeof (t as any).completedAt === 'string' || (t as any).completedAt === undefined) &&
        typeof (t as any).priority === 'string' &&
        ['urgent', 'normal', 'low'].includes((t as any).priority) &&
        (['todo', 'wip', 'testing', 'done'] as const).includes((t as any).status)
    ) as Task[];
    } catch {
        return [];
    }
}

// Сохранение массива задач как JSON-строки
export function saveTasks(tasks: Task[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Простейшая генерация уникального идентификатора
// Используем время + случайный суффикс
export function generateId(): string {
    const rnd = Math.random().toString(36).slice(2, 8);
    return `${Date.now().toString(36)}_${rnd}`;
}