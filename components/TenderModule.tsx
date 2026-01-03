
import React, { useState, useMemo } from 'react';
import { 
  PlusCircle, Search, Briefcase, Landmark, ShieldCheck, 
  FileText, CheckCircle2, Edit3, Trash2, 
  Gauge, Send, Coins, 
  FileSpreadsheet, Plus, Tag, Truck, 
  Save, ListChecks, Trash, Gavel, Clock, 
  X, Calculator, Calendar, Info, Percent, ChevronDown, BadgePercent, ReceiptText,
  Settings2, Printer, FileDown, Download, FileCheck, AlertCircle
} from 'lucide-react';
import { Tender, TenderStatus, Attachment, CostCenter, Quotation, QuotationItem } from '../types';

interface TenderModuleProps {
  tenders: Tender[];
  centers: CostCenter[]; 
  onAdd: (tender: any) => void;
  onUpdate: (id: string, tender: any) => void;
  onDelete: (id: string) => void;
  onAward: (tender: Tender) => void;
}

type TenderFilterType = 'ALL' | 'READY' | 'STUDY';

const TENDER_WORKFLOW_STAGES = [
  { id: 'PREPARATION', label: 'الدراسة والتحضير', status: 'PREPARING' as TenderStatus, icon: <FileText size={20} />, description: 'جمع المستندات ودراسة كراسة الشروط فنيًا وماليًا.' },
  { id: 'SUBMISSION', label: 'تقديم العطاء', status: 'SUBMITTED' as TenderStatus, icon: <Send size={20} />, description: 'تسليم المظاريف الفنية والمالية لجهة الطرح.' },
  { id: 'EVALUATION', label: 'التقييم الفني والمالي', status: 'TECH_EVALUATION' as TenderStatus, icon: <Gauge size={20} />, description: 'مرحلة فض المظاريف والرد على الاستفسارات الفنية.' },
  { id: 'DECISION', label: 'الترسية والضمانات', status: 'INITIAL_AWARD' as TenderStatus, icon: <ShieldCheck size={20} />, description: 'صدور قرار الإسناد المبدئي وتقديم خطابات الضمان.' },
  { id: 'CLOSING', label: 'التعاقد النهائي', status: 'WON' as TenderStatus, icon: <CheckCircle2 size={20} />, description: 'توقيع العقد النهائي وتحويل العملية لمشروع قائم.' },
];

const TenderModule: React.FC<TenderModuleProps> = ({ tenders, centers, onAdd, onUpdate, onDelete, onAward }) => {
  const [showModal, setShowModal] = useState(false);
  const [showQuotesModal, setShowQuotesModal] = useState(false);
  const [showAddQuoteModal, setShowAddQuoteModal] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [activeTenderForStatus, setActiveTenderForStatus] = useState<Tender | null>(null);
  const [activeTenderForQuotes, setActiveTenderForQuotes] = useState<Tender | null>(null);
  const [selectedNewStatus, setSelectedNewStatus] = useState<TenderStatus | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<TenderFilterType>('ALL');
  const [modalMode, setModalMode] = useState<'ADD' | 'EDIT'>('ADD');
  const [selectedTenderId, setSelectedTenderId] = useState<string | null>(null);
  
  const [quoteModalMode, setQuoteModalMode] = useState<'ADD' | 'EDIT'>('ADD');
  const [activeQuoteId, setActiveQuoteId] = useState<string | null>(null);
  const [quoteToPrint, setQuoteToPrint] = useState<Quotation | null>(null);
  
  const [quoteFormData, setQuoteFormData] = useState({
    supplierName: '',
    value: 0,
    subTotal: 0,
    taxRate: 14,
    taxAmount: 0,
    discountAmount: 0,
    date: new Date().toISOString().split('T')[0],
    deliveryDuration: '',
    validityPeriod: '',
    paymentTerms: '',
    notes: '',
    items: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }] as QuotationItem[]
  });

  const [formData, setFormData] = useState({
    title: '', 
    clientName: '', 
    referenceNumber: '', 
    status: 'PREPARING' as TenderStatus,
    bidValue: 0,
    documentPrice: 0, 
    bidBondAmount: 0, 
    finalBondAmount: 0,
    category: 'إنشاءات', 
    description: '', 
    attachments: [] as Attachment[],
    quotations: [] as Quotation[]
  });

  const stats = useMemo(() => {
    const activeTenders = tenders.filter(t => !centers.some(c => c.tenderId?.toString() === t.id.toString()));
    return {
      total: activeTenders.length,
      awarded: activeTenders.filter(t => t.status === 'WON' || t.status === 'INITIAL_AWARD').length,
      underStudy: activeTenders.filter(t => t.status === 'PREPARING' || t.status === 'SUBMITTED' || t.status === 'TECH_EVALUATION').length,
      totalValue: activeTenders.reduce((acc, t) => acc + (t.bidValue || 0), 0)
    };
  }, [tenders, centers]);

  const filteredTenders = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return tenders.filter(t => {
      const hasCenter = centers.some(c => c.tenderId?.toString() === t.id.toString());
      if (hasCenter) return false;

      if (activeFilter === 'READY') {
        if (t.status !== 'WON' && t.status !== 'INITIAL_AWARD') return false;
      } else if (activeFilter === 'STUDY') {
        const studyStatuses = ['PREPARING', 'SUBMITTED', 'TECH_EVALUATION'];
        if (!studyStatuses.includes(t.status)) return false;
      }

      const searchContent = `${t.title} ${t.clientName} ${t.referenceNumber} ${t.description || ''} ${t.category || ''}`.toLowerCase();
      return !query || searchContent.includes(query);
    });
  }, [tenders, searchQuery, centers, activeFilter]);

  const handleEdit = (tender: Tender) => {
    setSelectedTenderId(tender.id);
    setFormData({
      title: tender.title,
      clientName: tender.clientName,
      referenceNumber: tender.referenceNumber,
      status: tender.status,
      bidValue: tender.bidValue || 0,
      documentPrice: tender.documentPrice || 0,
      bidBondAmount: tender.bidBondAmount || 0,
      finalBondAmount: tender.finalBondAmount || 0,
      category: tender.category || 'عام',
      description: tender.description || '',
      attachments: tender.attachments || [],
      quotations: tender.quotations || []
    });
    setModalMode('EDIT');
    setShowModal(true);
  };

  const recalculateQuoteTotals = (items: QuotationItem[], taxRate: number, discount: number) => {
    const subTotal = items.reduce((acc, item) => acc + item.total, 0);
    const taxAmount = (subTotal - discount) * (taxRate / 100);
    const totalValue = subTotal - discount + taxAmount;
    return { subTotal, taxAmount, totalValue };
  };

  const handleOpenAddQuote = () => {
    setQuoteModalMode('ADD');
    setQuoteFormData({
      supplierName: '',
      value: 0,
      subTotal: 0,
      taxRate: 14,
      taxAmount: 0,
      discountAmount: 0,
      date: new Date().toISOString().split('T')[0],
      deliveryDuration: '',
      validityPeriod: '',
      paymentTerms: '',
      notes: '',
      items: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }]
    });
    setShowAddQuoteModal(true);
  };

  const handleUpdateQuoteItem = (itemId: string, field: keyof QuotationItem, val: any) => {
    const updatedItems = quoteFormData.items.map(item => {
      if (item.id === itemId) {
        const newItem = { ...item, [field]: val };
        if (field === 'quantity' || field === 'unitPrice') {
          newItem.total = newItem.quantity * newItem.unitPrice;
        }
        return newItem;
      }
      return item;
    });
    
    const { subTotal, taxAmount, totalValue } = recalculateQuoteTotals(updatedItems, quoteFormData.taxRate, quoteFormData.discountAmount);
    setQuoteFormData({ 
      ...quoteFormData, 
      items: updatedItems, 
      subTotal, 
      taxAmount, 
      value: totalValue 
    });
  };

  const addQuoteItem = () => {
    const newItem = { id: Math.random().toString(36).substr(2, 9), description: '', quantity: 1, unitPrice: 0, total: 0 };
    const updatedItems = [...quoteFormData.items, newItem];
    const { subTotal, taxAmount, totalValue } = recalculateQuoteTotals(updatedItems, quoteFormData.taxRate, quoteFormData.discountAmount);
    setQuoteFormData({ 
      ...quoteFormData, 
      items: updatedItems, 
      subTotal, 
      taxAmount, 
      value: totalValue 
    });
  };

  const removeQuoteItem = (id: string) => {
    if (quoteFormData.items.length === 1) return;
    const updatedItems = quoteFormData.items.filter(i => i.id !== id);
    const { subTotal, taxAmount, totalValue } = recalculateQuoteTotals(updatedItems, quoteFormData.taxRate, quoteFormData.discountAmount);
    setQuoteFormData({ 
      ...quoteFormData, 
      items: updatedItems, 
      subTotal, 
      taxAmount, 
      value: totalValue 
    });
  };

  const handleFinancialFieldChange = (field: 'taxRate' | 'discountAmount', value: number) => {
    const { subTotal, taxAmount, totalValue } = recalculateQuoteTotals(
      quoteFormData.items, 
      field === 'taxRate' ? value : quoteFormData.taxRate, 
      field === 'discountAmount' ? value : quoteFormData.discountAmount
    );
    setQuoteFormData({ 
      ...quoteFormData, 
      [field]: value,
      subTotal, 
      taxAmount, 
      value: totalValue 
    });
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTenderForQuotes) {
      let updatedQuotes: Quotation[];
      if (quoteModalMode === 'EDIT' && activeQuoteId) {
        updatedQuotes = (activeTenderForQuotes.quotations || []).map(q => 
          q.id === activeQuoteId ? { ...quoteFormData, id: activeQuoteId } : q
        );
      } else {
        const newQuote: Quotation = { ...quoteFormData, id: Math.random().toString(36).substr(2, 9) };
        updatedQuotes = [...(activeTenderForQuotes.quotations || []), newQuote];
      }
      onUpdate(activeTenderForQuotes.id, { ...activeTenderForQuotes, quotations: updatedQuotes });
      setActiveTenderForQuotes({ ...activeTenderForQuotes, quotations: updatedQuotes });
      setShowAddQuoteModal(false);
    }
  };

  const handlePrintQuote = (quote: Quotation) => {
    setQuoteToPrint(quote);
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const getStatusLabel = (status: TenderStatus) => {
    const stage = TENDER_WORKFLOW_STAGES.find(s => s.status === status);
    if (stage) return stage.label;
    if (status === 'LOST') return 'لم يوفق';
    if (status === 'CANCELED') return 'ملغاة';
    return status;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* إحصائيات المناقصات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
        <button onClick={() => setActiveFilter('ALL')} className={`bg-white p-6 rounded-[32px] border-2 transition-all flex items-center gap-5 text-right ${activeFilter === 'ALL' ? 'border-indigo-600 shadow-xl scale-105' : 'border-slate-100 hover:border-indigo-200'}`}>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${activeFilter === 'ALL' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'}`}><Briefcase size={28} /></div>
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">المناقصات الجارية</p><h4 className="text-2xl font-black text-black">{stats.total}</h4></div>
        </button>
        <button onClick={() => setActiveFilter('READY')} className={`bg-white p-6 rounded-[32px] border-2 transition-all flex items-center gap-5 text-right ${activeFilter === 'READY' ? 'border-emerald-600 shadow-xl scale-105' : 'border-slate-100 hover:border-emerald-200'}`}>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${activeFilter === 'READY' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600'}`}><ShieldCheck size={28} /></div>
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">جاهزة للترسية</p><h4 className="text-2xl font-black text-emerald-600">{stats.awarded}</h4></div>
        </button>
        <button onClick={() => setActiveFilter('STUDY')} className={`bg-white p-6 rounded-[32px] border-2 transition-all flex items-center gap-5 text-right ${activeFilter === 'STUDY' ? 'border-amber-600 shadow-xl scale-105' : 'border-slate-100 hover:border-amber-200'}`}>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${activeFilter === 'STUDY' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-600'}`}><Clock size={28} /></div>
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">تحت الدراسة</p><h4 className="text-2xl font-black text-amber-600">{stats.underStudy}</h4></div>
        </button>
        <div className="bg-black p-6 rounded-[32px] shadow-2xl flex items-center gap-5 border border-white/5 overflow-hidden">
          <div className="w-14 h-14 bg-white/10 text-white rounded-2xl flex items-center justify-center shadow-lg"><Coins size={28} /></div>
          <div className="text-right"><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">إجمالي قيمة العطاءات</p><h4 className="text-xl font-black text-white">{stats.totalValue.toLocaleString()} <span className="text-[10px]">ج.م</span></h4></div>
        </div>
      </div>

      {/* البحث والفلترة */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 no-print">
        <div className="relative flex-1 max-w-xl group">
          <Search className="absolute right-6 top-1/2 -translate-y-1/2 text-black" size={22} />
          <input type="text" placeholder="ابحث في المناقصات..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pr-16 pl-8 py-5 bg-white border-2 border-slate-100 rounded-[28px] text-base font-black text-black focus:border-black outline-none shadow-sm transition-all" />
        </div>
        <button onClick={() => { setModalMode('ADD'); setShowModal(true); }} className="bg-black text-white px-10 py-5 rounded-[28px] font-black text-base flex items-center gap-3 hover:bg-slate-800 transition-all shadow-2xl"><PlusCircle size={22} /> تسجيل عملية جديدة</button>
      </div>

      {/* قائمة المناقصات */}
      <div className="grid grid-cols-1 gap-8 no-print">
        {filteredTenders.map(t => (
          <div key={t.id} className="bg-white rounded-[45px] border-2 border-slate-100 shadow-sm hover:shadow-2xl transition-all p-10 group relative overflow-hidden">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10 mb-8">
              <div className="flex items-center gap-8 flex-1 min-w-0">
                <div className="w-20 h-20 bg-slate-50 text-black rounded-[30px] flex items-center justify-center transition-all shadow-inner shrink-0 group-hover:bg-black group-hover:text-white"><Landmark size={36} /></div>
                <div className="min-w-0">
                  <h3 className="font-black text-black text-2xl leading-tight truncate max-w-md">{t.title}</h3>
                  <div className="flex items-center gap-4 text-sm font-bold text-right mt-2">
                    <span className="text-indigo-700 font-black px-2 py-0.5 bg-indigo-50 rounded-lg">#{t.referenceNumber}</span>
                    <span className="text-slate-400">العميل: {t.clientName}</span>
                    <span className="px-4 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest bg-indigo-50 text-indigo-700 border-indigo-100">{getStatusLabel(t.status)}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button onClick={() => { setActiveTenderForQuotes(t); setShowQuotesModal(true); }} className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center hover:bg-emerald-600 hover:text-white border border-emerald-100 transition-all relative" title="عروض الأسعار">
                  <FileSpreadsheet size={20} />
                  {t.quotations && t.quotations.length > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white font-black">{t.quotations.length}</span>}
                </button>
                <button onClick={() => handleEdit(t)} className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center hover:bg-indigo-600 hover:text-white border border-indigo-100" title="تعديل"><Edit3 size={20} /></button>
                <button onClick={() => { setActiveTenderForStatus(t); setShowStatusPicker(true); setSelectedNewStatus(t.status); }} className="w-12 h-12 bg-slate-100 text-black rounded-2xl flex items-center justify-center hover:bg-black hover:text-white transition-all" title="ترقية الحالة"><Settings2 size={20} /></button>
                <button onClick={() => onDelete(t.id)} className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center hover:bg-rose-600 hover:text-white"><Trash2 size={20} /></button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 bg-slate-50 rounded-[35px]">
              <div className="space-y-1"><p className="text-[9px] font-black text-slate-400 uppercase">ثمن الكراسة</p><p className="text-lg font-black text-black">{(t.documentPrice || 0).toLocaleString()} ج.م</p></div>
              <div className="space-y-1"><p className="text-[9px] font-black text-slate-400 uppercase">التأمين الابتدائي</p><p className="text-lg font-black text-black">{(t.bidBondAmount || 0).toLocaleString()} ج.م</p></div>
              <div className="space-y-1"><p className="text-[9px] font-black text-slate-400 uppercase">التأمين النهائي</p><p className="text-lg font-black text-black">{(t.finalBondAmount || 0).toLocaleString()} ج.م</p></div>
              <div className="space-y-1 border-r-2 border-indigo-600 pr-6"><p className="text-[9px] font-black text-slate-400 uppercase">قيمة العطاء</p><p className="text-xl font-black text-indigo-700">{(t.bidValue || 0).toLocaleString()} ج.م</p></div>
            </div>
          </div>
        ))}
      </div>

      {/* نافذة إدارة عروض الأسعار */}
      {showQuotesModal && activeTenderForQuotes && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in no-print">
          <div className="bg-white rounded-[40px] w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
             <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg"><FileSpreadsheet size={20}/></div>
                  <h3 className="text-xl font-black text-black">إدارة عروض أسعار الموردين للمناقصة</h3>
                </div>
                <button onClick={() => setShowQuotesModal(false)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-black font-bold border border-slate-200 hover:text-rose-600 transition-colors">×</button>
             </div>
             <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-white">
               <p className="text-sm font-bold text-slate-500">تم تسجيل ({activeTenderForQuotes.quotations?.length || 0}) عروض لهذه العملية.</p>
               <button onClick={handleOpenAddQuote} className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-black text-xs flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
                 <Plus size={16} /> إضافة عرض سعر جديد
               </button>
             </div>
             <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/30">
                {activeTenderForQuotes.quotations && activeTenderForQuotes.quotations.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activeTenderForQuotes.quotations.map(q => (
                      <div key={q.id} className="bg-white p-8 rounded-[35px] border border-slate-100 shadow-sm hover:shadow-xl transition-all relative flex flex-col text-right group">
                        <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shadow-inner"><Truck size={24}/></div>
                          <div className="flex gap-2">
                            <button onClick={() => handlePrintQuote(q)} className="p-2 text-emerald-500 hover:text-emerald-700 transition-colors" title="تصدير PDF للطباعة">
                              <Printer size={22}/>
                            </button>
                            <button onClick={() => { 
                              setActiveQuoteId(q.id); 
                              setQuoteFormData({...q}); 
                              setQuoteModalMode('EDIT'); 
                              setShowAddQuoteModal(true); 
                            }} className="p-2 text-indigo-400 hover:text-indigo-600 transition-colors">
                              <Edit3 size={18}/>
                            </button>
                            <button onClick={() => onUpdate(activeTenderForQuotes.id, { ...activeTenderForQuotes, quotations: activeTenderForQuotes.quotations?.filter(quote => quote.id !== q.id) })} className="p-2 text-rose-400 hover:text-rose-600 transition-colors">
                              <Trash size={18}/>
                            </button>
                          </div>
                        </div>
                        <h4 className="text-xl font-black text-slate-900 mb-1">{q.supplierName}</h4>
                        <div className="flex items-baseline gap-2 mb-6">
                          <p className="text-2xl font-black text-emerald-600">{q.value.toLocaleString()}</p>
                          <span className="text-[10px] font-bold text-slate-400">ج.م (صافي)</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mb-8">
                          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100"><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">التوريد خلال</p><p className="text-[11px] font-black text-slate-700">{q.deliveryDuration || '---'}</p></div>
                          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100"><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">صلاحية العرض</p><p className="text-[11px] font-black text-slate-700">{q.validityPeriod || '---'}</p></div>
                        </div>
                        
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                           <Info size={16} className="text-indigo-600" />
                           <p className="text-[10px] font-bold text-slate-500 leading-relaxed truncate">{q.notes || 'لا توجد ملاحظات إضافية مسجلة'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-24 opacity-20">
                    <FileSpreadsheet size={64} className="mx-auto mb-4 text-slate-300"/>
                    <p className="font-black italic text-slate-400">لا توجد عروض أسعار مسجلة لهذه المناقصة بعد.</p>
                  </div>
                )}
             </div>
          </div>
        </div>
      )}

      {/* نافذة إضافة عرض سعر جديد - الإنتاجية الكاملة */}
      {showAddQuoteModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in no-print">
          <div className="bg-[#F8FAFC] rounded-[45px] w-full max-w-6xl shadow-2xl flex flex-col max-h-[96vh] overflow-hidden border border-white/20">
             <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-sm">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-200 rotate-3"><ReceiptText size={28}/></div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 leading-none mb-1">{quoteModalMode === 'ADD' ? 'تحرير عرض سعر جديد' : 'تعديل عرض السعر'}</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">المناقصة: {activeTenderForQuotes?.title}</p>
                  </div>
                </div>
                <button onClick={() => setShowAddQuoteModal(false)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-300 hover:text-rose-600 font-bold border border-slate-100 transition-all hover:scale-110">×</button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-slate-50/20">
                <form onSubmit={handleSaveQuote} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                   {/* الجانب الأيمن: البيانات الأساسية والبنود */}
                   <div className="lg:col-span-8 space-y-10">
                      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-8 text-right">
                         <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
                            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center"><Truck size={18}/></div>
                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">بيانات المورد والجدول الزمني</h4>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
                            <div className="space-y-2">
                               <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mr-2">اسم الشركة الموردة</label>
                               <input type="text" required value={quoteFormData.supplierName} onChange={e => setQuoteFormData({...quoteFormData, supplierName: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 font-black text-sm outline-none transition-all focus:bg-white text-right" placeholder="أدخل اسم المورد..." />
                            </div>
                            <div className="space-y-2">
                               <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mr-2">تاريخ إصدار العرض</label>
                               <input type="date" required value={quoteFormData.date} onChange={e => setQuoteFormData({...quoteFormData, date: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 font-black text-sm outline-none transition-all focus:bg-white text-right" />
                            </div>
                            <div className="space-y-2">
                               <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mr-2">مدة التوريد المتوقعة</label>
                               <input type="text" value={quoteFormData.deliveryDuration} onChange={e => setQuoteFormData({...quoteFormData, deliveryDuration: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 font-black text-sm outline-none transition-all focus:bg-white text-right" placeholder="مثال: 15 يوم عمل" />
                            </div>
                            <div className="space-y-2">
                               <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mr-2">صلاحية عرض السعر</label>
                               <input type="text" value={quoteFormData.validityPeriod} onChange={e => setQuoteFormData({...quoteFormData, validityPeriod: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 font-black text-sm outline-none transition-all focus:bg-white text-right" placeholder="مثال: صالح لمدة 30 يوم" />
                            </div>
                         </div>
                      </div>

                      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-6">
                         <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                            <button type="button" onClick={addQuoteItem} className="flex items-center gap-2 bg-indigo-50 text-indigo-600 font-black text-xs hover:bg-indigo-600 hover:text-white px-5 py-2.5 rounded-xl transition-all shadow-sm"><Plus size={16}/> إضافة سطر بند</button>
                            <h4 className="text-sm font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest"><ListChecks size={18} className="text-indigo-600" /> تفاصيل البنود والكميات</h4>
                         </div>
                         
                         <div className="overflow-x-auto custom-scrollbar">
                            <table className="w-full text-right border-collapse">
                              <thead className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                <tr>
                                  <th className="px-4 py-4 w-12"></th>
                                  <th className="px-4 py-4">وصف البند / المنتج</th>
                                  <th className="px-4 py-4 text-center w-24">الكمية</th>
                                  <th className="px-4 py-4 text-center w-36">سعر الوحدة</th>
                                  <th className="px-4 py-4 text-center w-36">المجموع</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                {quoteFormData.items.map((item, idx) => (
                                  <tr key={item.id} className="group transition-colors hover:bg-slate-50/50">
                                    <td className="py-3">
                                      <button type="button" onClick={() => removeQuoteItem(item.id)} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"><Trash size={16}/></button>
                                    </td>
                                    <td className="px-2 py-3">
                                      <input type="text" value={item.description} onChange={e => handleUpdateQuoteItem(item.id, 'description', e.target.value)} className="w-full p-4 bg-slate-50 rounded-xl border-none text-[12px] font-bold outline-none focus:bg-white focus:ring-1 ring-indigo-100 text-right" placeholder="أدخل الوصف الفني..." />
                                    </td>
                                    <td className="px-2 py-3">
                                      <input type="number" value={item.quantity} onChange={e => handleUpdateQuoteItem(item.id, 'quantity', Number(e.target.value))} className="w-full p-4 bg-slate-50 rounded-xl border-none text-[12px] font-black text-center outline-none focus:bg-white focus:ring-1 ring-indigo-100" />
                                    </td>
                                    <td className="px-2 py-3">
                                      <input type="number" value={item.unitPrice} onChange={e => handleUpdateQuoteItem(item.id, 'unitPrice', Number(e.target.value))} className="w-full p-4 bg-slate-50 rounded-xl border-none text-[12px] font-black text-center outline-none focus:bg-white focus:ring-1 ring-indigo-100" />
                                    </td>
                                    <td className="px-2 py-3">
                                      <div className="w-full p-4 bg-indigo-50/50 text-indigo-700 rounded-xl text-[12px] font-black text-center border border-indigo-50">{item.total.toLocaleString()}</div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                         </div>
                      </div>

                      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-4 text-right">
                         <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mr-2">شروط الدفع والملاحظات المالية</label>
                         <textarea value={quoteFormData.paymentTerms} onChange={e => setQuoteFormData({...quoteFormData, paymentTerms: e.target.value})} className="w-full p-6 bg-slate-50 rounded-[30px] border-none font-bold text-sm outline-none min-h-[120px] focus:ring-2 ring-indigo-50 focus:bg-white text-right" placeholder="اذكر شروط الدفع، الضرائب الإضافية، وأي شروط فنية خاصة..." />
                      </div>
                   </div>

                   {/* الجانب الأيسر: الخلاصة المالية والاعتماد */}
                   <div className="lg:col-span-4 space-y-8">
                      <div className="bg-white p-8 rounded-[45px] shadow-xl border border-slate-100 space-y-8 sticky top-0 text-right">
                         <div className="flex items-center gap-2 border-b border-slate-50 pb-4 justify-end">
                            <h4 className="text-sm font-black text-slate-900 uppercase">الخلاصة المالية</h4>
                            <Calculator className="text-indigo-600" size={20}/>
                         </div>
                         
                         <div className="space-y-6">
                            <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                               <span className="text-slate-900 font-black">{quoteFormData.subTotal.toLocaleString()} ج.م</span>
                               <span>المجموع الفرعي:</span>
                            </div>

                            <div className="space-y-3">
                               <div className="flex justify-between items-center text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                  <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                                    <BadgePercent size={14} className="text-rose-400" />
                                    <input 
                                      type="number" 
                                      value={quoteFormData.discountAmount} 
                                      onChange={(e) => handleFinancialFieldChange('discountAmount', Number(e.target.value))}
                                      className="w-20 bg-transparent text-center font-black outline-none text-rose-600" 
                                    />
                                  </div>
                                  <span>الخصم الممنوح:</span>
                               </div>
                            </div>

                            <div className="space-y-3">
                               <div className="flex justify-between items-center text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                  <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-black text-indigo-400">%</span>
                                    <input 
                                      type="number" 
                                      value={quoteFormData.taxRate} 
                                      onChange={(e) => handleFinancialFieldChange('taxRate', Number(e.target.value))}
                                      className="w-12 bg-transparent text-center font-black outline-none text-indigo-600" 
                                    />
                                  </div>
                                  <span>ضريبة القيمة المضافة:</span>
                               </div>
                               <div className="flex justify-between text-[11px] font-bold text-indigo-400 px-2">
                                  <span>{quoteFormData.taxAmount.toLocaleString()} ج.م</span>
                                  <span>مبلغ الضريبة:</span>
                               </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 space-y-1 text-right">
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">إجمالي قيمة العرض (شامل الضريبة)</p>
                               <h4 className="text-4xl font-black text-indigo-700 tracking-tighter">
                                 {quoteFormData.value.toLocaleString()} 
                                 <span className="text-sm font-bold mr-2">ج.م</span>
                               </h4>
                            </div>
                         </div>

                         <div className="pt-8 space-y-4">
                            <button type="submit" className="w-full py-6 bg-slate-900 text-white rounded-[28px] font-black text-lg hover:bg-indigo-600 transition-all shadow-2xl flex items-center justify-center gap-3">
                               <FileCheck size={20} /> حفظ واعتماد عرض السعر
                            </button>
                            <button type="button" onClick={() => setShowAddQuoteModal(false)} className="w-full py-4 text-slate-400 font-bold text-sm hover:text-rose-500 transition-colors">إلغاء العملية</button>
                         </div>
                         
                         <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 flex gap-4">
                            <AlertCircle size={24} className="text-indigo-500 shrink-0" />
                            <p className="text-[10px] font-bold text-indigo-800 leading-relaxed text-right">تنبيه: سيتم حفظ هذا العرض كمسودة قابلة للتصدير للطباعة والمقارنة الفنية لاحقاً.</p>
                         </div>
                      </div>
                   </div>
                </form>
             </div>
          </div>
        </div>
      )}

      {/* نموذج المناقصة الرئيسي */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in no-print">
          <div className="bg-white rounded-[40px] w-full max-w-4xl shadow-2xl flex flex-col max-h-[92vh]">
             <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center shadow-lg"><Edit3 size={24}/></div>
                  <h3 className="text-2xl font-black text-black">{modalMode === 'ADD' ? 'تسجيل مناقصة جديدة' : 'تعديل بيانات المناقصة'}</h3>
                </div>
                <button onClick={() => setShowModal(false)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-black font-bold border border-slate-200">×</button>
             </div>
             <div className="overflow-y-auto p-12 custom-scrollbar">
               <form onSubmit={(e) => { e.preventDefault(); if (modalMode === 'ADD') onAdd(formData); else if (selectedTenderId) onUpdate(selectedTenderId, formData); setShowModal(false); }} className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
                    <FormField label="عنوان المشروع" value={formData.title} onChange={(v:any) => setFormData({...formData, title: v})} required />
                    <FormField label="الجهة الطارحة" value={formData.clientName} onChange={(v:any) => setFormData({...formData, clientName: v})} required />
                    <FormField label="الرقم المرجعي" value={formData.referenceNumber} onChange={(v:any) => setFormData({...formData, referenceNumber: v})} />
                    <FormField label="قيمة العطاء المتوقعة" type="number" value={formData.bidValue} onChange={(v:any) => setFormData({...formData, bidValue: Number(v)})} />
                    <FormField label="ثمن الكراسة" type="number" value={formData.documentPrice} onChange={(v:any) => setFormData({...formData, documentPrice: Number(v)})} />
                    <FormField label="التأمين الابتدائي" type="number" value={formData.bidBondAmount} onChange={(v:any) => setFormData({...formData, bidBondAmount: Number(v)})} />
                    <FormField label="التأمين النهائي" type="number" value={formData.finalBondAmount} onChange={(v:any) => setFormData({...formData, finalBondAmount: Number(v)})} />
                    <FormField label="الفئة / المجال" value={formData.category} onChange={(v:any) => setFormData({...formData, category: v})} />
                  </div>
                  <div className="space-y-4 text-right">
                    <label className="text-[11px] font-black text-black uppercase tracking-wider px-1">وصف وتفاصيل المناقصة</label>
                    <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-6 bg-slate-50 border-2 border-transparent focus:border-black rounded-3xl text-black font-bold outline-none min-h-[140px] shadow-inner transition-all text-right" placeholder="اكتب ملاحظات المناقصة هنا..." />
                  </div>
                  <button type="submit" className="w-full bg-black text-white font-black py-6 rounded-[28px] hover:bg-slate-800 transition-all text-xl shadow-2xl">
                    <Save size={24} className="inline ml-2"/> {modalMode === 'ADD' ? 'حفظ المناقصة الجديدة' : 'تحديث البيانات'}
                  </button>
               </form>
             </div>
          </div>
        </div>
      )}

      {/* مغير الحالة */}
      {showStatusPicker && activeTenderForStatus && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in no-print">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-2xl font-black text-black">تحديث مسار العملية</h3>
              <button onClick={() => setShowStatusPicker(false)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-black font-bold border border-slate-200">×</button>
            </div>
            <div className="p-10 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar text-right">
              {TENDER_WORKFLOW_STAGES.map((stage) => (
                <button key={stage.id} onClick={() => setSelectedNewStatus(stage.status)} className={`flex items-center gap-6 p-6 rounded-[28px] border-2 transition-all text-right w-full group ${selectedNewStatus === stage.status ? 'border-black bg-slate-50 shadow-xl' : 'border-slate-100 bg-white hover:border-black'}`}>
                  <div className={`w-12 h-12 rounded-[18px] flex items-center justify-center transition-all ${selectedNewStatus === stage.status ? 'bg-black text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}>{stage.icon}</div>
                  <div className="text-right flex-1"><h4 className="text-base font-black text-black">{stage.label}</h4><p className="text-[10px] text-slate-400 font-bold">{stage.description}</p></div>
                </button>
              ))}
              <div className="flex gap-4 pt-8 border-t border-slate-100">
                <button disabled={!selectedNewStatus} onClick={() => { if (activeTenderForStatus && selectedNewStatus) onUpdate(activeTenderForStatus.id, { ...activeTenderForStatus, status: selectedNewStatus }); setShowStatusPicker(false); }} className="flex-1 py-5 bg-black text-white rounded-[24px] font-black hover:bg-slate-800 transition-all shadow-xl disabled:opacity-30">تأكيد ترقية الحالة</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* قالب طباعة عرض السعر المطور - النسخة المهنية الجاهزة للعمل */}
      <div id="quotation-print-template" className="hidden print:block fixed inset-0 bg-white z-[9999] p-16 text-black font-serif" dir="rtl">
        {quoteToPrint && (
          <div className="max-w-4xl mx-auto space-y-12 bg-white">
            {/* الترويسة الرسمية */}
            <div className="flex justify-between items-center border-b-4 border-slate-900 pb-10">
              <div className="text-right space-y-2">
                <h1 className="text-4xl font-black text-slate-900 leading-tight">إمداد للتوريدات العامة</h1>
                <p className="text-xl font-bold text-slate-600">قسم المقاولات وصيانة المعدات</p>
                <div className="mt-6 flex flex-col gap-1 text-sm font-bold text-slate-500">
                  <p>الرقم الضريبي: ٤٤٥-٨٩٠-٣٢١</p>
                  <p>تليفون: ٠١٠٩٩٠٠٠٠٠٠ / ٠١١٢٣٠٠٠٠٠٠</p>
                  <p>العنوان: القاهرة، التجمع الخامس، مبنى إمداد الإداري</p>
                </div>
              </div>
              <div className="text-left flex flex-col items-center">
                <div className="w-24 h-24 bg-slate-900 text-white flex items-center justify-center font-black text-5xl rounded-[35px] mb-4 shadow-2xl">E</div>
                <div className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">OFFICIAL QUOTE</div>
              </div>
            </div>

            {/* بيانات عرض السعر والمناقصة */}
            <div className="grid grid-cols-2 gap-12 py-8 bg-slate-50 rounded-[40px] px-10 border border-slate-200">
              <div className="space-y-4 text-right">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">موجّه إلى السيد/الشركة:</p>
                  <p className="text-xl font-black text-slate-900">{quoteToPrint.supplierName}</p>
                </div>
                <div className="space-y-1 pt-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">بخصوص مشروع:</p>
                  <p className="text-sm font-black text-slate-700">{activeTenderForQuotes?.title}</p>
                  <p className="text-[11px] font-bold text-indigo-600">مرجع: #{activeTenderForQuotes?.referenceNumber}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-right">
                <div className="space-y-1"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">تاريخ الإصدار</p><p className="text-sm font-black">{quoteToPrint.date}</p></div>
                <div className="space-y-1"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">صلاحية العرض</p><p className="text-sm font-black">{quoteToPrint.validityPeriod || '١٥ يوم'}</p></div>
                <div className="space-y-1"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">مدة التوريد</p><p className="text-sm font-black">{quoteToPrint.deliveryDuration || 'فوري'}</p></div>
                <div className="space-y-1"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">طريقة الدفع</p><p className="text-sm font-black">حسب التعاقد</p></div>
              </div>
            </div>

            {/* جدول المواصفات والأسعار */}
            <div className="space-y-4 pt-4">
              <h3 className="text-xl font-black border-r-8 border-slate-900 pr-4 py-2 bg-slate-50 rounded-lg">تفاصيل البنود والكميات</h3>
              <table className="w-full text-right border-collapse overflow-hidden rounded-2xl border border-slate-200">
                <thead className="bg-slate-900 text-white text-xs font-black">
                  <tr>
                    <th className="p-5 border border-slate-800 w-16 text-center">م</th>
                    <th className="p-5 border border-slate-800">وصف البند الفني</th>
                    <th className="p-5 border border-slate-800 text-center w-28">الكمية</th>
                    <th className="p-5 border border-slate-800 text-center w-36">سعر الوحدة</th>
                    <th className="p-5 border border-slate-800 text-center w-40">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {quoteToPrint.items?.map((item, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                      <td className="p-5 border border-slate-100 text-center font-bold text-slate-400">{i + 1}</td>
                      <td className="p-5 border border-slate-100 font-bold text-slate-800 leading-relaxed">{item.description}</td>
                      <td className="p-5 border border-slate-100 text-center font-black">{item.quantity}</td>
                      <td className="p-5 border border-slate-100 text-center font-black">{item.unitPrice.toLocaleString()}</td>
                      <td className="p-5 border border-slate-100 text-center font-black bg-slate-50/80">{item.total.toLocaleString()}</td>
                    </tr>
                  ))}
                  {/* سطور فارغة لإكمال الشكل إذا كانت البنود قليلة */}
                  {[...Array(Math.max(0, 5 - (quoteToPrint.items?.length || 0)))].map((_, idx) => (
                    <tr key={`empty-${idx}`} className="h-12 opacity-20">
                      <td className="p-5 border border-slate-50 text-center font-bold">---</td>
                      <td className="p-5 border border-slate-50"></td>
                      <td className="p-5 border border-slate-50 text-center font-black"></td>
                      <td className="p-5 border border-slate-50 text-center font-black"></td>
                      <td className="p-5 border border-slate-50 text-center font-black bg-slate-50/20"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ملخص الحسابات النهائية */}
            <div className="flex justify-between pt-6">
              <div className="w-1/2 p-8 bg-slate-50 rounded-[40px] border border-slate-200 text-right space-y-3 self-end">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">شروط التنفيذ والملاحظات:</h4>
                 <p className="text-xs font-bold text-slate-700 leading-relaxed italic">{quoteToPrint.paymentTerms || '١. الأسعار تشمل التوريد والتركيب.\n٢. الضمان لمدة عام من تاريخ الاستلام.\n٣. الدفع بشيك بنكي باسم الشركة.'}</p>
              </div>
              <div className="w-80 space-y-5 bg-slate-900 text-white p-10 rounded-[45px] shadow-2xl transform rotate-1">
                <div className="flex justify-between items-center text-xs opacity-60">
                   <span>ج.م</span>
                   <span>المجموع الفرعي:</span>
                </div>
                <div className="flex justify-between items-center text-xs opacity-60">
                   <span className="text-rose-400">{quoteToPrint.discountAmount || 0} ج.م</span>
                   <span>الخصومات الممنوحة:</span>
                </div>
                <div className="flex justify-between items-center text-xs opacity-60">
                   <span>{quoteToPrint.taxAmount?.toLocaleString() || 0} ج.م</span>
                   <span>الضريبة المضافة:</span>
                </div>
                <div className="pt-4 border-t border-white/20 flex justify-between items-center">
                   <div className="flex flex-col items-start">
                     <span className="text-3xl font-black">{quoteToPrint.value.toLocaleString()}</span>
                     <span className="text-[10px] font-bold opacity-60">جنية مصري فقط لا غير</span>
                   </div>
                   <span className="text-lg font-black text-amber-400">الإجمالي:</span>
                </div>
              </div>
            </div>

            {/* قسم الاعتمادات والختم */}
            <div className="pt-24 grid grid-cols-3 gap-16 text-center">
              <div className="space-y-6">
                 <div className="h-24 flex items-center justify-center opacity-10 italic grayscale">
                    <CheckCircle2 size={64}/>
                 </div>
                 <div className="pt-4 border-t-2 border-slate-200">
                    <p className="font-black text-slate-900 mb-1">المحاسب المسؤول</p>
                    <p className="text-[10px] font-bold text-slate-400">مراجعة مالية دقيقة</p>
                 </div>
              </div>
              <div className="space-y-6">
                 <div className="h-24 flex items-center justify-center">
                    <div className="w-20 h-20 border-4 border-slate-900/10 rounded-full flex items-center justify-center opacity-20">
                       <Landmark size={40}/>
                    </div>
                 </div>
                 <div className="pt-4 border-t-2 border-slate-200">
                    <p className="font-black text-slate-900 mb-1">المدير المالي</p>
                    <p className="text-[10px] font-bold text-slate-400">اعتماد وصرف</p>
                 </div>
              </div>
              <div className="space-y-6">
                 <div className="h-24 flex items-center justify-center opacity-10">
                    <BadgePercent size={80}/>
                 </div>
                 <div className="pt-4 border-t-2 border-slate-200">
                    <p className="font-black text-slate-900 mb-1">ختم الشركة الرسمي</p>
                    <p className="text-[10px] font-bold text-slate-400">قسم العقود والمناقصات</p>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; } 
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #000; border-radius: 10px; }
        @media print {
          body * { visibility: hidden !important; }
          #quotation-print-template, #quotation-print-template * { visibility: visible !important; }
          #quotation-print-template { 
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
          @page { size: A4; margin: 0; }
        }
      `}</style>
    </div>
  );
};

const FormField = ({ label, type = 'text', value, onChange, placeholder, required }: any) => (
  <div className="space-y-3">
    <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider px-1 text-right block">{label}</label>
    <input type={type} required={required} value={value === 0 && type === 'number' ? '' : value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-black rounded-2xl text-black font-black text-base outline-none transition-all shadow-inner text-right" />
  </div>
);

export default TenderModule;
