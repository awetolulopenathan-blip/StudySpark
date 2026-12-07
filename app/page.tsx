'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronDown,
  Circle, Clock3, Coffee, Command, Flame, GraduationCap, LayoutDashboard, Lightbulb,
  ListTodo, Menu, MoreHorizontal, Plus, Search, Settings2, Sparkles, Target, Timer,
  X, Zap,
} from 'lucide-react';

type Assignment = { id: string; title: string; course: string; due: string; priority: 'High' | 'Medium' | 'Low'; estimate: number; done: boolean };
type Course = { name: string; color: string; short: string };
const courses: Course[] = [
  { name: 'Biology 101', color: '#78a98a', short: 'BIO' },
  { name: 'Modern History', color: '#d99872', short: 'HIS' },
  { name: 'Statistics', color: '#8e8ad2', short: 'STA' },
  { name: 'Creative Writing', color: '#d989a2', short: 'WRI' },
];
const starterAssignments: Assignment[] = [
  { id: 'a1', title: 'Cell structure lab report', course: 'Biology 101', due: '2026-12-09', priority: 'High', estimate: 90, done: false },
  { id: 'a2', title: 'Read chapter 8 + notes', course: 'Modern History', due: '2026-12-09', priority: 'Medium', estimate: 45, done: false },
  { id: 'a3', title: 'Problem set 06', course: 'Statistics', due: '2026-12-11', priority: 'High', estimate: 60, done: false },
  { id: 'a4', title: 'Submit short story draft', course: 'Creative Writing', due: '2026-12-13', priority: 'Low', estimate: 120, done: false },
  { id: 'a5', title: 'Review lecture slides', course: 'Biology 101', due: '2026-12-15', priority: 'Medium', estimate: 30, done: true },
];
const initialPrompts = [
  'Explain photosynthesis like I’m new to biology',
  'Make a 5-question quiz from my notes',
  'Help me break down a big assignment',
];
const today = new Date();
const dateString = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const isoToday = dateString(today);
const courseColor = (name: string) => courses.find((course) => course.name === name)?.color ?? '#8e8ad2';
const fmtDue = (value: string) => {
  const date = new Date(`${value}T12:00:00`);
  const diff = Math.round((new Date(`${value}T12:00:00`).getTime() - new Date(`${isoToday}T12:00:00`).getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function Home() {
  const [assignments, setAssignments] = useState<Assignment[]>(starterAssignments);
  const [hydrated, setHydrated] = useState(false);
  const [activeNav, setActiveNav] = useState('Overview');
  const [filter, setFilter] = useState('All tasks');
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showHelper, setShowHelper] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCourse, setNewCourse] = useState(courses[0].name);
  const [newDue, setNewDue] = useState(isoToday);
  const [newPriority, setNewPriority] = useState<Assignment['priority']>('Medium');
  const [activePrompt, setActivePrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [seconds, setSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('studyspark-assignments');
      if (saved) setAssignments(JSON.parse(saved) as Assignment[]);
    } catch { /* Start with sample assignments if local storage is unavailable. */ }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) localStorage.setItem('studyspark-assignments', JSON.stringify(assignments));
  }, [assignments, hydrated]);
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) { setTimerRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const pending = assignments.filter((item) => !item.done);
  const upcoming = pending.filter((item) => item.due >= isoToday).sort((a, b) => a.due.localeCompare(b.due));
  const dueToday = pending.filter((item) => item.due === isoToday).length;
  const completed = assignments.filter((item) => item.done).length;
  const visibleAssignments = useMemo(() => assignments.filter((item) => {
    const matchesQuery = `${item.title} ${item.course}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'All tasks' || (filter === 'Upcoming' && !item.done && item.due >= isoToday) || (filter === 'Completed' && item.done);
    return matchesQuery && matchesFilter;
  }).sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due)), [assignments, filter, query]);
  const toggleAssignment = (id: string) => setAssignments((list) => list.map((item) => item.id === id ? { ...item, done: !item.done } : item));
  const addAssignment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    setAssignments((list) => [{ id: `${Date.now()}`, title: newTitle.trim(), course: newCourse, due: newDue, priority: newPriority, estimate: 60, done: false }, ...list]);
    setNewTitle(''); setShowAdd(false);
  };
  const startPrompt = (prompt: string) => {
    setActivePrompt(prompt); setAnswer(''); setShowHelper(true);
    const lower = prompt.toLowerCase();
    if (lower.includes('break down') || lower.includes('assignment')) {
      setAnswer('Let’s make it feel manageable. Try this:\n\n1. Read the prompt and highlight what you need to deliver.\n2. Gather your notes and list the key ideas.\n3. Create a rough outline before writing.\n4. Work in a 25-minute focus session, then take a 5-minute break.\n5. Review your work against the original requirements.\n\nWhat’s the assignment about? We can make these steps more specific.');
    } else if (lower.includes('quiz') || lower.includes('question')) {
      setAnswer('Here’s a quick active-recall routine:\n\n1. Close your notes and write down everything you remember.\n2. Turn each heading into a question.\n3. Answer in your own words, then check what you missed.\n4. Revisit tricky questions tomorrow.\n\nAdd your topic or notes to make a tailored practice quiz.');
    } else {
      setAnswer('Let’s learn it step by step. Start by explaining what you already know about this topic, even if it’s just a little. Then:\n\n• Identify the key idea and define unfamiliar terms.\n• Connect it to a real-world example.\n• Try explaining it back in your own words.\n\nThis demo helper works offline. For a tailored explanation, add your class notes or the specific concept you’re studying.');
    }
  };
  const askHelper = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = activePrompt.trim();
    if (!prompt) return;
    startPrompt(prompt);
  };
  const changeTimerMode = (mode: 'focus' | 'break') => { setTimerMode(mode); setTimerRunning(false); setSeconds(mode === 'focus' ? 25 * 60 : 5 * 60); };
  const timeLabel = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#overview" onClick={() => setActiveNav('Overview')}><span className="brand-mark"><Sparkles size={20} fill="currentColor" /></span><span>study<span className="brand-bold">spark</span></span></a>
        <div className="workspace-label">YOUR SPACE <button aria-label="Workspace options"><MoreHorizontal size={17} /></button></div>
        <nav className="main-nav" aria-label="Main navigation">
          {[['Overview', LayoutDashboard], ['Assignments', ListTodo], ['Study planner', CalendarDays]].map(([label, Icon]) => {
            const title = label as string; const NavIcon = Icon as typeof LayoutDashboard;
            return <button key={title} className={`nav-item ${activeNav === title ? 'nav-active' : ''}`} onClick={() => { setActiveNav(title); setMobileMenu(false); }}><NavIcon size={18} strokeWidth={1.8} /><span>{title}</span>{title === 'Assignments' && <span className="nav-count">{pending.length}</span>}</button>;
          })}
        </nav>
        <div className="course-heading"><span>YOUR COURSES</span><button aria-label="Add course" onClick={() => alert('Course management is coming soon!')}><Plus size={16} /></button></div>
        <div className="course-list">{courses.map((course) => <button key={course.name} className="course-link" onClick={() => { setActiveNav('Assignments'); setFilter('All tasks'); setQuery(course.name); }}><span className="course-dot" style={{ background: course.color }} />{course.name}</button>)}</div>
        <div className="sidebar-bottom">
          <div className="weekly-card"><div className="weekly-top"><span>THIS WEEK</span><Flame size={15} color="#e6a56c" /></div><div className="weekly-number">{completed}<span> / {assignments.length}</span></div><div className="weekly-caption">tasks completed</div><div className="progress-track"><span style={{ width: `${assignments.length ? completed / assignments.length * 100 : 0}%` }} /></div><div className="weekly-foot"><span>Keep your momentum going</span><Zap size={14} color="#e6a56c" /></div></div>
          <button className="nav-item settings-link" onClick={() => alert('You’re all set! Your data is saved on this device.')}><Settings2 size={18} /><span>Settings</span></button>
          <div className="profile"><div className="avatar">S</div><div className="profile-copy"><strong>Student</strong><span>Keep shining ✨</span></div><MoreHorizontal size={18} className="profile-more" /></div>
        </div>
      </aside>
      {mobileMenu && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
      <section className="main-content" id="overview">
        <header className="topbar"><button className="mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu size={21} /></button><div className="breadcrumb">My workspace <ArrowRight size={14} /> <span>{activeNav}</span></div><div className="topbar-actions"><label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..." /><kbd><Command size={11} /> K</kbd></label><button className="avatar top-avatar" aria-label="Profile">S</button></div></header>
        <div className="page-wrap">
          <div className="welcome-row"><div><div className="eyebrow">MONDAY, DECEMBER 7</div><h1>{activeNav === 'Overview' ? 'A little progress goes a long way.' : activeNav}</h1><p className="welcome-sub">You’ve got this. Let’s make today count <span>✦</span></p></div><button className="primary-button" onClick={() => setShowAdd(true)}><Plus size={17} /> Add assignment</button></div>
          <div className="stats-grid">
            <article className="stat-card"><div className="stat-icon icon-lilac"><ListTodo size={18} /></div><span className="stat-label">IN PROGRESS</span><strong>{pending.length.toString().padStart(2, '0')}</strong><span className="stat-note">{pending.length === 1 ? 'assignment' : 'assignments'} to tackle</span></article>
            <article className="stat-card"><div className="stat-icon icon-peach"><Clock3 size={18} /></div><span className="stat-label">DUE TODAY</span><strong>{dueToday.toString().padStart(2, '0')}</strong><span className="stat-note">One step at a time</span></article>
            <article className="stat-card"><div className="stat-icon icon-green"><CheckCircle2 size={18} /></div><span className="stat-label">COMPLETED</span><strong>{completed.toString().padStart(2, '0')}</strong><span className="stat-note">Look at you go ✨</span></article>
            <article className="stat-card"><div className="stat-icon icon-yellow"><Flame size={18} /></div><span className="stat-label">STUDY STREAK</span><strong>3<span className="stat-suffix"> days</span></strong><span className="stat-note">You’re building a habit</span></article>
          </div>
          <div className="content-grid">
            <section className="panel assignments-panel"><div className="panel-heading"><div><div className="panel-title">Your assignments <span className="heading-count">{pending.length}</span></div><div className="panel-subtitle">A clear plan makes everything easier.</div></div><button className="text-button" onClick={() => { setActiveNav('Assignments'); setFilter('All tasks'); }}>View all <ArrowRight size={15} /></button></div>
              <div className="filter-tabs">{['All tasks', 'Upcoming', 'Completed'].map((tab) => <button key={tab} onClick={() => setFilter(tab)} className={filter === tab ? 'filter-active' : ''}>{tab}{tab === 'All tasks' && <span>{assignments.length}</span>}</button>)}</div>
              <div className="assignment-list">{visibleAssignments.length === 0 ? <div className="empty-state"><CheckCircle2 size={25} /><strong>Nothing on this list</strong><span>Try another filter or add an assignment.</span></div> : visibleAssignments.map((item) => <article className={`assignment-row ${item.done ? 'assignment-done' : ''}`} key={item.id}><button className={`check-button ${item.done ? 'checked' : ''}`} aria-label={item.done ? `Mark ${item.title} incomplete` : `Complete ${item.title}`} onClick={() => toggleAssignment(item.id)}>{item.done ? <Check size={14} /> : <Circle size={19} />}</button><span className="assignment-course-dot" style={{ background: courseColor(item.course) }} /><div className="assignment-main"><div className="assignment-name">{item.title}</div><div className="assignment-meta">{item.course}<span>·</span><span className={`priority priority-${item.priority.toLowerCase()}`}>{item.priority} priority</span></div></div><div className={`due-date ${item.due < isoToday && !item.done ? 'overdue' : ''}`}>{fmtDue(item.due)}</div><button className="row-more" aria-label="Assignment options" onClick={() => setAssignments((list) => list.filter((entry) => entry.id !== item.id))}><MoreHorizontal size={18} /></button></article>)}</div>
              <button className="add-task-row" onClick={() => setShowAdd(true)}><span><Plus size={16} /></span> Add a task to your list</button>
            </section>
            <aside className="right-column">
              <section className="focus-card"><div className="focus-top"><div><div className="focus-kicker"><span className="live-dot" /> YOUR FOCUS SPACE</div><h2>One thing at a time.</h2><p>A little focus goes a long way.</p></div><div className="focus-icon"><Target size={20} /></div></div><div className="timer-display"><div className="timer-ring"><div className="timer-inner"><span>{timeLabel}</span><small>{timerMode === 'focus' ? 'FOCUS' : 'BREAK'}</small></div></div></div><div className="timer-modes"><button className={timerMode === 'focus' ? 'mode-selected' : ''} onClick={() => changeTimerMode('focus')}><BookOpen size={13} /> Focus</button><button className={timerMode === 'break' ? 'mode-selected' : ''} onClick={() => changeTimerMode('break')}><Coffee size={13} /> Short break</button></div><button className="timer-button" onClick={() => { if (seconds === 0) setSeconds(timerMode === 'focus' ? 25 * 60 : 5 * 60); setTimerRunning(!timerRunning); }}>{timerRunning ? 'Pause session' : seconds === 0 ? 'Start again' : 'Start focus session'} {!timerRunning && <ArrowRight size={15} />}</button><div className="focus-tip"><Lightbulb size={14} /> Try 25 minutes of focus, then take a break.</div></section>
              <section className="helper-card"><div className="helper-heading"><div className="helper-icon"><Sparkles size={16} /></div><div><strong>Study buddy</strong><span>Here to help you learn</span></div><span className="helper-status">READY</span></div><p>What are you working on today?</p><form className="helper-input" onSubmit={askHelper}><input value={activePrompt} onChange={(event) => setActivePrompt(event.target.value)} placeholder="Ask me anything..." aria-label="Ask your study buddy" /><button aria-label="Ask study buddy" type="submit"><ArrowRight size={16} /></button></form><div className="prompt-list">{initialPrompts.map((prompt) => <button key={prompt} onClick={() => startPrompt(prompt)}>{prompt}<ArrowDown size={12} /></button>)}</div><div className="helper-foot"><Sparkles size={12} /> Helps you understand, not just get answers.</div></section>
            </aside>
          </div>
          <section className="bottom-row"><div className="section-heading"><div><h2>Your week at a glance</h2><p>Small steps add up to big things.</p></div><button className="text-button" onClick={() => setActiveNav('Study planner')}>Open planner <ArrowRight size={15} /></button></div><div className="week-card"><div className="week-days">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => <div className="day-column" key={day}><span className="day-label">{day}</span><div className={`day-circle ${index === 0 ? 'day-today' : ''}`}>{index + 7}</div><div className="day-markers">{index === 1 && <i style={{ background: '#d99872' }} />}{index === 3 && <><i style={{ background: '#8e8ad2' }} /><i style={{ background: '#78a98a' }} /></>}{index === 5 && <i style={{ background: '#d989a2' }} />}</div></div>)}</div><div className="week-summary"><span className="summary-dot" />{upcoming.length} upcoming {upcoming.length === 1 ? 'assignment' : 'assignments'}<span className="summary-separator">·</span><span className="summary-dot summary-dot-green" />{completed} completed</div></div></section>
          <footer className="footer"><span>Made for curious minds <span>✦</span></span><span>Your progress is saved on this device</span></footer>
        </div>
      </section>
      {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="add-title" onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><span className="modal-kicker">A LITTLE CLOSER TO DONE</span><h2 id="add-title">Add an assignment</h2></div><button className="modal-close" onClick={() => setShowAdd(false)} aria-label="Close"><X size={19} /></button></div><form onSubmit={addAssignment}><label className="field-label">What do you need to do?<input autoFocus required value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="e.g. Read chapter 4" /></label><div className="form-two"><label className="field-label">Course<select value={newCourse} onChange={(event) => setNewCourse(event.target.value)}>{courses.map((course) => <option key={course.name}>{course.name}</option>)}</select><ChevronDown className="select-chevron" size={15} /></label><label className="field-label">Due date<input type="date" value={newDue} onChange={(event) => setNewDue(event.target.value)} /></label></div><label className="field-label">Priority<select value={newPriority} onChange={(event) => setNewPriority(event.target.value as Assignment['priority'])}><option>High</option><option>Medium</option><option>Low</option></select></label><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowAdd(false)}>Cancel</button><button className="primary-button" type="submit"><Plus size={16} /> Add assignment</button></div></form></section></div>}
      {showHelper && <div className="modal-backdrop" onClick={() => setShowHelper(false)}><section className="modal helper-modal" role="dialog" aria-modal="true" aria-labelledby="helper-title" onClick={(event) => event.stopPropagation()}><div className="modal-header"><div className="helper-modal-title"><div className="helper-icon"><Sparkles size={17} /></div><div><span className="modal-kicker">YOUR OFFLINE STUDY BUDDY</span><h2 id="helper-title">Let’s figure it out.</h2></div></div><button className="modal-close" onClick={() => setShowHelper(false)} aria-label="Close"><X size={19} /></button></div><form className="helper-modal-form" onSubmit={askHelper}><input value={activePrompt} onChange={(event) => setActivePrompt(event.target.value)} placeholder="What are you studying?" /><button type="submit"><ArrowRight size={17} /></button></form>{answer && <div className="helper-answer"><div className="answer-label"><Sparkles size={14} /> A helpful place to start</div><p>{answer}</p><div className="answer-note">This is a built-in study guide, not an AI service. Your information stays on this device.</div></div>}<button className="cancel-button helper-done" onClick={() => setShowHelper(false)}>Done for now</button></section></div>}
    </main>
  );
}
