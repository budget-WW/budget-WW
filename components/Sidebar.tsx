import React from 'react';
import { LayoutDashboard, Package, FileText, ClipboardList, PieChart, LogOut, School, Users } from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  currentUserRole: UserRole;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, currentUserRole, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'ภาพรวมระบบ', icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.TEACHER] },
    { id: 'inventory', label: 'คลังพัสดุ', icon: Package, roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.TEACHER] },
    { id: 'request-form', label: 'ขอเบิกพัสดุ', icon: FileText, roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.TEACHER] },
    { id: 'requests-list', label: 'รายการคำขอเบิก', icon: ClipboardList, roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.TEACHER] },
    { id: 'reports', label: 'รายงาน', icon: PieChart, roles: [UserRole.ADMIN, UserRole.STAFF] },
    { id: 'user-management', label: 'จัดการผู้ใช้', icon: Users, roles: [UserRole.ADMIN] },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 z-20 shadow-xl transition-all duration-300 no-print">
      <div className="p-6 border-b border-slate-700 flex flex-col items-center">
        <School size={48} className="mb-3 text-emerald-400" />
        <h1 className="text-xl font-bold text-center leading-tight">ระบบบริหารพัสดุ<br/><span className="text-sm font-normal text-slate-400">โรงเรียนวัดสังเวช</span></h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
            if (!item.roles.includes(currentUserRole)) return null;
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-md' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button 
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-red-900/50 hover:text-red-200 transition-colors"
        >
          <LogOut size={20} />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;