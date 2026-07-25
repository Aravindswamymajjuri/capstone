import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Seal from './Seal.jsx';

const NAV = {
  admin: [
    ['/admin', 'Dashboard'],
    ['/admin/users', 'Users'],
    ['/admin/families', 'Families'],
    ['/admin/members', 'Members'],
    ['/admin/schemes', 'Schemes'],
    ['/admin/applications', 'Approvals'],
    ['/admin/certificates', 'Certificates'],
    ['/admin/audit', 'Audit'],
    ['/admin/ai', 'AI Tools'],
  ],
  staff: [
    ['/staff', 'Dashboard'],
    ['/staff/families', 'Families'],
    ['/staff/members', 'Members'],
    ['/staff/applications', 'Applications'],
    ['/staff/certificates', 'Certificates'],
  ],
  citizen: [
    ['/citizen', 'Dashboard'],
    ['/citizen/profile', 'My Profile'],
    ['/citizen/schemes', 'Schemes'],
    ['/citizen/applications', 'My Applications'],
    ['/citizen/assistant', 'AI Assistant'],
  ],
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = NAV[user?.role] || [];

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-20 border-b border-brand-800 bg-brand-900 text-brand-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2.5">
          <div className="flex items-center gap-2.5">
            <Seal size={30} className="text-accent-400" />
            <div className="leading-tight">
              <div className="font-display text-base font-semibold tracking-tight">GramSeva</div>
              <div className="text-[10px] uppercase tracking-widest text-brand-300">Panchayat Digital</div>
            </div>
          </div>

          <nav className="hidden flex-1 items-center gap-1 md:flex">
            {links.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === `/${user?.role}`}
                className={({ isActive }) =>
                  `rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                    isActive ? 'bg-brand-700 text-white' : 'text-brand-200 hover:bg-brand-800 hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-brand-300 sm:inline">
              <span className="capitalize text-brand-100">{user?.role}</span> · {user?.email}
            </span>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="rounded-md border border-brand-700 px-3 py-1 text-sm text-brand-100 hover:bg-brand-800"
            >
              Logout
            </button>
          </div>
        </div>

        {/* mobile nav */}
        <nav className="flex gap-1 overflow-x-auto border-t border-brand-800 px-3 py-1.5 md:hidden">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === `/${user?.role}`}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-md px-2.5 py-1 text-xs ${isActive ? 'bg-brand-700 text-white' : 'text-brand-200'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}
