import { NavLink } from 'react-router-dom';

const iconWrap = (children) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" stroke="currentColor">
    {children}
  </svg>
);

const icons = {
  dashboard: iconWrap(<path d="M3 12h7V3H3v9zm0 9h7v-7H3v7zm11 0h7V12h-7v9zm0-18v7h7V3h-7z" strokeLinejoin="round" />),
  book: iconWrap(<path d="M12 6v13M6 8c2 0 4.5.7 6 2 1.5-1.3 4-2 6-2v11c-2 0-4.5.7-6 2-1.5-1.3-4-2-6-2V8z" strokeLinejoin="round" />),
  list: iconWrap(<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" strokeLinecap="round" />),
  queue: iconWrap(<path d="M4 6h16M4 12h16M4 18h7" strokeLinecap="round" />),
  sparkle: iconWrap(<path d="M12 3l1.9 4.9L19 9l-5.1 1.9L12 16l-1.9-4.9L5 9l5.1-1.9L12 3z" strokeLinejoin="round" />),
  users: iconWrap(<path d="M17 20a4 4 0 00-10 0M12 12a4 4 0 100-8 4 4 0 000 8zM21 20a4 4 0 00-3-3.87M17 4.13A4 4 0 0119 8" strokeLinecap="round" strokeLinejoin="round" />),
  stats: iconWrap(<path d="M3 3v18h18M8 17V10m5 7V6m5 11v-4" strokeLinecap="round" strokeLinejoin="round" />),
};

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
  }`;

const NAV = {
  patient: [
    { to: '/patient', label: 'Dashboard', icon: 'dashboard', end: true },
    { to: '/patient/book', label: 'Book Appointment', icon: 'book' },
    { to: '/patient/appointments', label: 'My Appointments', icon: 'list' },
    { to: '/patient/queue', label: 'Queue Status', icon: 'queue' },
    { to: '/patient/ai', label: 'AI Recommendations', icon: 'sparkle' },
  ],
  doctor: [
    { to: '/doctor', label: 'Dashboard', icon: 'dashboard', end: true },
    { to: '/doctor/queue', label: "Today's Queue", icon: 'queue' },
    { to: '/doctor/slots', label: 'Available Slots', icon: 'book' },
    { to: '/doctor/consultation', label: 'Consultation Screen', icon: 'list' },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
    { to: '/admin/doctors', label: 'Doctors', icon: 'users' },
    { to: '/admin/patients', label: 'Patients', icon: 'users' },
    { to: '/admin/analytics', label: 'Analytics', icon: 'stats' },
  ],
};

const Sidebar = ({ role }) => {
  const items = NAV[role] || [];
  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-100 min-h-screen px-3 py-6 hidden md:block">
      <div className="flex items-center gap-2 px-3 mb-8">
        <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">M</div>
        <span className="font-semibold text-slate-800">MediQueue</span>
      </div>
      <nav className="space-y-1">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
            {icons[item.icon]}
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
