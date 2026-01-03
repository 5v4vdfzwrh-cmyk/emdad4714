
import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CostCenterModule from './components/CostCenterModule';
import AccountingModule from './components/AccountingModule';
import TenderModule from './components/TenderModule';
import OwnersModule from './components/OwnersModule';
import UserManagementModule from './components/UserManagementModule';
import AIInsight from './components/AIService';
import ReportsModule from './components/ReportsModule';
import { CostCenter, DashboardStats, Account, JournalEntry, Invoice, Tender, User, Owner, OwnerTransaction, UserRole, AppPermission, TenderStatus, Quotation } from './types';
import { ShieldCheck } from 'lucide-react';

const INITIAL_USERS: User[] = [
  { 
    id: 'u-1', 
    name: 'م. أحمد إمداد', 
    username: 'admin', 
    password: '123',
    role: 'SUPER_ADMIN', 
    permissions: ['VIEW_DASHBOARD', 'MANAGE_OWNERS', 'MANAGE_TENDERS', 'MANAGE_COST_CENTERS', 'MANAGE_EXPENSES', 'VIEW_REPORTS', 'MANAGE_USERS', 'USE_AI'],
    isActive: true, 
    createdAt: '2023-01-01' 
  },
  { 
    id: 'u-2', 
    name: 'أ. سارة المالي', 
    username: 'sara', 
    role: 'MANAGER', 
    permissions: ['VIEW_DASHBOARD', 'MANAGE_OWNERS', 'MANAGE_TENDERS', 'MANAGE_COST_CENTERS', 'VIEW_REPORTS', 'USE_AI'],
    isActive: true, 
    createdAt: '2023-06-01' 
  },
  { 
    id: 'u-3', 
    name: 'أحمد المحاسب', 
    username: 'acc', 
    role: 'ACCOUNTANT', 
    permissions: ['VIEW_DASHBOARD', 'MANAGE_EXPENSES', 'VIEW_REPORTS'],
    isActive: true, 
    createdAt: '2023-10-01' 
  }
];

const INITIAL_ACCOUNTS: Account[] = [
  { id: 'a1', code: '1101', name: 'الخزينة الرئيسية', category: 'ASSETS', balance: 1000000 },
  { id: 'a2', code: '1102', name: 'البنك الأهلي', category: 'ASSETS', balance: 2500000 },
  { id: 'a3', code: '4101', name: 'إيرادات مشروعات', category: 'REVENUE', balance: 0 },
  { id: 'a4', code: '5101', name: 'مصروفات تشغيلية عامة', category: 'EXPENSES', balance: 0 },
];

const INITIAL_CENTERS: CostCenter[] = [
  { id: 'c-1', name: 'قطاع التوريدات والخدمات', code: 'EMDAD-00', type: 'GENERAL', budget: 5000000, spent: 1250000, revenue: 1800000, category: 'إدارة', tags: ['رئيسي'], description: 'الإدارة العامة لعمليات التوريد وصيانة المعدات', status: 'ON_TRACK', createdAt: new Date().toISOString(), currency: 'ج.م', targetProfitMargin: 20 },
  { id: 'c-2', name: 'مشروع صيانة محطة مياه أكتوبر', code: 'PRJ-OCT-24', type: 'TENDER', budget: 2000000, spent: 450000, revenue: 600000, category: 'صيانة', tags: ['عقد سنوي'], description: 'صيانة المضخات والمحولات في المحطة المركزية', status: 'ON_TRACK', createdAt: new Date().toISOString(), currency: 'ج.م', targetProfitMargin: 25 }
];

const INITIAL_OWNERS: Owner[] = [
  { id: 'o-1', name: 'م. أحمد إمداد', sharePercentage: 60, initialCapital: 1500000, totalDrawings: 120000, joinDate: '2023-01-01' },
  { id: 'o-2', name: 'أ. سارة المالي', sharePercentage: 40, initialCapital: 1000000, totalDrawings: 45000, joinDate: '2023-06-01' },
];

const generateSampleQuotations = (baseValue: number): Quotation[] => [
  {
    id: Math.random().toString(36).substr(2, 9),
    supplierName: 'شركة النيل للتوريدات العامة',
    value: baseValue * 0.95,
    // Add missing properties for Quotation type
    subTotal: baseValue * 0.95,
    taxRate: 0,
    taxAmount: 0,
    discountAmount: 0,
    date: new Date().toISOString().split('T')[0],
    deliveryDuration: '30 يوم',
    validityPeriod: '60 يوم',
    paymentTerms: '50% مقدم، 50% عند الاستلام',
    notes: 'أفضل سعر للمواصفات القياسية',
    items: [{ id: '1', description: 'توريد معدات أساسية', quantity: 1, unitPrice: baseValue * 0.95, total: baseValue * 0.95 }]
  },
  {
    id: Math.random().toString(36).substr(2, 9),
    supplierName: 'مجموعة الفتح الهندسية',
    value: baseValue * 1.02,
    // Add missing properties for Quotation type
    subTotal: baseValue * 1.02,
    taxRate: 0,
    taxAmount: 0,
    discountAmount: 0,
    date: new Date().toISOString().split('T')[0],
    deliveryDuration: '15 يوم',
    validityPeriod: '90 يوم',
    paymentTerms: '100% بعد التركيب والتشغيل',
    notes: 'سرعة في التنفيذ مع ضمان 3 سنوات',
    items: [{ id: '1', description: 'توريد وتركيب كامل', quantity: 1, unitPrice: baseValue * 1.02, total: baseValue * 1.02 }]
  }
];

const SAMPLE_TENDERS: Tender[] = [
  { id: 't-1', referenceNumber: 'CAP-2025-001', title: 'إنشاء مبنى إداري بالعاصمة الإدارية', clientName: 'شركة العاصمة الإدارية للتنمية العمرانية', status: 'PREPARING', bidValue: 25000000, category: 'مقاولات عمومية', description: 'أعمال خرسانات وتشطيبات للمبنى الإداري رقم 4', documentPrice: 5000, bidBondAmount: 250000, finalBondAmount: 1250000, quotations: generateSampleQuotations(25000000) },
  { id: 't-2', referenceNumber: 'SUEZ-M-99', title: 'صيانة رادارات قناة السويس', clientName: 'هيئة قناة السويس', status: 'SUBMITTED', bidValue: 4200000, category: 'صيانة أنظمة', description: 'عقد صيانة دورية لأنظمة الملاحة في بورسعيد', documentPrice: 2000, bidBondAmount: 50000, finalBondAmount: 210000, quotations: generateSampleQuotations(4200000) },
  { id: 't-3', referenceNumber: 'EDU-TAB-24', title: 'توريد 10,000 جهاز تابلت تعليمي', clientName: 'وزارة التربية والتعليم', status: 'TECH_EVALUATION', bidValue: 65000000, category: 'توريدات تكنولوجية', description: 'توريد أجهزة لوحية بمواصفات خاصة للمدارس الثانوية', documentPrice: 15000, bidBondAmount: 650000, finalBondAmount: 3250000, quotations: generateSampleQuotations(65000000) },
  { id: 't-4', referenceNumber: 'WATER-OCT-2', title: 'توسعة محطة تحلية مياه الجلالة', clientName: 'الهيئة القومية لمياه الشرب', status: 'INITIAL_AWARD', bidValue: 12800000, category: 'محطات مياه', description: 'تركيب وحدات تحلية إضافية وفلاتر كربونية', documentPrice: 3500, bidBondAmount: 150000, finalBondAmount: 640000, quotations: generateSampleQuotations(12800000) },
  { id: 't-5', referenceNumber: 'TE-FIBER-25', title: 'تمديد كابلات ألياف ضوئية - التجمع', clientName: 'المصرية للاتصالات', status: 'PREPARING', bidValue: 8400000, category: 'شبكات واتصالات', description: 'حفر وتمديد كابلات فايبر للمنطقة الخامسة', documentPrice: 4000, bidBondAmount: 85000, finalBondAmount: 420000, quotations: generateSampleQuotations(8400000) },
  { id: 't-6', referenceNumber: 'ORAS-HOT-01', title: 'تجديد فندق الجونة ريزيدنس', clientName: 'أوراسكوم للتنمية', status: 'SUBMITTED', bidValue: 15500000, category: 'تشطيبات وديكور', description: 'أعمال ديكور داخلي وتجديد غرف الفندق', documentPrice: 7000, bidBondAmount: 150000, finalBondAmount: 775000, quotations: generateSampleQuotations(15500000) },
  { id: 't-7', referenceNumber: 'PETRO-VALV', title: 'توريد صمامات ضغط عالي لشركة بتروجيت', clientName: 'شركة بتروجيت للبترول', status: 'TECH_EVALUATION', bidValue: 3100000, category: 'توريدات صناعية', description: 'توريد صمامات ستانلس ستيل بمواصفات API', documentPrice: 2500, bidBondAmount: 40000, finalBondAmount: 155000, quotations: generateSampleQuotations(3100000) },
  { id: 't-8', referenceNumber: 'MUN-TRASH', title: 'جمع ونقل النفايات - حي المعادي', clientName: 'محافظة القاهرة', status: 'PREPARING', bidValue: 9200000, category: 'خدمات بيئية', description: 'عقد نظافة وجمع مخلفات لمدة عام كامل', documentPrice: 3000, bidBondAmount: 100000, finalBondAmount: 460000, quotations: generateSampleQuotations(9200000) },
  { id: 't-9', referenceNumber: 'MISR-SPIN', title: 'توريد أنوال نسيج صناعية', clientName: 'شركة مصر للغزل والنسيج', status: 'SUBMITTED', bidValue: 22000000, category: 'توريد ماكينات', description: 'توريد 20 نول نسيج حديث من طراز جاكارد', documentPrice: 10000, bidBondAmount: 200000, finalBondAmount: 1100000, quotations: generateSampleQuotations(22000000) },
  { id: 't-10', referenceNumber: 'GIZA-LIGHT', title: 'إنارة كباري محور صفط اللبن', clientName: 'محافظة الجيزة', status: 'INITIAL_AWARD', bidValue: 5600000, category: 'أعمال كهرباء', description: 'تركيب كشافات LED وأنظمة إنارة ذكية', documentPrice: 2000, bidBondAmount: 60000, finalBondAmount: 280000, quotations: generateSampleQuotations(5600000) },
  { id: 't-11', referenceNumber: 'NBE-ATM', title: 'تصنيع أكشاك ماكينات ATM', clientName: 'البنك الأهلي المصري', status: 'PREPARING', bidValue: 2800000, category: 'توريدات معدنية', description: 'تصنيع 50 كشك معدني لماكينات الصراف الآلي', documentPrice: 1500, bidBondAmount: 30000, finalBondAmount: 140000, quotations: generateSampleQuotations(2800000) },
  { id: 't-12', referenceNumber: 'ANT-MUSEUM', title: 'تأمين المتحف المصري الكبير', clientName: 'وزارة الآثار', status: 'TECH_EVALUATION', bidValue: 18400000, category: 'أنظمة أمنية', description: 'تركيب كاميرات مراقبة وأنظمة إنذار وحساسات حركة', documentPrice: 8000, bidBondAmount: 180000, finalBondAmount: 920000, quotations: generateSampleQuotations(18400000) },
  { id: 't-13', referenceNumber: 'PORT-DREDGE', title: 'تطهير وتعميق بوغاز دمياط', clientName: 'هيئة ميناء دمياط', status: 'SUBMITTED', bidValue: 35000000, category: 'أعمال بحرية', description: 'أعمال تكريك لتعميق الغاطس لـ 16 متر', documentPrice: 12000, bidBondAmount: 350000, finalBondAmount: 1750000, quotations: generateSampleQuotations(35000000) },
  { id: 't-14', referenceNumber: 'SWEDY-CABL', title: 'توريد كابلات جهد متوسط للسودان', clientName: 'السويدي إليكتريك', status: 'PREPARING', bidValue: 48000000, category: 'توريد كابلات', description: 'توريد كابلات نحاسية معزولة لمشروع ربط الشبكة', documentPrice: 20000, bidBondAmount: 500000, finalBondAmount: 2400000, quotations: generateSampleQuotations(48000000) },
  { id: 't-15', referenceNumber: 'EZZ-WASTE', title: 'إدارة مخلفات حديد عز بالدخيلة', clientName: 'شركة عز الدخيلة للصلب', status: 'TECH_EVALUATION', bidValue: 7200000, category: 'خدمات لوجستية', description: 'فرز ونقل الخردة والمخلفات الصناعية من المصنع', documentPrice: 4000, bidBondAmount: 75000, finalBondAmount: 360000, quotations: generateSampleQuotations(7200000) },
  { id: 't-16', referenceNumber: 'AIN-LABS', title: 'تجهيز معامل كلية الطب', clientName: 'جامعة عين شمس', status: 'INITIAL_AWARD', bidValue: 11300000, category: 'توريدات طبية', description: 'توريد ميكروسكوبات وأجهزة تحليل معملية', documentPrice: 5000, bidBondAmount: 120000, finalBondAmount: 565000, quotations: generateSampleQuotations(11300000) },
  { id: 't-17', referenceNumber: 'ARAB-CONT', title: 'تمهيد طرق مشروع المونوريل', clientName: 'المقاولون العرب', status: 'SUBMITTED', bidValue: 28600000, category: 'أعمال ترابية', description: 'تمهيد طرق الخدمة أسفل مسار المونوريل بمدينة نصر', documentPrice: 10000, bidBondAmount: 300000, finalBondAmount: 1430000, quotations: generateSampleQuotations(28600000) },
  { id: 't-18', referenceNumber: 'SUGAR-IRR', title: 'تركيب شبكة ري محوري بالمنيا', clientName: 'شركة القناة للسكر', status: 'PREPARING', bidValue: 14900000, category: 'أنظمة ري', description: 'تركيب 12 جهاز ري محوري (Pivot) بمزرعة غرب المنيا', documentPrice: 6000, bidBondAmount: 150000, finalBondAmount: 745000, quotations: generateSampleQuotations(14900000) },
  { id: 't-19', referenceNumber: 'MIL-SOLAR', title: 'محطة طاقة شمسية بالكيان العسكري', clientName: 'إدارة المشروعات الكبرى', status: 'TECH_EVALUATION', bidValue: 19800000, category: 'طاقة متجددة', description: 'تصميم وتركيب محطة طاقة شمسية بقدرة 5 ميجاوات', documentPrice: 9000, bidBondAmount: 200000, finalBondAmount: 990000, quotations: generateSampleQuotations(19800000) },
  { id: 't-20', referenceNumber: 'EGY-HANGAR', title: 'صيانة جمالونات هناجر الطيران', clientName: 'شركة مصر للطيران للصيانة', status: 'INITIAL_AWARD', bidValue: 6700000, category: 'صيانة منشآت', description: 'أعمال عزل حراري وصيانة للهياكل المعدنية للهناجر', documentPrice: 2500, bidBondAmount: 70000, finalBondAmount: 335000, quotations: generateSampleQuotations(6700000) }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);
  const [centers, setCenters] = useState<CostCenter[]>(INITIAL_CENTERS);
  const [owners, setOwners] = useState<Owner[]>(INITIAL_OWNERS);
  const [ownerTxs, setOwnerTxs] = useState<OwnerTransaction[]>([]);
  const [tenders, setTenders] = useState<Tender[]>(SAMPLE_TENDERS); 
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    const saved = {
      users: localStorage.getItem('erp_users_v24'),
      currentUser: localStorage.getItem('erp_current_user_v24'),
      centers: localStorage.getItem('erp_centers_v24'),
      owners: localStorage.getItem('erp_owners_v24'),
      invoices: localStorage.getItem('erp_invoices_v24'),
      tenders: localStorage.getItem('erp_tenders_v24'),
    };
    if (saved.users) setUsers(JSON.parse(saved.users));
    if (saved.currentUser) setCurrentUser(JSON.parse(saved.currentUser));
    if (saved.centers) setCenters(JSON.parse(saved.centers));
    if (saved.owners) setOwners(JSON.parse(saved.owners));
    if (saved.invoices) setInvoices(JSON.parse(saved.invoices));
    if (saved.tenders) setTenders(JSON.parse(saved.tenders));
  }, []);

  useEffect(() => {
    localStorage.setItem('erp_users_v24', JSON.stringify(users));
    localStorage.setItem('erp_current_user_v24', JSON.stringify(currentUser));
    localStorage.setItem('erp_centers_v24', JSON.stringify(centers));
    localStorage.setItem('erp_owners_v24', JSON.stringify(owners));
    localStorage.setItem('erp_invoices_v24', JSON.stringify(invoices));
    localStorage.setItem('erp_tenders_v24', JSON.stringify(tenders));
  }, [users, currentUser, centers, owners, invoices, tenders]);

  const stats = useMemo<DashboardStats>(() => ({
    totalBudget: centers.reduce((acc, c) => acc + (c.budget || 0), 0),
    totalSpent: centers.reduce((acc, c) => acc + (c.spent || 0), 0),
    totalRevenue: centers.reduce((acc, c) => acc + (c.revenue || 0), 0),
    activeCostCenters: centers.length,
  }), [centers]);

  const handleLogout = () => {
    alert("تم تسجيل الخروج بنجاح.");
  };

  const handleAddInvoice = (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const newInvoice: Invoice = {
      ...invoice,
      id: Math.random().toString(36).substr(2, 9),
      invoiceNumber: `${invoice.type === 'PURCHASE' ? 'EXP' : 'INV'}-${invoices.length + 101}`
    };
    setInvoices(prev => [...prev, newInvoice]);
    setCenters(prev => prev.map(c => {
      if (c.id === invoice.costCenterId) {
        return {
          ...c,
          spent: invoice.type === 'PURCHASE' ? c.spent + invoice.totalAmount : c.spent,
          revenue: invoice.type === 'SALE' ? c.revenue + invoice.totalAmount : c.revenue
        };
      }
      return c;
    }));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard stats={stats} centers={centers} />;
      case 'owners': return <OwnersModule 
        owners={owners} 
        transactions={ownerTxs} 
        totalCompanyProfit={stats.totalRevenue - stats.totalSpent}
        onAddOwner={(o) => setOwners([...owners, o])}
        onUpdateOwner={(id, d) => setOwners(owners.map(o => o.id === id ? {...o, ...d} : o))}
        onDeleteOwner={(id) => setOwners(owners.filter(o => o.id !== id))}
        onUpdateAllOwners={(newOwners) => setOwners(newOwners)}
        onAddTransaction={(tx) => setOwnerTxs([...ownerTxs, tx])}
      />;
      case 'centers': return <CostCenterModule 
        centers={centers} 
        invoices={invoices}
        onAdd={(c) => setCenters([...centers, { ...c, id: Math.random().toString(36).substr(2, 9), spent: 0, revenue: 0, status: 'ON_TRACK', createdAt: new Date().toISOString(), currency: 'ج.م' }])} 
        onUpdate={(id, d) => setCenters(centers.map(c => c.id === id ? {...c, ...d} : c))} 
        onDelete={(id) => setCenters(centers.filter(c => c.id !== id))} 
      />;
      case 'invoices': return <AccountingModule 
        accounts={accounts} 
        invoices={invoices}
        centers={centers}
        onAddInvoice={handleAddInvoice}
      />;
      case 'reports': return <ReportsModule centers={centers} invoices={invoices} />;
      case 'tenders': return <TenderModule 
        tenders={tenders}
        centers={centers}
        onAdd={(t) => setTenders([...tenders, { ...t, id: Math.random().toString(36).substr(2, 9) }])}
        onUpdate={(id, d) => setTenders(tenders.map(t => t.id === id ? {...t, ...d} : t))}
        onDelete={(id) => setTenders(tenders.filter(t => t.id !== id))}
        onAward={(t) => {
          const newCenter: CostCenter = {
            id: Math.random().toString(36).substr(2, 9),
            name: t.title,
            code: t.referenceNumber || `PRJ-${t.id.substr(0, 4)}`,
            type: 'TENDER',
            budget: t.bidValue || 0,
            spent: 0,
            revenue: 0,
            category: t.category || 'مشروع',
            tags: ['مناقصة'],
            description: t.description || '',
            status: 'ON_TRACK',
            createdAt: new Date().toISOString(),
            currency: 'ج.م',
            tenderId: t.id
          };
          setCenters([...centers, newCenter]);
          setActiveTab('centers');
        }}
      />;
      case 'users': return <UserManagementModule 
        users={users}
        onAddUser={(u) => setUsers([...users, u])}
        onUpdateUser={(id, d) => setUsers(users.map(u => u.id === id ? {...u, ...d} : u))}
        onDeleteUser={(id) => setUsers(users.filter(u => u.id !== id))}
        onSwitchUser={(u) => { setCurrentUser(u); setActiveTab('dashboard'); }}
      />;
      case 'ai-insight': return <AIInsight centers={centers} transactions={[]} />;
      default: return <Dashboard stats={stats} centers={centers} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex" dir="rtl">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <main className="flex-1 mr-64">
        <header className="bg-white/80 backdrop-blur-xl sticky top-0 z-30 border-b border-slate-100 px-10 py-5 flex justify-between items-center shadow-sm no-print">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tighter">EMDAD <span className="text-indigo-600">Enterprise</span></h1>
          </div>
          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-3 px-4 py-2 rounded-xl text-[10px] font-black border bg-indigo-50 text-indigo-700 border-indigo-100`}>
              <ShieldCheck size={14} /> مستوى الوصول: {currentUser.role}
            </div>
            <div className="text-[10px] text-slate-400 font-bold">
               الموظف: {currentUser.name}
            </div>
          </div>
        </header>
        <div className="p-10 max-w-[1700px] mx-auto">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;
