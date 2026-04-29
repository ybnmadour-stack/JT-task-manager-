import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getToken } from '../services/api';

function AddTask() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', dueDate: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!getToken()) return setError('Please login first.');
    if (!form.title.trim()) return setError('Please enter a task title.');

    try {
      setLoading(true);
      await api.createTask(form);
      navigate('/list');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <section className="TASKS-TO-DO">
        <h1>Add Task</h1>
        {error && <p className="error">{error}</p>}
        {!getToken() ? (
          <p><Link to="/login">Login</Link> before adding a task.</p>
        ) : (
          <form className="task-form stacked-form" onSubmit={handleSubmit}>
            <label>Your task</label>
            <input name="title" type="text" placeholder="Enter task title" value={form.title} onChange={handleChange} />

            <label>Due date</label>
            <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />

            <label>Description</label>
            <textarea name="description" placeholder="Optional task description" value={form.description} onChange={handleChange} />
            <button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Task'}</button>
          </form>
        )}
      </section>
    </main>
  );
}

export default AddTask;
