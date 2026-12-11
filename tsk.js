const API_URL = "https://dummyjson.com/products";
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
async function loadTasks() {
    try {        const response = await fetch(`${API_URL}?_limit=10`);
        if (!response.ok) throw new Error('Network response was not ok');
        
        const tasks = await response.json();
        taskList.innerHTML = ''; 
        if (tasks.length === 0) {
            taskList.innerHTML = '<li class="loading">No tasks found. Add one above!</li>';
            return;
        }

        tasks.forEach(task => renderTask(task));
    } catch (error) {
        console.error('Failed to load tasks:', error);
        taskList.innerHTML = '<li class="loading">Failed to load tasks. Please refresh.</li>';
    }
}
function renderTask(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <span class="task-title">${escapeHtml(task.title)}</span>
        <button class="delete-btn" title="Delete task">&times;</button>
    `;
    const checkbox = li.querySelector('.task-checkbox');
    const deleteBtn = li.querySelector('.delete-btn');

    checkbox.addEventListener('change', () => toggleTask(task.id, checkbox.checked, li));
    deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

    taskList.appendChild(li);
}
async function addTask(title) {
    const tempId = Date.now();
    const newTask = { id: tempId, title: title, completed: false };
    renderTask(newTask);

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: title, completed: false, userId: 1 })
        });
        
        if (!response.ok) throw new Error('Failed to create task');
        
        const createdTask = await response.json();
        const li = taskList.querySelector(`[data-id="${tempId}"]`);
        if (li) li.dataset.id = createdTask.id;

    } catch (error) {
        console.error('Error adding task:', error);
        const li = taskList.querySelector(`[data-id="${tempId}"]`);
        if (li) li.remove();
        alert('Could not save the task. Please try again.');
    }
}
async function toggleTask(id, isCompleted, liElement) {
    liElement.classList.toggle('completed', isCompleted);

    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: isCompleted })
        });
    } catch (error) {
        console.error('Error updating task:', error);
        liElement.classList.toggle('completed', !isCompleted);
        const checkbox = liElement.querySelector('.task-checkbox');
        checkbox.checked = !isCompleted;
    }
}
async function deleteTask(id, liElement) {
    liElement.remove();

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    } catch (error) {
        console.error('Error deleting task:', error);
        loadTasks();
        alert('Could not delete the task. List refreshed.');
    }
}
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = taskInput.value.trim();
    if (!title) return;
    
    addTask(title);
    taskInput.value = '';
});
document.addEventListener('DOMContentLoaded', loadTasks);