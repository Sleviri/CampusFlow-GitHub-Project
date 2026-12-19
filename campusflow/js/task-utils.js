/** Pure task helpers, kept separate from the UI so they are easy to test. */
export const PRIORITIES = ['high', 'medium', 'low'];

export function localDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function offsetDate(days, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return localDate(date);
}

export function makeTask({ title, course = '', dueDate = '', priority = 'medium' }, id = `task-${Date.now()}`) {
  const cleaned = String(title ?? '').trim();
  if (!cleaned) throw new Error('Task title is required.');
  return {
    id,
    title: cleaned.slice(0, 100),
    course: String(course ?? '').trim().slice(0, 40),
    dueDate: /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? dueDate : '',
    priority: PRIORITIES.includes(priority) ? priority : 'medium',
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

export function isOverdue(task, today = localDate()) {
  return Boolean(!task.completed && task.dueDate && task.dueDate < today);
}

export function taskStats(tasks) {
  const completed = tasks.filter((task) => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed, percent: tasks.length ? Math.round((completed / tasks.length) * 100) : 0 };
}

export function filterTasks(tasks, { filter = 'all', query = '', sort = 'due', today = localDate() } = {}) {
  const q = String(query).trim().toLocaleLowerCase();
  const filtered = tasks.filter((task) => {
    if (filter === 'today' && (task.completed || !task.dueDate || task.dueDate > today)) return false;
    if (filter === 'upcoming' && (task.completed || !task.dueDate || task.dueDate <= today)) return false;
    if (filter === 'completed' && !task.completed) return false;
    if (q && !`${task.title} ${task.course}`.toLocaleLowerCase().includes(q)) return false;
    return true;
  });
  const priorityRank = (task) => PRIORITIES.indexOf(task.priority);
  return filtered.sort((a, b) => {
    if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
    if (sort === 'priority') return priorityRank(a) - priorityRank(b) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
    if (sort === 'newest') return b.createdAt.localeCompare(a.createdAt);
    return (a.dueDate || '9999').localeCompare(b.dueDate || '9999') || priorityRank(a) - priorityRank(b);
  });
}

/** Escaping before inserting user-created text into HTML prevents markup injection. */
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
