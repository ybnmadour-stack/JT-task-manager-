import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getToken } from '../services/api';
import { buildMonthCalendar, formatDisplayDate, getDueStatus } from '../utils/dateUtils';

function Calendar() {
  const [tasks, setTasks] = useState([]);
  const [monthOffset, setMonthOffset] = useState(0);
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

  const calendar = useMemo(() => buildMonthCalendar(tasks, monthOffset), [tasks, monthOffset]);
  const selectedMonthTasks = useMemo(() => (
    calendar.days
      .filter((day) => !day.blank)
      .flatMap((day) => day.tasks)
      .sort((a, b) => String(a.dueDate || '').localeCompare(String(b.dueDate || '')))
  ), [calendar]);

  return (
    <main className="page dashboard-page">
      <section className="TASKS-TO-DO dashboard-card">
        <div className="dashboard-header">
          <div>
            <h1>Task Calendar</h1>
            <p>See exactly when each task is due.</p>
          </div>
          <Link className="add-link" to="/add">+ Add Task</Link>
        </div>

        {error && <p className="error">{error}</p>}

        {!getToken() ? (
          <p><Link to="/login">Login</Link> to view the calendar.</p>
        ) : loading ? (
          <p>Loading calendar...</p>
        ) : (
          <div className="calendar-page-grid">
            <section className="calendar-card full-calendar-card">
              <div className="calendar-controls">
                <button type="button" onClick={() => setMonthOffset((value) => value - 1)}>← Prev</button>
                <h2>{calendar.monthLabel}</h2>
                <button type="button" onClick={() => setMonthOffset((value) => value + 1)}>Next →</button>
              </div>

              <div className="week-days">
                <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
              </div>

              <div className="calendar-grid calendar-grid-large">
                {calendar.days.map((item) => (
                  <div key={item.key} className={`calendar-day ${item.blank ? 'blank-day' : ''} ${item.isToday ? 'today-box' : ''} ${item.tasks?.length ? 'has-task' : ''}`}>
                    {!item.blank && (
                      <>
                        <strong>{item.day}</strong>
                        {item.tasks.slice(0, 3).map((task) => <small key={task.id}>{task.title}</small>)}
                        {item.tasks.length > 3 && <small>+{item.tasks.length - 3} more</small>}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="month-list-card">
              <h2>Tasks this month</h2>
              {selectedMonthTasks.length ? (
                selectedMonthTasks.map((task) => {
                  const dueStatus = getDueStatus(task);
                  return (
                    <div key={task.id} className="mini-task-row">
                      <div>
                        <strong>{task.title}</strong>
                        <p>{formatDisplayDate(task.dueDate || task.due_date)}</p>
                      </div>
                      <span className={`status-pill ${dueStatus.className}`}>{dueStatus.label}</span>
                    </div>
                  );
                })
              ) : (
                <p className="empty-text">No tasks due in this month.</p>
              )}
            </section>
          </div>
        )}
      </section>
    </main>
  );
}

export default Calendar;
