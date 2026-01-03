
import React, { useState } from 'react';
import { PlusCircle, Search, Filter, ArrowUpRight, ArrowDownLeft, Calendar } from 'lucide-react';
import { Transaction, CostCenter, TransactionType } from '../types';
import { TRANSACTION_CATEGORIES } from '../constants';

interface TransactionModuleProps {
  transactions: Transaction[];
  centers: CostCenter[];
  onAdd: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
}

const TransactionModule: React.FC<TransactionModuleProps> = ({ transactions, centers, onAdd }) => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    costCenterId: '',
    amount: 0,
    type: 'EXPENSE' as TransactionType,
    category: '',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    setShowModal(false);
    setFormData({ costCenterId: '', amount: 0, type: 'EXPENSE', category: '', description: '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-black">المعاملات المالية</h2>
          <p className="text-slate-500 text-sm font-bold">تتبع وتسجيل جميع المصروفات والإيرادات اليومية بالجنيه المصري.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-black hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
        >
          <PlusCircle size={20} />
          <span>إضافة معاملة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-black text-black mb-4 flex items-center gap-2">
              <Filter size={18} className="text-indigo-600" />
              تصفية النتائج
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-2 font-black uppercase">نوع المعاملة</label>
                <div className="grid grid-cols-2 gap-2">
                  <button className="py-2 px-4 rounded-xl text-sm font-black bg-indigo-50 text-indigo-600 border border-indigo-100">الكل</button>
                  <button className="py-2 px-4 rounded-xl text-sm font-black bg-slate-50 text-slate-400 hover:bg-slate-100">مصروف</button>
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-2 font-black uppercase">حسب المركز</label>
                <select className="w-full p-3 bg-slate-50 rounded-xl border-none text-sm font-black text-black">
                  <option>جميع المراكز</option>
                  {centers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4 font-black">التاريخ</th>
                    <th className="px-6 py-4 font-black">مركز التكلفة</th>
                    <th className="px-6 py-4 font-black">التصنيف</th>
                    <th className="px-6 py-4 font-black">الوصف</th>
                    <th className="px-6 py-4 font-black text-center">المبلغ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.slice().reverse().map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-slate-500 text-sm font-bold">
                          <Calendar size={14} />
                          {new Date(tx.date).toLocaleDateString('ar-EG')}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-black text-black">
                        {centers.find(c => c.id === tx.costCenterId)?.name || 'غير معروف'}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black">
                          {tx.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-black text-sm font-bold">{tx.description}</td>
                      <td className={`px-6 py-4 text-center font-black ${tx.type === 'EXPENSE' ? 'text-rose-600' : 'text-emerald-600'}`}>
                        <div className="flex items-center justify-center gap-1">
                          {tx.type === 'EXPENSE' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                          <span>{tx.amount.toLocaleString()} ج.م</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {transactions.length === 0 && <div className="p-20 text-center text-slate-300 font-black">لا توجد معاملات مسجلة حالياً</div>}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
              <h3 className="text-2xl font-black text-black">تسجيل معاملة مالية</h3>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all shadow-sm border border-slate-100 font-bold">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-black uppercase px-1">النوع</label>
                  <select 
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value as TransactionType, category: ''})}
                    className="w-full p-4 bg-slate-100 rounded-2xl border-none text-black font-black"
                  >
                    <option value="EXPENSE">مصروف (-)</option>
                    <option value="REVENUE">إيراد (+)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-black uppercase px-1">مركز التكلفة</label>
                  <select 
                    required
                    value={formData.costCenterId}
                    onChange={e => setFormData({...formData, costCenterId: e.target.value})}
                    className="w-full p-4 bg-slate-100 rounded-2xl border-none text-black font-black"
                  >
                    <option value="">اختر المركز...</option>
                    {centers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-black uppercase px-1">المبلغ (ج.م)</label>
                  <input 
                    required 
                    type="number" 
                    value={formData.amount === 0 ? '' : formData.amount}
                    onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
                    className="w-full p-4 bg-slate-100 rounded-2xl border-none text-black font-black"
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-black uppercase px-1">التصنيف</label>
                  <select 
                    required
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full p-4 bg-slate-100 rounded-2xl border-none text-black font-black"
                  >
                    <option value="">اختر التصنيف...</option>
                    {TRANSACTION_CATEGORIES[formData.type].map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-black uppercase px-1">الوصف</label>
                <textarea 
                  required
                  rows={2}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full p-4 bg-slate-100 rounded-2xl border-none text-black font-bold" 
                  placeholder="أدخل تفاصيل المعاملة..."
                ></textarea>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100">
                  تسجيل المعاملة بنجاح
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionModule;
