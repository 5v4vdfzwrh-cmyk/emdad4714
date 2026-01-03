
export type TransactionType = 'EXPENSE' | 'REVENUE';
export type CenterStatus = 'ON_TRACK' | 'AT_RISK' | 'OVER_BUDGET' | 'TENDER_STAGED';
export type CenterType = 'TENDER' | 'EQUIPMENT' | 'SUPPLY' | 'GENERAL';
export type AccountCategory = 'ASSETS' | 'LIABILITIES' | 'EQUITY' | 'REVENUE' | 'EXPENSES';
export type InvoiceStatus = 'PAID' | 'PARTIAL' | 'UNPAID' | 'DRAFT';
export type InvoiceType = 'SALE' | 'PURCHASE';
export type PartnerType = 'SUPPLIER' | 'CLIENT' | 'SUBCONTRACTOR';

export type UserRole = 'SUPER_ADMIN' | 'MANAGER' | 'ACCOUNTANT' | 'ENGINEER' | 'CUSTOM';

// الصلاحيات التفصيلية
export type AppPermission = 
  | 'VIEW_DASHBOARD'
  | 'MANAGE_OWNERS'
  | 'MANAGE_TENDERS'
  | 'MANAGE_COST_CENTERS'
  | 'MANAGE_EXPENSES'
  | 'VIEW_REPORTS'
  | 'MANAGE_USERS'
  | 'USE_AI';

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: UserRole;
  permissions: AppPermission[];
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  costCenterId: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  date: string;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  category: AccountCategory;
  parentId?: string;
  balance: number;
}

export interface CostCenter {
  id: string;
  name: string;
  code: string;
  type: CenterType;
  parentId?: string;
  currency: string;
  tenderValue?: number;
  targetProfitMargin?: number;
  serialNumber?: string;
  modelNumber?: string;
  lastMaintenanceDate?: string;
  budget: number;
  spent: number;
  revenue: number;
  category: string;
  tags: string[];
  description: string;
  status: CenterStatus;
  createdAt: string;
  tenderId?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: InvoiceType;
  partnerId?: string;
  partnerName: string; 
  date: string;
  items: InvoiceItem[];
  totalAmount: number;
  paidAmount: number;
  status: InvoiceStatus;
  costCenterId: string;
  paymentAccountId: string;
  expenseAccountId: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Owner {
  id: string;
  name: string;
  sharePercentage: number; 
  initialCapital: number; 
  totalDrawings: number; 
  joinDate: string;
}

export interface OwnerTransaction {
  id: string;
  ownerId: string;
  amount: number;
  type: 'INVESTMENT' | 'DRAWING' | 'PROFIT_DISTRIBUTION';
  date: string;
  description: string;
}

export interface DashboardStats {
  totalBudget: number;
  totalSpent: number;
  totalRevenue: number;
  activeCostCenters: number;
}

export type TenderStatus = 'PREPARING' | 'SUBMITTED' | 'TECH_EVALUATION' | 'INITIAL_AWARD' | 'WON' | 'LOST' | 'CANCELED';

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
}

export interface QuotationItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Quotation {
  id: string;
  supplierName: string;
  value: number;
  subTotal: number;
  taxRate: number;
  taxAmount: number;
  discountAmount: number;
  date: string;
  deliveryDuration: string;
  validityPeriod: string;
  paymentTerms: string;
  notes: string;
  items: QuotationItem[];
}

export interface Partner {
  id: string;
  name: string;
  code: string;
  type: PartnerType;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  taxNumber?: string;
  commercialRecord?: string;
  status: 'ACTIVE' | 'INACTIVE';
  attachments: Attachment[];
  balance: number;
  rating: number;
  createdAt: string;
}

export interface Tender {
  id: string;
  referenceNumber: string;
  title: string;
  clientName: string;
  status: TenderStatus;
  bidValue: number;
  category?: string;
  description?: string;
  attachments?: Attachment[];
  quotations?: Quotation[];
  documentPrice?: number;
  bidBondAmount?: number;
  finalBondAmount?: number;
}

export interface JournalEntry {
  id: string;
  code?: string;
  date: string;
  description: string;
}
