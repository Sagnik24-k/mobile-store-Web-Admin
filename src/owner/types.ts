export type RepairStatus =
  | "Received"
  | "Diagnosing"
  | "Waiting for Parts"
  | "In Progress"
  | "Waiting for Customer"
  | "Completed"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Partial" | "Pending" | "Refunded";
export type PaymentMethod = "Cash" | "UPI" | "Bank Transfer" | "Card" | "Other";

export interface RepairJob {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  address: string;
  brand: string;
  model: string;
  imei: string;
  serialNumber: string;
  deviceCondition: string;
  accessories: string;
  problem: string;
  diagnosis: string;
  technician: string;
  status: RepairStatus;
  partsUsed: { name: string; qty: number; cost: number }[];
  labourCharge: number;
  estimatedCost: number;
  finalCost: number;
  advancePaid: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  isWarranty: boolean;
  createdDate: string;
  notes: string;
  timeline: { time: string; event: string; by: string }[];
}

export type CustomerTier = "New" | "Regular" | "VIP";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  tier: CustomerTier;
  totalRepairs: number;
  totalPurchases: number;
  totalSpent: number;
  outstandingBalance: number;
  lastVisit: string;
  notes: string;
  loyaltyPoints: number;
}

export type ProductCategory = "Spare Parts" | "Accessories" | "Mobile Phones";

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: ProductCategory;
  brand: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  damagedStock: number;
  supplier: string;
  warranty: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: "In" | "Out" | "Adjustment" | "Damaged";
  quantity: number;
  reason: string;
  by: string;
  date: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  totalPurchases: number;
  totalPaid: number;
  outstandingBalance: number;
  companyName?: string;
  businessRegNo?: string;
  tinNumber?: string;
  vatNumber?: string;
  altPhone?: string;
  contactPerson?: string;
  contactDesignation?: string;
  category?: string;
  website?: string;
  paymentTerms?: "Cash" | "7 Days" | "15 Days" | "30 Days";
  creditLimit?: number;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankName?: string;
  openingDate?: string;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  items: { productName: string; qty: number; unitCost: number }[];
  totalAmount: number;
  paidAmount: number;
  status: "Ordered" | "Received" | "Partial" | "Returned";
  date: string;
}

export interface SaleInvoice {
  id: string;
  customerName: string;
  phone: string;
  items: { productId: string; name: string; qty: number; price: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  status: "Completed" | "Due" | "Returned" | "Refunded";
  date: string;
}

export interface FinancialEntry {
  id: string;
  type: "Income" | "Expense" | "Refund";
  category: string;
  description: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  status: "Completed" | "Pending";
}

export interface Employee {
  id: string;
  name: string;
  role: "OWNER" | "TECHNICIAN" | "RECEPTIONIST";
  phone: string;
  email: string;
  status: "Active" | "On Leave" | "Suspended";
  salary: number;
  attendanceToday: "Present" | "Absent" | "Half Day" | "Leave";
  assignedJobs: number;
  completedJobs: number;
  avgRepairHours: number;
  warrantyReturnRate: number;
  customersRegistered?: number;
  invoicesCreated?: number;
  paymentsCollected?: number;
}

export interface WarrantyRecord {
  id: string;
  customerName: string;
  device: string;
  originalJobId: string;
  startDate: string;
  expiryDate: string;
  status: "Active" | "Expired" | "Claimed";
  claimNotes?: string;
}

export interface NotificationItem {
  id: string;
  category: "Repair" | "Payment" | "Inventory" | "Employee" | "Warranty" | "Approval";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ApprovalRequest {
  id: string;
  requestedBy: string;
  type:
    | "Large Discount"
    | "Refund Request"
    | "Large Expense"
    | "Stock Adjustment"
    | "Purchase Request"
    | "Repair Cost Change";
  amount: number;
  reason: string;
  date: string;
  status: "Pending" | "Approved" | "Rejected";
  relatedId?: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  module: string;
  timestamp: string;
  description: string;
  relatedRecord: string;
}
