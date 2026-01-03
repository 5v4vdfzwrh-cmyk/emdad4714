
import React, { useState, useMemo, useRef } from 'react';
import { 
  Users, UserPlus, Search, Building2, Phone, Mail, 
  MapPin, Star, MoreVertical, CreditCard, 
  History, ShieldCheck, Trash2, Edit3, 
  Filter, FileText, ChevronRight, ArrowUpRight,
  TrendingUp, TrendingDown, Clock, Plus, ExternalLink,
  Download, UploadCloud, FileDigit, Briefcase, X, Save
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';
import { Partner, PartnerType, Invoice, Attachment } from '../types';

interface PartnerModuleProps {
  partners: Partner[];
  invoices: Invoice[];
  onAdd: (partner: any) => void;
  onUpdate: (id: string, partner: any) => void;
  onDelete: (id: string) => void;
}

const PartnerModule: React.FC<PartnerModuleProps> = ({ partners, invoices, onAdd, onUpdate, onDelete }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'ADD' | 'EDIT'>('ADD');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | PartnerType>('ALL');
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(partners[0]?.id || null);
  
  const [formData, setFormData] = useState<Partial<Partner>>({
    name: '', code: '', type: 'SUPPLIER', contactPerson: '',
    email: '', phone: '', address: '', taxNumber: '', 
    commercialRecord: '', status: 'ACTIVE', attachments: []
  });

  const filteredPartners = useMemo(() => {
    return partners.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = filterType === 'ALL' || p.type === filterType;
      return matchSearch && matchType;
    });
  }, [partners, searchQuery, filterType]);

  const selectedPartner = useMemo(() => partners.find(p => p.id === selectedPartnerId), [partners, selectedPartnerId]);

  const partnerInvoices = useMemo(() => {
    if (!selectedPartner) return [];
    return invoices.filter(inv => inv.partnerId === selectedPartner.id || inv.partnerName === selectedPartner.name);
  }, [invoices, selectedPartner]);

  const stats = useMemo(() => {
    const totalSpent = partnerInvoices.reduce((sum, inv) => inv.type === 'PURCHASE' ? sum + inv.totalAmount : sum, 0);
    const totalRevenue = partnerInvoices.reduce((sum, inv) => inv.type === 'SALE' ? sum + inv.totalAmount : sum, 0);
    return { totalSpent, totalRevenue };
  }, [partnerInvoices]);

  const handleOpenAdd = () => {
    setModalMode('ADD');
    setFormData({ name: '', code: '', type: 'SUPPLIER', contactPerson: '', email: '', phone: '', address: '', status: 'ACTIVE', attachments: [] });
    setShowModal(true);
  };

  const handleEdit = (partner: Partner) => {
    setModalMode('EDIT');
    setFormData(partner);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'ADD') {
      onAdd({ ...formData, id: Math.random().toString(36).substr(2, 9), balance: 0, rating: 5, createdAt: new Date().toISOString() });
    } else if (selectedPartner?.id) {
      onUpdate(selectedPartner.id, formData);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header & Stats Container */}
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <Users className="text-indigo-600" size={32} />
            إدارة شركاء الأعمال
          </h2>
          <p className="text-slate-500 font-bold max-w-2xl text-lg">قاعدة بيانات مركزية لإدارة الموردين، العملاء، والمقاولين وربطهم بكافة العمليات المالية.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex no-print">
             {(['ALL', 'SUPPLIER', 'CLIENT', 'SUBCONTRACTOR'] as const).map(t => (
               <button 
                 key={t}
                 onClick={() => setFilterType(t)}
                 className={`px-6 py-2.5 rounded-xl text-[10px] font-black transition-all ${filterType === t ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
               >
                 {t === 'ALL' ? 'الكل' : t === 'SUPPLIER' ? 'موردين' : t === 'CLIENT' ? 'عملاء' : 'مقاولين'}
               </button>
             ))}
          </div>
          <button onClick={handleOpenAdd} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
            <UserPlus size={20} /> إضافة شريك جديد
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 h-[800px]">
        {/* Left Sidebar: Partners List */}
        <div className="xl:col-span-4 bg-white rounded-[45px] border border-slate-100 shadow-xl overflow-hidden flex flex-col no-print">
          <div className="p-8 border-b border-slate-50 space-y-4">
             <div className="relative">
               <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
               <input 
                 type="text" 
                 placeholder="ابحث بالاسم أو الكود..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full pr-12 pl-6 py-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-500/10"
               />
             </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
            {filteredPartners.map(p => (
              <button 
                key={p.id}
                onClick={() => setSelectedPartnerId(p.id)}
                className={`w-full text-right p-6 rounded-[30px] border transition-all flex items-center justify-between group ${selectedPartnerId === p.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100 scale-[1.02]' : 'bg-white border-slate-50 hover:border-indigo-100'}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black ${selectedPartnerId === p.id ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className={`font-black text-base ${selectedPartnerId === p.id ? 'text-white' : 'text-slate-900'}`}>{p.name}</h4>
                    <p className={`text-[10px] font-bold ${selectedPartnerId === p.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {p.type === 'SUPPLIER' ? 'مورد' : p.type === 'CLIENT' ? 'عميل' : 'مقاول باطن'} • {p.code}
                    </p>
                  </div>
                </div>
                <ChevronRight className={`transition-transform ${selectedPartnerId === p.id ? 'rotate-90' : 'opacity-0'}`} size={20} />
              </button>
            ))}
          </div>
        </div>

        {/* Right Area: Detailed Profile */}
        <div className="xl:col-span-8 bg-slate-50/50 rounded-[45px] border border-slate-100 overflow-hidden flex flex-col shadow-inner">
          {selectedPartner ? (
            <div className="flex-1 flex flex-col overflow-hidden animate-in slide-in-from-left-4 duration-500">
              
              {/* Profile Header */}
              <div className="bg-white p-10 border-b border-slate-100">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex gap-6 items-center">
                    <div className="w-24 h-24 bg-indigo-600 rounded-[35px] flex items-center justify-center text-white text-4xl font-black shadow-2xl">
                       {selectedPartner.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-slate-900 mb-2">{selectedPartner.name}</h3>
                      <div className="flex items-center gap-3">
                        <span className="px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                          {selectedPartner.type === 'SUPPLIER' ? 'SUPPLIER' : selectedPartner.type === 'CLIENT' ? 'CLIENT' : 'SUBCONTRACTOR'}
                        </span>
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < selectedPartner.rating ? "currentColor" : "none"} />)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(selectedPartner)} className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:text-indigo-600 hover:bg-white border border-transparent hover:border-slate-100 transition-all shadow-sm">
                      <Edit3 size={20} />
                    </button>
                    <button onClick={() => onDelete(selectedPartner.id)} className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:text-rose-600 hover:bg-white border border-transparent hover:border-slate-100 transition-all shadow-sm">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <ContactInfo icon={<Phone size={16}/>} label="الهاتف" value={selectedPartner.phone} />
                  <ContactInfo icon={<Mail size={16}/>} label="البريد الإلكتروني" value={selectedPartner.email} />
                  <ContactInfo icon={<MapPin size={16}/>} label="العنوان" value={selectedPartner.address} />
                  <ContactInfo icon={<FileDigit size={16}/>} label="الرقم الضريبي" value={selectedPartner.taxNumber || 'غير مسجل'} />
                </div>
              </div>

              {/* Action Tabs Content */}
              <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                
                {/* Balance Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <PartnerStatCard title="إجمالي المعاملات" value={stats.totalSpent + stats.totalRevenue} subText="قيمة الفواتير المسجلة" icon={<CreditCard/>} color="indigo" />
                  <PartnerStatCard title="الرصيد الحالي" value={selectedPartner.balance} subText="المتبقي في الحساب" icon={<TrendingUp/>} color={selectedPartner.balance >= 0 ? "emerald" : "rose"} />
                  <PartnerStatCard title="عدد العمليات" value={partnerInvoices.length} subText="إجمالي السندات" icon={<Clock/>} color="black" />
                </div>

                {/* Performance Chart Area */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
                    <h4 className="text-sm font-black text-slate-900 mb-8 flex items-center gap-2">
                      <TrendingUp size={18} className="text-emerald-500" />
                      تحليل حجم التبادل المالي
                    </h4>
                    <div className="h-[250px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={partnerInvoices.slice(-5).map(inv => ({ date: new Date(inv.date).toLocaleDateString('ar-EG'), total: inv.totalAmount }))}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="date" hide />
                          <YAxis hide />
                          <Tooltip contentStyle={{ borderRadius: '18px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                          <Bar dataKey="total" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={30} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Documents & Attachments */}
                  <div className="bg-slate-900 p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden">
                    <h4 className="text-sm font-black mb-8 flex items-center gap-2 relative z-10">
                      <ShieldCheck size={18} className="text-emerald-400" />
                      الوثائق القانونية
                    </h4>
                    <div className="space-y-4 relative z-10">
                      {selectedPartner.attachments.map(att => (
                        <div key={att.id} className="flex items-center justify-between p-4 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 group hover:bg-white/10 transition-all">
                           <div className="flex items-center gap-3">
                              <FileText size={16} className="text-emerald-400" />
                              <span className="text-xs font-bold">{att.name}</span>
                           </div>
                           <button className="text-white/40 group-hover:text-white transition-colors">
                             <ExternalLink size={16} />
                           </button>
                        </div>
                      ))}
                      {selectedPartner.attachments.length === 0 && (
                        <div className="text-center py-10 opacity-20 italic text-sm">لا توجد مستندات مرفوعة</div>
                      )}
                    </div>
                    <div className="absolute bottom-[-20px] right-[-20px] opacity-10">
                       <Briefcase size={120} />
                    </div>
                  </div>
                </div>

                {/* Recent Transaction Table */}
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                   <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                     <h4 className="font-black text-slate-900">سجل المعاملات الأخير</h4>
                     <button className="text-indigo-600 text-xs font-black hover:underline">عرض الكل</button>
                   </div>
                   <table className="w-full text-right">
                     <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                       <tr>
                         <th className="px-8 py-4">التاريخ</th>
                         <th className="px-8 py-4">البيان</th>
                         <th className="px-8 py-4 text-center">المبلغ</th>
                         <th className="px-8 py-4 text-center">الحالة</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                       {partnerInvoices.slice(0, 5).map(inv => (
                         <tr key={inv.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="px-8 py-4 text-[10px] font-bold text-slate-500">{new Date(inv.date).toLocaleDateString('ar-EG')}</td>
                            <td className="px-8 py-4 font-black text-slate-900 text-sm">{inv.items[0]?.description || 'معاملة مالية'}</td>
                            <td className={`px-8 py-4 text-center font-black ${inv.type === 'PURCHASE' ? 'text-rose-600' : 'text-emerald-600'}`}>
                              {inv.totalAmount.toLocaleString()} ج.م
                            </td>
                            <td className="px-8 py-4 text-center">
                              <span className={`px-3 py-1 rounded-full text-[8px] font-black ${inv.status === 'PAID' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                {inv.status === 'PAID' ? 'مسدد' : 'غير مسدد'}
                              </span>
                            </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </div>

              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-20 text-slate-300 opacity-30">
              <Users size={120} className="mb-6" />
              <p className="text-2xl font-black">اختر شريكاً لعرض ملفه التفصيلي</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
           <div className="bg-white rounded-[45px] w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
              <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                 <h3 className="text-2xl font-black text-slate-900">
                   {modalMode === 'ADD' ? 'تسجيل شريك أعمال جديد' : 'تحديث بيانات الشريك'}
                 </h3>
                 <button onClick={() => setShowModal(false)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 border border-slate-100 shadow-sm transition-all">×</button>
              </div>
              <form onSubmit={handleSubmit} className="overflow-y-auto p-10 space-y-10 custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField label="اسم الشريك / الشركة" value={formData.name} onChange={(v:any) => setFormData({...formData, name: v})} required />
                  <FormField label="الكود المرجعي" value={formData.code} onChange={(v:any) => setFormData({...formData, code: v})} required />
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">نوع الشراكة</label>
                    <select 
                      value={formData.type} 
                      onChange={e => setFormData({...formData, type: e.target.value as PartnerType})}
                      className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100"
                    >
                      <option value="SUPPLIER">مورد (Supplier)</option>
                      <option value="CLIENT">عميل (Client)</option>
                      <option value="SUBCONTRACTOR">مقاول باطن (Subcontractor)</option>
                    </select>
                  </div>
                  <FormField label="الشخص المسؤول" value={formData.contactPerson} onChange={(v:any) => setFormData({...formData, contactPerson: v})} />
                  <FormField label="الهاتف" value={formData.phone} onChange={(v:any) => setFormData({...formData, phone: v})} />
                  <FormField label="البريد الإلكتروني" type="email" value={formData.email} onChange={(v:any) => setFormData({...formData, email: v})} />
                  <FormField label="الرقم الضريبي" value={formData.taxNumber} onChange={(v:any) => setFormData({...formData, taxNumber: v})} />
                  <FormField label="السجل التجاري" value={formData.commercialRecord} onChange={(v:any) => setFormData({...formData, commercialRecord: v})} />
                </div>
                <FormField label="العنوان الجغرافي" value={formData.address} onChange={(v:any) => setFormData({...formData, address: v})} isTextarea />
                
                <button type="submit" className="w-full bg-indigo-600 text-white font-black py-6 rounded-3xl shadow-2xl flex items-center justify-center gap-3 hover:scale-[1.01] transition-all">
                  <Save size={24} /> {modalMode === 'ADD' ? 'حفظ الشريك الجديد' : 'تحديث الملف'}
                </button>
              </form>
           </div>
        </div>
      )}

      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 5px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }`}</style>
    </div>
  );
};

const ContactInfo = ({ icon, label, value }: any) => (
  <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-50">
    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm border border-slate-50 shrink-0">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-xs font-bold text-slate-900 truncate">{value || '---'}</p>
    </div>
  </div>
);

const PartnerStatCard = ({ title, value, subText, icon, color }: any) => {
  const styles = {
    indigo: 'bg-white border-slate-100 text-indigo-600 shadow-indigo-100/20',
    rose: 'bg-white border-slate-100 text-rose-600 shadow-rose-100/20',
    emerald: 'bg-white border-slate-100 text-emerald-600 shadow-emerald-100/20',
    black: 'bg-slate-900 border-slate-900 text-white shadow-slate-900/40'
  };
  return (
    <div className={`p-8 rounded-[40px] border shadow-xl flex flex-col justify-between h-48 transition-all hover:scale-105 ${styles[color as keyof typeof styles]}`}>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${color === 'black' ? 'bg-white/10 text-white' : 'bg-slate-50 text-indigo-600'}`}>
        {icon}
      </div>
      <div>
        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${color === 'black' ? 'text-slate-400' : 'text-slate-400'}`}>{title}</p>
        <h4 className="text-2xl font-black leading-tight">
          {value.toLocaleString()} 
          <span className="text-xs font-bold mr-1 opacity-40">ج.م</span>
        </h4>
        <p className={`text-[9px] font-bold ${color === 'black' ? 'text-indigo-400' : 'text-slate-500'}`}>{subText}</p>
      </div>
    </div>
  );
};

const FormField = ({ label, type = 'text', value, onChange, required, isTextarea }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">{label}</label>
    {isTextarea ? (
      <textarea 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        className="w-full p-5 bg-slate-50 rounded-3xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100" 
        rows={3}
      />
    ) : (
      <input 
        type={type} 
        required={required} 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100"
      />
    )}
  </div>
);

export default PartnerModule;
