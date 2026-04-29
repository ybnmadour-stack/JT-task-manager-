import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, getToken } from '../services/api';
import { formatDisplayDate, getDueStatus } from '../utils/dateUtils';

function TaskDetails() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTask = async () => {
      if (!getToken()) {
        setError('Please login first.');
        setLoading(false);
        return;
      }

      try {
        const data = await api.getTask(id);
        setTask(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadTask();
  }, [id]);

  const dueStatus = task ? getDueStatus(task) : null;

  return (
    <main className="page">
      <section className="TASKS-TO-DO details-card">
        <h1>Task Details</h1>
        {error && <p className="error">{error}</p>}
        {loading ? (
          <p>Loading task...</p>
        ) : task ? (
          <>
            <span className={`status-pill ${dueStatus.className}`}>{dueStatus.label}</span>
            <h2>{task.title}</h2>
            <p>{task.description || 'No description.'}</p>
            <p>Due date: {formatDisplayDate(task.dueDate || task.due_date)}</p>
            <p>Status: {task.completed ? 'Completed' : 'Pending'}</p>
            <Link className="add-link" to="/list">Back to tasks</Link>
          </>
        ) : (
          <p>Task not found.</p>
        )}
      </section>
    </main>
  );
}

export default TaskDetails;
