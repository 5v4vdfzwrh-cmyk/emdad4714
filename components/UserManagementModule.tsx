
import React, { useState, useEffect } from 'react';
import { 
  UserPlus, UserCog, Trash2, Edit2, 
  CheckCircle2, XCircle, Search, 
  Key, Save, ShieldCheck, Lock, 
  Eye, EyeOff, Check, AlertCircle
} from 'lucide-react';
import { User, UserRole, AppPermission } from '../types';

interface UserManagementModuleProps {
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (id: string, data: Partial<User>) => void;
  onDeleteUser: (id: string) => void;
  onSwitchUser: (user: User) => void;
}

const ALL_PERMISSIONS: { id: AppPermission; label: string }[] = [
  { id: 'VIEW_DASHBOARD', label: 'عرض لوحة التحكم' },
  { id: 'MANAGE_OWNERS', label: 'إدارة الملاك ورأس المال' },
  { id: 'MANAGE_TENDERS', label: 'إدارة المناقصات' },
  { id: 'MANAGE_COST_CENTERS', label: 'إدارة مراكز التكلفة' },
  { id: 'MANAGE_EXPENSES', label: 'تسجيل المصروفات' },
  { id: 'VIEW_REPORTS', label: 'عرض التقارير المالية' },
  { id: 'MANAGE_USERS', label: 'إدارة مستخدمي النظام' },
  { id: 'USE_AI', label: 'استخدام التحليل الذكي' },
];

const ROLE_PRESETS: Record<UserRole, AppPermission[]> = {
  SUPER_ADMIN: ['VIEW_DASHBOARD', 'MANAGE_OWNERS', 'MANAGE_TENDERS', 'MANAGE_COST_CENTERS', 'MANAGE_EXPENSES', 'VIEW_REPORTS', 'MANAGE_USERS', 'USE_AI'],
  MANAGER: ['VIEW_DASHBOARD', 'MANAGE_OWNERS', 'MANAGE_TENDERS', 'MANAGE_COST_CENTERS', 'VIEW_REPORTS', 'USE_AI'],
  ACCOUNTANT: ['VIEW_DASHBOARD', 'MANAGE_EXPENSES', 'VIEW_REPORTS'],
  ENGINEER: ['VIEW_DASHBOARD', 'MANAGE_TENDERS', 'MANAGE_COST_CENTERS'],
  CUSTOM: []
};

const UserManagementModule: React.FC<UserManagementModuleProps> = ({ 
  users, onAddUser, onUpdateUser, onDeleteUser, onSwitchUser 
}) => {
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'ADD' | 'EDIT'>('ADD');
  const [showPassword, setShowPassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    role: 'ACCOUNTANT' as UserRole,
    isActive: true,
    permissions: ROLE_PRESETS.ACCOUNTANT
  });

  const handleRoleChange = (role: UserRole) => {
    setFormData({
      ...formData,
      role,
      permissions: role === 'CUSTOM' ? formData.permissions : ROLE_PRESETS[role]
    });
  };

  const togglePermission = (perm: AppPermission) => {
    const updated = formData.permissions.includes(perm)
      ? formData.permissions.filter(p => p !== perm)
      : [...formData.permissions, perm];
    
    setFormData({ 
      ...formData, 
      permissions: updated,
      role: 'CUSTOM' // عند التعديل اليدوي تتحول الصفة لـ "مخصص"
    });
  };

  const handleOpenAdd = () => {
    setModalMode('ADD');
    setFormData({ 
      name: '', 
      username: '', 
      password: '', 
      role: 'ACCOUNTANT', 
      isActive: true, 
      permissions: ROLE_PRESETS.ACCOUNTANT 
    });
    setShowModal(true);
  };

  const handleOpenEdit = (user: User) => {
    setModalMode('EDIT');
    setSelectedUserId(user.id);
    setFormData({ 
      name: user.name, 
      username: user.username, 
      password: user.password || '', 
      role: user.role, 
      isActive: user.isActive,
      permissions: user.permissions
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'ADD') {
      onAddUser({
        ...formData,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString()
      });
    } else if (selectedUserId) {
      onUpdateUser(selectedUserId, formData);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 rounded-[45px] p-12 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h2 className="text-4xl font-black mb-3 leading-tight">مركز التحكم في الصلاحيات</h2>
            <p className="text-slate-400 font-bold max-w-xl text-lg">قم بإدارة حسابات الموظفين، تعيين كلمات المرور، وتحديد ما يمكن لكل فرد الوصول إليه بدقة متناهية.</p>
          </div>
          <button onClick={handleOpenAdd} className="bg-indigo-600 text-white px-10 py-5 rounded-[25px] font-black text-lg flex items-center gap-3 hover:scale-105 transition-all shadow-xl shadow-indigo-500/20">
            <UserPlus size={24} /> إضافة حساب موظف
          </button>
        </div>
        <div className="absolute top-[-20%] left-[-10%] w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="bg-white p-6 rounded-[35px] border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="البحث عن موظف بالاسم أو اسم المستخدم..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-12 pl-6 py-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase())).map(user => (
          <div key={user.id} className="bg-white p-8 rounded-[45px] border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden flex flex-col">
             <div className="flex justify-between items-start mb-6">
                <div className={`w-16 h-16 rounded-[22px] flex items-center justify-center font-black text-2xl shadow-lg shadow-indigo-100 bg-indigo-600 text-white`}>
                  {user.name.charAt(0)}
                </div>
                <div className="flex gap-2">
                   <button onClick={() => onSwitchUser(user)} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm" title="دخول سريع">
                     <Key size={18} />
                   </button>
                   <button onClick={() => handleOpenEdit(user)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-indigo-600 hover:bg-white transition-all shadow-sm">
                     <Edit2 size={18} />
                   </button>
                   <button onClick={() => onDeleteUser(user.id)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-rose-600 hover:bg-white transition-all shadow-sm">
                     <Trash2 size={18} />
                   </button>
                </div>
             </div>
             
             <div className="flex-1">
               <div className="flex items-center gap-2 mb-1">
                 <h4 className="text-xl font-black text-slate-900">{user.name}</h4>
                 {user.isActive ? <CheckCircle2 size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-rose-500" />}
               </div>
               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mb-4">@{user.username}</p>
               
               <div className="p-4 bg-slate-50 rounded-[25px] border border-slate-100 mb-4">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1">
                    <ShieldCheck size={12} /> الصلاحيات النشطة ({user.permissions.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                     {user.permissions.slice(0, 3).map(p => (
                       <span key={p} className="px-2 py-0.5 bg-white text-slate-600 border border-slate-100 rounded-lg text-[8px] font-black">
                         {ALL_PERMISSIONS.find(ap => ap.id === p)?.label}
                       </span>
                     ))}
                     {user.permissions.length > 3 && (
                       <span className="text-[8px] font-bold text-slate-400">+{user.permissions.length - 3} أخرى</span>
                     )}
                  </div>
               </div>
             </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xl animate-in fade-in">
           <div className="bg-white rounded-[50px] w-full max-w-4xl shadow-2xl p-10 flex flex-col lg:flex-row gap-10 max-h-[90vh] overflow-hidden">
              
              {/* Left Side: Basic Info */}
              <div className="lg:w-1/2 space-y-6 overflow-y-auto custom-scrollbar p-2">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-2xl font-black text-slate-900">{modalMode === 'ADD' ? 'إنشاء حساب جديد' : 'تعديل بيانات الحساب'}</h3>
                </div>
                
                <form id="user-form" onSubmit={handleSubmit} className="space-y-6">
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase mr-1">الاسم الكامل للموظف</label>
                     <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase mr-1">اسم المستخدم (Login)</label>
                     <input type="text" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase mr-1">كلمة المرور</label>
                     <div className="relative">
                        <input 
                          type={showPassword ? "text" : "password"} 
                          required={modalMode === 'ADD'} 
                          placeholder={modalMode === 'EDIT' ? "اتركه فارغاً للحفاظ على القديم" : "أدخل كلمة السر"}
                          value={formData.password} 
                          onChange={e => setFormData({...formData, password: e.target.value})} 
                          className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100" 
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                     </div>
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase mr-1">الدور الوظيفي (قالب صلاحيات)</label>
                     <select 
                       value={formData.role} 
                       onChange={e => handleRoleChange(e.target.value as UserRole)}
                       className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100"
                     >
                       <option value="SUPER_ADMIN">مدير نظام (كامل الصلاحيات)</option>
                       <option value="MANAGER">مدير مالي (إدارة الملاك والمراكز)</option>
                       <option value="ACCOUNTANT">محاسب (مصروفات وتقارير)</option>
                       <option value="ENGINEER">مهندس مشروع (مناقصات ومراكز)</option>
                       <option value="CUSTOM">تخصيص يدوي...</option>
                     </select>
                   </div>
                   <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl">
                      <input type="checkbox" id="isActive" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-5 h-5 accent-indigo-600" />
                      <label htmlFor="isActive" className="text-sm font-black text-slate-700">تفعيل الدخول للنظام</label>
                   </div>
                </form>
              </div>

              {/* Right Side: Granular Permissions */}
              <div className="lg:w-1/2 bg-slate-50 p-8 rounded-[40px] flex flex-col h-full border border-slate-100">
                 <div className="flex items-center gap-2 mb-6 text-slate-900">
                   <ShieldCheck size={20} className="text-indigo-600" />
                   <h4 className="text-lg font-black">الصلاحيات التفصيلية</h4>
                 </div>
                 <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                    {ALL_PERMISSIONS.map(perm => (
                      <button 
                        key={perm.id}
                        type="button"
                        onClick={() => togglePermission(perm.id)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                          formData.permissions.includes(perm.id)
                            ? 'bg-white border-indigo-600 shadow-md'
                            : 'bg-white/50 border-slate-200 opacity-60'
                        }`}
                      >
                         <span className={`text-xs font-black ${formData.permissions.includes(perm.id) ? 'text-indigo-600' : 'text-slate-500'}`}>
                           {perm.label}
                         </span>
                         {formData.permissions.includes(perm.id) ? (
                           <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center"><Check size={14} /></div>
                         ) : (
                           <div className="w-6 h-6 bg-slate-200 rounded-full"></div>
                         )}
                      </button>
                    ))}
                 </div>
                 <div className="pt-6">
                    <button form="user-form" type="submit" className="w-full bg-slate-900 text-white font-black py-6 rounded-3xl shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3 text-lg">
                      <Save size={24} /> {modalMode === 'ADD' ? 'حفظ المستخدم الجديد' : 'تحديث البيانات'}
                    </button>
                    <button onClick={() => setShowModal(false)} className="w-full text-slate-400 font-bold py-3 text-sm mt-2">إلغاء التعديل</button>
                 </div>
              </div>

           </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementModule;
