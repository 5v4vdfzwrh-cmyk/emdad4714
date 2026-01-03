
import React, { useState } from 'react';
import { 
  Trash2, Receipt, Copy, Send, PlusCircle, Clock, User
} from 'lucide-react';
import { Account, Invoice, CostCenter } from '../types';

interface AccountingModuleProps {
  accounts: Account[];
  invoices: Invoice[];
  centers: CostCenter[];
  onAddInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => void;
}

interface ExpenseRow {
  tempId: string;
  date: string;
  time: string;
  description: string;
  partnerName: string; // تم تغييرها لتكون نصية فقط
  costCenterId: string;
  amount: number;
  paymentAccountId: string;
  expenseAccountId: string;
}

const AccountingModule: React.FC<AccountingModuleProps> = ({ 
  accounts, invoices, centers, onAddInvoice 
}) => {
  const getCurrentTime = () => new Date().toTimeString().slice(0, 5);
  const getCurrentDate = () => new Date().toISOString().split('T')[0];

  const [expenseRows, setExpenseRows] = useState<ExpenseRow[]>([
    { 
      tempId: '1', date: getCurrentDate(), time: getCurrentTime(),
      description: '', partnerName: '', costCenterId: '', 
      amount: 0, paymentAccountId: '', expenseAccountId: '' 
    }
  ]);

  const addRow = () => {
    const lastRow = expenseRows[expenseRows.length - 1];
    const newRow: ExpenseRow = {
      tempId: Math.random().toString(36).substr(2, 9),
      date: getCurrentDate(),
      time: getCurrentTime(),
      description: '', partnerName: '', costCenterId: '', amount: 0,
      paymentAccountId: lastRow?.paymentAccountId || '',
      expenseAccountId: lastRow?.expenseAccountId || ''
    };
    setExpenseRows([...expenseRows, newRow]);
  };

  const updateRow = (tempId: string, field: keyof ExpenseRow, value: any) => {
    setExpenseRows(prev => prev.map(row => row.tempId === tempId ? { ...row, [field]: value } : row));
  };

  const removeRow = (tempId: string) => {
    if (expenseRows.length > 1) {
      setExpenseRows(prev => prev.filter(row => row.tempId !== tempId));
    }
  };

  const duplicateRow = (tempId: string) => {
    const rowToCopy = expenseRows.find(r => r.tempId === tempId);
    if (rowToCopy) {
      setExpenseRows([...expenseRows, { 
        ...rowToCopy, 
        tempId: Math.random().toString(36).substr(2, 9),
        time: getCurrentTime()
      }]);
    }
  };

  const handlePostAll = () => {
    const validRows = expenseRows.filter(r => r.amount > 0 && r.costCenterId && r.paymentAccountId);
    if (validRows.length === 0) {
      alert("يرجى التأكد من اختيار (مركز التكلفة) وإدخال (المبلغ) و (حساب الصرف) لسطر واحد على الأقل.");
      return;
    }

    validRows.forEach(row => {
      onAddInvoice({
        type: 'PURCHASE',
        partnerName: row.partnerName || 'مورد عام',
        date: `${row.date}T${row.time}`,
        items: [{ description: row.description || 'مصروف عام', quantity: 1, unitPrice: row.amount, total: row.amount }],
        totalAmount: row.amount,
        paidAmount: row.amount,
        status: 'PAID',
        costCenterId: row.costCenterId,
        paymentAccountId: row.paymentAccountId,
        expenseAccountId: row.expenseAccountId || accounts.find(a => a.category === 'EXPENSES')?.id || ''
      });
    });

    setExpenseRows([{ 
      tempId: '1', date: getCurrentDate(), time: getCurrentTime(),
      description: '', partnerName: '', costCenterId: '', 
      amount: 0, paymentAccountId: '', expenseAccountId: '' 
    }]);
    alert(`تم بنجاح ترحيل ${validRows.length} مصروف إلى النظام.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-full overflow-hidden">
      <div className="flex justify-between items-center bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-[18px] flex items-center justify-center">
            <Receipt size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-black leading-tight">الإدخال السريع للمصروفات</h2>
            <p className="text-[10px] text-slate-500 font-bold">سجل المصروفات واربطها بمراكز التكلفة فوراً.</p>
          </div>
        </div>
        <button 
          onClick={handlePostAll}
          className="bg-emerald-600 text-white px-8 py-3.5 rounded-[20px] flex items-center gap-2 font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-50 text-sm"
        >
          <Send size={16} /> ترحيل السند ( {expenseRows.length} سطور )
        </button>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto custom-scrollbar pb-2">
          <table className="w-full text-right border-collapse table-fixed min-w-[1300px]">
            <thead className="bg-slate-50/50 text-[9px] uppercase font-black text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-3 py-4 w-10 text-center">#</th>
                <th className="px-3 py-4 w-44">التاريخ والوقت</th>
                <th className="px-3 py-4 w-56">اسم المورد / الشريك</th>
                <th className="px-3 py-4">البيان (وصف المصروف)</th>
                <th className="px-3 py-4 w-56">مركز التكلفة / المشروع</th>
                <th className="px-3 py-4 w-32 text-center">المبلغ</th>
                <th className="px-3 py-4 w-44 text-center">الخزينة / البنك</th>
                <th className="px-3 py-4 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {expenseRows.map((row, index) => (
                <tr key={row.tempId} className="hover:bg-slate-50/20 transition-all group">
                  <td className="px-3 py-2 text-center text-[9px] font-black text-slate-300">{index + 1}</td>
                  <td className="px-2 py-2">
                    <input 
                      type="date" 
                      value={row.date} 
                      onChange={e => updateRow(row.tempId, 'date', e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl text-[10px] font-black text-black outline-none transition-all"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="text" 
                      value={row.partnerName} 
                      onChange={e => updateRow(row.tempId, 'partnerName', e.target.value)}
                      placeholder="اسم المورد..."
                      className="w-full p-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl text-[10px] font-black text-black outline-none transition-all placeholder:text-slate-300"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="text" 
                      value={row.description} 
                      onChange={e => updateRow(row.tempId, 'description', e.target.value)}
                      placeholder="اكتب تفاصيل المصروف..."
                      className="w-full p-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl text-[10px] font-black text-black outline-none transition-all placeholder:text-slate-300"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <select 
                      value={row.costCenterId} 
                      onChange={e => updateRow(row.tempId, 'costCenterId', e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl text-[10px] font-black text-black outline-none cursor-pointer transition-all"
                    >
                      <option value="">اختر مركز التكلفة...</option>
                      {centers.map(c => (
                        <option key={c.id} value={c.id} className="text-black font-black">
                          {c.name} ({c.code})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="number" 
                      value={row.amount || ''} 
                      onChange={e => updateRow(row.tempId, 'amount', Number(e.target.value))}
                      placeholder="0.00"
                      className="w-full p-2.5 bg-rose-50 text-rose-600 border-2 border-transparent focus:border-rose-500 rounded-xl text-[12px] text-center font-black outline-none transition-all"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <select 
                      value={row.paymentAccountId} 
                      onChange={e => updateRow(row.tempId, 'paymentAccountId', e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl text-[10px] font-black text-black outline-none cursor-pointer transition-all"
                    >
                      <option value="">اختر حساب الصرف...</option>
                      {accounts.filter(a => a.category === 'ASSETS').map(a => <option key={a.id} value={a.id} className="text-black font-black">{a.name}</option>)}
                    </select>
                  </td>
                  <td className="px-2 py-2 text-center">
                    <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => duplicateRow(row.tempId)} title="تكرار السطر" className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"><Copy size={13}/></button>
                      <button onClick={() => removeRow(row.tempId)} title="حذف السطر" className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-5 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
          <button 
            onClick={addRow}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-slate-200 text-black rounded-xl font-black text-[11px] hover:bg-slate-50 hover:border-indigo-200 transition-all shadow-sm"
          >
            <PlusCircle size={14} className="text-indigo-600" /> إضافة سطر جديد
          </button>
          
          <div className="flex gap-12">
            <div className="text-center">
              <p className="text-[8px] text-slate-400 font-black uppercase mb-1">إجمالي الحركات</p>
              <p className="text-xl font-black text-black leading-none">{expenseRows.length}</p>
            </div>
            <div className="text-center">
              <p className="text-[8px] text-slate-400 font-black uppercase mb-1">المجموع الكلي للسند</p>
              <p className="text-xl font-black text-rose-600 leading-none">{expenseRows.reduce((s, r) => s + r.amount, 0).toLocaleString()} <span className="text-[10px] font-bold">ج.م</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <h3 className="text-sm font-black text-slate-900 px-4 flex items-center gap-2">
          <Clock size={16} className="text-indigo-600" /> آخر المصروفات المرحلة للنظام
        </h3>
        <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full text-right table-fixed">
            <thead className="bg-slate-50 text-[8px] font-black text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-3 w-32">رقم المستند</th>
                <th className="px-6 py-3">البيان</th>
                <th className="px-6 py-3 w-48">مركز التكلفة</th>
                <th className="px-6 py-3 w-48">اسم المورد</th>
                <th className="px-6 py-3 w-32 text-center">المبلغ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {invoices.slice().reverse().slice(0, 8).map(inv => (
                <tr key={inv.id} className="text-[11px] hover:bg-slate-50/30 transition-all group">
                  <td className="px-6 py-4 font-black text-black">
                    <div className="flex flex-col">
                      <span>{inv.invoiceNumber}</span>
                      <span className="text-[8px] text-slate-400 font-bold">{new Date(inv.date).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-black text-black truncate">{inv.items[0]?.description}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-black border border-indigo-100 text-[10px]">
                      {centers.find(c => c.id === inv.costCenterId)?.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-black text-slate-900">{inv.partnerName}</td>
                  <td className="px-6 py-4 text-center font-black text-rose-600 text-sm">
                    {inv.totalAmount.toLocaleString()} <span className="text-[9px]">ج.م</span>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-300 font-black italic tracking-wide">لا توجد حركات مسجلة حالياً.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`.custom-scrollbar::-webkit-scrollbar { height: 6px; width: 4px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }`}</style>
    </div>
  );
};

export default AccountingModule;
