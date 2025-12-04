// Главный модуль приложения
// Здесь инициализируем состояние, навешиваем события и запускаем рендер.

import type { Task, Status } from './types';
// ВАЖНО: в импортах указываем суффикс .js, чтобы браузер ESM
// корректно находил скомпилированные файлы в dist/ без бандлера.
import { loadTasks, saveTasks, generateId } from './storage.js';
import { renderBoard, bindDragAndDrop } from './ui.js';

// Нахождение элементов интерфейса
const form = document.getElementById('new-task-form') as HTMLFormElement;
const titleInput = document.getElementById('task-title') as HTMLInputElement;
const priorityInput = document.getElementById('task-priority') as HTMLSelectElement;

// Колонки (элементы, куда помещаются карточки)
const colTodo = document.getElementById('col-todo') as HTMLElement;
const colWip = document.getElementById('col-wip') as HTMLElement;
const colTesting = document.getElementById('col-testing') as HTMLElement;
const colDone = document.getElementById('col-done') as HTMLElement;

// Сопоставляем статус -> элемент колонки
const columns: Record<Status, HTMLElement> = {
    todo: colTodo,
    wip: colWip,
    testing: colTesting,
    done: colDone
};

// Локальное состояние задач (загружаем из localStorage при старте)
let tasks: Task[] = loadTasks();

// Утилита перерендера и сохранения
function sync() {
    renderBoard(tasks, columns);
    saveTasks(tasks);
}

// Обработка создания новой задачи
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const priority = priorityInput.value as 'urgent' | 'normal' | 'low';;

    if (!title || !priority) return;

    // Создаем новую задачу: дата ставится автоматически текущая
    const newTask: Task = {
        id: generateId(),
        title,
        createdAt: new Date().toISOString(),
        status: 'todo',
        priority
    };

    tasks = [newTask, ...tasks];
    titleInput.value = '';
    priorityInput.value = '';
    sync();
});

// Функция перемещения задачи между колонками
function moveTask(taskId: string, to: Status) {
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return;

    const task = tasks[idx];

    // Если переносим В done, ставим дату завершения
    if (to === 'done' && task.status !== 'done') {
        task.completedAt = new Date().toISOString();
    }

    // Если переносим ИЗ done, убираем дату завершения
    if (task.status === 'done' && to !== 'done') {
        delete task.completedAt;
    }

    // Обновляем статус и сохраняем
    tasks[idx] = { ...tasks[idx], status: to };
    sync();
    //Если задача перемещена в колонку Done - подсветим ее карточку на 1 секунду
    if (to === 'done') {
        const el = columns.done.querySelector(`[data-id="${taskId}"]`) as HTMLElement | null;
        if (el) {
            el.classList.add('flash-done');
            setTimeout(() => el.classList.remove('flash-done'), 1000);
        }
    }
}

// Привязка Drag & Drop
bindDragAndDrop(columns, moveTask);

// Первый рендер на старте
sync();

// Удаление задачи по клику на кнопку удаления
// Делегируем на весь документ, т.к. карточки динамические
document.addEventListener('click', (e) => {
    const targer = e.target as HTMLElement | null;
    if (!targer) return;
    const delBtn = targer.closest('.card-delete') as HTMLElement | null;
    if (!delBtn) return;
    e.preventDefault();
    e.stopPropagation();
    const card = delBtn.closest('.card') as HTMLElement | null;
    const id = card?.dataset.id;
    if (!id) return;
    // Фактическое удаление и синхронизация
    tasks = tasks.filter((t) => t.id !== id);
    sync();
});

// Изменение название задачи по клику на заголовок
document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (!target.classList.contains("editable")) return;

    const card = target.closest(".card") as HTMLElement | null;
    if (!card || !card.dataset.id) return;

    const id = card.dataset.id;
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const input = document.createElement("input");
    input.type = "text";
    input.value = task.title;
    input.className = "edit-input-title";

    const editableSpan = target.cloneNode(true) as HTMLElement;
    
    target.replaceWith(input);
    input.focus();
    input.select();

    const finish = () => {
        const newTitle = input.value.trim();
        if (newTitle && newTitle !== task.title) {
            task.title = newTitle;
        }
        editableSpan.textContent = task.title;
        input.replaceWith(editableSpan);

        sync();
    };

    input.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") finish();
    });
    input.addEventListener("blur", finish);
});

// Изменение приоритета задачи по клику на поле приоритета
document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.tagName !== "SPAN" || !target.closest(".editable-priority")) return;

    const card = target.closest(".card") as HTMLElement | null;
    if (!card || !card.dataset.id) return;

    const id = card.dataset.id;
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const select = document.createElement("select");
    select.className = "edit-select-priority";

    const options = [
        { value: "urgent", label: "Urgent" },
        { value: "normal", label: "Normal" },
        { value: "low", label: "Low" }
    ];

    options.forEach(opt => {
        const o = document.createElement("option");
        o.value = opt.value;
        o.textContent = opt.label;
        if (task.priority === opt.value) o.selected = true;
        select.appendChild(o);
    });

    target.replaceWith(select);
    select.focus();

    const finish = () => {
        const newPrio = select.value as Task["priority"];

        if (newPrio !== task.priority) {
            task.priority = newPrio;
        }

        const wrapper = document.createElement("div");
        wrapper.className = "card-priority editable-priority";

        const p = document.createElement("p");
        p.textContent = "Priority: ";
        const span = document.createElement("span");
        span.className = `priority-${task.priority}`;
        span.textContent = task.priority;
        p.appendChild(span);
        wrapper.appendChild(p);

        select.replaceWith(wrapper);

        sync();
    };

    select.addEventListener("change", finish);
    select.addEventListener("blur", finish);
});
