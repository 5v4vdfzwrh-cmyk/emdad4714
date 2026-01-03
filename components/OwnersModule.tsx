
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Crown, Landmark, PieChart as PieChartIcon, 
  TrendingUp, TrendingDown, Wallet, UserPlus,
  ShieldCheck, History, PlusCircle, Save, 
  HandCoins, Banknote, AlertTriangle, CheckCircle2,
  ArrowRight, Info, Calculator, Percent,
  ChevronRight, Edit, Settings2, Sparkles, Scale, Trash2, ShieldAlert
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  AreaChart, Area
} from 'recharts';
import { Owner, OwnerTransaction } from '../types';

interface OwnersModuleProps {
  owners: Owner[];
  transactions: OwnerTransaction[];
  totalCompanyProfit: number;
  onAddOwner: (owner: any) => void;
  onUpdateOwner: (id: string, data: any) => void;
  onDeleteOwner: (id: string) => void;
  onUpdateAllOwners: (newOwners: Owner[]) => void;
  onAddTransaction: (transaction: any) => void;
}

const OwnersModule: React.FC<OwnersModuleProps> = ({ 
  owners, transactions, totalCompanyProfit, onAddOwner, onUpdateOwner, onDeleteOwner, onUpdateAllOwners, onAddTransaction 
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [showTxModal, setShowTxModal] = useState(false);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string | null>(owners[0]?.id || null);
  const [simulationProfit, setSimulationProfit] = useState<number>(1000000);

  const totalCapital = useMemo(() => 
    owners.reduce((sum, o) => sum + o.initialCapital, 0), [owners]
  );

  const totalAllocatedPercentage = useMemo(() => 
    owners.reduce((sum, o) => sum + o.sharePercentage, 0), [owners]
  );

  const isPercentageBalanced = totalAllocatedPercentage === 100;

  const handleAutoDistribute = () => {
    if (totalCapital === 0) return;
    const redistributed = owners.map(o => ({
      ...o,
      sharePercentage: Number(((o.initialCapital / totalCapital) * 100).toFixed(2))
    }));
    const sum = redistributed.reduce((s, o) => s + o.sharePercentage, 0);
    if (sum !== 100 && redistributed.length > 0) {
      redistributed[redistributed.length - 1].sharePercentage += Number((100 - sum).toFixed(2));
    }
    onUpdateAllOwners(redistributed);
  };

  const ownerDetails = useMemo(() => {
    return owners.map(o => {
      const shareOfProfit = (totalCompanyProfit * o.sharePercentage) / 100;
      const netEquity = o.initialCapital + shareOfProfit - o.totalDrawings;
      const capitalRatio = totalCapital > 0 ? (o.initialCapital / totalCapital) * 100 : 0;
      return { ...o, shareOfProfit, netEquity, capitalRatio };
    });
  }, [owners, totalCompanyProfit, totalCapital]);

  const selectedOwner = useMemo(() => 
    ownerDetails.find(o => o.id === selectedOwnerId), [ownerDetails, selectedOwnerId]
  );

  const [ownerFormData, setOwnerFormData] = useState({
    name: '', sharePercentage: 0, initialCapital: 0, joinDate: new Date().toISOString().split('T')[0]
  });

  const [editFormData, setEditFormData] = useState<Owner | null>(null);

  const [txFormData, setTxFormData] = useState({
    ownerId: '', amount: 0, type: 'DRAWING' as any, description: '', date: new Date().toISOString().split('T')[0]
  });

  const handleAddOwner = (e: React.FormEvent) => {
    e.preventDefault();
    onAddOwner({
      ...ownerFormData,
      id: Math.random().toString(36).substr(2, 9),
      totalDrawings: 0
    });
    setShowAddModal(false);
  };

  const handleOpenEdit = () => {
    if (selectedOwner) {
      setEditFormData({ ...selectedOwner });
      setShowEditModal(true);
    }
  };

  const handleUpdateOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (editFormData) {
      onUpdateOwner(editFormData.id, editFormData);
      setShowEditModal(false);
    }
  };

  const handleConfirmDelete = () => {
    if (deletePassword === '1234') {
      if (selectedOwnerId) {
        onDeleteOwner(selectedOwnerId);
        // إعادة تعيين المالك المختار إلى المالك التالي أو null
        const remainingOwners = owners.filter(o => o.id !== selectedOwnerId);
        setSelectedOwnerId(remainingOwners[0]?.id || null);
      }
      setShowDeleteModal(false);
      setDeletePassword('');
      setPasswordError(false);
    } else {
      setPasswordError(true);
      setTimeout(() => setPasswordError(false), 2000);
    }
  };

  const handleAddTx = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTransaction({
      ...txFormData,
      id: Math.random().toString(36).substr(2, 9)
    });
    setShowTxModal(false);
    setTxFormData({
      ownerId: '', amount: 0, type: 'DRAWING', description: '', date: new Date().toISOString().split('T')[0]
    });
  };

  const calculateOwnerPercentageFromCapital = (capital: number, isEdit: boolean) => {
    const currentTotal = isEdit ? totalCapital - (selectedOwner?.initialCapital || 0) + capital : totalCapital + capital;
    if (currentTotal === 0) return 0;
    return Number(((capital / currentTotal) * 100).toFixed(2));
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      
      {/* Percentage Discipline Monitor */}
      <div className={`p-6 rounded-[30px] border-2 flex flex-col md:flex-row items-center justify-between gap-6 transition-all shadow-lg ${isPercentageBalanced ? 'bg-emerald-50/50 border-emerald-100' : 'bg-amber-50/50 border-amber-200'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${isPercentageBalanced ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
             {isPercentageBalanced ? <CheckCircle2 size={30} /> : <AlertTriangle size={30} />}
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">انضباط حصص التملك</h3>
            <p className="text-xs font-bold text-slate-500">مجموع الحصص الموزعة حالياً: <span className="text-indigo-600 font-black">{totalAllocatedPercentage}%</span></p>
          </div>
        </div>
        
        <div className="flex-1 max-w-xl w-full h-4 bg-slate-200 rounded-full overflow-hidden shadow-inner mx-4">
           <div className={`h-full transition-all duration-1000 ${isPercentageBalanced ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${Math.min(100, totalAllocatedPercentage)}%` }}></div>
        </div>

        <div className="text-left">
          {!isPercentageBalanced && (
            <div className="flex items-center gap-3">
               <p className="text-xs font-black text-amber-700">
                {totalAllocatedPercentage > 100 ? `تجاوزت النسبة بـ ${totalAllocatedPercentage - 100}%` : `يوجد ${100 - totalAllocatedPercentage}% غير موزعة`}
              </p>
              <button onClick={handleAutoDistribute} className="px-4 py-2 bg-amber-600 text-white text-[10px] font-black rounded-lg shadow-md hover:bg-amber-700 transition-all">موازنة النسب آلياً</button>
            </div>
          )}
          {isPercentageBalanced && <p className="text-xs font-black text-emerald-700">هيكل الملكية منضبط تماماً (100%)</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Shareholders Sidebar */}
        <div className="xl:col-span-4 space-y-8">
          <div className="bg-slate-900 p-8 rounded-[45px] text-white shadow-2xl relative overflow-hidden">
             <div className="relative z-10">
               <div className="flex justify-between items-center mb-8">
                 <h3 className="text-xl font-black flex items-center gap-2">
                   <Crown className="text-amber-400" /> مجلس الملاك
                 </h3>
                 <div className="flex gap-2">
                   <button onClick={handleAutoDistribute} title="توزيع النسب حسب رأس المال" className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-amber-400">
                     <Scale size={18} />
                   </button>
                   <button onClick={() => setShowAddModal(true)} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
                     <UserPlus size={18} />
                   </button>
                 </div>
               </div>
               
               <div className="space-y-4">
                 {ownerDetails.map((o, idx) => (
                   <button 
                     key={o.id}
                     onClick={() => setSelectedOwnerId(o.id)}
                     className={`w-full text-right p-5 rounded-3xl border transition-all flex items-center justify-between group ${selectedOwnerId === o.id ? 'bg-amber-500 border-amber-500 text-black shadow-xl scale-[1.02]' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
                   >
                     <div className="flex items-center gap-4">
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${selectedOwnerId === o.id ? 'bg-black text-white' : 'bg-white/10 text-amber-400'}`}>
                         {o.name.charAt(0)}
                       </div>
                       <div>
                         <p className="font-black text-sm">{o.name}</p>
                         <p className={`text-[10px] font-bold ${selectedOwnerId === o.id ? 'text-black/60' : 'text-slate-400'}`}>
                            حصة: {o.sharePercentage}% 
                         </p>
                       </div>
                     </div>
                     <ChevronRight size={18} className={`transition-transform ${selectedOwnerId === o.id ? 'rotate-90' : 'opacity-20'}`} />
                   </button>
                 ))}
               </div>
             </div>
             <div className="absolute top-[-10%] left-[-10%] w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
          </div>

          {/* Quick Simulation Tool */}
          <div className="bg-white p-8 rounded-[45px] border border-slate-100 shadow-sm space-y-6">
             <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
               <Calculator size={18} className="text-indigo-600" /> محاكي توزيع أرباح مفترض
             </h4>
             <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">صافي ربح مفترض (ج.م)</label>
                  <input 
                    type="number" 
                    value={simulationProfit} 
                    onChange={(e) => setSimulationProfit(Number(e.target.value))}
                    className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100"
                  />
                </div>
                <div className="space-y-3 pt-2">
                  {ownerDetails.map(o => (
                    <div key={o.id} className="flex justify-between items-center text-xs">
                       <span className="font-bold text-slate-500">{o.name}</span>
                       <span className="font-black text-indigo-600 tracking-tight">
                         {((simulationProfit * o.sharePercentage) / 100).toLocaleString()} ج.م
                       </span>
                    </div>
                  ))}
                </div>
             </div>
          </div>
        </div>

        {/* Selected Owner Master Profile */}
        <div className="xl:col-span-8 space-y-8">
          {selectedOwner ? (
            <div className="animate-in slide-in-from-left-6 duration-700">
              
              {/* Financial Profile Card */}
              <div className="bg-white p-10 rounded-[50px] border border-slate-100 shadow-sm relative overflow-hidden group">
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
                   <div className="flex gap-6 items-center">
                     <div className="w-20 h-20 bg-slate-900 rounded-[30px] flex items-center justify-center text-amber-400 text-3xl font-black shadow-2xl">
                        {selectedOwner.name.charAt(0)}
                     </div>
                     <div>
                       <h2 className="text-3xl font-black text-slate-900">{selectedOwner.name}</h2>
                       <div className="flex items-center gap-3 mt-1">
                          <span className="px-4 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black border border-indigo-100 uppercase tracking-widest">
                            {selectedOwner.sharePercentage}% Ownership
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">عضو مجلس إدارة نشط</span>
                       </div>
                     </div>
                   </div>
                   <div className="flex gap-3">
                      <button onClick={handleOpenEdit} className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:text-indigo-600 hover:bg-white border border-transparent hover:border-slate-100 transition-all shadow-sm" title="تعديل بيانات المالك">
                        <Edit size={20} />
                      </button>
                      <button onClick={() => setShowDeleteModal(true)} className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:text-rose-600 hover:bg-white border border-transparent hover:border-slate-100 transition-all shadow-sm" title="حذف المالك">
                        <Trash2 size={20} />
                      </button>
                      <button onClick={() => setShowTxModal(true)} className="bg-slate-900 text-white px-8 py-4 rounded-3xl font-black text-sm flex items-center gap-2 hover:bg-black transition-all shadow-xl">
                        <HandCoins size={18} /> تسجيل حركة مالية
                      </button>
                   </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <DetailedStat 
                      label="رأس المال المستثمر" 
                      value={selectedOwner.initialCapital} 
                      sub="إجمالي الضخ النقدي" 
                      icon={<Landmark/>} 
                      color="slate" 
                    />
                    <DetailedStat 
                      label="المسحوبات الجارية" 
                      value={selectedOwner.totalDrawings} 
                      sub="أرباح مقدمة / عهد" 
                      icon={<TrendingDown/>} 
                      color="rose" 
                    />
                    <DetailedStat 
                      label="صافي حقوق الملكية" 
                      value={selectedOwner.netEquity} 
                      sub="القيمة الفعلية للحصة اليوم" 
                      icon={<ShieldCheck/>} 
                      color="emerald" 
                      isPrimary
                    />
                 </div>
                 
                 <div className="mt-8 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="flex justify-between items-center mb-4">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                         <Scale size={14} className="text-indigo-600" /> تحليل عدالة توزيع الحصص
                       </h4>
                       {Math.abs(selectedOwner.sharePercentage - selectedOwner.capitalRatio) < 0.1 ? (
                         <span className="text-[9px] font-black text-emerald-600 flex items-center gap-1"><CheckCircle2 size={12}/> متطابق مع رأس المال</span>
                       ) : (
                         <span className="text-[9px] font-black text-amber-600 flex items-center gap-1"><Info size={12}/> اختلاف عن النسبة الرأسمالية</span>
                       )}
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <div className="flex justify-between text-[10px] font-bold">
                             <span className="text-slate-400">النسبة الفعلية الحالية:</span>
                             <span className="text-slate-900 font-black">{selectedOwner.sharePercentage}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                             <div className="h-full bg-indigo-600" style={{ width: `${selectedOwner.sharePercentage}%` }}></div>
                          </div>
                       </div>
                       <div className="space-y-2">
                          <div className="flex justify-between text-[10px] font-bold">
                             <span className="text-slate-400">النسبة المستحقة رأسمالياً:</span>
                             <span className="text-slate-900 font-black">{selectedOwner.capitalRatio.toFixed(2)}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden border border-indigo-100">
                             <div className="h-full bg-emerald-500 opacity-60" style={{ width: `${selectedOwner.capitalRatio}%` }}></div>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="absolute top-[-10%] right-[-10%] opacity-[0.02] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <Crown size={300} />
                 </div>
              </div>

              {/* Transactions Timeline */}
              <div className="bg-white rounded-[50px] border border-slate-100 shadow-sm overflow-hidden mt-8">
                 <div className="p-10 border-b border-slate-50 flex justify-between items-center">
                    <h3 className="text-xl font-black flex items-center gap-3">
                      <History className="text-indigo-600" /> السجل المالي التاريخي للشريك
                    </h3>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-right">
                       <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <tr>
                             <th className="px-10 py-6">التاريخ</th>
                             <th className="px-10 py-6">البيان</th>
                             <th className="px-10 py-6 text-center">نوع العملية</th>
                             <th className="px-10 py-6 text-center">التأثير المالي</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50">
                          {transactions.filter(t => t.ownerId === selectedOwner.id).slice().reverse().map(t => (
                            <tr key={t.id} className="hover:bg-slate-50/50 transition-colors group">
                               <td className="px-10 py-6 text-xs font-bold text-slate-400">{new Date(t.date).toLocaleDateString('ar-EG')}</td>
                               <td className="px-10 py-6 font-black text-slate-900 text-sm">{t.description}</td>
                               <td className="px-10 py-6 text-center">
                                  <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                    t.type === 'DRAWING' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 
                                    t.type === 'INVESTMENT' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 
                                    'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                  }`}>
                                    {t.type === 'DRAWING' ? 'مسحوبات شخصية' : t.type === 'INVESTMENT' ? 'زيادة رأس مال' : 'توزيع أرباح'}
                                  </span>
                               </td>
                               <td className={`px-10 py-6 text-center font-black text-base ${t.type === 'DRAWING' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                  {t.type === 'DRAWING' ? '-' : '+'}{t.amount.toLocaleString()} <span className="text-[10px] font-bold">ج.م</span>
                               </td>
                            </tr>
                          ))}
                          {transactions.filter(t => t.ownerId === selectedOwner.id).length === 0 && (
                            <tr>
                               <td colSpan={4} className="p-20 text-center text-slate-300 font-black italic">لا يوجد سجل عمليات لهذا الشريك حالياً</td>
                            </tr>
                          )}
                       </tbody>
                    </table>
                 </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-20 text-slate-200">
               <Crown size={120} className="mb-6 opacity-10" />
               <p className="text-2xl font-black">يرجى اختيار شريك من القائمة اليمنى</p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modals & Password Safety */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xl animate-in fade-in no-print">
          <div className="bg-white rounded-[32px] w-full max-w-sm p-10 space-y-6 shadow-2xl border border-slate-100">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100"><ShieldAlert size={32}/></div>
              <h3 className="text-xl font-black text-black">حذف بيانات المالك</h3>
              <p className="text-xs text-slate-400 font-bold">سيتم حذف المالك وكافة سجلاته المالية. كلمة مرور الحماية (1234)</p>
            </div>
            <input type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} className={`w-full p-4 bg-slate-50 rounded-xl text-center font-black text-lg outline-none border-2 transition-all ${passwordError ? 'border-rose-500 animate-shake' : 'border-transparent focus:border-indigo-500'}`} placeholder="****" autoFocus />
            <div className="flex gap-3">
              <button onClick={handleConfirmDelete} className="flex-1 py-4 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-700 transition-all">تأكيد الحذف</button>
              <button onClick={() => { setShowDeleteModal(false); setDeletePassword(''); }} className="flex-1 py-4 bg-slate-50 text-black font-black rounded-xl hover:bg-slate-100 transition-all">تراجع</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Owner Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
           <div className="bg-white rounded-[45px] w-full max-w-lg shadow-2xl p-10">
              <div className="flex justify-between items-center mb-10">
                 <h3 className="text-2xl font-black text-slate-900">إضافة شريك / مساهم جديد</h3>
                 <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-black font-black text-2xl">×</button>
              </div>
              <form onSubmit={handleAddOwner} className="space-y-6">
                 <FormField label="الاسم الكامل للشريك" value={ownerFormData.name} onChange={(v:any) => setOwnerFormData({...ownerFormData, name: v})} required />
                 <div className="grid grid-cols-2 gap-4">
                    <FormField label="رأس المال الأساسي" type="number" value={ownerFormData.initialCapital} onChange={(v:any) => {
                       const capital = Number(v);
                       setOwnerFormData({
                         ...ownerFormData, 
                         initialCapital: capital,
                         sharePercentage: calculateOwnerPercentageFromCapital(capital, false)
                       });
                    }} required />
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 flex justify-between">
                         <span>نسبة التملك (%)</span>
                         <button type="button" onClick={() => setOwnerFormData({...ownerFormData, sharePercentage: calculateOwnerPercentageFromCapital(ownerFormData.initialCapital, false)})} className="text-indigo-600 hover:underline">احسب آلياً</button>
                       </label>
                       <div className="relative">
                          <input 
                             type="number" 
                             max={100}
                             required
                             value={ownerFormData.sharePercentage || ''} 
                             onChange={(e) => setOwnerFormData({...ownerFormData, sharePercentage: Number(e.target.value)})}
                             className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100 pr-12"
                          />
                          <Percent className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                       </div>
                    </div>
                 </div>
                 <FormField label="تاريخ الانضمام للهيكل" type="date" value={ownerFormData.joinDate} onChange={(v:any) => setOwnerFormData({...ownerFormData, joinDate: v})} />
                 <button type="submit" className="w-full bg-slate-900 text-white font-black py-6 rounded-3xl shadow-xl hover:bg-black transition-all">
                    اعتماد بيانات الشريك الجديد
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* Edit Owner Modal */}
      {showEditModal && editFormData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
           <div className="bg-white rounded-[45px] w-full max-w-lg shadow-2xl p-10 border border-slate-100">
              <div className="flex justify-between items-center mb-10">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center"><Settings2 size={20}/></div>
                   <h3 className="text-2xl font-black text-slate-900">تعديل بيانات المالك</h3>
                 </div>
                 <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-black font-black text-2xl">×</button>
              </div>
              <form onSubmit={handleUpdateOwner} className="space-y-6">
                 <FormField 
                    label="الاسم الكامل" 
                    value={editFormData.name} 
                    onChange={(v:any) => setEditFormData({...editFormData, name: v})} 
                    required 
                 />
                 <div className="grid grid-cols-2 gap-4">
                    <FormField 
                       label="رأس المال المدفوع" 
                       type="number" 
                       value={editFormData.initialCapital} 
                       onChange={(v:any) => {
                          const capital = Number(v);
                          setEditFormData({
                            ...editFormData, 
                            initialCapital: capital,
                            sharePercentage: calculateOwnerPercentageFromCapital(capital, true)
                          });
                       }} 
                       required 
                    />
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 flex justify-between">
                         <span>نسبة التملك (%)</span>
                         <button type="button" onClick={() => setEditFormData({...editFormData, sharePercentage: calculateOwnerPercentageFromCapital(editFormData.initialCapital, true)})} className="text-indigo-600 hover:underline">حسب رأس المال</button>
                       </label>
                       <div className="relative">
                          <input 
                             type="number" 
                             max={100}
                             required
                             value={editFormData.sharePercentage || ''} 
                             onChange={(e) => setEditFormData({...editFormData, sharePercentage: Number(e.target.value)})}
                             className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100 pr-12"
                          />
                          <Percent className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                       </div>
                    </div>
                 </div>
                 <FormField 
                    label="تاريخ الانضمام" 
                    type="date" 
                    value={editFormData.joinDate} 
                    onChange={(v:any) => setEditFormData({...editFormData, joinDate: v})} 
                 />
                 <div className="pt-4 space-y-3">
                   <button type="submit" className="w-full bg-emerald-600 text-white font-black py-6 rounded-3xl shadow-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-3">
                      <Save size={20} /> تحديث البيانات وحفظ التغييرات
                   </button>
                   <button type="button" onClick={() => setShowEditModal(false)} className="w-full bg-slate-50 text-slate-500 font-black py-4 rounded-3xl hover:bg-slate-100 transition-all">
                      إلغاء
                   </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* Financial Transaction Modal */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
           <div className="bg-white rounded-[45px] w-full max-w-lg shadow-2xl p-10">
              <div className="flex justify-between items-center mb-10">
                 <h3 className="text-2xl font-black text-slate-900">تسجيل حركة مالية ملكية</h3>
                 <button onClick={() => setShowTxModal(false)} className="text-slate-400 hover:text-black font-black text-2xl">×</button>
              </div>
              <form onSubmit={handleAddTx} className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">اختيار المالك المعني</label>
                    <select 
                      required 
                      value={txFormData.ownerId} 
                      onChange={e => setTxFormData({...txFormData, ownerId: e.target.value})}
                      className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100"
                    >
                      <option value="">اختر من القائمة...</option>
                      {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">نوع العملية</label>
                      <select 
                        value={txFormData.type} 
                        onChange={e => setTxFormData({...txFormData, type: e.target.value as any})}
                        className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100"
                      >
                        <option value="DRAWING">مسحوبات شخصية (-)</option>
                        <option value="INVESTMENT">ضخ رأس مال إضافي (+)</option>
                        <option value="PROFIT_DISTRIBUTION">توزيع أرباح نهائية (+)</option>
                      </select>
                    </div>
                    <FormField label="المبلغ (ج.م)" type="number" value={txFormData.amount} onChange={(v:any) => setTxFormData({...txFormData, amount: Number(v)})} required />
                 </div>
                 <FormField label="البيان (وصف الحركة)" value={txFormData.description} onChange={(v:any) => setTxFormData({...txFormData, description: v})} required />
                 <FormField label="التاريخ" type="date" value={txFormData.date} onChange={(v:any) => setTxFormData({...txFormData, date: v})} />
                 <button type="submit" className="w-full bg-indigo-600 text-white font-black py-6 rounded-3xl shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3">
                   <Save size={20} /> تنفيذ القيد المالي للملاك
                 </button>
              </form>
           </div>
        </div>
      )}

      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 5px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }`}</style>
    </div>
  );
};

const DetailedStat = ({ label, value, sub, icon, color, isPrimary }: any) => {
  const themes = {
    slate: 'bg-slate-50 border-slate-100 text-slate-900',
    rose: 'bg-rose-50 border-rose-100 text-rose-600',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-600',
    amber: 'bg-amber-50 border-amber-100 text-amber-600'
  };
  
  return (
    <div className={`p-8 rounded-[40px] border shadow-sm flex flex-col justify-between h-44 transition-all hover:scale-105 ${isPrimary ? 'bg-emerald-600 text-white border-emerald-600 shadow-emerald-200 shadow-xl' : themes[color as keyof typeof themes]}`}>
       <div className="flex justify-between items-start">
          <div className={`p-3 rounded-2xl ${isPrimary ? 'bg-white/20' : 'bg-white shadow-inner opacity-60'}`}>
             {icon}
          </div>
       </div>
       <div>
          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isPrimary ? 'text-emerald-100' : 'text-slate-400'}`}>{label}</p>
          <h4 className="text-2xl font-black">{value.toLocaleString()} <span className="text-xs font-bold">ج.م</span></h4>
          <p className={`text-[9px] font-bold ${isPrimary ? 'text-emerald-200' : 'text-slate-500'}`}>{sub}</p>
       </div>
    </div>
  );
};

const FormField = ({ label, type = 'text', value, onChange, required }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 text-right block">{label}</label>
    <input 
      type={type} 
      required={required} 
      value={value === 0 && type === 'number' ? '' : value} 
      onChange={e => onChange(e.target.value)} 
      className="w-full p-5 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100 text-right"
    />
  </div>
);

export default OwnersModule;
