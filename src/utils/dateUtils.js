export function toDateOnly(value) {
  if (!value) return null;
  return String(value).slice(0, 10);
}

export function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(value) {
  const dateOnly = toDateOnly(value);
  if (!dateOnly) return 'No due date';

  const [year, month, day] = dateOnly.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDueStatus(task) {
  const dueDate = toDateOnly(task?.dueDate || task?.due_date);
  if (!dueDate) return { label: 'No due date', className: 'no-date' };

  const today = getTodayString();
  if (task.completed) return { label: 'Completed', className: 'done' };
  if (dueDate < today) return { label: 'Overdue', className: 'overdue' };
  if (dueDate === today) return { label: 'Due today', className: 'today' };
  return { label: 'Upcoming', className: 'upcoming' };
}

export function buildMonthCalendar(tasks, monthOffset = 0) {
  const baseDate = new Date();
  const firstDay = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1);
  const calendarYear = firstDay.getFullYear();
  const calendarMonth = firstDay.getMonth();
  const monthLabel = firstDay.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const startBlankDays = firstDay.getDay();
  const today = getTodayString();

  const blanks = Array.from({ length: startBlankDays }, (_, index) => ({
    key: `blank-${index}`,
    blank: true,
  }));

  const days = Array.from({ length: totalDays }, (_, index) => {
    const day = index + 1;
    const date = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTasks = tasks.filter((task) => toDateOnly(task.dueDate || task.due_date) === date);

    return {
      key: date,
      blank: false,
      day,
      date,
      isToday: date === today,
      tasks: dayTasks,
    };
  });

  return { monthLabel, days: [...blanks, ...days] };
}
