document.addEventListener("DOMContentLoaded", () => {

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const container = document.getElementById("container");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDate");
const filterButtons = document.querySelectorAll("#filters button[data-filter]");
const searchInput = document.getElementById("searchInput");
const clearCompletedBtn = document.getElementById("clearCompleted");
const themeToggleBtn = document.getElementById("themeToggle");
const downloadBtn = document.getElementById("downloadBtn");
const importFile = document.getElementById("importFile");
const importBtn = document.getElementById("importBtn");
const body = document.body;

// Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const messaging = firebase.messaging();
const tasksRef = db.collection("tasks");

// Theme
let theme = localStorage.getItem("theme") || "light";
body.className = theme;
themeToggleBtn.textContent = theme==="light"?"Dark Mode":"Light Mode";

// Real-time listener
let tasks = [];
tasksRef.onSnapshot(snapshot=>{
  tasks = [];
  snapshot.forEach(doc=>tasks.push({...doc.data(), id: doc.id}));
  renderTasks();
});

// Save local storage fallback
function saveTasks(){ localStorage.setItem("tasks", JSON.stringify(tasks)); }

// Create task div
function createTaskDiv(taskData){
  const taskDiv = document.createElement("div");
  taskDiv.classList.add("task", taskData.priority);
  taskDiv.dataset.priority = taskData.priority;
  taskDiv.dataset.dueDate = taskData.dueDate || "";
  if(taskData.done) taskDiv.classList.add("completed");

  const today = new Date().toISOString().split("T")[0];
  if(taskData.dueDate && taskData.dueDate<today && !taskData.done) taskDiv.style.backgroundColor="#ffcccc";

  const left = document.createElement("div");
  left.style.display="flex"; left.style.alignItems="center";

  const checkbox = document.createElement("input");
  checkbox.type="checkbox"; checkbox.checked=taskData.done;
  checkbox.addEventListener("change", ()=>{
    taskDiv.classList.toggle("completed", checkbox.checked);
    updateTaskFirestore({...taskData, done: checkbox.checked});
  });

  const span = document.createElement("span");
  span.textContent = `${taskData.content} ${taskData.dueDate ? `(Due: ${taskData.dueDate})` : ""}`;
  span.style.marginLeft="8px";

  left.appendChild(checkbox); left.appendChild(span);

  const actions = document.createElement("div"); actions.classList.add("actions");
  const editBtn = document.createElement("button"); editBtn.textContent="Edit";
  editBtn.addEventListener("click", ()=>{
    const newText = prompt("Edit task:", taskData.content);
    if(newText && newText.trim()!==""){
      span.textContent = `${newText} ${taskData.dueDate ? `(Due: ${taskData.dueDate})`:""}`;
      updateTaskFirestore({...taskData, content: newText});
    }
  });
  const deleteBtn = document.createElement("button"); deleteBtn.textContent="Delete";
  deleteBtn.addEventListener("click", ()=>{ deleteTaskFirestore(taskData); });

  actions.appendChild(editBtn); actions.appendChild(deleteBtn);
  taskDiv.appendChild(left); taskDiv.appendChild(actions);

  taskDiv.setAttribute("draggable", true);
  taskDiv.addEventListener("dragstart", ()=>taskDiv.classList.add("dragging"));
  taskDiv.addEventListener("dragend", ()=>taskDiv.classList.remove("dragging"));

  return taskDiv;
}

// Render tasks
function renderTasks(filter="all", search=""){
  container.innerHTML="";
  const priorityOrder = {high:3, medium:2, low:1};
  const sortedTasks = tasks.sort((a,b)=>priorityOrder[b.priority]-priorityOrder[a.priority]);
  sortedTasks.forEach(task=>{
    const matchesFilter = filter==="all"||(filter==="done"&&task.done)||(filter==="pending"&&!task.done);
    const matchesSearch = task.content.toLowerCase().includes(search.toLowerCase());
    if(matchesFilter && matchesSearch) container.appendChild(createTaskDiv(task));
  });
}

// Add task
addTaskBtn.addEventListener("click", ()=>{
  const value = taskInput.value.trim();
  if(value===""){ alert("Please write a task!"); return; }
  // Duplicate check
  if(tasks.some(t=>t.content.toLowerCase()===value.toLowerCase())){ alert("Duplicate task!"); return; }
  const newTask = {content:value, done:false, priority:prioritySelect.value, dueDate:dueDateInput.value};
  tasksRef.add(newTask);
  taskInput.value=""; dueDateInput.value="";
});

// Update and Delete Firestore
function updateTaskFirestore(task){ tasksRef.doc(task.id).update(task); }
function deleteTaskFirestore(task){ tasksRef.doc(task.id).delete(); }

// Drag & drop
container.addEventListener("dragover", e=>{
  e.preventDefault();
  const afterElement = getDragAfterElement(container, e.clientY);
  const dragging = document.querySelector(".dragging");
  if(afterElement==null) container.appendChild(dragging);
  else container.insertBefore(dragging, afterElement);
});
function getDragAfterElement(container, y){
  const draggableElements=[...container.querySelectorAll(".task:not(.dragging)")];
  return draggableElements.reduce((closest, child)=>{
    const box = child.getBoundingClientRect();
    const offset = y-box.top-box.height/2;
    if(offset<0 && offset>closest.offset) return {offset, element:child};
    else return closest;
  }, {offset:Number.NEGATIVE_INFINITY}).element;
}

// Filters
filterButtons.forEach(btn=>btn.addEventListener("click", ()=>renderTasks(btn.dataset.filter, searchInput.value)));
searchInput.addEventListener("input", ()=>renderTasks(document.querySelector("#filters button.active")?.dataset.filter||"all", searchInput.value));
clearCompletedBtn.addEventListener("click", ()=>{
  tasks.filter(t=>t.done).forEach(t=>tasksRef.doc(t.id).delete());
});

// Theme toggle
themeToggleBtn.addEventListener("click", ()=>{
  if(body.className==="light"){ body.className="dark"; themeToggleBtn.textContent="Light Mode"; localStorage.setItem("theme","dark"); }
  else{ body.className="light"; themeToggleBtn.textContent="Dark Mode"; localStorage.setItem("theme","light"); }
});

// Download CSV
downloadBtn.addEventListener("click", ()=>{
  if(tasks.length===0){ alert("No tasks to download!"); return; }
  const csvRows=["Content,Priority,Done,DueDate"];
  tasks.forEach(task=>{
    csvRows.push(`"${task.content.replace(/"/g,'""')}",${task.priority},${task.done},${task.dueDate}`);
  });
  const csvData = csvRows.join("\n");
  const blob = new Blob([csvData], {type:"text/csv"});
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="tasks.csv"; a.click();
  window.URL.revokeObjectURL(url);
});

// Import tasks
importBtn.addEventListener("click", ()=>{
  const file = importFile.files[0];
  if(!file){ alert("Please select a file!"); return; }
  const reader = new FileReader();
  reader.onload = function(e){
    let importedTasks = [];
    const text = e.target.result;
    if(file.name.endsWith(".json")){
      try{ importedTasks = JSON.parse(text); } catch{ alert("Invalid JSON file!"); return; }
    } else if(file.name.endsWith(".csv")){
      const lines = text.split("\n").slice(1);
      lines.forEach(line=>{
        const [content, priority, done, dueDate] = line.split(",");
        if(content) importedTasks.push({content:content.replace(/"/g,''), priority:priority, done:done==="true", dueDate:dueDate});
      });
    }
    importedTasks.forEach(task=>{
      if(!tasks.some(t=>t.content.toLowerCase()===task.content.toLowerCase())){
        tasksRef.add(task);
      }
    });
    alert(`${importedTasks.length} tasks imported successfully!`);
  };
  reader.readAsText(file);
});

renderTasks();
});
