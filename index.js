// Daily Tasks App server (Node.js + Express)
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());          // allow the app to call the server
app.use(express.json());  // read JSON data from requests

// data is stored in memory
let users = [];   // { id, name, email, password }
let tasks = [];   // { id, userId, title, priority, done }
let nextUserId = 1;
let nextTaskId = 1;

// test route to check the server is running
app.get('/', (req, res) => res.send('Todo server is running'));

// register a new user
app.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Please fill all fields' });
  if (users.find((u) => u.email === email)) return res.status(400).json({ message: 'Email already registered' });
  const user = { id: nextUserId++, name, email, password };
  users.push(user);
  res.json({ id: user.id, name: user.name });
});

// login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ id: user.id, name: user.name });
});

// get all tasks for a user
app.get('/tasks/:userId', (req, res) => {
  res.json(tasks.filter((t) => t.userId === Number(req.params.userId)));
});

// add a new task
app.post('/tasks', (req, res) => {
  const { userId, title, priority } = req.body;
  if (!userId || !title) return res.status(400).json({ message: 'Missing task title' });
  const task = { id: nextTaskId++, userId: Number(userId), title, priority: priority || 'Medium', done: false };
  tasks.push(task);
  res.json(task);
});

// update a task (title, priority or done)
app.put('/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.body.title !== undefined) task.title = req.body.title;
  if (req.body.priority !== undefined) task.priority = req.body.priority;
  if (req.body.done !== undefined) task.done = req.body.done;
  res.json(task);
});

// delete a task
app.delete('/tasks/:id', (req, res) => {
  tasks = tasks.filter((t) => t.id !== Number(req.params.id));
  res.json({ message: 'Deleted' });
});

// start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
