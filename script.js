class Task {
    constructor(description, id = Date.now()) {
        this.id = id;
        this.description = description;
        this.completed = false;
        this.timestamp = new Date().toLocaleString();
    }

    toggle() {
        this.completed = !this.completed;
    }
}

class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentSort = 'time';
        this.loadTasks();
        this.init();
    }

    init() {
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.taskList = document.getElementById('taskList');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.sortBtns = document.querySelectorAll('.sort-btn');

        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.render();
            });
        });

        this.sortBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentSort = e.target.dataset.sort;
                this.render();
            });
        });

        this.render();
    }

    addTask() {
        const description = this.taskInput.value.trim();
        if (description === '') {
            alert('Please enter a task description!');
            return;
        }

        const task = new Task(description);
        this.tasks.push(task);
        this.taskInput.value = '';
        this.saveTasks();
        this.render();
    }

    deleteTask(id) {
        const taskElement = document.getElementById(`task-${id}`);
        taskElement.classList.add('removing');
        
        setTimeout(() => {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.render();
        }, 300);
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.toggle();
            this.saveTasks();
            this.render();
        }
    }

    editTask(id, newDescription) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.description = newDescription;
            this.saveTasks();
            this.render();
        }
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        if (this.currentFilter === 'completed') {
            filtered = filtered.filter(task => task.completed);
        } else if (this.currentFilter === 'incomplete') {
            filtered = filtered.filter(task => !task.completed);
        }

        if (this.currentSort === 'alpha') {
            filtered.sort((a, b) => a.description.localeCompare(b.description));
        } else {
            filtered.sort((a, b) => b.id - a.id);
        }

        return filtered;
    }

    render() {
        this.taskList.innerHTML = '';
        const tasksToDisplay = this.getFilteredTasks();

        tasksToDisplay.forEach(task => {
            const taskItem = this.createTaskElement(task);
            this.taskList.appendChild(taskItem);
        });
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.id = `task-${task.id}`;

        const taskContent = document.createElement('div');
        taskContent.className = 'task-content';
        taskContent.innerHTML = `
            <div class="task-text">${task.description}</div>
            <div class="task-timestamp">${task.timestamp}</div>
        `;

        taskContent.addEventListener('click', () => this.toggleTask(task.id));

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const completeBtn = document.createElement('button');
        completeBtn.className = 'icon-btn complete-btn';
        completeBtn.innerHTML = task.completed ? '✅' : '☑️';
        completeBtn.title = task.completed ? 'Mark as incomplete' : 'Mark as complete';
        completeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleTask(task.id);
        });

        const editBtn = document.createElement('button');
        editBtn.className = 'icon-btn edit-btn';
        editBtn.innerHTML = '✏️';
        editBtn.title = 'Edit task';
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.startEdit(li, task);
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'icon-btn delete-btn';
        deleteBtn.innerHTML = '❌';
        deleteBtn.title = 'Delete task';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteTask(task.id);
        });

        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(taskContent);
        li.appendChild(actions);

        return li;
    }

    startEdit(taskElement, task) {
        const taskContent = taskElement.querySelector('.task-content');
        const actions = taskElement.querySelector('.task-actions');

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'task-input';
        input.value = task.description;

        const saveBtn = document.createElement('button');
        saveBtn.className = 'icon-btn save-btn';
        saveBtn.innerHTML = '💾';
        saveBtn.title = 'Save';

        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'icon-btn cancel-btn';
        cancelBtn.innerHTML = '↩️';
        cancelBtn.title = 'Cancel';

        const save = () => {
            const newDescription = input.value.trim();
            if (newDescription !== '') {
                this.editTask(task.id, newDescription);
            } else {
                this.render();
            }
        };

        saveBtn.addEventListener('click', save);
        cancelBtn.addEventListener('click', () => this.render());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') save();
        });

        taskContent.innerHTML = '';
        taskContent.appendChild(input);
        input.focus();

        actions.innerHTML = '';
        actions.appendChild(saveBtn);
        actions.appendChild(cancelBtn);
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
            const tasksData = JSON.parse(savedTasks);
            this.tasks = tasksData.map(taskData => {
                const task = new Task(taskData.description, taskData.id);
                task.completed = taskData.completed;
                task.timestamp = taskData.timestamp;
                return task;
            });
        }
    }
}

const taskManager = new TaskManager();
