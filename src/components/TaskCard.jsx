import { Link } from 'react-router-dom';
import { formatDisplayDate, getDueStatus } from '../utils/dateUtils';

function TaskCard({ task, onDelete, onToggle }) {
  const dueDate = task.dueDate || task.due_date;
  const dueStatus = getDueStatus(task);

  return (
    <div className={`task ${task.completed ? 'task-completed' : ''} ${dueStatus.className}`}>
      <div className="task-info">
        <div className="task-title-row">
          <span className="task-name">{task.title}</span>
          <span className={`status-pill ${dueStatus.className}`}>{dueStatus.label}</span>
        </div>

        {task.description && <p className="task-description">{task.description}</p>}
        <p className="task-date">Due: {formatDisplayDate(dueDate)}</p>
      </div>

      <div className="actions">
        <Link className="small-link" to={`/details/${task.id}`}>View</Link>
        <button type="button" onClick={() => onToggle(task)}>{task.completed ? '↺' : '✔'}</button>
        <button type="button" onClick={() => onDelete(task.id)}>🗑</button>
      </div>
    </div>
  );
}

export default TaskCard;
