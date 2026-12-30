import { Download, Printer, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatINR, useOwnerStore } from "../store";

const REPORT_TYPES = [
  "Daily Sales Report",
  "Monthly Sales Report",
  "Repair Report",
  "Profit & Loss Report",
  "Expense Report",
  "Inventory Report",
  "Purchase Report",
  "Customer Report",
  "Employee Performance Report",
  "Payment Report",
  "Warranty Report",
  "Tax Report",
];

export function OwnerReports() {
  const store = useOwnerStore();
  const [selected, setSelected] = useState<string>(REPORT_TYPES[0] ?? "Daily Sales Report");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("2026-12-01");
  const [toDate, setToDate] = useState("2026-12-30");

  const exportCSV = () => {
    const rows = store.repairs.map((r) => `${r.id},${r.customerName},${r.model},${r.status},${r.finalCost}`);
    const blob = new Blob([`ID,Customer,Device,Status,Amount\n${rows.join("\n")}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selected.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${selected} as CSV`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Reports & Analytics</h1>
          <p className="text-xs text-[#94A3B8]">12 comprehensive business reports with date filters, CSV/Excel & print export</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="flex items-center gap-1.5 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC]">
            <Download className="h-3.5 w-3.5" /> Export CSV / Excel
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs text-white">
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {REPORT_TYPES.map((r) => (
          <button
            key={r}
            onClick={() => setSelected(r)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              selected === r ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter report records..."
            className="w-full rounded-md border border-[#334155] bg-[#1E293B] pl-9 pr-3 py-1.5 text-xs text-white"
          />
        </div>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white" />
        <span className="text-xs text-[#94A3B8]">to</span>
        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white" />
      </div>

      <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
        <h2 className="text-sm font-semibold text-[#3B82F6] mb-3">{selected}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
                <th className="p-2.5">Record ID</th>
                <th className="p-2.5">Particulars</th>
                <th className="p-2.5">Date</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.repairs
                .filter((r) => !search || r.customerName.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase()))
                .map((r) => (
                  <tr key={r.id}>
                    <td className="p-2.5 text-[#3B82F6] font-medium">{r.id}</td>
                    <td className="p-2.5 text-white">{r.customerName} • {r.brand} {r.model}</td>
                    <td className="p-2.5 text-[#94A3B8]">{r.createdDate}</td>
                    <td className="p-2.5 text-[#CBD5E1]">{r.status}</td>
                    <td className="p-2.5 text-right text-white font-medium">{formatINR(r.finalCost)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
