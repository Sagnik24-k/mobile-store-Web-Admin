import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, useOwnerStore } from "../store";

export function OwnerEmployees() {
  const store = useOwnerStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") || "all");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">Employee Management</h1>
        <p className="text-xs text-[#94A3B8]">Roles (OWNER, TECHNICIAN, RECEPTIONIST), attendance, payroll, and performance</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: "All Employees" },
          { key: "attendance", label: "Attendance & Leave" },
          { key: "payroll", label: "Payroll & Performance" },
          { key: "roles", label: "Role Permissions" },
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

      {tab === "all" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
                <th className="p-3">Employee</th>
                <th className="p-3">Role</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Monthly Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.employees.map((e) => (
                <tr
                  key={e.id}
                  onClick={() => navigate(`/owner/employees/${e.id}`)}
                  className="hover:bg-[#0F172A] cursor-pointer transition-colors"
                >
                  <td className="p-3">
                    <div className="font-medium text-white">{e.name}</div>
                    <div className="text-[11px] text-[#94A3B8]">{e.email}</div>
                  </td>
                  <td className="p-3">
                    <span className="rounded bg-[#1E293B] border border-[#334155] px-2 py-0.5 text-[11px] text-[#3B82F6]">
                      {e.role}
                    </span>
                  </td>
                  <td className="p-3 text-[#CBD5E1]">{e.phone}</td>
                  <td className="p-3 text-emerald-400">{e.status}</td>
                  <td className="p-3 text-right text-white">{e.salary ? formatINR(e.salary) : "Owner"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "attendance" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
                <th className="p-3">Employee</th>
                <th className="p-3">Role</th>
                <th className="p-3">Today's Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.employees.map((e) => (
                <tr key={e.id}>
                  <td className="p-3 text-white font-medium">{e.name}</td>
                  <td className="p-3 text-[#94A3B8]">{e.role}</td>
                  <td className="p-3">
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] text-emerald-400">{e.attendanceToday}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "payroll" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {store.employees
            .filter((e) => e.role !== "OWNER")
            .map((e) => (
              <div key={e.id} className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-sm font-semibold text-white">{e.name}</span>
                  <span className="text-[#3B82F6]">{e.role}</span>
                </div>
                {e.role === "TECHNICIAN" ? (
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[#CBD5E1]">
                    <div>Assigned: <strong className="text-white">{e.assignedJobs}</strong></div>
                    <div>Completed: <strong className="text-emerald-400">{e.completedJobs}</strong></div>
                    <div>Avg Time: <strong className="text-white">{e.avgRepairHours}h</strong></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[#CBD5E1]">
                    <div>Customers: <strong className="text-white">{e.customersRegistered}</strong></div>
                    <div>Invoices: <strong className="text-white">{e.invoicesCreated}</strong></div>
                    <div>Collected: <strong className="text-emerald-400">{formatINR(e.paymentsCollected || 0)}</strong></div>
                  </div>
                )}
              </div>
            ))}
        </div>
      )}

      {tab === "roles" && (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 text-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Role-Based Access Control Matrix</h2>
            <button onClick={() => toast.success("Permissions saved")} className="rounded bg-[#3B82F6] px-3 py-1 font-semibold text-[#F8FAFC]">
              Save Matrix
            </button>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#334155] text-[#94A3B8]">
                <th className="py-2">Module / Capability</th>
                <th className="py-2 text-center">OWNER</th>
                <th className="py-2 text-center">RECEPTIONIST</th>
                <th className="py-2 text-center">TECHNICIAN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {[
                ["Financials, P&L & Expenses", true, false, false],
                ["Approval Center & Audit Logs", true, false, false],
                ["Receive Phones & Create Invoices", true, true, false],
                ["Diagnose & Repair Assigned Jobs", true, false, true],
                ["Inventory & Supplier Management", true, false, false],
              ].map(([cap, o, r, t], idx) => (
                <tr key={idx}>
                  <td className="py-2 text-white">{cap as string}</td>
                  <td className="py-2 text-center text-[#3B82F6]">{o ? "✓" : "—"}</td>
                  <td className="py-2 text-center text-white">{r ? "✓" : "—"}</td>
                  <td className="py-2 text-center text-white">{t ? "✓" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function OwnerEmployeeProfile() {
  const { id } = useParams();
  const store = useOwnerStore();
  const navigate = useNavigate();
  const emp = store.employees.find((e) => e.id === id);

  if (!emp) {
    return (
      <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-6 text-center">
        <p className="text-sm text-white">Employee not found.</p>
        <Link to="/owner/employees" className="mt-2 inline-block text-xs text-[#3B82F6] hover:underline">
          Back to Employees
        </Link>
      </div>
    );
  }

  const jobs = store.repairs.filter((r) => r.technician === emp.name);
  const completionRate = emp.assignedJobs ? Math.round((emp.completedJobs / emp.assignedJobs) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link to="/" className="rounded-md border border-[#334155] bg-[#1E293B] p-2 text-[#CBD5E1] hover:text-white">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-white">{emp.name}</h1>
          <p className="text-xs text-[#94A3B8]">{emp.id} • {emp.role} • {emp.status}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-[#3B82F6]">Personal Profile</h2>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Employee ID:</span><span className="text-white font-mono">{emp.id}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Phone:</span><span className="text-white">{emp.phone}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Email:</span><span className="text-white">{emp.email}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Role:</span><span className="text-white">{emp.role}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Attendance Today:</span><span className="text-emerald-400">{emp.attendanceToday}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Monthly Salary:</span><span className="text-white">{emp.salary ? formatINR(emp.salary) : "Owner"}</span></div>
        </div>

        <div className="lg:col-span-2 rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-3">
          <h2 className="text-sm font-semibold text-[#3B82F6]">Performance Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded border border-[#334155] bg-[#0F172A] p-2.5">
              <div className="text-[#94A3B8]">Assigned Jobs</div>
              <div className="mt-1 text-lg font-bold text-white">{emp.assignedJobs}</div>
            </div>
            <div className="rounded border border-[#334155] bg-[#0F172A] p-2.5">
              <div className="text-[#94A3B8]">Completed</div>
              <div className="mt-1 text-lg font-bold text-emerald-400">{emp.completedJobs}</div>
            </div>
            <div className="rounded border border-[#334155] bg-[#0F172A] p-2.5">
              <div className="text-[#94A3B8]">Completion Rate</div>
              <div className="mt-1 text-lg font-bold text-[#3B82F6]">{completionRate}%</div>
            </div>
            <div className="rounded border border-[#334155] bg-[#0F172A] p-2.5">
              <div className="text-[#94A3B8]">Avg Repair Time</div>
              <div className="mt-1 text-lg font-bold text-white">{emp.avgRepairHours}h</div>
            </div>
          </div>

          <h3 className="text-xs font-semibold text-white pt-2">Assigned Repair Job History ({jobs.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#334155] text-[#94A3B8]">
                  <th className="py-2">Job ID</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Device</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]">
                {jobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-[#94A3B8]">No repair jobs assigned yet.</td>
                  </tr>
                ) : (
                  jobs.map((j) => (
                    <tr
                      key={j.id}
                      onClick={() => navigate(`/repairs/${j.id}`)}
                      className="cursor-pointer hover:bg-[#0F172A]"
                    >
                      <td className="py-2 font-medium text-[#3B82F6]">{j.id}</td>
                      <td className="py-2 text-white">{j.customerName}</td>
                      <td className="py-2 text-[#CBD5E1]">{j.brand} {j.model}</td>
                      <td className="py-2 text-white">{j.status}</td>
                      <td className="py-2 text-right text-white">{formatINR(j.finalCost)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
