import { useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, useOwnerStore } from "../store";

export function OwnerPurchases() {
  const store = useOwnerStore();
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") || "suppliers");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">Purchase & Suppliers</h1>
        <p className="text-xs text-[#94A3B8]">Manage suppliers, purchase orders, GST details, and pending supplier payments</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "suppliers", label: "All Suppliers" },
          { key: "orders", label: "Purchase Orders" },
          { key: "payments", label: "Pending Payments" },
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

      {tab === "suppliers" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
                <th className="p-3">Supplier</th>
                <th className="p-3">GSTIN</th>
                <th className="p-3 text-right">Total Purchases</th>
                <th className="p-3 text-right">Total Paid</th>
                <th className="p-3 text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.suppliers.map((s) => (
                <tr key={s.id} className="hover:bg-[#1E293B]">
                  <td className="p-3">
                    <div className="font-medium text-white">{s.name}</div>
                    <div className="text-[11px] text-[#94A3B8]">{s.phone} • {s.address}</div>
                  </td>
                  <td className="p-3 font-mono text-[#CBD5E1]">{s.gstNumber}</td>
                  <td className="p-3 text-right text-white">{formatINR(s.totalPurchases)}</td>
                  <td className="p-3 text-right text-emerald-400">{formatINR(s.totalPaid)}</td>
                  <td className={`p-3 text-right font-semibold ${s.outstandingBalance > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                    {formatINR(s.outstandingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
                <th className="p-3">PO #</th>
                <th className="p-3">Supplier</th>
                <th className="p-3">Items</th>
                <th className="p-3">Date</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.purchaseOrders.map((po) => (
                <tr key={po.id} className="hover:bg-[#1E293B]">
                  <td className="p-3 font-semibold text-[#3B82F6]">{po.id}</td>
                  <td className="p-3 text-white">{po.supplierName}</td>
                  <td className="p-3 text-[#CBD5E1]">{po.items.map((i) => `${i.qty}x ${i.productName}`).join(", ")}</td>
                  <td className="p-3 text-[#94A3B8]">{po.date}</td>
                  <td className="p-3 text-right text-white font-medium">{formatINR(po.totalAmount)}</td>
                  <td className="p-3">
                    <span className="rounded bg-[#1E293B] border border-[#334155] px-2 py-0.5 text-[11px] text-white">{po.status}</span>
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => toast.success(`Marked ${po.id} as received`)} className="text-[#3B82F6] hover:underline">
                      Receive Stock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "payments" && (
        <div className="space-y-2">
          {store.suppliers
            .filter((s) => s.outstandingBalance > 0)
            .map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg border border-[#334155] bg-[#1E293B] p-4 text-xs">
                <div>
                  <div className="font-semibold text-white">{s.name}</div>
                  <div className="text-[#94A3B8]">{s.phone}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-amber-400 font-bold">{formatINR(s.outstandingBalance)} due</span>
                  <button
                    onClick={() => toast.success(`Payment recorded for ${s.name}`)}
                    className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]"
                  >
                    Record Payment
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
