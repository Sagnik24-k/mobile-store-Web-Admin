import { AlertTriangle, ArrowLeft, CheckCircle, Clock, Package, Plus, Search, Truck, UserCheck, Wrench, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, ownerStore, useOwnerStore } from "../store";
import type { RepairStatus } from "../types";

const STATUS_TABS: ("All" | "Diagnosing" | "Waiting for Parts" | "In Progress" | "Completed" | "Delivered")[] = [
  "All",
  "Diagnosing",
  "Waiting for Parts",
  "In Progress",
  "Completed",
  "Delivered",
];

export function OwnerRepairs() {
  const store = useOwnerStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const initialStatus = (params.get("status") as RepairStatus) || "All";
  const [tab, setTab] = useState<string>(initialStatus);
  const [search, setSearch] = useState("");
  const [techFilter, setTechFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");

  useEffect(() => {
    setTab((params.get("status") as RepairStatus) || "All");
  }, [params]);

  const handleTabChange = (nextTab: string) => {
    setTab(nextTab);
    if (nextTab === "All") {
      setParams({});
    } else {
      setParams({ status: nextTab });
    }
  };

  const technicians = Array.from(new Set(store.repairs.map((r) => r.technician)));

  const filtered = store.repairs.filter((r) => {
    const matchesTab = tab === "All" ? true : r.status === tab;
    const matchesTech = techFilter === "All" || r.technician === techFilter;
    const matchesPayment = paymentFilter === "All" || r.paymentStatus === paymentFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      r.id.toLowerCase().includes(q) ||
      r.customerName.toLowerCase().includes(q) ||
      r.phone.includes(q) ||
      r.model.toLowerCase().includes(q) ||
      r.imei.includes(q);
    return matchesTab && matchesTech && matchesPayment && matchesSearch;
  });

  const summaryCards = [
    { key: "All", label: "All Repairs", count: store.repairs.length, icon: Wrench, color: "text-[#3B82F6]" },
    { key: "Diagnosing", label: "Diagnosing", count: store.repairs.filter((r) => r.status === "Diagnosing").length, icon: Search, color: "text-violet-400" },
    { key: "Waiting for Parts", label: "Waiting for Parts", count: store.repairs.filter((r) => r.status === "Waiting for Parts").length, icon: Package, color: "text-amber-400" },
    { key: "In Progress", label: "In Progress", count: store.repairs.filter((r) => r.status === "In Progress").length, icon: Clock, color: "text-sky-400" },
    { key: "Completed", label: "Completed", count: store.repairs.filter((r) => r.status === "Completed").length, icon: CheckCircle, color: "text-emerald-400" },
    { key: "Delivered", label: "Delivered", count: store.repairs.filter((r) => r.status === "Delivered").length, icon: Truck, color: "text-[#94A3B8]" },
  ];

  const waitingPartsCount = store.repairs.filter((r) => r.status === "Waiting for Parts").length;
  const pendingPaymentCount = store.repairs.filter((r) => r.paymentStatus !== "Paid").length;
  const unassignedCount = store.repairs.filter((r) => r.technician === "Unassigned").length;
  const upcomingDeliveries = store.repairs.filter((r) => r.status === "Completed");

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">
            Repair & Operations {tab !== "All" ? `• ${tab}` : ""} ({filtered.length})
          </h1>
          <p className="text-xs text-[#94A3B8]">Manage repair jobs, assignments, alerts, and upcoming deliveries</p>
        </div>
        <div className="flex items-center gap-2">
          {(tab !== "All" || search || techFilter !== "All" || paymentFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setTechFilter("All");
                setPaymentFilter("All");
                handleTabChange("All");
              }}
              className="flex items-center gap-1 rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Clear Filters
            </button>
          )}
          <Link
            to="/receive"
            className="flex items-center gap-1 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#2563EB] w-fit"
          >
            <Plus className="h-3.5 w-3.5" /> Receive New Phone
          </Link>
        </div>
      </div>

      {/* 6 Interactive Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {summaryCards.map((c) => {
          const Icon = c.icon;
          const active = tab === c.key;
          return (
            <button
              key={c.key}
              onClick={() => handleTabChange(c.key)}
              className={`text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                active ? "border-[#3B82F6] bg-[#3B82F6]/15" : "border-[#334155] bg-[#1E293B] hover:border-[#3B82F6]/50"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span className="truncate">{c.label}</span>
                <Icon className={`h-3.5 w-3.5 shrink-0 ${c.color}`} />
              </div>
              <div className="mt-1.5 text-xl font-bold text-white">{c.count}</div>
            </button>
          );
        })}
      </div>

      {/* 6 Status Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#334155] pb-3">
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === t ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155] hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Advanced Search & Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Job ID, customer, phone, model, IMEI..."
            className="w-full rounded-md border border-[#334155] bg-[#1E293B] pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-[#94A3B8] focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
        <select
          value={techFilter}
          onChange={(e) => setTechFilter(e.target.value)}
          className="rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white"
        >
          <option value="All">All Technicians</option>
          {technicians.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white"
        >
          <option value="All">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Main Table + Right-Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className="xl:col-span-3 rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                <th className="p-3 font-medium">Job ID</th>
                <th className="p-3 font-medium">Customer</th>
                <th className="p-3 font-medium">Device</th>
                <th className="p-3 font-medium">Problem</th>
                <th className="p-3 font-medium">Technician</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium text-right">Total Cost</th>
                <th className="p-3 font-medium">Payment</th>
                <th className="p-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-[#94A3B8]">
                    No repair devices found{tab !== "All" ? ` in "${tab}"` : ""}.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => navigate(`/repairs/${r.id}`)}
                    className="hover:bg-[#0F172A] cursor-pointer transition-colors"
                  >
                    <td className="p-3 font-semibold text-[#3B82F6]">{r.id}</td>
                    <td className="p-3">
                      <div className="text-white font-medium">{r.customerName}</div>
                      <div className="text-[11px] text-[#94A3B8]">{r.phone}</div>
                    </td>
                    <td className="p-3 text-[#CBD5E1]">
                      {r.brand} {r.model}
                    </td>
                    <td className="p-3 text-[#CBD5E1] max-w-[180px] truncate">{r.problem}</td>
                    <td className="p-3 text-white">{r.technician}</td>
                    <td className="p-3">
                      <span className="rounded bg-[#0F172A] border border-[#334155] px-2 py-0.5 text-[11px] text-white">
                        {r.status}
                      </span>
                    </td>
                    <td className="p-3 text-right font-medium text-white">{formatINR(r.finalCost)}</td>
                    <td className="p-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                          r.paymentStatus === "Paid"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : r.paymentStatus === "Partial"
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-rose-500/20 text-rose-400"
                        }`}
                      >
                        {r.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <Link to={`/repairs/${r.id}`} className="text-[#3B82F6] hover:underline font-medium">
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Right-Side Panel */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
            <Link to="/receive" className="block w-full rounded bg-[#3B82F6] px-3 py-2 text-center font-semibold text-[#F8FAFC] hover:bg-[#2563EB]">
              + Receive New Phone
            </Link>
            <Link to="/inventory?filter=low" className="block w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-center text-[#CBD5E1] hover:text-white">
              Check Low Stock Parts
            </Link>
            <Link to="/approvals" className="block w-full rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-center text-[#CBD5E1] hover:text-white">
              Review Approvals
            </Link>
          </div>

          {/* Important Alerts */}
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-400" /> Important Alerts
            </h2>
            <button
              onClick={() => handleTabChange("Waiting for Parts")}
              className="w-full flex items-center justify-between rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-[#CBD5E1] hover:border-[#3B82F6]/50"
            >
              <span>Waiting for Parts</span>
              <span className="font-bold text-amber-400">{waitingPartsCount}</span>
            </button>
            <button
              onClick={() => setPaymentFilter("Pending")}
              className="w-full flex items-center justify-between rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-[#CBD5E1] hover:border-[#3B82F6]/50"
            >
              <span>Pending / Partial Payments</span>
              <span className="font-bold text-rose-400">{pendingPaymentCount}</span>
            </button>
            <button
              onClick={() => setTechFilter("Unassigned")}
              className="w-full flex items-center justify-between rounded border border-[#334155] bg-[#0F172A] px-3 py-2 text-[#CBD5E1] hover:border-[#3B82F6]/50"
            >
              <span>Unassigned Jobs</span>
              <span className="font-bold text-[#3B82F6]">{unassignedCount}</span>
            </button>
          </div>

          {/* Upcoming Deliveries */}
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-white">Upcoming Deliveries</h2>
            {upcomingDeliveries.length === 0 ? (
              <div className="text-[#94A3B8]">No completed jobs awaiting delivery.</div>
            ) : (
              upcomingDeliveries.map((d) => (
                <Link
                  key={d.id}
                  to={`/repairs/${d.id}`}
                  className="block rounded border border-[#334155] bg-[#0F172A] p-2.5 hover:border-[#3B82F6]/50"
                >
                  <div className="flex justify-between font-medium text-white">
                    <span>{d.id}</span>
                    <span className="text-emerald-400">{formatINR(d.finalCost)}</span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">{d.customerName} • {d.model}</div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OwnerRepairDetail() {
  const { id } = useParams();
  const store = useOwnerStore();
  const job = store.repairs.find((r) => r.id === id);

  if (!job) {
    return (
      <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-6 text-center">
        <p className="text-sm text-white">Repair job not found.</p>
        <Link to="/repairs" className="mt-2 inline-block text-xs text-[#3B82F6] hover:underline">
          Back to Repairs
        </Link>
      </div>
    );
  }

  const partsCost = job.partsUsed.reduce((s, p) => s + p.cost * p.qty, 0);
  const netProfit = job.finalCost - partsCost;
  const dueAmount = Math.max(0, job.finalCost - job.paidAmount);
  const technicians = store.employees.filter((e) => e.role === "TECHNICIAN");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/repairs" className="rounded-md border border-[#334155] bg-[#1E293B] p-2 text-[#CBD5E1] hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-white">
              {job.id} • {job.brand} {job.model}
            </h1>
            <p className="text-xs text-[#94A3B8]">Created {job.createdDate} • Status: {job.status}</p>
          </div>
        </div>

        {/* Owner Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={job.technician}
            onChange={(e) => {
              ownerStore.assignTechnician(job.id, e.target.value);
              toast.success(`Assigned to ${e.target.value}`);
            }}
            className="rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white"
          >
            <option value="Unassigned">Unassigned</option>
            {technicians.map((t) => (
              <option key={t.id} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            value={job.status}
            onChange={(e) => {
              ownerStore.updateRepairStatus(job.id, e.target.value as RepairStatus);
              toast.success(`Status updated to ${e.target.value}`);
            }}
            className="rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white"
          >
            {(["Received", "Diagnosing", "Waiting for Parts", "In Progress", "Waiting for Customer", "Completed", "Delivered", "Cancelled"] as RepairStatus[]).map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ),
            )}
          </select>

          <button
            onClick={() => toast.success(`Estimate approved for ${job.id}`)}
            className="flex items-center gap-1 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC]"
          >
            <CheckCircle className="h-3.5 w-3.5" /> Approve Estimate
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-4">
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Customer Information</h2>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Name:</span><span className="text-white">{job.customerName}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Phone:</span><span className="text-white">{job.phone}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Address:</span><span className="text-white">{job.address}</span></div>
          </div>

          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Device Information</h2>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Brand / Model:</span><span className="text-white">{job.brand} {job.model}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">IMEI:</span><span className="text-white font-mono">{job.imei}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Serial:</span><span className="text-white font-mono">{job.serialNumber}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Condition:</span><span className="text-white">{job.deviceCondition}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Accessories:</span><span className="text-white">{job.accessories}</span></div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Repair Details</h2>
            <div><span className="text-[#94A3B8]">Problem:</span> <span className="text-white">{job.problem}</span></div>
            <div><span className="text-[#94A3B8]">Diagnosis:</span> <span className="text-white">{job.diagnosis}</span></div>
            <div><span className="text-[#94A3B8]">Technician:</span> <span className="text-white inline-flex items-center gap-1"><UserCheck className="h-3 w-3 text-[#3B82F6]" /> {job.technician}</span></div>
            <div><span className="text-[#94A3B8]">Notes:</span> <span className="text-[#CBD5E1]">{job.notes}</span></div>
            <div className="pt-2 border-t border-[#334155]">
              <div className="text-[#94A3B8] mb-1">Parts Used:</div>
              {job.partsUsed.length === 0 ? (
                <div className="text-[#94A3B8]">No parts issued yet.</div>
              ) : (
                job.partsUsed.map((p, i) => (
                  <div key={i} className="flex justify-between text-white">
                    <span>{p.qty}x {p.name}</span>
                    <span>{formatINR(p.cost * p.qty)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Repair Timeline</h2>
            <div className="space-y-2">
              {job.timeline.map((t, i) => (
                <div key={i} className="border-l-2 border-[#3B82F6] pl-2.5">
                  <div className="text-white font-medium">{t.event}</div>
                  <div className="text-[11px] text-[#94A3B8]">{t.time} • {t.by}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Financial Summary</h2>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Estimated Cost:</span><span className="text-white">{formatINR(job.estimatedCost)}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Final Cost:</span><span className="text-white font-semibold">{formatINR(job.finalCost)}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Advance Paid:</span><span className="text-emerald-400">{formatINR(job.advancePaid)}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Total Paid:</span><span className="text-emerald-400">{formatINR(job.paidAmount)}</span></div>
            <div className="flex justify-between border-t border-[#334155] pt-2">
              <span className="text-[#94A3B8]">Due Amount:</span>
              <span className="text-amber-400 font-bold">{formatINR(dueAmount)}</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#3B82F6]/40 bg-[#1E293B] p-4 space-y-2 text-xs">
            <h2 className="text-sm font-semibold text-[#3B82F6]">Owner Profitability</h2>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Revenue:</span><span className="text-white">{formatINR(job.finalCost)}</span></div>
            <div className="flex justify-between"><span className="text-[#94A3B8]">Parts Cost:</span><span className="text-rose-400">-{formatINR(partsCost)}</span></div>
            <div className="flex justify-between border-t border-[#334155] pt-2">
              <span className="text-white font-medium">Gross Job Profit:</span>
              <span className="text-emerald-400 font-bold">{formatINR(netProfit)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
