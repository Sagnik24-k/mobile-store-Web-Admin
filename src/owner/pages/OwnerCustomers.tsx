import { ArrowLeft, Mail, MapPin, MessageSquare, Phone, Plus, Search, Smartphone, User, Wrench, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, ownerStore, useOwnerStore } from "../store";
import type { Customer, CustomerTier } from "../types";

export function OwnerCustomers() {
  const store = useOwnerStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [tier, setTier] = useState<string>(params.get("tier") || "All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", tier: "New" as CustomerTier, notes: "" });

  const filtered = store.customers.filter((c) => {
    const matchTier = tier === "All" || c.tier === tier;
    const q = search.toLowerCase();
    const matchSearch = !q || c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email.toLowerCase().includes(q) || c.id.toLowerCase().includes(q);
    return matchTier && matchSearch;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Name and phone are required");
      return;
    }
    ownerStore.addCustomer(form);
    toast.success(`Customer ${form.name} added`);
    setForm({ name: "", phone: "", email: "", address: "", tier: "New", notes: "" });
    setShowAdd(false);
  };

  const customerRepairs = selected ? store.repairs.filter((r) => r.customerId === selected.id || r.customerName === selected.name) : [];
  const customerInvoices = selected ? store.sales.filter((s) => s.customerName === selected.name || s.phone === selected.phone) : [];
  const uniqueDevices = Array.from(new Map(customerRepairs.map((r) => [r.imei || `${r.brand}-${r.model}`, r])).values());

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Customer Management</h1>
          <p className="text-xs text-[#94A3B8]">Profiles, lifetime value, repair history, and outstanding balances</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#2563EB] w-fit"
        >
          <Plus className="h-3.5 w-3.5" /> Add Customer
        </button>
      </div>

      {/* Tier Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", "New", "Regular", "VIP"].map((t) => (
          <button
            key={t}
            onClick={() => setTier(t)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              tier === t ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
            }`}
          >
            {t} Customers
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, ID, phone, email..."
          className="w-full rounded-md border border-[#334155] bg-[#1E293B] pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#94A3B8] focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      {/* Default Full-Width View vs Master-Detail 30/70 Layout */}
      {!selected ? (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                <th className="p-3 font-medium">Customer</th>
                <th className="p-3 font-medium">Tier</th>
                <th className="p-3 font-medium text-right">Repairs</th>
                <th className="p-3 font-medium text-right">Total Spent</th>
                <th className="p-3 font-medium text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {filtered.map((c) => (
                <tr key={c.id} onClick={() => setSelected(c)} className="cursor-pointer hover:bg-[#0F172A] transition-colors">
                  <td className="p-3">
                    <div className="font-medium text-white">{c.name}</div>
                    <div className="text-[11px] text-[#94A3B8]">{c.id} • {c.phone}</div>
                  </td>
                  <td className="p-3">
                    <span className="rounded bg-[#0F172A] border border-[#334155] px-2 py-0.5 text-[11px] text-[#3B82F6]">
                      {c.tier}
                    </span>
                  </td>
                  <td className="p-3 text-right text-white">{c.totalRepairs}</td>
                  <td className="p-3 text-right text-white font-medium">{formatINR(c.totalSpent)}</td>
                  <td className={`p-3 text-right font-medium ${c.outstandingBalance > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                    {formatINR(c.outstandingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT PANEL (30% -> 4 cols): Compact Customer List */}
          <div className="hidden lg:block lg:col-span-4 rounded-lg border border-[#334155] bg-[#1E293B] overflow-hidden">
            <div className="border-b border-[#334155] bg-[#0F172A] px-3 py-2 text-xs font-semibold text-[#94A3B8]">
              Customers ({filtered.length})
            </div>
            <div className="max-h-[640px] overflow-y-auto divide-y divide-[#334155]">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className={`w-full text-left p-3 flex items-center gap-2.5 hover:bg-[#0F172A] transition-colors ${
                    selected.id === c.id ? "bg-[#3B82F6]/15 border-l-2 border-[#3B82F6]" : ""
                  }`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F172A] border border-[#334155] text-xs font-semibold text-[#3B82F6]">
                    {c.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium text-white">{c.name}</div>
                    <div className="truncate text-[11px] text-[#94A3B8]">{c.id} • {c.phone}</div>
                  </div>
                  <span className="rounded bg-[#0F172A] px-1.5 py-0.5 text-[10px] text-[#3B82F6]">{c.tier}</span>
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT PANEL (70% -> 8 cols): Large Customer Details */}
          <div className="lg:col-span-8 space-y-4">
            {/* Profile Header */}
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelected(null)}
                    className="rounded-md border border-[#334155] bg-[#0F172A] p-2 text-[#CBD5E1] hover:text-white"
                    title="Back to Customer List"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F172A] border border-[#3B82F6]/40 text-[#3B82F6]">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-white">{selected.name}</h2>
                      <span className="rounded bg-[#3B82F6]/15 px-2 py-0.5 text-[10px] font-semibold text-[#3B82F6]">{selected.tier}</span>
                    </div>
                    <div className="text-xs text-[#94A3B8]">{selected.id} • Last Service: {selected.lastVisit}</div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Link to="/receive" className="flex items-center gap-1 rounded bg-[#3B82F6] px-2.5 py-1.5 font-semibold text-[#F8FAFC] hover:bg-[#2563EB]">
                    <Wrench className="h-3.5 w-3.5" /> New Repair
                  </Link>
                  <a href={`tel:${selected.phone}`} className="flex items-center gap-1 rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-[#CBD5E1] hover:text-white">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                  <button onClick={() => toast.info(`Message ready for ${selected.phone}`)} className="flex items-center gap-1 rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-[#CBD5E1] hover:text-white">
                    <MessageSquare className="h-3.5 w-3.5" /> Message
                  </button>
                  <button onClick={() => setSelected(null)} className="hidden lg:flex items-center gap-1 rounded border border-[#334155] bg-[#0F172A] px-2 py-1.5 text-[#94A3B8] hover:text-white" title="Close Profile">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Contact Info & Customer Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#3B82F6]">Contact Information</h3>
                <div className="flex items-center gap-2 text-white"><Phone className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.phone}</div>
                <div className="flex items-center gap-2 text-white"><Mail className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.email || "Not Available"}</div>
                <div className="flex items-center gap-2 text-white"><MapPin className="h-3.5 w-3.5 text-[#94A3B8]" /> {selected.address || "Not Available"}</div>
              </div>

              <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#3B82F6]">Customer Summary</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div><span className="text-[#94A3B8]">Total Devices:</span> <strong className="text-white">{uniqueDevices.length}</strong></div>
                  <div><span className="text-[#94A3B8]">Total Repairs:</span> <strong className="text-white">{customerRepairs.length}</strong></div>
                  <div><span className="text-[#94A3B8]">Total Invoices:</span> <strong className="text-white">{customerInvoices.length}</strong></div>
                  <div><span className="text-[#94A3B8]">Total Spent:</span> <strong className="text-emerald-400">{formatINR(selected.totalSpent)}</strong></div>
                  <div><span className="text-[#94A3B8]">Outstanding:</span> <strong className="text-amber-400">{formatINR(selected.outstandingBalance)}</strong></div>
                </div>
              </div>
            </div>

            {/* Registered Devices */}
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 text-xs">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-[#3B82F6] flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4" /> Registered Devices ({uniqueDevices.length})
                </h3>
                <Link to="/receive" className="text-[#3B82F6] hover:underline">+ Register Device</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#334155] text-[#94A3B8]">
                      <th className="py-2">Device</th>
                      <th className="py-2">IMEI / Serial</th>
                      <th className="py-2">Last Repair</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155]">
                    {uniqueDevices.length === 0 ? (
                      <tr><td colSpan={4} className="py-3 text-center text-[#94A3B8]">No registered devices.</td></tr>
                    ) : (
                      uniqueDevices.map((d) => (
                        <tr key={d.id} onClick={() => navigate(`/repairs/${d.id}`)} className="cursor-pointer hover:bg-[#0F172A]">
                          <td className="py-2 text-white font-medium">{d.brand} {d.model}</td>
                          <td className="py-2 font-mono text-[#CBD5E1]">{d.imei || d.serialNumber}</td>
                          <td className="py-2 text-[#94A3B8]">{d.createdDate}</td>
                          <td className="py-2 text-white">{d.status}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Repair History */}
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 text-xs">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-[#3B82F6]">Repair History ({customerRepairs.length})</h3>
                <Link to="/repairs" className="text-[#3B82F6] hover:underline">View All</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#334155] text-[#94A3B8]">
                      <th className="py-2">Job ID</th>
                      <th className="py-2">Device</th>
                      <th className="py-2">Problem</th>
                      <th className="py-2">Date</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155]">
                    {customerRepairs.length === 0 ? (
                      <tr><td colSpan={5} className="py-3 text-center text-[#94A3B8]">No repair history.</td></tr>
                    ) : (
                      customerRepairs.map((r) => (
                        <tr key={r.id} onClick={() => navigate(`/repairs/${r.id}`)} className="cursor-pointer hover:bg-[#0F172A]">
                          <td className="py-2 font-medium text-[#3B82F6]">{r.id}</td>
                          <td className="py-2 text-white">{r.brand} {r.model}</td>
                          <td className="py-2 text-[#CBD5E1]">{r.problem}</td>
                          <td className="py-2 text-[#94A3B8]">{r.createdDate}</td>
                          <td className="py-2 text-white">{r.status}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Invoices */}
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 text-xs">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-[#3B82F6]">Recent Invoices ({customerInvoices.length})</h3>
                <Link to="/pos?tab=history" className="text-[#3B82F6] hover:underline">View All</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#334155] text-[#94A3B8]">
                      <th className="py-2">Invoice #</th>
                      <th className="py-2">Date</th>
                      <th className="py-2 text-right">Amount</th>
                      <th className="py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155]">
                    {customerInvoices.length === 0 ? (
                      <tr><td colSpan={4} className="py-3 text-center text-[#94A3B8]">No invoices found.</td></tr>
                    ) : (
                      customerInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-[#0F172A]">
                          <td className="py-2 font-medium text-[#3B82F6]">{inv.id}</td>
                          <td className="py-2 text-[#94A3B8]">{inv.date}</td>
                          <td className="py-2 text-right text-white">{formatINR(inv.total)}</td>
                          <td className="py-2 text-right text-emerald-400">{inv.status}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-lg border border-[#334155] bg-[#1E293B] p-5 space-y-3 text-xs">
            <h2 className="text-base font-semibold text-white">Add New Customer</h2>
            <input placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            <input placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white" />
            <select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value as CustomerTier })} className="w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-white">
              <option value="New">New</option>
              <option value="Regular">Regular</option>
              <option value="VIP">VIP</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded border border-[#334155] px-3 py-1.5 text-[#CBD5E1]">Cancel</button>
              <button type="submit" className="rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC]">Save Customer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
