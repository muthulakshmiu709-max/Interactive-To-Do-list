# DayFlow — Interactive To-Do List with LocalStorage

A responsive task manager built with HTML, CSS and vanilla JavaScript for InternCircle Project 02.

## Features
- Add tasks using the Add button or Enter key
- Mark tasks complete and move them back to active
- Delete individual tasks
- Filter All, Active and Completed tasks
- Clear all completed tasks
- Remaining-task counter and completion progress bar
- Automatic saving in browser LocalStorage
- Data validation and try/catch handling for corrupted storage
- Responsive layout for desktop and mobile
- User-entered task text is rendered with `textContent` for safety

## Run locally
1. Download or clone this repository.
2. Open `index.html` in your browser, or use the VS Code Live Server extension.
3. Add a few tasks and refresh the page to test persistence.

## Deploy with GitHub Pages
1. Create a public GitHub repository (for example, `interactive-todo-list`).
2. Upload `index.html`, `style.css`, `app.js`, and this README.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then click **Save**.
6. Wait for GitHub Pages to publish the site. Copy the URL shown in the Pages section.

## How LocalStorage works
- `loadTasks()` reads the saved JSON string using `localStorage.getItem()` and converts it into JavaScript data using `JSON.parse()` inside `try/catch`.
- `saveTasks()` converts the `tasks` array into a JSON string using `JSON.stringify()` and stores it with `localStorage.setItem()`.
- `render()` rebuilds the visible task list from the single `tasks` array whenever the data or filter changes.

## Project requirements checklist
- [x] DOM manipulation with JavaScript
- [x] Click and Enter-key events
- [x] LocalStorage data persistence
- [x] Tasks can be added, completed and deleted
- [x] Empty tasks are rejected
- [x] Data survives a page reload
- [x] Corrupted storage does not break the page
- [x] Remaining-tasks counter stays updated
- [x] User text is displayed with `textContent`, not `innerHTML`
