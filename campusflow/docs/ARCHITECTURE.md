# Architecture and design decisions

CampusFlow is intentionally dependency-free. The application runs entirely in the browser.

## Data flow

1. `app.js` loads saved tasks from the `campusflow.tasks.v1` localStorage key.
2. If the key does not exist, a sample set of four tasks is displayed.
3. New tasks are built with `makeTask()`, with trimmed and length-limited text fields.
4. Interactions modify the in-memory tasks array and immediately persist it.
5. `render()` refreshes the task list, navigation selection, summary and progress circle.

## Task schema

```json
{
  "id": "unique-id",
  "title": "Review class notes",
  "course": "Mathematics",
  "dueDate": "2026-12-22",
  "priority": "high",
  "completed": false,
  "createdAt": "2026-12-19T12:00:00.000Z"
}
```

- Dates use `YYYY-MM-DD` local-calendar strings so filtering does not rely on UTC conversion.
- Pure helpers live in `js/task-utils.js`, and can run in Node tests without a DOM.
- User-created task text is escaped with `escapeHTML()` before it appears in generated markup.
- All icons, styling, and functionality are local; no remote APIs or accounts are required.

## Future enhancements

- Edit existing tasks in place.
- Optional data import/export.
- Offline installation with a service worker.
- Theme customization and reminder notifications.
