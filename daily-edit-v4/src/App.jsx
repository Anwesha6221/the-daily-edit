import { useEffect, useMemo, useState } from "react";
import {
  Bell, CalendarDays, ChartNoAxesColumn, Check, CheckCheck, ChevronLeft,
  ChevronRight, CircleHelp, Flower2, LayoutDashboard, ListTodo, Menu,
  NotebookPen, Pencil, Plus, Repeat2, Search, Settings2, Sparkles,
  Trash2, X, Clock3, Cloud, Heart, Footprints, Droplets, BookOpen,
  Dumbbell, BriefcaseBusiness, GraduationCap, PartyPopper, Tag
} from "lucide-react";

const STORAGE_KEY = "daily-edit-v4-data";

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const dateOffset = (dateString, days) => {
  const d = new Date(`${dateString}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const monthOffset = (dateString, months) => {
  const [y, m, d] = dateString.split("-").map(Number);
  const target = new Date(y, m - 1 + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d, lastDay));
  return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`;
};

const starterData = () => ({
  tasks: [
    {
      id: crypto.randomUUID(), title: "Study Machine Learning", category: "Studies",
      date: todayISO(), time: "17:10", priority: "High", done: false,
      repeat: "None", createdAt: new Date().toISOString(), completedAt: null
    },
    {
      id: crypto.randomUUID(), title: "Plan weekly goals", category: "Personal",
      date: dateOffset(todayISO(), 3), time: "19:00", priority: "Medium", done: false,
      repeat: "Weekly", createdAt: new Date().toISOString(), completedAt: null
    },
    {
      id: crypto.randomUUID(), title: "Read for 20 minutes", category: "Personal",
      date: todayISO(), time: "20:00", priority: "Low", done: true,
      repeat: "Daily", createdAt: new Date().toISOString(), completedAt: new Date().toISOString()
    }
  ],
  habits: [
    { id: "walk", name: "Go for a walk", icon: "walk" },
    { id: "water", name: "Drink enough water", icon: "water" },
    { id: "study", name: "Study", icon: "study" },
    { id: "stretch", name: "Stretch", icon: "stretch" }
  ],
  habitChecks: {},
  notes: ""
});

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return starterData();
    const parsed = JSON.parse(saved);
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : starterData().habits,
      habitChecks: parsed.habitChecks || {},
      notes: typeof parsed.notes === "string" ? parsed.notes : ""
    };
  } catch {
    return starterData();
  }
}

const navItems = [
  { id: "Dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "Tasks", label: "Tasks", icon: ListTodo },
  { id: "Calendar", label: "Calendar", icon: CalendarDays },
  { id: "Reminders", label: "Reminders", icon: Bell },
  { id: "Habits", label: "Habits", icon: Repeat2 },
  { id: "Reports", label: "Reports", icon: ChartNoAxesColumn },
  { id: "Notes", label: "Notes", icon: NotebookPen }
];

const categories = ["Personal", "Work", "Studies", "Fitness", "Wedding", "Side Hustle"];
const priorities = ["High", "Medium", "Low"];
const repeats = ["None", "Daily", "Weekly", "Monthly"];

function nextRepeatDate(date, repeat) {
  if (repeat === "Daily") return dateOffset(date, 1);
  if (repeat === "Weekly") return dateOffset(date, 7);
  if (repeat === "Monthly") return monthOffset(date, 1);
  return null;
}

function prettyDate(date) {
  if (!date) return "";
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric"
  });
}

function App() {
  const [data, setData] = useState(loadData);
  const [page, setPage] = useState("Dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const [y, m] = todayISO().split("-").map(Number);
    return new Date(y, m - 1, 1);
  });
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission
  );
  const [toast, setToast] = useState("");

  const [form, setForm] = useState({
    title: "", category: "Studies", date: todayISO(), time: "18:30",
    priority: "Medium", repeat: "None"
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Browser reminders are checked while this app is open.
  useEffect(() => {
    const checkReminders = () => {
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
      const now = new Date();
      const date = todayISO();
      const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const alreadySent = JSON.parse(localStorage.getItem("daily-edit-v4-sent") || "{}");
      data.tasks.filter(t => !t.done && t.date === date && t.time === time).forEach(task => {
        const key = `${task.id}-${date}-${time}`;
        if (!alreadySent[key]) {
          new Notification("The Daily Edit reminder", {
            body: task.title,
            tag: key
          });
          alreadySent[key] = true;
        }
      });
      localStorage.setItem("daily-edit-v4-sent", JSON.stringify(alreadySent));
    };
    checkReminders();
    const interval = setInterval(checkReminders, 15000);
    return () => clearInterval(interval);
  }, [data.tasks]);

  const tasks = data.tasks;
  const completed = tasks.filter(t => t.done).length;
  const pending = tasks.filter(t => !t.done).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const todayTasks = tasks.filter(t => t.date === todayISO());
  const upcomingTasks = tasks
    .filter(t => !t.done && t.date >= todayISO())
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 5);

  const filteredTasks = useMemo(() => tasks.filter(task => {
    const matchesCategory = categoryFilter === "All" || task.category === categoryFilter;
    const matchesStatus = statusFilter === "All" ||
      (statusFilter === "Completed" ? task.done : !task.done);
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
    const matchesPage = page !== "Reminders" || !task.done;
    return matchesCategory && matchesStatus && matchesSearch && matchesPage;
  }), [tasks, categoryFilter, statusFilter, search, page]);

  const weeklyCompleted = tasks.filter(t => {
    if (!t.done || !t.completedAt) return false;
    const completedDate = new Date(t.completedAt);
    const diff = (Date.now() - completedDate.getTime()) / 86400000;
    return diff >= 0 && diff < 7;
  }).length;

  const updateData = (key, value) => setData(current => ({ ...current, [key]: value }));

  function openNewTask(date = todayISO()) {
    setEditingId(null);
    setForm({
      title: "", category: "Studies", date, time: "18:30",
      priority: "Medium", repeat: "None"
    });
    setShowTaskForm(true);
  }

  function openEditTask(task) {
    setEditingId(task.id);
    setForm({
      title: task.title, category: task.category, date: task.date,
      time: task.time, priority: task.priority, repeat: task.repeat
    });
    setShowTaskForm(true);
  }

  function saveTask(event) {
    event.preventDefault();
    if (!form.title.trim()) return;
    if (editingId) {
      updateData("tasks", tasks.map(t => t.id === editingId
        ? { ...t, ...form, title: form.title.trim() }
        : t
      ));
      setToast("Task updated ✨");
    } else {
      updateData("tasks", [...tasks, {
        id: crypto.randomUUID(), ...form, title: form.title.trim(),
        done: false, createdAt: new Date().toISOString(), completedAt: null
      }]);
      setToast("Task added to your planner ✿");
    }
    setShowTaskForm(false);
    setEditingId(null);
  }

  function toggleTask(task) {
    const nextDone = !task.done;
    const now = new Date().toISOString();
    let nextTasks = tasks.map(t => t.id === task.id
      ? { ...t, done: nextDone, completedAt: nextDone ? now : null }
      : t
    );

    // Completing a recurring task creates its next occurrence.
    if (nextDone && task.repeat !== "None") {
      const nextDate = nextRepeatDate(task.date, task.repeat);
      const exists = nextTasks.some(t =>
        t.title === task.title && t.date === nextDate && t.repeat === task.repeat && !t.done
      );
      if (!exists) {
        nextTasks.push({
          ...task, id: crypto.randomUUID(), date: nextDate, done: false,
          createdAt: now, completedAt: null
        });
      }
    }
    updateData("tasks", nextTasks);
  }

  function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    updateData("tasks", tasks.filter(t => t.id !== id));
    setToast("Task deleted");
  }

  async function enableNotifications() {
    if (typeof Notification === "undefined") {
      setToast("This browser does not support notifications.");
      return;
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    setToast(permission === "granted"
      ? "Browser notifications enabled ✨"
      : "Notifications were not enabled.");
  }

  function updateHabitCheck(habitId, checked) {
    const date = todayISO();
    const checks = { ...data.habitChecks, [date]: { ...(data.habitChecks[date] || {}), [habitId]: checked } };
    updateData("habitChecks", checks);
  }

  const todayChecks = data.habitChecks[todayISO()] || {};
  const checkedHabits = data.habits.filter(h => todayChecks[h.id]).length;

  const monthYear = calendarMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const calendarCells = useMemo(() => {
    const first = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
    const count = Math.ceil((startDay + daysInMonth) / 7) * 7;
    return Array.from({ length: count }, (_, i) => {
      const day = i - startDay + 1;
      return day < 1 || day > daysInMonth ? null :
        `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    });
  }, [calendarMonth]);

  function dayTaskColor(day) {
    const dayTasks = tasks.filter(t => t.date === day);
    if (!dayTasks.length) return "";
    if (dayTasks.every(t => t.done)) return "day-completed";
    if (dayTasks.some(t => !t.done && t.priority === "High")) return "day-high";
    if (dayTasks.some(t => !t.done && t.priority === "Medium")) return "day-medium";
    return "day-incomplete";
  }

  const iconForHabit = (icon) => {
    const props = { size: 18 };
    if (icon === "walk") return <Footprints {...props} />;
    if (icon === "water") return <Droplets {...props} />;
    if (icon === "study") return <BookOpen {...props} />;
    return <Dumbbell {...props} />;
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Flower2 size={25} /></div>
          <div>
            <div className="brand-name">the daily edit</div>
            <div className="brand-subtitle">YOUR LITTLE PLANNER</div>
          </div>
          <button className="icon-button mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="nav-list">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => { setPage(item.id); setMobileNavOpen(false); }}
              >
                <Icon size={18} strokeWidth={1.9} />
                <span>{item.label}</span>
                {item.id === "Reminders" && pending > 0 && <span className="nav-count">{pending}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-quote">
            <Sparkles size={17} />
            <p>Small steps still move you forward.</p>
          </div>
          <div className="profile-mini">
            <div className="avatar">✿</div>
            <div><strong>My planner</strong><span>One day at a time</span></div>
          </div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-scrim" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div>
          <div className="topbar-right">
            <div className="date-chip"><CalendarDays size={15} /> {new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</div>
            <button className="notification-top" onClick={enableNotifications} title="Enable browser notifications"><Bell size={17} /></button>
          </div>
        </header>

        <div className="content-wrap">
          {page === "Dashboard" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">TUESDAY, YOUR DAY IS YOURS</div>
                  <h1>Hello, sunshine <span>✿</span></h1>
                  <p>A little progress every day adds up. Let's make today count.</p>
                </div>
                <button className="primary-button" onClick={() => openNewTask()}><Plus size={17} /> Add a task</button>
              </section>

              <section className="stats-grid">
                <StatCard label="Total tasks" value={tasks.length} icon={<ListTodo />} tone="lilac" />
                <StatCard label="To do" value={pending} icon={<Clock3 />} tone="blue" />
                <StatCard label="Completed" value={completed} icon={<CheckCheck />} tone="green" />
                <StatCard label="Completion" value={`${progress}%`} icon={<Sparkles />} tone="peach" />
              </section>

              <div className="dashboard-grid">
                <section className="panel progress-panel">
                  <PanelHeading title="Today's progress" subtitle="Every little win counts" />
                  <div className="progress-number">{progress}<span>%</span></div>
                  <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
                  <div className="progress-foot"><span>{completed} completed</span><span>{pending} remaining</span></div>
                </section>

                <section className="panel habit-summary">
                  <PanelHeading title="Daily habits" subtitle={`${checkedHabits} of ${data.habits.length} checked today`} action={() => setPage("Habits")} actionLabel="View all" />
                  <div className="habit-mini-list">
                    {data.habits.slice(0, 4).map(h => (
                      <label className="habit-mini" key={h.id}>
                        <span className="habit-icon">{iconForHabit(h.icon)}</span>
                        <span>{h.name}</span>
                        <input type="checkbox" checked={!!todayChecks[h.id]} onChange={e => updateHabitCheck(h.id, e.target.checked)} />
                      </label>
                    ))}
                  </div>
                </section>

                <section className="panel today-panel">
                  <PanelHeading title="Today's focus" subtitle={prettyDate(todayISO())} action={() => setPage("Tasks")} actionLabel="All tasks" />
                  {todayTasks.length ? todayTasks.map(task => <TaskRow key={task.id} task={task} onToggle={toggleTask} onEdit={openEditTask} onDelete={deleteTask} compact />) : <EmptyState text="Nothing scheduled for today. Enjoy the breathing room!" />}
                </section>

                <section className="panel upcoming-panel">
                  <PanelHeading title="Coming up next" subtitle="Your next few tasks" action={() => setPage("Calendar")} actionLabel="Calendar" />
                  {upcomingTasks.length ? upcomingTasks.map(task => (
                    <div className="upcoming-row" key={task.id}>
                      <span className={`priority-dot ${task.priority.toLowerCase()}`} />
                      <div className="upcoming-copy"><strong>{task.title}</strong><span>{prettyDate(task.date)} · {task.time}</span></div>
                      <span className={`priority-pill ${task.priority.toLowerCase()}`}>{task.priority}</span>
                    </div>
                  )) : <EmptyState text="No upcoming tasks. You're all caught up!" />}
                </section>
              </div>
            </>
          )}

          {page === "Tasks" && (
            <>
              <PageHeading title="Your tasks" subtitle="Keep everything in one calm, organised place." action={<button className="primary-button" onClick={() => openNewTask()}><Plus size={17} /> New task</button>} />
              <section className="panel">
                <div className="task-toolbar">
                  <div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your tasks..." /></div>
                  <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} aria-label="Filter category">
                    <option>All</option>{categories.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter status">
                    <option>All</option><option>Completed</option><option>Pending</option>
                  </select>
                </div>
                <div className="task-list">
                  {filteredTasks.length ? filteredTasks.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map(task => (
                    <TaskRow key={task.id} task={task} onToggle={toggleTask} onEdit={openEditTask} onDelete={deleteTask} />
                  )) : <EmptyState text="No matching tasks. Add one to get started." />}
                </div>
              </section>
            </>
          )}

          {page === "Calendar" && (
            <>
              <PageHeading title="Calendar" subtitle="A little overview of what's coming up." action={<button className="primary-button" onClick={() => openNewTask(selectedDate)}><Plus size={17} /> Add task</button>} />
              <section className="panel calendar-panel">
                <div className="calendar-header">
                  <div><h2>{monthYear}</h2><p>Choose a date to see your plans</p></div>
                  <div className="calendar-arrows">
                    <button className="icon-button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}><ChevronLeft size={18} /></button>
                    <button className="icon-button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}><ChevronRight size={18} /></button>
                  </div>
                </div>
                <div className="calendar-grid">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <div className="calendar-weekday" key={d}>{d}</div>)}
                  {calendarCells.map((date, i) => date ? (
                    <button key={date} onClick={() => setSelectedDate(date)} className={`calendar-day ${selectedDate === date ? "selected" : ""} ${dayTaskColor(date)}`}>
                      <span>{Number(date.slice(-2))}</span>
                      {tasks.some(t => t.date === date) && <i />}
                    </button>
                  ) : <div className="calendar-day empty" key={`empty-${i}`} />)}
                </div>
                <div className="calendar-legend">
                  <span><i className="legend-green" /> Completed</span><span><i className="legend-blue" /> Incomplete</span><span><i className="legend-red" /> High priority</span>
                </div>
                <div className="selected-day-block">
                  <div className="selected-day-heading"><div><h3>{prettyDate(selectedDate)}</h3><p>Tasks scheduled for this day</p></div><button className="text-button" onClick={() => openNewTask(selectedDate)}><Plus size={15} /> Add task</button></div>
                  {tasks.filter(t => t.date === selectedDate).length
                    ? tasks.filter(t => t.date === selectedDate).map(task => <TaskRow key={task.id} task={task} onToggle={toggleTask} onEdit={openEditTask} onDelete={deleteTask} compact />)
                    : <EmptyState text="No tasks on this day." />}
                </div>
              </section>
            </>
          )}

          {page === "Reminders" && (
            <>
              <PageHeading title="Reminder centre" subtitle="Keep important things from slipping your mind." action={<button className="secondary-button" onClick={enableNotifications}><Bell size={16} /> {notificationPermission === "granted" ? "Notifications enabled" : "Enable notifications"}</button>} />
              <div className="info-banner"><Bell size={18} /><div><strong>Browser reminders</strong><span>Notifications are checked while this planner is open. Keep the tab open and allow browser notifications for reminders to appear.</span></div></div>
              <section className="panel">
                <PanelHeading title="Upcoming reminders" subtitle={`${pending} pending tasks`} />
                {tasks.filter(t => !t.done).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map(task => (
                  <div className={`reminder-row priority-bg-${task.priority.toLowerCase()}`} key={task.id}>
                    <div className="reminder-icon"><Bell size={17} /></div>
                    <div className="reminder-copy"><strong>{task.title}</strong><span>{prettyDate(task.date)} at {task.time} · {task.repeat === "None" ? "One-time" : `Repeats ${task.repeat.toLowerCase()}`}</span></div>
                    <span className={`priority-pill ${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <button className="icon-button" onClick={() => openEditTask(task)} aria-label="Edit reminder"><Pencil size={16} /></button>
                  </div>
                ))}
                {!pending && <EmptyState text="No pending reminders. Enjoy your peace of mind!" />}
              </section>
            </>
          )}

          {page === "Habits" && (
            <>
              <PageHeading title="Habit tracker" subtitle="Build small routines that make your days feel better." action={<button className="primary-button" onClick={() => {
                const name = window.prompt("Name your new habit:");
                if (name?.trim()) updateData("habits", [...data.habits, { id: crypto.randomUUID(), name: name.trim(), icon: "default" }]);
              }}><Plus size={17} /> Add habit</button>} />
              <section className="panel habits-panel">
                <div className="habit-progress-head"><div><h2>Today's habits</h2><p>{prettyDate(todayISO())}</p></div><div className="habit-score">{checkedHabits}/{data.habits.length}</div></div>
                <div className="progress-track"><div className="progress-fill green-fill" style={{ width: `${data.habits.length ? checkedHabits / data.habits.length * 100 : 0}%` }} /></div>
                {data.habits.map(habit => (
                  <div className="habit-full-row" key={habit.id}>
                    <span className="habit-icon large">{iconForHabit(habit.icon)}</span>
                    <div className="habit-full-copy"><strong>{habit.name}</strong><span>{todayChecks[habit.id] ? "Lovely work — completed today" : "One small step today"}</span></div>
                    <label className="switch"><input type="checkbox" checked={!!todayChecks[habit.id]} onChange={e => updateHabitCheck(habit.id, e.target.checked)} /><span /></label>
                    <button className="icon-button subtle" onClick={() => {
                      if (window.confirm(`Delete habit "${habit.name}"?`)) updateData("habits", data.habits.filter(h => h.id !== habit.id));
                    }} aria-label="Delete habit"><Trash2 size={15} /></button>
                  </div>
                ))}
              </section>
            </>
          )}

          {page === "Reports" && (
            <>
              <PageHeading title="Weekly report" subtitle="A gentle look at the progress you're making." />
              <div className="report-grid">
                <section className="panel report-main"><PanelHeading title="Your planner overview" subtitle="Current task list" /><div className="report-big-number">{progress}<span>%</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div><p className="muted">{completed} completed out of {tasks.length} tasks</p></section>
                <section className="panel"><PanelHeading title="This week" subtitle="Completed in the last 7 days" /><div className="report-big-number green-text">{weeklyCompleted}</div><p className="muted">Tasks completed during the last seven days</p></section>
                <section className="panel report-wide"><PanelHeading title="Priority breakdown" subtitle="Tasks by priority" />
                  {priorities.map(p => {
                    const count = tasks.filter(t => t.priority === p && !t.done).length;
                    return <div className="priority-report-row" key={p}><span className={`priority-dot ${p.toLowerCase()}`} /><strong>{p}</strong><div className="mini-track"><div className={`mini-fill ${p.toLowerCase()}`} style={{ width: `${pending ? count / pending * 100 : 0}%` }} /></div><span>{count}</span></div>;
                  })}
                </section>
                <section className="panel report-wide"><PanelHeading title="Category overview" subtitle="Where your tasks live" />
                  {categories.map(c => {
                    const count = tasks.filter(t => t.category === c).length;
                    if (!count) return null;
                    return <div className="category-report-row" key={c}><span>{c}</span><strong>{count}</strong></div>;
                  })}
                </section>
              </div>
            </>
          )}

          {page === "Notes" && (
            <>
              <PageHeading title="My notes" subtitle="A quiet space for thoughts, ideas and plans." />
              <section className="panel notes-panel">
                <div className="notes-title"><NotebookPen size={20} /><div><h2>My little notebook</h2><p>Your notes save automatically in this browser.</p></div></div>
                <textarea value={data.notes} onChange={e => updateData("notes", e.target.value)} placeholder={"Write your thoughts here...\n\n• Things to remember\n• Ideas for later\n• Weekly goals"} />
                <div className="notes-footer"><span><Cloud size={14} /> Saved locally in this browser</span><span>{data.notes.length} characters</span></div>
              </section>
            </>
          )}
        </div>
        <footer className="app-footer">made for your little everyday wins <Heart size={13} fill="currentColor" /></footer>
      </main>

      {showTaskForm && (
        <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowTaskForm(false); }}>
          <form className="task-modal" onSubmit={saveTask}>
            <div className="modal-heading"><div><span className="eyebrow">{editingId ? "MAKE A CHANGE" : "A NEW LITTLE PLAN"}</span><h2>{editingId ? "Edit task" : "Add a task"}</h2></div><button type="button" className="icon-button" onClick={() => setShowTaskForm(false)}><X size={19} /></button></div>
            <label className="field-label">Task name<input autoFocus required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="What would you like to get done?" /></label>
            <div className="form-two-col">
              <label className="field-label">Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
              <label className="field-label">Priority<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>{priorities.map(p => <option key={p}>{p}</option>)}</select></label>
            </div>
            <div className="form-two-col">
              <label className="field-label">Due date<input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></label>
              <label className="field-label">Reminder time<input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} /></label>
            </div>
            <label className="field-label">Repeat<select value={form.repeat} onChange={e => setForm({ ...form, repeat: e.target.value })}>{repeats.map(r => <option key={r}>{r}</option>)}</select><small>When you complete a repeating task, its next occurrence is added automatically.</small></label>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowTaskForm(false)}>Cancel</button><button className="primary-button" type="submit"><Check size={17} /> {editingId ? "Save changes" : "Add task"}</button></div>
          </form>
        </div>
      )}

      {toast && <div className="toast"><Check size={16} /> {toast}</div>}
    </div>
  );
}

function StatCard({ label, value, icon, tone }) {
  return <div className={`stat-card ${tone}`}><div className="stat-copy"><span>{label}</span><strong>{value}</strong></div><div className="stat-icon">{icon}</div></div>;
}

function PanelHeading({ title, subtitle, action, actionLabel }) {
  return <div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action && <button className="text-button" onClick={action}>{actionLabel} <ChevronRight size={15} /></button>}</div>;
}

function PageHeading({ title, subtitle, action }) {
  return <section className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</section>;
}

function EmptyState({ text }) {
  return <div className="empty-state"><div><Flower2 size={23} /></div><p>{text}</p></div>;
}

function TaskRow({ task, onToggle, onEdit, onDelete, compact = false }) {
  return (
    <div className={`task-row ${task.done ? "is-done" : `priority-${task.priority.toLowerCase()}`} ${compact ? "compact" : ""}`}>
      <label className="task-check"><input type="checkbox" checked={task.done} onChange={() => onToggle(task)} /><span><Check size={13} /></span></label>
      <div className="task-row-main"><strong>{task.title}</strong><div className="task-meta"><span>{task.category}</span><i /> <span>{prettyDate(task.date)}</span><i /> <span>{task.time}</span>{task.repeat !== "None" && <><i /><span><Repeat2 size={12} /> {task.repeat}</span></>}</div></div>
      <span className={`priority-pill ${task.done ? "completed" : task.priority.toLowerCase()}`}>{task.done ? "Completed" : task.priority}</span>
      <div className="task-actions"><button className="icon-button" onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={15} /></button><button className="icon-button danger-hover" onClick={() => onDelete(task.id)} aria-label="Delete task"><Trash2 size={15} /></button></div>
    </div>
  );
}

export default App;
