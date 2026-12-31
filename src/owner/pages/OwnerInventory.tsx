import {
  AlertTriangle,
  ArrowUpDown,
  Box,
  CheckCircle2,
  Copy,
  Download,
  Edit,
  Eye,
  History,
  Layers,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, ownerStore, useOwnerStore } from "../store";
import type { Product, ProductCategory } from "../types";

export function OwnerInventory() {
  const store = useOwnerStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [expandedImg, setExpandedImg] = useState(false);
  const [tab, setTab] = useState<string>(params.get("tab") || params.get("filter") || params.get("cat") || "All");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [supplierFilter, setSupplierFilter] = useState("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [adjustId, setAdjustId] = useState<string | null>(null);
  const [adjustDelta, setAdjustDelta] = useState("1");
  const [adjustReason, setAdjustReason] = useState("Manual stock count");

  const [form, setForm] = useState({
    name: "",
    sku: "",
    barcode: "",
    category: "Spare Parts" as ProductCategory,
    brand: "",
    purchasePrice: "",
    sellingPrice: "",
    stock: "",
    minStock: "3",
    supplier: "Apex Mobile Spares",
    warranty: "90 Days",
  });

  useEffect(() => {
    setTab(params.get("tab") || params.get("filter") || params.get("cat") || "All");
  }, [params]);

  const totalValuation = store.products.reduce((s, p) => s + p.purchasePrice * p.stock, 0);
  const lowStockCount = store.products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
  const outOfStockCount = store.products.filter((p) => p.stock === 0).length;
  const suppliers = Array.from(new Set(store.products.map((p) => p.supplier)));

  const filtered = store.products.filter((p) => {
    const matchTab =
      tab === "All"
        ? true
        : tab === "low"
          ? p.stock > 0 && p.stock <= p.minStock
          : tab === "out"
            ? p.stock === 0
            : tab === "in"
              ? p.stock > p.minStock
              : p.category === tab;
    const matchCat = catFilter === "All" || p.category === catFilter;
    const matchSup = supplierFilter === "All" || p.supplier === supplierFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
    return matchTab && matchCat && matchSup && matchSearch;
  });

  const handleExport = () => {
    const rows = filtered.map((p) => `${p.sku},"${p.name}",${p.category},${p.stock},${p.purchasePrice},${p.sellingPrice}`);
    const blob = new Blob([`SKU,Name,Category,Stock,Purchase,Selling\n${rows.join("\n")}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Inventory exported as CSV");
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.sku) {
      toast.error("Product name and SKU are required");
      return;
    }
    ownerStore.addProduct({
      name: form.name,
      sku: form.sku,
      barcode: form.barcode || String(Date.now()),
      category: form.category,
      brand: form.brand || "Generic",
      purchasePrice: Number(form.purchasePrice) || 0,
      sellingPrice: Number(form.sellingPrice) || 0,
      stock: Number(form.stock) || 0,
      minStock: Number(form.minStock) || 2,
      supplier: form.supplier,
      warranty: form.warranty,
    });
    toast.success("Product added to inventory");
    setShowAdd(false);
  };

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustId) return;
    const delta = Number(adjustDelta);
    if (!delta) return;
    ownerStore.adjustStock(adjustId, delta, "Adjustment", adjustReason);
    toast.success("Stock adjusted & recorded in audit history");
    setAdjustId(null);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-4">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Inventory</h1>
          <p className="text-xs text-[#94A3B8]">Manage products, stock levels, pricing and inventory value.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => toast.info("Bulk CSV import ready")}
            className="flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" /> Import / Bulk
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </button>
        </div>
      </div>

      {/* 2. 6 Compact Clickable Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <button
          onClick={() => {
            setTab("All");
            setCatFilter("All");
            setParams({});
          }}
          className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${tab === "All" && catFilter === "All"
            ? "border-[#3B82F6] bg-[#3B82F6]/15"
            : "border-[#334155] bg-[#1E293B] hover:border-[#3B82F6]/50"
            }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span>All Products</span>
            <Package className="h-3.5 w-3.5 text-[#3B82F6]" />
          </div>
          <div className="mt-1 text-base font-bold text-white">{store.products.length}</div>
        </button>

        <button
          onClick={() => {
            setTab("All");
            setCatFilter("Spare Parts");
            setParams({ cat: "Spare Parts" });
          }}
          className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${catFilter === "Spare Parts"
            ? "border-[#3B82F6] bg-[#3B82F6]/15"
            : "border-[#334155] bg-[#1E293B] hover:border-[#3B82F6]/50"
            }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span>Spare Parts</span>
            <Package className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="mt-1 text-base font-bold text-white">
            {store.products.filter((p) => p.category === "Spare Parts").length}
          </div>
        </button>

        <button
          onClick={() => {
            setTab("All");
            setCatFilter("Accessories");
            setParams({ cat: "Accessories" });
          }}
          className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${catFilter === "Accessories"
            ? "border-[#3B82F6] bg-[#3B82F6]/15"
            : "border-[#334155] bg-[#1E293B] hover:border-[#3B82F6]/50"
            }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span>Accessories</span>
            <Package className="h-3.5 w-3.5 text-indigo-400" />
          </div>
          <div className="mt-1 text-base font-bold text-white">
            {store.products.filter((p) => p.category === "Accessories").length}
          </div>
        </button>

        <button
          onClick={() => {
            setTab("low");
            setCatFilter("All");
            setParams({ filter: "low" });
          }}
          className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${tab === "low" ? "border-amber-500 bg-amber-500/15" : "border-[#334155] bg-[#1E293B] hover:border-amber-500/50"
            }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span>Low Stock</span>
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className="mt-1 text-base font-bold text-amber-400">{lowStockCount}</div>
        </button>

        <button
          onClick={() => {
            setTab("out");
            setCatFilter("All");
            setParams({ filter: "out" });
          }}
          className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${tab === "out" ? "border-rose-500 bg-rose-500/15" : "border-[#334155] bg-[#1E293B] hover:border-rose-500/50"
            }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span>Out of Stock</span>
            <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
          </div>
          <div className="mt-1 text-base font-bold text-rose-400">{outOfStockCount}</div>
        </button>

        <button
          onClick={() => setTab("history")}
          className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${tab === "history" ? "border-[#3B82F6] bg-[#3B82F6]/15" : "border-[#334155] bg-[#1E293B] hover:border-[#3B82F6]/50"
            }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span>Inventory Value</span>
            <span className="text-[10px] text-[#3B82F6]">History</span>
          </div>
          <div className="mt-1 text-base font-bold text-emerald-400">{formatINR(totalValuation)}</div>
        </button>
      </div>

      {/* 3. Advanced Search & Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Product Name, SKU, Barcode..."
            className="w-full rounded-md border border-[#334155] bg-[#1E293B] pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-[#94A3B8] focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white">
          <option value="All">All Categories</option>
          <option value="Spare Parts">Spare Parts</option>
          <option value="Accessories">Accessories</option>
          <option value="Mobile Phones">Mobile Phones</option>
        </select>
        <select value={tab} onChange={(e) => setTab(e.target.value)} className="rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white">
          <option value="All">All Stock Status</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
          <option value="history">Stock History</option>
        </select>
        <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)} className="rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white">
          <option value="All">All Suppliers</option>
          {suppliers.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {(search || catFilter !== "All" || supplierFilter !== "All" || tab !== "All") && (
          <button
            onClick={() => {
              setSearch("");
              setCatFilter("All");
              setSupplierFilter("All");
              setTab("All");
              setParams({});
            }}
            className="flex items-center gap-1 rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
          >
            <X className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-md border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-3 py-2 text-xs">
          <span className="text-white">{selectedIds.length} product(s) selected</span>
          <button onClick={() => setSelectedIds([])} className="text-[#3B82F6] hover:underline">Clear Selection</button>
        </div>
      )}

      {tab === "history" ? (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                <th className="p-3">Date</th>
                <th className="p-3">Product</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-right">Qty</th>
                <th className="p-3">Reason</th>
                <th className="p-3">By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.stockMovements.map((m) => (
                <tr key={m.id}>
                  <td className="p-3 text-[#94A3B8]">{m.date}</td>
                  <td className="p-3 text-white font-medium">{m.productName}</td>
                  <td className="p-3 text-[#3B82F6]">{m.type}</td>
                  <td className={`p-3 text-right font-semibold ${m.quantity > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td className="p-3 text-[#CBD5E1]">{m.reason}</td>
                  <td className="p-3 text-[#94A3B8]">{m.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                <th className="p-3 w-8">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={(e) => setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])}
                  />
                </th>
                <th className="p-3">Image</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Product Name</th>
                <th className="p-3">Category</th>
                <th className="p-3 text-right">Stock Qty</th>
                <th className="p-3 text-right">Purchase Price</th>
                <th className="p-3 text-right">Selling Price</th>
                <th className="p-3">Stock Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-[#94A3B8]">No products match your filters.</td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const statusLabel = p.stock === 0 ? "Out of Stock" : p.stock <= p.minStock ? "Low Stock" : "In Stock";
                  return (
                    <tr key={p.id} className="hover:bg-[#0F172A] transition-colors">
                      <td className="p-3">
                        <input type="checkbox" checked={selectedIds.includes(p.id)} onChange={() => toggleSelect(p.id)} />
                      </td>
                      <td className="p-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded border border-[#334155] bg-[#0F172A] text-[#3B82F6]">
                          <Package className="h-4 w-4" />
                        </div>
                      </td>
                      <td className="p-3">
                        <button onClick={() => setViewProduct(p)} className="font-mono text-[#3B82F6] hover:underline">
                          {p.sku}
                        </button>
                      </td>
                      <td className="p-3">
                        <button onClick={() => setViewProduct(p)} className="font-medium text-white hover:text-[#3B82F6] text-left">
                          {p.name}
                        </button>
                        <div className="text-[11px] text-[#94A3B8]">{p.brand}</div>
                      </td>
                      <td className="p-3 text-[#CBD5E1]">{p.category}</td>
                      <td className="p-3 text-right font-semibold text-white">{p.stock}</td>
                      <td className="p-3 text-right text-[#94A3B8]">{formatINR(p.purchasePrice)}</td>
                      <td className="p-3 text-right text-white font-medium">{formatINR(p.sellingPrice)}</td>
                      <td className="p-3">
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-medium ${p.stock === 0
                            ? "bg-rose-500/20 text-rose-400"
                            : p.stock <= p.minStock
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-emerald-500/20 text-emerald-400"
                            }`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button onClick={() => setViewProduct(p)} className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-white" title="View Details">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setAdjustId(p.id)} className="inline-flex items-center gap-1 text-[#3B82F6] hover:underline" title="Adjust Stock">
                          <ArrowUpDown className="h-3.5 w-3.5" /> Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Details Modal */}
      {viewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-white/15 bg-[#0B162C]/80 text-slate-100 shadow-2xl backdrop-blur-xl [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white/85 [.owner-light_&]:text-slate-900">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 [.owner-light_&]:border-slate-200/80">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/10 text-lg font-black text-amber-400">
                    S
                  </div>
                  <div>
                    <div className="text-xs font-bold tracking-wide text-white [.owner-light_&]:text-slate-900">SUMIT MOBILE</div>
                    <div className="text-[10px] text-slate-400 [.owner-light_&]:text-slate-500">Mobile Repair Management</div>
                  </div>
                </div>
                <div className="h-6 w-px bg-[#1E3356] [.owner-light_&]:bg-slate-200" />
                <div className="flex items-center gap-2">
                  <Box className="h-5 w-5 text-[#3B82F6]" />
                  <span className="text-base font-bold text-white [.owner-light_&]:text-slate-900">Product Details</span>
                </div>
              </div>
              <button
                onClick={() => setViewProduct(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E3356] bg-[#11203D] text-slate-300 hover:text-white [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-slate-100 [.owner-light_&]:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-white [.owner-light_&]:text-slate-900">{viewProduct.name}</h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${viewProduct.stock === 0
                    ? "bg-rose-500/20 text-rose-400"
                    : viewProduct.stock < viewProduct.minStock
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-emerald-500 text-white"
                    }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {viewProduct.stock === 0 ? "Out of Stock" : viewProduct.stock < viewProduct.minStock ? "Low Stock" : "In Stock"}
                </span>
              </div>

              {/* SKU & Barcode */}
              <div className="flex flex-wrap gap-3 text-xs">
                <div className="flex items-center gap-2 rounded-lg border border-[#1E3356] bg-[#11203D] px-3 py-1.5 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-slate-50">
                  <span className="text-slate-400">SKU:</span>
                  <span className="font-mono font-semibold text-white [.owner-light_&]:text-slate-900">{viewProduct.sku}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(viewProduct.sku);
                      toast.success("SKU copied");
                    }}
                    className="text-[#3B82F6] hover:text-blue-400"
                    title="Copy SKU"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-[#1E3356] bg-[#11203D] px-3 py-1.5 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-slate-50">
                  <span className="text-slate-400">Barcode:</span>
                  <span className="font-mono font-semibold text-white [.owner-light_&]:text-slate-900">{viewProduct.barcode}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(viewProduct.barcode);
                      toast.success("Barcode copied");
                    }}
                    className="text-[#3B82F6] hover:text-blue-400"
                    title="Copy Barcode"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* First Row: Category, Supplier, Warranty */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 backdrop-blur-md p-3 [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white/70">
                  <Layers className="h-5 w-5 shrink-0 text-[#3B82F6]" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-400">Category</div>
                    <div className="truncate text-xs font-bold text-white [.owner-light_&]:text-slate-900">{viewProduct.category}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 backdrop-blur-md p-3 [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white/70">
                  <Users className="h-5 w-5 shrink-0 text-[#3B82F6]" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-400">Supplier</div>
                    <div className="truncate text-xs font-bold text-white [.owner-light_&]:text-slate-900">{viewProduct.supplier}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 backdrop-blur-md p-3 [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white/70">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#3B82F6]" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-400">Warranty</div>
                    <div className="truncate text-xs font-bold text-white [.owner-light_&]:text-slate-900">{viewProduct.warranty}</div>
                  </div>
                </div>
              </div>

              {/* Second Row: Stock Quantity + Min. Stock, Purchase Price, Selling Price */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 backdrop-blur-md p-2.5 [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white/70">
                  <Box className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                  <div className="flex flex-1 items-center justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-400 whitespace-nowrap">Stock Qty</div>
                      <div
                        className={`text-xs font-bold whitespace-nowrap ${viewProduct.stock < viewProduct.minStock ? "text-amber-400" : "text-white [.owner-light_&]:text-slate-900"
                          }`}
                      >
                        {viewProduct.stock} Units
                      </div>
                    </div>
                    <div className="border-l border-white/10 pl-2.5 [.owner-light_&]:border-slate-200">
                      <div className="text-[10px] text-slate-400 whitespace-nowrap">Min. Stock</div>
                      <div className="flex items-center gap-1 text-xs font-bold text-amber-400 whitespace-nowrap">
                        {viewProduct.stock < viewProduct.minStock && <AlertTriangle className="h-3 w-3 shrink-0" />}
                        {viewProduct.minStock} Units
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 backdrop-blur-md p-2.5 [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white/70">
                    <ShoppingBag className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-400 truncate">Purchase</div>
                      <div className="text-xs font-bold text-white truncate [.owner-light_&]:text-slate-900">
                        {formatINR(viewProduct.purchasePrice)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 backdrop-blur-md p-2.5 [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white/70">
                    <Tag className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-400 truncate">Selling</div>
                      <div className="text-xs font-bold text-emerald-400 truncate">{formatINR(viewProduct.sellingPrice)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer: 5 Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1E3356] bg-[#091224] px-6 py-3.5 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-slate-50">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setTab("history");
                    setViewProduct(null);
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-[#1E3356] bg-[#11203D] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-[#192D54] [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700"
                >
                  <History className="h-3.5 w-3.5 text-[#3B82F6]" /> View Stock History
                </button>
                <button
                  onClick={() => {
                    toast.info(`Editing ${viewProduct.name}`);
                    setShowAdd(true);
                    setViewProduct(null);
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-[#1E3356] bg-[#11203D] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-[#192D54] [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700"
                >
                  <Edit className="h-3.5 w-3.5 text-[#3B82F6]" /> Edit Product
                </button>
                <button
                  onClick={() => {
                    setViewProduct(null);
                    navigate("/purchases");
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-[#1E3356] bg-[#11203D] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-[#192D54] [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700"
                >
                  <Store className="h-3.5 w-3.5 text-[#3B82F6]" /> View Supplier
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAdjustId(viewProduct.id);
                    setViewProduct(null);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1752C9]"
                >
                  <Box className="h-3.5 w-3.5" /> Adjust Stock
                </button>
                <button
                  onClick={() => setViewProduct(null)}
                  className="rounded-lg border border-[#1E3356] bg-[#11203D] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-[#192D54] [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expanded Image Preview */}
      {expandedImg && viewProduct && (
        <div
          onClick={() => setExpandedImg(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-6"
        >
          <div className="relative flex h-96 w-96 items-center justify-center rounded-2xl border border-[#1D63ED]/40 bg-[#0B162C]">
            <Package className="h-40 w-40 text-blue-300" />
            <button
              onClick={() => setExpandedImg(false)}
              className="absolute right-3 top-3 rounded-lg bg-black/50 p-1.5 text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-lg border border-[#334155] bg-[#1E293B] p-5 space-y-3 text-xs">
            <h2 className="text-base font-semibold text-white">Add Product</h2>
            <input placeholder="Product Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="SKU *" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })} className="rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white">
                <option value="Spare Parts">Spare Parts</option>
                <option value="Accessories">Accessories</option>
                <option value="Mobile Phones">Mobile Phones</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" placeholder="Purchase ₹" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
              <input type="number" placeholder="Selling ₹" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
              <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded border border-[#334155] px-3 py-1.5 text-[#CBD5E1]">Cancel</button>
              <button type="submit" className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]">Save Product</button>
            </div>
          </form>
        </div>
      )}

      {adjustId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleAdjust} className="w-full max-w-sm rounded-lg border border-[#334155] bg-[#1E293B] p-5 space-y-3 text-xs">
            <h2 className="text-base font-semibold text-white">Adjust Stock</h2>
            <input type="number" value={adjustDelta} onChange={(e) => setAdjustDelta(e.target.value)} placeholder="Delta (e.g. 5 or -2)" className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            <input value={adjustReason} onChange={(e) => setAdjustReason(e.target.value)} placeholder="Reason" className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAdjustId(null)} className="rounded border border-[#334155] px-3 py-1.5 text-[#CBD5E1]">Cancel</button>
              <button type="submit" className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]">Apply</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
