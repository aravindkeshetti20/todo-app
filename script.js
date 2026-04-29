document.addEventListener('DOMContentLoaded', () => {
    // Select DOM elements
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const itemsLeftElement = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Initial render
    renderTodos();

    // Event Listeners
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set filter and re-render
            currentFilter = btn.getAttribute('data-filter');
            renderTodos();
        });
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Functions
    function addTodo() {
        const text = todoInput.value.trim();
        if (text !== '') {
            const newTodo = {
                id: Date.now().toString(),
                text: text,
                completed: false,
                timestamp: new Date().toLocaleString()
            };
            todos.push(newTodo);
            saveTodos();
            todoInput.value = '';
            todoInput.focus();
            renderTodos();
        }
    }

    function toggleTodo(id) {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id) {
        const element = document.querySelector(`[data-id="${id}"]`);
        if (element) {
            // Add animation class before removing
            element.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            }, 300);
        } else {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }
    }

    function clearCompleted() {
        const completedItems = document.querySelectorAll('.todo-item.completed');
        
        // Animate removal
        completedItems.forEach(item => {
            item.style.animation = 'slideOut 0.3s ease forwards';
        });

        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function renderTodos() {
        todoList.innerHTML = '';

        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(todo => !todo.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(todo => todo.completed);
        }

        if (filteredTodos.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <p>No tasks found.</p>
                </div>
            `;
        } else {
            filteredTodos.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.setAttribute('data-id', todo.id);

                li.innerHTML = `
                    <label class="checkbox-wrapper">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                    <div class="todo-content">
                        <span class="todo-text">${escapeHTML(todo.text)}</span>
                        ${todo.timestamp ? `<span class="todo-time">${escapeHTML(todo.timestamp)}</span>` : ''}
                    </div>
                    <button class="delete-btn" aria-label="Delete task">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                `;

                // Add event listeners to newly created elements
                const checkbox = li.querySelector('input[type="checkbox"]');
                checkbox.addEventListener('change', () => toggleTodo(todo.id));

                const deleteBtn = li.querySelector('.delete-btn');
                deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

                todoList.appendChild(li);
            });
        }

        updateStats();
    }

    function updateStats() {
        const totalCount = todos.length;
        const activeCount = todos.filter(todo => !todo.completed).length;
        const completedCount = totalCount - activeCount;

        document.querySelector('[data-filter="all"]').innerHTML = `All <span class="count">${totalCount}</span>`;
        document.querySelector('[data-filter="active"]').innerHTML = `Active <span class="count">${activeCount}</span>`;
        document.querySelector('[data-filter="completed"]').innerHTML = `Completed <span class="count">${completedCount}</span>`;

        itemsLeftElement.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        // Show/hide clear completed button based on completed items
        const hasCompleted = todos.some(todo => todo.completed);
        clearCompletedBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
    }

    // Utility to prevent XSS
    function escapeHTML(str) {
        if (!str) return '';
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
