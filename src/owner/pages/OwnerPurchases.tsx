import { Download, Edit2, Mail, MapPin, MessageSquare, Package, Phone, Plus, Search, Upload } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { formatINR, useOwnerStore } from "../store";

type SupplierTab = "Overview" | "Purchase History" | "Payment History" | "Supplied Products" | "Notes";

const LOGO_THEMES = [
  { bg: "#1D4ED8", fg: "#EFF6FF", ring: "#60A5FA" },
  { bg: "#0F766E", fg: "#F0FDFA", ring: "#2DD4BF" },
  { bg: "#7C3AED", fg: "#F5F3FF", ring: "#A78BFA" },
  { bg: "#B45309", fg: "#FFFBEB", ring: "#FBBF24" },
  { bg: "#BE123C", fg: "#FFF1F2", ring: "#FB7185" },
  { bg: "#0369A1", fg: "#F0F9FF", ring: "#38BDF8" },
  { bg: "#4338CA", fg: "#EEF2FF", ring: "#818CF8" },
  { bg: "#15803D", fg: "#F0FDF4", ring: "#4ADE80" },
  { bg: "#9333EA", fg: "#FAF5FF", ring: "#C084FC" },
  { bg: "#C2410C", fg: "#FFF7ED", ring: "#FB923C" },
  { bg: "#0E7490", fg: "#ECFEFF", ring: "#22D3EE" },
  { bg: "#4D7C0F", fg: "#F7FEE7", ring: "#A3E635" },
  { bg: "#A21CAF", fg: "#FDF4FF", ring: "#E879F9" },
  { bg: "#1E40AF", fg: "#EFF6FF", ring: "#93C5FD" },
  { bg: "#047857", fg: "#ECFDF5", ring: "#34D399" },
];

function SupplierLogo({ id, name, size = "sm" }: { id: string; name: string; size?: "sm" | "lg" }) {
  const num = parseInt(id.replace(/\D/g, ""), 10) || 1;
  const theme = LOGO_THEMES[(num - 1) % LOGO_THEMES.length]!;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
  const dim = size === "lg" ? "h-12 w-12 text-sm rounded-lg" : "h-8 w-8 text-[11px] rounded-md";

  return (
    <div
      className={`${dim} shrink-0 flex items-center justify-center font-bold tracking-tight border shadow-sm`}
      style={{ backgroundColor: theme.bg, color: theme.fg, borderColor: theme.ring }}
    >
      {initials}
    </div>
  );
}

export function OwnerPurchases() {
  const store = useOwnerStore();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(store.suppliers[0]?.id || "");
  const [activeTab, setActiveTab] = useState<SupplierTab>("Overview");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    companyName: "",
    businessRegNo: "",
    tinNumber: "",
    vatNumber: "",
    altPhone: "",
    contactPerson: "",
    contactDesignation: "",
    category: "",
    website: "",
    paymentTerms: "30 Days",
    creditLimit: "",
    bankAccountName: "",
    bankAccountNumber: "",
    bankName: "",
    openingDate: "",
  });

  const filteredSuppliers = store.suppliers.filter((s) => {
    const q = search.toLowerCase();
    return !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.phone.includes(q) || s.gstNumber.toLowerCase().includes(q);
  });

  const selected = store.suppliers.find((s) => s.id === selectedId) || filteredSuppliers[0] || null;
  const supplierPOs = selected ? store.purchaseOrders.filter((po) => po.supplierId === selected.id) : [];
  const supplierProducts = selected ? store.products.filter((p) => p.supplier === selected.name) : [];

  const handleExport = () => {
    const rows = store.suppliers.map((s) => `${s.id},"${s.name}",${s.phone},${s.gstNumber},${s.totalPurchases},${s.outstandingBalance}`);
    const blob = new Blob([`ID,Name,Phone,GSTIN,TotalPurchases,Outstanding\n${rows.join("\n")}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "suppliers.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Suppliers exported as CSV");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Suppliers</h1>
          <p className="text-xs text-[#94A3B8]">Manage suppliers, purchase orders, payments, and supplied products</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => toast.info("Import Suppliers ready")}
            className="flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" /> Import Suppliers
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button
            onClick={() => toast.info("Add Supplier modal ready")}
            className="flex items-center gap-1.5 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Supplier
          </button>
        </div>
      </div>

      {/* Master-Detail Two-Panel Layout (30% / 70%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT PANEL (~30%): Compact Supplier List */}
        <div className="lg:col-span-4 rounded-lg border border-[#334155] bg-[#1E293B] overflow-hidden flex flex-col">
          <div className="p-3 border-b border-[#334155] bg-[#0F172A] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Supplier List ({filteredSuppliers.length})</span>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#94A3B8]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search supplier..."
                className="w-full rounded border border-[#334155] bg-[#1E293B] pl-8 pr-2.5 py-1.5 text-xs text-white placeholder:text-[#94A3B8] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>
          <div className="divide-y divide-[#334155] max-h-[640px] overflow-y-auto">
            {filteredSuppliers.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`w-full text-left p-3 flex items-center gap-2.5 hover:bg-[#0F172A] transition-colors ${selected?.id === s.id ? "bg-[#3B82F6]/15 border-l-2 border-[#3B82F6]" : ""
                  }`}
              >
                <SupplierLogo id={s.id} name={s.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-white">{s.name}</span>
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-400">Active</span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] truncate">{s.id} • {s.phone}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL (~70%): Supplier Profile */}
        <div className="lg:col-span-8 space-y-4">
          {selected ? (
            <>
              {/* Profile Header */}
              <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SupplierLogo id={selected.id} name={selected.name} size="lg" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-white">{selected.name}</h2>
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400">Active</span>
                    </div>
                    <div className="text-xs text-[#94A3B8]">{selected.id} • GSTIN: {selected.gstNumber}</div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button onClick={() => toast.success(`New PO started for ${selected.name}`)} className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC] hover:bg-[#2563EB]">
                    Create Purchase
                  </button>
                  <button
                    onClick={() => {
                      setEditForm({
                        companyName: selected.companyName || selected.name,
                        businessRegNo: selected.businessRegNo || "",
                        tinNumber: selected.tinNumber || "",
                        vatNumber: selected.vatNumber || "",
                        altPhone: selected.altPhone || "",
                        contactPerson: selected.contactPerson || "",
                        contactDesignation: selected.contactDesignation || "",
                        category: selected.category || "Mobile Parts & Accessories",
                        website: selected.website || "",
                        paymentTerms: selected.paymentTerms || "30 Days",
                        creditLimit: String(selected.creditLimit ?? 100000),
                        bankAccountName: selected.bankAccountName || "",
                        bankAccountNumber: selected.bankAccountNumber || "",
                        bankName: selected.bankName || "",
                        openingDate: selected.openingDate || "2024-01-15",
                      });
                      setEditing(true);
                    }}
                    className="flex items-center gap-1 rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-[#CBD5E1] hover:text-white"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button onClick={() => toast.info(`Message ready for ${selected.email}`)} className="flex items-center gap-1 rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-[#CBD5E1] hover:text-white">
                    <MessageSquare className="h-3.5 w-3.5" /> Message
                  </button>
                  <a href={`tel:${selected.phone}`} className="flex items-center gap-1 rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-[#CBD5E1] hover:text-white">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap gap-1.5 border-b border-[#334155] pb-2">
                {(["Overview", "Purchase History", "Payment History", "Supplied Products", "Notes"] as SupplierTab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${activeTab === t ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155] hover:text-white"
                      }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === "Overview" && (
                <div className="space-y-4 text-xs">
                  {/* Two Side-by-Side Cards: Contact Information & Supplier Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-1.5">
                      <h3 className="text-sm font-semibold text-[#3B82F6]">Contact & Business Information</h3>
                      <div className="flex items-center gap-2 text-white"><Phone className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.phone} {selected.altPhone ? `/ ${selected.altPhone}` : ""}</div>
                      <div className="flex items-center gap-2 text-white"><Mail className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.email}</div>
                      <div className="flex items-center gap-2 text-white"><MapPin className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.address}</div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-1 text-[11px]">
                        <div><span className="text-[#94A3B8]">Company:</span> <span className="text-white">{selected.companyName || selected.name}</span></div>
                        <div><span className="text-[#94A3B8]">Category:</span> <span className="text-white">{selected.category || "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">Contact Person:</span> <span className="text-white">{selected.contactPerson || "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">Designation:</span> <span className="text-white">{selected.contactDesignation || "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">Reg No:</span> <span className="text-white">{selected.businessRegNo || "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">TIN:</span> <span className="text-white">{selected.tinNumber || "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">VAT / GST:</span> <span className="text-white font-mono">{selected.vatNumber || selected.gstNumber}</span></div>
                        <div><span className="text-[#94A3B8]">Website:</span> <span className="text-[#3B82F6]">{selected.website || "Not Provided"}</span></div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-1.5">
                      <h3 className="text-sm font-semibold text-[#3B82F6]">Supplier Summary & Banking</h3>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        <div><span className="text-[#94A3B8]">Total Purchases:</span> <strong className="text-white">{supplierPOs.length}</strong></div>
                        <div><span className="text-[#94A3B8]">Total Amount:</span> <strong className="text-white">{formatINR(selected.totalPurchases)}</strong></div>
                        <div><span className="text-[#94A3B8]">Total Paid:</span> <strong className="text-emerald-400">{formatINR(selected.totalPaid)}</strong></div>
                        <div><span className="text-[#94A3B8]">Outstanding:</span> <strong className="text-amber-400">{formatINR(selected.outstandingBalance)}</strong></div>
                        <div><span className="text-[#94A3B8]">Payment Terms:</span> <span className="text-white">{selected.paymentTerms || "30 Days"}</span></div>
                        <div><span className="text-[#94A3B8]">Credit Limit:</span> <span className="text-white">{selected.creditLimit ? formatINR(selected.creditLimit) : "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">Bank Name:</span> <span className="text-white">{selected.bankName || "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">Account Name:</span> <span className="text-white">{selected.bankAccountName || "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">Account No:</span> <span className="text-white font-mono">{selected.bankAccountNumber ? `••••${selected.bankAccountNumber.slice(-4)}` : "Not Provided"}</span></div>
                        <div><span className="text-[#94A3B8]">Opened:</span> <span className="text-white">{selected.openingDate || "Not Provided"}</span></div>
                      </div>
                    </div>
                  </div>

                  {/* 2x2 Lower Information Panels */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">Recent Purchase History</h3>
                        <button onClick={() => setActiveTab("Purchase History")} className="text-[#3B82F6] hover:underline">View All</button>
                      </div>
                      {supplierPOs.length === 0 ? (
                        <div className="text-[#94A3B8]">No purchase orders yet.</div>
                      ) : (
                        supplierPOs.slice(0, 3).map((po) => (
                          <div key={po.id} className="flex items-center justify-between rounded border border-[#334155] bg-[#0F172A] p-2">
                            <div>
                              <div className="font-medium text-white">{po.id} • {po.status}</div>
                              <div className="text-[11px] text-[#94A3B8]">{po.date}</div>
                            </div>
                            <span className="font-semibold text-white">{formatINR(po.totalAmount)}</span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">Recent Payment History</h3>
                        <button onClick={() => setActiveTab("Payment History")} className="text-[#3B82F6] hover:underline">View All</button>
                      </div>
                      <div className="rounded border border-[#334155] bg-[#0F172A] p-2 flex justify-between">
                        <span className="text-[#94A3B8]">Total Paid</span>
                        <span className="text-emerald-400 font-semibold">{formatINR(selected.totalPaid)}</span>
                      </div>
                      <div className="rounded border border-[#334155] bg-[#0F172A] p-2 flex justify-between">
                        <span className="text-[#94A3B8]">Outstanding</span>
                        <span className="text-amber-400 font-semibold">{formatINR(selected.outstandingBalance)}</span>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">Supplied Products</h3>
                        <button onClick={() => setActiveTab("Supplied Products")} className="text-[#3B82F6] hover:underline">View All</button>
                      </div>
                      {supplierProducts.length === 0 ? (
                        <div className="text-[#94A3B8]">No products linked.</div>
                      ) : (
                        supplierProducts.slice(0, 3).map((p) => (
                          <div key={p.id} className="flex items-center justify-between rounded border border-[#334155] bg-[#0F172A] p-2">
                            <span className="text-white truncate">{p.name}</span>
                            <span className="text-[#3B82F6] font-mono">{formatINR(p.purchasePrice)}</span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">Supplier Notes</h3>
                        <button onClick={() => setActiveTab("Notes")} className="text-[#3B82F6] hover:underline">Edit</button>
                      </div>
                      <div className="text-[#CBD5E1]">GSTIN: <span className="font-mono text-white">{selected.gstNumber}</span></div>
                      <div className="text-[#94A3B8]">Verified supplier for SUMIT MOBILE spare parts and accessories.</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "Purchase History" && (
                <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                        <th className="p-3">PO #</th>
                        <th className="p-3">Items</th>
                        <th className="p-3">Date</th>
                        <th className="p-3 text-right">Total</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#334155]">
                      {supplierPOs.length === 0 ? (
                        <tr><td colSpan={6} className="p-6 text-center text-[#94A3B8]">No purchase orders for this supplier.</td></tr>
                      ) : (
                        supplierPOs.map((po) => (
                          <tr key={po.id} className="hover:bg-[#0F172A]">
                            <td className="p-3 font-semibold text-[#3B82F6]">{po.id}</td>
                            <td className="p-3 text-[#CBD5E1]">{po.items.map((i) => `${i.qty}x ${i.productName}`).join(", ")}</td>
                            <td className="p-3 text-[#94A3B8]">{po.date}</td>
                            <td className="p-3 text-right text-white font-medium">{formatINR(po.totalAmount)}</td>
                            <td className="p-3 text-white">{po.status}</td>
                            <td className="p-3 text-right">
                              <button onClick={() => toast.success(`Marked ${po.id} as received`)} className="text-[#3B82F6] hover:underline">
                                Receive Stock
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "Payment History" && (
                <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 flex items-center justify-between text-xs">
                  <div>
                    <div className="text-white font-semibold">Outstanding Balance: {formatINR(selected.outstandingBalance)}</div>
                    <div className="text-[#94A3B8]">Total Paid to Date: {formatINR(selected.totalPaid)}</div>
                  </div>
                  {selected.outstandingBalance > 0 && (
                    <button onClick={() => toast.success(`Payment recorded for ${selected.name}`)} className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]">
                      Record Payment
                    </button>
                  )}
                </div>
              )}

              {activeTab === "Supplied Products" && (
                <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                        <th className="p-3">Product</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3 text-right">Purchase Price</th>
                        <th className="p-3 text-right">Current Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#334155]">
                      {supplierProducts.length === 0 ? (
                        <tr><td colSpan={4} className="p-6 text-center text-[#94A3B8]">No products linked to this supplier.</td></tr>
                      ) : (
                        supplierProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-[#0F172A]">
                            <td className="p-3">
                              <Link to="/inventory" className="flex items-center gap-2 text-white hover:text-[#3B82F6] font-medium">
                                <Package className="h-3.5 w-3.5 text-[#3B82F6]" /> {p.name}
                              </Link>
                            </td>
                            <td className="p-3 font-mono text-[#CBD5E1]">{p.sku}</td>
                            <td className="p-3 text-right text-white">{formatINR(p.purchasePrice)}</td>
                            <td className="p-3 text-right text-white">{p.stock}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "Notes" && (
                <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 text-xs space-y-2">
                  <div className="text-sm font-semibold text-[#3B82F6]">Supplier Notes & Documents</div>
                  <div className="text-[#CBD5E1]">GST Registration: <span className="font-mono text-white">{selected.gstNumber}</span></div>
                  <div className="text-[#94A3B8]">Supplier agreements and trade licenses can be attached when S3 storage is configured.</div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-8 text-center text-xs text-[#94A3B8]">
              Select a supplier from the left panel to view details.
            </div>
          )}
        </div>
      </div>

      {editing && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              Object.assign(selected, {
                ...editForm,
                creditLimit: Number(editForm.creditLimit) || 0,
              });
              toast.success(`Updated ${selected.name} profile`);
              setEditing(false);
            }}
            className="w-full max-w-lg rounded-lg border border-[#334155] bg-[#1E293B] p-5 space-y-2.5 text-xs max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-base font-semibold text-white">Edit Supplier: {selected.name}</h2>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Company Name" value={editForm.companyName} onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Business Reg No" value={editForm.businessRegNo} onChange={(e) => setEditForm({ ...editForm, businessRegNo: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="TIN Number" value={editForm.tinNumber} onChange={(e) => setEditForm({ ...editForm, tinNumber: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="VAT Reg No" value={editForm.vatNumber} onChange={(e) => setEditForm({ ...editForm, vatNumber: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Alternative Phone" value={editForm.altPhone} onChange={(e) => setEditForm({ ...editForm, altPhone: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Contact Person" value={editForm.contactPerson} onChange={(e) => setEditForm({ ...editForm, contactPerson: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Designation" value={editForm.contactDesignation} onChange={(e) => setEditForm({ ...editForm, contactDesignation: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Category" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Website" value={editForm.website} onChange={(e) => setEditForm({ ...editForm, website: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <select value={editForm.paymentTerms} onChange={(e) => setEditForm({ ...editForm, paymentTerms: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white">
                <option value="Cash">Cash</option>
                <option value="7 Days">7 Days</option>
                <option value="15 Days">15 Days</option>
                <option value="30 Days">30 Days</option>
              </select>
              <input type="number" placeholder="Credit Limit ₹" value={editForm.creditLimit} onChange={(e) => setEditForm({ ...editForm, creditLimit: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Bank Name" value={editForm.bankName} onChange={(e) => setEditForm({ ...editForm, bankName: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Bank Account Name" value={editForm.bankAccountName} onChange={(e) => setEditForm({ ...editForm, bankAccountName: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input placeholder="Bank Account Number" value={editForm.bankAccountNumber} onChange={(e) => setEditForm({ ...editForm, bankAccountNumber: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input type="date" value={editForm.openingDate} onChange={(e) => setEditForm({ ...editForm, openingDate: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(false)} className="rounded border border-[#334155] px-3 py-1.5 text-[#CBD5E1]">Cancel</button>
              <button type="submit" className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
