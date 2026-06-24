// Shared configuration
const SERVER_URL = "https://to-do-app-tvdn.onrender.com";
const token = localStorage.getItem("token");

// --- POPUP SYSTEM ---
function showPopup(message, type = "info", onConfirm = null) {
    // Remove existing popup
    const existing = document.getElementById("popup-overlay");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "popup-overlay";
    overlay.style.cssText = `
        position: fixed; inset: 0; background: rgba(0,0,0,0.45);
        display: flex; align-items: center; justify-content: center;
        z-index: 9999; animation: fadeIn 0.2s ease;
    `;

    const icons = {
        success: "✅",
        error:   "❌",
        warning: "⚠️",
        info:    "ℹ️",
        confirm: "🗑️"
    };

    const colors = {
        success: "#22c55e",
        error:   "#ef4444",
        warning: "#f59e0b",
        info:    "#3b82f6",
        confirm: "#ef4444"
    };

    const box = document.createElement("div");
    box.style.cssText = `
        background: #1e1e2e; color: #e2e8f0;
        border-radius: 16px; padding: 32px 28px 24px;
        max-width: 340px; width: 90%; text-align: center;
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        border: 1px solid rgba(255,255,255,0.08);
        animation: slideUp 0.25s cubic-bezier(0.34,1.56,0.64,1);
        font-family: 'Segoe UI', sans-serif;
    `;

    const icon = document.createElement("div");
    icon.textContent = icons[type] || icons.info;
    icon.style.cssText = `font-size: 2.5rem; margin-bottom: 12px; line-height: 1;`;

    const msg = document.createElement("p");
    msg.textContent = message;
    msg.style.cssText = `margin: 0 0 24px; font-size: 0.95rem; line-height: 1.5; color: #cbd5e1;`;

    const btnRow = document.createElement("div");
    btnRow.style.cssText = `display: flex; gap: 10px; justify-content: center;`;

    if (onConfirm) {
        // Confirm popup — two buttons
        const cancelBtn = document.createElement("button");
        cancelBtn.textContent = "Cancel";
        cancelBtn.style.cssText = `
            padding: 10px 24px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15);
            background: transparent; color: #94a3b8; cursor: pointer; font-size: 0.9rem;
            transition: background 0.2s;
        `;
        cancelBtn.onmouseover = () => cancelBtn.style.background = "rgba(255,255,255,0.07)";
        cancelBtn.onmouseout  = () => cancelBtn.style.background = "transparent";
        cancelBtn.onclick = () => overlay.remove();

        const confirmBtn = document.createElement("button");
        confirmBtn.textContent = "Delete";
        confirmBtn.style.cssText = `
            padding: 10px 24px; border-radius: 8px; border: none;
            background: ${colors.error}; color: white; cursor: pointer;
            font-size: 0.9rem; font-weight: 600; transition: opacity 0.2s;
        `;
        confirmBtn.onmouseover = () => confirmBtn.style.opacity = "0.85";
        confirmBtn.onmouseout  = () => confirmBtn.style.opacity = "1";
        confirmBtn.onclick = () => { overlay.remove(); onConfirm(); };

        btnRow.appendChild(cancelBtn);
        btnRow.appendChild(confirmBtn);
    } else {
        // Simple OK popup
        const okBtn = document.createElement("button");
        okBtn.textContent = "OK";
        okBtn.style.cssText = `
            padding: 10px 36px; border-radius: 8px; border: none;
            background: ${colors[type] || colors.info}; color: white;
            cursor: pointer; font-size: 0.9rem; font-weight: 600;
            transition: opacity 0.2s;
        `;
        okBtn.onmouseover = () => okBtn.style.opacity = "0.85";
        okBtn.onmouseout  = () => okBtn.style.opacity = "1";
        okBtn.onclick = () => overlay.remove();
        btnRow.appendChild(okBtn);
    }

    // Close on overlay click
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

    box.appendChild(icon);
    box.appendChild(msg);
    box.appendChild(btnRow);
    overlay.appendChild(box);

    // Inject keyframe animations once
    if (!document.getElementById("popup-styles")) {
        const style = document.createElement("style");
        style.id = "popup-styles";
        style.textContent = `
            @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
            @keyframes slideUp { from { transform: translateY(30px); opacity: 0 }
                                 to   { transform: translateY(0);    opacity: 1 } }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(overlay);
}

// --- 1. LOGIN LOGIC ---
function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showPopup("Please enter both email and password", "warning");
        return;
    }

    fetch(`${SERVER_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw new Error(err.message || "Login Failed!") });
        }
        return response.json();
    })
    .then(data => {
        localStorage.setItem("token", data.token);
        window.location.href = "todos.html";
    })
    .catch(error => showPopup(error.message, "error"));
}

// --- 2. REGISTER LOGIC ---
function register() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch(`${SERVER_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(response => {
        if (response.ok) {
            showPopup("Registration Successful! Please Login.", "success");
            setTimeout(() => window.location.href = "login.html", 1800);
        } else {
            return response.json().then(data => {
                throw new Error(data.message || "Registration Failed!");
            });
        }
    })
    .catch(error => showPopup(error.message, "error"));
}

// --- 3. LOAD TODOS (GET) ---
function loadTodos() {
    if (!token) {
        showPopup("Please Login First!", "warning");
        setTimeout(() => window.location.href = "login.html", 1500);
        return;
    }

    fetch(`${SERVER_URL}/todo`, {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` }
    })
    .then(response => {
        if (!response.ok) throw new Error("Failed to load todos");
        return response.json();
    })
    .then((todos) => {
        const todoList = document.getElementById("todo-list");
        todoList.innerHTML = "";

        if (!todos || todos.length === 0) {
            todoList.innerHTML = `<p id="empty-message">No Todos yet. Add one below</p>`;
        } else {
            todos.forEach(todo => {
                todoList.appendChild(createTodoCard(todo));
            });
        }
    })
    .catch(error => {
        console.error(error);
        document.getElementById("todo-list").innerHTML = `<p style="color:red">Failed to load Todos</p>`;
    });
}

// --- 4. ADD TODO (POST) ---
function addTodo() {
    const input = document.getElementById("new-todo");
    const todoText = input.value.trim();

    if (!todoText) return;

    fetch(`${SERVER_URL}/todo/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ title: todoText, isCompleted: false })
    })
    .then(async response => {
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to add todo!");
        }
        const text = await response.text();
        return text ? JSON.parse(text) : {};
    })
    .then((data) => {
        console.log("Added successfully:", data);
        input.value = "";
        loadTodos();
    })
    .catch(error => {
        console.error("Add Error:", error);
        showPopup("Failed to add todo!", "error");
    });
}

// --- 5. UPDATE STATUS (PUT) ---
function updateTodoStatus(todo) {
    fetch(`${SERVER_URL}/todo/update`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(todo)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => { throw new Error(text || "Update failed") });
        }
        return response.text();
    })
    .then(() => {
        console.log("Update Success");
        loadTodos();
    })
    .catch(error => showPopup(error.message, "error"));
}

// --- 6. DELETE TODO (DELETE) ---
function deleteTodo(id) {
    showPopup("Are you sure you want to delete this todo?", "confirm", () => {
        fetch(`${SERVER_URL}/todo/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text || "Delete failed") });
            }
            return response.text();
        })
        .then(() => loadTodos())
        .catch(error => showPopup(error.message, "error"));
    });
}

// --- UI HELPERS ---
function createTodoCard(todo) {
    const card = document.createElement("div");
    card.className = "todo-card";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.isCompleted;
    checkbox.addEventListener("change", () => {
        updateTodoStatus({ ...todo, isCompleted: checkbox.checked });
    });

    const span = document.createElement("span");
    span.textContent = todo.title;
    if (todo.isCompleted) {
        span.style.textDecoration = "line-through";
        span.style.color = "#aaa";
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "X";
    deleteBtn.onclick = () => deleteTodo(todo.id);

    card.appendChild(checkbox);
    card.appendChild(span);
    card.appendChild(deleteBtn);
    return card;
}

// Initialization
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("todo-list")) loadTodos();
});