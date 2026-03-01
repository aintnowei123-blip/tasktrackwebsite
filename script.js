// --------------------- LOGIN & REGISTER ---------------------
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function register() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  if (!username || !password) {
    message.innerText = "Please fill all fields!";
    return;
  }

  let users = getUsers();
  if (users.find(u => u.username === username)) {
    message.innerText = "Username already exists!";
    return;
  }

  users.push({ username, password, tasks: [] });
  saveUsers(users);

  message.innerText = "Registered successfully! You can login now.";
}

function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  let users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    message.innerText = "Incorrect username or password!";
    return;
  }

  localStorage.setItem("currentUser", username);
  window.location.href = "dashboard.html";
}

// --------------------- DASHBOARD LOGIC ---------------------
function getCurrentUser() {
  const username = localStorage.getItem("currentUser");
  if (!username) return null;

  const users = getUsers();
  return users.find(u => u.username === username);
}

function saveCurrentUser(user) {
  const users = getUsers();
  const index = users.findIndex(u => u.username === user.username);
  users[index] = user;
  saveUsers(users);
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

function addTask() {
  const user = getCurrentUser();
  if (!user) return;

  const name = document.getElementById("taskName").value;
  const subject = document.getElementById("subject").value;
  const dueDate = document.getElementById("dueDate").value;

  if (!name || !dueDate) return alert("Please fill task name and due date!");

  user.tasks.push({ name, subject, dueDate, done: false });
  saveCurrentUser(user);

  document.getElementById("taskName").value = "";
  document.getElementById("dueDate").value = "";
  loadTasks();
}

function loadTasks() {
  const user = getCurrentUser();
  if (!user) {
    logout();
    return;
  }

  const taskList = document.getElementById("taskList");
  const reminder = document.getElementById("reminder");
  taskList.innerHTML = "";

  let dueToday = 0;
  let overdue = 0;

  user.tasks.forEach((task, index) => {
    const li = document.createElement("li");

    // Color code deadlines
    const daysLeft = Math.ceil((new Date(task.dueDate) - new Date()) / (1000*60*60*24));
    if (daysLeft < 0) li.style.borderLeftColor = "red";
    else if (daysLeft === 0) li.style.borderLeftColor = "orange";
    else li.style.borderLeftColor = "green";

    if (task.done) li.classList.add("done");
    if (!task.done && daysLeft === 0) dueToday++;
    if (!task.done && daysLeft < 0) overdue++;

    li.innerHTML = `
      <strong>${task.name}</strong> (${task.subject})<br>
      Due: ${task.dueDate}<br>
      <input type="checkbox" ${task.done ? "checked" : ""} onchange="toggleDone(${index}, this.checked)">
      <button onclick="deleteTask(${index})">Delete</button>
    `;

    taskList.appendChild(li);
  });

  reminder.innerText = `⏰ Due today: ${dueToday} | ❗ Overdue: ${overdue}`;
}

function toggleDone(index, value) {
  const user = getCurrentUser();
  user.tasks[index].done = value;
  saveCurrentUser(user);
  loadTasks();
}

function deleteTask(index) {
  const user = getCurrentUser();
  user.tasks.splice(index,1);
  saveCurrentUser(user);
  loadTasks();
}

// Load tasks automatically if dashboard page
if (window.location.pathname.includes("dashboard.html")) {
  loadTasks();
}
