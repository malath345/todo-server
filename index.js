const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// البيانات محفوظة في الذاكرة
let users = [];
let tasks = [];
let nextUserId = 1;
let nextTaskId = 1;

app.get('/', (req, res) => res.send('Todo server is running'));

// تسجيل حساب
app.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Please fill all fields' });
  if (users.find((u) => u.email === email)) return res.status(400).json({ message: 'Email already registered' });
  const user = { id: nextUserId++, name, email, password };
  users.push(user);
  res.json({ id: user.id, name: user.name });
});

// تسجيل دخول
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ id: user.id, name: user.name });
});

// جلب مهام المستخدم
app.get('/tasks/:userId', (req, res) => {
  res.json(tasks.filter((t) => t.userId === Number(req.params.userId)));
});

// إضافة مهمة
app.post('/tasks', (req, res) => {
  const { userId, title } = req.body;
  if (!userId || !title) return res.status(400).json({ message: 'Missing task title' });
  const task = { id: nextTaskId++, userId: Number(userId), title, done: false };
  tasks.push(task);
  res.json(task);
});

// تبديل حالة المهمة
app.put('/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.body.title !== undefined) task.title = req.body.title;
  if (req.body.done !== undefined) task.done = req.body.done;
  res.json(task);
});

// حذف مهمة
app.delete('/tasks/:id', (req, res) => {
  tasks = tasks.filter((t) => t.id !== Number(req.params.id));
  res.json({ message: 'Deleted' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
