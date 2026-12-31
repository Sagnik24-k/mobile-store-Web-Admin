import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit,
  Eye,
  Filter,
  Fingerprint,
  Mail,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Shield,
  Upload,
  UserCheck,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useOwnerStore } from "../store";

interface LeaveItem {
  id: string;
  employee: string;
  leaveType: string;
  from: string;
  to: string;
  status: "Pending" | "Approved";
}

const INITIAL_LEAVES: LeaveItem[] = [
  { id: "lv-1", employee: "Nusrat Jahan", leaveType: "Casual Leave", from: "30 Dec 2026", to: "31 Dec 2026", status: "Pending" },
  { id: "lv-2", employee: "Arif Hossain", leaveType: "Sick Leave", from: "02 Jan 2027", to: "03 Jan 2027", status: "Approved" },
];

export function OwnerEmployees() {
  const store = useOwnerStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "list";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showFilter, setShowFilter] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [selectedId, setSelectedId] = useState<string>(store.employees[0]?.id ?? "");
  const [leaves, setLeaves] = useState<LeaveItem[]>(INITIAL_LEAVES);
  const [showAddModal, setShowAddModal] = useState(tab === "add");
  const [newEmp, setNewEmp] = useState({ name: "", phone: "", email: "", role: "TECHNICIAN", salary: "" });

  const setTab = (nextTab: string) => {
    if (nextTab === "list") setParams({});
    else setParams({ tab: nextTab });
  };

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.employees.filter((e) => {
      const matchesStatus = statusFilter === "ALL" || e.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [store.employees, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const selectedEmployee =
    store.employees.find((e) => e.id === selectedId) ?? filteredEmployees[0] ?? store.employees[0];

  const totalCount = store.employees.length;
  const activeCount = store.employees.filter((e) => e.status === "Active").length;
  const onLeaveCount = store.employees.filter((e) => e.status === "On Leave").length;
  const presentCount = Math.max(0, activeCount - 1);
  const absentCount = Math.max(0, totalCount - presentCount - onLeaveCount);

  const cardCls =
    "rounded-xl border border-[#334155] bg-[#1E293B] text-slate-100 shadow-xs [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-900";
  const btnSecondaryCls =
    "flex h-9 items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] px-3.5 text-xs font-semibold text-slate-200 shadow-xs hover:bg-[#273549] [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700 [.owner-light_&]:hover:bg-slate-50";

  const handleExport = () => {
    const csv = [
      "ID,Name,Phone,Email,Role,Status",
      ...store.employees.map((e) => `${e.id},"${e.name}",${e.phone},${e.email},${e.role},${e.status}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "employees.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Employees exported to CSV");
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Employee ${newEmp.name} added`);
    setShowAddModal(false);
    setNewEmp({ name: "", phone: "", email: "", role: "TECHNICIAN", salary: "" });
    if (tab === "add") setTab("list");
  };

  const handleApproveLeave = (id: string) => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: "Approved" } : l)));
    toast.success("Leave approved");
  };

  return (
    <div className="space-y-5 text-slate-100 [.owner-light_&]:text-slate-900">
      {/* Header Section */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-white [.owner-light_&]:text-slate-900">
              Employee Management
            </h1>
            <p className="text-xs text-slate-400 [.owner-light_&]:text-slate-500">
              Manage employees, attendance, leaves, salaries and access permissions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-[#1D63ED] px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1752C9]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Employee
          </button>
          <button
            onClick={() => toast.info("Select a CSV file to import employees")}
            className={btnSecondaryCls}
          >
            <Upload className="h-3.5 w-3.5 text-slate-400 [.owner-light_&]:text-slate-500" /> Import Employees
          </button>
          <button onClick={handleExport} className={btnSecondaryCls}>
            <Download className="h-3.5 w-3.5 text-slate-400 [.owner-light_&]:text-slate-500" /> Export
          </button>
        </div>
      </div>

      {/* 5 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Total Employees</div>
            <div className="mt-0.5 text-xl font-bold text-white [.owner-light_&]:text-slate-900">{totalCount}</div>
          </div>
        </div>

        <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Active Employees</div>
            <div className="mt-0.5 text-xl font-bold text-white [.owner-light_&]:text-slate-900">{activeCount}</div>
          </div>
        </div>

        <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 [.owner-light_&]:bg-amber-50 [.owner-light_&]:text-amber-600">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">On Leave</div>
            <div className="mt-0.5 text-xl font-bold text-white [.owner-light_&]:text-slate-900">{onLeaveCount}</div>
          </div>
        </div>

        <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400 [.owner-light_&]:bg-cyan-50 [.owner-light_&]:text-cyan-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Today Present</div>
            <div className="mt-0.5 text-xl font-bold text-white [.owner-light_&]:text-slate-900">{presentCount}</div>
          </div>
        </div>

        <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Today Absent</div>
            <div className="mt-0.5 text-xl font-bold text-white [.owner-light_&]:text-slate-900">{absentCount}</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {(tab === "list" || tab === "add") && (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Employee List (Left 8 cols) */}
            <div className={`p-5 lg:col-span-8 ${cardCls}`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">
                    Employee List ({filteredEmployees.length})
                  </h2>
                </div>
                <div className="relative">
                  <button onClick={() => setShowFilter((p) => !p)} className={btnSecondaryCls}>
                    <Filter className="h-3.5 w-3.5" /> Filter
                  </button>
                  {showFilter && (
                    <div className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-[#334155] bg-[#1E293B] p-1.5 shadow-lg [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white">
                      {["ALL", "Active", "On Leave", "Inactive"].map((st) => (
                        <button
                          key={st}
                          onClick={() => {
                            setStatusFilter(st);
                            setShowFilter(false);
                          }}
                          className={`block w-full rounded-md px-2.5 py-1.5 text-left text-xs ${
                            statusFilter === st
                              ? "bg-[#1D63ED] text-white"
                              : "text-slate-200 hover:bg-slate-700/50 [.owner-light_&]:text-slate-700 [.owner-light_&]:hover:bg-slate-100"
                          }`}
                        >
                          {st === "ALL" ? "All Status" : st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative mb-4">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by name, ID, phone or designation..."
                  className="h-9 w-full rounded-lg border border-[#334155] bg-[#0F172A]/60 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-400 focus:border-[#1D63ED] focus:outline-none [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-slate-50 [.owner-light_&]:text-slate-800"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                      <th className="pb-2.5 font-semibold">#</th>
                      <th className="pb-2.5 font-semibold">Employee</th>
                      <th className="pb-2.5 font-semibold">Employee ID</th>
                      <th className="pb-2.5 font-semibold">Designation</th>
                      <th className="pb-2.5 font-semibold">Department</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                      <th className="pb-2.5 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                    {pagedEmployees.map((emp, idx) => (
                      <tr
                        key={emp.id}
                        onClick={() => setSelectedId(emp.id)}
                        className={`cursor-pointer transition-colors ${
                          selectedEmployee?.id === emp.id
                            ? "bg-blue-500/10 [.owner-light_&]:bg-blue-50/60"
                            : "hover:bg-slate-800/40 [.owner-light_&]:hover:bg-slate-50/70"
                        }`}
                      >
                        <td className="py-2.5 font-medium text-slate-400 [.owner-light_&]:text-slate-600">
                          {(currentPage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-[#3B82F6] [.owner-light_&]:bg-blue-100 [.owner-light_&]:text-[#1D63ED]">
                              {emp.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-white [.owner-light_&]:text-slate-900">{emp.name}</div>
                              <div className="text-[11px] text-slate-400 [.owner-light_&]:text-slate-500">{emp.phone}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 font-semibold text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]">{emp.id}</td>
                        <td className="py-2.5 text-slate-200 [.owner-light_&]:text-slate-700">{emp.role}</td>
                        <td className="py-2.5 text-slate-300 [.owner-light_&]:text-slate-600">Operations</td>
                        <td className="py-2.5">
                          <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700">
                            {emp.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1.5 text-slate-400 [.owner-light_&]:text-slate-500">
                            <button
                              onClick={() => setSelectedId(emp.id)}
                              title="View"
                              className="rounded p-1 hover:bg-slate-700/50 hover:text-white [.owner-light_&]:hover:bg-slate-100 [.owner-light_&]:hover:text-slate-900"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => navigate(`/owner/employees/${emp.id}`)}
                              title="Edit"
                              className="rounded p-1 hover:bg-slate-700/50 hover:text-white [.owner-light_&]:hover:bg-slate-100 [.owner-light_&]:hover:text-slate-900"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => navigate(`/owner/employees/${emp.id}`)}
                              title="More"
                              className="rounded p-1 hover:bg-slate-700/50 hover:text-white [.owner-light_&]:hover:bg-slate-100 [.owner-light_&]:hover:text-slate-900"
                            >
                              <MoreVertical className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#334155] pt-3 text-xs [.owner-light_&]:border-slate-100">
                <span className="text-slate-400 [.owner-light_&]:text-slate-500">
                  Showing {pagedEmployees.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} –{" "}
                  {(currentPage - 1) * pageSize + pagedEmployees.length} of {filteredEmployees.length} employees
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#334155] text-slate-300 disabled:opacity-40 [.owner-light_&]:border-slate-200 [.owner-light_&]:text-slate-600"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={`h-7 min-w-7 rounded-md px-2 text-xs font-semibold ${
                        n === currentPage
                          ? "bg-[#1D63ED] text-white"
                          : "border border-[#334155] text-slate-300 [.owner-light_&]:border-slate-200 [.owner-light_&]:text-slate-600"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#334155] text-slate-300 disabled:opacity-40 [.owner-light_&]:border-slate-200 [.owner-light_&]:text-slate-600"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Employee Details + Quick Actions (4 cols) */}
            <div className="space-y-5 lg:col-span-4">
              {/* Employee Details */}
              <div className={`p-5 ${cardCls}`}>
                <div className="mb-4 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Employee Details</h2>
                </div>

                {selectedEmployee ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20 text-sm font-bold text-[#3B82F6] [.owner-light_&]:bg-blue-100 [.owner-light_&]:text-[#1D63ED]">
                          {selectedEmployee.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">
                            {selectedEmployee.name}
                          </div>
                          <div className="text-xs font-semibold text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]">
                            {selectedEmployee.id}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700">
                        {selectedEmployee.status}
                      </span>
                    </div>

                    <div className="space-y-2 border-t border-[#334155] pt-3 text-xs [.owner-light_&]:border-slate-100">
                      <div className="flex justify-between">
                        <span className="text-slate-400 [.owner-light_&]:text-slate-500">Designation:</span>
                        <span className="font-medium text-slate-100 [.owner-light_&]:text-slate-800">{selectedEmployee.role}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 [.owner-light_&]:text-slate-500">Department:</span>
                        <span className="font-medium text-slate-100 [.owner-light_&]:text-slate-800">Operations</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1 text-slate-400 [.owner-light_&]:text-slate-500">
                          <Phone className="h-3 w-3" /> Phone:
                        </span>
                        <span className="font-medium text-slate-100 [.owner-light_&]:text-slate-800">{selectedEmployee.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1 text-slate-400 [.owner-light_&]:text-slate-500">
                          <Mail className="h-3 w-3" /> Email:
                        </span>
                        <span className="font-medium text-slate-100 [.owner-light_&]:text-slate-800">{selectedEmployee.email}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-slate-400 [.owner-light_&]:text-slate-500">Joined: 12 Dec 2024</span>
                        <button
                          onClick={() => navigate(`/owner/employees/${selectedEmployee.id}`)}
                          className="rounded-md border border-[#334155] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700/50 [.owner-light_&]:border-slate-200 [.owner-light_&]:text-slate-700 [.owner-light_&]:hover:bg-slate-50"
                        >
                          View Profile
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-slate-400">Select an employee to view details</div>
                )}
              </div>

              {/* Quick Actions */}
              <div className={`p-5 ${cardCls}`}>
                <div className="mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Quick Actions</h2>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button onClick={() => setTab("attendance")} className={btnSecondaryCls}>
                    <Fingerprint className="h-3.5 w-3.5 text-[#3B82F6]" /> Mark Attendance
                  </button>
                  <button onClick={() => setTab("payroll")} className={btnSecondaryCls}>
                    <Wallet className="h-3.5 w-3.5 text-[#3B82F6]" /> Process Salary
                  </button>
                  <button onClick={() => setTab("leaves")} className={btnSecondaryCls}>
                    <Calendar className="h-3.5 w-3.5 text-[#3B82F6]" /> Approve Leave
                  </button>
                  <button onClick={() => setTab("roles")} className={btnSecondaryCls}>
                    <Shield className="h-3.5 w-3.5 text-[#3B82F6]" /> Manage Permissions
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 3 Cards */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* A. Today's Attendance */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Today's Attendance</h2>
                </div>
                <button
                  onClick={() => setTab("attendance")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View Details
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <span className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700">
                  Present: {presentCount}
                </span>
                <span className="rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-700">
                  Absent: {absentCount}
                </span>
                <span className="rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-400 [.owner-light_&]:bg-amber-50 [.owner-light_&]:text-amber-700">
                  On Leave: {onLeaveCount}
                </span>
              </div>
            </div>

            {/* B. Upcoming Leaves */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Upcoming Leaves</h2>
                </div>
                <button
                  onClick={() => setTab("leaves")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                    <th className="pb-2 font-semibold">Employee</th>
                    <th className="pb-2 font-semibold">Leave Type</th>
                    <th className="pb-2 font-semibold">From</th>
                    <th className="pb-2 font-semibold">To</th>
                    <th className="pb-2 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                  {leaves.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2 font-medium text-slate-200 [.owner-light_&]:text-slate-800">{l.employee}</td>
                      <td className="py-2 text-slate-300 [.owner-light_&]:text-slate-600">{l.leaveType}</td>
                      <td className="py-2 text-slate-300 [.owner-light_&]:text-slate-600">{l.from}</td>
                      <td className="py-2 text-slate-300 [.owner-light_&]:text-slate-600">{l.to}</td>
                      <td className="py-2 text-right">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            l.status === "Approved"
                              ? "bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700"
                              : "bg-amber-500/15 text-amber-400 [.owner-light_&]:bg-amber-50 [.owner-light_&]:text-amber-700"
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* C. Salary & Payroll */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Salary & Payroll</h2>
                </div>
                <button
                  onClick={() => setTab("payroll")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>
              <div className="divide-y divide-[#334155] text-xs [.owner-light_&]:divide-slate-100">
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-medium text-slate-300 [.owner-light_&]:text-slate-700">This Month (Dec 2026)</span>
                  <span className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">5,20,000</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-medium text-slate-300 [.owner-light_&]:text-slate-700">Last Month (Nov 2026)</span>
                  <span className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">5,10,000</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Sub-pages */}
      {tab === "attendance" && (
        <div className={`p-5 ${cardCls}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold">Daily Attendance</h2>
            <button onClick={() => setTab("list")} className="text-xs font-semibold text-[#3B82F6] hover:underline">
              Back to Employee List
            </button>
          </div>
          <div className="divide-y divide-[#334155] text-xs [.owner-light_&]:divide-slate-100">
            {store.employees.map((e) => (
              <div key={e.id} className="flex items-center justify-between py-2.5">
                <span className="font-medium">{e.name} ({e.role})</span>
                <button
                  onClick={() => toast.success(`Marked ${e.name} Present`)}
                  className="rounded-md bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700"
                >
                  Mark Present
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "leaves" && (
        <div className={`p-5 ${cardCls}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold">Leave Management</h2>
            <button onClick={() => setTab("list")} className="text-xs font-semibold text-[#3B82F6] hover:underline">
              Back to Employee List
            </button>
          </div>
          <div className="divide-y divide-[#334155] text-xs [.owner-light_&]:divide-slate-100">
            {leaves.map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-semibold">{l.employee}</span> — {l.leaveType} ({l.from} to {l.to})
                </div>
                {l.status === "Pending" ? (
                  <button
                    onClick={() => handleApproveLeave(l.id)}
                    className="rounded-md bg-[#1D63ED] px-3 py-1 font-semibold text-white"
                  >
                    Approve
                  </button>
                ) : (
                  <span className="font-semibold text-emerald-400">Approved</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "payroll" && (
        <div className={`p-5 ${cardCls}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold">Salary & Payroll</h2>
            <button onClick={() => setTab("list")} className="text-xs font-semibold text-[#3B82F6] hover:underline">
              Back to Employee List
            </button>
          </div>
          <div className="divide-y divide-[#334155] text-xs [.owner-light_&]:divide-slate-100">
            {store.employees.map((e) => (
              <div key={e.id} className="flex items-center justify-between py-2.5">
                <span className="font-medium">{e.name} ({e.role})</span>
                <button
                  onClick={() => toast.success(`Salary processed for ${e.name}`)}
                  className="rounded-md bg-[#1D63ED] px-3 py-1 font-semibold text-white"
                >
                  Process Salary
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "roles" && (
        <div className={`p-5 ${cardCls}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold">Roles & Permissions</h2>
            <button onClick={() => setTab("list")} className="text-xs font-semibold text-[#3B82F6] hover:underline">
              Back to Employee List
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {["OWNER", "TECHNICIAN", "RECEPTIONIST"].map((r) => (
              <div key={r} className="flex items-center justify-between rounded-lg border border-[#334155] p-3 [.owner-light_&]:border-slate-200">
                <span className="font-bold">{r}</span>
                <span className="text-slate-400">Full module permissions configured</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className={`w-full max-w-md p-5 ${cardCls}`}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">Add Employee</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddEmployee} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Full Name</label>
                <input
                  required
                  value={newEmp.name}
                  onChange={(e) => setNewEmp((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Phone</label>
                  <input
                    required
                    value={newEmp.phone}
                    onChange={(e) => setNewEmp((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Designation</label>
                  <select
                    value={newEmp.role}
                    onChange={(e) => setNewEmp((p) => ({ ...p, role: e.target.value }))}
                    className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white"
                  >
                    <option value="TECHNICIAN">Technician</option>
                    <option value="RECEPTIONIST">Receptionist</option>
                    <option value="OWNER">Owner</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className={btnSecondaryCls}>
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#1D63ED] px-4 py-2 font-semibold text-white">
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function OwnerEmployeeDetail() {
  const { id } = useParams();
  const store = useOwnerStore();
  const emp = store.employees.find((e) => e.id === id);

  return (
    <div className="space-y-4">
      <Link to="/owner/employees" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6] hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Employee Management
      </Link>
      <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-6 text-slate-100 [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-900">
        <h1 className="text-lg font-bold">{emp ? emp.name : `Employee ${id}`}</h1>
        {emp && (
          <div className="mt-2 space-y-1 text-xs text-slate-400 [.owner-light_&]:text-slate-600">
            <div>ID: {emp.id}</div>
            <div>Role: {emp.role}</div>
            <div>Phone: {emp.phone}</div>
            <div>Email: {emp.email}</div>
            <div>Status: {emp.status}</div>
          </div>
        )}
      </div>
    </div>
  );
}

export const OwnerEmployeeProfile = OwnerEmployeeDetail;
