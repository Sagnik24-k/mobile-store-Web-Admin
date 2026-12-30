import { useState } from "react";
import { useOwnerStore } from "../store";

export function OwnerWarranties() {
  const store = useOwnerStore();
  const [tab, setTab] = useState<"All" | "Active" | "Expired" | "Claimed">("All");

  const filtered = store.warranties.filter((w) => tab === "All" || w.status === tab);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">Warranty Management</h1>
        <p className="text-xs text-[#94A3B8]">Track active repair warranties, expiry dates, and warranty claims</p>
      </div>

      <div className="flex gap-2">
        {(["All", "Active", "Expired", "Claimed"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              tab === t ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
            }`}
          >
            {t} Warranties
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
              <th className="p-3">Warranty ID</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Device</th>
              <th className="p-3">Original Job</th>
              <th className="p-3">Start Date</th>
              <th className="p-3">Expiry Date</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#334155]">
            {filtered.map((w) => (
              <tr key={w.id} className="hover:bg-[#1E293B]">
                <td className="p-3 font-semibold text-[#3B82F6]">{w.id}</td>
                <td className="p-3 text-white">{w.customerName}</td>
                <td className="p-3 text-[#CBD5E1]">{w.device}</td>
                <td className="p-3 text-[#94A3B8]">{w.originalJobId}</td>
                <td className="p-3 text-[#94A3B8]">{w.startDate}</td>
                <td className="p-3 text-white">{w.expiryDate}</td>
                <td className="p-3">
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                      w.status === "Active" ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-500/20 text-zinc-400"
                    }`}
                  >
                    {w.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
