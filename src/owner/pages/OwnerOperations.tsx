import { Check, CheckCheck, Download, Shield, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatINR, ownerStore, useOwnerStore } from "../store";

export function OwnerMarketing() {
  const [couponCode, setCouponCode] = useState("SUMITVIP15");
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">Marketing & Customer Loyalty</h1>
        <p className="text-xs text-[#94A3B8]">Loyalty points, VIP memberships, discount coupons, and WhatsApp/SMS settings</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-[#3B82F6]">Loyalty Points Program</h2>
          <p className="text-[#CBD5E1]">Customers earn 2 points per ₹100 spent on repairs and accessories.</p>
          <div className="text-white font-semibold">Active VIP Members: 14</div>
        </div>
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-[#3B82F6]">Discount Coupons</h2>
          <div className="flex gap-2">
            <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="flex-1 rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-white" />
            <button onClick={() => toast.success(`Coupon ${couponCode} activated`)} className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]">
              Create
            </button>
          </div>
        </div>
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-[#3B82F6]">WhatsApp & SMS Gateway</h2>
          <p className="text-[#94A3B8]">Configure external messaging credentials in Settings when ready.</p>
          <button onClick={() => toast.info("WhatsApp integration requires API credentials in .env")} className="rounded border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-white">
            Test Connection
          </button>
        </div>
      </div>
    </div>
  );
}

export function OwnerNotifications() {
  const store = useOwnerStore();
  const [cat, setCat] = useState("All");
  const cats = ["All", "Repair", "Payment", "Inventory", "Employee", "Warranty", "Approval"];
  const filtered = store.notifications.filter((n) => cat === "All" || n.category === cat);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Notifications</h1>
          <p className="text-xs text-[#94A3B8]">Operational alerts across repairs, payments, inventory, and approvals</p>
        </div>
        <button
          onClick={() => ownerStore.markAllNotificationsRead()}
          className="flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs text-[#3B82F6]"
        >
          <CheckCheck className="h-3.5 w-3.5" /> Mark all read
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              cat === c ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((n) => (
          <div
            key={n.id}
            onClick={() => ownerStore.markNotificationRead(n.id)}
            className={`cursor-pointer rounded-lg border p-3.5 text-xs flex items-start justify-between ${
              n.read ? "border-[#334155] bg-[#1E293B]" : "border-[#3B82F6]/50 bg-[#1E293B]"
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#111827] px-2 py-0.5 text-[10px] text-[#3B82F6]">{n.category}</span>
                <span className="font-semibold text-white">{n.title}</span>
              </div>
              <p className="mt-1 text-[#CBD5E1]">{n.message}</p>
            </div>
            <span className="text-[11px] text-[#94A3B8] shrink-0">{n.timestamp}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OwnerApprovals() {
  const store = useOwnerStore();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">Approval Center</h1>
        <p className="text-xs text-[#94A3B8]">Review and decide on high-value discounts, refunds, stock adjustments, and expenses</p>
      </div>

      <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
              <th className="p-3">Request ID</th>
              <th className="p-3">Requested By</th>
              <th className="p-3">Type</th>
              <th className="p-3">Reason</th>
              <th className="p-3 text-right">Amount / Qty</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#334155]">
            {store.approvals.map((a) => (
              <tr key={a.id} className="hover:bg-[#1E293B]">
                <td className="p-3 font-semibold text-[#3B82F6]">{a.id}</td>
                <td className="p-3 text-white">{a.requestedBy}</td>
                <td className="p-3 text-[#CBD5E1]">{a.type}</td>
                <td className="p-3 text-[#CBD5E1]">{a.reason}</td>
                <td className="p-3 text-right text-white font-medium">
                  {a.type === "Stock Adjustment" ? `${a.amount} unit` : formatINR(a.amount)}
                </td>
                <td className="p-3">
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                      a.status === "Approved"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : a.status === "Rejected"
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-amber-500/20 text-amber-400"
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  {a.status === "Pending" ? (
                    <div className="inline-flex gap-1.5">
                      <button
                        onClick={() => {
                          ownerStore.decideApproval(a.id, "Approved");
                          toast.success(`${a.id} approved & logged`);
                        }}
                        className="rounded bg-emerald-600 px-2 py-1 text-white hover:bg-emerald-500"
                        title="Approve"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          ownerStore.decideApproval(a.id, "Rejected");
                          toast.info(`${a.id} rejected & logged`);
                        }}
                        className="rounded bg-rose-600 px-2 py-1 text-white hover:bg-rose-500"
                        title="Reject"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[#94A3B8]">Decided</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OwnerAuditLogs() {
  const store = useOwnerStore();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Immutable Activity Logs</h1>
          <p className="text-xs text-[#94A3B8]">Append-only audit trail of logins, repairs, payments, inventory, and approvals</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-2.5 py-1 text-[11px] text-[#3B82F6]">
          <Shield className="h-3.5 w-3.5" /> Read-Only Audit
        </span>
      </div>

      <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
              <th className="p-3">Timestamp</th>
              <th className="p-3">User</th>
              <th className="p-3">Action</th>
              <th className="p-3">Module</th>
              <th className="p-3">Description</th>
              <th className="p-3">Record</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#334155]">
            {store.auditLogs.map((l) => (
              <tr key={l.id} className="hover:bg-[#1E293B]">
                <td className="p-3 font-mono text-[#94A3B8]">{l.timestamp}</td>
                <td className="p-3 text-white font-medium">{l.user}</td>
                <td className="p-3 text-[#3B82F6]">{l.action}</td>
                <td className="p-3 text-[#CBD5E1]">{l.module}</td>
                <td className="p-3 text-[#CBD5E1]">{l.description}</td>
                <td className="p-3 font-mono text-[#94A3B8]">{l.relatedRecord}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OwnerSettings() {
  const [tab, setTab] = useState("general");
  const [shopName, setShopName] = useState("SUMIT MOBILE");
  const [phone, setPhone] = useState("+91 98100 00001");
  const [gstRate, setGstRate] = useState("18");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">Settings</h1>
        <p className="text-xs text-[#94A3B8]">General shop profile, business rules, security, and database backup</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "general", label: "General Settings" },
          { key: "business", label: "Business & Tax" },
          { key: "security", label: "Security & 2FA" },
          { key: "backup", label: "Backup & Export" },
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

      {tab === "general" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-5 max-w-lg space-y-3 text-xs">
          <div>
            <label className="text-[#94A3B8]">Shop Name</label>
            <input value={shopName} onChange={(e) => setShopName(e.target.value)} className="mt-1 w-full rounded border border-[#334155] bg-[#1E293B] px-3 py-2 text-white" />
          </div>
          <div>
            <label className="text-[#94A3B8]">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded border border-[#334155] bg-[#1E293B] px-3 py-2 text-white" />
          </div>
          <button onClick={() => toast.success("General settings saved")} className="rounded bg-[#3B82F6] px-4 py-2 font-semibold text-[#F8FAFC]">
            Save Changes
          </button>
        </div>
      )}

      {tab === "business" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-5 max-w-lg space-y-3 text-xs">
          <div>
            <label className="text-[#94A3B8]">Default GST Rate (%)</label>
            <input value={gstRate} onChange={(e) => setGstRate(e.target.value)} className="mt-1 w-full rounded border border-[#334155] bg-[#1E293B] px-3 py-2 text-white" />
          </div>
          <button onClick={() => toast.success("Business & tax rules updated")} className="rounded bg-[#3B82F6] px-4 py-2 font-semibold text-[#F8FAFC]">
            Save Rules
          </button>
        </div>
      )}

      {tab === "security" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-5 max-w-lg space-y-3 text-xs">
          <div className="text-white font-semibold">Two-Factor Authentication (2FA)</div>
          <p className="text-[#94A3B8]">Protect Owner Admin access with 2FA and active session monitoring.</p>
          <button onClick={() => toast.success("2FA preference updated")} className="rounded bg-[#3B82F6] px-4 py-2 font-semibold text-[#F8FAFC]">
            Enable 2FA
          </button>
        </div>
      )}

      {tab === "backup" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-5 max-w-lg space-y-3 text-xs">
          <div className="text-white font-semibold">Database Backup & Export</div>
          <p className="text-[#94A3B8]">Download a full JSON snapshot of your shop data.</p>
          <button onClick={() => toast.success("Backup snapshot generated")} className="inline-flex items-center gap-1.5 rounded bg-[#3B82F6] px-4 py-2 font-semibold text-[#F8FAFC]">
            <Download className="h-3.5 w-3.5" /> Download Backup
          </button>
        </div>
      )}
    </div>
  );
}
