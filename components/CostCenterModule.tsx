
import React, { useState, useMemo, useEffect } from 'react';
import { 
  PlusCircle, Search, Trash2, Edit2, 
  ChevronRight, ChevronDown, 
  Layers, Truck, FileText, 
  BarChart4, FolderTree, Landmark, Save, Plus, Target,
  Receipt, Calendar, ArrowDownCircle,
  Hash, Tag, Settings, TrendingUp, ShieldAlert, Printer, Info, X,
  FileDown, CheckCircle2, Link2, ExternalLink, PlusSquare
} from 'lucide-react';
import { CostCenter, CenterType, Invoice, Tender } from '../types';

interface CostCenterModuleProps {
  centers: CostCenter[];
  invoices?: Invoice[];
  tenders?: Tender[];
  onAdd: (center: any) => void;
  onUpdate: (id: string, center: any) => void;
  onDelete: (id: string) => void;
}

const CostCenterModule: React.FC<CostCenterModuleProps> = ({ centers, invoices = [], tenders = [], onAdd, onUpdate, onDelete }) => {
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [modalMode, setModalMode] = useState<'ADD' | 'EDIT'>('ADD');
  const [selectedCenterId, setSelectedCenterId] = useState<string | null>(centers[0]?.id || null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['c-1']));
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    type: 'GENERAL' as CenterType,
    parentId: '',
    currency: 'ج.م',
    budget: 0,
    targetProfitMargin: 15,
    category: 'عام',
    tags: '',
    description: '',
    serialNumber: '',
    modelNumber: '',
    lastMaintenanceDate: ''
  });

  const searchResults = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return { visible: new Set<string>(), matches: new Set<string>() };

    const matches = new Set<string>();
    const visible = new Set<string>();

    centers.forEach(center => {
      const searchContent = `${center.name} ${center.code} ${center.category} ${center.tags.join(' ')}`.toLowerCase();
      if (searchContent.includes(query)) {
        matches.add(center.id);
        visible.add(center.id);
        
        let curr = center.parentId;
        while (curr) {
          visible.add(curr);
          const parent = centers.find(c => c.id === curr);
          curr = parent?.parentId;
        }
      }
    });

    return { visible, matches };
  }, [centers, searchQuery]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const newExp = new Set(expandedIds);
      searchResults.visible.forEach(id => newExp.add(id));
      setExpandedIds(newExp);
    }
  }, [searchQuery, searchResults.visible]);

  const selectedCenter = useMemo(() => centers.find(c => c.id === selectedCenterId), [centers, selectedCenterId]);
  const centerInvoices = useMemo(() => invoices.filter(inv => inv.costCenterId === selectedCenterId), [invoices, selectedCenterId]);
  
  const linkedTender = useMemo(() => {
    if (!selectedCenter?.tenderId) return null;
    return tenders.find(t => t.id === selectedCenter.tenderId);
  }, [selectedCenter, tenders]);

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedIds(newExpanded);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedData = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(t => t !== '')
    };
    
    if (modalMode === 'ADD') {
      onAdd(formattedData);
    } else if (selectedCenterId) {
      onUpdate(selectedCenterId, formattedData);
    }
    setShowModal(false);
  };

  const handleConfirmDelete = () => {
    if (deletePassword === '1234') {
      if (selectedCenterId) {
        onDelete(selectedCenterId);
        setSelectedCenterId(null);
      }
      setShowDeleteModal(false);
      setDeletePassword('');
      setPasswordError(false);
    } else {
      setPasswordError(true);
      setTimeout(() => setPasswordError(false), 2000);
    }
  };

  const handleOpenAdd = (parentId: string = '') => {
    setModalMode('ADD');
    setFormData({
      name: '', code: '', type: 'GENERAL', parentId,
      currency: 'ج.م', budget: 0, targetProfitMargin: 15, 
      category: 'عام', tags: '', description: '',
      serialNumber: '', modelNumber: '', lastMaintenanceDate: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (center: CostCenter) => {
    setModalMode('EDIT');
    setSelectedCenterId(center.id);
    setFormData({
      name: center.name, code: center.code, type: center.type, parentId: center.parentId || '',
      currency: 'ج.م', budget: center.budget,
      targetProfitMargin: center.targetProfitMargin || 15, category: center.category,
      tags: center.tags.join(', '), description: center.description,
      serialNumber: center.serialNumber || '', modelNumber: center.modelNumber || '',
      lastMaintenanceDate: center.lastMaintenanceDate || ''
    });
    setShowModal(true);
  };

  // دالة الطباعة المحسنة والمؤكدة
  const handlePrint = () => {
    if (!selectedCenter) return;
    window.print();
  };

  const highlightText = (text: string) => {
    if (!searchQuery.trim()) return text;
    const parts = text.split(new RegExp(`(${searchQuery})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === searchQuery.toLowerCase() 
        ? <mark key={i} className="bg-[#fde047] text-black px-0.5 rounded shadow-sm">{part}</mark> 
        : part
    );
  };

  const getTypeIcon = (type: CenterType, size = 18) => {
    switch (type) {
      case 'TENDER': return <Landmark size={size} className="text-indigo-600" />;
      case 'EQUIPMENT': return <Truck size={size} className="text-orange-600" />;
      case 'SUPPLY': return <FileText size={size} className="text-emerald-600" />;
      default: return <Layers size={size} className="text-slate-400" />;
    }
  };

  const renderTreeRows = (parentId: string | undefined = undefined, level = 0): React.ReactNode[] => {
    const children = centers.filter(c => c.parentId === parentId);
    let rows: React.ReactNode[] = [];
    children.forEach(center => {
      if (searchQuery.trim() && !searchResults.visible.has(center.id)) return;
      
      const hasChildren = centers.some(c => c.parentId === center.id);
      const isExpanded = expandedIds.has(center.id);
      const isMatch = searchResults.matches.has(center.id);
      const consumption = (center.spent / (center.budget || 1)) * 100;
      
      rows.push(
        <tr 
          key={center.id} 
          onClick={() => setSelectedCenterId(center.id)} 
          className={`group cursor-pointer border-b border-slate-50 transition-all ${selectedCenterId === center.id ? 'bg-indigo-50/50' : 'hover:bg-slate-50'} ${isMatch ? 'bg-amber-50/30' : ''}`}
        >
          <td className="px-6 py-4" style={{ paddingRight: `${level * 32 + 24}px` }}>
            <div className="flex items-center gap-3">
              {hasChildren ? (
                <button onClick={(e) => { e.stopPropagation(); toggleExpand(center.id); }} className="p-1 hover:bg-white rounded border border-slate-100 transition-all text-slate-400">
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} className="rtl-flip" />}
                </button>
              ) : <div className="w-6"></div>}
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white shadow-sm border border-slate-100 shrink-0">
                {getTypeIcon(center.type, 18)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-black text-black leading-tight text-sm truncate">{highlightText(center.name)}</p>
                  {center.tenderId && <span title="مرتبط بمناقصة"><Link2 size={12} className="text-indigo-400" /></span>}
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleOpenAdd(center.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-600 hover:text-white transition-all ml-2"
                    title="فتح مركز تحت هذا المركز"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{highlightText(center.code)}</p>
              </div>
            </div>
          </td>
          <td className="px-6 py-4 text-center font-black text-black text-xs">{center.budget.toLocaleString()}</td>
          <td className="px-6 py-4 text-center font-black text-xs text-rose-600">{center.spent.toLocaleString()}</td>
          <td className="px-6 py-4">
            <div className="flex flex-col items-center gap-1">
              <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${consumption > 90 ? 'bg-rose-500' : consumption > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, consumption)}%` }}></div>
              </div>
              <span className="text-[8px] font-black text-slate-400">{consumption.toFixed(0)}%</span>
            </div>
          </td>
        </tr>
      );
      if (isExpanded && hasChildren) rows = rows.concat(renderTreeRows(center.id, level + 1));
    });
    return rows;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden flex flex-col xl:flex-row h-[820px] no-print animate-in fade-in duration-500">
        <div className="flex-1 flex flex-col border-l border-slate-50 min-w-0 bg-white">
          <div className="p-8 border-b border-slate-50 flex flex-col gap-4">
            <div className="flex justify-between items-center">
               <h2 className="text-xl font-black text-slate-900">هيكل مراكز التكلفة</h2>
               <button onClick={() => handleOpenAdd('')} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                <PlusCircle size={16} /> إضافة مركز رئيسي
              </button>
            </div>
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                placeholder="ابحث بالاسم أو الكود أو الكلمات الدلالية..." 
                className="w-full pr-12 pl-12 py-4 bg-slate-50 rounded-2xl border border-transparent focus:bg-white focus:border-indigo-100 text-sm text-black font-black outline-none transition-all" 
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500"><X size={16}/></button>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <table className="w-full text-right border-collapse">
              <thead className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 text-[10px] uppercase font-black text-slate-400 border-b border-slate-100">
                <tr><th className="px-8 py-5">المركز / الفرع</th><th className="px-8 py-5 text-center">الميزانية</th><th className="px-8 py-5 text-center">المصروف</th><th className="px-8 py-5 text-center">الاستهلاك</th></tr>
              </thead>
              <tbody>{renderTreeRows()}</tbody>
            </table>
          </div>
        </div>

        <div className="w-full xl:w-[480px] bg-slate-50/50 flex flex-col h-full border-r border-slate-100 shadow-2xl z-10">
          {selectedCenter ? (
            <div className="flex flex-col h-full animate-in slide-in-from-left-4 duration-500">
              <div className="p-8 bg-white border-b border-slate-100 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-inner">{getTypeIcon(selectedCenter.type, 28)}</div>
                  <div className="flex gap-2">
                    <button onClick={handlePrint} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-emerald-600 hover:bg-white transition-all border border-transparent hover:border-slate-100 shadow-sm" title="طباعة"><Printer size={18}/></button>
                    <button onClick={() => handleOpenEdit(selectedCenter)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-indigo-600 hover:bg-white transition-all border border-transparent hover:border-slate-100 shadow-sm" title="تعديل"><Edit2 size={18}/></button>
                    <button onClick={() => setShowDeleteModal(true)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-rose-600 hover:bg-white transition-all border border-transparent hover:border-slate-100 shadow-sm" title="حذف"><Trash2 size={18}/></button>
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-black leading-tight">{selectedCenter.name}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-black uppercase tracking-widest">{selectedCenter.code}</span>
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-3 py-1 rounded-full font-black uppercase tracking-widest">{selectedCenter.category}</span>
                  </div>
                  
                  <button 
                    onClick={() => handleOpenAdd(selectedCenter.id)}
                    className="mt-6 w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-black text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                  >
                    <PlusSquare size={16} /> إضافة مركز فرعي تحت هذا المركز
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                
                {linkedTender && (
                  <div className="bg-indigo-950 text-white p-6 rounded-[30px] border border-white/10 shadow-xl space-y-4 animate-in zoom-in-95">
                    <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                      <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white"><Link2 size={18}/></div>
                      <h4 className="text-sm font-black uppercase tracking-widest">ارتباط بمناقصة مرساة</h4>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-indigo-300 font-bold">الرقم المرجعي:</span>
                        <span className="text-xs font-black">{linkedTender.referenceNumber}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-indigo-300 font-bold">العميل:</span>
                        <span className="text-xs font-black truncate max-w-[150px]">{linkedTender.clientName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-indigo-300 font-bold">قيمة العطاء الأصلية:</span>
                        <span className="text-sm font-black text-emerald-400">{(linkedTender.bidValue || 0).toLocaleString()} ج.م</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <DetailCard label="الميزانية" value={selectedCenter.budget.toLocaleString()} icon={<Target size={14}/>} />
                  <DetailCard label="المصروف" value={selectedCenter.spent.toLocaleString()} color="rose" icon={<TrendingUp size={14}/>} />
                  <DetailCard label="الربحية" value={(selectedCenter.revenue || 0).toLocaleString()} color="emerald" icon={<BarChart4 size={14}/>} />
                  <DetailCard label="هامش الربح" value={`${selectedCenter.targetProfitMargin || 0}%`} icon={<TrendingUp size={14}/>} />
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                  <h4 className="text-[11px] font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest"><Settings size={14} className="text-indigo-600" /> المواصفات</h4>
                  <div className="space-y-3">
                    <SpecItem label="الرقم التسلسلي" value={selectedCenter.serialNumber || "N/A"} icon={<Hash size={12}/>} />
                    <SpecItem label="الموديل" value={selectedCenter.modelNumber || "N/A"} icon={<Tag size={12}/>} />
                    <SpecItem label="تاريخ الصيانة" value={selectedCenter.lastMaintenanceDate || "غير مسجل"} icon={<Calendar size={12}/>} />
                  </div>
                </div>

                <div className="space-y-4 pb-8">
                  <h4 className="text-[11px] font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest"><ArrowDownCircle size={14} className="text-indigo-600" /> آخر المصروفات</h4>
                  {centerInvoices.length > 0 ? (
                    centerInvoices.slice().reverse().slice(0, 5).map(inv => (
                      <div key={inv.id} className="bg-white p-4 rounded-2xl border border-slate-50 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-rose-50 text-rose-600 rounded-lg flex items-center justify-center"><Receipt size={14}/></div>
                          <div>
                            <p className="text-[10px] font-black text-black leading-none">{inv.items[0]?.description || "مصروف"}</p>
                            <p className="text-[8px] text-slate-400 font-bold mt-1 uppercase">{new Date(inv.date).toLocaleDateString('ar-EG')}</p>
                          </div>
                        </div>
                        <p className="text-xs font-black text-rose-600">{inv.totalAmount.toLocaleString()} ج.م</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-10 text-center bg-white/40 rounded-3xl border-2 border-dashed border-slate-100"><p className="text-xs font-black text-slate-300 italic">لا توجد حركات</p></div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-20 opacity-20">
              <FolderTree size={64} className="mb-4" />
              <p className="text-lg font-black text-black">اختر مركز تكلفة</p>
            </div>
          )}
        </div>
      </div>

      {/* تقرير الطباعة الرسمي - يظهر فقط عند الطباعة */}
      <div id="printable-report" className="hidden print:block fixed inset-0 bg-white z-[9999] p-12 text-black font-serif" dir="rtl">
        {selectedCenter && (
          <div className="max-w-4xl mx-auto space-y-12 bg-white p-10">
            {/* هيدر التقرير */}
            <div className="flex justify-between items-center border-b-4 border-black pb-8">
              <div className="text-right">
                <h1 className="text-4xl font-black mb-2">إمداد للتوريدات والصيانة</h1>
                <p className="text-xl font-bold text-slate-700">تقرير مالي تفصيلي لمركز التكلفة</p>
                <div className="mt-4 space-y-1 text-sm">
                  <p><span className="font-black">كود المركز:</span> {selectedCenter.code}</p>
                  <p><span className="font-black">تاريخ استخراج التقرير:</span> {new Date().toLocaleString('ar-EG')}</p>
                </div>
              </div>
              <div className="text-left">
                <div className="w-20 h-20 bg-black text-white flex items-center justify-center font-black text-4xl rounded-2xl mb-4">E</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Internal Financial Document</div>
              </div>
            </div>

            {/* تفاصيل المركز */}
            <div className="space-y-6">
              <h2 className="text-2xl font-black border-r-8 border-black pr-4 py-2 bg-slate-50">{selectedCenter.name}</h2>
              <div className="grid grid-cols-2 gap-8">
                 <div className="space-y-4">
                    <p className="text-sm border-b border-slate-100 pb-2"><span className="font-black ml-2 text-slate-600">تصنيف المركز:</span> {selectedCenter.category}</p>
                    <p className="text-sm border-b border-slate-100 pb-2"><span className="font-black ml-2 text-slate-600">نوع النشاط:</span> {selectedCenter.type}</p>
                    {selectedCenter.serialNumber && <p className="text-sm border-b border-slate-100 pb-2"><span className="font-black ml-2 text-slate-600">الرقم التسلسلي:</span> {selectedCenter.serialNumber}</p>}
                 </div>
                 <div className="space-y-4">
                    <p className="text-sm border-b border-slate-100 pb-2"><span className="font-black ml-2 text-slate-600">العملة المعتمدة:</span> {selectedCenter.currency}</p>
                    <p className="text-sm border-b border-slate-100 pb-2"><span className="font-black ml-2 text-slate-600">هامش الربح المستهدف:</span> {selectedCenter.targetProfitMargin}%</p>
                    <p className="text-sm border-b border-slate-100 pb-2"><span className="font-black ml-2 text-slate-600">تاريخ الإضافة:</span> {new Date(selectedCenter.createdAt).toLocaleDateString('ar-EG')}</p>
                 </div>
              </div>
            </div>

            {/* ميزانية وأرقام */}
            <div className="grid grid-cols-3 gap-6 text-center">
              <PrintStatBox label="إجمالي الميزانية" value={selectedCenter.budget.toLocaleString()} unit="ج.م" color="indigo" />
              <PrintStatBox label="إجمالي المصروفات" value={selectedCenter.spent.toLocaleString()} unit="ج.م" color="rose" />
              <PrintStatBox label="صافي الربحية" value={(selectedCenter.revenue || 0).toLocaleString()} unit="ج.م" color="emerald" />
            </div>

            {/* جدول الحركات */}
            <div className="space-y-6">
              <h3 className="text-lg font-black border-b-2 border-black pb-2">سجل آخر المعاملات المالية</h3>
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b-2 border-black text-sm">
                    <th className="p-4 border border-slate-300">التاريخ</th>
                    <th className="p-4 border border-slate-300">البيان</th>
                    <th className="p-4 text-center border border-slate-300">المبلغ</th>
                    <th className="p-4 text-center border border-slate-300">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {centerInvoices.length > 0 ? centerInvoices.slice().reverse().map((inv, idx) => (
                    <tr key={idx} className="text-xs">
                      <td className="p-4 border border-slate-300 font-bold">{new Date(inv.date).toLocaleDateString('ar-EG')}</td>
                      <td className="p-4 border border-slate-300">{inv.items[0]?.description || "مصروف"}</td>
                      <td className="p-4 text-center border border-slate-300 font-black">{inv.totalAmount.toLocaleString()} ج.م</td>
                      <td className="p-4 text-center border border-slate-300 font-bold text-emerald-600">سند ترحيل معتمد</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="p-10 text-center border border-slate-300 text-slate-400 italic">لا توجد حركات مالية مسجلة لهذا المركز</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* تذييل واعتمادات */}
            <div className="pt-24 flex justify-between px-10">
              <div className="text-center w-56 border-t-2 border-black pt-4 font-black">توقيع المحاسب</div>
              <div className="text-center w-56 border-t-2 border-black pt-4 font-black">اعتماد مدير المركز</div>
              <div className="text-center w-56 border-t-2 border-black pt-4 font-black">الختم الرسمي للشركة</div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in no-print">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
              <div>
                <h3 className="text-2xl font-black text-black">{modalMode === 'ADD' ? (formData.parentId ? 'إضافة مركز فرعي جديد' : 'تعريف مركز رئيسي جديد') : 'تحديث بيانات المركز'}</h3>
                {formData.parentId && modalMode === 'ADD' && (
                  <p className="text-[10px] text-indigo-600 font-black mt-1 uppercase tracking-widest">يتبع لـ: {centers.find(c => c.id === formData.parentId)?.name}</p>
                )}
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 font-bold">×</button>
            </div>
            <div className="overflow-y-auto flex-1 custom-scrollbar">
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="اسم المركز" value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} required />
                  <FormField label="كود المركز" value={formData.code} onChange={(v: string) => setFormData({...formData, code: v})} required />
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">المركز الرئيسي</label>
                    <select value={formData.parentId} onChange={e => setFormData({...formData, parentId: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none">
                      <option value="">بدون (مركز رئيسي)</option>
                      {centers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">النوع</label>
                    <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as CenterType})} className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none">
                      <option value="GENERAL">عام / إداري</option>
                      <option value="TENDER">مشروع / مناقصة</option>
                      <option value="EQUIPMENT">معدة / آلية</option>
                      <option value="SUPPLY">توريدات / مخزن</option>
                    </select>
                  </div>
                  <FormField label="الميزانية (ج.م)" type="number" value={formData.budget} onChange={(v: any) => setFormData({...formData, budget: Number(v)})} />
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-3xl shadow-xl flex items-center justify-center gap-2">
                  <Save size={18}/> {modalMode === 'ADD' ? 'حفظ البيانات' : 'تحديث البيانات'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xl animate-in fade-in no-print">
          <div className="bg-white rounded-[32px] w-full max-w-sm p-10 space-y-6 shadow-2xl border border-slate-100">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100"><ShieldAlert size={32}/></div>
              <h3 className="text-xl font-black text-black">حذف المركز</h3>
              <p className="text-xs text-slate-400 font-bold">كلمة مرور الحماية (1234)</p>
            </div>
            <input type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} className={`w-full p-4 bg-slate-50 rounded-xl text-center font-black text-lg outline-none border-2 transition-all ${passwordError ? 'border-rose-500 animate-shake' : 'border-transparent focus:border-indigo-500'}`} placeholder="****" />
            <div className="flex gap-3">
              <button onClick={handleConfirmDelete} className="flex-1 py-4 bg-rose-600 text-white font-black rounded-xl">تأكيد</button>
              <button onClick={() => { setShowDeleteModal(false); setDeletePassword(''); }} className="flex-1 py-4 bg-slate-50 text-black font-black rounded-xl">تراجع</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; } 
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        /* تفعيل الطباعة المخصصة القوية */
        @media print {
          body * { visibility: hidden !important; }
          #printable-report, #printable-report * { visibility: visible !important; }
          #printable-report { 
            position: absolute !important; 
            left: 0 !important; 
            top: 0 !important; 
            width: 100% !important; 
            display: block !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
          }
          @page { size: A4; margin: 20mm; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
    </div>
  );
};

const DetailCard = ({ label, value, icon, color = 'indigo' }: any) => {
  const styles = {
    indigo: 'bg-white border-slate-100 text-indigo-600',
    rose: 'bg-rose-50 border-rose-100 text-rose-600',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-600'
  };
  return (
    <div className={`p-4 rounded-2xl border shadow-sm ${styles[color as keyof typeof styles]}`}>
      <div className="flex items-center gap-1.5 mb-1.5 opacity-40">
        {icon}
        <span className="text-[8px] font-black uppercase">{label}</span>
      </div>
      <p className="text-sm font-black truncate">{value}</p>
    </div>
  );
};

const SpecItem = ({ label, value, icon }: any) => (
  <div className="flex justify-between items-center py-1.5 border-b border-slate-50 last:border-none">
    <div className="flex items-center gap-2 text-slate-400">
      {icon}
      <span className="text-[9px] font-black uppercase">{label}</span>
    </div>
    <span className="text-[10px] font-black text-black">{value}</span>
  </div>
);

const FormField = ({ label, type = 'text', value, onChange, placeholder, required, isTextarea }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-slate-400 uppercase mr-1">{label}</label>
    {isTextarea ? (
      <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold text-sm outline-none" rows={3}/>
    ) : (
      <input type={type} required={required} value={value === 0 && type === 'number' ? '' : value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-sm outline-none" />
    )}
  </div>
);

const PrintStatBox = ({ label, value, unit, color }: any) => {
  const colors = { 
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-200', 
    rose: 'text-rose-600 bg-rose-50 border-rose-200', 
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-200' 
  };
  return (
    <div className={`p-6 rounded-3xl border-2 text-center ${colors[color as keyof typeof colors]}`}>
      <p className="text-slate-500 font-black text-xs uppercase mb-2">{label}</p>
      <p className="text-2xl font-black">{value} <span className="text-sm font-bold">{unit}</span></p>
    </div>
  );
};

export default CostCenterModule;
