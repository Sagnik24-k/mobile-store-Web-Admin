import { useSyncExternalStore } from "react";
import type {
  ApprovalRequest,
  AuditLog,
  Customer,
  Employee,
  FinancialEntry,
  NotificationItem,
  Product,
  PurchaseOrder,
  RepairJob,
  RepairStatus,
  SaleInvoice,
  StockMovement,
  Supplier,
  WarrantyRecord,
} from "./types";

interface OwnerState {
  repairs: RepairJob[];
  customers: Customer[];
  products: Product[];
  stockMovements: StockMovement[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  sales: SaleInvoice[];
  finance: FinancialEntry[];
  employees: Employee[];
  warranties: WarrantyRecord[];
  notifications: NotificationItem[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLog[];
  shopStatus: "Open" | "Closed";
}

const initialState: OwnerState = {
  shopStatus: "Open",
  repairs: [
    {
      id: "JOB-2041",
      customerId: "CUS-101",
      customerName: "Aarav Sharma",
      phone: "+91 98765 43210",
      address: "Sector 18, Noida",
      brand: "Apple",
      model: "iPhone 15 Pro",
      imei: "356938104829101",
      serialNumber: "SN-IP15P-8821",
      deviceCondition: "Minor frame scuffs, screen cracked",
      accessories: "SIM Tray",
      problem: "OLED Display Cracked + Face ID check",
      diagnosis: "Original OLED assembly damaged; Face ID flex intact.",
      technician: "Vikram Patel",
      status: "In Progress",
      partsUsed: [{ name: "iPhone 15 Pro OLED Assembly", qty: 1, cost: 14500 }],
      labourCharge: 2000,
      estimatedCost: 18500,
      finalCost: 18500,
      advancePaid: 5000,
      paidAmount: 5000,
      paymentStatus: "Partial",
      isWarranty: false,
      createdDate: "2026-12-30",
      notes: "Customer requested original-grade panel.",
      timeline: [
        { time: "09:30 AM", event: "Phone received at counter", by: "Priya Nair" },
        { time: "10:15 AM", event: "Assigned to Vikram Patel", by: "Sumit (Owner)" },
        { time: "11:00 AM", event: "Diagnosis completed, parts issued", by: "Vikram Patel" },
      ],
    },
    {
      id: "JOB-2040",
      customerId: "CUS-102",
      customerName: "Rohan Verma",
      phone: "+91 98112 33445",
      address: "Indirapuram, Ghaziabad",
      brand: "Samsung",
      model: "Galaxy S24 Ultra",
      imei: "358291047281922",
      serialNumber: "SN-S24U-4410",
      deviceCondition: "Clean body, no power",
      accessories: "S-Pen",
      problem: "Charging IC / Motherboard short",
      diagnosis: "PMIC short on mainboard; requires micro-soldering.",
      technician: "Imran Khan",
      status: "Waiting for Parts",
      partsUsed: [{ name: "Samsung S24U Charging IC", qty: 1, cost: 2200 }],
      labourCharge: 2500,
      estimatedCost: 6200,
      finalCost: 6200,
      advancePaid: 2000,
      paidAmount: 2000,
      paymentStatus: "Partial",
      isWarranty: false,
      createdDate: "2026-12-29",
      notes: "Waiting for IC stock arrival.",
      timeline: [
        { time: "Yesterday 04:20 PM", event: "Received for no-power issue", by: "Priya Nair" },
        { time: "Yesterday 06:00 PM", event: "Moved to Waiting for Parts", by: "Imran Khan" },
      ],
    },
    {
      id: "JOB-2039",
      customerId: "CUS-103",
      customerName: "Meera Iyer",
      phone: "+91 99001 77889",
      address: "Vaishali, Ghaziabad",
      brand: "OnePlus",
      model: "OnePlus 12R",
      imei: "864920193847511",
      serialNumber: "SN-OP12R-1920",
      deviceCondition: "Good condition",
      accessories: "None",
      problem: "Battery draining rapidly",
      diagnosis: "Battery health at 68%, swollen cell.",
      technician: "Vikram Patel",
      status: "Completed",
      partsUsed: [{ name: "OnePlus 12R OEM Battery", qty: 1, cost: 1800 }],
      labourCharge: 700,
      estimatedCost: 3200,
      finalCost: 3200,
      advancePaid: 1000,
      paidAmount: 3200,
      paymentStatus: "Paid",
      isWarranty: false,
      createdDate: "2026-12-29",
      notes: "Tested 2-hour discharge cycle.",
      timeline: [
        { time: "Yesterday 11:00 AM", event: "Received", by: "Priya Nair" },
        { time: "Today 10:00 AM", event: "Repair completed & QC passed", by: "Vikram Patel" },
      ],
    },
    {
      id: "JOB-2038",
      customerId: "CUS-104",
      customerName: "Karan Malhotra",
      phone: "+91 97170 55661",
      address: "Mayur Vihar, Delhi",
      brand: "Apple",
      model: "iPhone 13",
      imei: "352910482910384",
      serialNumber: "SN-IP13-9021",
      deviceCondition: "Back glass shattered",
      accessories: "Case",
      problem: "Back glass laser replacement",
      diagnosis: "Rear housing glass cracked; wireless charging coil OK.",
      technician: "Imran Khan",
      status: "Delivered",
      partsUsed: [{ name: "iPhone 13 Back Glass", qty: 1, cost: 900 }],
      labourCharge: 1600,
      estimatedCost: 3500,
      finalCost: 3500,
      advancePaid: 3500,
      paidAmount: 3500,
      paymentStatus: "Paid",
      isWarranty: true,
      createdDate: "2026-12-28",
      notes: "90-day workmanship warranty issued.",
      timeline: [
        { time: "28 Dec 02:00 PM", event: "Received", by: "Priya Nair" },
        { time: "29 Dec 05:30 PM", event: "Delivered to customer", by: "Priya Nair" },
      ],
    },
    {
      id: "JOB-2037",
      customerId: "CUS-101",
      customerName: "Aarav Sharma",
      phone: "+91 98765 43210",
      address: "Sector 18, Noida",
      brand: "Xiaomi",
      model: "Redmi Note 13 Pro",
      imei: "861029384756102",
      serialNumber: "SN-RN13-3312",
      deviceCondition: "Water-damaged",
      accessories: "None",
      problem: "Liquid spill, speaker muffled",
      diagnosis: "Ultrasonic cleaning required.",
      technician: "Unassigned",
      status: "Diagnosing",
      partsUsed: [],
      labourCharge: 800,
      estimatedCost: 1500,
      finalCost: 1500,
      advancePaid: 0,
      paidAmount: 0,
      paymentStatus: "Pending",
      isWarranty: false,
      createdDate: "2026-12-30",
      notes: "Urgent check requested.",
      timeline: [{ time: "Today 12:10 PM", event: "Received at counter", by: "Priya Nair" }],
    },
  ],
  customers: [
    {
      id: "CUS-101",
      name: "Aarav Sharma",
      phone: "+91 98765 43210",
      email: "aarav.sharma@example.com",
      address: "Sector 18, Noida",
      tier: "VIP",
      totalRepairs: 5,
      totalPurchases: 3,
      totalSpent: 42500,
      outstandingBalance: 13500,
      lastVisit: "2026-12-30",
      notes: "Prefers original OEM parts only.",
      loyaltyPoints: 840,
    },
    {
      id: "CUS-102",
      name: "Rohan Verma",
      phone: "+91 98112 33445",
      email: "rohan.v@example.com",
      address: "Indirapuram, Ghaziabad",
      tier: "Regular",
      totalRepairs: 2,
      totalPurchases: 1,
      totalSpent: 12400,
      outstandingBalance: 4200,
      lastVisit: "2026-12-29",
      notes: "Calls before pickup.",
      loyaltyPoints: 210,
    },
    {
      id: "CUS-103",
      name: "Meera Iyer",
      phone: "+91 99001 77889",
      email: "meera.iyer@example.com",
      address: "Vaishali, Ghaziabad",
      tier: "Regular",
      totalRepairs: 3,
      totalPurchases: 2,
      totalSpent: 15800,
      outstandingBalance: 0,
      lastVisit: "2026-12-29",
      notes: "",
      loyaltyPoints: 320,
    },
    {
      id: "CUS-104",
      name: "Karan Malhotra",
      phone: "+91 97170 55661",
      email: "karan.m@example.com",
      address: "Mayur Vihar, Delhi",
      tier: "New",
      totalRepairs: 1,
      totalPurchases: 1,
      totalSpent: 4999,
      outstandingBalance: 0,
      lastVisit: "2026-12-28",
      notes: "Referred by Aarav Sharma.",
      loyaltyPoints: 100,
    },
  ],
  products: [
    {
      id: "PRD-01",
      name: "iPhone 15 Pro OLED Assembly",
      sku: "PRT-IP15P-OLED",
      barcode: "8901234500011",
      category: "Spare Parts",
      brand: "Apple",
      purchasePrice: 14500,
      sellingPrice: 18500,
      stock: 2,
      minStock: 4,
      damagedStock: 0,
      supplier: "Apex Mobile Spares",
      warranty: "90 Days",
    },
    {
      id: "PRD-02",
      name: "Samsung S24U Charging IC",
      sku: "PRT-S24U-IC",
      barcode: "8901234500028",
      category: "Spare Parts",
      brand: "Samsung",
      purchasePrice: 2200,
      sellingPrice: 3500,
      stock: 0,
      minStock: 5,
      damagedStock: 1,
      supplier: "Metro Chipset Hub",
      warranty: "30 Days",
    },
    {
      id: "PRD-03",
      name: "OnePlus 12R OEM Battery",
      sku: "PRT-OP12R-BAT",
      barcode: "8901234500035",
      category: "Spare Parts",
      brand: "OnePlus",
      purchasePrice: 1800,
      sellingPrice: 2800,
      stock: 8,
      minStock: 4,
      damagedStock: 0,
      supplier: "Apex Mobile Spares",
      warranty: "180 Days",
    },
    {
      id: "PRD-04",
      name: "MagSafe 20W Fast Charger",
      sku: "ACC-MAG-20W",
      barcode: "8901234500042",
      category: "Accessories",
      brand: "Apple",
      purchasePrice: 950,
      sellingPrice: 1699,
      stock: 14,
      minStock: 6,
      damagedStock: 0,
      supplier: "Delhi Telecom Dist.",
      warranty: "1 Year",
    },
    {
      id: "PRD-05",
      name: "9H Tempered Glass (Universal Pro)",
      sku: "ACC-TG-9H",
      barcode: "8901234500059",
      category: "Accessories",
      brand: "Spigen",
      purchasePrice: 120,
      sellingPrice: 399,
      stock: 3,
      minStock: 15,
      damagedStock: 2,
      supplier: "Delhi Telecom Dist.",
      warranty: "None",
    },
    {
      id: "PRD-06",
      name: "iPhone 14 128GB (Refurbished Grade A)",
      sku: "PHN-IP14-128",
      barcode: "8901234500066",
      category: "Mobile Phones",
      brand: "Apple",
      purchasePrice: 36000,
      sellingPrice: 42999,
      stock: 2,
      minStock: 1,
      damagedStock: 0,
      supplier: "Apex Mobile Spares",
      warranty: "6 Months",
    },
  ],
  stockMovements: [
    {
      id: "STK-901",
      productId: "PRD-01",
      productName: "iPhone 15 Pro OLED Assembly",
      sku: "PRT-IP15P-OLED",
      type: "Out",
      quantity: -1,
      reason: "Issued to JOB-2041",
      by: "Vikram Patel",
      date: "2026-12-30 11:00",
    },
    {
      id: "STK-900",
      productId: "PRD-04",
      productName: "MagSafe 20W Fast Charger",
      sku: "ACC-MAG-20W",
      type: "In",
      quantity: 10,
      reason: "PO-501 Received",
      by: "Sumit (Owner)",
      date: "2026-12-29 16:30",
    },
  ],
  suppliers: [
    {
      id: "SUP-01",
      name: "Apex Mobile Spares",
      phone: "+91 98100 11223",
      email: "orders@apexspares.in",
      address: "Karol Bagh, New Delhi",
      gstNumber: "07AABCA1234F1Z5",
      totalPurchases: 245000,
      totalPaid: 210000,
      outstandingBalance: 35000,
    },
    {
      id: "SUP-02",
      name: "Metro Chipset Hub",
      phone: "+91 98990 44556",
      email: "sales@metrochipset.in",
      address: "Nehru Place, New Delhi",
      gstNumber: "07AABCM9988D1Z2",
      totalPurchases: 88000,
      totalPaid: 88000,
      outstandingBalance: 0,
    },
    {
      id: "SUP-03",
      name: "Delhi Telecom Dist.",
      phone: "+91 99110 77880",
      email: "billing@delhitelecom.in",
      address: "Gaffar Market, New Delhi",
      gstNumber: "07AABCD4411K1Z8",
      totalPurchases: 112000,
      totalPaid: 97000,
      outstandingBalance: 15000,
    },
  ],
  purchaseOrders: [
    {
      id: "PO-502",
      supplierId: "SUP-02",
      supplierName: "Metro Chipset Hub",
      items: [{ productName: "Samsung S24U Charging IC", qty: 10, unitCost: 2200 }],
      totalAmount: 22000,
      paidAmount: 0,
      status: "Ordered",
      date: "2026-12-30",
    },
    {
      id: "PO-501",
      supplierId: "SUP-03",
      supplierName: "Delhi Telecom Dist.",
      items: [{ productName: "MagSafe 20W Fast Charger", qty: 10, unitCost: 950 }],
      totalAmount: 9500,
      paidAmount: 9500,
      status: "Received",
      date: "2026-12-29",
    },
  ],
  sales: [
    {
      id: "INV-3012",
      customerName: "Karan Malhotra",
      phone: "+91 97170 55661",
      items: [{ productId: "PRD-04", name: "MagSafe 20W Fast Charger", qty: 1, price: 1699 }],
      subtotal: 1699,
      discount: 200,
      tax: 270,
      total: 1769,
      paidAmount: 1769,
      paymentMethod: "UPI",
      status: "Completed",
      date: "2026-12-30",
    },
    {
      id: "INV-3011",
      customerName: "Walk-in Customer",
      phone: "+91 98220 11002",
      items: [{ productId: "PRD-05", name: "9H Tempered Glass (Universal Pro)", qty: 2, price: 399 }],
      subtotal: 798,
      discount: 0,
      tax: 144,
      total: 942,
      paidAmount: 942,
      paymentMethod: "Cash",
      status: "Completed",
      date: "2026-12-30",
    },
  ],
  finance: [
    {
      id: "FIN-701",
      type: "Income",
      category: "Repair Advance",
      description: "Advance for JOB-2041 (Aarav Sharma)",
      amount: 5000,
      method: "UPI",
      date: "2026-12-30",
      status: "Completed",
    },
    {
      id: "FIN-702",
      type: "Income",
      category: "POS Sale",
      description: "INV-3012 MagSafe Charger",
      amount: 1769,
      method: "UPI",
      date: "2026-12-30",
      status: "Completed",
    },
    {
      id: "FIN-703",
      type: "Expense",
      category: "Shop Utilities",
      description: "Electricity & Broadband Bill",
      amount: 2400,
      method: "Bank Transfer",
      date: "2026-12-30",
      status: "Completed",
    },
    {
      id: "FIN-704",
      type: "Income",
      category: "Repair Final Payment",
      description: "JOB-2039 Battery Replacement",
      amount: 2200,
      method: "Cash",
      date: "2026-12-29",
      status: "Completed",
    },
  ],
  employees: [
    {
      id: "EMP-01",
      name: "Sumit Kumar",
      role: "OWNER",
      phone: "+91 98100 00001",
      email: "sumit@sumitmobile.in",
      status: "Active",
      salary: 0,
      attendanceToday: "Present",
      assignedJobs: 0,
      completedJobs: 0,
      avgRepairHours: 0,
      warrantyReturnRate: 0,
    },
    {
      id: "EMP-02",
      name: "Vikram Patel",
      role: "TECHNICIAN",
      phone: "+91 98100 00002",
      email: "vikram@sumitmobile.in",
      status: "Active",
      salary: 28000,
      attendanceToday: "Present",
      assignedJobs: 18,
      completedJobs: 16,
      avgRepairHours: 3.2,
      warrantyReturnRate: 1.8,
    },
    {
      id: "EMP-03",
      name: "Imran Khan",
      role: "TECHNICIAN",
      phone: "+91 98100 00003",
      email: "imran@sumitmobile.in",
      status: "Active",
      salary: 26000,
      attendanceToday: "Present",
      assignedJobs: 15,
      completedJobs: 12,
      avgRepairHours: 4.1,
      warrantyReturnRate: 2.5,
    },
    {
      id: "EMP-04",
      name: "Priya Nair",
      role: "RECEPTIONIST",
      phone: "+91 98100 00004",
      email: "priya@sumitmobile.in",
      status: "Active",
      salary: 18000,
      attendanceToday: "Present",
      assignedJobs: 0,
      completedJobs: 0,
      avgRepairHours: 0,
      warrantyReturnRate: 0,
      customersRegistered: 24,
      invoicesCreated: 31,
      paymentsCollected: 68400,
    },
  ],
  warranties: [
    {
      id: "WRN-101",
      customerName: "Karan Malhotra",
      device: "Apple iPhone 13",
      originalJobId: "JOB-2038",
      startDate: "2026-12-29",
      expiryDate: "2027-03-29",
      status: "Active",
    },
    {
      id: "WRN-100",
      customerName: "Meera Iyer",
      device: "OnePlus 12R",
      originalJobId: "JOB-2039",
      startDate: "2026-12-30",
      expiryDate: "2027-06-28",
      status: "Active",
    },
    {
      id: "WRN-088",
      customerName: "Aarav Sharma",
      device: "Apple iPhone 14",
      originalJobId: "JOB-1920",
      startDate: "2026-06-01",
      expiryDate: "2026-09-01",
      status: "Expired",
    },
  ],
  notifications: [
    {
      id: "NTF-01",
      category: "Inventory",
      title: "Out of Stock: Samsung S24U Charging IC",
      message: "Stock reached 0 units. PO-502 is currently ordered.",
      timestamp: "10 mins ago",
      read: false,
    },
    {
      id: "NTF-02",
      category: "Approval",
      title: "Discount Approval Requested",
      message: "Priya Nair requested ₹1,500 discount on JOB-2041.",
      timestamp: "25 mins ago",
      read: false,
    },
    {
      id: "NTF-03",
      category: "Repair",
      title: "JOB-2039 Ready for Delivery",
      message: "Vikram Patel marked OnePlus 12R battery replacement as Completed.",
      timestamp: "1 hour ago",
      read: true,
    },
    {
      id: "NTF-04",
      category: "Payment",
      title: "UPI Payment Received",
      message: "₹5,000 advance received from Aarav Sharma for JOB-2041.",
      timestamp: "2 hours ago",
      read: true,
    },
  ],
  approvals: [
    {
      id: "APR-01",
      requestedBy: "Priya Nair",
      type: "Large Discount",
      amount: 1500,
      reason: "VIP customer loyalty discount on iPhone 15 Pro OLED",
      date: "2026-12-30",
      status: "Pending",
      relatedId: "JOB-2041",
    },
    {
      id: "APR-02",
      requestedBy: "Vikram Patel",
      type: "Stock Adjustment",
      amount: 1,
      reason: "1x 9H Tempered Glass cracked during installation",
      date: "2026-12-30",
      status: "Pending",
      relatedId: "PRD-05",
    },
    {
      id: "APR-03",
      requestedBy: "Priya Nair",
      type: "Refund Request",
      amount: 942,
      reason: "Customer returned unopened tempered glass",
      date: "2026-12-29",
      status: "Approved",
      relatedId: "INV-3009",
    },
  ],
  auditLogs: [
    {
      id: "LOG-501",
      user: "Sumit Kumar (OWNER)",
      action: "LOGIN",
      module: "Auth",
      timestamp: "2026-12-30 09:00:12",
      description: "Owner signed in to SUMIT MOBILE Admin Panel",
      relatedRecord: "SESSION-882",
    },
    {
      id: "LOG-500",
      user: "Vikram Patel (TECHNICIAN)",
      action: "STOCK_ISSUE",
      module: "Inventory",
      timestamp: "2026-12-30 11:00:05",
      description: "Issued 1x iPhone 15 Pro OLED Assembly",
      relatedRecord: "JOB-2041",
    },
    {
      id: "LOG-499",
      user: "Priya Nair (RECEPTIONIST)",
      action: "PAYMENT_COLLECT",
      module: "Finance",
      timestamp: "2026-12-30 09:35:40",
      description: "Collected ₹5,000 UPI advance",
      relatedRecord: "JOB-2041",
    },
  ],
};

let state: OwnerState = initialState;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function addAudit(user: string, action: string, module: string, description: string, relatedRecord: string) {
  const entry: AuditLog = {
    id: `LOG-${Math.floor(500 + Math.random() * 500)}`,
    user,
    action,
    module,
    timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
    description,
    relatedRecord,
  };
  state = { ...state, auditLogs: [entry, ...state.auditLogs] };
}

export const ownerStore = {
  getState: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  toggleShopStatus: () => {
    const next = state.shopStatus === "Open" ? "Closed" : "Open";
    state = { ...state, shopStatus: next };
    addAudit("Sumit Kumar (OWNER)", "SHOP_STATUS", "Settings", `Shop status changed to ${next}`, "SHOP-01");
    emit();
  },
  updateRepairStatus: (jobId: string, status: RepairStatus) => {
    state = {
      ...state,
      repairs: state.repairs.map((r) =>
        r.id === jobId
          ? {
              ...r,
              status,
              timeline: [{ time: "Just now", event: `Status changed to ${status}`, by: "Sumit (Owner)" }, ...r.timeline],
            }
          : r,
      ),
    };
    addAudit("Sumit Kumar (OWNER)", "REPAIR_STATUS", "Repairs", `Changed ${jobId} status to ${status}`, jobId);
    emit();
  },
  assignTechnician: (jobId: string, technician: string) => {
    state = {
      ...state,
      repairs: state.repairs.map((r) =>
        r.id === jobId
          ? {
              ...r,
              technician,
              timeline: [{ time: "Just now", event: `Assigned to ${technician}`, by: "Sumit (Owner)" }, ...r.timeline],
            }
          : r,
      ),
    };
    addAudit("Sumit Kumar (OWNER)", "REPAIR_ASSIGN", "Repairs", `Assigned ${jobId} to ${technician}`, jobId);
    emit();
  },
  addCustomer: (customer: Omit<Customer, "id" | "totalRepairs" | "totalPurchases" | "totalSpent" | "outstandingBalance" | "lastVisit" | "loyaltyPoints">) => {
    const id = `CUS-${105 + state.customers.length}`;
    const newCust: Customer = {
      ...customer,
      id,
      totalRepairs: 0,
      totalPurchases: 0,
      totalSpent: 0,
      outstandingBalance: 0,
      lastVisit: new Date().toISOString().slice(0, 10),
      loyaltyPoints: 50,
    };
    state = { ...state, customers: [newCust, ...state.customers] };
    addAudit("Sumit Kumar (OWNER)", "CUSTOMER_CREATE", "Customers", `Added customer ${customer.name}`, id);
    emit();
  },
  addProduct: (product: Omit<Product, "id" | "damagedStock">) => {
    const id = `PRD-${String(state.products.length + 1).padStart(2, "0")}`;
    state = { ...state, products: [{ ...product, id, damagedStock: 0 }, ...state.products] };
    addAudit("Sumit Kumar (OWNER)", "PRODUCT_CREATE", "Inventory", `Added product ${product.name}`, id);
    emit();
  },
  adjustStock: (productId: string, delta: number, type: StockMovement["type"], reason: string) => {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    const movement: StockMovement = {
      id: `STK-${Math.floor(900 + Math.random() * 99)}`,
      productId,
      productName: prod.name,
      sku: prod.sku,
      type,
      quantity: delta,
      reason,
      by: "Sumit (Owner)",
      date: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    state = {
      ...state,
      products: state.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              stock: Math.max(0, p.stock + delta),
              damagedStock: type === "Damaged" ? p.damagedStock + Math.abs(delta) : p.damagedStock,
            }
          : p,
      ),
      stockMovements: [movement, ...state.stockMovements],
    };
    addAudit("Sumit Kumar (OWNER)", "STOCK_ADJUST", "Inventory", `${type} (${delta}) on ${prod.name}: ${reason}`, productId);
    emit();
  },
  createSale: (sale: Omit<SaleInvoice, "id" | "date">) => {
    const id = `INV-${3013 + state.sales.length}`;
    const newSale: SaleInvoice = { ...sale, id, date: new Date().toISOString().slice(0, 10) };
    // Deduct stock
    const updatedProducts = state.products.map((p) => {
      const sold = sale.items.find((i) => i.productId === p.id);
      return sold ? { ...p, stock: Math.max(0, p.stock - sold.qty) } : p;
    });
    const fin: FinancialEntry = {
      id: `FIN-${705 + state.finance.length}`,
      type: "Income",
      category: "POS Sale",
      description: `${id} (${sale.customerName})`,
      amount: sale.paidAmount,
      method: sale.paymentMethod,
      date: newSale.date,
      status: sale.paidAmount >= sale.total ? "Completed" : "Pending",
    };
    state = {
      ...state,
      sales: [newSale, ...state.sales],
      products: updatedProducts,
      finance: [fin, ...state.finance],
    };
    addAudit("Sumit Kumar (OWNER)", "POS_SALE", "Sales", `Created invoice ${id} for ₹${sale.total}`, id);
    emit();
  },
  addFinancialEntry: (entry: Omit<FinancialEntry, "id">) => {
    const id = `FIN-${705 + state.finance.length}`;
    state = { ...state, finance: [{ ...entry, id }, ...state.finance] };
    addAudit("Sumit Kumar (OWNER)", "FINANCE_ENTRY", "Finance", `${entry.type}: ${entry.description} (₹${entry.amount})`, id);
    emit();
  },
  decideApproval: (id: string, decision: "Approved" | "Rejected") => {
    const req = state.approvals.find((a) => a.id === id);
    state = {
      ...state,
      approvals: state.approvals.map((a) => (a.id === id ? { ...a, status: decision } : a)),
    };
    if (req) {
      addAudit("Sumit Kumar (OWNER)", `APPROVAL_${decision.toUpperCase()}`, "Approvals", `${decision} ${req.type} (₹${req.amount}) by ${req.requestedBy}`, id);
    }
    emit();
  },
  markNotificationRead: (id: string) => {
    state = {
      ...state,
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    };
    emit();
  },
  markAllNotificationsRead: () => {
    state = {
      ...state,
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    };
    emit();
  },
};

export function useOwnerStore() {
  return useSyncExternalStore(ownerStore.subscribe, ownerStore.getState);
}

export const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
