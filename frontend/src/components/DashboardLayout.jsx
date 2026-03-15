import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, FileUp, History, Settings, LogOut, Cpu } from 'lucide-react';

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'New Scan', path: '/dashboard/scan', icon: FileUp },
    { name: 'History', path: '/dashboard/history', icon: History },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <div className="h-9 w-9 rounded-xl bg-sky-500 flex items-center justify-center">
            <Cpu className="text-slate-950" size={20} />
          </div>
          <div className="ml-3">
            <span className="text-base font-semibold tracking-tight text-slate-50">
              AI Resume Studio
            </span>
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500 mt-0.5">
              ATS powered insights
            </p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/dashboard'} // exact match for root
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-sky-600/15 text-sky-200 border border-sky-500/40'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                }`
              }
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <div className="flex items-center mb-4 px-3">
            <div className="h-9 w-9 rounded-xl bg-sky-600 flex items-center justify-center text-slate-950 font-semibold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="ml-3 truncate">
              <p className="text-sm font-medium text-slate-50 truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center px-3 py-2.5 text-xs font-medium text-rose-300 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/40 transition-colors duration-150"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="h-16 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-10 sticky top-0 z-10">
           <h1 className="text-lg font-semibold tracking-tight text-slate-50">
              Resume Intelligence Dashboard
           </h1>
           <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
             Gemini • ATS Optimized
           </p>
        </div>
        <div className="p-8 max-w-6xl mx-auto space-y-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
