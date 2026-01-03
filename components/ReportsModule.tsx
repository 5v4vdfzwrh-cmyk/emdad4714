
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Printer, TrendingUp, TrendingDown, DollarSign, PieChart, 
  BarChart, Download, ArrowUpRight, Briefcase, 
  Target, Activity, Layers, Sparkles, BrainCircuit,
  Calendar, Filter, FileSpreadsheet, ChevronDown,
  Search, User, Tag, Clock, ArrowLeftRight, FileText,
  CheckCircle2, AlertCircle, Building2, Receipt, XCircle, RefreshCw
} from 'lucide-react';
import { 
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, Cell, 
  PieChart as RePieChart, Pie, AreaChart, Area,
  ComposedChart, Line
} from 'recharts';
import { CostCenter, Invoice } from '../types';
import { getQuickReportInsight } from '../services/geminiService';

interface ReportsModuleProps {
  centers: CostCenter[];
  invoices: Invoice[];
}

type ReportTab = 'OVERVIEW' | 'PROJECTS' | 'EXPENSES';

const ReportsModule: React.FC<ReportsModuleProps> = ({ centers, invoices }) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('OVERVIEW');
  
  // تواريخ افتراضية (من بداية الشهر الحالي إلى اليوم)
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  const [startDate, setStartDate] = useState<string>(firstDayOfMonth.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(today.toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [aiInsight, setAiInsight] = useState<string>('جاري تحليل البيانات...');
  const [loadingAi, setLoadingAi] = useState(false);

  // حساب الإحصائيات العامة للمؤسسة
  const totals = useMemo(() => {
    const budget = centers.reduce((sum, c) => sum + (c.budget || 0), 0);
    const spent = centers.reduce((sum, c) => sum + (c.spent || 0), 0);
    const revenue = centers.reduce((sum, c) => sum + (c.revenue || 0), 0);
    const profit = revenue - spent;
    const margin = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0';
    return { budget, spent, revenue, profit, margin };
  }, [centers]);

  // فلترة المشروعات/المراكز
  const filteredProjects = useMemo(() => {
    return centers.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.code.toLowerCase().includes(searchQuery.toLowerCase())
    ).map(c => ({
      ...c,
      consumption: c.budget > 0 ? ((c.spent / c.budget) * 100).toFixed(0) : '0',
      profit: (c.revenue || 0) - c.spent,
      margin: (c.revenue || 0) > 0 ? ((( (c.revenue || 0) - c.spent ) / (c.revenue || 0)) * 100).toFixed(1) : '0'
    }));
  }, [centers, searchQuery]);

  // فلترة المصروفات (سجل المصروفات) - تم تحسين المنطق هنا
  const filteredExpenses = useMemo(() => {
    if (!invoices) return [];
    
    return invoices.filter(inv => {
      // 1. التأكد من أنها مصروف (Purchase)
      if (inv.type !== 'PURCHASE') return false;

      // 2. معالجة التاريخ بدقة
      const invDateStr = inv.date.includes('T') ? inv.date.split('T')[0] : inv.date;
      const matchDate = invDateStr >= startDate && invDateStr <= endDate;

      // 3. البحث النصي
      const searchLower = searchQuery.toLowerCase().trim();
      const matchSearch = !searchLower || 
                          inv.partnerName?.toLowerCase().includes(searchLower) || 
                          inv.items?.[0]?.description?.toLowerCase().includes(searchLower) ||
                          inv.invoiceNumber?.toLowerCase().includes(searchLower);

      return matchDate && matchSearch;
    });
  }, [invoices, startDate, endDate, searchQuery]);

  // استدعاء الذكاء الاصطناعي
  useEffect(() => {
    const fetchInsight = async () => {
      setLoadingAi(true);
      try {
        const dataToAnalyze = activeTab === 'OVERVIEW' ? totals : 
                             activeTab === 'PROJECTS' ? { count: centers.length, topProfit: filteredProjects[0]?.profit } : 
                             { totalExpenses: filteredExpenses.reduce((s, i) => s + i.totalAmount, 0), count: filteredExpenses.length };
        const insight = await getQuickReportInsight(dataToAnalyze);
        setAiInsight(insight || 'نصيحة: راقب الانحرافات في الميزانية بدقة.');
      } catch (err) {
        setAiInsight('تأكد من مراجعة التدفقات النقدية الخارجة لهذا الشهر.');
      } finally {
        setLoadingAi(false);
      }
    };
    fetchInsight();
  }, [activeTab, totals, filteredExpenses.length, centers.length, filteredProjects]);

  const handlePrint = () => window.print();

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      
      {/* 1. الترويسة العلوية والتبويبات */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 no-print">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <PieChart className="text-indigo-600" size={36} />
            التقارير والتحليلات المالية
          </h2>
          <p className="text-slate-500 font-bold mt-2">استكشف مؤشرات الأداء وحمل تقاريرك الرسمية بلمسة واحدة.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-[28px] border border-slate-100 shadow-sm">
          <TabButton active={activeTab === 'OVERVIEW'} onClick={() => setActiveTab('OVERVIEW')} label="النظرة العامة" icon={<Layers size={16}/>} />
          <TabButton active={activeTab === 'PROJECTS'} onClick={() => setActiveTab('PROJECTS')} label="أداء المشروعات" icon={<Briefcase size={16}/>} />
          <TabButton active={activeTab === 'EXPENSES'} onClick={() => setActiveTab('EXPENSES')} label="سجل المصروفات" icon={<Receipt size={16}/>} />
          <div className="w-[1px] h-8 bg-slate-100 mx-2"></div>
          <button onClick={handlePrint} className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-xs flex items-center gap-2 hover:bg-black transition-all shadow-xl">
            <Printer size={16} /> استخراج PDF
          </button>
        </div>
      </div>

      {/* 2. شريط الأدوات (الفلاتر) */}
      <div className="bg-white p-6 rounded-[35px] border border-slate-100 shadow-sm flex flex-wrap items-end gap-6 no-print">
        <div className="flex flex-wrap gap-6 flex-1">
          <div className="space-y-2 text-right">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1"><Calendar size={12}/> من تاريخ</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="p-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100 text-right min-w-[180px]" />
          </div>
          <div className="space-y-2 text-right">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1"><Calendar size={12}/> إلى تاريخ</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="p-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100 text-right min-w-[180px]" />
          </div>
          <div className="flex-1 space-y-2 text-right">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">بحث مخصص</label>
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text" 
                placeholder={activeTab === 'EXPENSES' ? "ابحث عن مورد، بيان، أو رقم سند..." : "ابحث عن اسم مشروع أو كود مرجعي..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-12 pl-12 py-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none focus:ring-2 ring-indigo-100 text-right"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500">
                  <XCircle size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
        <button onClick={() => { setSearchQuery(''); setStartDate(firstDayOfMonth.toISOString().split('T')[0]); setEndDate(today.toISOString().split('T')[0]); }} className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:text-indigo-600 transition-all" title="إعادة ضبط الفلاتر">
          <RefreshCw size={20} />
        </button>
      </div>

      {/* 3. محتوى التبويبات */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-10 animate-in fade-in duration-500">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <ReportKPICard title="إجمالي الميزانية المعتمدة" value={totals.budget} icon={<Layers/>} color="indigo" sub="مجموع مخصصات المراكز" />
              <ReportKPICard title="المصروفات الفعلية" value={totals.spent} icon={<TrendingDown/>} color="rose" sub={`نسبة الاستهلاك: ${totals.budget > 0 ? ((totals.spent/totals.budget)*100).toFixed(1) : 0}%`} />
              <ReportKPICard title="إجمالي الإيرادات" value={totals.revenue} icon={<DollarSign/>} color="emerald" sub="التدفقات النقدية الداخلة" />
              <ReportKPICard title="صافي الربح" value={totals.profit} icon={<TrendingUp/>} color="black" sub={`هامش الربح: ${totals.margin}%`} />
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 bg-white p-10 rounded-[50px] border border-slate-100 shadow-sm">
                <div className="flex justify-between items-center mb-10">
                   <h3 className="text-xl font-black text-slate-900">تحليل مراكز التكلفة الأعلى استهلاكاً</h3>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <Activity size={14} className="text-indigo-600"/> مؤشرات حية
                   </span>
                </div>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={filteredProjects.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="code" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} />
                      <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }} />
                      <Legend iconType="circle" />
                      <Bar dataKey="budget" name="الميزانية" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={20} />
                      <Bar dataKey="spent" name="المصروف" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={20} />
                      <Line type="monotone" dataKey="revenue" name="الإيراد" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 bg-slate-900 p-10 rounded-[50px] text-white shadow-2xl relative overflow-hidden flex flex-col items-center">
                 <h3 className="text-lg font-black mb-8 self-start">تكوين الثروة المالية</h3>
                 <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie 
                          data={[
                            { name: 'أرباح', value: totals.profit > 0 ? totals.profit : 0 },
                            { name: 'مصروفات', value: totals.spent },
                            { name: 'متبقي', value: Math.max(0, totals.budget - totals.spent) }
                          ]} 
                          innerRadius={70} 
                          outerRadius={100} 
                          paddingAngle={8} 
                          dataKey="value"
                        >
                          <Cell fill="#10b981" />
                          <Cell fill="#f43f5e" />
                          <Cell fill="#4f46e5" />
                        </Pie>
                        <Tooltip />
                      </RePieChart>
                    </ResponsiveContainer>
                 </div>
                 <div className="w-full space-y-4 mt-8">
                    <LegendDetail color="bg-emerald-500" label="الأرباح المحققة" value={totals.profit} />
                    <LegendDetail color="bg-rose-500" label="المصروفات التشغيلية" value={totals.spent} />
                    <LegendDetail color="bg-indigo-600" label="رأس المال المتاح" value={totals.budget - totals.spent} />
                 </div>
                 <div className="absolute top-[-5%] left-[-5%] w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'PROJECTS' && (
        <div className="bg-white rounded-[45px] border border-slate-100 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
           <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
              <h3 className="text-xl font-black text-slate-900">تحليل ربحية وإنتاجية مراكز التكلفة</h3>
              <span className="bg-white px-4 py-1.5 rounded-full text-[10px] font-black text-slate-400 border border-slate-100 uppercase tracking-widest">
                {filteredProjects.length} مراكز نشطة
              </span>
           </div>
           <div className="overflow-x-auto">
             <table className="w-full text-right">
                <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-6">المركز / المشروع</th>
                    <th className="px-8 py-6 text-center">كود المركز</th>
                    <th className="px-8 py-6 text-center">الميزانية</th>
                    <th className="px-8 py-6 text-center">المصروف</th>
                    <th className="px-8 py-6 text-center">صافي الربح</th>
                    <th className="px-8 py-6 text-center">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredProjects.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-6 font-black text-slate-900 text-sm">{p.name}</td>
                      <td className="px-8 py-6 text-center font-bold text-slate-400 text-xs">#{p.code}</td>
                      <td className="px-8 py-6 text-center font-black text-indigo-600 text-sm">{p.budget.toLocaleString()}</td>
                      <td className="px-8 py-6 text-center font-black text-rose-600 text-sm">{p.spent.toLocaleString()}</td>
                      <td className={`px-8 py-6 text-center font-black text-sm ${p.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{p.profit.toLocaleString()}</td>
                      <td className="px-8 py-6 text-center">
                         <div className="flex flex-col items-center gap-1.5">
                            <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                               <div className={`h-full ${Number(p.consumption) > 90 ? 'bg-rose-500' : 'bg-indigo-600'}`} style={{ width: `${Math.min(100, Number(p.consumption))}%` }}></div>
                            </div>
                            <span className="text-[9px] font-black text-slate-400">{p.consumption}%</span>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
             </table>
           </div>
        </div>
      )}

      {activeTab === 'EXPENSES' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
           {/* Expense Log Dashboard */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-rose-600 text-white p-10 rounded-[40px] shadow-xl shadow-rose-100 relative overflow-hidden">
                 <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">إجمالي مصروفات السجل المفلتر</p>
                 <h4 className="text-4xl font-black">{filteredExpenses.reduce((s, i) => s + i.totalAmount, 0).toLocaleString()} <span className="text-sm font-bold opacity-60">ج.م</span></h4>
                 <TrendingDown size={100} className="absolute bottom-[-20px] left-[-20px] opacity-10" />
              </div>
              <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm flex flex-col justify-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">أكبر مورد مستفيد</p>
                 <h4 className="text-xl font-black text-slate-900 leading-tight">
                    {useMemo(() => {
                      const map: Record<string, number> = {};
                      filteredExpenses.forEach(e => map[e.partnerName] = (map[e.partnerName] || 0) + e.totalAmount);
                      const top = Object.entries(map).sort((a,b) => b[1] - a[1])[0];
                      return top ? `${top[0]}` : 'لا توجد بيانات';
                    }, [filteredExpenses])}
                 </h4>
                 <p className="text-[10px] text-indigo-600 font-bold mt-1">بناءً على نتائج البحث الحالية</p>
              </div>
              <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm flex flex-col justify-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">عدد سندات الصرف</p>
                 <h4 className="text-4xl font-black text-slate-900">{filteredExpenses.length} <span className="text-sm font-bold text-slate-400">سند</span></h4>
              </div>
           </div>

           <div className="bg-white rounded-[45px] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/10">
                 <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                    <Receipt size={20} className="text-indigo-600" />
                    تفاصيل سجل المصروفات التاريخي
                 </h3>
                 <div className="text-[10px] font-black text-slate-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    بيانات حية
                 </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right">
                  <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <tr>
                      <th className="px-10 py-6">رقم السند</th>
                      <th className="px-10 py-6">التاريخ</th>
                      <th className="px-10 py-6">المورد / الجهة</th>
                      <th className="px-10 py-6">بيان المصروف</th>
                      <th className="px-10 py-6">مركز التكلفة</th>
                      <th className="px-10 py-6 text-center">المبلغ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredExpenses.slice().reverse().map(inv => (
                      <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-10 py-6 text-xs font-black text-indigo-600">{inv.invoiceNumber}</td>
                        <td className="px-10 py-6 text-xs font-bold text-slate-400">{new Date(inv.date).toLocaleDateString('ar-EG')}</td>
                        <td className="px-10 py-6 font-black text-slate-900 text-sm">{inv.partnerName}</td>
                        <td className="px-10 py-6 font-bold text-slate-600 text-sm truncate max-w-[250px]">{inv.items?.[0]?.description || 'مصروف عام'}</td>
                        <td className="px-10 py-6">
                           <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-black border border-indigo-100">
                             {centers.find(c => c.id === inv.costCenterId)?.name || 'عام'}
                           </span>
                        </td>
                        <td className="px-10 py-6 text-center font-black text-rose-600 text-base">{inv.totalAmount.toLocaleString()} ج.م</td>
                      </tr>
                    ))}
                    {filteredExpenses.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-32 text-center">
                          <div className="flex flex-col items-center opacity-20 italic">
                             <Receipt size={64} className="mb-4" />
                             <p className="font-black text-lg">لا توجد بيانات مطابقة لهذه الفلاتر</p>
                             <p className="text-xs">تأكد من نطاق التواريخ أو نص البحث</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
           </div>
        </div>
      )}

      {/* 4. تذييل الذكاء الاصطناعي (AI Insight) */}
      <div className="bg-indigo-50 p-8 rounded-[40px] border border-indigo-100 flex items-center gap-8 no-print shadow-inner">
         <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shrink-0 shadow-xl shadow-indigo-200">
           <BrainCircuit className="text-white" size={32} />
         </div>
         <div className="text-right">
           <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1 flex items-center gap-2">
             <Sparkles size={14}/> رؤية تحليلية ذكية لهذا التقرير
           </p>
           <p className="text-base font-bold text-slate-700 italic leading-relaxed">"{loadingAi ? 'جاري استنتاج الرؤية...' : aiInsight}"</p>
         </div>
      </div>

      {/* 5. قالب الطباعة الرسمي (Official Print Layout) */}
      <div id="official-report-print" className="hidden print:block fixed inset-0 bg-white z-[9999] p-12 text-black font-serif" dir="rtl">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="flex justify-between items-center border-b-4 border-slate-900 pb-10">
            <div className="text-right space-y-2">
              <h1 className="text-4xl font-black text-slate-900 leading-tight">إمداد للتوريدات العامة</h1>
              <p className="text-xl font-bold text-slate-600 italic">قسم الإدارة والرقابة المالية</p>
              <div className="mt-4 flex flex-col gap-1 text-sm font-bold text-slate-500">
                <p>تاريخ الاستخراج: {new Date().toLocaleString('ar-EG')}</p>
                <p>الفترة المشمولة: من {startDate} إلى {endDate}</p>
                <p>نوع التقرير: {activeTab === 'OVERVIEW' ? 'التقرير المالي العام' : activeTab === 'PROJECTS' ? 'تقرير أداء المشروعات' : 'سجل المصروفات المجمع'}</p>
              </div>
            </div>
            <div className="text-left flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-900 text-white flex items-center justify-center font-black text-4xl rounded-[30px] mb-4 shadow-xl">E</div>
              <div className="px-4 py-1 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest">OFFICIAL FINANCIAL REPORT</div>
            </div>
          </div>

          <div className="space-y-8">
             <h2 className="text-2xl font-black border-r-8 border-slate-900 pr-4 py-2 bg-slate-50 rounded-lg">خلاصة الأداء المالي للفترة</h2>
             <div className="grid grid-cols-3 gap-6 text-center">
                <div className="border-2 border-slate-200 p-6 rounded-3xl"><p className="text-[10px] font-black text-slate-400 uppercase mb-2">إجمالي الميزانية</p><p className="text-2xl font-black">{totals.budget.toLocaleString()} ج.م</p></div>
                <div className="border-2 border-slate-200 p-6 rounded-3xl"><p className="text-[10px] font-black text-slate-400 uppercase mb-2">إجمالي المصروفات</p><p className="text-2xl font-black text-rose-600">{totals.spent.toLocaleString()} ج.م</p></div>
                <div className="border-2 border-slate-200 p-6 rounded-3xl"><p className="text-[10px] font-black text-slate-400 uppercase mb-2">صافي الربحية</p><p className="text-2xl font-black text-emerald-600">{totals.profit.toLocaleString()} ج.م</p></div>
             </div>

             <div className="space-y-4">
               <h3 className="text-lg font-black border-b-2 border-slate-200 pb-2">تفاصيل المعاملات المدرجة بالتقرير</h3>
               <table className="w-full text-right border-collapse border border-slate-300">
                 <thead className="bg-slate-100 text-xs font-black">
                   <tr>
                     <th className="p-3 border border-slate-300">البيان / المركز</th>
                     <th className="p-3 border border-slate-300 text-center">التاريخ / القيمة</th>
                     <th className="p-3 border border-slate-300 text-center">المبلغ</th>
                     <th className="p-3 border border-slate-300 text-center">الحالة</th>
                   </tr>
                 </thead>
                 <tbody className="text-[11px]">
                   {activeTab === 'EXPENSES' ? filteredExpenses.map((ex, i) => (
                     <tr key={i}>
                       <td className="p-3 border border-slate-300 font-bold">{ex.items?.[0]?.description || 'مصروف عام'}</td>
                       <td className="p-3 border border-slate-300 text-center font-bold text-slate-500">{new Date(ex.date).toLocaleDateString('ar-EG')}</td>
                       <td className="p-3 border border-slate-300 text-center font-black">{ex.totalAmount.toLocaleString()}</td>
                       <td className="p-3 border border-slate-300 text-center font-black text-emerald-600">معتمد</td>
                     </tr>
                   )) : filteredProjects.map((p, i) => (
                     <tr key={i}>
                       <td className="p-3 border border-slate-300 font-bold">{p.name}</td>
                       <td className="p-3 border border-slate-300 text-center font-black">{p.budget.toLocaleString()}</td>
                       <td className="p-3 border border-slate-300 text-center font-black">{p.spent.toLocaleString()}</td>
                       <td className="p-3 border border-slate-300 text-center font-black text-indigo-600">{p.consumption}%</td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </div>

          <div className="pt-24 grid grid-cols-3 gap-12 text-center text-xs">
            <div className="space-y-4">
               <div className="h-20 flex items-center justify-center opacity-10 italic">توقيع المسؤول المالي</div>
               <p className="font-black border-t border-slate-200 pt-2">إدارة الحسابات</p>
            </div>
            <div className="space-y-4">
               <div className="h-20 flex items-center justify-center opacity-10 italic">اعتماد مدير الإدارة</div>
               <p className="font-black border-t border-slate-200 pt-2">مدير الرقابة والتقارير</p>
            </div>
            <div className="space-y-4">
               <div className="h-20 flex items-center justify-center">
                  <Building2 size={64} className="opacity-10"/>
               </div>
               <p className="font-black border-t border-slate-200 pt-2">ختم الشركة الرسمي</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; } 
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        @media print {
          body * { visibility: hidden !important; }
          #official-report-print, #official-report-print * { visibility: visible !important; }
          #official-report-print { 
            position: fixed !important; 
            left: 0 !important; 
            top: 0 !important; 
            width: 100% !important; 
            height: 100% !important;
            display: block !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
          }
          @page { size: A4 portrait; margin: 15mm; }
        }
      `}</style>
    </div>
  );
};

// Sub-components
const TabButton = ({ active, onClick, label, icon }: any) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs transition-all ${active ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
  >
    {icon}
    {label}
  </button>
);

const ReportKPICard = ({ title, value, sub, icon, color }: any) => {
  const styles = {
    indigo: 'bg-white border-indigo-50 text-indigo-600 shadow-indigo-100/10',
    rose: 'bg-white border-rose-50 text-rose-600 shadow-rose-100/10',
    emerald: 'bg-white border-emerald-50 text-emerald-600 shadow-emerald-100/10',
    black: 'bg-slate-900 border-slate-800 text-white shadow-slate-900/40'
  };
  return (
    <div className={`p-8 rounded-[40px] border shadow-xl flex flex-col justify-between h-48 transition-all hover:scale-105 ${styles[color as keyof typeof styles]}`}>
       <div className="flex justify-between items-start">
          <div className={`p-3 rounded-2xl ${color === 'black' ? 'bg-white/10' : 'bg-slate-50'}`}>{icon}</div>
          <ArrowUpRight size={16} className="opacity-20" />
       </div>
       <div>
          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${color === 'black' ? 'text-slate-400' : 'text-slate-400'}`}>{title}</p>
          <h4 className="text-3xl font-black leading-tight tracking-tighter">
            {value.toLocaleString()} 
            <span className="text-xs font-bold mr-1 opacity-40 uppercase"> EGP</span>
          </h4>
          <p className={`text-[9px] font-bold ${color === 'black' ? 'text-indigo-400' : 'text-slate-500'}`}>{sub}</p>
       </div>
    </div>
  );
};

const LegendDetail = ({ color, label, value }: any) => (
  <div className="flex items-center justify-between p-3.5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
     <span className="text-xs font-black">{value.toLocaleString()} ج.م</span>
     <div className="flex items-center gap-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
        <div className={`w-3 h-3 rounded-full ${color}`}></div>
     </div>
  </div>
);

export default ReportsModule;
