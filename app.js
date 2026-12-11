// DayFlow — Interactive To-Do List with LocalStorage
// All tasks live in one array. The page is rebuilt from that array by render().

const STORAGE_KEY = "dayflow_tasks";
let tasks = loadTasks();
let currentFilter = "all";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const emptyTitle = document.getElementById("empty-title");
const emptyCopy = document.getElementById("empty-copy");
const toast = document.getElementById("toast");

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    // Validate the stored value so unexpected/corrupted data cannot break rendering.
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(task =>
      task && (typeof task.id === "string" || typeof task.id === "number") &&
      typeof task.text === "string" && typeof task.done === "boolean"
    );
  } catch (error) {
    console.warn("Could not read saved tasks. Starting with an empty list.", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Tasks could not be saved in this browser.", error);
    showToast("Could not save. Check your browser storage settings.");
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove("show"), 2300);
}

function addTask(text) {
  const cleanText = text.trim();
  if (!cleanText) {
    showToast("Please enter a task first.");
    input.focus();
    return;
  }

  tasks.unshift({
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random(),
    text: cleanText,
    done: false
  });
  saveTasks();
  render();
  input.value = "";
  input.focus();
  showToast("Task added successfully.");
}

function render() {
  list.textContent = "";

  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " completed" : ""}`;
    item.dataset.id = String(task.id);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.done ? "active" : "completed"}`);
    checkbox.dataset.action = "toggle";

    const label = document.createElement("span");
    // textContent prevents user-entered text from being interpreted as HTML.
    label.className = "task-text";
    label.textContent = task.text;

    const tag = document.createElement("span");
    tag.className = "task-tag";
    tag.textContent = task.done ? "DONE" : "TO DO";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
    deleteButton.dataset.action = "delete";

    item.append(checkbox, label, tag, deleteButton);
    list.append(item);
  });

  const total = tasks.length;
  const completed = tasks.filter(task => task.done).length;
  const active = total - completed;
  document.getElementById("all-count").textContent = total;
  document.getElementById("active-count").textContent = active;
  document.getElementById("done-count").textContent = completed;
  document.getElementById("remaining-count").textContent = `${active} ${active === 1 ? "task" : "tasks"} remaining`;

  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  document.getElementById("progress-label").textContent = `${percentage}%`;
  document.getElementById("progress-fill").style.width = `${percentage}%`;
  document.getElementById("progress-caption").textContent =
    total === 0 ? "Let's get started!" : (percentage === 100 ? "Everything is complete. Great work!" : `${completed} of ${total} completed`);

  emptyState.hidden = visibleTasks.length > 0;
  if (currentFilter === "active") {
    emptyTitle.textContent = "You're all caught up!";
    emptyCopy.textContent = "There are no active tasks right now.";
  } else if (currentFilter === "done") {
    emptyTitle.textContent = "Nothing completed just yet.";
    emptyCopy.textContent = "Finish a task and it will appear here.";
  } else {
    emptyTitle.textContent = "Your list is a blank canvas.";
    emptyCopy.textContent = "Add your first task above and make today count.";
  }

  document.querySelectorAll(".filter-button").forEach(button => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

// Form submit supports both clicking Add task and pressing Enter.
form.addEventListener("submit", event => {
  event.preventDefault();
  addTask(input.value);
});

// One delegated listener handles task completion and deletion.
list.addEventListener("click", event => {
  const actionElement = event.target.closest("[data-action]");
  if (!actionElement) return;

  const taskElement = actionElement.closest("li[data-id]");
  if (!taskElement) return;

  const taskId = taskElement.dataset.id;
  const task = tasks.find(item => String(item.id) === taskId);
  if (!task) return;

  if (actionElement.dataset.action === "toggle") {
    task.done = !task.done;
    showToast(task.done ? "Task marked as completed." : "Task moved back to active.");
  } else if (actionElement.dataset.action === "delete") {
    tasks = tasks.filter(item => String(item.id) !== taskId);
    showToast("Task deleted.");
  }

  saveTasks();
  render();
});

// Filter buttons use event delegation too.
document.querySelector(".filters").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  currentFilter = button.dataset.filter;
  render();
});

document.getElementById("clear-completed").addEventListener("click", () => {
  const completedCount = tasks.filter(task => task.done).length;
  if (completedCount === 0) {
    showToast("There are no completed tasks to clear.");
    return;
  }
  tasks = tasks.filter(task => !task.done);
  saveTasks();
  render();
  showToast(`${completedCount} completed ${completedCount === 1 ? "task" : "tasks"} cleared.`);
});

// Display today's date without requiring any external service.
const now = new Date();
document.getElementById("today-date").textContent =
  now.toLocaleDateString(undefined, { month: "long", year: "numeric" }).toUpperCase();
document.getElementById("today-day").textContent =
  now.toLocaleDateString(undefined, { weekday: "long", day: "numeric" });

// First render loads saved tasks when the page opens.
render();
