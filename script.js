// State
let todos = JSON.parse(localStorage.getItem('premium_todos')) || [];
let currentFilter = 'all';

// DOM Elements
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const itemsLeftCounter = document.getElementById('items-left');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');
const greetingEl = document.getElementById('greeting');

// Initialize
function init() {
    setGreeting();
    renderTodos();
    setupEventListeners();
}

// Set time-based greeting
function setGreeting() {
    const hour = new Date().getHours();
    let text = 'Morning';
    if (hour >= 12 && hour < 17) text = 'Afternoon';
    else if (hour >= 17) text = 'Evening';
    greetingEl.textContent = text;
}

// Event Listeners setup
function setupEventListeners() {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        addTodo();
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active styling
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set filter & re-render
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Event delegation for list items
    todoList.addEventListener('click', (e) => {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = item.dataset.id;
        
        // Handle Delete
        if (e.target.closest('.delete-btn')) {
            deleteTodo(id, item);
            return;
        }

        // Handle Checkbox/Toggle
        if (e.target.closest('.checkbox-wrapper') || e.target.tagName === 'INPUT') {
            toggleTodo(id);
        }
    });
}

// Add new Todo
function addTodo() {
    const text = input.value.trim();
    if (!text) return;

    const newTodo = {
        id: Date.now().toString(),
        text,
        completed: false
    };

    todos.push(newTodo);
    saveTodos();
    
    // Automatically switch to 'all' or 'active' view if adding a task doesn't show it immediately
    if (currentFilter === 'completed') {
        document.querySelector('[data-filter="all"]').click();
    } else {
        renderTodos();
    }
    
    input.value = '';
}

// Toggle Todo completion
function toggleTodo(id) {
    todos = todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    renderTodos();
}

// Delete Todo
function deleteTodo(id, element) {
    // Add deleting animation class
    element.classList.add('deleting');
    
    // Wait for animation to finish before actually removing
    setTimeout(() => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }, 300);
}

// Clear Completed
function clearCompleted() {
    const hasCompleted = todos.some(t => t.completed);
    if (!hasCompleted) return;

    // Apply delete animation to completed items visually first
    const completedElements = document.querySelectorAll('.todo-item.completed');
    completedElements.forEach(el => el.classList.add('deleting'));

    setTimeout(() => {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
    }, 300);
}

// Empty State HTML generator
function getEmptyStateHTML() {
    let message = "No tasks yet. Add one above!";
    if (currentFilter === 'active') message = "Hooray, no active tasks!";
    if (currentFilter === 'completed') message = "No completed tasks yet.";

    return `
        <li class="empty-state">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <p>${message}</p>
        </li>
    `;
}

// Render the list
function renderTodos() {
    // Filter the todos
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }

    // Render HTML
    if (filteredTodos.length === 0) {
        todoList.innerHTML = getEmptyStateHTML();
    } else {
        todoList.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <label class="checkbox-wrapper" aria-label="Toggle task completion">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''} tabindex="-1">
                    <span class="checkmark"></span>
                </label>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete task">
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                </button>
            </li>
        `).join('');
    }

    updateItemsLeft();
}

// Update Footer count
function updateItemsLeft() {
    const activeCount = todos.filter(t => !t.completed).length;
    itemsLeftCounter.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    
    // Toggle Clear Completed button visibility functionally
    clearCompletedBtn.style.opacity = todos.some(t => t.completed) ? '1' : '0.5';
    clearCompletedBtn.style.pointerEvents = todos.some(t => t.completed) ? 'auto' : 'none';
}

// Save to LocalStorage
function saveTodos() {
    localStorage.setItem('premium_todos', JSON.stringify(todos));
}

// Utils
function escapeHTML(str) {
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

// Boot up
document.addEventListener('DOMContentLoaded', init);
