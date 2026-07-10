import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice.js';
import { 
  LayoutDashboard, 
  User, 
  Settings, 
  LogOut, 
  ShieldCheck, 
  Users, 
  Calendar, 
  FileText,
  Landmark,
  Home
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      roles: ['Admin', 'HOD', 'Teacher']
    },
    {
      name: 'Manage Teachers',
      path: '/teachers',
      icon: Users,
      roles: ['Admin', 'HOD']
    },
    {
      name: 'Manage Departments',
      path: '/departments',
      icon: Landmark,
      roles: ['Admin', 'HOD']
    },
    {
      name: 'Manage Rooms',
      path: '/rooms',
      icon: Home,
      roles: ['Admin', 'HOD']
    },
    {
      name: 'Manage Exams',
      path: '/exams',
      icon: Calendar,
      roles: ['Admin', 'HOD']
    },
    {
      name: 'Manage Assignments',
      path: '/assignments',
      icon: ShieldCheck,
      roles: ['Admin', 'HOD']
    },
    {
      name: 'My Duties',
      path: '/my-duties',
      icon: ShieldCheck,
      roles: ['Teacher']
    },
    {
      name: 'Leave Requests',
      path: '/leaves',
      icon: FileText,
      roles: ['Admin', 'HOD', 'Teacher']
    },
    {
      name: 'My Profile',
      path: '/profile',
      icon: User,
      roles: ['Admin', 'HOD', 'Teacher']
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: Settings,
      roles: ['Admin']
    }
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-400 flex flex-col h-full z-20">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800 text-white font-bold">
        <ShieldCheck className="h-6 w-6 text-primary-500" />
        <span>SIMS Panel</span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                  : 'hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout footer */}
      <div className="p-4 border-t border-slate-800 space-y-4">
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold text-white border border-slate-700">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-red-950/20 hover:text-red-400 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
