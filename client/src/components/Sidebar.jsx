import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  PenSquare, 
  Calendar, 
  BarChart3, 
  Settings as SettingsIcon, 
  LogOut,
  User
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['super_admin', 'editor', 'viewer'] },
    { name: 'Compose', path: '/compose', icon: PenSquare, roles: ['super_admin', 'editor'] },
    { name: 'Scheduled Posts', path: '/scheduled', icon: Calendar, roles: ['super_admin', 'editor', 'viewer'] },
    { name: 'Analytics', path: '/analytics', icon: BarChart3, roles: ['super_admin', 'editor', 'viewer'] },
    { name: 'Settings', path: '/settings', icon: SettingsIcon, roles: ['super_admin', 'editor', 'viewer'] },
  ];

  // Filter items by user role
  const allowedNavItems = navItems.filter(item => !item.roles || item.roles.includes(user?.role));

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'super_admin':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'editor':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'viewer':
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  const formatRole = (role) => {
    if (!role) return '';
    return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <aside className="flex h-screen w-64 flex-col bg-brand-dark-sidebar text-slate-200">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white shadow-md">
            M
          </div>
          <span className="text-md font-bold tracking-tight text-white">Multi-Publisher</span>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1.5 px-4 py-6">
        {allowedNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Info & Footer */}
      <div className="mt-auto border-t border-slate-800 p-4 space-y-4">
        {user && (
          <div className="flex items-center space-x-3 px-2 py-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-300">
              <User className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-white">{user.email}</p>
              <span className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold mt-1 uppercase tracking-wide ${getRoleBadgeColor(user.role)}`}>
                {formatRole(user.role)}
              </span>
            </div>
          </div>
        )}
        
        <button
          onClick={logout}
          className="flex w-full items-center space-x-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors duration-150"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
