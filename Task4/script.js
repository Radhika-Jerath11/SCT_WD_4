
    let tasks = [];
    let currentFilter = 'all';
    let currentSort = 'priority';
    let searchTerm = '';

    document.addEventListener('DOMContentLoaded', () => {
        renderTasks();
        updateAnalytics();
    });

    function addTask() {
        const text = document.getElementById('taskInput').value.trim();
        const date = document.getElementById('taskDate').value;
        const time = document.getElementById('taskTime').value;
        const priority = document.getElementById('taskPriority').value;

        if (!text) return;

        tasks.push({
            id: Date.now(),
            text,
            date,
            time,
            priority,
            completed: false,
            created: new Date()
        });

        document.getElementById('taskInput').value = '';
        document.getElementById('taskDate').value = '';
        document.getElementById('taskTime').value = '';
        document.getElementById('taskPriority').value = 'medium';

        renderTasks();
        updateAnalytics();
    }

    function renderTasks() {
        const taskList = document.getElementById('tasksList');
        taskList.innerHTML = '';

        let filteredTasks = tasks.filter(task => {
            if (currentFilter === 'pending') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            if (currentFilter === 'today') return task.date === new Date().toISOString().split('T')[0];
            if (currentFilter === 'overdue') return task.date && new Date(task.date) < new Date() && !task.completed;
            if (currentFilter === 'high') return task.priority === 'high';
            return true;
        });

        if (searchTerm) {
            filteredTasks = filteredTasks.filter(task =>
                task.text.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (currentSort === 'priority') {
            const priorityRank = { high: 3, medium: 2, low: 1 };
            filteredTasks.sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority]);
        } else if (currentSort === 'date') {
            filteredTasks.sort((a, b) => new Date(a.date) - new Date(b.date));
        } else if (currentSort === 'created') {
            filteredTasks.sort((a, b) => a.created - b.created);
        } else if (currentSort === 'alphabetical') {
            filteredTasks.sort((a, b) => a.text.localeCompare(b.text));
        }

        if (!filteredTasks.length) {
            taskList.innerHTML = `<div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <h3>No tasks found</h3>
                <p>Create a new task or adjust your filters</p>
            </div>`;
            return;
        }

        filteredTasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.innerHTML = `
                <div class="priority-indicator priority-${task.priority}"></div>
                <div class="task-main">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})"></div>
                    <div class="task-content">
                        <div class="task-text">${task.text}</div>
                        <div class="task-meta">
                            ${task.date ? `<span class="task-meta-item">📅 ${task.date}</span>` : ''}
                            ${task.time ? `<span class="task-meta-item">⏰ ${task.time}</span>` : ''}
                            <span class="task-meta-item">⚡ ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
                        </div>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" onclick="editTask(${task.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            `;
            taskList.appendChild(taskItem);
        });
    }

    function toggleTask(id) {
        tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
        renderTasks();
        updateAnalytics();
    }

    function deleteTask(id) {

        const confirmation = confirm("Are you sure you want to delete this task?");
        if (!confirmation) return;
        tasks = tasks.filter(task => task.id !== id);
        renderTasks();
        updateAnalytics();
    }

    function editTask(id) {
        const task = tasks.find(t => t.id === id);
        const newText = prompt('Edit Task:', task.text);
        if (newText !== null) {
            task.text = newText;
            renderTasks();
        }
    }

    function setFilter(filter) {
        currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = [...document.querySelectorAll('.filter-btn')].find(btn => btn.textContent.toLowerCase().includes(filter));
        if (activeBtn) activeBtn.classList.add('active');
        renderTasks();
    }

    function handleSortChange() {
        currentSort = document.getElementById('sortDropdown').value;
        renderTasks();
    }

    function handleSearch() {
        searchTerm = document.getElementById('searchInput').value.trim();
        renderTasks();
    }

    function updateAnalytics() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const rate = total ? Math.round((completed / total) * 100) : 0;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
        document.getElementById('completionRate').textContent = `${rate}%`;
        document.getElementById('progressFill').style.width = `${rate}%`;

        document.getElementById('allCount').textContent = total;
        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('completedCount').textContent = completed;
        document.getElementById('todayCount').textContent = tasks.filter(t => t.date === new Date().toISOString().split('T')[0]).length;
        document.getElementById('overdueCount').textContent = tasks.filter(t => t.date && new Date(t.date) < new Date() && !t.completed).length;
        document.getElementById('highCount').textContent = tasks.filter(t => t.priority === 'high').length;
    }
