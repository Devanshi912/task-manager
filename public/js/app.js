document.addEventListener('DOMContentLoaded', () => {
    const taskList = document.getElementById('task-list');
    const taskForm = document.getElementById('task-form');
    const taskModal = document.getElementById('task-modal');
    const addTaskBtn = document.getElementById('add-task-btn');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const viewTitle = document.getElementById('view-title');
    const taskCount = document.getElementById('task-count');
    const searchInput = document.getElementById('search-input');
    const navItems = document.querySelectorAll('nav ul li');
    const categoryItems = document.querySelectorAll('#category-list li');

    let allTasks = [];
    let currentFilter = 'all';
    let currentCategory = null;

    // Fetch and display tasks
    const fetchTasks = async () => {
        try {
            const response = await fetch('/api/tasks');
            allTasks = await response.json();
            renderTasks();
        } catch (error) {
            console.error('Error fetching tasks:', error);
            showError('Failed to load tasks');
        }
    };

    const renderTasks = () => {
        let filteredTasks = allTasks;

        // Apply completion filter
        if (currentFilter === 'pending') {
            filteredTasks = allTasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = allTasks.filter(t => t.completed);
        }

        // Apply category filter
        if (currentCategory) {
            filteredTasks = filteredTasks.filter(t => t.category === currentCategory);
        }

        // Apply search filter
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm) {
            filteredTasks = filteredTasks.filter(t => 
                t.title.toLowerCase().includes(searchTerm) || 
                t.description.toLowerCase().includes(searchTerm)
            );
        }

        taskList.innerHTML = '';
        
        if (filteredTasks.length === 0) {
            taskList.innerHTML = `<div class="empty-state">No tasks found.</div>`;
        } else {
            filteredTasks.forEach(task => {
                const card = document.createElement('div');
                card.className = `task-card ${task.completed ? 'completed' : ''}`;
                card.innerHTML = `
                    <span class="category-badge">${task.category || 'General'}</span>
                    <h3 class="task-title">${task.title}</h3>
                    <p class="task-desc">${task.description || 'No description'}</p>
                    <div class="task-footer">
                        <div class="due-date">
                            <i class="far fa-calendar-alt"></i>
                            <span>${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</span>
                        </div>
                        <div class="task-actions">
                            ${!task.completed ? `
                                <button class="action-btn btn-complete" onclick="completeTask('${task._id}')" title="Mark as Complete">
                                    <i class="fas fa-check-circle"></i>
                                </button>
                            ` : ''}
                            <button class="action-btn btn-edit" onclick="editTask('${task._id}')" title="Edit Task">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn btn-delete" onclick="deleteTask('${task._id}')" title="Delete Task">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
                taskList.appendChild(card);
            });
        }

        updateStats(filteredTasks.length);
    };

    const updateStats = (count) => {
        const pendingCount = allTasks.filter(t => !t.completed).length;
        taskCount.textContent = `You have ${pendingCount} pending tasks`;
    };

    // Create or Update Task
    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const taskId = document.getElementById('task-id').value;
        const taskData = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            dueDate: document.getElementById('dueDate').value,
            category: document.getElementById('category').value
        };

        try {
            let response;
            if (taskId) {
                // Update
                response = await fetch(`/api/tasks/${taskId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(taskData)
                });
            } else {
                // Create
                response = await fetch('/api/tasks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(taskData)
                });
            }

            if (response.ok) {
                closeModal();
                fetchTasks();
            } else {
                const err = await response.json();
                alert(err.message || 'Something went wrong');
            }
        } catch (error) {
            console.error('Error saving task:', error);
        }
    });

    // Global action functions (exposed to window for onclick)
    window.completeTask = async (id) => {
        try {
            const response = await fetch(`/api/tasks/${id}/complete`, {
                method: 'PATCH'
            });
            if (response.ok) fetchTasks();
            else {
                const err = await response.json();
                alert(err.message);
            }
        } catch (error) {
            console.error('Error completing task:', error);
        }
    };

    window.deleteTask = async (id) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            const response = await fetch(`/api/tasks/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) fetchTasks();
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    };

    window.editTask = (id) => {
        const task = allTasks.find(t => t._id === id);
        if (!task) return;

        document.getElementById('modal-title').textContent = 'Edit Task';
        document.getElementById('task-id').value = task._id;
        document.getElementById('title').value = task.title;
        document.getElementById('description').value = task.description;
        document.getElementById('category').value = task.category || 'General';
        
        if (task.dueDate) {
            document.getElementById('dueDate').value = new Date(task.dueDate).toISOString().split('T')[0];
        }

        taskModal.style.display = 'block';
    };

    // UI Interactions
    addTaskBtn.onclick = () => {
        taskForm.reset();
        document.getElementById('task-id').value = '';
        document.getElementById('modal-title').textContent = 'Create New Task';
        taskModal.style.display = 'block';
    };

    const closeModal = () => {
        taskModal.style.display = 'none';
    };

    closeModalBtns.forEach(btn => btn.onclick = closeModal);

    window.onclick = (event) => {
        if (event.target == taskModal) closeModal();
    };

    // Filtering logic
    navItems.forEach(item => {
        item.onclick = () => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentFilter = item.getAttribute('data-filter');
            currentCategory = null; // Clear category filter when switching main views
            viewTitle.textContent = item.textContent.trim();
            renderTasks();
        };
    });

    categoryItems.forEach(item => {
        item.onclick = () => {
            currentCategory = item.getAttribute('data-category');
            viewTitle.textContent = `${currentCategory} Tasks`;
            renderTasks();
        };
    });

    searchInput.oninput = renderTasks;

    // Initial load
    fetchTasks();
});

const showError = (msg) => {
    const taskList = document.getElementById('task-list');
    taskList.innerHTML = `<div class="error-msg">${msg}</div>`;
};
