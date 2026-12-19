# CampusFlow ✦

**A clean, responsive study planner built with HTML, CSS, and vanilla JavaScript.**

CampusFlow helps students keep track of their academic workload without creating an account or installing a complicated application. Tasks live in the browser's local storage on your device.

## ✨ Features

- Create new tasks with a name, category, due date and priority.
- Mark tasks as complete or move them back to active.
- Delete tasks you no longer need.
- Filter by **Dashboard**, **Today**, **Upcoming**, and **Completed**.
- Search tasks by title or category.
- Sort by due date, priority or most recently added.
- View total, active and completed task counts plus a progress indicator.
- Mobile-friendly design, accessible labels and keyboard navigation.
- Save tasks automatically using `localStorage`.
- Press **N** outside a form to add a task quickly.

## 🖥️ Quick start

**Option 1 — Run the app locally**

This app uses JavaScript modules, so serve the directory over HTTP instead of opening `index.html` with a `file://` URL. With Node.js 18+ installed:

```bash
npm start
```

Open **http://localhost:4173** in your browser. This uses a small development server included in the repository—no dependencies to install. Alternatively, use `python -m http.server 8000`.

**Option 2 — Deploy with GitHub Pages**

1. Upload this project's **contents** to a public GitHub repository.
2. Navigate to **Settings → Pages** in your repository.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**; save.
5. Wait for GitHub Pages to show your site's URL.

Your repository URL will look like `https://github.com/YOUR-USERNAME/campusflow`.
Your published website will look like `https://YOUR-USERNAME.github.io/campusflow/`.

## 🧪 Run unit tests

Requires Node.js 18 or newer. No dependency installation is needed.

```bash
npm test
```

Tests cover validation, statistics, filters, searching, ordering, overdue dates and safe HTML escaping. GitHub Actions automatically runs them on pushes and pull requests.

## 🗂 Project structure

```text
campusflow/
├── .github/workflows/ci.yml    # Automated GitHub tests
├── assets/favicon.svg          # App icon
├── css/styles.css              # Responsive styles and theme
├── docs/ARCHITECTURE.md        # Technical notes
├── js/app.js                    # Browser UI and localStorage logic
├── js/task-utils.js             # Reusable task utilities
├── tests/task-utils.test.js     # Unit tests
├── .gitignore
├── LICENSE
├── index.html                   # Main page
├── package.json                # Project metadata and scripts
├── server.mjs                  # Dependency-free local web server
└── README.md                   # Project documentation
```

## 🔐 Privacy

There is no backend, user registration or tracking. Your tasks are saved only in the browser used to open the application. Clearing browser data or switching devices will remove or hide those tasks. The starter tasks appear only when you first use the application.

## 🛠 Built with

HTML5, CSS3, vanilla JavaScript (ES modules), Web Storage API, Node.js built-in test runner and GitHub Actions.

## 📄 License

MIT. See [LICENSE](LICENSE).
