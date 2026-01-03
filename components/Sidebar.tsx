
import React from 'react';
import { NAV_ITEMS } from '../constants';
import { User } from '../types';
import { LogOut, Shield } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, currentUser, onLogout }) => {
  // تصفية العناصر بناءً على مصفوفة الصلاحيات الخاصة بالمستخدم
  const filteredNavItems = NAV_ITEMS.filter(item => 
    currentUser.permissions.includes(item.requiredPermission)
  );

  const getRoleLabel = (role: string) => {
    switch(role) {
      case 'SUPER_ADMIN': return 'مدير نظام';
      case 'MANAGER': return 'مدير مالي';
      case 'ACCOUNTANT': return 'محاسب';
      case 'ENGINEER': return 'مهندس مشروع';
      case 'CUSTOM': return 'صلاحيات مخصصة';
      default: return role;
    }
  };

  return (
    <div className="h-screen w-64 bg-slate-900 text-white flex flex-col fixed right-0 top-0 shadow-xl z-20 transition-all duration-300 no-print">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl uppercase shadow-lg shadow-indigo-500/20">
          E
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">EMDAD ERP</h1>
          <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest">Enterprise Edition</p>
        </div>
      </div>
      
      <nav className="flex-1 mt-6 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        {filteredNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
              activeTab === item.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`${activeTab === item.id ? 'text-white' : 'text-slate-500 group-hover:text-indigo-400'}`}>
              {item.icon}
            </span>
            <span className="font-bold text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-800 space-y-4">
        <div className="bg-slate-800/40 p-4 rounded-2xl border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black border border-white/10">
              {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black truncate text-white">{currentUser.name}</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase flex items-center gap-1">
                <Shield size={10} className="text-indigo-400" /> {getRoleLabel(currentUser.role)}
              </p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all text-[10px] font-black"
          >
            <LogOut size={14} /> تسجيل الخروج
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
