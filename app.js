const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');

const db = firebase.database();
const tasksRef = db.ref('tasks');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

tasksRef.on('value', snapshot => {
  tasks = snapshot.val() || [];
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTasks();
});

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  tasksRef.set(tasks);
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach((task,index) => {
    const li = document.createElement('li');
    li.className = task.completed?'completed':'';
    li.innerHTML = `<span onclick="toggleComplete(${index})">${task.text}</span>
                    <button onclick="deleteTask(${index})">Delete</button>`;
    taskList.appendChild(li);
  });
}

function toggleComplete(index){
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
}

function deleteTask(index){
  tasks.splice(index,1);
  saveTasks();
}

taskForm.addEventListener('submit', e=>{
  e.preventDefault();
  const text = taskInput.value.trim();
  if(text){ tasks.push({text, completed:false}); taskInput.value=''; saveTasks(); }
});

renderTasks();
