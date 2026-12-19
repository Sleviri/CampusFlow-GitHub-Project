import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHTML, filterTasks, isOverdue, localDate, makeTask, offsetDate, taskStats } from '../js/task-utils.js';
const base = [
  { ...makeTask({ title: 'Calculus quiz', course: 'Math', dueDate: '2026-12-19', priority: 'high' }, '1'), createdAt: '2026-12-18T12:00:00Z' },
  { ...makeTask({ title: 'History notes', course: 'Humanities', dueDate: '2026-12-22', priority: 'low' }, '2'), createdAt: '2026-12-19T12:00:00Z' },
  { ...makeTask({ title: 'Programming lab', course: 'Comp Sci', priority: 'medium' }, '3'), completed: true },
];
test('makeTask validates names and normalizes fields', () => {
  assert.throws(() => makeTask({ title: '   ' }), /required/);
  assert.equal(makeTask({ title: '  Research  ', priority: 'unknown' }).title, 'Research');
  assert.equal(makeTask({ title: 'Research', priority: 'unknown' }).priority, 'medium');
});
test('taskStats calculates counts and completion percentage', () => {
  assert.deepEqual(taskStats(base), { total: 3, completed: 1, active: 2, percent: 33 });
  assert.deepEqual(taskStats([]), { total: 0, completed: 0, active: 0, percent: 0 });
});
test('filters today, upcoming and completed', () => {
  const today = '2026-12-19';
  assert.deepEqual(filterTasks(base, { filter: 'today', today }).map(t => t.id), ['1']);
  assert.deepEqual(filterTasks(base, { filter: 'upcoming', today }).map(t => t.id), ['2']);
  assert.deepEqual(filterTasks(base, { filter: 'completed', today }).map(t => t.id), ['3']);
});
test('search matches task title or course without case sensitivity', () => {
  assert.deepEqual(filterTasks(base, { query: 'CALCULUS' }).map(t => t.id), ['1']);
  assert.deepEqual(filterTasks(base, { query: 'humanities' }).map(t => t.id), ['2']);
});
test('priority sort puts high before low and completed last', () => {
  assert.deepEqual(filterTasks(base, { sort: 'priority' }).map(t => t.id), ['1','2','3']);
});
test('identifies past-due tasks but not completed tasks', () => {
  assert.equal(isOverdue(base[0], '2026-12-20'), true);
  assert.equal(isOverdue(base[0], '2026-12-19'), false);
  assert.equal(isOverdue(base[2], '2026-12-20'), false);
});
test('escapes untrusted task text before rendering HTML', () => {
  assert.equal(escapeHTML('<script>"&</script>'), '&lt;script&gt;&quot;&amp;&lt;/script&gt;');
});
test('local date helpers are deterministic', () => {
  assert.equal(localDate(new Date(2026, 11, 19)), '2026-12-19');
  assert.equal(offsetDate(3, new Date(2026, 11, 19)), '2026-12-22');
});
