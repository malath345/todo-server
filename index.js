// سيرفر تطبيق المهام اليومية (Node.js + Express)
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());          // يسمح للتطبيق يكلم السيرفر
app.use(express.json());  // يقرأ البيانات اللي تجي بصيغة JSON

// البيانات محفوظة في الذاكرة
let users = [];   // { id, name, email, password }
let tasks = [];   // { id, userId, title, priority, done }
let nextUserId = 1;
let nextTaskId = 1;

// صفحة تجربة: افتحي رابط السيرفر في المتصفح
app.get('/', (req, res) => res.send('Todo server is running'));

// تسجيل حساب جديد
app.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Please fill all fields' });
  if (users.find((u) => u.email === email)) return res.status(400).json({ message: 'Email already registered' });
  const user = { id: nextUserId++, name, email, password };
  users.push(user);
  res.json({ id: user.id, name: user.name });
});

// تسجيل الدخول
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

// إضافة مهمة جديدة
app.post('/tasks', (req, res) => {
  const { userId, title, priority } = req.body;
  if (!userId || !title) return res.status(400).json({ message: 'Missing task title' });
  const task = { id: nextTaskId++, userId: Number(userId), title, priority: priority || 'Medium', done: false };
  tasks.push(task);
  res.json(task);
});

// تعديل المهمة: العنوان أو الأولوية أو حالة الإنجاز
app.put('/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.body.title !== undefined) task.title = req.body.title;
  if (req.body.priority !== undefined) task.priority = req.body.priority;
  if (req.body.done !== undefined) task.done = req.body.done;
  res.json(task);
});

// حذف مهمة
app.delete('/tasks/:id', (req, res) => {
  tasks = tasks.filter((t) => t.id !== Number(req.params.id));
  res.json({ message: 'Deleted' });
});

// تشغيل السيرفر
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
