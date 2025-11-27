import React from 'react';
import { User } from '../types';
import { Bell, UserCircle } from 'lucide-react';

interface HeaderProps {
  user: User;
  pendingCount: number;
}

const Header: React.FC<HeaderProps> = ({ user, pendingCount }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 fixed top-0 right-0 left-64 z-10 no-print">
      <div className="flex items-center">
        <h2 className="text-lg font-semibold text-slate-700">ยินดีต้อนรับ, คุณ{user.name}</h2>
        <span className="ml-3 px-2 py-0.5 rounded-full bg-slate-100 text-xs font-medium text-slate-500 border border-slate-200">
          {user.position}
        </span>
      </div>

      <div className="flex items-center space-x-6">
        <div className="relative cursor-pointer group">
          <Bell size={24} className="text-slate-500 group-hover:text-emerald-600 transition-colors" />
          {pendingCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
              {pendingCount}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3 pl-6 border-l border-slate-200">
            <div className="text-right hidden md:block">
                <p className="text-sm font-medium text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500">{user.department}</p>
            </div>
            <UserCircle size={36} className="text-slate-400" />
        </div>
      </div>
    </header>
  );
};

export default Header;