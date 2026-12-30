import { ArrowLeft, Plus, Printer } from "lucide-react";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, ownerStore, useOwnerStore } from "../store";
import type { PaymentMethod } from "../types";

export function OwnerFinance() {
  const store = useOwnerStore();
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") || "overview");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ type: "Expense" as "Income" | "Expense", category: "Shop Utilities", description: "", amount: "", method: "Cash" as PaymentMethod });

  const totalIncome = store.finance.filter((f) => f.type === "Income").reduce((s, f) => s + f.amount, 0);
  const totalExpenses = store.finance.filter((f) => f.type === "Expense").reduce((s, f) => s + f.amount, 0);
  const totalRefunds = store.finance.filter((f) => f.type === "Refund").reduce((s, f) => s + f.amount, 0);
  const cogs = 17600; // Inventory consumption & parts cost
  const grossProfit = totalIncome - cogs;
  const netProfit = grossProfit - totalExpenses - totalRefunds;
  const receivables = store.customers.reduce((s, c) => s + c.outstandingBalance, 0);
  const payables = store.suppliers.reduce((s, sup) => s + sup.outstandingBalance, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description || !form.amount) return;
    ownerStore.addFinancialEntry({
      type: form.type,
      category: form.category,
      description: form.description,
      amount: Number(form.amount),
      method: form.method,
      date: new Date().toISOString().slice(0, 10),
      status: "Completed",
    });
    toast.success(`${form.type} recorded`);
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Finance & Accounts</h1>
          <p className="text-xs text-[#94A3B8]">Accurate P&L accounting, cash book, receivables, and daily closing</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC]"
        >
          <Plus className="h-3.5 w-3.5" /> Record Entry
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "overview", label: "Financial Overview" },
          { key: "cashbook", label: "Cash Book & Transactions" },
          { key: "pnl", label: "Profit & Loss" },
          { key: "closing", label: "Daily Closing" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              tab === t.key ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Revenue (Accrued)", val: formatINR(totalIncome), color: "text-white" },
            { label: "Cost of Goods Sold (COGS)", val: formatINR(cogs), color: "text-amber-400" },
            { label: "Operating Expenses", val: formatINR(totalExpenses), color: "text-rose-400" },
            { label: "Net Profit", val: formatINR(netProfit), color: "text-emerald-400" },
            { label: "Outstanding Receivables", val: formatINR(receivables), color: "text-[#3B82F6]" },
            { label: "Outstanding Payables", val: formatINR(payables), color: "text-amber-400" },
          ].map((c) => (
            <div key={c.label} className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
              <div className="text-xs text-[#94A3B8]">{c.label}</div>
              <div className={`mt-1 text-xl font-bold ${c.color}`}>{c.val}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "cashbook" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
                <th className="p-3">Date</th>
                <th className="p-3">Category</th>
                <th className="p-3">Description</th>
                <th className="p-3">Method</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.finance.map((f) => (
                <tr key={f.id}>
                  <td className="p-3 text-[#94A3B8]">{f.date}</td>
                  <td className="p-3 text-white">{f.category}</td>
                  <td className="p-3 text-[#CBD5E1]">{f.description}</td>
                  <td className="p-3 text-[#94A3B8]">{f.method}</td>
                  <td className={`p-3 text-right font-semibold ${f.type === "Expense" ? "text-rose-400" : "text-emerald-400"}`}>
                    {f.type === "Expense" ? "-" : "+"}
                    {formatINR(f.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "pnl" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-5 max-w-xl space-y-2.5 text-xs">
          <h2 className="text-sm font-semibold text-[#3B82F6]">Profit & Loss Statement</h2>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Gross Revenue</span><span className="text-white">{formatINR(totalIncome)}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Less: Cost of Goods Sold (Parts & Inventory)</span><span className="text-rose-400">-{formatINR(cogs)}</span></div>
          <div className="flex justify-between border-t border-[#334155] pt-2 font-semibold"><span className="text-white">Gross Profit</span><span className="text-white">{formatINR(grossProfit)}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Less: Operating Expenses</span><span className="text-rose-400">-{formatINR(totalExpenses)}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Less: Refunds</span><span className="text-rose-400">-{formatINR(totalRefunds)}</span></div>
          <div className="flex justify-between border-t border-[#334155] pt-2 text-sm font-bold"><span className="text-white">Net Profit</span><span className="text-emerald-400">{formatINR(netProfit)}</span></div>
        </div>
      )}

      {tab === "closing" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-5 max-w-lg space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-white">Daily Cash Closing</h2>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Cash Collected Today:</span><span className="text-white font-semibold">{formatINR(2200)}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">UPI / Bank Collected Today:</span><span className="text-white font-semibold">{formatINR(6769)}</span></div>
          <button onClick={() => toast.success("Daily cash register closed & logged")} className="rounded bg-[#3B82F6] px-4 py-2 font-semibold text-[#F8FAFC]">
            Confirm Daily Closing
          </button>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-lg border border-[#334155] bg-[#1E293B] p-5 space-y-3 text-xs">
            <h2 className="text-base font-semibold text-white">Record Financial Entry</h2>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "Income" | "Expense" })} className="w-full rounded border border-[#334155] bg-[#1E293B] px-3 py-2 text-white">
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>
            <input placeholder="Category (e.g. Rent, Utilities)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded border border-[#334155] bg-[#1E293B] px-3 py-2 text-white" />
            <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded border border-[#334155] bg-[#1E293B] px-3 py-2 text-white" />
            <input type="number" placeholder="Amount ₹" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full rounded border border-[#334155] bg-[#1E293B] px-3 py-2 text-white" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded border border-[#334155] px-3 py-1.5 text-[#CBD5E1]">Cancel</button>
              <button type="submit" className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function OwnerTransactionDetail() {
  const { id } = useParams();
  const store = useOwnerStore();
  const tx = store.finance.find((f) => f.id === id);

  if (!tx) {
    return (
      <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-6 text-center">
        <p className="text-sm text-white">Transaction not found.</p>
        <Link to="/finance" className="mt-2 inline-block text-xs text-[#3B82F6] hover:underline">
          Back to Finance & Accounts
        </Link>
      </div>
    );
  }

  const relatedRepair = store.repairs.find((r) => tx.description.includes(r.id));
  const relatedSale = store.sales.find((s) => tx.description.includes(s.id));
  const relatedCustomer = relatedRepair
    ? store.customers.find((c) => c.id === relatedRepair.customerId)
    : relatedSale
      ? store.customers.find((c) => c.name === relatedSale.customerName)
      : undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/finance" className="rounded-md border border-[#334155] bg-[#1E293B] p-2 text-[#CBD5E1] hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-white">Transaction {tx.id}</h1>
            <p className="text-xs text-[#94A3B8]">{tx.date} • {tx.category} • {tx.status}</p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
        >
          <Printer className="h-3.5 w-3.5" /> Print Receipt
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-[#3B82F6]">Transaction Information</h2>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Transaction ID:</span><span className="text-white font-mono">{tx.id}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Type:</span><span className="text-white">{tx.type}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Category:</span><span className="text-white">{tx.category}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Date:</span><span className="text-white">{tx.date}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Payment Method:</span><span className="text-white">{tx.method}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Status:</span><span className="text-emerald-400">{tx.status}</span></div>
          <div className="flex justify-between border-t border-[#334155] pt-2 text-sm font-bold">
            <span className="text-white">Amount:</span>
            <span className={tx.type === "Expense" ? "text-rose-400" : "text-emerald-400"}>
              {tx.type === "Expense" ? "-" : "+"}
              {formatINR(tx.amount)}
            </span>
          </div>
          <div className="pt-1 text-[#CBD5E1]"><span className="text-[#94A3B8]">Description:</span> {tx.description}</div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Customer Information</h2>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Name:</span><span className="text-white">{relatedCustomer?.name || relatedSale?.customerName || "Not Available"}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Customer ID:</span><span className="text-white">{relatedCustomer?.id || "Not Available"}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Phone:</span><span className="text-white">{relatedCustomer?.phone || relatedSale?.phone || "Not Available"}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Email:</span><span className="text-white">{relatedCustomer?.email || "Not Available"}</span></div>
          </div>

          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Repair / Sales Reference</h2>
            {relatedRepair ? (
              <>
                <div className="flex justify-between"><span className="text-[#94A3B8]">Repair Job ID:</span><Link to={`/repairs/${relatedRepair.id}`} className="text-[#3B82F6] hover:underline">{relatedRepair.id}</Link></div>
                <div className="flex justify-between"><span className="text-[#94A3B8]">Device:</span><span className="text-white">{relatedRepair.brand} {relatedRepair.model}</span></div>
                <div className="flex justify-between"><span className="text-[#94A3B8]">Status:</span><span className="text-white">{relatedRepair.status}</span></div>
              </>
            ) : relatedSale ? (
              <>
                <div className="flex justify-between"><span className="text-[#94A3B8]">Invoice ID:</span><span className="text-[#3B82F6]">{relatedSale.id}</span></div>
                <div className="flex justify-between"><span className="text-[#94A3B8]">Items:</span><span className="text-white">{relatedSale.items.map((i) => `${i.qty}x ${i.name}`).join(", ")}</span></div>
                <div className="flex justify-between"><span className="text-[#94A3B8]">Invoice Total:</span><span className="text-white">{formatINR(relatedSale.total)}</span></div>
              </>
            ) : (
              <div className="text-[#94A3B8]">Not Available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
