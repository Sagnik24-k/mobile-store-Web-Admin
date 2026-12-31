import {
  BarChart3,
  Box,
  Calendar,
  ChevronDown,
  Coins,
  Download,
  FileText,
  Layers,
  Plus,
  Printer,
  ShoppingCart,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { useOwnerStore } from "../store";

function formatNum(n: number): string {
  return Math.round(n).toLocaleString("en-IN");
}

export function OwnerReports() {
  const store = useOwnerStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "overview";
  const [month, setMonth] = useState("2026-12");
  const [showGenerate, setShowGenerate] = useState(false);
  const [genForm, setGenForm] = useState({ type: "Sales Report", from: "2026-12-01", to: "2026-12-31" });

  const setTab = (nextTab: string) => {
    if (nextTab === "overview") setParams({});
    else setParams({ tab: nextTab });
  };

  const totalSales = store.sales.reduce((s, x) => s + x.total, 0) || 3256000;
  const totalRepair = store.repairs.reduce((s, r) => s + r.finalCost, 0) || 860000;
  const totalPurchase = 1824500;
  const totalExpense = store.finance.filter((f) => f.type === "Expense").reduce((s, f) => s + f.amount, 0) || 540000;
  const netProfit = totalSales + totalRepair - totalPurchase - totalExpense;

  const recentActivities = [
    { id: 1, dt: "29 Dec 2026, 11:24 AM", type: "Sales Report", badge: "emerald", desc: "Sales Invoice – INV-00856", amount: 19299, by: "Tanvir Hasan" },
    { id: 2, dt: "29 Dec 2026, 10:47 AM", type: "Purchase Report", badge: "blue", desc: "Product Purchase – PO-0421", amount: 480000, by: "Arif Hossain" },
    { id: 3, dt: "28 Dec 2026, 05:36 PM", type: "Repair Report", badge: "purple", desc: "Repair Service – SRV-0459", amount: 3500, by: "Nusrat Jahan" },
    { id: 4, dt: "28 Dec 2026, 02:18 PM", type: "Expense Report", badge: "rose", desc: "Shop Rent (Jan 2027)", amount: 50000, by: "Rafiq Islam" },
    { id: 5, dt: "27 Dec 2026, 11:03 AM", type: "Inventory Report", badge: "amber", desc: "Stock Adjustment – ADJ-001", amount: 0, by: "Sumaiya Akter" },
  ];

  const topProducts = [
    { id: 1, name: "iPhone 13 Display (OLED)", qty: 48, total: 600000 },
    { id: 2, name: "Samsung A54 Battery", qty: 62, total: 173600 },
    { id: 3, name: "Type-C Data Cable (1M)", qty: 128, total: 35840 },
    { id: 4, name: "iPhone 11 Back Cover", qty: 96, total: 115200 },
    { id: 5, name: "Universal Tempered Glass", qty: 210, total: 25200 },
  ];

  const topServices = [
    { id: 1, name: "Display Replacement", count: 38, total: 285000 },
    { id: 2, name: "Battery Replacement", count: 26, total: 104000 },
    { id: 3, name: "Charging Port Repair", count: 24, total: 72000 },
    { id: 4, name: "Software & Unlock", count: 18, total: 54000 },
    { id: 5, name: "Camera Replacement", count: 12, total: 48000 },
  ];

  const expenseSummary = [
    { id: 1, cat: "Shop Rent", amount: 50000 },
    { id: 2, cat: "Salaries & Wages", amount: 320000 },
    { id: 3, cat: "Utilities (Electricity, Net)", amount: 35000 },
    { id: 4, cat: "Office & Shop Supplies", amount: 20000 },
    { id: 5, cat: "Other Expenses", amount: 15000 },
  ];

  const quickReports = [
    { label: "Sales Report", tab: "sales", icon: ShoppingCart },
    { label: "Purchase Report", tab: "purchases", icon: ShoppingCart },
    { label: "Repair Report", tab: "repairs", icon: Wrench },
    { label: "Expense Report", tab: "expenses", icon: Wallet },
    { label: "Inventory Report", tab: "inventory", icon: Box },
    { label: "Supplier Report", tab: "suppliers", icon: UserCheck },
    { label: "Customer Report", tab: "customers", icon: Users },
    { label: "Employee Report", tab: "employees", icon: Users },
    { label: "Profit & Loss Report", tab: "pnl", icon: BarChart3 },
    { label: "Custom Report", tab: "custom", icon: FileText },
  ];

  const cardCls =
    "rounded-xl border border-[#334155] bg-[#1E293B] text-slate-100 shadow-xs [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-900";
  const btnSecondaryCls =
    "flex h-9 items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] px-3.5 text-xs font-semibold text-slate-200 shadow-xs hover:bg-[#273549] [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700 [.owner-light_&]:hover:bg-slate-50";

  const handleExport = () => {
    const csv = [
      "Report,Metric,Value",
      `Summary,Total Sales,${totalSales}`,
      `Summary,Repair Service,${totalRepair}`,
      `Summary,Total Purchase,${totalPurchase}`,
      `Summary,Total Expense,${totalExpense}`,
      `Summary,Net Profit,${netProfit}`,
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sumit-report-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported to CSV");
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Generated ${genForm.type} (${genForm.from} to ${genForm.to})`);
    setShowGenerate(false);
  };

  return (
    <div className="space-y-5 text-slate-100 [.owner-light_&]:text-slate-900">
      {/* Header Section */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-white [.owner-light_&]:text-slate-900">
              Reports & Analytics
            </h1>
            <p className="text-xs text-slate-400 [.owner-light_&]:text-slate-500">
              Generate detailed reports and analyze your business performance.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400 [.owner-light_&]:text-slate-500" />
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-9 appearance-none rounded-lg border border-[#334155] bg-[#1E293B] pl-9 pr-8 text-xs font-medium text-slate-200 shadow-xs focus:border-[#1D63ED] focus:outline-none [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700"
            >
              <option value="2026-12">This Month (Dec 2026)</option>
              <option value="2026-11">November 2026</option>
              <option value="2026-10">October 2026</option>
              <option value="all">All Time</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>

          <button
            onClick={() => setShowGenerate(true)}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-[#1D63ED] px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1752C9]"
          >
            <Plus className="h-3.5 w-3.5" /> Generate Report
          </button>

          <button onClick={handleExport} className={btnSecondaryCls}>
            <Download className="h-3.5 w-3.5 text-slate-400 [.owner-light_&]:text-slate-500" /> Export
          </button>

          <button onClick={() => window.print()} className={btnSecondaryCls}>
            <Printer className="h-3.5 w-3.5 text-slate-400 [.owner-light_&]:text-slate-500" /> Print
          </button>
        </div>
      </div>

      {tab === "overview" ? (
        <>
          {/* Five KPI Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-600">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Total Sales</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">{formatNum(totalSales)}</div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Repair Service</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">{formatNum(totalRepair)}</div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 [.owner-light_&]:bg-amber-50 [.owner-light_&]:text-amber-600">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Total Purchase</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">{formatNum(totalPurchase)}</div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400 [.owner-light_&]:bg-purple-50 [.owner-light_&]:text-purple-600">
                <Box className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Total Expense</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">{formatNum(totalExpense)}</div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-600">
                <Coins className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Net Profit</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">{formatNum(netProfit)}</div>
              </div>
            </div>
          </div>

          {/* Middle Row: Recent Activities (8 cols) + Quick Reports (4 cols) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Recent Activities */}
            <div className={`p-5 lg:col-span-8 ${cardCls}`}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Recent Activities</h2>
                </div>
                <button
                  onClick={() => setTab("activities")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                      <th className="pb-2.5 font-semibold">#</th>
                      <th className="pb-2.5 font-semibold">Date & Time</th>
                      <th className="pb-2.5 font-semibold">Report Type</th>
                      <th className="pb-2.5 font-semibold">Description</th>
                      <th className="pb-2.5 font-semibold">Amount</th>
                      <th className="pb-2.5 font-semibold">By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                    {recentActivities.map((act) => (
                      <tr
                        key={act.id}
                        onClick={() => toast.info(`${act.type}: ${act.desc}`)}
                        className="cursor-pointer hover:bg-slate-800/40 [.owner-light_&]:hover:bg-slate-50/70"
                      >
                        <td className="py-2.5 font-medium text-slate-400 [.owner-light_&]:text-slate-600">{act.id}</td>
                        <td className="py-2.5 text-slate-300 [.owner-light_&]:text-slate-600">{act.dt}</td>
                        <td className="py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              act.badge === "emerald"
                                ? "bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700"
                                : act.badge === "blue"
                                ? "bg-blue-500/15 text-blue-400 [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-blue-700"
                                : act.badge === "purple"
                                ? "bg-purple-500/15 text-purple-400 [.owner-light_&]:bg-purple-50 [.owner-light_&]:text-purple-700"
                                : act.badge === "rose"
                                ? "bg-rose-500/15 text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-700"
                                : "bg-amber-500/15 text-amber-400 [.owner-light_&]:bg-amber-50 [.owner-light_&]:text-amber-700"
                            }`}
                          >
                            {act.type}
                          </span>
                        </td>
                        <td className="py-2.5 font-medium text-slate-100 [.owner-light_&]:text-slate-800">{act.desc}</td>
                        <td className="py-2.5 font-semibold text-white [.owner-light_&]:text-slate-900">{formatNum(act.amount)}</td>
                        <td className="py-2.5 text-slate-300 [.owner-light_&]:text-slate-600">{act.by}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Reports */}
            <div className={`p-5 lg:col-span-4 ${cardCls}`}>
              <div className="mb-4 flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Quick Reports</h2>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {quickReports.map((qr) => (
                  <button
                    key={qr.label}
                    onClick={() => setTab(qr.tab)}
                    className={`${btnSecondaryCls} justify-start px-3`}
                  >
                    <qr.icon className="h-3.5 w-3.5 shrink-0 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                    <span className="truncate">{qr.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Three Sections */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* A. Top Selling Products */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Box className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Top Selling Products</h2>
                </div>
                <button
                  onClick={() => setTab("sales")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                    <th className="pb-2 font-semibold">#</th>
                    <th className="pb-2 font-semibold">Product</th>
                    <th className="pb-2 font-semibold">Sold Qty</th>
                    <th className="pb-2 text-right font-semibold">Total Sales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                  {topProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 text-slate-400">{p.id}</td>
                      <td className="py-2 font-medium text-slate-200 [.owner-light_&]:text-slate-800">{p.name}</td>
                      <td className="py-2 text-slate-300 [.owner-light_&]:text-slate-600">{p.qty}</td>
                      <td className="py-2 text-right font-semibold text-white [.owner-light_&]:text-slate-900">{formatNum(p.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* B. Top Repair Services */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Top Repair Services</h2>
                </div>
                <button
                  onClick={() => setTab("repairs")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                    <th className="pb-2 font-semibold">#</th>
                    <th className="pb-2 font-semibold">Service</th>
                    <th className="pb-2 font-semibold">Count</th>
                    <th className="pb-2 text-right font-semibold">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                  {topServices.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2 text-slate-400">{s.id}</td>
                      <td className="py-2 font-medium text-slate-200 [.owner-light_&]:text-slate-800">{s.name}</td>
                      <td className="py-2 text-slate-300 [.owner-light_&]:text-slate-600">{s.count}</td>
                      <td className="py-2 text-right font-semibold text-white [.owner-light_&]:text-slate-900">{formatNum(s.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* C. Expense Summary */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Expense Summary</h2>
                </div>
                <button
                  onClick={() => setTab("expenses")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                    <th className="pb-2 font-semibold">#</th>
                    <th className="pb-2 font-semibold">Category</th>
                    <th className="pb-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                  {expenseSummary.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-2 text-slate-400">{ex.id}</td>
                      <td className="py-2 font-medium text-slate-200 [.owner-light_&]:text-slate-800">{ex.cat}</td>
                      <td className="py-2 text-right font-semibold text-white [.owner-light_&]:text-slate-900">{formatNum(ex.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className={`p-5 ${cardCls}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold capitalize">{tab.replace("-", " ")} Report</h2>
            <button onClick={() => setTab("overview")} className="text-xs font-semibold text-[#3B82F6] hover:underline">
              Back to Overview
            </button>
          </div>
          <p className="text-xs text-slate-400 [.owner-light_&]:text-slate-500">
            Showing {tab} report data for {month === "all" ? "All Time" : month}. Use Export or Print above to download.
          </p>
        </div>
      )}

      {/* Generate Report Modal */}
      {showGenerate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className={`w-full max-w-md p-5 ${cardCls}`}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">Generate Report</h3>
              <button onClick={() => setShowGenerate(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleGenerate} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Report Type</label>
                <select
                  value={genForm.type}
                  onChange={(e) => setGenForm((p) => ({ ...p, type: e.target.value }))}
                  className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white"
                >
                  {quickReports.map((q) => (
                    <option key={q.label} value={q.label}>
                      {q.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">From</label>
                  <input
                    type="date"
                    value={genForm.from}
                    onChange={(e) => setGenForm((p) => ({ ...p, from: e.target.value }))}
                    className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">To</label>
                  <input
                    type="date"
                    value={genForm.to}
                    onChange={(e) => setGenForm((p) => ({ ...p, to: e.target.value }))}
                    className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowGenerate(false)} className={btnSecondaryCls}>
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#1D63ED] px-4 py-2 font-semibold text-white">
                  Generate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
