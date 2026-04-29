import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import TaskCard from '../components/TaskCard';
import { api, getToken } from '../services/api';
import { buildMonthCalendar, getDueStatus, toDateOnly } from '../utils/dateUtils';

function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTasks = async () => {
      if (!getToken()) {
        setError('Please login first.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        const data = await api.getTasks();
        setTasks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const pendingTasks = useMemo(() => tasks.filter((task) => !task.completed), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((task) => task.completed), [tasks]);
  const overdueTasks = useMemo(() => tasks.filter((task) => getDueStatus(task).className === 'overdue'), [tasks]);
  const todayTasks = useMemo(() => tasks.filter((task) => getDueStatus(task).className === 'today'), [tasks]);
  const calendar = useMemo(() => buildMonthCalendar(tasks), [tasks]);

  const deleteTask = async (id) => {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTask = async (task) => {
    try {
      const updatedTask = await api.updateTask(task.id, {
        title: task.title,
        description: task.description,
        dueDate: toDateOnly(task.dueDate || task.due_date),
        completed: !task.completed,
      });

      setTasks((prev) => prev.map((item) => (item.id === task.id ? updatedTask : item)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page dashboard-page">
      <section className="TASKS-TO-DO dashboard-card">
        <div className="dashboard-header">
          <div>
            <h1>JT Task Manager</h1>
            <p>Track tasks properly with due dates, calendar view, and progress status.</p>
          </div>
          <Link className="add-link" to="/add">+ Add Task</Link>
        </div>

        {error && <p className="error">{error}</p>}

        {!getToken() ? (
          <p><Link to="/login">Login</Link> to view your tasks.</p>
        ) : loading ? (
          <p>Loading tasks...</p>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-box"><span>{tasks.length}</span><p>All Tasks</p></div>
              <div className="stat-box"><span>{pendingTasks.length}</span><p>Pending</p></div>
              <div className="stat-box"><span>{todayTasks.length}</span><p>Due Today</p></div>
              <div className="stat-box"><span>{overdueTasks.length}</span><p>Overdue</p></div>
            </div>

            <div className="dashboard-grid">
              <section className="calendar-card">
                <div className="section-title-row">
                  <h2>{calendar.monthLabel}</h2>
                  <Link to="/calendar">Open full calendar</Link>
                </div>

                <div className="week-days">
                  <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
                </div>

                <div className="calendar-grid">
                  {calendar.days.map((item) => (
                    <div key={item.key} className={`calendar-day ${item.blank ? 'blank-day' : ''} ${item.isToday ? 'today-box' : ''} ${item.tasks?.length ? 'has-task' : ''}`}>
                      {!item.blank && (
                        <>
                          <strong>{item.day}</strong>
                          {item.tasks.slice(0, 2).map((task) => <small key={task.id}>{task.title}</small>)}
                          {item.tasks.length > 2 && <small>+{item.tasks.length - 2} more</small>}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="tasks-column">
                <h2>Pending Tasks</h2>
                <div className="tasks">
                  {pendingTasks.length > 0 ? (
                    pendingTasks.map((task) => <TaskCard key={task.id} task={task} onDelete={deleteTask} onToggle={toggleTask} />)
                  ) : (
                    <p className="empty-text">No pending tasks. Nice work.</p>
                  )}
                </div>

                <h2>Completed Tasks</h2>
                <div className="tasks">
                  {completedTasks.length > 0 ? (
                    completedTasks.map((task) => <TaskCard key={task.id} task={task} onDelete={deleteTask} onToggle={toggleTask} />)
                  ) : (
                    <p className="empty-text">No completed tasks yet.</p>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default TaskList;
