// ============================
// Todo List App - Vanilla JS
// ============================

// DOM elements
const todoForm = document.getElementById('todo-form');
const newTaskInput = document.getElementById('new-task');
const taskListEl = document.getElementById('task-list');
const taskCountEl = document.getElementById('task-count');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

// App state
let tasks = [];
let currentFilter = 'all'; // 'all' | 'active' | 'completed'
const STORAGE_KEY = 'todo-list-tasks';

// ============================
// Initialization
// ============================

document.addEventListener('DOMContentLoaded', () => {
    loadTasksFromStorage();
    renderTasks();
});

// ============================
// Storage
// ============================

function loadTasksFromStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        tasks = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(tasks)) tasks = [];
    } catch (error) {
        console.error('Error loading tasks from localStorage:', error);
        tasks = [];
    }
}

function saveTasksToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ============================
// Event Listeners
// ============================

// Add task
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = newTaskInput.value.trim();
    if (!text) {
        // Optional: basic UX improvement – shake or highlight input
        newTaskInput.focus();
        return;
    }
    addTask(text);
    newTaskInput.value = '';
    newTaskInput.focus();
});

// Filter buttons
filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        if (filter === currentFilter) return;

        currentFilter = filter;
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks();
    });
});

// Clear completed
clearCompletedBtn.addEventListener('click', () => {
    const hasCompleted = tasks.some((t) => t.completed);
    if (!hasCompleted) return;

    tasks = tasks.filter((t) => !t.completed);
    saveTasksToStorage();
    renderTasks();
});

// Delegate clicks in task list (checkbox + delete)
taskListEl.addEventListener('click', (e) => {
    const target = e.target;

    // Checkbox toggle
    if (target.classList.contains('task-checkbox')) {
        const id = target.closest('.task-item').dataset.id;
        toggleTaskCompletion(id);
        return;
    }

    // Delete button
    if (target.classList.contains('delete-btn')) {
        const id = target.closest('.task-item').dataset.id;
        deleteTask(id);
    }
});

// ============================
// Core Operations
// ============================

function addTask(text) {
    const newTask = {
        id: Date.now().toString(),
        text,
        completed: false,
        createdAt: Date.now()
    };

    // Add to top of list
    tasks.unshift(newTask);
    saveTasksToStorage();
    renderTasks();
}

function toggleTaskCompletion(id) {
    tasks = tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasksToStorage();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasksToStorage();
    renderTasks();
}

// ============================
// Rendering
// ============================

function renderTasks() {
    // Clear list
    taskListEl.innerHTML = '';

    // Filter tasks based on currentFilter
    let filteredTasks = tasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter((t) => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter((t) => t.completed);
    }

    // If no tasks
    if (!filteredTasks.length) {
        const emptyLi = document.createElement('li');
        emptyLi.textContent = 'No tasks to display.';
        emptyLi.style.opacity = '0.7';
        emptyLi.style.fontSize = '0.85rem';
        taskListEl.appendChild(emptyLi);
    } else {
        // Render tasks
        filteredTasks.forEach((task) => {
            const li = document.createElement('li');
            li.className = 'task-item';
            li.dataset.id = task.id;

            if (task.completed) {
                li.classList.add('completed');
            }

            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                />
                <span class="task-text">${escapeHtml(task.text)}</span>
                <button class="delete-btn" title="Delete task">&times;</button>
            `;

            taskListEl.appendChild(li);
        });
    }

    updateTaskCount();
}

function updateTaskCount() {
    const remaining = tasks.filter((t) => !t.completed).length;
    const label = remaining === 1 ? 'task' : 'tasks';
    taskCountEl.textContent = `${remaining} ${label} remaining`;
}

// Simple HTML escape to prevent XSS if you ever use user input in innerHTML
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
