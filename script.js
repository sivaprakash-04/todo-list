// DOM Elements
var todoInput = document.getElementById('todoInput');
var addBtn = document.getElementById('addBtn');
var todoList = document.getElementById('todoList');
var filterBtns = document.getElementsByClassName('filter-btn');
var taskCount = document.getElementById('taskCount');
var clearCompletedBtn = document.getElementById('clearCompleted');

// State
var todos = [];
var currentFilter = 'all';

// Load from localStorage
function loadTodos() {
    var stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
    }
}

// Save to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Initialize
loadTodos();
renderTodos();

// Event Listeners
addBtn.onclick = addTodo;
todoInput.onkeypress = function(e) {
    if (e.key === 'Enter') {
        addTodo();
    }
};

for (var i = 0; i < filterBtns.length; i++) {
    filterBtns[i].onclick = function() {
        for (var j = 0; j < filterBtns.length; j++) {
            filterBtns[j].classList.remove('active');
        }
        this.classList.add('active');
        currentFilter = this.getAttribute('data-filter');
        renderTodos();
    };
}

clearCompletedBtn.onclick = clearCompleted;

// Add new todo
function addTodo() {
    var text = todoInput.value.trim();
    
    if (text === '') {
        todoInput.style.borderColor = '#ff4757';
        setTimeout(function() {
            todoInput.style.borderColor = '#e0e0e0';
        }, 1000);
        return;
    }
    
    var todo = {
        id: Date.now(),
        text: text,
        completed: false
    };
    
    todos.unshift(todo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
}

// Toggle todo completion
function toggleTodo(id) {
    for (var i = 0; i < todos.length; i++) {
        if (todos[i].id === id) {
            todos[i].completed = !todos[i].completed;
            break;
        }
    }
    saveTodos();
    renderTodos();
}

// Delete todo
function deleteTodo(id) {
    var newTodos = [];
    for (var i = 0; i < todos.length; i++) {
        if (todos[i].id !== id) {
            newTodos.push(todos[i]);
        }
    }
    todos = newTodos;
    saveTodos();
    renderTodos();
}

// Clear completed todos
function clearCompleted() {
    var newTodos = [];
    for (var i = 0; i < todos.length; i++) {
        if (!todos[i].completed) {
            newTodos.push(todos[i]);
        }
    }
    todos = newTodos;
    saveTodos();
    renderTodos();
}

// Get filtered todos
function getFilteredTodos() {
    var filtered = [];
    for (var i = 0; i < todos.length; i++) {
        if (currentFilter === 'all') {
            filtered.push(todos[i]);
        } else if (currentFilter === 'active' && !todos[i].completed) {
            filtered.push(todos[i]);
        } else if (currentFilter === 'completed' && todos[i].completed) {
            filtered.push(todos[i]);
        }
    }
    return filtered;
}

// Render todos to DOM
function renderTodos() {
    var filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        var message = '';
        if (currentFilter === 'all') {
            message = 'No tasks yet. Add one above!';
        } else if (currentFilter === 'active') {
            message = 'No active tasks!';
        } else {
            message = 'No completed tasks yet!';
        }
        
        todoList.innerHTML = '<div class="empty-state">' +
            '<div class="empty-state-icon">📝</div>' +
            '<div class="empty-state-text">' + message + '</div>' +
            '</div>';
    } else {
        var html = '';
        for (var i = 0; i < filteredTodos.length; i++) {
            var todo = filteredTodos[i];
            var completedClass = todo.completed ? 'completed' : '';
            var checkedClass = todo.completed ? 'checked' : '';
            
            html += '<li class="todo-item ' + completedClass + '" data-id="' + todo.id + '">' +
                '<div class="todo-checkbox ' + checkedClass + '" onclick="toggleTodo(' + todo.id + ')"></div>' +
                '<span class="todo-text">' + escapeHtml(todo.text) + '</span>' +
                '<button class="delete-btn" onclick="deleteTodo(' + todo.id + ')">×</button>' +
                '</li>';
        }
        todoList.innerHTML = html;
    }
    
    updateTaskCount();
}

// Update task count
function updateTaskCount() {
    var activeCount = 0;
    for (var i = 0; i < todos.length; i++) {
        if (!todos[i].completed) {
            activeCount++;
        }
    }
    taskCount.textContent = activeCount + ' of ' + todos.length + ' tasks remaining';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
