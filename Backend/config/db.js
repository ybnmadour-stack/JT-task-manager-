const path = require('path');
const sqlite3 = require('sqlite3').verbose();
require('dotenv').config();

const DB_TYPE = 'sqlite';
const DB_FILE = process.env.SQLITE_FILE || path.join(__dirname, '..', 'database.sqlite');
let db = null;

function getDbType() {
  return DB_TYPE;
}

function getDatabase() {
  if (!db) {
    db = new sqlite3.Database(DB_FILE);
  }
  return db;
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDatabase().run(sql, params, function callback(err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDatabase().get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDatabase().all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
}

async function initDatabase() {
  await run('PRAGMA foreign_keys = ON');

  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      due_date TEXT,
      completed INTEGER DEFAULT 0,
      user_id INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await addColumnIfMissing('tasks', 'description', 'TEXT');
  await addColumnIfMissing('tasks', 'due_date', 'TEXT');
  await addColumnIfMissing('tasks', 'completed', 'INTEGER DEFAULT 0');
  await addColumnIfMissing('tasks', 'created_at', 'TEXT DEFAULT CURRENT_TIMESTAMP');
  await addColumnIfMissing('tasks', 'updated_at', 'TEXT DEFAULT CURRENT_TIMESTAMP');

  console.log(`Connected to SQLite database ✅ ${DB_FILE}`);
}

async function addColumnIfMissing(tableName, columnName, columnType) {
  const columns = await all(`PRAGMA table_info(${tableName})`);
  const exists = columns.some((column) => column.name === columnName);
  if (!exists) {
    await run(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnType}`);
  }
}

async function findUserByEmail(email) {
  return get('SELECT * FROM users WHERE email = ?', [email]);
}

async function createUser({ username, email, password }) {
  const result = await run(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
    [username, email, password]
  );

  return get('SELECT id, username, email FROM users WHERE id = ?', [result.id]);
}

async function listTasks(userId) {
  const tasks = await all(
    `SELECT id, title, description, due_date, completed, user_id, created_at, updated_at
     FROM tasks
     WHERE user_id = ?
     ORDER BY completed ASC, COALESCE(due_date, '9999-12-31') ASC, id DESC`,
    [userId]
  );

  return tasks.map(normalizeTask);
}

async function getTaskById(id, userId) {
  const task = await get(
    `SELECT id, title, description, due_date, completed, user_id, created_at, updated_at
     FROM tasks
     WHERE id = ? AND user_id = ?`,
    [id, userId]
  );

  return task ? normalizeTask(task) : null;
}

async function createTask({ title, description, dueDate, userId }) {
  const result = await run(
    `INSERT INTO tasks (title, description, due_date, completed, user_id)
     VALUES (?, ?, ?, 0, ?)`,
    [title, description || '', cleanDate(dueDate), userId]
  );

  return getTaskById(result.id, userId);
}

async function updateTask({ id, userId, title, description, dueDate, completed }) {
  const existing = await getTaskById(id, userId);
  if (!existing) return null;

  const finalTitle = title && title.trim() ? title.trim() : existing.title;
  const finalDescription = description ?? existing.description ?? '';
  const finalDueDate = dueDate === undefined ? existing.due_date : cleanDate(dueDate);
  const finalCompleted = typeof completed === 'boolean' ? completed : Boolean(existing.completed);

  await run(
    `UPDATE tasks
     SET title = ?, description = ?, due_date = ?, completed = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ?`,
    [finalTitle, finalDescription, finalDueDate, finalCompleted ? 1 : 0, id, userId]
  );

  return getTaskById(id, userId);
}

async function deleteTask(id, userId) {
  const result = await run('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
  return result.changes > 0;
}

function cleanDate(value) {
  if (!value) return null;
  return String(value).slice(0, 10);
}

function normalizeTask(task) {
  return {
    ...task,
    completed: Boolean(task.completed),
    dueDate: task.due_date || null,
  };
}

module.exports = {
  getDbType,
  initDatabase,
  findUserByEmail,
  createUser,
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
