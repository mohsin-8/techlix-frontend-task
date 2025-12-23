let currentEditElement = null;
const editModal = new bootstrap.Modal(document.getElementById('editModal'));

document.addEventListener('DOMContentLoaded', () => {
    loadData();

    const lists = [document.getElementById('personalList'), document.getElementById('professionalList')];
    lists.forEach(list => {
        new Sortable(list, {
            animation: 150,
            ghostClass: 'sortable-ghost',
            handle: '.drag-handle',
            onEnd: saveData
        });
    });

    document.getElementById('addBtn').addEventListener('click', addTask);
    document.getElementById('saveModalBtn').addEventListener('click', saveModalChanges);
});

function createTaskElement(text, date, isCompleted = false) {
    const li = document.createElement('li');
    li.className = `task-item ${isCompleted ? 'completed' : ''}`;
    li.dataset.date = date || "";

    const checkIcon = isCompleted ? 'bi-check-circle-fill' : 'bi-circle';

    li.innerHTML = `
        <i class="bi bi-grip-vertical drag-handle me-2 text-muted"></i>
        <i class="bi ${checkIcon} check-icon" onclick="toggleComplete(this)"></i>
        <div class="task-content flex-grow-1 mx-3" onclick="openEditModal(this)">
            <span class="task-text">${text}</span>
            <small class="due-date-badge d-block text-muted">${date ? 'Due: ' + date : ''}</small>
        </div>
        <i class="bi bi-trash3 delete-btn" onclick="deleteTask(this)"></i>
    `;
    return li;
};

function addTask() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    if (text === "") return;

    const activeTab = document.querySelector('.nav-link.active').id;
    const listId = activeTab === 'personal-tab' ? 'personalList' : 'professionalList';
    const list = document.getElementById(listId);

    const li = createTaskElement(text, "");
    list.appendChild(li);
    input.value = "";
    saveData();
};

function openEditModal(contentElement) {
    currentEditElement = contentElement;
    const currentText = contentElement.querySelector('.task-text').innerText;
    const currentDate = contentElement.parentElement.dataset.date;

    document.getElementById('modalInput').value = currentText;
    document.getElementById('modalDate').value = currentDate;
    editModal.show();
};

function saveModalChanges() {
    const newText = document.getElementById('modalInput').value;
    const newDate = document.getElementById('modalDate').value;

    if (currentEditElement) {
        const parentLi = currentEditElement.parentElement;
        currentEditElement.querySelector('.task-text').innerText = newText;
        parentLi.dataset.date = newDate;
        currentEditElement.querySelector('.due-date-badge').innerText = newDate ? `Due: ${newDate}` : '';

        editModal.hide();
        sortTasksByDate(parentLi.parentElement);
        saveData();
    }
};

function toggleComplete(el) {
    const item = el.parentElement;
    item.classList.toggle('completed');
    el.classList.toggle('bi-circle');
    el.classList.toggle('bi-check-circle-fill');
    saveData();
};

function deleteTask(el) {
    const item = el.parentElement;
    item.classList.add('fade-out');
    setTimeout(() => {
        item.remove();
        saveData();
    }, 400);
};

function clearCompleted() {
    const activePane = document.querySelector('.tab-pane.active');
    const completedTasks = activePane.querySelectorAll('.task-item.completed');
    completedTasks.forEach(task => task.classList.add('fade-out'));
    setTimeout(() => {
        completedTasks.forEach(task => task.remove());
        saveData();
    }, 400);
};

function sortTasksByDate(listElement) {
    const tasks = Array.from(listElement.children);
    tasks.sort((a, b) => {
        const dateA = a.dataset.date || '9999-12-31';
        const dateB = b.dataset.date || '9999-12-31';
        return dateA.localeCompare(dateB);
    });
    tasks.forEach(task => listElement.appendChild(task));
};

function saveData() {
    const data = {
        personal: getTasksFromList('personalList'),
        professional: getTasksFromList('professionalList')
    };
    localStorage.setItem('todoAppData', JSON.stringify(data));
};

function getTasksFromList(listId) {
    const list = document.getElementById(listId);
    return Array.from(list.children).map(li => ({
        text: li.querySelector('.task-text').innerText,
        date: li.dataset.date,
        completed: li.classList.contains('completed')
    }));
};

function loadData() {
    const saved = localStorage.getItem('todoAppData');
    if (!saved) return;

    const data = JSON.parse(saved);

    data.personal.forEach(task => {
        const li = createTaskElement(task.text, task.date, task.completed);
        document.getElementById('personalList').appendChild(li);
    });

    data.professional.forEach(task => {
        const li = createTaskElement(task.text, task.date, task.completed);
        document.getElementById('professionalList').appendChild(li);
    });
};