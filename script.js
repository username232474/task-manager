class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.searchTerm = '';
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTasks();
        this.updateStats();
    }

    bindEvents() {
        document.getElementById('add-task').addEventListener('click', () => this.addTask());
        document.getElementById('task-title').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.renderTasks();
        });
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });
    }

    addTask() {
        const titleInput = document.getElementById('task-title');
        const dueDateInput = document.getElementById('task-due-date');
        const categorySelect = document.getElementById('task-category');
        const prioritySelect = document.getElementById('task-priority');
        
        const title = titleInput.value.trim();
        if (!title) return;

        const task = {
            id: Date.now(),
            title,
            dueDate: dueDateInput.value,
            category: categorySelect.value,
            priority: prioritySelect.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        
        titleInput.value = '';
        dueDateInput.value = '';
        categorySelect.value = 'work';
        prioritySelect.value = 'low';
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.renderTasks();
    }

    getFilteredTasks() {
        let filtered = this.tasks;
        
        // Filter by completion status
        switch (this.currentFilter) {
            case 'completed':
                filtered = filtered.filter(t => t.completed);
                break;
            case 'pending':
                filtered = filtered.filter(t => !t.completed);
                break;
        }
        
        // Filter by search term
        if (this.searchTerm) {
            filtered = filtered.filter(t => 
                t.title.toLowerCase().includes(this.searchTerm) ||
                t.category.toLowerCase().includes(this.searchTerm)
            );
        }
        
        return filtered;
    }

    isOverdue(dueDate) {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date().setHours(0, 0, 0, 0);
    }

    formatDueDate(dueDate) {
        if (!dueDate) return '';
        const date = new Date(dueDate);
        const today = new Date();
        const diffTime = date - today.setHours(0, 0, 0, 0);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Due today';
        if (diffDays === 1) return 'Due tomorrow';
        if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)} days`;
        return `Due in ${diffDays} days`;
    }

    renderTasks() {
        const taskList = document.getElementById('task-list');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '<div style="text-align: center; color: #666; padding: 40px;">No tasks found</div>';
            return;
        }

        taskList.innerHTML = filteredTasks.map(task => {
            const dueDateText = this.formatDueDate(task.dueDate);
            const isOverdue = this.isOverdue(task.dueDate);
            
            return `
                <div class="task-item ${task.completed ? 'completed' : ''}">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                           onchange="taskManager.toggleTask(${task.id})">
                    <div class="task-content">
                        <div class="task-title">${task.title}</div>
                        <div>
                            <span class="task-category category-${task.category}">${task.category.toUpperCase()}</span>
                            <span class="task-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
                            ${dueDateText ? `<span class="task-due-date ${isOverdue ? 'overdue' : ''}">${dueDateText}</span>` : ''}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="delete-btn" onclick="taskManager.deleteTask(${task.id})">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        
        document.getElementById('total-tasks').textContent = `${total} Tasks`;
        document.getElementById('completed-tasks').textContent = `${completed} Completed`;
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
}

// Initialize the task manager
const taskManager = new TaskManager();