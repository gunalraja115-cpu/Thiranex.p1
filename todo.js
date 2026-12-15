
// =====================================
// TASKFLOW - TODO APPLICATION
// =====================================

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const tasksList = document.querySelector("#tasks-list");

const totalCount = document.querySelector("#total-count");
const activeCount = document.querySelector("#active-count");
const completedCount = document.querySelector("#completed-count");

const emptyMessage = document.querySelector("#empty-message");
const taskStatus = document.querySelector("#task-status");
const clearCompletedButton = document.querySelector("#clear-completed");

const filterSection = document.querySelector(".filter-section");

// Local storage key
const STORAGE_KEY = "taskflow_tasks_v1";

// Application state
let tasks = [];
let currentFilter = "all";

// =====================================
// LOAD TASKS FROM LOCAL STORAGE
// =====================================

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {
                tasks = parsedTasks
                    .filter(task =>
                        task &&
                        typeof task.id === "string" &&
                        typeof task.text === "string" &&
                        typeof task.completed === "boolean"
                    );
            }
        }
    } catch (error) {
        console.error("Unable to load tasks:", error);
        taskStatus.textContent = "Unable to load saved tasks.";
    }
}

// =====================================
// SAVE TASKS TO LOCAL STORAGE
// =====================================

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Unable to save tasks:", error);
        taskStatus.textContent = "Unable to save tasks in this browser.";
        return false;
    }
}

// =====================================
// UPDATE TASK COUNTS
// =====================================

function updateCounts() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const active = total - completed;

    totalCount.textContent = total;
    activeCount.textContent = active;
    completedCount.textContent = completed;
}

// =====================================
// DISPLAY TASKS
// =====================================

function renderTasks() {
    tasksList.replaceChildren();

    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(
            task => !task.completed
        );
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(
            task => task.completed
        );
    }

    filteredTasks.forEach(task => {

        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.dataset.action = "toggle";
        checkbox.dataset.id = task.id;
        checkbox.setAttribute(
            "aria-label",
            `Mark ${task.text} as ${task.completed ? "active" : "completed"}`
        );

        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = task.id;
        editButton.setAttribute("aria-label", `Edit ${task.text}`);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;
        deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

        actions.append(editButton, deleteButton);

        li.append(checkbox, taskText, actions);

        tasksList.appendChild(li);
    });

    if (filteredTasks.length === 0) {
        emptyMessage.hidden = false;

        if (tasks.length === 0) {
            emptyMessage.textContent =
                "No tasks yet. Add your first task!";
        } else {
            emptyMessage.textContent =
                `No ${currentFilter} tasks found.`;
        }
    } else {
        emptyMessage.hidden = true;
    }

    updateCounts();
}

// =====================================
// ADD NEW TASK
// =====================================

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (!taskText) {
        taskStatus.textContent = "Please enter a task.";
        taskInput.focus();
        return;
    }

    const newTask = {
        id: crypto.randomUUID(),
        text: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    renderTasks();

    taskInput.value = "";
    taskInput.focus();

    taskStatus.textContent = "Task added successfully!";
});

// =====================================
// EVENT DELEGATION: TASK ACTIONS
// =====================================

tasksList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button || !tasksList.contains(button)) {
        return;
    }

    const action = button.dataset.action;
    const taskId = button.dataset.id;

    if (action === "edit") {
        editTask(taskId);
    }

    if (action === "delete") {
        deleteTask(taskId);
    }
});

// =====================================
// MARK TASK COMPLETED OR ACTIVE
// =====================================

tasksList.addEventListener("change", function(event) {

    const checkbox = event.target;

    if (!checkbox.matches('input[data-action="toggle"]')) {
        return;
    }

    const taskId = checkbox.dataset.id;

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) {
        return;
    }

    task.completed = checkbox.checked;

    saveTasks();
    renderTasks();

    taskStatus.textContent = task.completed
        ? "Task completed!"
        : "Task marked as active.";
});

// =====================================
// EDIT TASK
// =====================================

function editTask(taskId) {

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) {
        return;
    }

    const updatedText = prompt(
        "Edit your task:",
        task.text
    );

    if (updatedText === null) {
        return;
    }

    const newText = updatedText.trim();

    if (!newText) {
        taskStatus.textContent =
            "Task cannot be empty.";
        return;
    }

    task.text = newText;

    saveTasks();
    renderTasks();

    taskStatus.textContent = "Task updated successfully!";
}

// =====================================
// DELETE TASK
// =====================================

function deleteTask(taskId) {

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
        return;
    }

    tasks = tasks.filter(
        item => item.id !== taskId
    );

    saveTasks();
    renderTasks();

    taskStatus.textContent = "Task deleted successfully!";
}

// =====================================
// FILTER ALL, ACTIVE, COMPLETED
// =====================================

filterSection.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-filter]");

    if (!button || !filterSection.contains(button)) {
        return;
    }

    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-btn").forEach(btn => {
        const selected = btn === button;

        btn.classList.toggle("active", selected);
        btn.setAttribute("aria-pressed", String(selected));
    });

    renderTasks();
});

// =====================================
// CLEAR COMPLETED TASKS
// =====================================

clearCompletedButton.addEventListener("click", function() {

    const completedTasks = tasks.filter(
        task => task.completed
    );

    if (completedTasks.length === 0) {
        taskStatus.textContent = "No completed tasks to clear.";
        return;
    }

    tasks = tasks.filter(
        task => !task.completed
    );

    saveTasks();
    renderTasks();

    taskStatus.textContent =
        "Completed tasks cleared successfully!";
});

// =====================================
// INITIALIZE APPLICATION
// =====================================

loadTasks();
renderTasks();
