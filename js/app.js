'use strict';
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const taskTemplate = document.getElementById('taskTemplate');
const emptyMessage = document.getElementById('emptyMessage');
const formMessage = document.getElementById('formMessage');
const taskCounter = document.getElementById('taskCounter');

const STORAGE_KEY = 'proyecto13_todo_tasks';
let tasks = [];


function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    tasks = savedTasks ? JSON.parse(savedTasks) : [];
    if (!Array.isArray(tasks)) tasks = [];
  } catch (error) {
    tasks = [];
    console.error('No se pudieron cargar las tareas:', error);
  }
  renderTasks();
}


function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


function createTaskId() {
  return Date.now().toString() + '-' + Math.random().toString(16).slice(2, 8);
}


function renderTasks() {
  taskList.innerHTML = '';
  const fragment = document.createDocumentFragment();

  tasks.forEach((task) => {
    const clone = taskTemplate.content.cloneNode(true);
    const card = clone.querySelector('.task-card');
    const text = clone.querySelector('.task-text');
    const date = clone.querySelector('.task-date');
    const toggleButton = clone.querySelector('.toggle-button');
    const toggleIcon = clone.querySelector('.toggle-icon');
    const deleteButton = clone.querySelector('.delete-button');

    card.dataset.id = task.id;
    text.textContent = task.text;
    date.textContent = new Date(task.id.split('-')[0] * 1).toLocaleString('es-MX');

    if (task.state) {
      card.classList.add('completed');
      toggleIcon.textContent = '↶';
      toggleButton.setAttribute('aria-label', 'Deshacer tarea completada');
    } else {
      toggleIcon.textContent = '✓';
      toggleButton.setAttribute('aria-label', 'Marcar tarea como completada');
    }

    fragment.appendChild(clone);
  });

  taskList.appendChild(fragment);
  emptyMessage.hidden = tasks.length !== 0;
  const pending = tasks.filter(task => !task.state).length;
  taskCounter.textContent = `${tasks.length} ${tasks.length === 1 ? 'tarea' : 'tareas'} · ${pending} pendientes`;
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (text === '') {
    formMessage.textContent = 'Escribe una tarea válida; no puede estar vacía.';
    taskInput.focus();
    return;
  }

  formMessage.textContent = '';
  const task = {
    id: createTaskId(),
    text: text,
    state: false
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});


taskList.addEventListener('click', (event) => {
  const card = event.target.closest('.task-card');
  if (!card) return;

  const taskId = card.dataset.id;

  if (event.target.closest('.toggle-button')) {
    const task = tasks.find(item => item.id === taskId);
    if (!task) return;
    task.state = !task.state;
    saveTasks();
    renderTasks();
  }

  if (event.target.closest('.delete-button')) {
    tasks = tasks.filter(item => item.id !== taskId);
    saveTasks();
    renderTasks();
  }
});

taskInput.addEventListener('input', () => {
  if (taskInput.value.trim() !== '') formMessage.textContent = '';
});


loadTasks();
