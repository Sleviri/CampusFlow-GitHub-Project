import { escapeHTML, filterTasks, isOverdue, localDate, makeTask, offsetDate, taskStats } from './task-utils.js';

const STORAGE_KEY = 'campusflow.tasks.v1';
const $ = (selector) => document.querySelector(selector);
let currentFilter = 'all';
let tasks = loadTasks();
let toastTimeout;

function starterTasks() {
  return [
    makeTask({ title: 'Review notes for tomorrow', course: 'Study session', dueDate: localDate(), priority: 'high' }, 'demo-1'),
    makeTask({ title: 'Finish programming exercise', course: 'Computer Science', dueDate: offsetDate(1), priority: 'medium' }, 'demo-2'),
    makeTask({ title: 'Prepare group presentation', course: 'Course project', dueDate: offsetDate(3), priority: 'high' }, 'demo-3'),
    { ...makeTask({ title: 'Set up my study workspace', course: 'Personal', priority: 'low' }, 'demo-4'), completed: true },
  ];
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((t) => t && typeof t.id === 'string' && typeof t.title === 'string' && typeof t.completed === 'boolean');
    }
  } catch (err) { console.warn('Could not load tasks. Starting fresh.', err); }
  return starterTasks();
}

function saveTasks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
  catch (err) { console.warn('Browser storage is unavailable.', err); showToast('Changes could not be saved on this device.'); }
}

function dateLabel(dateString) {
  if (!dateString) return 'No due date';
  if (dateString === localDate()) return 'Today';
  if (dateString === offsetDate(1)) return 'Tomorrow';
  const [year, month, day] = dateString.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', ...(year !== new Date().getFullYear() ? { year: 'numeric' } : {}) }).format(new Date(year, month - 1, day));
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 2500);
}

function taskMarkup(task) {
  const overdue = isOverdue(task);
  return `<article class="task-item ${task.completed ? 'is-done' : ''}" data-id="${escapeHTML(task.id)}">
      <label class="task-check-wrap"><input class="task-check" type="checkbox" data-action="toggle" ${task.completed ? 'checked' : ''} aria-label="Mark ${escapeHTML(task.title)} ${task.completed ? 'incomplete' : 'complete'}" /><span class="fake-check" aria-hidden="true">✓</span></label>
      <div class="task-body"><div class="task-title">${escapeHTML(task.title)}</div><div class="task-meta"><span class="category-pill">${escapeHTML(task.course || 'General')}</span><span class="meta-divider">·</span><span class="due-label ${overdue ? 'overdue' : ''}">${overdue ? 'Overdue · ' : ''}${escapeHTML(dateLabel(task.dueDate))}</span></div></div>
      <span class="priority-pill priority-${escapeHTML(task.priority)}"><span class="priority-dot"></span>${escapeHTML(task.priority)}</span>
      <button type="button" class="delete-btn" data-action="delete" aria-label="Delete ${escapeHTML(task.title)}" title="Delete task">×</button>
    </article>`;
}

function render() {
  const stats = taskStats(tasks);
  $('#stat-total').textContent = stats.total;
  $('#stat-active').textContent = stats.active;
  $('#stat-completed').textContent = stats.completed;
  $('#all-count').textContent = stats.active;
  $('#progress-number').textContent = `${stats.percent}%`;
  $('#progress-ring').style.setProperty('--progress', `${stats.percent}%`);
  $('#progress-done').textContent = stats.completed;
  $('#progress-left').textContent = stats.active;
  const visible = filterTasks(tasks, { filter: currentFilter, query: $('#search').value, sort: $('#sort').value });
  $('#visible-count').textContent = `${visible.length} ${visible.length === 1 ? 'task' : 'tasks'}`;
  $('#task-list').innerHTML = visible.map(taskMarkup).join('');
  $('#empty-state').hidden = visible.length > 0;
  document.querySelectorAll('[data-filter]').forEach((button) => {
    const active = button.dataset.filter === currentFilter;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  const labels = { all: 'Your tasks', today: 'Due today', upcoming: 'Coming up', completed: 'Completed tasks' };
  $('#task-heading').textContent = labels[currentFilter];
}

function openDialog() {
  $('#task-form').reset();
  $('#form-error').hidden = true;
  $('#task-dialog').showModal();
  $('#task-title').focus();
}

function closeDialog() { $('#task-dialog').close(); }

$('#add-task').addEventListener('click', openDialog);
$('#empty-add').addEventListener('click', openDialog);
$('#close-dialog').addEventListener('click', closeDialog);
$('#cancel-dialog').addEventListener('click', closeDialog);
$('#task-dialog').addEventListener('click', (event) => {
  if (event.target === $('#task-dialog')) closeDialog();
});
$('#task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  try {
    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `task-${Date.now()}`;
    const task = makeTask(Object.fromEntries(data), id);
    tasks.unshift(task);
    saveTasks();
    currentFilter = 'all';
    $('#search').value = '';
    render();
    closeDialog();
    showToast('Task added successfully!');
  } catch { $('#form-error').hidden = false; $('#task-title').focus(); }
});
$('#task-list').addEventListener('change', (event) => {
  if (event.target.dataset.action !== 'toggle') return;
  const id = event.target.closest('[data-id]').dataset.id;
  tasks = tasks.map((task) => task.id === id ? { ...task, completed: event.target.checked } : task);
  saveTasks(); render(); showToast(event.target.checked ? 'Nice work! Task completed.' : 'Task moved back to active.');
});
$('#task-list').addEventListener('click', (event) => {
  if (event.target.dataset.action !== 'delete') return;
  const id = event.target.closest('[data-id]').dataset.id;
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks(); render(); showToast('Task removed.');
});
document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => { currentFilter = button.dataset.filter; render(); }));
$('#search').addEventListener('input', render);
$('#sort').addEventListener('change', render);
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'n' || event.altKey || event.ctrlKey || event.metaKey || $('#task-dialog').open) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) || document.activeElement.isContentEditable) return;
  event.preventDefault(); openDialog();
});
render();
